import { expect, test, type Page } from "@playwright/test";

/**
 * Functional smoke tests: every primary link and button on the site must lead
 * somewhere real. Runs against Arabic (/) and English (/en).
 */
const APP = "https://app.lend.sa/";
const REGISTER = "https://app.lend.sa/auth/register";
const PORTAL = "https://business.lend.sa";

const locales = [
  {
    code: "ar",
    home: "/",
    dir: "rtl",
    switchTo: "/en",
    privacy: "/privacy",
    terms: "/terms",
    renter: "أنا مستأجر",
    merchant: "أنا تاجر",
    renterH1: /مرة وحدة/,
    merchantH1: /مرات/,
    start: "ابدأ الآن",
    stores: "اكتشف المتاجر",
    appLogin: "دخول التطبيق",
    register: "سجّل منشأتك",
    portal: "دخول التجار",
  },
  {
    code: "en",
    home: "/en",
    dir: "ltr",
    switchTo: "/",
    privacy: "/en/privacy",
    terms: "/en/terms",
    renter: "I'm renting",
    merchant: "I'm a merchant",
    renterH1: /once/,
    merchantH1: /again and again/,
    start: "Get Started",
    stores: "Discover stores",
    appLogin: "Open the app",
    register: "Register your business",
    portal: "Merchant Portal",
  },
] as const;

const sections = ["top", "record", "stores", "journey", "trust", "faq", "biz"] as const;

async function isInView(page: Page, id: string) {
  return page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top >= -1 && r.top < window.innerHeight * 0.5;
  }, id);
}

async function openMobileMenuIfPresent(page: Page) {
  const toggle = page.locator("button[aria-controls='mobile-nav']");
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(page.locator("#mobile-nav")).toBeVisible();
    return true;
  }
  return false;
}

for (const l of locales) {
  test.describe(`${l.code} homepage`, () => {
    test("renders with the right language, direction and heading", async ({ page }) => {
      const response = await page.goto(l.home);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", l.code);
      await expect(page.locator("html")).toHaveAttribute("dir", l.dir);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(l.renterH1);
      for (const id of sections) await expect(page.locator(`#${id}`)).toHaveCount(1);
    });

    test("copy rules: new name, no old slogan, no Nafath", async ({ page }) => {
      await page.goto(l.home);
      const html = await page.content();
      for (const forbidden of ["لِند", "استأجر بثقة", "ووثّق حقك", "نفاذ", "Nafath", "Nafith"]) {
        expect(html, `homepage must not contain "${forbidden}"`).not.toContain(forbidden);
      }
    });

    test("every in-page anchor points at an existing section", async ({ page }) => {
      await page.goto(l.home);
      const hashes = await page.$$eval("a[href*='#']", (as) =>
        as.map((a) => (a.getAttribute("href") ?? "").split("#")[1]).filter(Boolean),
      );
      expect(hashes.length).toBeGreaterThan(4);
      for (const id of new Set(hashes)) {
        await expect(page.locator(`#${id}`), `missing anchor target #${id}`).toHaveCount(1);
      }
      // Ids used by older links still resolve.
      for (const id of ["how", "customers", "business", "contact"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    });

    test("every internal link resolves (no dead ends)", async ({ page, request }) => {
      await page.goto(l.home);
      const hrefs = await page.$$eval("a[href^='/']", (as) => as.map((a) => (a.getAttribute("href") ?? "").split("#")[0]));
      for (const href of new Set(hrefs.filter(Boolean))) {
        const res = await request.get(href);
        expect(res.status(), `dead link ${href}`).toBe(200);
      }
    });

    test("external links go only to the production app and merchant portal, in the same tab", async ({ page }) => {
      await page.goto(l.home);
      for (const mode of [l.renter, l.merchant]) {
        await page.locator("#top [data-audience-toggle]").getByRole("button", { name: mode }).click();
        const ext = await page.$$eval("a[href^='http']", (as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("target")]));
        expect(ext.length).toBeGreaterThan(0);
        for (const [href, target] of ext) {
          expect([APP, REGISTER, PORTAL], `unexpected external link ${href}`).toContain(href);
          expect(target).toBeNull();
        }
      }
      expect(await page.content()).not.toContain("vercel.app");
    });

    test("header: app login is always visible and section links scroll", async ({ page }) => {
      await page.goto(l.home);
      const app = page.locator("header").getByRole("link", { name: l.appLogin });
      await expect(app).toBeVisible();
      await expect(app).toHaveAttribute("href", APP);
      for (const id of ["record", "stores", "journey", "trust"]) {
        const menu = await openMobileMenuIfPresent(page);
        await page.locator(`header a[href='${l.home}#${id}']:visible`).first().click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect.poll(() => isInView(page, id)).toBe(true);
        if (menu) await expect(page.locator("#mobile-nav")).toBeHidden();
        await expect(page.getByText(/الصفحة غير موجودة|Page not found/)).toHaveCount(0);
      }
      // Still visible after scrolling (sticky).
      await expect(app).toBeInViewport();
    });

    test("logo returns to the homepage", async ({ page }) => {
      await page.goto(l.privacy);
      await page.locator(`header a[href='${l.home}']`).first().click();
      await expect(page.locator("#top")).toBeVisible();
      await expect(page.locator("h1")).toHaveText(l.renterH1);
    });

    test("renter / merchant switch changes hero, value and steps; both switches stay in sync", async ({ page }) => {
      await page.goto(l.home);
      const heroToggle = page.locator("#top [data-audience-toggle]");
      const stepsToggle = page.locator("#journey [data-audience-toggle]");
      await expect(heroToggle.getByRole("button", { name: l.renter })).toHaveAttribute("aria-pressed", "true");
      await expect(heroToggle.getByRole("button", { name: l.merchant })).toHaveAttribute("aria-pressed", "false");

      const hero = page.locator("#top");
      await expect(hero.getByRole("link", { name: l.start })).toHaveAttribute("href", REGISTER);
      await expect(hero.getByRole("link", { name: l.stores })).toHaveAttribute("href", REGISTER);
      const renterValue = await page.locator("#record h2").innerText();
      const renterSteps = await page.locator("#journey ol").innerText();

      await heroToggle.getByRole("button", { name: l.merchant }).click();
      await expect(page.locator("h1")).toHaveText(l.merchantH1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(stepsToggle.getByRole("button", { name: l.merchant })).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#record h2")).not.toHaveText(renterValue);
      await expect(page.locator("#journey ol")).not.toHaveText(renterSteps);
      await expect(hero.getByRole("link", { name: l.portal })).toHaveAttribute("href", PORTAL);
      await expect(page.locator("#journey ol > li")).toHaveCount(6);

      await stepsToggle.getByRole("button", { name: l.renter }).click();
      await expect(page.locator("h1")).toHaveText(l.renterH1);
      await expect(heroToggle.getByRole("button", { name: l.renter })).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#record h2")).toHaveText(renterValue);
    });

    test("stores section sends people to registration", async ({ page }) => {
      await page.goto(l.home);
      await expect(page.locator("#stores").getByRole("link", { name: l.stores })).toHaveAttribute("href", REGISTER);
    });

    test("business section: register opens the form, Escape closes it and returns focus", async ({ page }) => {
      await page.goto(l.home);
      const biz = page.locator("#biz");
      await expect(biz.getByRole("link", { name: l.portal })).toHaveAttribute("href", PORTAL);
      const trigger = biz.locator("button[aria-controls='interest-panel']");
      await expect(trigger).toHaveText(l.register);
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("#interest-panel form")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("#interest-panel")).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test("merchant hero «register» opens the same form", async ({ page }) => {
      await page.goto(l.home);
      await page.locator("#top [data-audience-toggle]").getByRole("button", { name: l.merchant }).click();
      await page.locator("#top").getByRole("link", { name: l.register }).click();
      await expect(page.locator("#interest-panel form")).toBeVisible();
      await expect.poll(() => page.evaluate(() => {
        const r = document.getElementById("biz")!.getBoundingClientRect();
        return r.top < window.innerHeight && r.bottom > 0;
      })).toBe(true);
    });

    test("FAQ: answers open and close by mouse and keyboard", async ({ page }) => {
      await page.goto(l.home);
      const items = page.locator("#faq details");
      expect(await items.count()).toBe(8);
      const second = items.nth(1);
      await expect(second).not.toHaveAttribute("open", "");
      await second.locator("summary").click();
      await expect(second).toHaveAttribute("open", "");
      await second.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(second).not.toHaveAttribute("open", "");
    });

    test("language switch keeps the section and flips direction", async ({ page }) => {
      await page.goto(`${l.home}#journey`);
      await openMobileMenuIfPresent(page);
      await page.keyboard.press("Escape");
      await page.locator(`header a[hreflang]`).click();
      await expect(page.locator("html")).toHaveAttribute("dir", l.dir === "rtl" ? "ltr" : "rtl");
      await expect(page).toHaveURL(new RegExp(`${l.switchTo === "/" ? "/" : l.switchTo}#journey$`));
    });

    test("footer links reach real pages", async ({ page }) => {
      await page.goto(l.home);
      const footer = page.locator("footer");
      await footer.locator(`a[href='${l.privacy}']`).click();
      await expect(page).toHaveURL(new RegExp(`${l.privacy}$`));
      await expect(page.locator("h1")).toBeVisible();
      await page.goto(l.home);
      await footer.locator(`a[href='${l.terms}']`).click();
      await expect(page).toHaveURL(new RegExp(`${l.terms}$`));
      await expect(page.locator("h1")).toBeVisible();
    });

    test("no horizontal overflow in either mode", async ({ page }) => {
      await page.goto(l.home);
      for (const mode of [l.renter, l.merchant]) {
        await page.locator("#top [data-audience-toggle]").getByRole("button", { name: mode }).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
    });
  });

  test.describe(`${l.code} secondary pages`, () => {
    test("legal pages link back home and header links reach the homepage sections", async ({ page }) => {
      await page.goto(l.privacy);
      await expect(page.locator("h1")).toBeVisible();
      await openMobileMenuIfPresent(page);
      await page.locator(`header a[href='${l.home}#journey']:visible`).first().click();
      await expect(page).toHaveURL(new RegExp(`${l.home === "/" ? "/" : l.home}#journey$`));
      await expect.poll(() => isInView(page, "journey")).toBe(true);
      await page.goto(l.terms);
      await page.locator(`main a[href='${l.home}']`).click();
      await expect(page).toHaveURL(new RegExp(`${l.home === "/" ? "^http://[^/]+/$" : `${l.home}$`}`));
    });

    test("privacy policy is a real, public, complete document", async ({ page }) => {
      const response = await page.goto(l.privacy);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(/سياسة الخصوصية|Privacy Policy/);
      await expect(page.locator("html")).toHaveAttribute("dir", l.dir);
      await expect(page.locator("h1")).toHaveText(/سياسة الخصوصية|Privacy Policy/);
      expect(await page.locator("article h2").count()).toBeGreaterThanOrEqual(10);
      await expect(page.locator("article time[datetime]")).toHaveCount(1);
      const mail = page.locator("a[href^='mailto:']");
      await expect(mail).toHaveCount(1);
      await expect(mail).toHaveText("support@lend.sa");
      const body = (await page.locator("article").innerText()).toLowerCase();
      for (const forbidden of ["lorem", "placeholder", "todo", "نفاذ", "nafath", "nafith", "هذه الصفحة مؤقتة", "نعمل على إعداد النسخة النهائية", "we are finalizing"]) {
        expect(body, `privacy page must not contain "${forbidden}"`).not.toContain(forbidden);
      }
      const robots = page.locator("meta[name='robots']");
      if (await robots.count()) await expect(robots).not.toHaveAttribute("content", /noindex/);
      await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", new RegExp(`${l.privacy}$`));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      // Table of contents anchors resolve (wide screens only).
      const toc = page.locator("nav[aria-label] a[href^='#']");
      if (await toc.first().isVisible()) {
        const ids = await toc.evaluateAll((as) => as.map((a) => (a.getAttribute("href") ?? "").slice(1)));
        for (const id of ids) await expect(page.locator(`section#${id}`)).toHaveCount(1);
      }
    });

    test("unknown routes show the localized 404 with a working way back", async ({ page }) => {
      const response = await page.goto(`${l.home === "/" ? "" : l.home}/does-not-exist`);
      expect(response?.status()).toBe(404);
      await expect(page.locator("h1")).toBeVisible();
      await page.locator("main a").first().click();
      await expect(page.locator("#top")).toBeVisible();
    });
  });
}

test("Arabic is the root and /ar redirects to it", async ({ request }) => {
  const res = await request.get("/ar", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers().location).toMatch(/\/$/);
});
