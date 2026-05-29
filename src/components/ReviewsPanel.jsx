import { motion } from "framer-motion";
import useGoogleReviews from "../hooks/useGoogleReviews";
import ReviewsCarousel from "./ReviewsCarousel";

const MAPS_FALLBACK = "https://maps.app.goo.gl/EzRafebNagvYv8tSA";

function SummaryStars({ rating }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <span className="reviews-summary-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < Math.floor(value);
        const half = !filled && i < value;
        return (
          <span
            key={i}
            className={`review-star${filled || half ? " review-star--filled" : ""}${half ? " review-star--half" : ""}`}
          >
            ★
          </span>
        );
      })}
    </span>
  );
}

function CarouselSkeleton() {
  return (
    <div className="reviews-carousel reviews-carousel--loading" aria-hidden="true">
      <div className="reviews-carousel-rows">
        {Array.from({ length: 2 }, (_, row) => (
          <div key={row} className="reviews-carousel-row">
            <div className="reviews-carousel-viewport">
              <div className="reviews-row">
                {Array.from({ length: 3 }, (__, card) => (
                  <div key={card} className="review-card review-card--skeleton" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewsFallback({ error, mapsUrl, onRetry }) {
  return (
    <div className="reviews-fallback">
      <p className="reviews-fallback-title">Reviews are temporarily unavailable</p>
      <p className="reviews-fallback-text">
        {error ||
          "Live Google reviews could not be loaded. You can still read all reviews on Google Maps."}
      </p>
      <div className="reviews-fallback-actions">
        <button type="button" className="reviews-retry-btn" onClick={onRetry}>
          Try again
        </button>
        <a href={mapsUrl} target="_blank" rel="noreferrer" className="reviews-link">
          View on Google Maps
        </a>
      </div>
    </div>
  );
}

export default function ReviewsPanel() {
  const { business, displayReviews, loading, error, retry } = useGoogleReviews();
  const mapsUrl = business?.mapsUrl || MAPS_FALLBACK;
  const hasDisplayReviews = displayReviews.length > 0;
  const showContent = !loading && business && hasDisplayReviews;

  return (
    <div className="reviews-section-wrap">
      <div className="reviews-panel">
        <p className="reviews-label">CUSTOMER REVIEWS</p>

        {loading ? (
          <>
            <div className="reviews-summary reviews-summary--skeleton">
              <div className="review-skeleton-line review-skeleton-line--score" />
              <div className="review-skeleton-line review-skeleton-line--short" />
            </div>
            <CarouselSkeleton />
          </>
        ) : null}

        {!loading && error && !business ? (
          <ReviewsFallback error={error} mapsUrl={mapsUrl} onRetry={retry} />
        ) : null}

        {showContent ? (
          <>
            <motion.div
              className="reviews-summary"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="reviews-summary-score">
                <span className="reviews-summary-number">
                  {business.rating.toFixed(1)}
                </span>
                <SummaryStars rating={business.rating} />
              </div>
              <p className="reviews-summary-count">
                Based on {business.totalReviews.toLocaleString()} Google reviews
              </p>
              {business.name ? (
                <p className="reviews-summary-business">{business.name}</p>
              ) : null}
            </motion.div>

            <ReviewsCarousel reviews={displayReviews} />

            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="reviews-link"
            >
              View all on Google Maps
            </a>
          </>
        ) : null}

        {!loading && !error && business && !hasDisplayReviews ? (
          <ReviewsFallback
            error="No reviews are available to display right now."
            mapsUrl={mapsUrl}
            onRetry={retry}
          />
        ) : null}

      </div>
    </div>
  );
}
