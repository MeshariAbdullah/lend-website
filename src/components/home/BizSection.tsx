"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content";
import { localeHref, merchantPortalUrl, type Locale } from "@/lib/i18n";
import { Icon } from "../Icon";
import { LeadForm } from "../sections/LeadForm";
import { OPEN_BIZ_FORM_EVENT } from "./Audience";

/** Footer row from the design: legal links, contact and copyright. */
export function FooterRow({ c, locale }: { c: SiteContent; locale: Locale }) {
  const links = [
    { href: localeHref(locale, "/privacy"), label: c.footer.privacy, internalPage: true },
    { href: localeHref(locale, "/terms"), label: c.footer.terms, internalPage: true },
    { href: `${localeHref(locale)}#biz`, label: c.footer.contact, internalPage: false },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-3 border-t border-navy-rule pt-4 text-[15px]">
      <nav aria-label="Footer">
        <ul className="m-0 flex list-none flex-wrap gap-x-7 p-0">
          {links.map((l) => (
            <li key={l.href}>
              {l.internalPage ? (
                <Link href={l.href} className="inline-flex min-h-11 items-center text-on-navy-link underline-offset-4 hover:text-white hover:underline">
                  {l.label}
                </Link>
              ) : (
                <a href={l.href} className="inline-flex min-h-11 items-center text-on-navy-link underline-offset-4 hover:text-white hover:underline">
                  {l.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <p className="m-0 text-sm text-on-navy-faint">{c.footer.copyright}</p>
    </div>
  );
}

/** Footer used on pages other than the homepage (privacy, terms). */
export function SiteFooter({ c, locale }: { c: SiteContent; locale: Locale }) {
  return (
    <footer className="px-4 pb-4">
      <div className="mx-auto max-w-[1376px] rounded-[32px] bg-navy px-6 pb-9 pt-2 text-white sm:px-8">
        <FooterRow c={c} locale={locale} />
      </div>
    </footer>
  );
}

/**
 * Closing business section: «سجّل منشأتك» opens the existing business
 * registration form (posts to /api/leads, unchanged); «دخول التجار» goes to
 * the merchant portal. The site footer sits at the bottom of the same card.
 */
export function BizSection({ c, locale }: { c: SiteContent; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const copy = c.biz.form;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  // «سجّل منشأتك» in the hero asks this section to open the form.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_BIZ_FORM_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_BIZ_FORM_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <footer id="biz" aria-labelledby="biz-title" className="scroll-mt-24 px-4 pb-4">
      {/* Older links to the previous section ids still land here. */}
      <span id="contact" aria-hidden="true" />
      <span id="business" aria-hidden="true" />
      <div className="mx-auto flex max-w-[1376px] flex-col gap-12 rounded-[32px] bg-navy px-6 pb-9 pt-14 text-white sm:px-8 sm:pt-[72px]">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h2 id="biz-title" className="m-0 text-balance text-[clamp(30px,4vw,52px)] font-bold leading-[1.2]">
              {c.biz.title}
            </h2>
            <p className="m-0 text-lg text-hero-muted">{c.biz.body}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="interest-panel"
              className="pill min-h-14 bg-green px-8 py-4 text-[17px] text-ink-on-green hover:bg-green-hover"
            >
              {c.biz.register}
            </button>
            <a
              href={merchantPortalUrl}
              className="pill min-h-14 border border-white px-8 py-4 text-[17px] text-white hover:bg-white/10"
            >
              {c.biz.merchantPortal}
            </a>
          </div>
        </div>

        <div
          id="interest-panel"
          ref={panelRef}
          hidden={!open}
          role="region"
          aria-labelledby="interest-title"
          className="rounded-[20px] bg-white p-6 text-navy sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 id="interest-title" className="m-0 text-lg font-bold">
                {copy.title}
              </h3>
              <p className="m-0 mt-1 text-sm text-body">{copy.intro}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={copy.close}
              className="pill size-10 shrink-0 bg-beige text-navy hover:bg-canvas"
            >
              <Icon name="close" size={16} strokeWidth={1.8} />
            </button>
          </div>
          <div className="mt-6">
            {/* Remount on each open so a fresh form starts from a clean state. */}
            {open && <LeadForm copy={copy} locale={locale} onDone={close} autoFocus />}
          </div>
        </div>

        <FooterRow c={c} locale={locale} />
      </div>
    </footer>
  );
}
