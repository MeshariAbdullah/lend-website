import type { SiteContent } from "@/content";
import type { HeroCard, HeroVariant, NumberedItem, ValueVariant } from "@/content/types";
import { appRegisterUrl, merchantPortalUrl, type Locale } from "@/lib/i18n";
import { AudienceToggle, ByAudience, OpenBizFormLink } from "./Audience";
import { Latin } from "./Latin";

/*
 * Homepage sections, built from the approved design (lend-homepage-design.html).
 * Text, order and colours follow the design; phone layouts are adapted so
 * nothing overflows or wraps awkwardly at 320–430px.
 */

const pillLg = "pill min-h-14 px-8 py-4 text-[17px]";
const primaryPill = `${pillLg} bg-green text-ink-on-green hover:bg-green-hover`;
const outlinePillOnNavy = `${pillLg} border border-white text-white hover:bg-white/10`;
const navyPill = `${pillLg} bg-navy text-white hover:bg-navy-hover`;

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-green">
      <path d="M5 12l4 4 10-10" />
    </svg>
  );
}

/* ------------------------------------------------------------------ Hero */

function HeroCopy({ v, kind }: { v: HeroVariant; kind: "renter" | "merchant" }) {
  return (
    <div className="flex flex-col items-center gap-7">
      <h1 id="hero-title" className="m-0 text-balance text-[clamp(42px,6.6vw,96px)] font-bold leading-[1.15] tracking-[-0.01em]">
        {v.headline.line1}
        <br />
        {v.headline.line2Before}
        {/* Short highlights stay on one line with their punctuation, so phones never strand a word. */}
        <span className={v.headline.highlight.length <= 10 ? "whitespace-nowrap" : undefined}>
          <span className="text-green">{v.headline.highlight}</span>
          {v.headline.line2After}
        </span>
      </h1>
      <p className="m-0 max-w-[620px] text-lg text-hero-muted sm:text-xl">{v.body}</p>
      <div className="flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center">
        {kind === "renter" ? (
          <>
            <a href={appRegisterUrl} className={primaryPill}>
              {v.primary}
            </a>
            <a href={appRegisterUrl} className={outlinePillOnNavy}>
              {v.secondary}
            </a>
          </>
        ) : (
          <>
            <OpenBizFormLink href="#biz" className={primaryPill}>
              {v.primary}
            </OpenBizFormLink>
            <a href={merchantPortalUrl} className={outlinePillOnNavy}>
              {v.secondary}
            </a>
          </>
        )}
      </div>
    </div>
  );
}

function JourneyCard({ card, latin }: { card: HeroCard; latin: boolean }) {
  const accent = card.accent;
  return (
    <li
      className={`flex min-w-0 flex-col gap-3.5 rounded-[20px] p-[22px] text-start ${
        accent ? "bg-green text-ink-on-green" : "bg-white text-navy"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={`text-[13px] ${accent ? "font-bold" : "font-semibold text-label"}`}>{card.label}</span>
        <span className={`text-[13px] font-semibold ${accent ? "" : "text-meta"}`}>
          <Latin text={card.meta} enabled={latin} />
        </span>
      </div>
      <span className="text-lg font-bold">
        <Latin text={card.title} enabled={latin} />
      </span>
      {card.foot.kind === "row" && (
        <div className="flex justify-between gap-3 border-t border-hair pt-3 text-sm text-meta">
          <span>{card.foot.label}</span>
          <span className="font-bold text-navy">
            <Latin text={card.foot.value} enabled={latin} />
          </span>
        </div>
      )}
      {card.foot.kind === "check" && (
        <div className="flex items-center gap-2 border-t border-hair pt-3 text-sm text-navy">
          <Check />
          <span>{card.foot.text}</span>
        </div>
      )}
      {card.foot.kind === "text" && (
        <div className="border-t border-label pt-3 text-sm font-semibold">{card.foot.text}</div>
      )}
    </li>
  );
}

export function HeroSection({ c, locale }: { c: SiteContent; locale: Locale }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="px-4">
      <div className="mx-auto flex max-w-[1376px] flex-col items-center gap-7 rounded-[32px] bg-navy px-6 pb-10 pt-14 text-center text-white sm:pt-[88px]">
        <AudienceToggle labels={c.audience} groupLabel={c.audience.groupLabel} tone="onNavy" />
        <ByAudience
          renter={<HeroCopy v={c.hero.renter} kind="renter" />}
          merchant={<HeroCopy v={c.hero.merchant} kind="merchant" />}
        />
        <p className="m-0 mt-6 text-[15px] font-semibold text-mint sm:mt-10">{c.hero.documented}</p>
        <ol className="m-0 grid w-full max-w-[1180px] list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {c.hero.cards.map((card) => (
            <JourneyCard key={card.label} card={card} latin={locale === "ar"} />
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Value list */

function NumberedList({ items }: { items: NumberedItem[] }) {
  return (
    <ol className="m-0 flex list-none flex-col border-t-2 border-navy p-0">
      {items.map((v) => (
        <li key={v.n} className="flex items-baseline gap-6 border-b border-rule py-[26px]">
          <span className="num text-lg font-bold text-label">{v.n}</span>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="m-0 text-xl font-bold sm:text-2xl">{v.title}</h3>
            <p className="m-0 text-base text-body sm:text-[17px]">{v.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function ValueBlock({ v }: { v: ValueVariant }) {
  return (
    <div className="grid grid-cols-1 gap-x-[72px] gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <span className="text-sm font-semibold text-label">{v.label}</span>
        <h2 className="m-0 text-balance text-[clamp(32px,4vw,54px)] font-bold leading-[1.22]">{v.title}</h2>
        <p className="m-0 max-w-[460px] text-lg text-body sm:text-[19px]">{v.sub}</p>
      </div>
      <NumberedList items={v.items} />
    </div>
  );
}

export function ValueSection({ c }: { c: SiteContent }) {
  return (
    <section id="record" aria-label={c.nav.record} className="scroll-mt-24">
      <div className="mx-auto max-w-[1240px] px-6 pb-20 pt-20 sm:pb-24 sm:pt-28">
        <ByAudience renter={<ValueBlock v={c.value.renter} />} merchant={<ValueBlock v={c.value.merchant} />} />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Stores */

export function StoresSection({ c }: { c: SiteContent }) {
  return (
    <section id="stores" aria-labelledby="stores-title" className="scroll-mt-24 px-4 pb-20 sm:pb-24">
      <div className="mx-auto flex max-w-[1192px] flex-wrap items-center justify-between gap-7 rounded-[28px] border-2 border-navy p-6 sm:px-10 sm:py-11">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
          <span className="self-start rounded-full border border-green px-3.5 py-1 text-sm font-semibold text-label">{c.stores.chip}</span>
          <h2 id="stores-title" className="m-0 text-balance text-[clamp(26px,3vw,38px)] font-bold leading-[1.3]">
            {c.stores.title}
          </h2>
          <p className="m-0 text-[17px] text-body">{c.stores.body}</p>
        </div>
        <a href={appRegisterUrl} className={`${navyPill} w-full sm:w-auto`}>
          {c.stores.cta}
        </a>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Journey */

function Steps({ steps }: { steps: NumberedItem[] }) {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:grid-cols-3">
      {steps.map((s) => (
        <li key={s.n} className="flex min-w-0 items-start gap-[18px] rounded-[20px] bg-beige p-[26px]">
          <span className="num grid size-11 shrink-0 place-items-center rounded-full bg-navy text-[17px] font-bold text-white">
            {s.n}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="m-0 text-[19px] font-bold">{s.title}</h3>
            <p className="m-0 text-base text-body">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function JourneySection({ c }: { c: SiteContent }) {
  return (
    <section id="journey" aria-labelledby="journey-title" className="scroll-mt-24 border-y border-rule-soft bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[620px] flex-col gap-3">
            <span className="text-sm font-semibold text-label">{c.journey.label}</span>
            <h2 id="journey-title" className="m-0 text-balance text-[clamp(30px,3.6vw,46px)] font-bold leading-[1.25]">
              {c.journey.title}
            </h2>
          </div>
          <AudienceToggle labels={c.audience} groupLabel={c.audience.groupLabel} tone="onLight" />
        </div>
        <ByAudience renter={<Steps steps={c.journey.renter} />} merchant={<Steps steps={c.journey.merchant} />} />
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- Trust */

export function TrustSection({ c }: { c: SiteContent }) {
  return (
    <section id="trust" aria-labelledby="trust-title" className="scroll-mt-24">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 py-20 sm:py-24">
        <div className="flex max-w-[620px] flex-col gap-3">
          <span className="text-sm font-semibold text-label">{c.trust.label}</span>
          <h2 id="trust-title" className="m-0 text-balance text-[clamp(30px,3.6vw,46px)] font-bold leading-[1.25]">
            {c.trust.title}
          </h2>
        </div>
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {c.trust.items.map((t) => (
            <li key={t.title} className="flex min-w-0 flex-col gap-2 rounded-[20px] border border-rule p-[26px]">
              <h3 className="m-0 text-[19px] font-bold">{t.title}</h3>
              <p className="m-0 text-base text-body">{t.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- FAQ */

export function FaqSection({ c }: { c: SiteContent }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 pb-20 sm:pb-24">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-[72px] gap-y-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold text-label">{c.faq.label}</span>
          <h2 id="faq-title" className="m-0 text-balance text-[clamp(30px,3.6vw,46px)] font-bold leading-[1.25]">
            {c.faq.title}
          </h2>
        </div>
        <div className="flex flex-col border-t-2 border-navy">
          {c.faq.items.map((f, i) => (
            <details key={f.q} className="faq group border-b border-rule" open={i === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-[22px] text-lg font-bold sm:text-[19px]">
                <span>{f.q}</span>
                <span
                  aria-hidden="true"
                  className="faq-icon grid size-8 shrink-0 place-items-center rounded-full border border-rule text-navy transition-transform duration-200 ease-[var(--ease-out)] group-open:border-navy motion-reduce:transition-none"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <div className="flex flex-col gap-3 pb-6">
                {f.a.split("\n\n").map((paragraph) => (
                  <p key={paragraph} className="m-0 text-base text-body sm:text-[17px]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
