import { motion } from "framer-motion";

export default function GalleryCard({ item, index, onOpen }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.06, 0.36),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="gallery-masonry-item"
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="gallery-card group w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow/45"
      >
        <div className="gallery-card-media">
          <img
            src={item.afterImage}
            alt={`${item.vehicle} — ${item.title}`}
            loading="lazy"
            className="gallery-card-image"
          />
          <div className="gallery-card-overlay" aria-hidden="true" />
          <span className="gallery-card-badge">View</span>
        </div>
        <div className="gallery-card-body glass-surface">
          <p className="gallery-card-category">{item.category}</p>
          <h3 className="gallery-card-vehicle font-display">{item.vehicle}</h3>
          <p className="gallery-card-summary">{item.description}</p>
        </div>
      </button>
    </motion.article>
  );
}
