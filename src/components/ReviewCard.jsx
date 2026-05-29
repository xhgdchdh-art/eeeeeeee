import { useState } from "react";
import { motion } from "framer-motion";

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function StarRating({ rating = 5 }) {
  const value = Math.round(Number(rating) || 5);
  return (
    <div className="review-stars-row" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`review-star${i < value ? " review-star--filled" : ""}`}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </div>
  );
}

function PlatformBadge() {
  return (
    <span className="review-platform-badge review-platform-badge--google">
      <svg className="review-platform-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        />
        <path
          fill="currentColor"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="currentColor"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="currentColor"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Google
    </span>
  );
}

function ReviewAvatar({ name, avatarUrl }) {
  const [imgError, setImgError] = useState(false);

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt=""
        className="review-avatar review-avatar--photo"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div className="review-avatar" aria-hidden="true">
      {getInitials(name)}
    </div>
  );
}

export default function ReviewCard({ review, index = 0, carousel = false }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.text.length > 200;

  const card = (
    <article
      role="listitem"
      className={`review-card${expanded ? "" : " review-card--fixed"}${carousel ? " review-card--carousel" : ""}`}
    >
      <PlatformBadge />

      <header className="review-card-header">
        <ReviewAvatar name={review.author} avatarUrl={review.avatarUrl} />
        <div className="review-meta">
          <p className="review-name">{review.author}</p>
          {review.badge ? <p className="review-badge">{review.badge}</p> : null}
          {review.date ? <p className="review-date">{review.date}</p> : null}
        </div>
      </header>

      <StarRating rating={review.rating ?? 5} />

      <p
        className={`review-card-text${expanded || !isLong ? "" : " review-card-text--clamped"}`}
      >
        {review.text}
      </p>

      {isLong ? (
        <button
          type="button"
          className="review-read-more"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </article>
  );

  if (carousel) {
    return card;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-48px" }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.22 } }}
    >
      {card}
    </motion.div>
  );
}
