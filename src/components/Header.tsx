"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

export type NavLink = { href: string; label: string };

type Props = {
  homeHref: string;
  homeLabel: string;
  brandName: string;
  links: NavLink[];
  /** «دخول التطبيق»: always visible, on every screen size. */
  appLogin: NavLink;
  switchHref: string;
  switchLabel: string;
  switchTo: string;
  switchToShort: string;
  openMenu: string;
  closeMenu: string;
};

/**
 * Site header from the approved design: official logo, four section links,
 * language link and the green «دخول التطبيق» pill. It stays pinned so the app
 * entry is always one tap away; below lg the section links move into a menu.
 */
export function Header({
  homeHref,
  homeLabel,
  brandName,
  links,
  appLogin,
  switchHref,
  switchLabel,
  switchTo,
  switchToShort,
  openMenu,
  closeMenu,
}: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // A hairline appears once the page scrolls under the pinned header.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /**
   * Switching language keeps the reader on the same section: the current hash
   * is appended at click time (it never reaches the server). A full document
   * navigation rebuilds the page language and direction from scratch.
   */
  const onSwitch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    window.location.assign(new URL(`${switchHref}${window.location.hash}`, window.location.origin).href);
  };

  const toEnglish = switchHref.startsWith("/en");

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-beige/95 backdrop-blur-[2px] transition-[border-color] duration-200 ${
        scrolled || open ? "border-rule-soft" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 py-3 sm:px-6 lg:gap-8 lg:py-[18px]">
        <Link href={homeHref} className="shrink-0 rounded-control" aria-label={homeLabel}>
          <Logo markSize={36} label={brandName} wordmarkClassName="max-[399px]:hidden" />
        </Link>

        <nav aria-label="Primary" className="mx-auto hidden lg:block">
          <ul className="m-0 flex list-none items-center gap-7 p-0 text-[15px] font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-11 items-center whitespace-nowrap text-navy transition-colors hover:text-label">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:ms-0">
          <Link
            href={switchHref}
            hrefLang={toEnglish ? "en" : "ar"}
            lang={toEnglish ? "en" : "ar"}
            aria-label={switchLabel}
            onClick={onSwitch}
            className={`inline-flex min-h-11 items-center px-2 text-sm font-semibold text-navy transition-colors hover:text-label sm:px-2.5 ${
              toEnglish ? "font-sans" : "font-arabic"
            }`}
          >
            <span className="max-[399px]:hidden">{switchTo}</span>
            <span className="min-[400px]:hidden">{switchToShort}</span>
          </Link>
          <a
            href={appLogin.href}
            className="pill min-h-11 bg-green px-4 py-2.5 text-sm text-ink-on-green hover:bg-green-hover sm:px-5 sm:text-[15px]"
          >
            {appLogin.label}
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? closeMenu : openMenu}
            className="pill size-11 border border-rule bg-white text-navy lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} size={18} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div id="mobile-nav" hidden={!open} className="bg-beige lg:hidden">
        <nav aria-label="Mobile" className="mx-auto max-w-[1240px] px-4 pb-4 sm:px-6">
          <ul className="m-0 flex list-none flex-col border-t-2 border-navy p-0">
            {links.map((l) => (
              <li key={l.href} className="border-b border-rule">
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center text-lg font-semibold text-navy hover:text-label"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
