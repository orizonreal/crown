"use client";
import { useState, useEffect } from "react";
import { faq, rera, registry, name, location, films } from "@/data/project";
import { partner } from "@/data/partner";
import { Label, Photo, Icon, Logo, Dialog } from "./ui";
import {
  EnquiryProvider,
  LeadForm,
  Privacy,
  ContactLinks,
  useEnquiry,
} from "./Lead";
import Hero, { Links } from "./Hero";
import { Plans, Residences } from "./Residences";
import {
  Amenities,
  Gallery,
  Cinema,
  Progress,
  Connectivity,
} from "./Experiences";
import { Viewer, type Album } from "./Viewer";

function Overview() {
  const enquire = useEnquiry();
  return (
    <>
      <section className="overview pad wrap" id="overview">
        <div className="split">
          <div className="introPhoto">
            <Photo
              id="dawn"
              alt="Morning light on Crown across the water"
              sizes="(max-width: 800px) 100vw, 50vw"
            />
          </div>
          <div>
            <Label>Crown at Aquaview</Label>
            <h2>
              <span>An address</span> <em>by the water</em>
            </h2>
            <p>
              Crown rises beside the East Kolkata Wetlands, just off Sector V in
              Mahisbathan. Four G+29 towers and one G+30 tower share 50,000 sq.
              ft. of landscaped grounds.
            </p>
            <p>
              Explore three-bedroom residences in T2 and four-bedroom residences
              in T4.
            </p>
            <button className="textLink" onClick={() => enquire(2)}>
              Request brochure <Icon type="save" />
            </button>
          </div>
        </div>
        <div className="stats">
          {[
            [5, "Residential towers"],
            [528, "Residences"],
            [50000, "Sq. ft. of landscaping"],
            ["T2 & T4", "Currently offered"],
          ].map(([n, t]) => (
            <div key={t}>
              <strong data-count={typeof n === "number" ? n : undefined}>
                {n.toLocaleString("en-IN")}
              </strong>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="wetlands dark">
        <Photo
          id="wetlands"
          alt="Aerial view across the waterways and greenery of the East Kolkata Wetlands"
        />
        <div>
          <Label>The outlook</Label>
          <h2>
            East Kolkata <em>Wetlands</em>
          </h2>

          <small>
            Illustrative view. Outlook varies by floor and orientation.
          </small>
        </div>
      </section>
    </>
  );
}
function Architecture() {
  return (
    <section className="design dark">
      <Photo
        id="skywalk"
        alt="The rooftop path between planting and the Sky Club"
        sizes="(max-width: 800px) 105vw, max(50vw, 1100px)"
      />
      <div>
        <h2>
          Architecture <em>&amp; landscape</em>
        </h2>
        <h3>Sanon &amp; Sen Associates</h3>
        <p>
          The architects looked to the wetlands for the soft curves that trace
          Crown’s roofline.
        </p>
        <h3>PLA Studio</h3>
        <p>
          The landscape designers linked areas for play, exercise and rest with
          shaded paths and a raised walkway.
        </p>
      </div>
    </section>
  );
}
function Footer() {
  const enquire = useEnquiry();
  return (
    <>
      <section id="contact" className="visit dark">
        <div className="wrap split pad">
          <div className="visitView">
            <h2>
              Visit <em>Crown</em>
            </h2>
            <p>
              Compare T2 and T4 layouts and ask about the view from your
              preferred floor.
            </p>
            <Photo
              id="arrival"
              sizes="(max-width: 800px) 100vw, 54vw"
              alt="A landscaped entrance court at Crown"
            />
          </div>
          <div>
            <h3>Arrange your visit</h3>
            <LeadForm intent={1} />
          </div>
        </div>
      </section>
      <section id="faq" className="faq wrap pad">
        <div>
          <h2>
            Your questions, <em>answered</em>
          </h2>
        </div>
        <div>
          {Object.entries(faq).map(([q, a]) => (
            <details key={q} name="faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="dark">
        <div className="wrap">
          <div className="footGrid">
            <div className="footBrand">
              <Logo />
              <p>{location.replace("Sector V", "Sector\u00a0V")}</p>
            </div>
            <nav aria-label="Footer">
              <h3>Quick links</h3>
              <Links />
              <a href="#films">Films</a>
              <a href="#faq">FAQs</a>
            </nav>
            <div className="footContact">
              <h3>Get in touch</h3>
              <ContactLinks placement="footer" />
            </div>
            <div className="footVisit">
              <h3>Private site visit</h3>
              <button type="button" className="cta" onClick={() => enquire(1)}>
                Book a visit <Icon />
              </button>
            </div>
          </div>
          <div className="footLegal">
            <div className="registration">
              <a href={registry} target="_blank" rel="noopener noreferrer">
                RERA {rera}
                <Icon />
              </a>
              <span>Registered promoter · Aarika Construction LLP</span>
              {partner.registration && (
                <span>Agent registration · {partner.registration}</span>
              )}
            </div>
            <p>
              {partner.name
                ? partner.name + ", the authorised channel partner, operates"
                : "An authorised channel partner operates"}{" "}
              this site independently of the developer and receives all
              enquiries.
            </p>
          </div>
          <div className="footPolicies">
            <Privacy />
            <details>
              <summary>Disclaimer</summary>
              <p>
                Crown and Crown at Aquaview refer to the same project. The
                project shares a sanctioned plan and certain installations,
                common areas and amenities with Ideal Aquaview. Refer to the
                agreement for shared-use arrangements.
              </p>
              <p>
                *Starting prices are indicative, subject to availability and
                change. Obtain a written quote for your unit. Images and renders
                are artists’ impressions or illustrations, except dated site
                photographs. Furniture, décor, landscaping and views are
                illustrative. Furnishings are excluded. Check current approved
                plans, areas and specifications before purchase. Travel
                distances are approximate.
              </p>
              <p>
                This material is for information only and does not constitute an
                offer or contract. The executed sale agreement governs any
                purchase. Project assets belong to their respective owners.
              </p>
            </details>
          </div>
          <div className="end">
            <span>
              © {new Date().getFullYear()} {name}
            </span>
            <span>
              Designed &amp; Developed by{" "}
              <a
                href="https://dishanwebwing.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Dishan Webwing <Icon />
              </a>
            </span>
            <a href="#home" className="toTop" aria-label="Back to top">
              <Icon type="down" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
function useMotion() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) return;
    const counters = new Map<HTMLElement, number>();
    const format = new Intl.NumberFormat("en-IN");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          target.classList.add("inView");
          target.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const start = performance.now(),
              value = Number(el.dataset.count);
            const count = (now: number) => {
              const t = Math.min(1, Math.max(0, (now - start) / 900));
              el.textContent = format.format(
                Math.round(value * (1 - (1 - t) ** 3)),
              );
              if (t < 1) counters.set(el, requestAnimationFrame(count));
              else counters.delete(el);
            };
            counters.set(el, requestAnimationFrame(count));
          });
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    document
      .querySelectorAll(
        ".pad h2,.stats,.introPhoto,.wetlands,.homeVisual,.resData,.clubGrid,.pair,.planGrid,.gallery,.poster,.mapArea,.design,.progressRow,.visit,.footGrid",
      )
      .forEach((el) => observer.observe(el));
    const stop = () => {
      observer.disconnect();
      counters.forEach((id, el) => {
        cancelAnimationFrame(id);
        el.textContent = format.format(Number(el.dataset.count));
      });
      counters.clear();
    };
    motion.addEventListener("change", stop, { once: true });
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, []);
}
export default function Site({ enabled }: { enabled: boolean }) {
  const [page, setPage] = useState(4),
    [album, setAlbum] = useState<Album>(),
    [film, setFilm] = useState<number>();
  useMotion();
  return (
    <EnquiryProvider enabled={enabled}>
      <a className="skip" href="#overview">
        Skip to project details
      </a>
      <main>
        <Hero watch={() => setFilm(0)} />
        <Overview />
        <Residences
          choose={(p) => {
            setPage(p);
            window.location.hash = "plans";
            document.getElementById("plans")?.scrollIntoView();
          }}
        />
        <Amenities show={setAlbum} />
        <Plans page={page} setPage={setPage} show={setAlbum} />
        <Gallery show={setAlbum} />
        <Cinema watch={setFilm} />
        <Connectivity show={setAlbum} />
        <Architecture />
        <Progress show={setAlbum} />
      </main>
      <Footer />
      {album && <Viewer album={album} close={() => setAlbum(undefined)} />}
      {film !== undefined && (
        <Dialog
          label={films[film][0]}
          kind="videoDialog"
          onClose={() => setFilm(undefined)}
        >
          <iframe
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            title={films[film][0]}
            src={
              "https://www.youtube-nocookie.com/embed/" +
              films[film][1] +
              "?autoplay=1&mute=1&rel=0"
            }
          />
          <a
            target="_blank"
            rel="noreferrer"
            href={"https://www.youtube.com/watch?v=" + films[film][1]}
          >
            Watch on YouTube <Icon />
          </a>
        </Dialog>
      )}
    </EnquiryProvider>
  );
}
