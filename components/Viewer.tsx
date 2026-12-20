import { useState, useRef, useEffect, type PointerEvent } from "react";
import { Dialog, Photo, Arrows, Icon, original } from "./ui";
export type Slide = { id: string; title: string };
export type Album = { slides: Slide[]; index: number; download?: boolean };
export type Show = (album: Album) => void;
export function Viewer({ album, close }: { album: Album; close: () => void }) {
  const { slides, download } = album;
  const [index, setIndex] = useState(album.index);
  const item = slides[index];
  const [loaded, setLoaded] = useState("");
  const [zoom, setZoom] = useState(1);
  const frame = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({
    x: 0,
    y: 0,
    distance: 0,
    z: 1,
    left: 0,
    top: 0,
    pinch: false,
  });
  const distance = () => {
    const [a, b] = [...fingers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function scale(value: number) {
    const z = Math.min(5, Math.max(1, value)),
      box = frame.current;
    if (box && zoom !== z) {
      const oldLeft = box.scrollLeft,
        oldTop = box.scrollTop;
      const x = (box.scrollLeft + box.clientWidth / 2) / zoom,
        y = (box.scrollTop + box.clientHeight / 2) / zoom;
      const animate =
        !fingers.current.size &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => {
        box.scrollLeft = x * z - box.clientWidth / 2;
        box.scrollTop = y * z - box.clientHeight / 2;
        if (animate) {
          const dx = box.scrollLeft - oldLeft,
            dy = box.scrollTop - oldTop;
          box.firstElementChild?.animate(
            [
              {
                transformOrigin: "0 0",
                transform: `translate(${dx}px,${dy}px) scale(${zoom / z})`,
              },
              { transformOrigin: "0 0", transform: "none" },
            ],
            { duration: 240, easing: "cubic-bezier(.22,.68,.22,1)" },
          );
        }
      });
    }
    setZoom(z);
  }
  function step(by: number) {
    setZoom(1);
    setIndex((i) => (i + by + slides.length) % slides.length);
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const p = { x: e.clientX, y: e.clientY };
    fingers.current.set(e.pointerId, p);
    start.current = {
      ...p,
      z: zoom,
      distance: fingers.current.size === 2 ? distance() : 0,
      pinch: fingers.current.size >= 2,
      left: el.scrollLeft,
      top: el.scrollTop,
    };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = start.current;
    if (fingers.current.size === 2 && s.distance)
      scale((s.z * distance()) / s.distance);
    else if (!s.pinch && zoom > 1) {
      e.currentTarget.scrollLeft = s.left + s.x - e.clientX;
      e.currentTarget.scrollTop = s.top + s.y - e.clientY;
    }
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    const s = start.current,
      dx = e.clientX - s.x;
    fingers.current.delete(e.pointerId);
    if (
      zoom === 1 &&
      !s.pinch &&
      Math.abs(dx) > 55 &&
      Math.abs(dx) > Math.abs(e.clientY - s.y)
    )
      step(dx < 0 ? 1 : -1);
  }
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  });
  return (
    <Dialog label="Image viewer" kind="viewer" onClose={close}>
      <div className="viewerBar">
        <span key={item.id}>{item.title}</span>
        <div>
          <button
            className="fit"
            aria-label="Fit to screen"
            onClick={() => scale(1)}
          >
            Fit
          </button>
          <button
            aria-label="Zoom out"
            onClick={() => scale(zoom - 0.5)}
            disabled={zoom <= 1}
          >
            <Icon type="minus" />
          </button>
          <button
            onClick={() => scale(1)}
            aria-label={Math.round(zoom * 100) + "% · Reset zoom"}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            aria-label="Zoom in"
            onClick={() => scale(zoom + 0.5)}
            disabled={zoom >= 5}
          >
            <Icon type="plus" />
          </button>
          {download && (
            <a href={original(item.id)} download aria-label="Save drawing">
              <Icon type="save" />
            </a>
          )}
        </div>
      </div>
      {loaded !== item.id && (
        <span role="status" className="viewerLoading">
          Loading detail…
        </span>
      )}
      <div
        ref={frame}
        className="zoom"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
        onDoubleClick={() => scale(zoom === 1 ? 2 : 1)}
      >
        <div style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}>
          <Photo
            key={item.id}
            id={item.id}
            priority
            full
            alt={item.title}
            ready={() => setLoaded(item.id)}
          />
        </div>
      </div>
      {slides.length > 1 && (
        <Arrows count={slides.length} index={index} step={step} />
      )}
    </Dialog>
  );
}
