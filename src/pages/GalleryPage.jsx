import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Reveal from "../components/Reveal";
import GalleryCard from "../components/GalleryCard";
import GalleryFilters from "../components/GalleryFilters";
import GalleryLightbox from "../components/GalleryLightbox";
import { Container, Section } from "../components/Section";
import { INTAKE_FORM_URL } from "../constants/links";
import { GALLERY_CATEGORIES } from "../data/galleryData";
import useGalleryItems from "../hooks/useGalleryItems";
import usePageMeta from "../hooks/usePageMeta";

const PAGE_TITLE = "Gallery | ISM Auto Repairs";
const PAGE_DESCRIPTION =
  "Browse real repair, diagnostic, and servicing work from ISM Auto Repairs — before and after results across diagnostics, engine work, turbos, timing chains, suspension, and more.";

export default function GalleryPage() {
  usePageMeta({ title: PAGE_TITLE, description: PAGE_DESCRIPTION });

  const { items: galleryItems, loading, error } = useGalleryItems();
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return galleryItems;
    return galleryItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, galleryItems]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [activeCategory]);

  const openLightbox = (item) => {
    const idx = filteredItems.findIndex((entry) => entry.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const closeLightbox = () => setLightboxIndex(null);

  return (
    <Section id="gallery" className="gallery-page">
      <Container>
        <Reveal>
          <div className="mx-auto max-w-4xl pt-6">
            <div className="text-[11px] font-semibold tracking-[0.26em] text-white/50">
              GALLERY
            </div>
            <h1 className="font-display mt-5 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] text-white sm:text-5xl">
              Our Work
            </h1>
            <p className="mt-4 text-pretty text-lg leading-relaxed text-white/80 sm:text-xl">
              Real vehicles. Real repairs. Real results.
            </p>
            <p className="mt-5 max-w-3xl text-pretty text-base leading-relaxed text-white/75 sm:text-lg">
              Every vehicle shown here was repaired, diagnosed, or serviced by ISM Auto Repairs. Browse before-and-after
              evidence, repair categories, and the work we deliver for everyday drivers, performance vehicles, and fleet
              customers across Essex.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80} className="mt-10">
          <GalleryFilters
            categories={GALLERY_CATEGORIES}
            active={activeCategory}
            onChange={setActiveCategory}
          />
        </Reveal>

        {error ? (
          <p className="mt-6 text-sm text-white/55" role="status">
            Showing saved gallery content. Live updates are temporarily unavailable.
          </p>
        ) : null}

        <div className="mt-10">
          {loading ? (
            <div className="gallery-masonry">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="gallery-masonry-item">
                  <div className="gallery-card-skeleton glass-surface" />
                </div>
              ))}
            </div>
          ) : null}

          <AnimatePresence mode="popLayout">
            {!loading && filteredItems.length > 0 ? (
              <div key={activeCategory} className="gallery-masonry">
                {filteredItems.map((item, index) => (
                  <GalleryCard
                    key={item.id}
                    item={item}
                    index={index}
                    onOpen={openLightbox}
                  />
                ))}
              </div>
            ) : !loading ? (
              <Reveal>
                <div className="glass-surface rounded-[18px] px-6 py-12 text-center">
                  <p className="text-base text-white/70">
                    No gallery items in this category yet. Check back soon or view all work.
                  </p>
                </div>
              </Reveal>
            ) : null}
          </AnimatePresence>
        </div>

        <Reveal delayMs={120} className="mt-16 flex justify-center">
          <a
            href={INTAKE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border border-cyan-glow/28 bg-cyan-glow/10 px-8 py-3.5 text-xs font-semibold tracking-[0.16em] text-cyan-glow shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)] transition-[transform,background,box-shadow,border-color] hover:scale-[1.03] hover:border-cyan-glow/40 hover:bg-cyan-glow/16 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05),0_0_20px_rgba(0,255,255,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow/45 sm:text-sm"
          >
            Book Your Vehicle In
          </a>
        </Reveal>
      </Container>

      {lightboxIndex != null && filteredItems.length > 0 ? (
        <GalleryLightbox
          items={filteredItems}
          index={lightboxIndex}
          onClose={closeLightbox}
          onNavigate={setLightboxIndex}
        />
      ) : null}
    </Section>
  );
}
