import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fetchGoogleReviews, getCacheMaxAgeSeconds } from "./lib/googleReviews.js";
import { dispatchGalleryApi } from "./lib/galleryHandlers.js";

function galleryDevApi() {
  return {
    name: "gallery-dev-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split("?")[0];
        if (!pathname?.startsWith("/api/gallery")) return next();

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
          res.setHeader("Access-Control-Allow-Origin", "*");
          res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
          res.end();
          return;
        }

        const handled = await dispatchGalleryApi(req, res, pathname);
        if (!handled) next();
      });
    },
  };
}

function googleReviewsDevApi() {
  return {
    name: "google-reviews-dev-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        if (path !== "/api/google-reviews") return next();

        if (req.method === "OPTIONS") {
          res.statusCode = 204;
          res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
          res.end();
          return;
        }

        if (req.method !== "GET") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
          return;
        }

        const refresh = req.url?.includes("refresh=1");

        try {
          const data = await fetchGoogleReviews({ bypassCache: refresh });
          const maxAge = getCacheMaxAgeSeconds();

          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.setHeader(
            "Cache-Control",
            `public, max-age=${maxAge}, stale-while-revalidate=600`,
          );
          res.end(JSON.stringify({ ok: true, ...data }));
        } catch (err) {
          console.error("[google-reviews dev]", err.message);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              ok: false,
              error: err.message || "Failed to fetch Google reviews",
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
    plugins: [react(), googleReviewsDevApi(), galleryDevApi()],
  };
});
