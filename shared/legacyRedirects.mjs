/**
 * Old WordPress URLs → current pages.
 * Cloudflare Pages supports 301 and 404 (not 410). Specific rules must stay
 * above the prefix 404s. There is intentionally no SPA rewrite to the homepage.
 *
 * 傑森醫師：站上醫師卡是「林錦生 醫師」，別名「傑生醫師」，沒有個人頁，
 * 所以舊文章導向既有的醫師團隊區，不新增醫師資料。
 */

export const EXACT_REDIRECTS = [
  // Old WordPress location pages. /about/ itself stays the current about page.
  ["/about/location_sanxia", "/clinic/beida/"],
  ["/about/location_nanjing", "/clinic/nanjing/"],
  ["/service/micro/1920", "/treatment/ulthera-2/"],
  ["/service/8704", "/treatment/liftera-v/"],
  ["/applenews/6318", "/treatment/haifu-ultrasound/"],
  ["/applenews/news/15399", "/treatment/z-wave-lifting/"],
  ["/applenews/news/7808", "/treatment/picosure-755/"],
  ["/doctor_team/doctor_article/8845", "/doctors/"],
  ["/category/doctor_team", "/doctors/"],
  ["/category/location", "/clinic/"],
  ["/onlineconsultation/telemedicine/7551", "/clinic/beida/"],
  // Renamed so the landing URL does not contain the prescription brand name.
  ["/treatment/botox", "/treatment/botulinum/"],
];

/** Prefixes and exact zombie paths that have no current page. */
export const NOT_FOUND_PATHS = [
  "/applenews",
  "/service",
  "/doctor_team",
  "/onlineconsultation",
  "/wp-admin",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
  "/category",
  "/tag",
  "/author",
  "/feed",
  "/page",
  "/archives",
  "/xmlrpc.php",
  "/wp-login.php",
  "/wp-cron.php",
  "/wp-config.php",
  "/wp-signup.php",
  "/wp-trackback.php",
  "/wp-comments-post.php",
  "/readme.html",
  "/license.txt",
  "/.env",
];

export function normalizePathname(pathname) {
  const bare = String(pathname || "/").split("?")[0].split("#")[0];
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

function isNotFoundPath(path) {
  return NOT_FOUND_PATHS.some((prefix) => {
    if (prefix.includes(".")) return path === prefix;
    return path === prefix || path.startsWith(`${prefix}/`);
  });
}

/** @returns {{ type: "redirect", status: 301, to: string } | { type: "not_found", status: 404 } | null} */
export function resolveLegacyRequest(pathname) {
  const path = normalizePathname(pathname);
  for (const [from, to] of EXACT_REDIRECTS) {
    if (path === from) return { type: "redirect", status: 301, to };
  }
  if (isNotFoundPath(path)) return { type: "not_found", status: 404 };
  return null;
}

export function renderCloudflareRedirects() {
  const lines = [
    "# Legacy WordPress URLs. Generated from shared/legacyRedirects.mjs.",
    "# First match wins. Specific 301s are listed before prefix 404s.",
    "# Cloudflare Pages cannot send 410; unmatched legacy URLs are a real 404.",
    "# Do not add `/* /index.html 200` — that turns unknown URLs into the homepage.",
    "",
  ];

  for (const [from, to] of EXACT_REDIRECTS) {
    lines.push(`${from} ${to} 301`);
    lines.push(`${from}/ ${to} 301`);
  }

  lines.push("");

  for (const prefix of NOT_FOUND_PATHS) {
    if (prefix.includes(".")) {
      lines.push(`${prefix} /404.html 404`);
    } else {
      lines.push(`${prefix} /404.html 404`);
      lines.push(`${prefix}/* /404.html 404`);
    }
  }

  lines.push("");
  return `${lines.join("\n")}\n`;
}
