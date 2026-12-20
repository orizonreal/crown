import { useContext, useState } from "react";
import { homes, specs } from "@/data/project";
import { Photo, Tabs, Icon, original } from "./ui";
import { Preference, useEnquiry } from "./Lead";
import type { Show } from "./Viewer";

export function Residences({ choose }: { choose: (page: number) => void }) {
  const [index, setIndex] = useState(0),
    h = homes[index],
    enquire = useEnquiry();
  const remember = useContext(Preference);
  const [layout, setLayout] = useState(false);
  const options = homes.map(
    (h) => h.tower + " · " + h.bhk + " BHK" + "\n" + h.baths + " toilets",
  );
  return (
    <section className="pad residences" id="residences">
      <div className="wrap">
        <h2>
          Residences <em>& prices</em>
        </h2>
        <Tabs
          label="Choose residence"
          annotation={(_, i) => (
            <span className="comparePrice">From ₹{homes[i].price} Cr*</span>
          )}
          active={options[index]}
          items={options}
          select={(id) => {
            const next = options.indexOf(id);
            remember(next);
            setLayout(next === 2);
            setIndex(next);
          }}
        />
        <div className="split">
          <div className="homeVisual">
            <div className={"resPhoto" + (layout ? " layoutView" : "")}>
              {layout ? (
                <div className="unitModel">
                  <Photo
                    id={"plan-" + h.plan}
                    alt={
                      h.tower +
                      " type " +
                      (index === 1 ? "B" : "A") +
                      " furnished layout"
                    }
                    sizes="(max-width:800px) 180vw,100vw"
                  />
                </div>
              ) : (
                <Photo
                  key={index}
                  id={index === 1 ? "kitchen" : "living"}
                  alt={
                    index === 1
                      ? "Kitchen at Crown"
                      : "Living and dining room at Crown"
                  }
                  sizes="(max-width:800px) 96vw,56vw"
                />
              )}
            </div>
            <div className="photoBar">
              <small>
                {layout
                  ? h.tower +
                    " · Type " +
                    (index === 1 ? "B" : "A") +
                    " example"
                  : "Artist’s impression"}
              </small>
              <button onClick={() => setLayout((v) => !v)}>
                {layout ? "See interior" : "See 3D layout"}{" "}
                <Icon type="arrow" />
              </button>
            </div>
          </div>
          <div className="resData" aria-live="polite">
            <p className="eyebrow">
              Tower {h.tower} &nbsp; / &nbsp; {h.baths} toilets
            </p>
            <h3>
              {h.bhk} BHK <em>Residence</em>
            </h3>
            <dl key={index}>
              {Object.entries({
                "Super built-up": h.area,
                Carpet: h.carpet,
                Balcony: h.balcony,
                ["Terrace" + (index < 2 ? " (select flats)" : "")]: h.terrace,
              }).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value} sq. ft.</dd>
                </div>
              ))}
            </dl>
            <p className="amount" key={h.price}>
              From{" "}
              <strong>
                <b>₹</b>
                {h.price} Cr*
              </strong>
            </p>
            <p>
              Includes{" "}
              {h.parking === 1 ? "one parking space" : "two parking spaces"},
              GST and EDC.
            </p>
            <div className="actions">
              <button className="cta" onClick={() => enquire(0, index)}>
                Enquire now <Icon />
              </button>
              <button className="textLink" onClick={() => choose(h.plan)}>
                View floor plan <Icon type="down" />
              </button>
            </div>
            <div className="actions">
              <button className="textLink" onClick={() => enquire(3, index)}>
                Request price breakup
              </button>
              <button className="textLink" onClick={() => enquire(1, index)}>
                Book site visit
              </button>
            </div>
          </div>
        </div>
        <small>
          *Indicative starting prices. Availability, final charges and areas
          depend on the chosen unit. Confirm with the channel partner.
        </small>
        <details className="specs">
          <summary>Apartment specifications</summary>
          <div>
            {Object.entries(specs).map(([k, v]) => (
              <div key={k}>
                <h4>{k}</h4>
                <p>{v}</p>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}

const towers = ["Master plan", "T2", "T4", "T1", "T3", "T5"];
const typical = ["6th, 9th … 27th", "7th, 10th … 28th", "8th, 11th … 26th"];
const plans = [
  { page: 4, tower: towers[0], type: "Site", label: "Master site plan" },
  ...[
    [2, 3, 3, 2],
    [4, 3, 3],
    [2, 2, 2, 2],
    [2, 2, 2, 2],
    [3, 3, 4, 3, 3, 3],
  ].flatMap((baths, i) => {
    const start = [13, 29, 5, 21, 36][i],
      tower = towers[i + 1];
    const floors =
      i === 1
        ? ["1st", "2nd, 5th … 26th", "3rd, 6th … 27th", "4th, 7th … 28th"]
        : [
            "5th",
            i === 4 ? "6th, 9th … 30th" : typical[0],
            typical[1],
            i === 4 ? "8th, 11th … 29th" : typical[2],
          ];
    return [
      ...baths.map((bath, j) => {
        const rooms = i === 1 ? 4 : i === 4 ? [3, 4, 5, 4, 3, 3][j] : 3;
        return {
          page: start + 4 + j,
          tower,
          type: rooms + " BHK · " + bath + " toilets",
          label: "Unit " + "ABCDEF"[j],
        };
      }),
      ...floors.map((floor, j) => ({
        page: start + j,
        tower,
        type: "Floor layouts",
        label: floor + (j ? " floors" : " floor"),
      })),
    ];
  }),
];
export function Plans({
  page,
  setPage,
  show,
}: {
  page: number;
  setPage: (n: number) => void;
  show: Show;
}) {
  const p = plans.find((plan) => plan.page === page)!,
    enquire = useEnquiry();
  const options = plans.filter((plan) => plan.tower === p.tower);
  const types = Array.from(new Set(options.map((o) => o.type)));
  const group = options.filter((o) => o.type === p.type);
  const slides = group.map((o) => ({
    id: "plan-" + o.page,
    title: o.page === 4 ? o.label : o.tower + " · " + o.label + " · " + o.type,
  }));
  const index = group.indexOf(p),
    slide = slides[index];
  const home = [17, 20].includes(page)
    ? 0
    : page === 18
      ? 1
      : [33, 34, 35].includes(page)
        ? 2
        : undefined;
  return (
    <section className="plans pad" id="plans">
      <div className="wrap">
        <h2>
          Master &amp; <em>floor plans</em>
        </h2>
        <Tabs
          label="Tower"
          annotation={(t) =>
            t === "Master plan" ? null : (
              <span>{t === "T2" || t === "T4" ? "On offer" : "Reference"}</span>
            )
          }
          items={towers}
          active={p.tower}
          select={(t) => setPage(plans.find((o) => o.tower === t)!.page)}
        />
        <div className="planGrid" data-sheet={page}>
          <button
            className="drawing"
            style={{ backgroundImage: "url(/media/" + slide.id + "-640.webp)" }}
            aria-label={"Enlarge " + slide.title}
            onClick={() => show({ slides, index, download: true })}
          >
            <Photo
              id={slide.id}
              key={slide.id}
              alt={slide.title}
              sizes="(max-width: 800px) 100vw, 65vw"
            />
            <i>
              <Icon type="expand" />
            </i>
          </button>
          <div>
            <p className="eyebrow">
              {page === 4
                ? "Master plan"
                : home === undefined
                  ? "Project reference"
                  : "Offered configuration"}
            </p>
            <h3 key={p.tower}>
              {page === 4 ? "The site" : "Tower " + p.tower}
            </h3>
            {page !== 4 && (
              <>
                <label>
                  Configuration
                  <select
                    value={p.type}
                    onChange={(e) =>
                      setPage(
                        options.find((o) => o.type === e.target.value)!.page,
                      )
                    }
                  >
                    {types.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <Tabs
                  label="Drawing"
                  items={group.map((o) => o.label)}
                  active={p.label}
                  select={(t) =>
                    setPage(group.find((g) => g.label === t)!.page)
                  }
                />
              </>
            )}
            <p>
              {page === 4
                ? "Locate the five towers, gardens and driveways. Current offers are limited to T2 and T4."
                : home === undefined
                  ? "Reference drawing only. This sheet may show areas or units outside the current offer."
                  : "Illustrative unit plan. Confirm the floor, terrace and final areas for your chosen home."}
            </p>
            <button
              className="cta"
              onClick={() => enquire(4, home, slide.title)}
            >
              Request floor plan <Icon />
            </button>
            <a className="textLink" href={original(slide.id)} download>
              Save drawing <Icon type="save" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
