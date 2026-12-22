import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { campaignFields, indianMobile } from "@/data/enquiry";
import { partner } from "@/data/partner";
import { configNames, intents, name, homes } from "@/data/project";
import { Dialog, Icon, Label } from "./ui";
type RequestInfo = { intent: number; home?: number; plan?: string; auto?: boolean };
const autoPopupKey = "crown:auto-popup";
type Open = (intent?: number, home?: number, plan?: string) => void;
const Enquiry = createContext<Open>(() => {});
const PreferredHome = createContext<number | undefined>(undefined);
const Connected = createContext(false);
export const Preference = createContext<(home: number) => void>(() => {});
export function useEnquiry() {
  return useContext(Enquiry);
}
function campaign() {
  const params = new URLSearchParams(window.location.search);
  const tags = Object.fromEntries(
    campaignFields
      .filter((k) => params.has(k))
      .map((k) => [k, params.get(k)?.slice(0, 200)]),
  );
  try {
    const saved=JSON.parse(sessionStorage.getItem("crown:campaign") || "{}");
    const combined={...saved,...tags};
    if(Object.keys(tags).length)sessionStorage.setItem("crown:campaign",JSON.stringify(combined));
    return combined;
  } catch {}
  return tags;
}
export function EnquiryProvider({
  children,
  enabled,
}: {
  children: ReactNode;
  enabled: boolean;
}) {
  const [request, setRequest] = useState<RequestInfo>();
  const [preferred, setPreferred] = useState<number>();
  const shortcuts = useRef<HTMLDivElement>(null);
  useEffect(() => {
    campaign();
    const footer = document.querySelector("footer");
    if (!footer || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      shortcuts.current?.toggleAttribute("data-footer", entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!enabled) return;
    try {
      if (sessionStorage.getItem(autoPopupKey)) return;
    } catch {}
    const timer = setTimeout(() => {
      // Don't interrupt a visitor who already has a dialog open.
      if (document.querySelector("dialog[open]")) return;
      try {
        sessionStorage.setItem(autoPopupKey, "1");
      } catch {}
      setRequest((current) => current ?? { intent: 0, auto: true });
    }, 7000);
    return () => clearTimeout(timer);
  }, [enabled]);
  const open: Open = (intent = 0, home, plan) =>
    setRequest({ intent, home: home ?? (plan ? undefined : preferred), plan });
  return (
    <Connected.Provider value={enabled}>
      <Enquiry.Provider value={open}>
        <Preference.Provider value={setPreferred}>
          <PreferredHome.Provider value={preferred}>
            {children}
          </PreferredHome.Provider>
        </Preference.Provider>
        <div className="sticky" ref={shortcuts}>
          <button onClick={() => open(1)}>Book site visit</button>
          <ContactLinks
            placement="floating"
            configuration={
              preferred === undefined ? "" : configNames[preferred]
            }
          />
        </div>
        {request && (
          <Dialog
            label={intents[request.intent]}
            onClose={() => setRequest(undefined)}
            kind="leadDialog"
          >
            <Label>{name}</Label>
            <h2>
              {request.auto
                ? "Get pricing & availability"
                : intents[request.intent]}
            </h2>
            {request.auto && (
              <p className="autoIntro">
                Enter your details and our team will share the latest prices,
                floor plans and offers on WhatsApp.
              </p>
            )}
            <LeadForm {...request} />
          </Dialog>
        )}
      </Enquiry.Provider>
    </Connected.Provider>
  );
}
type ContactProps = {
  placement?: "header" | "menu" | "floating" | "footer" | "form" | "followup";
  configuration?: string;
  intent?: number;
  plan?: string;
};

// Analytics: call and WhatsApp clicks go to the Google tag data layer (no personal data).
function track(event: string, placement: string, configuration: string) {
  const w = window as Window & { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push({ event, placement, configuration });
}
export function whatsappLink(
  configuration = "",
  intent?: number,
  plan?: string,
  customer?: string,
) {
  const message = [partner.message];
  if (customer) message.push("My name is " + customer + ".");
  if (configuration)
    message.push("Preferred residence: " + configuration + ".");
  if (plan) message.push("Requested plan: " + plan + ".");
  if (configuration && intent === 1)
    message.push("I'd like to book a private site visit.");
  if (configuration && intent === 3)
    message.push("Please include a price breakup.");
  return (
    "https://wa.me/" +
    partner.whatsapp +
    "?text=" +
    encodeURIComponent(message.join(" "))
  );
}

export function ContactLinks({
  placement = "form",
  configuration = "",
  intent,
  plan,
}: ContactProps) {
  const short = placement === "floating";
  const href = whatsappLink(configuration, intent, plan);
  return (
    <div className={"partnerLinks contact-" + placement}>
      <a
        href={"tel:" + partner.phone}
        onClick={() => track("click_call", placement, configuration)}
        aria-label={"Call " + partner.phoneLabel}
        title={"Call " + partner.phoneLabel}
      >
        <Icon type="phone" />
        <span>{short ? "Call" : partner.phoneLabel}</span>
      </a>
      <a
        href={href}
        onClick={() => track("click_whatsapp", placement, configuration)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={"WhatsApp " + partner.phoneLabel + " (opens in new tab)"}
        title="WhatsApp"
      >
        <Icon type="whatsapp" />
        <span>{placement==="followup"?"Follow up on WhatsApp":"WhatsApp"}</span>
      </a>
      {(placement === "footer" || placement === "form") && partner.email && (
        <a href={"mailto:" + partner.email}>{partner.email}</a>
      )}
    </div>
  );
}
export function Privacy() {
  return (
    <details className="privacy">
      <summary>Privacy Policy</summary>
      <p>
        {partner.name || "The authorised channel partner"} uses your contact
        information, preferences and campaign source to respond to this enquiry,
        arrange a visit and measure campaign results. The partner’s CRM
        processes these details. Campaign identifiers may be kept in session
        storage for this visit. Contact the partner to request correction,
        deletion or withdrawal of consent. Opening films, maps or tours connects
        to the respective provider under its privacy policy.
      </p>
    </details>
  );
}
const phoneHelp="Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9. You can include +91.";
const leadErrors:Record<string,string>={
  phone:phoneHelp,
  consent:"Please confirm your consent to be contacted.",
  invalid:"Check your name, mobile number, email and residence selection, then try again.",
  duplicate:"A similar enquiry was just submitted. Please wait a minute before trying again.",
  changed:"This request has changed. Please review the details before submitting again.",
  pending:"Your earlier request is still processing. Please wait a few seconds and retry.",
  rate_limited:"Too many attempts. Please wait one minute before trying again.",
  unavailable:"Online enquiries are currently unavailable. Please call or use WhatsApp.",
  unconfirmed:"We couldn’t confirm your enquiry. Your details are still here. Please retry or contact us on WhatsApp.",
};
async function retryKey(fields:unknown[]) {
 const bytes=new TextEncoder().encode(JSON.stringify(fields));
 const hash=await crypto.subtle.digest("SHA-256",bytes);
 return "crown:pending:"+Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("");
}
export function LeadForm({ intent, home, plan }: RequestInfo) {
  const enabled = useContext(Connected);
  const preferred = useContext(PreferredHome);
  const initial = home ?? (plan ? undefined : preferred);
  const [manual, setChosen] = useState<string>();
  const chosen = manual ?? (initial === undefined ? "" : configNames[initial]);
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const lock = useRef(false);
  const receipt = useRef<{key:string;id:string} | null>(null);
  const [problem,setProblem]=useState("");
  const selected = homes[configNames.indexOf(chosen)];
  const busy=state==="loading";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(lock.current || !enabled) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const mobile = indianMobile(String(data.mobile).trim());
    if (!mobile || data.consent !== "on") {
      setState("error");
      setProblem(!mobile ? phoneHelp : "Please confirm your consent to be contacted.");
      return;
    }
    lock.current=true;
    setState("loading");
    setProblem("");
    try{
      // Keep an opaque retry key across remounts and refreshes. No contact details in storage.
      const key=await retryKey([String(data.fullName).trim(),mobile,String(data.email).trim(),chosen,intent,plan]);
      if (receipt.current?.key !== key) {
        let id=crypto.randomUUID() as string;
        try {
          const pending=JSON.parse(sessionStorage.getItem(key) || "null");
          if (pending?.expires>Date.now() && typeof pending.id==="string") id=pending.id;
          sessionStorage.setItem(key,JSON.stringify({id,expires:Date.now()+24*3600000}));
        }catch{ /* A blocked storage policy still allows in-form retries. */ }
        receipt.current={key,id};
      }
      const response=await fetch("/api/enquiry",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...data,mobile,id:receipt.current.id,intent:intents[intent],plan,campaign:campaign(),pageUrl:window.location.href}),
        signal:AbortSignal.timeout(20000)
      });
      const result=await response.json();
      if (!response.ok || result.ok!==true) {
        setProblem(leadErrors[result.code] || leadErrors.unconfirmed);
        setState("error");
        return;
      }
      try{sessionStorage.removeItem(key);sessionStorage.setItem(autoPopupKey,"1")}catch{}
      setState("success");
      // The lead is saved in Google Sheets; now continue the conversation on WhatsApp.
      const chat=whatsappLink(chosen,intent,plan,String(data.fullName).trim().replace(/\s+/g," ").slice(0,90));
      setTimeout(()=>{window.location.href=chat},1800);
      const w=window as Window & {dataLayer?:unknown[]};
      (w.dataLayer??=[]).push({event:"generate_lead",lead_type:intents[intent],configuration:chosen});
    }catch{
      setState("error");
      setProblem(leadErrors.unconfirmed);
    }finally{
      lock.current=false;
    }
  }
  if(state==="success") return (
    <div className="leadSuccess">
      <div role="status" aria-live="polite">
        <i aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="m4 12 5 5L20 6" /></svg></i>
        <h3>Thank you for your interest in Crown at Aquaview.</h3>
        <p>Our team will contact you shortly.</p>
        <p className="redirectNote">Opening WhatsApp…</p>
      </div>
      <ContactLinks placement="followup" configuration={chosen} intent={intent} plan={plan}/>
    </div>
  );
  return (
    <form onSubmit={submit} className="lead" aria-busy={busy}>
      {((selected && selected !== homes[0]) || plan) && (
        <p>
          {selected && selected !== homes[0] && (
            <>Selected residence from ₹{selected.price} Cr*</>
          )}
          {selected && selected !== homes[0] && plan && <br />}
          {plan}
        </p>
      )}
      <ContactLinks configuration={chosen} intent={intent} plan={plan} />
      <label>
        Full name
        <input
          name="fullName" readOnly={busy}
          autoComplete="name"
          required
          minLength={2}
          maxLength={90}
          pattern=".*\S.*\S.*"
        />
      </label>
      <label>
        Mobile number
        <input
          name="mobile" readOnly={busy}
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          maxLength={20}
          placeholder="+91"
          title={phoneHelp}
          onInput={e=>{const input=e.currentTarget; input.setCustomValidity(input.value && !indianMobile(input.value.trim())?phoneHelp:"")}}
        />
      </label>
      <label>
        Email address (optional)
        <input
          name="email" readOnly={busy}
          type="email"
          maxLength={160}
          pattern=".+@.+[.].+"
          autoComplete="email"
        />
      </label>
      <label>
        Preferred configuration
        <select
          name="configuration" disabled={busy}
          value={chosen}
          onChange={(e) => setChosen(e.target.value)}
        >
          <option value="">Help me choose</option>
          {configNames.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <input
        name="website"
        type="text"
        aria-label="Leave this field blank"
        hidden
        autoComplete="off"
        tabIndex={-1}
      />
      <label className="consent">
        <input name="consent" type="checkbox" required disabled={busy} />I agree to be contacted
        by {partner.name || "the authorised channel partner"} about Crown at
        Aquaview by phone, email or WhatsApp.
      </label>
      <Privacy />
      <button className="cta" disabled={!enabled || state === "loading"}>
        {state === "loading"
          ? "Sending…"
          : state==="error" ? "Retry enquiry" : intent === 1
            ? "Schedule your private visit"
            : intents[intent]}{" "}
        <Icon />
      </button>
      {!enabled && (
        <p className="notice">
          Online enquiries are currently unavailable. Please call or use WhatsApp.
        </p>
      )}
      {state==="error" && <p role="alert">{problem}</p>}
    </form>
  );
}
