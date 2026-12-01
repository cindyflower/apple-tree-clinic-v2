import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { resolveLegacyRequest } from "../shared/legacyRedirects.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  const notFoundPage = path.join(staticPath, "404.html");

  app.use((req, res, next) => {
    const legacy = resolveLegacyRequest(req.path);
    if (!legacy) return next();
    if (legacy.type === "redirect") {
      res.redirect(legacy.status, legacy.to);
      return;
    }
    res.status(legacy.status).sendFile(notFoundPage);
  });

  app.use(express.static(staticPath, { index: ["index.html"], redirect: true }));

  app.use((_req, res) => {
    res.status(404).sendFile(notFoundPage);
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
