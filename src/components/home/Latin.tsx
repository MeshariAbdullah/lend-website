import type { ReactNode } from "react";

/**
 * Wraps Latin letters and digits inside Arabic copy so they render in Inter,
 * left-to-right ("R-2481", "450", "21/07"). English copy is returned as is.
 */
const LATIN_RUN = /([A-Za-z0-9][A-Za-z0-9/.\-:]*)/g;

export function Latin({ text, enabled }: { text: string; enabled: boolean }): ReactNode {
  if (!enabled) return text;
  const parts = text.split(LATIN_RUN);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="num">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
