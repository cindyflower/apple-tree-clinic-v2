/**
 * SEO metadata for public routes (used by sitemap + SPA prerender).
 */
import fs from "node:fs";
import path from "node:path";
import {
  absoluteAssetUrl,
  absoluteUrl,
  DEFAULT_OG_IMAGE_PATH,
  resolveSiteConfig,
} from "../../shared/siteConfig.mjs";

const BRAND_NAME = "蘋果樹 Dr. Appletree";

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;");
}

function parseFolders(text) {
  const block = text.match(/export const F = \{([\s\S]*?)\} as const/)?.[1] ?? "";
  const folders = {};
  for (const match of block.matchAll(/(\w+):\s*"([^"]+)"/g)) {
    folders[match[1]] = match[2];
  }
  return folders;
}

function buildAssetPath(basePath, folder, filename) {
  const dir = folder.split("/").map((part) => encodeURIComponent(part)).join("/");
  const asset = `/images/${dir}/${encodeURIComponent(filename)}`;
  return basePath ? `${basePath}${asset}` : asset;
}

function buildRootAssetPath(basePath, filename) {
  const asset = `/images/_root/${encodeURIComponent(filename)}`;
  return basePath ? `${basePath}${asset}` : asset;
}

function loadImagesMap(root, basePath) {
  const text = fs.readFileSync(path.join(root, "client/src/lib/imageAssets.ts"), "utf8");
  const folders = parseFolders(text);
  const images = {};

  for (const match of text.matchAll(/(\w+):\s*img\(F\.(\w+),\s*"([^"]+)"\)/g)) {
    const folder = folders[match[2]];
    if (folder) images[match[1]] = buildAssetPath(basePath, folder, match[3]);
  }
  for (const match of text.matchAll(/(\w+):\s*imgRoot\("([^"]+)"\)/g)) {
    images[match[1]] = buildRootAssetPath(basePath, match[2]);
  }

  return images;
}

function caseMainImagePath(root, basePath, slug) {
  const manifestPath = path.join(root, "images/cases/manifest.json");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const file = manifest[slug]?.[0];
    if (file) {
      const asset = `/images/cases/${slug}/${file}`;
      return basePath ? `${basePath}${asset}` : asset;
    }
  }
  return buildAssetPath(basePath, "08_案例Banner", "case-banner-beauty.jpeg");
}

function parseTreatmentRoutes(root, images) {
  const text = fs.readFileSync(path.join(root, "client/src/lib/treatmentDetails.ts"), "utf8");
  const routes = [];
  // Stop at the next treatment object. A cross-object search attached Z音波's
  // meta title to /treatment/picosure-755 because that page's hero image is not IMAGES.*.
  const re = /slug: "([^"]+)"([\s\S]*?)(?=\n    slug: "|\n\];)/g;

  for (const match of text.matchAll(re)) {
    const slug = match[1];
    const block = match[2];
    const title = block.match(/metaTitle: "([^"]+)"/)?.[1];
    const description = block.match(/metaDescription:\s*"([^"]+)"/)?.[1];
    if (!title || !description) continue;
    const imageKey = block.match(/heroImage: IMAGES\.(\w+)/)?.[1];
    routes.push({
      path: `/treatment/${slug}`,
      title,
      description,
      ogImage: (imageKey && images[imageKey]) || DEFAULT_OG_IMAGE_PATH,
    });
  }

  return routes;
}

function parseCaseRoutes(root, basePath) {
  const text = fs.readFileSync(path.join(root, "client/src/lib/caseDetails.ts"), "utf8");
  const routes = [];

  for (const match of text.matchAll(
    /slug: "([^"]+)"[\s\S]*?title: "([^"]+)"[\s\S]*?subtitle: "([^"]+)"/g
  )) {
    const slug = match[1];
    routes.push({
      path: `/case/${slug}`,
      title: `${match[2]}｜${BRAND_NAME} 真實案例`,
      description: match[3],
      ogImage: caseMainImagePath(root, basePath, slug),
    });
  }

  return routes;
}

function parseDoctorRoutes(root, basePath) {
  const text = fs.readFileSync(path.join(root, "client/src/lib/doctorDetails.ts"), "utf8");
  const folders = parseFolders(
    fs.readFileSync(path.join(root, "client/src/lib/imageAssets.ts"), "utf8")
  );
  const doctorFolder = folders.doctors || "15_醫師照片";
  const routes = [];

  for (const match of text.matchAll(/slug: "([^"]+)"/g)) {
    const slug = match[1];
    const block = text.slice(match.index, match.index + 2500);
    const imageMatch = block.match(/image: img\(F\.doctors,\s*"([^"]+)"\)/);
    const titleMatch = block.match(/metaTitle: "([^"]+)"/);
    const descMatch = block.match(/metaDescription:\s*\n?\s*"([^"]+)"/);
    if (!imageMatch || !titleMatch || !descMatch) continue;

    routes.push({
      path: `/doctor/${slug}`,
      title: titleMatch[1],
      description: descMatch[1],
      ogImage: buildAssetPath(basePath, doctorFolder, imageMatch[1]),
    });
  }

  return routes;
}

const HOME_ROUTE = {
  path: "/",
  title:
    "蘋果樹醫美 Dr. Appletree｜搭載 AI 序顏美學評估，科學化精準變美、15年臨床經驗、打造自然協調專屬美學。",
  description:
    "蘋果樹醫美診所｜台北松山南京旗艦・三峽北大。提供皮秒雷射、音波拉提、電波拉提、立體雕塑、再生醫學、整型外科等專業醫美療程。以醫療專業與科技檢測，陪你建立更自然、更長期的美麗管理方式。",
  ogImage: DEFAULT_OG_IMAGE_PATH,
};

const CLINIC_ROUTES = [
  {
    path: "/clinic",
    title: "院所據點｜蘋果樹醫美",
    description: "南京旗艦院所、三峽北大診所與北大醫美的地址、電話與營業時間。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
  },
  {
    path: "/clinic/nanjing",
    title: "南京旗艦院所｜蘋果樹醫美",
    description:
      "台北市松山區南京東路三段309號3樓，電話 (02) 2716-3535。週二至週五 12:00-21:00、週六 10:00-18:00、週日與週一休診。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
  },
  {
    path: "/clinic/beida",
    title: "北大診所・北大醫美｜蘋果樹醫美",
    description:
      "新北市三峽區大德路127號。北大診所電話 (02) 8672-0222，北大醫美電話 (02) 8672-0608。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
  },
];

const STATIC_ROUTES = [
  {
    path: "/face-test",
    title: "臉部老化測驗｜蘋果樹醫美",
    description: "30 秒測出你的臉部老化類型，取得專屬 4R 美學管理建議。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
  },
  {
    path: "/xuyan-ai",
    title: "序顏 AI 檢測｜蘋果樹醫美",
    description: "序顏 AI 科技檢測，協助您了解肌膚與輪廓狀態，作為療程規劃參考。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
  },
];

/** Ad landing paths → homepage sections (prerendered for HTTP 200; not in sitemap). */
const AD_SECTION_ROUTES = [
  { path: "/services", title: "美麗管理療程｜蘋果樹醫美", description: "瀏覽蘋果樹醫美療程與服務分類，找到適合你的美麗管理方案。" },
  { path: "/videos", title: "美麗實境室｜蘋果樹醫美", description: "觀看蘋果樹美麗實境室影音，了解療程真實過程與成果。" },
  { path: "/cases", title: "真實案例｜蘋果樹醫美", description: "瀏覽蘋果樹真實案例，作為療程規劃參考。" },
  { path: "/about", title: "關於蘋果樹｜蘋果樹醫美", description: "了解蘋果樹品牌故事與美麗管理理念。" },
  { path: "/locations", title: "營業據點｜蘋果樹醫美", description: "南京旗艦與北大診所地址、營業時間與聯絡方式。" },
  { path: "/doctors", title: "醫師團隊｜蘋果樹醫美", description: "認識蘋果樹專業醫師團隊。" },
  { path: "/environment", title: "院所環境｜蘋果樹醫美", description: "參觀蘋果樹南京旗艦與北大診所環境。" },
  { path: "/faq", title: "常見問題｜蘋果樹醫美", description: "解答療程、預約與院所相關常見問題。" },
  { path: "/contact", title: "聯絡預約｜蘋果樹醫美", description: "預約免費諮詢，透過電話或 LINE 與蘋果樹聯繫。" },
  { path: "/4r", title: "4R 美學管理｜蘋果樹醫美", description: "了解蘋果樹 4R 美學管理系統。" },
].map((route) => ({ ...route, ogImage: DEFAULT_OG_IMAGE_PATH }));

const PRERENDER_ONLY = [
  {
    path: "/face-result",
    title: "臉部測驗結果｜蘋果樹醫美",
    description: "臉部老化測驗結果頁。",
    ogImage: DEFAULT_OG_IMAGE_PATH,
    noindex: true,
  },
];

/** @param {string} root @param {ReturnType<typeof resolveSiteConfig>} [config] */
export function listSeoRoutes(root, config = resolveSiteConfig()) {
  const images = loadImagesMap(root, config.basePath);

  return [
    HOME_ROUTE,
    ...CLINIC_ROUTES,
    ...STATIC_ROUTES,
    ...parseTreatmentRoutes(root, images),
    ...parseCaseRoutes(root, config.basePath),
    ...parseDoctorRoutes(root, config.basePath),
  ].map((route) => ({
    ...route,
    ogImage: route.ogImage.startsWith("/") ? route.ogImage : DEFAULT_OG_IMAGE_PATH,
  }));
}

/** All routes that need a static index.html for deep links (SEO + ad section paths). */
export function listPrerenderRoutes(root, config = resolveSiteConfig()) {
  return [...listSeoRoutes(root, config), ...AD_SECTION_ROUTES, ...PRERENDER_ONLY];
}

/** @param {string} html @param {{ path: string, title: string, description: string, ogImage: string }} route @param {ReturnType<typeof resolveSiteConfig>} config */
export function patchHtmlMeta(html, route, config) {
  const canonical = absoluteUrl(route.path, config);
  const ogImage = absoluteAssetUrl(route.ogImage, config);
  const title = escapeAttr(route.title);
  const description = escapeAttr(route.description);

  let next = html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${description}$2`
    )
    .replace(
      /(<link rel="canonical" href=")[^"]*(")/,
      `$1${canonical}$2`
    )
    .replace(
      /(<meta property="og:url" content=")[^"]*(")/,
      `$1${canonical}$2`
    )
    .replace(
      /(<meta property="og:title" content=")[^"]*(")/,
      `$1${title}$2`
    )
    .replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      `$1${description}$2`
    )
    .replace(
      /(<meta property="og:image" content=")[^"]*(")/,
      `$1${ogImage}$2`
    )
    .replace(
      /(<meta name="twitter:title" content=")[^"]*(")/,
      `$1${title}$2`
    )
    .replace(
      /(<meta name="twitter:description" content=")[^"]*(")/,
      `$1${description}$2`
    )
    .replace(
      /(<meta name="twitter:image" content=")[^"]*(")/,
      `$1${ogImage}$2`
    );

  if (route.keywords) {
    next = next.replace(
      /(<meta name="keywords" content=")[^"]*(")/,
      `$1${escapeAttr(route.keywords)}$2`
    );
  }

  if (route.noindex) {
    next = next.replace(
      /(<meta name="robots" content=")[^"]*(")/,
      `$1noindex, nofollow$2`
    );
  }

  return next;
}
