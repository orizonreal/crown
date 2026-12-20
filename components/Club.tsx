import { useRef, useState } from "react";
import { amenities } from "@/data/project";
import { Photo, Icon, Tabs, Arrows } from "./ui";
import type { Show } from "./Viewer";
const scenes = [
  [
    ["pool", "Infinity pool", "Water meets the edge of the rooftop deck."],
    [
      "skywalk",
      "Skywalk",
      "The raised promenade connects four of Crown’s towers.",
    ],
    ["terrace", "Terrace garden", "A garden path above the city."],
    ["cafe", "The café", "A place to meet overlooking the skyline."],
  ],
  [
    ["yoga", "Yoga room", "An indoor space for a quieter start."],
    [
      "gym",
      "The gym",
      "Free weights and equipment beside full-height windows.",
    ],
    ["fitness", "Outdoor fitness", "Exercise stations among the trees."],
  ],
  [
    ["pickleball", "Pickleball court", "An outdoor court edged by planting."],
    ["basketball", "Half basketball court", "A practice court in the gardens."],
    ["games", "Games room", "Indoor recreation at the club."],
    ["play", "Adventure play", "Outdoor play for children aged six to twelve."],
  ],
  [
    ["walk", "Treetop walk", "Follow the raised path through the planting."],
    ["lawn", "Social lawn", "Open space for gatherings in the gardens."],
    [
      "seniors",
      "Senior citizens’ garden",
      "Places to pause along the garden trail.",
    ],
  ],
  [
    ["banquet", "Banquet hall", "A gathering space for celebrations."],
    ["library", "Library", "Reading and play share a space."],
    ["bbq", "Barbecue pavilion", "Meet outdoors under the trees."],
    ["lounge", "Business centre", "A quieter place for meetings."],
  ],
  [
    ["arrival", "Arrival court", "The landscaped approach to the residences."],
    ["garden", "Experience centre", "A view from the grounds."],
  ],
];
export function Club({ show }: { show: Show }) {
  const [category, setCategory] = useState(0);
  const [current, setCurrent] = useState(0);
  const start = useRef<[number, number] | null>(null);
  const dragged = useRef(false);
  const collection = scenes[category],
    group = amenities[category];
  const slides = collection.map(([id, title]) => ({ id, title }));
  const [photo, label, caption] = collection[current];
  const categories = amenities.map((g) => g.title);
  const step = (by: number) =>
    setCurrent((i) => (i + by + collection.length) % collection.length);
  return (
    <section className="dark amenities pad" id="amenities">
      <div className="wrap">
        <div className="clubHead">
          <h2>
            The <em>Sky Club</em>
            <br />
            &amp; grounds
          </h2>
          <Tabs
            label="Amenity group"
            items={categories}
            active={group.title}
            select={(t) => {
              setCategory(categories.indexOf(t));
              setCurrent(0);
            }}
          />
        </div>
        <figure className="clubGrid">
          <button
            className="clubStage"
            aria-label={"Enlarge " + label}
            onClick={() => {
              if (!dragged.current) show({ slides, index: current });
              dragged.current = false;
            }}
            onPointerDown={(e) => {
              dragged.current = false;
              start.current = [e.clientX, e.clientY];
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              if (!start.current) return;
              const dx = e.clientX - start.current[0],
                dy = e.clientY - start.current[1];
              start.current = null;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                dragged.current = true;
                step(dx < 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              start.current = null;
            }}
            onKeyDown={(e) => {
              dragged.current = false;
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
          >
            <Photo id={photo} alt={label} sizes="100vw" key={photo} />
            <i>
              <Icon type="expand" />
            </i>
          </button>
          <figcaption>
            <div aria-live="polite">
              <h3 key={photo}>{label}</h3>
              <p key={caption}>{caption}</p>
            </div>
            <Arrows step={step} count={collection.length} index={current} />
          </figcaption>
        </figure>
        <details className="clubList" key={group.title}>
          <summary>{group.title} · All facilities</summary>
          <p>{group.line}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
