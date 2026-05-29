import { useEffect, useState } from "react";
import { galleryItems as staticGalleryItems } from "../data/galleryData";
import { fetchGalleryItems } from "../lib/galleryApi";

export default function useGalleryItems() {
  const [items, setItems] = useState(staticGalleryItems);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const uploaded = await fetchGalleryItems();
        if (cancelled) return;

        const uploadedIds = new Set(uploaded.map((item) => item.id));
        const merged = [
          ...uploaded,
          ...staticGalleryItems.filter((item) => !uploadedIds.has(item.id)),
        ];
        setItems(merged.length > 0 ? merged : staticGalleryItems);
      } catch (err) {
        if (cancelled) return;
        setError(err.message || "Failed to load gallery");
        setItems(staticGalleryItems);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loading, error };
}
