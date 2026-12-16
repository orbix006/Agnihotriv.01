'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

export interface PublicPerformance {
  id: string;
  heading: string;
  subheading: string;
  description: string;
  mediaUrl: string;
  mediaType: 'video' | 'image';
}

function PerformanceCard({
  item,
  index,
  isPortrait = false,
  onPlay,
}: {
  item: PublicPerformance;
  index: number;
  isPortrait?: boolean;
  onPlay: () => void;
}) {
  const numLabel = `0${index + 1}`;
  const isVideo = item.mediaType === 'video' && Boolean(item.mediaUrl);

  return (
    <div
      onClick={() => isVideo && onPlay()}
      className={`bg-warm-black border border-gold/20 hover:border-gold/50 transition-all duration-500 overflow-hidden flex flex-col justify-between group shadow-2xl ${
        isVideo ? 'cursor-pointer' : ''
      } ${isPortrait ? 'h-full' : ''}`}
    >
      {/* Large Media Area */}
      <div
        className={`relative w-full bg-onyx overflow-hidden ${
          isPortrait ? 'aspect-[9/13] lg:min-h-[580px]' : 'aspect-video'
        }`}
      >
        {isVideo ? (
          <video
            src={item.mediaUrl}
            poster={
              index === 0
                ? '/videos/thumb-1.jpg'
                : index === 1
                ? '/videos/thumb-2.jpg'
                : index === 2
                ? '/videos/thumb-3.jpg'
                : undefined
            }
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
          />
        ) : item.mediaUrl ? (
          <Image
            src={item.mediaUrl}
            alt={item.heading}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gold/30">
            <Sparkles className="w-10 h-10" />
          </div>
        )}

        {/* Subtle dark gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-warm-black via-black/20 to-black/30 pointer-events-none" />

        {/* Top-left badge */}
        <div className="absolute top-4 left-4 px-3 py-1 bg-onyx/85 backdrop-blur-md border border-gold/30 text-[10px] font-jost tracking-[0.25em] uppercase text-gold">
          {isVideo ? `VIDEO ${numLabel}` : `FEATURE ${numLabel}`}
        </div>

        {/* Bottom-right aspect ratio badge */}
        {isVideo && (
          <div className="absolute bottom-4 right-4 px-2.5 py-1 bg-onyx/85 backdrop-blur-md border border-gold/25 text-[9px] font-jost tracking-[0.2em] uppercase text-ivory/80">
            {isPortrait ? 'VERTICAL 9:16' : 'WIDE 16:9'}
          </div>
        )}

        {/* Prominent Central Play Button */}
        {isVideo && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gold/90 text-onyx flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-gold transition-all duration-300">
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-1" />
            </div>
          </div>
        )}
      </div>

      {/* Rich Editorial Text Footer */}
      <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4">
        <div>
          {item.subheading && (
            <p className="font-jost text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-gold mb-2">
              {item.subheading}
            </p>
          )}
          <h3 className="font-cormorant text-2xl sm:text-3xl text-ivory font-light group-hover:text-gold-light transition-colors leading-snug">
            {item.heading}
          </h3>
          <p className="font-jost text-xs sm:text-sm text-muted font-light leading-relaxed mt-3">
            {item.description}
          </p>
        </div>

        {isVideo && (
          <div className="pt-4 border-t border-gold/10 flex items-center justify-between">
            <span className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold/80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Classical Performance
            </span>
            <span className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold group-hover:translate-x-1 transition-transform">
              PLAY VIDEO &rarr;
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function PerformancePortfolio() {
  const [performances, setPerformances] = useState<PublicPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<PublicPerformance | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const res = await fetch('/api/cms?section=performances', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && isMounted) {
            setPerformances(json.data);
          }
        }
      } catch {
        // ignore
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="portfolio" className="section-pad bg-onyx relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-gold/[0.015] blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <SectionHeading
            eyebrow="Portfolio & Performances"
            heading="Selected Recitals"
            center
          />
          <p className="font-jost text-muted text-sm sm:text-base font-light mt-3">
            A curated collection of classical recitals and distinguished live performances.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-warm-black border border-gold/15 h-[420px] animate-pulse" />
            <div className="lg:col-span-5 bg-warm-black border border-gold/15 h-[420px] animate-pulse" />
          </div>
        ) : performances.length === 0 ? (
          <div className="bg-warm-black border border-gold/15 p-12 text-center max-w-2xl mx-auto">
            <p className="font-cormorant text-2xl text-ivory mb-2">
              Performances Coming Soon
            </p>
            <p className="font-jost text-xs sm:text-sm text-muted font-light">
              No performances have been published yet. Please check back soon for upcoming recitals and recordings.
            </p>
          </div>
        ) : performances.length === 1 ? (
          <div className="max-w-4xl mx-auto">
            <PerformanceCard
              item={performances[0]}
              index={0}
              onPlay={() => setActiveVideo(performances[0])}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: 1st and 3rd performances */}
            <div className="lg:col-span-7 flex flex-col gap-8 lg:gap-10">
              <PerformanceCard
                item={performances[0]}
                index={0}
                onPlay={() => setActiveVideo(performances[0])}
              />
              {performances[2] && (
                <PerformanceCard
                  item={performances[2]}
                  index={2}
                  onPlay={() => setActiveVideo(performances[2])}
                />
              )}
            </div>

            {/* Right Column: 2nd performance (Portrait / Tall) */}
            <div className="lg:col-span-5 flex flex-col">
              <PerformanceCard
                item={performances[1]}
                index={1}
                isPortrait
                onPlay={() => setActiveVideo(performances[1])}
              />
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx/95 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-4xl bg-warm-black border border-gold/30 shadow-2xl overflow-hidden"
            >
              <button
                onClick={() => setActiveVideo(null)}
                className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-onyx/80 text-ivory hover:text-gold border border-gold/30 transition-colors"
                aria-label="Close video player"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="aspect-video w-full bg-black">
                <video
                  src={activeVideo.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full"
                />
              </div>
              <div className="p-5 border-t border-gold/15">
                <h4 className="font-cormorant text-2xl text-ivory">{activeVideo.heading}</h4>
                {activeVideo.subheading && (
                  <p className="font-jost text-xs text-gold mt-0.5">{activeVideo.subheading}</p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
