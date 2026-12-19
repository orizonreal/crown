import { useEffect, useState } from "react";
import { nav, price, location, name } from "@/data/project";
import { Photo, Icon, Logo, Dialog } from "./ui";
import { useEnquiry } from "./Lead";

export function Links({
  close,
  active,
}: {
  close?: () => void;
  active?: string;
}) {
  return (
    <>
      {Object.entries(nav).map(([id, label]) => (
        <a
          key={id}
          aria-current={active === id ? "location" : undefined}
          href={"#" + id}
          onClick={close}
        >
          {label}
        </a>
      ))}
    </>
  );
}
export default function Hero({ watch }: { watch: () => void }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");
  const [solid, setSolid] = useState(false);
  const enquire = useEnquiry();
  useEffect(() => {
    const sections = Object.keys(nav)
      .map((id) => document.getElementById(id))
      .reverse();
    const read = () => {
      setActive(
        sections.find(
          (s) =>
            s && s.getBoundingClientRect().top <= window.innerHeight * 0.29,
        )?.id || "",
      );
      setSolid(scrollY > 60);
      document.body.classList.toggle("showBar", scrollY > innerHeight * 0.65);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <>
      <header className={solid ? "solid" : ""}>
        <button
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menu}
          className="menu"
          onClick={() => setMenu(true)}
        >
          <span>
            <Icon type="menu" />
          </span>
          Menu
        </button>
        <Logo />
        <nav aria-label="Main">
          <Links active={active} />
        </nav>
        <button className="headerBtn" onClick={() => enquire()}>
          Enquire now <Icon />
        </button>
      </header>
      {menu && (
        <Dialog
          kind="mobileMenu"
          label="Navigation"
          onClose={() => setMenu(false)}
        >
          <Logo close={() => setMenu(false)} />
          <nav aria-label="Mobile">
            <Links close={() => setMenu(false)} />
            <a href="#films" onClick={() => setMenu(false)}>
              Project films
            </a>
            <a href="#updates" onClick={() => setMenu(false)}>
              Construction
            </a>
            <a href="#faq" onClick={() => setMenu(false)}>
              FAQs
            </a>
          </nav>
        </Dialog>
      )}
      <section className="hero dark" id="home" aria-label={name}>
        <div className="atmosphere" aria-hidden="true" />
        <div className="scene">
          <Photo
            id="hero"
            priority
            sizes="(max-aspect-ratio: 1/1) max(100vw, 86svh, 548px), max(100vw, 154svh, 945px)"
            alt="Crown at Aquaview towers with a curving, illuminated skyline at twilight"
          />
          <h1 aria-label={name}>
            <span className="aquaview">At Aquaview</span>
            <span className="crownMark">
              <img
                src="/media/footerimg.svg"
                alt="Crown at Aquaview"
                width="393"
                height="103"
                fetchPriority="high"
              />
            </span>
          </h1>
          <Photo
            id="hero"
            className="peak"
            priority
            sizes="(max-aspect-ratio: 1/1) max(100vw, 86svh, 548px), max(100vw, 154svh, 945px)"
          />
        </div>
        <div className="heroFacts">
          <div className="heroDetail">
            <span>Luxury residences</span>3 &amp; 4 BHK
          </div>
          <div className="heroDetail">
            <span>Starting from</span>
            <b>₹</b>
            {price.slice(1, -1)}
            <sup>*</sup>
          </div>
        </div>
        <div className="heroBase">
          <p className="address">
            <Icon type="pin" />
            {location}
          </p>
          <button className="cta" onClick={() => enquire(1)}>
            Book a private site visit{" "}
            <i>
              <Icon />
            </i>
          </button>
        </div>
        <div className="heroFoot">
          <button onClick={watch}>
            <i>
              <Icon type="play" />
            </i>{" "}
            Watch film
          </button>
          <a href="#overview" aria-label="Discover the project overview">
            <span>Discover</span>
            <Icon type="down" />
          </a>
          <button onClick={() => enquire(2)}>
            Request brochure <Icon type="save" />
          </button>
        </div>
      </section>
    </>
  );
}
