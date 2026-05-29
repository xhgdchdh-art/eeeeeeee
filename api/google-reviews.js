import { fetchGoogleReviews, getCacheMaxAgeSeconds } from "../lib/googleReviews.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const bypassCache = req.query?.refresh === "1";

  try {
    const data = await fetchGoogleReviews({ bypassCache });
    const maxAge = getCacheMaxAgeSeconds();

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Cache-Control",
      `public, s-maxage=${maxAge}, stale-while-revalidate=600`,
    );

    return res.status(200).json({
      ok: true,
      ...data,
    });
  } catch (err) {
    console.error("[google-reviews]", err.message);

    return res.status(500).json({
      ok: false,
      error: err.message || "Failed to fetch Google reviews",
    });
  }
}
