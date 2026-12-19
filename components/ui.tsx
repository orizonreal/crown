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
}: {
  id: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  full?: boolean;
}) {
  const { width, height, widths } = info(id);
  return (
    <img
      width={width}
      height={height}
      className={className}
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
export function Logo({ close }: { close?: () => void } = {}) {
  return (
    <a href="#home" className="logo" onClick={close}>
      <img width="393" height="103" src="/media/footerimg.svg" alt={name} />
    </a>
  );
}
const paths = {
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
}: {
  items: string[];
  active: string;
  select: (id: string) => void;
  label: string;
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map((t) => (
        <button key={t} aria-pressed={active === t} onClick={() => select(t)}>
          {t}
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
      onCancel={onClose}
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
