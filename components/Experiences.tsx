import { useState } from "react";
import {
  amenities,
  gallery,
  films,
  tour,
  updates,
  connections,
  directions,
  map,
} from "@/data/project";
import { Label, Photo, Tabs, Icon, Arrows } from "./ui";
import type { Show } from "./Viewer";
export function Amenities() {
  const [index, setIndex] = useState(0);
  const categories = amenities.map((c) => c.title);
  const group = amenities[index];
  return (
    <>
      <section id="amenities" className="pad dark amenities">
        <div className="wrap">
          <Label>Amenities</Label>
          <h2>
            The <em>Sky Club</em> &amp; grounds
          </h2>
          <Tabs
            label="Amenity group"
            active={group.title}
            items={categories}
            select={(t) => setIndex(categories.indexOf(t))}
          />
          <div className="clubGrid" aria-live="polite">
            <Photo
              key={group.photo}
              id={group.photo}
              alt={group.title + " at Crown"}
              sizes="(max-width: 800px) 100vw, 55vw"
            />
            <div>
              <div className="clubIndex" aria-hidden="true">
                0{index + 1}
                <span />
                06
              </div>
              <h3>{group.title}</h3>
              <p>{group.line}</p>
              <ul>
                {group.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="landscape pad wrap split">
        <div>
          <Label>The landscape</Label>
          <h2>
            From garden trail <em>to treetops</em>
          </h2>
          <p>
            Walk among the trees or take the garden trail to the meditation
            court. PLA Studio’s 50,000 sq. ft. landscape draws on the waterways
            of the East Kolkata Wetlands.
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
  const [cat, setCat] = useState("Architecture");
  const slides = Object.entries(gallery[cat as keyof typeof gallery]).map(
    ([id, title]) => ({ id, title }),
  );
  return (
    <section className="gallery pad wrap" id="gallery">
      <Label>Project gallery</Label>
      <h2>
        Views <em>of Crown</em>
      </h2>
      <Tabs
        items={Object.keys(gallery)}
        label="Gallery category"
        active={cat}
        select={setCat}
      />
      <div
        className={"mosaic count" + slides.length}
        data-collection={cat}
        key={cat}
      >
        {slides.map(({ id, title }, index) => (
          <button key={id} onClick={() => show({ slides, index })}>
            <Photo id={id} alt={title} sizes="(max-width: 800px) 90vw, 63vw" />
            <span>
              {title}
              <Icon type="expand" />
            </span>
          </button>
        ))}
      </div>
      <small>Artist’s impressions. Views vary by residence.</small>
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
          <Label>Films of Crown</Label>
          <h2 aria-live="polite">{title}</h2>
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
  return (
    <section className="pad" id="location">
      <div className="wrap split">
        <div>
          <Label>Mahisbathan, Kolkata</Label>
          <h2>
            Just off <em>Sector V</em>
          </h2>
          <p>
            Stay close to the offices of Salt Lake and the schools, shops and
            hospitals of New Town.
          </p>
          {Object.entries(connections).map(([k, v], i) => (
            <details key={k} name="distance" open={i === 0}>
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
      <Label>From the site</Label>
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
          <h3>{month}</h3>
          <div className="thumbs">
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
