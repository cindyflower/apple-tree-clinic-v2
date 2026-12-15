/**
 * Write one index.html per route, with the page copy in the initial HTML.
 * Run after vite build: node scripts/prerender-spa-routes.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveSiteConfig, DEFAULT_OG_IMAGE_PATH } from "../shared/siteConfig.mjs";
import { listPrerenderRoutes, patchHtmlMeta } from "./lib/seoRoutes.mjs";
import { loadSiteData } from "./lib/loadSiteData.mjs";
import { renderCrawlerContent } from "./lib/renderCrawlerContent.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist/public");
const config = resolveSiteConfig();
const templatePath = path.join(OUT, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("Missing dist/public/index.html — run vite build first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf8");
const data = await loadSiteData(ROOT);
const seen = new Set();
const routes = [];

function addRoute(route, override = false) {
  if (!route?.path) return;
  if (seen.has(route.path)) {
    if (!override) return;
    const index = routes.findIndex((item) => item.path === route.path);
    routes[index] = {
      ...routes[index],
      ...route,
      ogImage: route.ogImage || routes[index].ogImage || DEFAULT_OG_IMAGE_PATH,
    };
    return;
  }
  seen.add(route.path);
  routes.push({
    ...route,
    ogImage: route.ogImage || DEFAULT_OG_IMAGE_PATH,
  });
}

for (const route of listPrerenderRoutes(ROOT, config)) addRoute(route);
for (const treatment of data.TREATMENT_DETAILS) {
  const neutralAd = treatment.slug === "picosure-755" || treatment.slug === "thermage-flx";
  addRoute(
    {
      path: `/treatment/${treatment.slug}`,
      title: treatment.metaTitle,
      description: treatment.metaDescription,
      ogImage: treatment.heroImage,
      ...(neutralAd && treatment.keywords?.length
        ? { keywords: treatment.keywords.join(", ") }
        : {}),
    },
    true
  );
}
for (const story of data.CASE_DETAILS) {
  addRoute({
    path: `/case/${story.slug}`,
    title: `${story.title}｜蘋果樹 Dr. Appletree 真實案例`,
    description: story.subtitle,
    ogImage: story.mainImage,
  });
}
for (const doctor of data.DOCTORS) {
  if (!doctor.slug) continue;
  const detail = data.getDoctorBySlug(doctor.slug);
  if (!detail) continue;
  addRoute({
    path: `/doctor/${doctor.slug}`,
    title: detail.metaTitle,
    description: detail.metaDescription,
    ogImage: detail.image,
  });
}

function jsonLdPayload(json) {
  const payload = JSON.stringify(json).replace(/</g, "\\u003c");
  JSON.parse(payload);
  if (payload.includes("</")) {
    throw new Error("JSON-LD contains a raw closing tag");
  }
  return payload;
}

function upsertJsonLd(html, json) {
  const without = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,
    ""
  );
  if (!json) return without;
  const tag = `    <script type="application/ld+json">${jsonLdPayload(json)}</script>\n`;
  return without.replace("</head>", `${tag}  </head>`);
}

function upsertCrawler(html, inner) {
  const block = `    <!-- crawler-content:start -->\n    <div id="crawler-content">\n${inner}\n    </div>\n    <!-- crawler-content:end -->\n`;
  if (html.includes("<!-- crawler-content:start -->")) {
    return html.replace(
      /<!-- crawler-content:start -->[\s\S]*?<!-- crawler-content:end -->\n/,
      block
    );
  }
  return html.replace('<div id="root"></div>', `${block}    <div id="root"></div>`);
}

function finalize(route) {
  const json = data.buildRouteJsonLd(route.path, {
    siteBase: config.siteBase,
    basePath: config.basePath,
  });
  const inner = renderCrawlerContent(route.path, data, config, ROOT);
  return upsertCrawler(upsertJsonLd(patchHtmlMeta(template, route, config), json), inner);
}

let written = 0;
for (const route of routes) {
  const html = finalize(route);
  if (route.path === "/") {
    fs.writeFileSync(templatePath, html);
  } else {
    const dir = path.join(OUT, route.path.replace(/^\//, ""));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
  written += 1;
}

const homeHref = config.basePath ? `${config.basePath}/` : "/";
const notFound = `<!doctype html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="utf-8" />
  <title>找不到頁面｜蘋果樹 Dr. Appletree</title>
  <meta name="robots" content="noindex" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body>
  <h1>找不到頁面</h1>
  <p>這個網址不存在，或是舊網站文章已經沒有對應的新頁面。</p>
  <p><a href="${homeHref}">回首頁</a></p>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "404.html"), notFound);

let jsonLdPages = 0;
function walkHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full);
      continue;
    }
    if (entry.name !== "index.html") continue;
    const html = fs.readFileSync(full, "utf8");
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (blocks.length === 0) {
      throw new Error(`Missing JSON-LD: ${full}`);
    }
    for (const block of blocks) {
      JSON.parse(block[1]);
      if (block[1].includes("</")) {
        throw new Error(`JSON-LD contains a raw closing tag: ${full}`);
      }
    }
    jsonLdPages += 1;
  }
}
walkHtml(OUT);

const picoHtml = fs.readFileSync(path.join(OUT, "treatment/picosure-755/index.html"), "utf8");
const picoTitle = picoHtml.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
if (!picoTitle.includes("PicoSure") || picoTitle.includes("Z音波")) {
  throw new Error(`PicoSure title is wrong: ${picoTitle}`);
}

console.log(
  `Prerendered ${written} routes with visible text under dist/public/ (${config.siteBase}/); JSON-LD parsed on ${jsonLdPages} pages`
);
