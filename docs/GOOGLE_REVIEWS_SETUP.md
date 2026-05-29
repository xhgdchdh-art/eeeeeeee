# Google Reviews — Setup & Vercel Deployment

This site loads **live Google Business / Places data** through a secure serverless API. Your API key never ships to the browser.

## What you get

- Business name, star rating, total review count
- Up to **5 most recent reviews** from Google (API limit); the site displays **10 cards** by filling remaining slots with curated static reviews while keeping the **live rating and total count** from Google
- Reviewer name, profile photo (when available), relative date, stars, text
- Server cache (~4 hours) + client cache + auto-refresh every 4 hours
- Loading skeletons and fallback UI (no fake reviews)

---

## Step 1 — Google Cloud project

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project (or select an existing one).
3. Open **APIs & Services → Library**.
4. Enable **Places API** (legacy name; required for Place Details + reviews).

> **Note:** The public **Google Business Profile API** is for owners managing their listing. For displaying reviews on a website, **Places API** is the standard approach.

---

## Step 2 — Create an API key

1. Go to **APIs & Services → Credentials**.
2. Click **Create credentials → API key**.
3. Copy the key — this is `GOOGLE_PLACES_API_KEY`.

### Restrict the key (recommended)

**Application restrictions**

- **Local dev:** add your machine IP or use unrestricted only while testing.
- **Production (Vercel):** choose **HTTP referrers** *or* leave unrestricted and rely on API restrictions (server-side calls from Vercel do not send a browser referrer; many teams use **IP restrictions** on a separate server key, or **API restrictions only** for serverless).

**API restrictions**

- Restrict to: **Places API** only.

Enable billing on the project (Google requires it for Places; you get monthly free credit).

---

## Step 3 — Find your Place ID (recommended)

1. Open [Place ID Finder](https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder).
2. Search: `ISM Auto Repairs, Unit 4, 7 Askews Farm Ln, Grays RM17 5XR`.
3. Copy the Place ID (starts with `ChIJ…`).
4. Set `GOOGLE_PLACE_ID` in your environment.

If you skip this, the API resolves the business using `GOOGLE_PLACE_QUERY` text search.

Your Google Maps link (for buttons):

`https://maps.app.goo.gl/EzRafebNagvYv8tSA`

---

## Step 4 — Environment variables

Copy the example file:

```bash
cp .env.example .env
```

Edit `.env`:

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_PLACES_API_KEY` | **Yes** | Server-side Places API key |
| `GOOGLE_PLACE_ID` | Recommended | `ChIJ…` for ISM Auto Repairs |
| `GOOGLE_PLACE_QUERY` | Optional | Fallback text search query |
| `GOOGLE_MAPS_URL` | Optional | “View on Google Maps” link |
| `CACHE_TTL_SECONDS` | Optional | Server cache (default `14400` = 4h) |

**Important:** Do **not** prefix the API key with `VITE_` — that would expose it in the client bundle.

---

## Step 5 — Local development

```bash
npm install
```

Create `.env` with your key, then:

```bash
npm run dev
```

Vite serves the site and proxies `/api/google-reviews` using the same logic as production.

Test the API directly:

```bash
curl http://localhost:5173/api/google-reviews
```

You should see JSON with `"ok": true`, `business`, and `reviews`.

Optional — run exactly like Vercel:

```bash
npx vercel dev
```

---

## Step 6 — Deploy to Vercel

1. Push the repo to GitHub/GitLab/Bitbucket.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Framework preset: **Vite** (auto-detected).
4. **Environment Variables** (Production + Preview):

   - `GOOGLE_PLACES_API_KEY`
   - `GOOGLE_PLACE_ID`
   - `GOOGLE_MAPS_URL`
   - `CACHE_TTL_SECONDS` (optional)

5. Deploy.

### Project layout Vercel uses

- `dist/` — static Vite build
- `api/google-reviews.js` — serverless function at `/api/google-reviews`
- `vercel.json` — SPA fallback for React Router

After deploy, verify:

`https://your-domain.vercel.app/api/google-reviews`

---

## Step 7 — Verify on the live site

1. Open the homepage → **Customer Reviews** section.
2. Confirm rating + total count match Google Maps (may lag slightly).
3. Confirm review cards show real names/dates/text.
4. Click **View all on Google Maps**.

If you see the fallback state:

- Check Vercel **Functions** logs for `[google-reviews]` errors.
- Confirm Places API is enabled and billing is active.
- Confirm `GOOGLE_PLACE_ID` is correct.
- Ensure the API key is set in Vercel env (redeploy after adding vars).

---

## Caching & refresh

| Layer | Behavior |
|-------|----------|
| **Server** | In-memory cache per warm instance; `Cache-Control` headers (~4h) |
| **Browser** | `sessionStorage` cache (~4h) |
| **Auto-refresh** | Client refetches every 4 hours + on retry |

Force a fresh fetch: `GET /api/google-reviews?refresh=1`

---

## Google API limits (good to know)

- Place Details returns **at most 5 reviews**.
- Total review count and average rating are always accurate.
- Profile photos are returned when Google provides them.
- “Local Guide” badges are **not** exposed by Places API; cards show **Google review**.

---

## Files reference

| File | Purpose |
|------|---------|
| `lib/googleReviews.js` | Fetch + normalize + cache |
| `api/google-reviews.js` | Vercel serverless route |
| `src/hooks/useGoogleReviews.js` | React data hook |
| `src/components/ReviewsPanel.jsx` | Reviews UI |
| `vite.config.js` | Dev API middleware |
| `vercel.json` | Deploy config |

---

## Cost

Places API Place Details requests are billed per Google’s [pricing](https://developers.google.com/maps/billing-and-pricing). With 4-hour caching, a typical small business site uses very few requests per day.
