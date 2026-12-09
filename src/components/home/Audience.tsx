"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Audience } from "@/content/types";

/**
 * Renter / merchant switch shared by the hero and the "how it works"
 * section. Default is renter. Both toggles drive the same state, and the
 * page server-renders the renter variant so it is in the HTML on first load.
 */
type Ctx = { audience: Audience; setAudience: (a: Audience) => void; changed: boolean };

const AudienceContext = createContext<Ctx | null>(null);

function useAudience(): Ctx {
  const ctx = useContext(AudienceContext);
  if (!ctx) throw new Error("Audience components must be inside <AudienceProvider>");
  return ctx;
}

export function AudienceProvider({ children }: { children: ReactNode }) {
  const [audience, setAudienceState] = useState<Audience>("renter");
  const [changed, setChanged] = useState(false);
  const setAudience = (a: Audience) => {
    if (a === audience) return;
    setAudienceState(a);
    setChanged(true);
  };
  return <AudienceContext.Provider value={{ audience, setAudience, changed }}>{children}</AudienceContext.Provider>;
}

/**
 * Renders the block for the active audience. After the visitor switches, the
 * incoming block fades up (opacity only under reduced motion); nothing
 * animates on first load.
 */
export function ByAudience({ renter, merchant, className = "" }: { renter: ReactNode; merchant: ReactNode; className?: string }) {
  const { audience, changed } = useAudience();
  return (
    <div key={audience} data-audience={audience} className={`${changed ? "aud-swap" : ""} ${className}`}>
      {audience === "renter" ? renter : merchant}
    </div>
  );
}

const toggleTones = {
  /** On the navy hero card. */
  onNavy: {
    track: "bg-navy-raised",
    active: "bg-green text-ink-on-green",
    idle: "bg-transparent text-white hover:bg-white/10",
  },
  /** On a light section. */
  onLight: {
    track: "bg-beige",
    active: "bg-navy text-white",
    idle: "bg-transparent text-navy hover:bg-navy/[0.06]",
  },
};

export function AudienceToggle({
  labels,
  groupLabel,
  tone,
}: {
  labels: { renter: string; merchant: string };
  groupLabel: string;
  tone: keyof typeof toggleTones;
}) {
  const { audience, setAudience } = useAudience();
  const t = toggleTones[tone];
  return (
    <div role="group" aria-label={groupLabel} data-audience-toggle className={`inline-flex gap-1.5 rounded-full p-1.5 ${t.track}`}>
      {(["renter", "merchant"] as const).map((a) => (
        <button
          key={a}
          type="button"
          aria-pressed={audience === a}
          onClick={() => setAudience(a)}
          className={`pill px-[18px] py-3 text-base sm:px-[26px] ${audience === a ? t.active : t.idle}`}
        >
          {labels[a]}
        </button>
      ))}
    </div>
  );
}

/**
 * Link to the business section that also asks the section to open the
 * registration form, so «سجّل منشأتك» in the hero lands on the form itself.
 */
export function OpenBizFormLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => window.dispatchEvent(new Event(OPEN_BIZ_FORM_EVENT))}>
      {children}
    </a>
  );
}

export const OPEN_BIZ_FORM_EVENT = "lend:open-biz-form";
