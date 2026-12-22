import previews from "@/data/previews.json";
import media from "@/data/media.json";
import { name } from "@/data/project";
import { useEffect, useRef, type ReactNode } from "react";

function info(id: string) {
  return media[id as keyof typeof media];
}
export function original(id: string) {
  return "/media/" + id + "-" + info(id).widths.at(-1) + ".webp";
}
export function Photo({
  id,
  alt = "",
  sizes = "100vw",
  priority = false,
  className = "",
  full = false,
  ready,
}: {
  id: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  full?: boolean;
  ready?: () => void;
}) {
  const { width, height, widths } = info(id);
  const preview = previews[id as keyof typeof previews];
  return (
    <img
      width={width}
      height={height}
      className={className}
      onLoad={ready}
      onError={ready}
      style={
        full || preview
          ? {
              backgroundImage: full
                ? "url(/media/" + id + "-" + widths[0] + ".webp)"
                : "url(" + preview + ")",
              backgroundRepeat: "no-repeat",
              backgroundSize: full ? "contain" : "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      sizes={full ? undefined : sizes}
      srcSet={
        full
          ? undefined
          : widths
              .map((w) => "/media/" + id + "-" + w + ".webp " + w + "w")
              .join(", ")
      }
      src={original(id)}
    />
  );
}
// Project developers: Sugam, Diamond Group and Purti Homes (white artwork).
export function Developers({ className = "" }: { className?: string }) {
  return (
    <div className={"developers " + className} role="group" aria-label="Developers">
      <img
        src="/media/dev-sugam.png"
        srcSet="/media/dev-sugam.png 1x, /media/dev-sugam@2x.png 2x"
        alt="Sugam Homes"
        width="38"
        height="24"
      />
      <i aria-hidden="true" />
      <img src="/media/dev-diamond.svg" alt="Diamond Group" width="32" height="24" />
      <i aria-hidden="true" />
      <img src="/media/dev-purti.svg" alt="Purti Homes" width="107" height="12" />
    </div>
  );
}
export function Logo({ close }: { close?: () => void } = {}) {
  return (
    <a href="#home" className="logo" onClick={close}>
      <img width="180" height="47" src="/media/logo.svg" alt={name} />
    </a>
  );
}
const paths = {
  phone:
    "M7.9 3.2a1.5 1.5 0 0 0-1.5-.9H3.9A1.7 1.7 0 0 0 2.2 4c.7 9.6 8.2 17.1 17.8 17.8a1.7 1.7 0 0 0 1.7-1.7v-2.5a1.5 1.5 0 0 0-.9-1.5l-4.1-1.8a1.5 1.5 0 0 0-1.7.3l-1.7 1.7a15.5 15.5 0 0 1-5.6-5.6L9.4 9a1.5 1.5 0 0 0 .3-1.7Z",
  whatsapp:
    "M3 21.2l1.3-4.7a9.4 9.4 0 1 1 3.4 3.4L3 21.2ZM9 7.4c-.9 0-1.6 1.3-1.6 2.3 0 2.5 4.2 6.8 7 6.8 1.2 0 2.3-.7 2.4-1.9l-2.7-1.3-1.2 1.1a8.6 8.6 0 0 1-3.1-3.1l1-1.3L9.6 7.4Z",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  out: "M5 19 19 5M6 5h13v13",
  plus: "M3 12h18M12 3v18",
  minus: "M3 12h18",
  close: "m4 4 16 16M4 20 20 4",
  menu: "M2 8h20M2 16h20",
  down: "M12 2v20m-6-6 6 6 6-6",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  save: "M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6",
  play: "M7 4 20 12 7 20Z",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};
export function Icon({ type = "out" }: { type?: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={type === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d={paths[type]} />
    </svg>
  );
}
export function Label({ children }: { children: ReactNode }) {
  return (
    <p className="label">
      <span aria-hidden="true" />
      {children}
    </p>
  );
}
export function Tabs({
  items,
  active,
  select,
  label,
  annotation,
}: {
  items: string[];
  active: string;
  select: (id: string) => void;
  label: string;
  annotation?: (id: string, index: number) => ReactNode;
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map((t, i) => (
        <button key={t} aria-pressed={active === t} onClick={() => select(t)}>
          {t}
          {annotation?.(t, i)}
        </button>
      ))}
    </div>
  );
}
export function Arrows({
  index,
  count,
  step,
}: {
  index: number;
  count: number;
  step: (by: number) => void;
}) {
  return (
    <div className="arrows">
      <button aria-label="Previous image" onClick={() => step(-1)}>
        <Icon type="arrow" />
      </button>
      <span aria-live="polite">
        {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
      </span>
      <button aria-label="Next image" onClick={() => step(1)}>
        <Icon type="arrow" />
      </button>
    </div>
  );
}
export function Dialog({
  children,
  label,
  onClose,
  kind = "",
}: {
  children: ReactNode;
  label: string;
  onClose: () => void;
  kind?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={kind}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div className="dialogBody">
        <button
          autoFocus
          className="close"
          aria-label="Close"
          onClick={onClose}
        >
          <Icon type="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
