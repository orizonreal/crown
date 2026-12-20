import { useRef, useState } from "react";
import {
  gallery,
  films,
  tour,
  updates,
  connections,
  directions,
  map,
} from "@/data/project";
import { Label, Photo, Tabs, Icon, Arrows } from "./ui";
import { Club } from "./Club";
import { videos } from "@/data/editorial.json";
import type { Show } from "./Viewer";
export function Amenities({ show }: { show: Show }) {
  return (
    <>
      <Club show={show} />
      <section className="landscape pad wrap split">
        <div>
          <h2>
            From garden trail <em>to treetops</em>
          </h2>
          <p>
            Walk among the trees or take the garden trail to the meditation
            court. The 50,000 sq. ft. landscape by international practice PLA
            Studio draws on the waterways of the East Kolkata Wetlands.
          </p>
          <a href="#gallery" className="textLink">
            Explore the gallery <Icon type="down" />
          </a>
        </div>
        <div className="pair">
          <Photo
            id="treetop"
            sizes="(max-width:800px) 80vw,45vw"
            alt="The elevated walk winding through the gardens"
          />
          <Photo
            id="lawn"
            sizes="(max-width:800px) 72vw,36vw"
            alt="Sunset over the social lawn"
          />
        </div>
      </section>
    </>
  );
}
export function Gallery({ show }: { show: Show }) {
  const strip = useRef<HTMLDivElement>(null);
  const scroll = (by: number) => {
    const row = strip.current;
    if (!row) return;
    const far = row.scrollWidth - row.clientWidth;
    if (by > 0 && row.scrollLeft >= far - 2) row.scrollTo({ left: 0 });
    else if (by < 0 && row.scrollLeft < 2) row.scrollTo({ left: far });
    else row.scrollBy({ left: by * row.clientWidth * 0.68 });
  };
  const [cat, setCat] = useState("Architecture");
  const slides = Object.entries(gallery[cat as keyof typeof gallery]).map(
    ([id, title]) => ({ id, title }),
  );
  return (
    <section className="gallery pad wrap" id="gallery">
      <div className="galleryHead">
        <h2>
          The <em>gallery</em>
        </h2>
        <Tabs
          items={Object.keys(gallery)}
          label="Gallery category"
          active={cat}
          select={setCat}
        />
      </div>
      <div
        ref={strip}
        className={"mosaic count" + slides.length}
        data-collection={cat}
        key={cat}
      >
        {slides.map(({ id, title }, index) => (
          <button key={id} onClick={() => show({ slides, index })}>
            <Photo id={id} alt={title} sizes="(max-width: 800px) 90vw, 57vw" />
            <span>
              {title}
              <Icon type="expand" />
            </span>
          </button>
        ))}
      </div>
      <div className="galleryEnd">
        <small>Artist’s impressions. Views vary by residence.</small>
        <div className="arrows">
          <button
            aria-label="Previous gallery views"
            onClick={() => scroll(-1)}
          >
            <Icon type="arrow" />
          </button>
          <button aria-label="Next gallery views" onClick={() => scroll(1)}>
            <Icon type="arrow" />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Cinema({ watch }: { watch: (i: number) => void }) {
  const [film, setFilm] = useState(0);
  const [title, , photo] = films[film];
  return (
    <section className="cinema" id="films">
      <div className="poster dark">
        <Photo
          key={photo}
          id={photo}
          alt=""
          sizes="(max-width:800px) 120vw,100vw"
        />
        <div>
          <h2 aria-live="polite" key={title}>
            {title}
          </h2>
          <button
            className="play"
            aria-label={"Play " + title}
            onClick={() => watch(film)}
          >
            <Icon type="play" />
          </button>
        </div>
      </div>
      <div className="wrap filmControls">
        <div className="filmStrip" role="group" aria-label="Choose a film">
          {films.map(([t, id], i) => (
            <button
              key={id}
              title={videos[id as keyof typeof videos]}
              aria-pressed={film === i}
              onClick={() => setFilm(i)}
            >
              <img
                src={"/media/" + id + ".jpg"}
                alt=""
                loading="lazy"
                width="480"
                height="360"
              />
              <span>{t}</span>
            </button>
          ))}
        </div>
        <a className="textLink" href={tour} target="_blank" rel="noreferrer">
          Take a 360° virtual tour <Icon />
        </a>
      </div>
    </section>
  );
}
export function Connectivity({ show }: { show: Show }) {
  const [interactive, setInteractive] = useState(false);
  const title = "Official location map and distance chart";
  const featured = [
    [
      "Sector V Metro",
      connections["Road & transport"]["Sector V Metro, Salt Lake"],
    ],
    ["Axis Mall", connections["Shopping & cinema"]["Axis Mall"]],
    ["Tata Medical Centre", connections.Healthcare["Tata Medical Centre"]],
    [
      "Salt Lake Shikha Niketan",
      connections["Schools & university"]["Salt Lake Shikha Niketan"],
    ],
  ];
  return (
    <section className="pad" id="location">
      <div className="wrap split">
        <div>
          <Label>Mahisbathan, Kolkata</Label>
          <h2>
            Just off <em>Sector V</em>
          </h2>
          <div className="distances">
            {featured.map(([place, km]) => (
              <div key={place}>
                <strong>
                  {km} <em>km</em>
                </strong>
                {place}
              </div>
            ))}
          </div>
          {Object.entries(connections).map(([k, v]) => (
            <details key={k} name="distance">
              <summary>{k}</summary>
              <dl>
                {Object.entries(v).map(([place, km]) => (
                  <div key={place}>
                    <dt>{place}</dt>
                    <dd>{km} km</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
          <small>Approximate distances published by the project.</small>
        </div>
        <div className="mapArea">
          <Tabs
            label="Map view"
            items={["Location map", "Interactive map"]}
            active={interactive ? "Interactive map" : "Location map"}
            select={(id) => setInteractive(id === "Interactive map")}
          />
          {interactive ? (
            <iframe
              title="Crown at Aquaview on Google Maps"
              src={map}
              allowFullScreen
            />
          ) : (
            <button
              className="drawing"
              onClick={() =>
                show({
                  index: 0,
                  slides: [{ title, id: "plan-3" }],
                  download: true,
                })
              }
            >
              <Photo
                id="locality"
                alt="Mahisbathan and Sector V. Open the full location map and distance chart"
                sizes="(max-width: 800px) 100vw, 50vw"
              />
              <i>
                <Icon type="expand" />
              </i>
            </button>
          )}
          <a
            className="textLink"
            href={directions}
            target="_blank"
            rel="noreferrer"
          >
            Get directions <Icon />
          </a>
        </div>
      </div>
    </section>
  );
}
export function Progress({ show }: { show: Show }) {
  const [month, setMonth] = useState("November 2026"),
    [index, setIndex] = useState(2);
  const [prefix, count] = updates[month as keyof typeof updates];
  const slides = Array.from({ length: count }, (_, i) => ({
    id: prefix + (i + 1),
    title: "Construction · " + month + " · " + (i + 1),
  }));
  const current = slides[index];
  return (
    <section className="progress pad wrap" id="updates">
      <h2>
        Construction <em>updates</em>
      </h2>
      <Tabs
        label="Construction date"
        items={Object.keys(updates)}
        active={month}
        select={(m) => {
          setMonth(m);
          setIndex(m === "November 2026" ? 2 : 0);
        }}
      />
      <div className="progressRow">
        <button className="drawing" onClick={() => show({ slides, index })}>
          <Photo
            id={current.id}
            key={current.id}
            alt={current.title}
            sizes="(max-width: 800px) 100vw, 60vw"
          />
          <i>
            <Icon type="expand" />
          </i>
        </button>
        <div>
          <h3 key={month}>{month}</h3>
          <div className="thumbs" key={month}>
            {slides.map(({ id, title }, i) => (
              <button
                key={id}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <Photo
                  id={id}
                  alt={title}
                  sizes="(max-width: 800px) 22vw, 120px"
                />
              </button>
            ))}
          </div>
          <Arrows
            index={index}
            count={count}
            step={(n) => setIndex((index + n + count) % count)}
          />
        </div>
      </div>
    </section>
  );
}
