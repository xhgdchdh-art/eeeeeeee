import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { splitIntoCarouselRows } from "../lib/mergeReviews";
import ReviewCard from "./ReviewCard";

const CARD_GAP = 14;
const DESKTOP_VISIBLE = 3;
const MOBILE_VISIBLE = 1;
const CARD_MIN = 280;
const CARD_MAX = 320;

function useIsMobile(breakpoint = 767) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);

  return isMobile;
}

function useRowMetrics(visibleCount) {
  const viewportRef = useRef(null);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      const parent = el.parentElement;
      const available = parent?.clientWidth || el.clientWidth;
      if (available <= 0) return;

      const raw = (available - CARD_GAP * (visibleCount - 1)) / visibleCount;
      const cardWidth = Math.min(CARD_MAX, Math.max(CARD_MIN, Math.floor(raw)));

      el.style.setProperty("--review-card-w", `${cardWidth}px`);
      el.style.setProperty("--review-card-gap", `${CARD_GAP}px`);
      el.style.setProperty(
        "--reviews-viewport-w",
        `${cardWidth * visibleCount + CARD_GAP * (visibleCount - 1)}px`,
      );
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [visibleCount]);

  return viewportRef;
}

function MarqueeRow({ reviews, direction = "left", paused, visibleCount }) {
  const viewportRef = useRowMetrics(visibleCount);
  const rowRef = useRef(null);
  const loopWidthRef = useRef(0);
  const x = useMotionValue(0);
  const looped = useMemo(() => [...reviews, ...reviews], [reviews]);

  useLayoutEffect(() => {
    const update = (resetPosition = false) => {
      if (!rowRef.current) return;
      const w = rowRef.current.scrollWidth;
      loopWidthRef.current = w > 0 ? w / 2 : 0;

      if (loopWidthRef.current <= 0) return;

      if (resetPosition) {
        x.set(direction === "left" ? 0 : -loopWidthRef.current);
        return;
      }

      const half = loopWidthRef.current;
      const current = x.get();

      if (direction === "left") {
        const offset = ((-current % half) + half) % half;
        x.set(-offset);
      } else {
        const offset = (((current + half) % half) + half) % half;
        x.set(-half + offset);
      }
    };

    update(true);

    const ro = new ResizeObserver(() => update(false));
    if (rowRef.current) ro.observe(rowRef.current);
    return () => ro.disconnect();
  }, [looped, x, direction]);

  useAnimationFrame((_, delta) => {
    if (paused) return;
    const w = loopWidthRef.current;
    if (w <= 0) return;

    const dt = delta / 1000;
    const speed = 30;

    if (direction === "left") {
      const next = x.get() - speed * dt;
      x.set(next <= -w ? next + w : next);
    } else {
      const next = x.get() + speed * dt;
      x.set(next >= 0 ? next - w : next);
    }
  });

  return (
    <div className="reviews-carousel-row">
      <div ref={viewportRef} className="reviews-carousel-viewport">
        <motion.div ref={rowRef} className="reviews-row" style={{ x }}>
          {looped.map((review, index) => (
            <ReviewCard
              key={`${review.id}-${index}`}
              review={review}
              carousel
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function MobileSwipeRow({ reviews, label, visibleCount }) {
  const viewportRef = useRowMetrics(visibleCount);

  return (
    <div className="reviews-carousel-row reviews-carousel-row--mobile">
      {label ? <span className="sr-only">{label}</span> : null}
      <div
        ref={viewportRef}
        className="reviews-carousel-viewport reviews-carousel-viewport--swipe"
      >
        <div className="reviews-row reviews-row--swipe" role="list" style={{ gap: CARD_GAP }}>
          {reviews.map((review, index) => (
            <ReviewCard
              key={review.id || `${review.author}-${index}`}
              review={review}
              carousel
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ReviewsCarousel({ reviews }) {
  const [paused, setPaused] = useState(false);
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();

  const { row1, row2 } = useMemo(() => splitIntoCarouselRows(reviews, 5), [reviews]);

  const visibleCount = isMobile ? MOBILE_VISIBLE : DESKTOP_VISIBLE;
  const useMarquee = !isMobile && !reducedMotion;

  if (!reviews.length) return null;

  return (
    <div
      className={`reviews-carousel${useMarquee ? "" : " reviews-carousel--static"}`}
      style={{ "--reviews-visible": visibleCount }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {useMarquee ? (
        <div className="reviews-carousel-rows">
          <MarqueeRow
            reviews={row1}
            direction="left"
            paused={paused}
            visibleCount={visibleCount}
          />
          <MarqueeRow
            reviews={row2}
            direction="right"
            paused={paused}
            visibleCount={visibleCount}
          />
        </div>
      ) : (
        <div className="reviews-carousel-rows reviews-carousel-rows--swipe">
          <MobileSwipeRow
            reviews={row1}
            label="Customer reviews row one"
            visibleCount={visibleCount}
          />
          <MobileSwipeRow
            reviews={row2}
            label="Customer reviews row two"
            visibleCount={visibleCount}
          />
        </div>
      )}
    </div>
  );
}
