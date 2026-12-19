import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { partner } from "@/data/partner";
import { configNames, intents, price, name, homes } from "@/data/project";
import { Dialog, Icon, Label } from "./ui";
type RequestInfo = { intent: number; home?: number; plan?: string };
type Open = (intent?: number, home?: number, plan?: string) => void;
const Enquiry = createContext<Open>(() => {});
const Connected = createContext(false);
export function useEnquiry() {
  return useContext(Enquiry);
}
const utm = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
];
function campaign() {
  const params = new URLSearchParams(window.location.search);
  const tags = Object.fromEntries(
    utm
      .filter((k) => params.has(k))
      .map((k) => [k, params.get(k)?.slice(0, 200)]),
  );
  try {
    if (Object.keys(tags).length)
      sessionStorage.setItem("crown:campaign", JSON.stringify(tags));
    else return JSON.parse(sessionStorage.getItem("crown:campaign") || "{}");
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
  useEffect(() => {
    campaign();
  }, []);
  const open: Open = (intent = 0, home, plan) =>
    setRequest({ intent, home, plan });
  return (
    <Connected.Provider value={enabled}>
      <Enquiry.Provider value={open}>
        {children}
        <div className="sticky">
          <button onClick={() => open(1)}>Book site visit</button>
          {partner.phone && <a href={"tel:" + partner.phone}>Call</a>}
          {partner.whatsapp ? (
            <WhatsApp />
          ) : (
            <button onClick={() => open()}>Enquire now</button>
          )}
        </div>
        {request && (
          <Dialog
            label={intents[request.intent]}
            onClose={() => setRequest(undefined)}
            kind="leadDialog"
          >
            <Label>{name}</Label>
            <h2>{intents[request.intent]}</h2>
            <LeadForm {...request} />
          </Dialog>
        )}
      </Enquiry.Provider>
    </Connected.Provider>
  );
}
function WhatsApp() {
  return (
    <a
      href={
        "https://wa.me/" +
        partner.whatsapp +
        "?text=" +
        encodeURIComponent(
          "I’d like details of the 3 and 4 BHK residences at " +
            name +
            " from " +
            price +
            ".",
        )
      }
      target="_blank"
      rel="noreferrer"
    >
      WhatsApp
    </a>
  );
}
export function ContactLinks() {
  return (
    <div className="partnerLinks">
      {partner.phone && <a href={"tel:" + partner.phone}>{partner.phone}</a>}
      {partner.whatsapp && <WhatsApp />}
      {partner.email && <a href={"mailto:" + partner.email}>{partner.email}</a>}
    </div>
  );
}
export function Privacy() {
  return (
    <details className="privacy">
      <summary>Privacy policy</summary>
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
export function LeadForm({ intent, home, plan }: RequestInfo) {
  const enabled = useContext(Connected);
  const [chosen, setChosen] = useState(
    home === undefined ? "" : configNames[home],
  );
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const lock = useRef(false);
  const requestId = useRef("");
  const selected = homes[configNames.indexOf(chosen)];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || !enabled) return;
    lock.current = true;
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    requestId.current ||= crypto.randomUUID();
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          id: requestId.current,
          intent: intents[intent],
          plan,
          campaign: campaign(),
        }),
      });
      if (!res.ok || !(await res.json()).ok) throw Error();
      setState("success");
      const w = window as Window & { dataLayer?: unknown[] };
      (w.dataLayer ??= []).push({
        event: "generate_lead",
        lead_type: intents[intent],
        configuration: chosen,
      });
    } catch {
      lock.current = false;
      setState("error");
    }
  }
  if (state === "success")
    return (
      <div role="status">
        <h3>Thank you for your enquiry.</h3>
        <p>
          The channel partner has received your request and will contact you.
          Site visits are confirmed separately.
        </p>
      </div>
    );
  return (
    <form onSubmit={submit} className="lead">
      <p>
        {name} · From {price}
        {selected && selected !== homes[0] && (
          <>
            <br />
            Selected residence from ₹{selected.price} Cr*
          </>
        )}
        {plan && (
          <>
            <br />
            {plan}
          </>
        )}
      </p>
      <label>
        Full name
        <input
          name="fullName"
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
          name="mobile"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          maxLength={16}
          placeholder="+91"
          pattern="[+]?[0-9]{10,15}"
          title="Enter 10 to 15 digits, optionally starting with +"
        />
      </label>
      <label>
        Email address (optional)
        <input
          name="email"
          type="email"
          maxLength={160}
          pattern=".+@.+[.].+"
          autoComplete="email"
        />
      </label>
      <label>
        Preferred configuration
        <select
          name="configuration"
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
        <input name="consent" type="checkbox" required />I agree to be contacted
        by {partner.name || "the authorised channel partner"} about Crown at
        Aquaview by phone, email or WhatsApp.
      </label>
      <Privacy />
      <button className="cta" disabled={!enabled || state === "loading"}>
        {state === "loading"
          ? "Sending…"
          : intent === 1
            ? "Schedule your private visit"
            : intents[intent]}{" "}
        <Icon />
      </button>
      {!enabled && (
        <p className="notice">Online enquiries are currently unavailable.</p>
      )}
      {state === "error" && (
        <p role="alert">
          We couldn’t confirm delivery. Please check your details and try again.
        </p>
      )}
      <ContactLinks />
    </form>
  );
}
