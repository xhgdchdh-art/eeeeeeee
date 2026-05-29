import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mergeReviewsForDisplay } from "../lib/mergeReviews";

const STORAGE_KEY = "ism_google_reviews_v1";
const REFRESH_MS = 4 * 60 * 60 * 1000; // 4 hours

function readStorage() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeStorage(data) {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        expiresAt: Date.now() + REFRESH_MS,
        data,
      }),
    );
  } catch {
    /* ignore quota errors */
  }
}

async function fetchReviews({ refresh = false } = {}) {
  const url = refresh ? "/api/google-reviews?refresh=1" : "/api/google-reviews";
  const res = await fetch(url);
  const json = await res.json();

  if (!res.ok || !json.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }

  return json;
}

export default function useGoogleReviews() {
  const [data, setData] = useState(() => readStorage());
  const [loading, setLoading] = useState(!readStorage());
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  const load = useCallback(async ({ refresh = false, silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const result = await fetchReviews({ refresh });
      if (!mounted.current) return;
      setData(result);
      writeStorage(result);
    } catch (err) {
      if (!mounted.current) return;
      const hasExisting = Boolean(readStorage());
      if (!silent || !hasExisting) {
        setError(err.message || "Failed to load reviews");
      }
      if (!hasExisting) setData(null);
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const cached = readStorage();
    load({ refresh: !cached, silent: !!cached });

    const interval = setInterval(() => {
      load({ refresh: true, silent: true });
    }, REFRESH_MS);

    const onFocus = () => {
      const stored = readStorage();
      if (!stored) load({ refresh: true, silent: false });
    };

    window.addEventListener("focus", onFocus);

    return () => {
      mounted.current = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const liveReviews = data?.reviews ?? [];

  const displayReviews = useMemo(
    () => mergeReviewsForDisplay(liveReviews),
    [liveReviews],
  );

  return {
    business: data?.business ?? null,
    liveReviews,
    displayReviews,
    loading,
    error,
    cached: data?.cached ?? false,
    fetchedAt: data?.fetchedAt ?? null,
    retry: () => load({ refresh: true }),
  };
}
