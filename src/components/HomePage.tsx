import { Header, type NavLink } from "@/components/Header";
import { AudienceProvider } from "@/components/home/Audience";
import { BizSection } from "@/components/home/BizSection";
import { FaqSection, HeroSection, JourneySection, StoresSection, TrustSection, ValueSection } from "@/components/home/Sections";
import { getContent, type SiteContent } from "@/content";
import { appLoginUrl, localeHref, otherLocale, type Locale } from "@/lib/i18n";

/** The four header links from the design, as same-page (or home-page) anchors. */
export function siteNavLinks(c: SiteContent, locale: Locale): NavLink[] {
  const home = localeHref(locale);
  return [
    { href: `${home}#record`, label: c.nav.record },
    { href: `${home}#stores`, label: c.nav.stores },
    { href: `${home}#journey`, label: c.nav.journey },
    { href: `${home}#trust`, label: c.nav.trust },
  ];
}

export function SiteHeader({ c, locale, switchPath = "/" }: { c: SiteContent; locale: Locale; switchPath?: string }) {
  return (
    <Header
      homeHref={localeHref(locale)}
      homeLabel={c.nav.homeLabel}
      brandName={c.brand.name}
      links={siteNavLinks(c, locale)}
      appLogin={{ href: appLoginUrl, label: c.nav.appLogin }}
      switchHref={localeHref(otherLocale(locale), switchPath)}
      switchLabel={c.nav.switchLabel}
      switchTo={c.nav.switchTo}
      switchToShort={c.nav.switchToShort}
      openMenu={c.nav.openMenu}
      closeMenu={c.nav.closeMenu}
    />
  );
}

/** The single-page marketing site, built from the approved homepage design. */
export function HomePage({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  return (
    <AudienceProvider>
      <SiteHeader c={c} locale={locale} />
      <main id="main" className="flex-1 pt-2 sm:pt-4">
        {/* Older links to the previous section ids still land on the right place. */}
        <span id="how" aria-hidden="true" />
        <HeroSection c={c} locale={locale} />
        <span id="customers" aria-hidden="true" />
        <ValueSection c={c} />
        <StoresSection c={c} />
        <JourneySection c={c} />
        <TrustSection c={c} />
        <FaqSection c={c} />
      </main>
      <BizSection c={c} locale={locale} />
    </AudienceProvider>
  );
}
