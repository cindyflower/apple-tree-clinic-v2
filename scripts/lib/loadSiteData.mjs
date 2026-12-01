import * as esbuild from "esbuild";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Bundle the TypeScript content modules so prerender can run in Node. */
export async function loadSiteData(root) {
  const outfile = path.join(os.tmpdir(), `appletree-site-data-${process.pid}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(root, "scripts/lib/siteDataEntry.ts")],
    bundle: true,
    format: "esm",
    platform: "neutral",
    outfile,
    define: {
      "import.meta.env.BASE_URL": '"/"',
      "import.meta.env.DEV": "false",
      "import.meta.env.PROD": "true",
      "import.meta.env.MODE": '"production"',
      "import.meta.env.SSR": "false",
    },
  });
  try {
    return await import(pathToFileURL(outfile).href);
  } finally {
    fs.rmSync(outfile, { force: true });
  }
}
