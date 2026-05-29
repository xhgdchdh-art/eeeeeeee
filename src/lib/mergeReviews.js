import { STATIC_REVIEWS } from "../data/staticReviews";

export const DISPLAY_REVIEW_COUNT = 10;

function reviewKey(review) {
  return review.id || `${review.author}::${review.text.slice(0, 80)}`;
}

/**
 * Prefer live Google reviews first, then fill up to `target` with static saved reviews.
 * Business rating/total must come from the API separately — not from this list.
 */
export function mergeReviewsForDisplay(liveReviews = [], target = DISPLAY_REVIEW_COUNT) {
  const merged = [];
  const seen = new Set();

  for (const review of liveReviews) {
    if (!review?.text?.trim()) continue;
    const key = reviewKey(review);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({ ...review, isSupplemental: false });
    if (merged.length >= target) return merged;
  }

  for (const review of STATIC_REVIEWS) {
    if (merged.length >= target) break;
    const key = reviewKey(review);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(review);
  }

  return merged;
}

export function splitIntoCarouselRows(reviews, perRow = 5) {
  const row1 = reviews.slice(0, perRow);
  const row2 = reviews.slice(perRow, perRow * 2);
  return { row1, row2 };
}

/** @deprecated Use splitIntoCarouselRows */
export function splitIntoCarouselColumns(reviews, perColumn = 5) {
  return splitIntoCarouselRows(reviews, perColumn);
}
