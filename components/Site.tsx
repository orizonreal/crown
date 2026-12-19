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
              An address <em>by the water</em>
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
function Team() {
  return (
    <>
      <section className="design dark">
        <Photo
          id="skywalk"
          alt="The rooftop path between planting and the Sky Club"
          sizes="(max-width: 800px) 105vw, max(50vw, 1100px)"
        />
        <div>
          <Label>The designers</Label>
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
            The landscape designers linked areas for play, exercise and rest
            with shaded paths and a raised walkway.
          </p>
        </div>
      </section>
      <Developer />
    </>
  );
}
function Developer() {
  return (
    <section className="developers pad wrap" id="developers">
      <Label>The developers</Label>
      <h2>
        Sugam <em>Homes</em>
      </h2>
      <p>
        Sugam Group has more than 35 years of experience and has completed over
        25 projects spanning 11 million sq. ft. Its work in Kolkata includes
        Sugam Habitat, Hungerford House and Sugam Business Park in Sector V.
      </p>
      <div className="logos">
        {["Sugam", "Diamond Group", "Purti Homes", "Teej Group"].map(
          (title, i) => (
            <img
              key={title}
              src={
                "/media/" +
                (i === 3 ? "Teej-Logo.png" : "inn" + (i + 1) + ".svg")
              }
              alt={title}
            />
          ),
        )}
      </div>
      <p>
        Sugam Group, Diamond Group, Purti Realty and Teej Group are the
        development partners. Aarika Construction LLP is the registered
        promoter.
      </p>
    </section>
  );
}
function Footer() {
  return (
    <>
      <section id="contact" className="visit dark">
        <div className="wrap split pad">
          <div>
            <Label>Private site visit</Label>
            <h2>
              Visit <em>Crown</em>
            </h2>
            <p>
              Compare T2 and T4 layouts and ask about the view from your
              preferred floor.
            </p>
            <Photo
              id="arrival"
              sizes="(max-width: 800px) 100vw, 50vw"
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
          <Label>FAQs</Label>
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
            <div>
              <Logo />
              <p>{location}</p>
              <a href={registry} target="_blank" rel="noreferrer">
                {rera} <Icon />
              </a>
            </div>
            <nav aria-label="Footer">
              <Links />
              <a href="#faq">FAQs</a>
            </nav>
            <div>
              <h3>{partner.name || "Authorised channel partner"}</h3>
              <p>
                This website is operated by{" "}
                {partner.name || "an authorised channel partner"} independently
                of the developer. All enquiries go to the channel partner.
              </p>
              {partner.registration && (
                <p>Agent registration · {partner.registration}</p>
              )}
              <ContactLinks />
            </div>
          </div>
          <Privacy />
          <details>
            <summary>Terms & disclaimers</summary>
            <p>
              Crown and Crown at Aquaview refer to the same project. The project
              shares a sanctioned plan and certain installations, common areas
              and amenities with Ideal Aquaview. Refer to the agreement for
              shared-use arrangements.
            </p>
            <p>
              *Starting prices are indicative, subject to availability and
              change. Obtain a written quote for your unit. Images and renders
              are artists’ impressions or illustrations, except dated site
              photographs. Furniture, décor, landscaping and views are
              illustrative. Furnishings are excluded. Check current approved
              plans, areas and specifications before purchase. Travel distances
              are approximate.
            </p>
            <p>
              This material is for information only and does not constitute an
              offer or contract. The executed sale agreement governs any
              purchase. Project assets belong to their respective owners.
            </p>
          </details>
          <div className="end">
            <span>{name} · Kolkata</span>
            <a href="#home">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </>
  );
}
function useMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          target.animate(
            [
              { opacity: 0, transform: "translateY(22px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 580, easing: "ease-out" },
          );
          target.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const start = performance.now(),
              value = Number(el.dataset.count);
            function count(now: number) {
              const t = Math.max(0, Math.min(1, (now - start) / 900));
              el.textContent = Math.round(
                value * (1 - (1 - t) ** 3),
              ).toLocaleString("en-IN");
              if (t < 1) requestAnimationFrame(count);
            }
            requestAnimationFrame(count);
          });
        }),
      { rootMargin: "0px 0px -3% 0px" },
    );
    document
      .querySelectorAll(
        ".pad h2,.stats,.introPhoto,.pair,.design>img,.clubGrid,.mosaic,.homeVisual,.logos,.mapArea",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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
        <Amenities />
        <Plans page={page} setPage={setPage} show={setAlbum} />
        <Gallery show={setAlbum} />
        <Cinema watch={setFilm} />
        <Connectivity show={setAlbum} />
        <Team />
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
