'use client';

import React, { useCallback, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react';

export interface GalleryItem {
  type: 'image' | 'video';
  src: string;
  alt: string;
  poster?: string;
}

// Mixed arrangement of photographs and videos — no consecutive videos
const GALLERY_ITEMS: GalleryItem[] = [
  {
    type: 'image',
    src: '/images/gallery/gallery-1.jpg',
    alt: 'Anubhuti Agnihotri — Mercedes-Benz Event Performance',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-8.mp4',
    poster: '/videos/gallery/gallery-video-8-poster.jpg',
    alt: 'Anubhuti Agnihotri — Live Piano Recital',
  },
  {
    type: 'image',
    src: '/images/gallery/gallery-2.jpg',
    alt: 'Anubhuti Agnihotri — Yamaha Specialist Pianist Showcase',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-1.mp4',
    poster: '/videos/gallery/gallery-video-1-poster.jpg',
    alt: 'Anubhuti Agnihotri — Live Piano Performance',
  },
  {
    type: 'image',
    src: '/images/gallery/gallery-3.jpg',
    alt: 'Anubhuti Agnihotri — Hindustan Times Feature',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-6.mp4',
    poster: '/videos/gallery/gallery-video-6-poster.jpg',
    alt: 'Anubhuti Agnihotri — Piano Recital Performance',
  },
  {
    type: 'image',
    src: '/images/gallery/gallery-4.jpg',
    alt: 'Anubhuti Agnihotri — Evening Grand Piano Recital',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-9.mp4',
    poster: '/videos/gallery/gallery-video-9-poster.jpg',
    alt: 'Anubhuti Agnihotri — Stage Piano Performance',
  },
  {
    type: 'image',
    src: '/images/artist/anubhuti-portrait-recital.jpg',
    alt: 'Anubhuti Agnihotri — Classical Piano Recital',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-2.mp4',
    poster: '/videos/gallery/gallery-video-2-poster.jpg',
    alt: 'Anubhuti Agnihotri — Concert Recital Moment',
  },
  {
    type: 'image',
    src: '/images/gallery/gallery-5.jpg',
    alt: 'Anubhuti Agnihotri — Monochrome Piano Performance',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-7.mp4',
    poster: '/videos/gallery/gallery-video-7-poster.jpg',
    alt: 'Anubhuti Agnihotri — Classical Piano Recital Highlight',
  },
  {
    type: 'image',
    src: '/images/artist/anubhuti-candlelight-recital.jpg',
    alt: 'Anubhuti Agnihotri — Candlelight Concert Performance',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-4.mov',
    poster: '/videos/gallery/gallery-video-4-poster.jpg',
    alt: 'Anubhuti Agnihotri — Evening Soirée Performance',
  },
  {
    type: 'image',
    src: '/images/artist/anubhuti-grand-recital.jpg',
    alt: 'Anubhuti Agnihotri — Grand Piano Stage',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-3.mp4',
    poster: '/videos/gallery/gallery-video-3-poster.jpg',
    alt: 'Anubhuti Agnihotri — Grand Piano Performance',
  },
  {
    type: 'image',
    src: '/images/gallery/gallery-6.jpg',
    alt: 'Anubhuti Agnihotri — Grand Piano Reflection',
  },
  {
    type: 'video',
    src: '/videos/gallery/gallery-video-5.mp4',
    poster: '/videos/gallery/gallery-video-5-poster.jpg',
    alt: 'Anubhuti Agnihotri — Live Concert Moment',
  },
  {
    type: 'image',
    src: '/images/artist/anubhuti-piano-staircase.jpg',
    alt: 'Anubhuti Agnihotri — Artist Portrait',
  },
];

export function PhotoGallerySlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    duration: 38, // ~750-850ms smooth continuous deceleration
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const total = GALLERY_ITEMS.length;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  const handlePrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const handleNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const handleLightboxPrev = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
  }, [total]);

  const handleLightboxNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
  }, [total]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowLeft') handleLightboxPrev();
      else if (e.key === 'ArrowRight') handleLightboxNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleLightboxPrev, handleLightboxNext]);

  return (
    <section
      id="photo-gallery"
      className="section-pad scroll-mt-24 bg-[#FAF9F6] dark:bg-warm-black relative overflow-hidden"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Left Arrow */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous photograph"
          className="absolute left-3 sm:left-6 md:left-10 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 dark:bg-onyx/85 text-neutral-800 dark:text-ivory hover:text-gold transition-colors duration-200 flex items-center justify-center shadow-sm"
        >
          <ChevronLeft className="w-5 h-5 stroke-[1.5]" />
        </button>

        {/* Continuous Horizontal Embla Track */}
        <div className="overflow-hidden w-full" ref={emblaRef}>
          <div className="flex touch-pan-y">
            {GALLERY_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="flex-[0_0_82%] sm:flex-[0_0_62%] md:flex-[0_0_46%] lg:flex-[0_0_38%] min-w-0 px-2 sm:px-3"
              >
                <div
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative w-full aspect-[4/3] overflow-hidden bg-neutral-200 dark:bg-onyx cursor-pointer"
                >
                  <Image
                    src={item.type === 'video' ? item.poster || item.src : item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 82vw, 38vw"
                    className="object-cover"
                    priority={idx === 0}
                  />
                  {item.type === 'video' && (
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gold/90 group-hover:bg-gold text-onyx flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105">
                        <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Arrow */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next photograph"
          className="absolute right-3 sm:right-6 md:right-10 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 dark:bg-onyx/85 text-neutral-800 dark:text-ivory hover:text-gold transition-colors duration-200 flex items-center justify-center shadow-sm"
        >
          <ChevronRight className="w-5 h-5 stroke-[1.5]" />
        </button>

        {/* Visible Pagination Indicators */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {GALLERY_ITEMS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => emblaApi?.scrollTo(idx)}
              aria-label={`Go to photograph ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                selectedIndex === idx
                  ? 'w-6 bg-gold'
                  : 'w-1.5 bg-neutral-400/50 dark:bg-gold/30 hover:bg-gold/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Full-Size Image Viewer (Lightbox) */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightboxIndex(null)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (Math.abs(diff) > 40) {
                if (diff > 0) handleLightboxNext();
                else handleLightboxPrev();
              }
              touchStartX.current = null;
            }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image viewer"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 p-2.5 rounded-full bg-onyx/80 text-ivory hover:text-gold border border-gold/30 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Previous Arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLightboxPrev();
              }}
              aria-label="Previous photograph"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-onyx/80 text-ivory hover:text-gold border border-gold/30 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Full-Size Media (Image or Video) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[90vw] h-[82vh] flex items-center justify-center"
            >
              {GALLERY_ITEMS[lightboxIndex].type === 'video' ? (
                <video
                  key={GALLERY_ITEMS[lightboxIndex].src}
                  src={GALLERY_ITEMS[lightboxIndex].src}
                  poster={GALLERY_ITEMS[lightboxIndex].poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              ) : (
                <Image
                  src={GALLERY_ITEMS[lightboxIndex].src}
                  alt={GALLERY_ITEMS[lightboxIndex].alt}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              )}
            </div>

            {/* Next Arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLightboxNext();
              }}
              aria-label="Next photograph"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-onyx/80 text-ivory hover:text-gold border border-gold/30 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
