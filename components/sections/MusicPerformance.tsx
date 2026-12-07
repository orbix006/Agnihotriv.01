'use client';
import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Sparkles, X, Disc3 } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PERFORMANCE_TRACKS, PerformanceTrack } from '@/lib/constants/music';

export function MusicPerformance() {
  const [activeModalTrack, setActiveModalTrack] = useState<PerformanceTrack | null>(null);

  const handlePlayToggle = (track: PerformanceTrack) => {
    setActiveModalTrack(track);
  };

  return (
    <section id="music" className="section-pad bg-onyx relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute left-1/3 top-1/4 w-[600px] h-[600px] rounded-full bg-gold/[0.018] blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <SectionHeading
            eyebrow="Discography & Recordings"
            heading="Experience the Music"
            center
          />
          <p className="font-jost text-muted text-base md:text-lg leading-relaxed font-light mt-4">
            Listen to live recordings and classical interpretations by Anubhuti Agnihotri. Each piece reflects emotional nuance, dynamic control, and classical mastery.
          </p>
        </div>

        {/* Featured Music Showcase Card */}
        <div className="mb-14">
          <div className="relative p-8 md:p-12 bg-warm-black border border-gold/30 shadow-2xl flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
            
            {/* Vinyl / Cover Art Visual */}
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex-shrink-0 group">
              <div className="relative w-full h-full overflow-hidden border border-gold/40 shadow-xl">
                <Image
                  src={PERFORMANCE_TRACKS[0].coverImage}
                  alt={PERFORMANCE_TRACKS[0].title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-onyx/40 flex items-center justify-center">
                  <button
                    onClick={() => handlePlayToggle(PERFORMANCE_TRACKS[0])}
                    className="w-16 h-16 rounded-full bg-gold text-onyx flex items-center justify-center pl-1 hover:bg-gold-light hover:scale-110 transition-all duration-300 shadow-2xl"
                    aria-label={`Play ${PERFORMANCE_TRACKS[0].title}`}
                  >
                    <Play className="w-7 h-7 fill-onyx" />
                  </button>
                </div>
              </div>
              {/* Spinning Disc Accent */}
              <div className="absolute -top-3 -right-3 w-12 h-12 rounded-full border border-gold/40 bg-onyx/80 backdrop-blur-md flex items-center justify-center text-gold animate-spin duration-[12000ms]">
                <Disc3 className="w-7 h-7" />
              </div>
            </div>

            {/* Featured Track Info */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left flex-grow">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold/10 border border-gold/30 text-gold font-jost text-[10px] tracking-[0.25em] uppercase mb-4">
                <Sparkles className="w-3 h-3" />
                <span>Featured Masterwork</span>
              </div>
              <h3 className="font-cormorant text-3xl sm:text-4xl lg:text-5xl text-ivory font-light mb-2">
                {PERFORMANCE_TRACKS[0].title}
              </h3>
              <p className="font-jost text-sm uppercase tracking-[0.2em] text-gold/80 mb-4">
                {PERFORMANCE_TRACKS[0].composer} • {PERFORMANCE_TRACKS[0].genre}
              </p>
              <p className="font-jost text-sm sm:text-base text-muted leading-relaxed font-light max-w-2xl mb-8">
                {PERFORMANCE_TRACKS[0].description}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => handlePlayToggle(PERFORMANCE_TRACKS[0])}
                  className="inline-flex items-center gap-3 px-8 py-3.5 bg-gold text-onyx font-jost text-[11px] tracking-[0.25em] uppercase font-medium hover:bg-gold-light transition-all duration-300"
                >
                  <Play className="w-4 h-4 fill-onyx" />
                  <span>Watch & Listen Live</span>
                </button>
                <span className="font-jost text-xs text-muted/70 tracking-wider">
                  Duration: {PERFORMANCE_TRACKS[0].duration}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Repertoire Tracklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PERFORMANCE_TRACKS.slice(1).map((track, i) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group p-6 bg-warm-black border border-gold/15 hover:border-gold/50 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] w-full mb-5 overflow-hidden border border-gold/10">
                  <Image
                    src={track.coverImage}
                    alt={track.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-80 group-hover:brightness-100"
                  />
                  <div className="absolute inset-0 bg-onyx/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => handlePlayToggle(track)}
                      className="w-12 h-12 rounded-full bg-gold text-onyx flex items-center justify-center pl-0.5 hover:scale-110 transition-transform shadow-lg"
                      aria-label={`Play ${track.title}`}
                    >
                      <Play className="w-5 h-5 fill-onyx" />
                    </button>
                  </div>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-onyx/85 text-[10px] text-ivory/80 font-jost tracking-wider">
                    {track.duration}
                  </span>
                </div>

                <span className="font-jost text-[10px] tracking-[0.2em] uppercase text-gold block mb-1">
                  {track.composer}
                </span>
                <h4 className="font-cormorant text-2xl text-ivory font-light group-hover:text-gold-light transition-colors mb-2">
                  {track.title}
                </h4>
                <p className="font-jost text-xs text-muted leading-relaxed font-light mb-4">
                  {track.description}
                </p>
              </div>

              <div className="pt-4 border-t border-gold/10 flex items-center justify-between">
                <span className="font-jost text-[10px] uppercase tracking-widest text-muted/70">
                  {track.genre}
                </span>
                <button
                  onClick={() => handlePlayToggle(track)}
                  className="font-jost text-[10px] uppercase tracking-[0.2em] text-gold hover:text-gold-light inline-flex items-center gap-1.5"
                >
                  <Play className="w-3 h-3 fill-gold" />
                  <span>Play</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>

      {/* Embedded Video Performance Modal */}
      <AnimatePresence>
        {activeModalTrack && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-onyx/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl bg-warm-black border border-gold/40 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gold/20 bg-onyx">
                <div>
                  <span className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold block">
                    {activeModalTrack.composer}
                  </span>
                  <h3 className="font-cormorant text-2xl sm:text-3xl text-ivory font-light">
                    {activeModalTrack.title}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveModalTrack(null)}
                  className="p-2 rounded-full text-muted hover:text-gold hover:bg-gold/10 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Video Embed */}
              <div className="relative aspect-video w-full bg-black">
                {activeModalTrack.videoUrl ? (
                  <iframe
                    src={`${activeModalTrack.videoUrl}?autoplay=1`}
                    title={activeModalTrack.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted font-jost text-sm">
                    Live video recording loading...
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-6 bg-onyx/60 flex items-center justify-between text-xs font-jost text-muted">
                <span className="italic">{activeModalTrack.description}</span>
                <span className="text-gold uppercase tracking-wider">{activeModalTrack.duration}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
