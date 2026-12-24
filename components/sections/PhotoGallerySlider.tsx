'use client';

import React, { useCallback, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react';
import { getPublicGalleryItems, GalleryMediaItem } from '@/lib/actions/gallery';

export interface GalleryItem {
  type: 'image' | 'video';
  src: string;
  alt: string;
  poster?: string;
}

// Lightweight inline blur-up SVG placeholder (prevents harsh blank flash while loading)
const GALLERY_BLUR_DATA_URL =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iMzAiIHZpZXdCb3g9IjAgMCA0MCAzMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iMzAiIGZpbGw9IiMxYTFhMWQiLz48L3N2Zz4=';

/**
 * Arranges media in the repeating pattern:
 * 2 IMAGES -> 1 VIDEO -> 2 IMAGES -> 1 VIDEO ...
 * Any remaining items at the end are appended naturally.
 */
function arrangeTwoImagesOneVideo(items: GalleryMediaItem[]): GalleryItem[] {
  const images = items
    .filter((i) => i.item_type === 'image')
    .map<GalleryItem>((i) => ({
      type: 'image',
      src: i.media_url,
      alt: i.alt_text || i.title || 'Anubhuti Agnihotri — Gallery',
    }));

  const videos = items
    .filter((i) => i.item_type === 'video')
    .map<GalleryItem>((i) => ({
      type: 'video',
      src: i.media_url,
      poster: i.thumbnail_url || undefined,
      alt: i.alt_text || i.title || 'Anubhuti Agnihotri — Gallery Video',
    }));

  const arranged: GalleryItem[] = [];
  let imgIdx = 0;
  let vidIdx = 0;

  while (imgIdx < images.length || vidIdx < videos.length) {
    if (imgIdx < images.length) arranged.push(images[imgIdx++]);
    if (imgIdx < images.length) arranged.push(images[imgIdx++]);
    if (vidIdx < videos.length) arranged.push(videos[vidIdx++]);
  }

  return arranged;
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

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const total = galleryItems.length;

  useEffect(() => {
    let active = true;
    getPublicGalleryItems()
      .then((dbItems) => {
        if (!active) return;
        setGalleryItems(arrangeTwoImagesOneVideo(dbItems));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[4/3] bg-neutral-200 dark:bg-onyx animate-pulse" />
            ))}
          </div>
        ) : galleryItems.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-cormorant text-2xl text-neutral-700 dark:text-ivory/80">
              No gallery media published yet.
            </p>
          </div>
        ) : (
          <>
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
            {galleryItems.map((item, idx) => (
              <div
                key={`${item.src}-${idx}`}
                className="flex-[0_0_82%] sm:flex-[0_0_62%] md:flex-[0_0_46%] lg:flex-[0_0_38%] min-w-0 px-2 sm:px-3"
              >
                <div
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative w-full aspect-[4/3] overflow-hidden bg-neutral-200 dark:bg-onyx cursor-pointer"
                >
                  {item.type === 'video' ? (
                    <>
                      {/* Softly blurred ambient background to fill side spaces naturally */}
                      {item.poster ? (
                        <Image
                          src={item.poster}
                          alt=""
                          fill
                          quality={35}
                          sizes="(max-width: 768px) 25vw, 15vw"
                          loading="lazy"
                          decoding="async"
                          className="object-cover scale-110 blur-xl opacity-55 pointer-events-none"
                          aria-hidden="true"
                        />
                      ) : (
                        <video
                          key={`${item.src}-bg`}
                          src={`${item.src}#t=0.5`}
                          preload="metadata"
                          muted
                          playsInline
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-55 pointer-events-none"
                        />
                      )}
                      {/* Sharp foreground video/poster preserving original aspect ratio */}
                      {item.poster ? (
                        <Image
                          src={item.poster}
                          alt={item.alt}
                          fill
                          quality={75}
                          sizes="(max-width: 640px) 82vw, (max-width: 768px) 62vw, (max-width: 1024px) 46vw, 38vw"
                          placeholder="blur"
                          blurDataURL={GALLERY_BLUR_DATA_URL}
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          decoding="async"
                          priority={idx === 0}
                          className="relative z-10 object-contain"
                        />
                      ) : (
                        <video
                          key={`${item.src}-fg`}
                          src={`${item.src}#t=0.5`}
                          preload="metadata"
                          muted
                          playsInline
                          className="relative z-10 w-full h-full object-contain"
                        />
                      )}
                    </>
                  ) : (
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      quality={75}
                      sizes="(max-width: 640px) 82vw, (max-width: 768px) 62vw, (max-width: 1024px) 46vw, 38vw"
                      placeholder="blur"
                      blurDataURL={GALLERY_BLUR_DATA_URL}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      priority={idx === 0}
                      className="object-cover object-[50%_20%]"
                    />
                  )}
                  {item.type === 'video' && (
                    <div className="absolute inset-0 z-20 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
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
          {galleryItems.map((_, idx) => (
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
          </>
        )}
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
              {galleryItems[lightboxIndex].type === 'video' ? (
                <video
                  key={galleryItems[lightboxIndex].src}
                  src={galleryItems[lightboxIndex].src}
                  poster={galleryItems[lightboxIndex].poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              ) : (
                <Image
                  src={galleryItems[lightboxIndex].src}
                  alt={galleryItems[lightboxIndex].alt}
                  fill
                  quality={92}
                  sizes="90vw"
                  placeholder="blur"
                  blurDataURL={GALLERY_BLUR_DATA_URL}
                  decoding="async"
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
