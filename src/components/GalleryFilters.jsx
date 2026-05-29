import { motion } from "framer-motion";

export default function GalleryFilters({ categories, active, onChange }) {
  return (
    <div
      className="gallery-filters scrollbar-none"
      role="tablist"
      aria-label="Filter gallery by repair category"
    >
      {categories.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(category)}
            className={[
              "gallery-filter-btn relative shrink-0",
              isActive ? "text-white" : "text-white/75 hover:text-white",
            ].join(" ")}
          >
            {isActive ? (
              <motion.span
                layoutId="gallery-filter-active"
                className="absolute inset-0 rounded-full border border-cyan-glow/28 bg-cyan-glow/12 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <span className="relative z-[1]">{category}</span>
          </button>
        );
      })}
    </div>
  );
}
