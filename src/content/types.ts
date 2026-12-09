export type Faq = { q: string; a: string };

export type IconName =
  | "document"
  | "check"
  | "location"
  | "phone"
  | "lock"
  | "clock"
  | "list"
  | "user"
  | "home"
  | "plus"
  | "info"
  | "chevron"
  | "arrow"
  | "menu"
  | "close"
  | "camera"
  | "alert"
  | "eye"
  | "shield"
  | "layers"
  | "store"
  | "history"
  | "route";

export type LeadFieldName = "business" | "contact" | "mobile" | "email" | "type" | "message";

export type LeadFormCopy = {
  title: string;
  intro: string;
  labels: Record<LeadFieldName, string>;
  placeholders: Partial<Record<LeadFieldName, string>>;
  typePlaceholder: string;
  typeOptions: { value: string; label: string }[];
  optional: string;
  requiredNote: string;
  submit: string;
  submitting: string;
  privacy: string;
  close: string;
  success: { title: string; body: string; done: string };
  errors: {
    required: string;
    email: string;
    mobile: string;
    type: string;
    tooLong: string;
    fixFields: string;
    unavailable: string;
    rateLimited: string;
    generic: string;
  };
};

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Paragraph shown after the bullets. */
  after?: string[];
};

export type LegalDoc = {
  eyebrow: string;
  title: string;
  intro: string;
  /** Human-readable effective date, or empty for a placeholder page. */
  effectiveDate: string;
  /** Machine-readable date (YYYY-MM-DD) for the <time> element. */
  effectiveDateIso: string;
  sections: LegalSection[];
  /** Official contact email shown in the contact section; empty to hide. */
  contactEmail: string;
  /** True while the document is still a placeholder (hidden from search engines). */
  placeholder: boolean;
};

/** Visitor type picked with the «أنا مستأجر / أنا تاجر» switch. Default: renter. */
export type Audience = "renter" | "merchant";

/** Hero headline: two lines, part of the second line highlighted in green. */
export type HeroHeadline = { line1: string; line2Before: string; highlight: string; line2After: string };

export type HeroVariant = {
  headline: HeroHeadline;
  body: string;
  primary: string;
  secondary: string;
};

/** One of the four journey cards under the hero. */
export type HeroCard = {
  label: string;
  meta: string;
  title: string;
  foot: { kind: "row"; label: string; value: string } | { kind: "check"; text: string } | { kind: "text"; text: string };
  /** The last card is filled with the brand green. */
  accent?: boolean;
};

export type NumberedItem = { n: string; title: string; body: string };

export type ValueVariant = { label: string; title: string; sub: string; items: NumberedItem[] };

export type SiteContent = {
  meta: {
    title: string;
    description: string;
    ogAlt: string;
    siteName: string;
    keywords: string[];
  };
  brand: { name: string };
  nav: {
    record: string;
    stores: string;
    journey: string;
    trust: string;
    appLogin: string;
    switchLabel: string;
    switchTo: string;
    /** Short form of switchTo for very narrow phones. */
    switchToShort: string;
    openMenu: string;
    closeMenu: string;
    skip: string;
    homeLabel: string;
  };
  audience: { groupLabel: string; renter: string; merchant: string };
  hero: {
    renter: HeroVariant;
    merchant: HeroVariant;
    documented: string;
    cards: HeroCard[];
  };
  value: { renter: ValueVariant; merchant: ValueVariant };
  stores: { chip: string; title: string; body: string; cta: string };
  journey: { label: string; title: string; renter: NumberedItem[]; merchant: NumberedItem[] };
  trust: { label: string; title: string; items: { title: string; body: string }[] };
  faq: { label: string; title: string; items: Faq[] };
  biz: {
    title: string;
    body: string;
    register: string;
    merchantPortal: string;
    form: LeadFormCopy;
  };
  footer: {
    privacy: string;
    terms: string;
    contact: string;
    copyright: string;
  };
  legal: {
    privacy: LegalDoc;
    terms: LegalDoc;
    back: string;
    contentsLabel: string;
    effectiveLabel: string;
    contactLabel: string;
  };
  notFound: { title: string; body: string; back: string };
};
