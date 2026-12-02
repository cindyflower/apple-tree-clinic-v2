import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BEIDA_HOURS_TEXT, NANJING_HOURS_SPEC, NANJING_HOURS_TEXT } from "./clinicFacts";
import { getDoctorBySlug } from "./doctorDetails";
import { buildRouteJsonLd } from "./structuredData";
import { absoluteUrl } from "../../../shared/siteConfig.mjs";
import { resolveLegacyRequest, renderCloudflareRedirects } from "../../../shared/legacyRedirects.mjs";
import { HERO_H1, HERO_P } from "../../../scripts/lib/renderCrawlerContent.mjs";
import { listPrerenderRoutes } from "../../../scripts/lib/seoRoutes.mjs";
import path from "node:path";

const ctx = { siteBase: "https://www.drappletree.com.tw", basePath: "" };

describe("Nanjing opening hours", () => {
  it("uses the hours the owner confirmed on 2026-12-02", () => {
    expect(NANJING_HOURS_TEXT).toContain("週二～週五｜12:00-21:00");
    expect(NANJING_HOURS_TEXT).toContain("週六｜10:00-18:00");
    expect(NANJING_HOURS_TEXT).toContain("週日、週一｜休診");
    expect(NANJING_HOURS_TEXT).not.toContain("週一～週五");

    const days = NANJING_HOURS_SPEC.flatMap((spec) =>
      Array.isArray(spec.dayOfWeek) ? spec.dayOfWeek : [spec.dayOfWeek],
    );
    expect(days).toEqual(["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
    expect(days).not.toContain("Monday");
    expect(days).not.toContain("Sunday");
    expect(NANJING_HOURS_SPEC[0]).toMatchObject({ opens: "12:00", closes: "21:00" });
    expect(NANJING_HOURS_SPEC[1]).toMatchObject({ opens: "10:00", closes: "18:00" });
  });

  it("leaves the existing Beida hours text unchanged", () => {
    expect(BEIDA_HOURS_TEXT).toBe(`週二｜14:30–17:30, 18:00–21:00
週三｜09:00–17:00
週四｜09:00–12:00, 14:30–17:30, 18:00–21:00
週五｜14:30–17:30, 18:00–21:00
週六｜09:00–12:00
週日、週一｜固定休診`);
  });

  it("publishes Nanjing hours and not a Sunday range in JSON-LD", () => {
    const json = JSON.stringify(buildRouteJsonLd("/clinic/nanjing", ctx));
    expect(json).toContain('"opens":"12:00"');
    expect(json).toContain('"closes":"21:00"');
    expect(json).toContain("Tuesday");
    expect(json).not.toContain("Monday");
    expect(json).not.toContain("Sunday");
    expect(json).toContain("南京旗艦院所");
    expect(json).toContain("+886-2-2716-3535");
  });

  it("keeps both Beida phone numbers that the site already shows", () => {
    const json = JSON.stringify(buildRouteJsonLd("/clinic/beida", ctx));
    expect(json).toContain("+886-2-8672-0222");
    expect(json).toContain("+886-2-8672-0608");
    expect(json).not.toContain("2674-1272");
    expect(json).not.toContain("aggregateRating");
  });
});

describe("canonical trailing slash", () => {
  it("matches the slash Cloudflare adds for directories and leaves files alone", () => {
    const config = {
      origin: "https://www.drappletree.com.tw",
      basePath: "",
      siteBase: "https://www.drappletree.com.tw",
      isPages: false,
    };
    expect(absoluteUrl("/doctor/meng-xiangyue", config)).toBe(
      "https://www.drappletree.com.tw/doctor/meng-xiangyue/",
    );
    expect(absoluteUrl("/", config)).toBe("https://www.drappletree.com.tw/");
    expect(absoluteUrl("/sitemap.xml", config)).toBe(
      "https://www.drappletree.com.tw/sitemap.xml",
    );
  });
});

describe("legacy WordPress URLs", () => {
  it("redirects known articles and 404s the rest", () => {
    expect(resolveLegacyRequest("/service/micro/1920/")).toEqual({
      type: "redirect",
      status: 301,
      to: "/treatment/ulthera-2/",
    });
    expect(resolveLegacyRequest("/applenews/news/7808")).toMatchObject({
      type: "redirect",
      to: "/treatment/picosure-755/",
    });
    expect(resolveLegacyRequest("/doctor_team/doctor_article/8845/")).toMatchObject({
      to: "/doctor/lin-jinsheng/",
    });
    expect(resolveLegacyRequest("/category/location")).toMatchObject({ to: "/clinic/" });
    expect(resolveLegacyRequest("/onlineconsultation/telemedicine/7551/")).toMatchObject({
      to: "/clinic/beida/",
    });
    expect(resolveLegacyRequest("/applenews/news/999999/")).toMatchObject({
      type: "not_found",
      status: 404,
    });
    expect(resolveLegacyRequest("/services")).toBeNull();
    expect(resolveLegacyRequest("/treatment/picosure-755")).toBeNull();
    expect(resolveLegacyRequest("/about/location_sanxia/")).toEqual({
      type: "redirect",
      status: 301,
      to: "/clinic/beida/",
    });
    expect(resolveLegacyRequest("/about/location_nanjing")).toMatchObject({
      type: "redirect",
      to: "/clinic/nanjing/",
    });
    expect(resolveLegacyRequest("/about")).toBeNull();
  });

  it("does not rewrite every URL to the homepage", () => {
    const rules = renderCloudflareRedirects()
      .split("\n")
      .filter((line) => line && !line.startsWith("#"));
    expect(rules.some((line) => line.includes("/index.html 200"))).toBe(false);
    expect(rules).toContain("/applenews/* /404.html 404");
  });
});

describe("treatment titles and sitemap routes", () => {
  const root = path.resolve(new URL("../../../", import.meta.url).pathname);

  it("uses the PicoSure meta title already written for that treatment", () => {
    const route = listPrerenderRoutes(root).find((item) => item.path === "/treatment/picosure-755");
    expect(route?.title).toContain("PicoSure");
    expect(route?.title).not.toContain("Z音波");
    expect(route?.description).not.toContain("Z音波");
  });

  it("includes prerendered section pages and leaves the noindex quiz result out", () => {
    const paths = listPrerenderRoutes(root).filter((item) => !item.noindex).map((item) => item.path);
    for (const required of ["/doctors", "/faq", "/services", "/about", "/locations", "/contact", "/videos", "/cases", "/environment", "/4r"]) {
      expect(paths).toContain(required);
    }
    expect(paths).not.toContain("/face-result");
  });
});

describe("doctor profiles use only the team card", () => {
  it("points Jason's old article at 林錦生 and assigns clinics only when the card names one", () => {
    const lin = getDoctorBySlug("lin-jinsheng");
    expect(lin?.alias).toBe("傑生醫師");
    expect(lin?.clinicSlug).toBeUndefined();
    expect(lin?.articleText).toBeUndefined();
    expect(JSON.stringify(buildRouteJsonLd("/doctor/lin-jinsheng", ctx))).toContain("蘋果樹醫美");
    expect(JSON.stringify(buildRouteJsonLd("/doctor/lin-jinsheng", ctx))).not.toContain("醫美皮膚專科");

    const jiang = JSON.stringify(buildRouteJsonLd("/doctor/jiang-dexin", ctx));
    expect(jiang).toContain("北大診所");
    expect(jiang).toContain("耳鼻喉科專科");

    const li = JSON.stringify(buildRouteJsonLd("/doctor/li-junhao", ctx));
    expect(li).toContain("南京旗艦院所");
    expect(li).not.toContain("創辦人");
  });
});

describe("crawler copy is taken from the page", () => {
  it("uses the hero sentence already in the homepage component", () => {
    const source = readFileSync(
      new URL("../components/QuizHeroSection.tsx", import.meta.url),
      "utf8",
    );
    expect(source).toContain(HERO_H1);
    expect(source).toContain(HERO_P);
  });
});
