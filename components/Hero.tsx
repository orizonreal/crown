import { useEffect, useState } from "react";
import { nav, price, location, name } from "@/data/project";
import { Photo, Icon, Logo, Dialog, Developers } from "./ui";
import { ContactLinks, useEnquiry } from "./Lead";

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
  const closeMenu = () => {
    const panel =
      document.querySelector<HTMLDialogElement>("dialog.mobileMenu");
    if (!panel || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMenu(false);
      return;
    }
    if (panel.dataset.closing) return;
    panel.dataset.closing = "true";
    panel.animate([{ transform: "none" }, { transform: "translateX(-100%)" }], {
      duration: 230,
      easing: "ease-in",
      fill: "forwards",
    }).onfinish = () => setMenu(false);
  };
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
            s &&
            s.getBoundingClientRect().top <=
              Math.max(106, window.innerHeight * 0.2),
        )?.id || "",
      );
      setSolid(scrollY > 60);
      document.body.classList.toggle("showBar", scrollY > innerHeight * 0.65);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (
      typeof CSS !== "undefined" &&
      CSS.supports?.("animation-timeline", "scroll()")
    )
      return;
    const wordmark = document.querySelector<HTMLElement>(".crownDrift");
    const facts = document.querySelectorAll<HTMLElement>(".heroFacts, .hero .aquaview");
    const portrait = matchMedia("(max-aspect-ratio: 1/1)");
    if (!wordmark) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const t = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.8)));
      wordmark.style.transform =
        "translate3d(0," + (t * innerHeight * 0.46).toFixed(1) + "px,0)";
      const fade = portrait.matches
        ? String(Math.max(0, 1 - scrollY / (innerHeight * 0.22)))
        : "";
      facts.forEach((el) => (el.style.opacity = fade));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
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
        <Developers className="headerDevelopers" />
        <Logo />
        <nav aria-label="Main">
          <Links active={active} />
        </nav>
        <ContactLinks placement="header" />
        <button className="headerBtn" onClick={() => enquire()}>
          Enquire now <Icon />
        </button>
      </header>
      {menu && (
        <Dialog kind="mobileMenu" label="Navigation" onClose={closeMenu}>
          <Logo close={closeMenu} />
          <nav aria-label="Mobile">
            <Links close={closeMenu} />
            <a href="#films" onClick={closeMenu}>
              Project films
            </a>
            <a href="#updates" onClick={closeMenu}>
              Construction
            </a>
            <a href="#faq" onClick={closeMenu}>
              FAQs
            </a>
          </nav>
          <ContactLinks placement="menu" />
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
          <h1 aria-label={name + ": luxury 3 & 4 BHK flats near Sector V, Kolkata"}>
            <span className="srOnly">
              Crown at Aquaview by Sugam: luxury 3 &amp; 4 BHK flats near Salt
              Lake Sector V, Kolkata
            </span>
            <span className="aquaview">At Aquaview</span>
            <span className="crownDrift">
              <span className="crownMark">
                <img
                  src="/media/footerimg.svg"
                  alt="Crown at Aquaview"
                  width="393"
                  height="103"
                  fetchPriority="high"
                />
              </span>
            </span>
          </h1>
          <Photo
            id="hero"
            className="peak"
            alt="Crown at Aquaview towers with the illuminated Sky Club roofline"
            priority
            sizes="(max-aspect-ratio: 1/1) max(100vw, 86svh, 548px), max(100vw, 154svh, 945px)"
          />
        </div>
        <div className="heroFacts">
          <div className="heroDetail">
            <span>Luxury Residences</span>3 &amp; 4 BHK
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
            {location.replace(", off", ", Off")}
          </p>
          <button className="cta" onClick={() => enquire(1)}>
            Book a Private Site Visit{" "}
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
            Watch Project Film
          </button>
          <a href="#overview" aria-label="Discover the project overview">
            <span>Discover</span>
            <Icon type="down" />
          </a>
          <button onClick={() => enquire(2)}>
            Request Brochure <Icon type="save" />
          </button>
        </div>
      </section>
    </>
  );
}
