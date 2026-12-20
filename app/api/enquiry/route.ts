import { leadConfig } from "@/data/lead-config";
import { configNames, intents } from "@/data/project";
import { campaignFields, indianMobile } from "@/data/enquiry";
import { createHash } from "node:crypto";

const active = new Map<string,{hash:string;expires:number;saved:boolean}>();
const recent = new Map<string,number>();
const attempts = new Map<string,{count:number;expires:number}>();
const hash = (parts: unknown[]) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const text = (v:unknown) => typeof v === "string" ? v.trim() : "";
const unsafe = (value:string) => /^[=+@-]/.test(value) || /[\u0000-\u001f\u007f]/.test(value);
function reply(status:number,code?:string){
 return Response.json({ok: status===200,code},{status,headers:{"Cache-Control":"no-store"}});
}

function limited(key:string,max:number,now:number) {
 const previous=attempts.get(key);
 if(previous && previous.expires>now) return ++previous.count>max;
 if(attempts.size>=4000) return true;
 attempts.set(key,{count:1,expires:now+60000});
 return false;
}

async function readBody(req:Request) {
 const reader=req.body?.getReader();
 if (!reader) return "";
 const decoder=new TextDecoder();
 let size=0,body="";
 while(true) {
  const {done,value}=await reader.read();
  if(done) return body+decoder.decode();
  size+=value.byteLength;
  if(size>8192){await reader.cancel();return null;}
  body+=decoder.decode(value,{stream:true});
 }
}

// ContentService issues a one-time read URL. Never forward the POST body on redirects.
async function save(endpoint:string,payload:Record<string,string|boolean>){
 const signal=AbortSignal.timeout(15000);
 let response=await fetch(endpoint,{
   method:"POST",cache:"no-store",redirect:"manual",signal,
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify(payload),
 });
 if ([302,303].includes(response.status)) {
   const url=new URL(response.headers.get("location") || "",endpoint);
   if(url.origin!=="https://script.googleusercontent.com" || url.username || url.password) return false;
   response=await fetch(url,{method:"GET",redirect:"error",cache:"no-store",signal});
 }
 if(!response.ok) return false;
 const confirmation=await response.json();
 if(!confirmation || typeof confirmation!=="object" || confirmation.error ||
   confirmation.saved===false || confirmation.success===false || confirmation.ok===false ||
   (confirmation.leadId!==undefined && confirmation.leadId!==payload.leadId)) return false;
 if(confirmation.status!==undefined && confirmation.status!=="success")return false;
 return confirmation.success===true || confirmation.ok===true || confirmation.status==="success";
}

export async function POST(req:Request){
 const config=leadConfig();
 if (!config) return reply(503,"unavailable");
 // Compare against the host the browser used. req.url can report localhost behind a proxy or local server.
 const requestUrl=new URL(req.url);
 const host=req.headers.get("x-forwarded-host")?.split(",")[0].trim() || req.headers.get("host") || requestUrl.host;
 const protocol=(req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || requestUrl.protocol.replace(":",""));
 let origin:string;
 try{origin=new URL(protocol+"://"+host).origin;}catch{return reply(400,"invalid");}
 if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json" ||
    req.headers.get("sec-fetch-site")==="cross-site" ||
    (req.headers.has("origin") && req.headers.get("origin")!==origin)) return reply(403,"forbidden");
 if(Number(req.headers.get("content-length"))>8192) return reply(413,"too_large");
 const now=Date.now();
 for(const [k,v] of attempts) if(v.expires<=now)attempts.delete(k);
 for(const [k,v] of active) if(v.expires<=now)active.delete(k);
 for(const [k,v] of recent) if(v<=now)recent.delete(k);
 const address=process.env.VERCEL ? req.headers.get("x-forwarded-for")?.split(",")[0] : "local";
 if(limited(hash(["ip",address]),40,now))return reply(429,"rate_limited");

 let input;
 try{
  const body=await readBody(req);
  if(body===null)return reply(413,"too_large");
  input=JSON.parse(body);
 }catch{return reply(400,"invalid");}
 if(!input || typeof input!=="object" || Array.isArray(input) || input.website ||
    ["fullName","mobile","email","configuration","plan","id","pageUrl"].some(k=>input[k]!==undefined && typeof input[k]!=="string"))
   return reply(400,"invalid");
 const name=text(input.fullName).replace(/\s+/g," "),phone=indianMobile(text(input.mobile)),
   email=text(input.email),configuration=text(input.configuration),plan=text(input.plan),
   enquiryType=input.intent,leadId=text(input.id);
 if(!phone)return reply(400,"phone");
 if(input.consent!=="on")return reply(400,"consent");
 if(!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(leadId) ||
   !intents.includes(enquiryType) || name.length<2 || name.length>90 || unsafe(name) || !/\p{L}/u.test(name) ||
   email.length>160 || unsafe(email) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
   (configuration && !configNames.includes(configuration)) || plan.length>140 || unsafe(plan) ||
   (plan && enquiryType!==intents[4]))return reply(400,"invalid");

 let pageUrl;
 try{
   const url=new URL(text(input.pageUrl) || req.headers.get("referer") || origin);
   if(url.origin!==origin || url.username || url.password || url.href.length>2048) return reply(400,"invalid");
   pageUrl=url.href;
 }catch{return reply(400,"invalid");}
 const tags=Object.fromEntries(campaignFields.map(key=>{
   const value=text(input.campaign?.[key]).replace(/[\u0000-\u001f\u007f]/g," ").slice(0,200);
   return [key,unsafe(value)?"'"+value:value];
 }));
 const payload={
   leadId,name,phone,email,
   configuration:[configuration,plan].filter(Boolean).join(" — "),
   enquiryType,...tags,pageUrl,consent:true,secret:config.secret
 };
 const fingerprint=hash([name,phone,email,configuration,enquiryType,plan]);
 const old=active.get(leadId);
 if(old){
    if(old.hash!==fingerprint) return reply(409,"changed");
    return old.saved ? reply(200) : reply(409,"pending");
 }
 const key=hash([phone,enquiryType,configuration,plan]);
 if(recent.has(key))return reply(409,"duplicate");
 if(active.size>=4000 || limited(hash(["phone",phone]),6,now))return reply(429,"rate_limited");
 active.set(leadId,{hash:fingerprint,saved:false,expires:now+60000});
 recent.set(key,now+60000);
 try{
   if(!await save(config.endpoint,payload))throw Error("Unconfirmed write");
   active.set(leadId,{hash:fingerprint,saved:true,expires:Date.now()+15*60000});
   return reply(200);
 }catch{
   active.delete(leadId);
   recent.delete(key);
   return reply(502,"unconfirmed");
 }
}
