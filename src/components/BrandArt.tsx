import type { ReactNode } from "react";
import { REVERIE_LOOKS, type ReverieLookId } from "@/lib/reverie-looks";

/** Reverie is Focus's guide. App identity assets never enter a customer's export. */
export function BrandLogo({
  variant = "focus",
  decorative = false,
}: {
  variant?: "focus" | "vision" | "horizon" | "telescope" | "target";
  decorative?: boolean;
}) {
  return (
    <img
      src={
        {
          focus: "/brand/focus-aim.png",
          vision: "/brand/vision-imagine.png",
          horizon: "/brand/horizon-next.png",
          telescope: "/brand/telescope-explore.png",
          target: "/brand/target-prepare.png",
        }[variant]
      }
      alt={decorative ? "" : variant.charAt(0).toUpperCase() + variant.slice(1)}
      width={variant === "focus" ? 768 : 1020}
      height={variant === "focus" ? 256 : 340}
      className={`brand-logo brand-logo--${variant}`}
      decoding="async"
    />
  );
}

export function ReverieArt({ pose }: { pose: "library" | "handoff" }) {
  return (
    <img
      src={`/brand/cat-${pose}.png`}
      alt=""
      width={pose === "library" ? 384 : 320}
      height={pose === "library" ? 351 : 292}
      className={`reverie-art reverie-art--${pose}`}
      loading="lazy"
      decoding="async"
    />
  );
}

/** One of Reverie's looks. Decorative: the words around her carry the meaning. */
export function ReverieLook({
  look,
  size = 160,
  className = "",
  eager = false,
}: {
  look: ReverieLookId;
  /** Rendered height in CSS pixels; width follows the artwork's ratio. */
  size?: number;
  className?: string;
  eager?: boolean;
}) {
  const art = REVERIE_LOOKS[look];
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden="true"
      data-reverie-look={look}
      width={Math.round((art.width / art.height) * size)}
      height={size}
      className={`reverie-look ${className}`.trim()}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** Reverie in the look for a screen, with her line as real, readable text. */
export function ReverieCue({
  look,
  children,
  size = 96,
}: {
  look: ReverieLookId;
  children: ReactNode;
  size?: number;
}) {
  return (
    <aside className="reverie-cue" aria-label="Tip from Reverie">
      <ReverieLook look={look} size={size} eager />
      <p>
        <span className="reverie-cue-name">Reverie</span>
        {children}
      </p>
    </aside>
  );
}
