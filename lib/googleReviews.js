/**
 * Fetches and normalizes Google Places business + review data.
 * Uses the Places API (legacy) Place Details endpoint — returns up to 5 recent reviews.
 */

const DEFAULT_QUERY =
  "ISM Auto Repairs, Unit 4, 7 Askews Farm Ln, Grays RM17 5XR, UK";
const DEFAULT_MAPS_URL = "https://maps.app.goo.gl/EzRafebNagvYv8tSA";

let memoryCache = null;

function getCacheTtlMs() {
  const seconds = Number(process.env.CACHE_TTL_SECONDS || 14400);
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 14400 * 1000;
}

function getApiKey() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    throw new Error("GOOGLE_PLACES_API_KEY is not configured");
  }
  return key;
}

async function googleGet(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error_message || `Google API HTTP ${res.status}`);
  }
  return data;
}

async function resolvePlaceId(apiKey) {
  const configured = process.env.GOOGLE_PLACE_ID?.trim();
  if (configured) return configured;

  const query = process.env.GOOGLE_PLACE_QUERY?.trim() || DEFAULT_QUERY;
  const url = new URL(
    "https://maps.googleapis.com/maps/api/place/findplacefromtext/json",
  );
  url.searchParams.set("input", query);
  url.searchParams.set("inputtype", "textquery");
  url.searchParams.set("fields", "place_id,name");
  url.searchParams.set("key", apiKey);

  const data = await googleGet(url);
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(data.error_message || `Place lookup failed: ${data.status}`);
  }

  const placeId = data.candidates?.[0]?.place_id;
  if (!placeId) {
    throw new Error(
      "Could not resolve Google Place ID. Set GOOGLE_PLACE_ID in environment variables.",
    );
  }
  return placeId;
}

function normalizeReview(review, index) {
  const rating = Math.round(Number(review.rating) || 5);
  return {
    id: review.time ? String(review.time) : `review-${index}`,
    author: review.author_name || "Google user",
    avatarUrl: review.profile_photo_url || null,
    rating: Math.min(5, Math.max(1, rating)),
    text: review.text || "",
    date: review.relative_time_description || "",
    source: "Google",
    badge: "Google review",
  };
}

function normalizePayload(details, placeId) {
  const result = details.result || {};
  const mapsUrl =
    process.env.GOOGLE_MAPS_URL?.trim() ||
    result.url ||
    DEFAULT_MAPS_URL;

  const reviews = (result.reviews || [])
    .filter((r) => r.text?.trim())
    .map(normalizeReview);

  return {
    fetchedAt: new Date().toISOString(),
    placeId,
    business: {
      name: result.name || "ISM Auto Repairs",
      rating: Number(result.rating) || 0,
      totalReviews: Number(result.user_ratings_total) || 0,
      mapsUrl,
      address: result.formatted_address || null,
    },
    reviews,
  };
}

export async function fetchGoogleReviews({ bypassCache = false } = {}) {
  const now = Date.now();
  const ttl = getCacheTtlMs();

  if (!bypassCache && memoryCache && memoryCache.expiresAt > now) {
    return { ...memoryCache.data, cached: true };
  }

  const apiKey = getApiKey();
  const placeId = await resolvePlaceId(apiKey);

  const url = new URL(
    "https://maps.googleapis.com/maps/api/place/details/json",
  );
  url.searchParams.set("place_id", placeId);
  url.searchParams.set(
    "fields",
    "name,rating,user_ratings_total,reviews,url,formatted_address",
  );
  url.searchParams.set("key", apiKey);

  const data = await googleGet(url);
  if (data.status !== "OK") {
    throw new Error(data.error_message || `Place details failed: ${data.status}`);
  }

  const payload = normalizePayload(data, placeId);
  memoryCache = {
    expiresAt: now + ttl,
    data: { ...payload, cached: false },
  };

  return memoryCache.data;
}

export function getCacheMaxAgeSeconds() {
  return Math.floor(getCacheTtlMs() / 1000);
}
