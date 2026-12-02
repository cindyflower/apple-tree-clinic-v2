# 網站 URL 與 Canonical 設定

本專案的 sitemap、robots.txt、canonical、Open Graph、Schema.org 等 SEO 網址，皆由同一套設定產生。**切換部署環境時只需改環境變數，不必再改程式或手動更新 sitemap。**

## 單一設定來源

| 檔案 | 用途 |
|------|------|
| `shared/siteConfig.mjs` | build 腳本、Vite plugin、sitemap 產生 |
| `client/src/lib/siteUrl.ts` | React 執行時（useSEO、SchemaOrg、分享連結） |
| `.env.example` | 環境變數說明 |

核心環境變數：**`VITE_SITE_URL`**（不含 trailing slash）

`GITHUB_PAGES=true` 時會自動加上 base path `/apple-tree-clinic-v2`；正式網域部署時 base path 為 `/`。

## 各環境設定

| 環境 | 環境變數 | 產出的 canonical 範例 |
|------|----------|------------------------|
| **GitHub Pages（現在）** | `GITHUB_PAGES=true`<br>`VITE_SITE_URL=https://cindyflower.github.io` | `https://cindyflower.github.io/apple-tree-clinic-v2/face-test` |
| **Cloudflare Pages（AB Test 預覽）** | 不設 `GITHUB_PAGES`<br>`VITE_SITE_URL=https://apple-tree-clinic-v2.pages.dev` | `https://apple-tree-clinic-v2.pages.dev/face-test` |
| **Cloudflare + 正式網域（AB Test 通過後）** | 不設 `GITHUB_PAGES`<br>`VITE_SITE_URL=https://www.drappletree.com.tw` | `https://www.drappletree.com.tw/face-test` |
| **本機開發** | 可不設（執行時 fallback 至 `window.location.origin`） | `http://localhost:3000/...` |

sitemap 腳本亦支援 `SITE_URL`（與 `VITE_SITE_URL` 同值），供 Node 腳本在 build 前使用。

## 會自動對齊的項目

- `client/public/sitemap.xml`（`scripts/generate-sitemap.mjs`）
- `client/public/robots.txt`
- `client/index.html` 內 canonical / og:url / JSON-LD（Vite `vitePluginSiteUrl` 於 build 替換 `__SITE_BASE__`）
- `client/src/hooks/useSEO.ts`
- `client/src/components/SchemaOrg.tsx`
- 臉部測驗分享連結（`FaceResult.tsx` → `runtimeSiteUrl()`）

預設 OG 分享圖為 `images/00_品牌與環境/hero-wellness-beauty-1.jpg`（`IMAGES.hero`）。各頁可透過 `useSEO({ ogImage: ... })` 指定其他本地圖，會自動轉為絕對 URL。

## Cloudflare Pages（AB Test 階段）

目前只部署到 `*.pages.dev`，**不綁** `www.drappletree.com.tw`。見 **[cloudflare-pages.md](./cloudflare-pages.md)**。

```bash
VITE_SITE_URL=https://apple-tree-clinic-v2.pages.dev
# 不要設 GITHUB_PAGES
pnpm run build:production
```

## 正式網域上線（AB Test 通過後）

```bash
VITE_SITE_URL=https://www.drappletree.com.tw
# 不要設 GITHUB_PAGES
```

再在 Cloudflare 綁定 Custom domain。`client/public/_redirects` 只放舊網址 301 與找不到頁面的 404，不再把未知網址改寫成首頁。

## 與 BRAND.website 的差異

`client/src/lib/constants.ts` 的 `BRAND.website`（`https://www.drappletree.com.tw`）保留為**品牌正式聯絡網域**（頁尾、email 等），不隨預覽環境變動。

SEO canonical 則依 `VITE_SITE_URL` 決定，避免 GitHub Pages 預覽期 sitemap 與 canonical 不一致。

## 本地指令

```bash
# GitHub Pages 預覽（與 CI 相同）
GITHUB_PAGES=true VITE_SITE_URL=https://cindyflower.github.io pnpm run build:pages

# 正式網域 build（Cloudflare Pages）
VITE_SITE_URL=https://www.drappletree.com.tw pnpm run build:production

# 僅重新產生 sitemap / robots
GITHUB_PAGES=true VITE_SITE_URL=https://cindyflower.github.io node scripts/generate-sitemap.mjs

# 僅 prerender 深連結（需先 vite build）
GITHUB_PAGES=true VITE_SITE_URL=https://cindyflower.github.io node scripts/prerender-spa-routes.mjs
```

## P2：正式上線 canonical（已處理）

**不需再改 useSEO / sitemap 程式。** 上線 Cloudflare 時只改 build 環境變數：

```bash
VITE_SITE_URL=https://www.drappletree.com.tw
# 不要設 GITHUB_PAGES
pnpm run build:production
```

`sitemap.xml`、`<link rel="canonical">`、`og:url`、Schema.org 會一併指向 `drappletree.com.tw`。

## P3：深連結 HTTP 狀態碼

| 部署 | 作法 | 深連結狀態碼 |
|------|------|-------------|
| **GitHub Pages** | build 後 `scripts/prerender-spa-routes.mjs` 為每個路由產生 `{route}/index.html`（含本文與 JSON-LD） | **200** |
| **GitHub Pages 未收錄路由** | `404.html` 是真正的找不到頁面，不是首頁 | **404** |
| **Cloudflare Pages** | 已預先產生的路由直接回該頁 HTML。沒有對應的舊網址走 `_redirects` 的 301 或 404。不再把所有網址改寫成首頁 | **200 / 301 / 404** |

目錄網址的 canonical 使用結尾斜線（例如 `/doctor/meng-xiangyue/`），與 Cloudflare 對資料夾的 308 一致。Prerender 把各頁主要文字放進初始 HTML，不執行 JavaScript 也讀得到。
