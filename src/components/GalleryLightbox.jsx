import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

const SWIPE_THRESHOLD = 48;

export default function GalleryLightbox({ items, index, onClose, onNavigate }) {
  const [view, setView] = useState("after");
  const touchStart = useRef(null);
  const item = items[index];

  useEffect(() => {
    setView("after");
  }, [index]);

  const goPrev = useCallback(() => {
    if (items.length < 2) return;
    onNavigate((index - 1 + items.length) % items.length);
  }, [index, items.length, onNavigate]);

  const goNext = useCallback(() => {
    if (items.length < 2) return;
    onNavigate((index + 1) % items.length);
  }, [index, items.length, onNavigate]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const onTouchStart = (e) => {
    touchStart.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStart.current == null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX == null) return;
    const delta = endX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  if (!item) return null;

  const imageSrc = view === "before" ? item.beforeImage : item.afterImage;
  const imageLabel = view === "before" ? "Before repair" : "After repair";

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="gallery-lightbox"
        className="gallery-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={`${item.vehicle} gallery viewer`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
      >
        <button
          type="button"
          className="gallery-lightbox-backdrop"
          aria-label="Close gallery"
          onClick={onClose}
        />

        <div className="gallery-lightbox-panel">
          <div className="gallery-lightbox-toolbar">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-cyan-glow/90">
                {item.category}
              </p>
              <p className="font-display truncate text-base font-semibold text-white sm:text-lg">
                {item.vehicle}
              </p>
              <p className="truncate text-sm text-white/65">{item.title}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="gallery-lightbox-close"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div
            className="gallery-lightbox-stage"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {items.length > 1 ? (
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-nav-prev"
                onClick={goPrev}
                aria-label="Previous vehicle"
              >
                ‹
              </button>
            ) : null}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${item.id}-${view}`}
                className="gallery-lightbox-image-wrap"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <img
                  src={imageSrc}
                  alt={`${item.vehicle} — ${imageLabel}`}
                  className="gallery-lightbox-image"
                />
              </motion.div>
            </AnimatePresence>

            {items.length > 1 ? (
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-nav-next"
                onClick={goNext}
                aria-label="Next vehicle"
              >
                ›
              </button>
            ) : null}
          </div>

          <div className="gallery-lightbox-footer">
            <div className="gallery-lightbox-toggle" role="tablist" aria-label="Before and after">
              <button
                type="button"
                role="tab"
                aria-selected={view === "before"}
                className={view === "before" ? "is-active" : ""}
                onClick={() => setView("before")}
              >
                Before
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "after"}
                className={view === "after" ? "is-active" : ""}
                onClick={() => setView("after")}
              >
                After
              </button>
            </div>
            <p className="gallery-lightbox-description">{item.description}</p>
            {items.length > 1 ? (
              <p className="gallery-lightbox-counter">
                {index + 1} / {items.length}
              </p>
            ) : null}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
