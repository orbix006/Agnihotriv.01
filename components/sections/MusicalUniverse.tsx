'use client';

import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Music, Headphones, Film } from 'lucide-react';

type GenreKey = 'classical' | 'contemporary' | 'retro';

const GENRES: {
  key: GenreKey;
  title: string;
  subtitle: string;
  dotClass: string;
  glowBg: string;
}[] = [
  {
    key: 'classical',
    title: 'Classical Piano',
    subtitle: 'Timeless Compositions',
    dotClass: 'bg-gold shadow-[0_0_12px_rgba(212,175,55,0.8)]',
    glowBg: 'bg-gold/[0.08]',
  },
  {
    key: 'contemporary',
    title: 'Contemporary & Pop',
    subtitle: 'Modern Melodies',
    dotClass: 'bg-[#A78BFA] shadow-[0_0_12px_rgba(167,139,250,0.75)]',
    glowBg: 'bg-[#A78BFA]/[0.08]',
  },
  {
    key: 'retro',
    title: 'Retro Bollywood',
    subtitle: 'Nostalgic Classics',
    dotClass: 'bg-[#D97706] shadow-[0_0_12px_rgba(217,119,6,0.75)]',
    glowBg: 'bg-[#D97706]/[0.08]',
  },
];

const FLOATING_NOTES = [
  { symbol: '♪', left: '8%', top: '18%', duration: 7, delay: 0, color: 'text-gold/30' },
  { symbol: '♫', left: '88%', top: '22%', duration: 9, delay: 1.2, color: 'text-[#C4B5FD]/30' },
  { symbol: '𝄞', left: '14%', top: '72%', duration: 11, delay: 0.6, color: 'text-gold/20' },
  { symbol: '♪', left: '82%', top: '68%', duration: 8, delay: 2, color: 'text-[#FBBF24]/25' },
  { symbol: '♫', left: '48%', top: '12%', duration: 10, delay: 1.5, color: 'text-ivory/15' },
];

export function MusicalUniverse() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();
  const [activeGenre, setActiveGenre] = useState<GenreKey | null>(null);

  const activeGlowClass =
    GENRES.find((g) => g.key === activeGenre)?.glowBg || 'bg-gold/[0.045]';

  return (
    <section
      ref={ref}
      id="musical-universe"
      className="section-pad bg-onyx relative overflow-hidden border-t border-gold/10"
    >
      {/* Layered Atmospheric Orbs */}
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full blur-[150px] pointer-events-none transition-colors duration-700 ${activeGlowClass}`}
      />
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? undefined
            : { y: [-14, 14, -14], opacity: [0.35, 0.6, 0.35] }
        }
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-24 top-1/4 w-72 h-72 rounded-full bg-gold/[0.03] blur-[100px] pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? undefined
            : { y: [14, -14, 14], opacity: [0.3, 0.55, 0.3] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-24 bottom-1/4 w-80 h-80 rounded-full bg-[#A78BFA]/[0.035] blur-[110px] pointer-events-none"
      />

      {/* Flowing Background Musical Waves */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-56 pointer-events-none opacity-45"
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 140 C 260 60, 520 210, 820 120 C 1080 40, 1280 180, 1440 100"
          stroke="rgba(167, 139, 250, 0.35)"
          strokeWidth="1.5"
        />
        <path
          d="M0 165 C 280 90, 540 220, 840 140 C 1100 65, 1300 195, 1440 125"
          stroke="rgba(212, 175, 55, 0.42)"
          strokeWidth="1.5"
        />
        <path
          d="M0 190 C 320 120, 620 230, 920 155 C 1180 95, 1320 205, 1440 145"
          stroke="rgba(217, 119, 6, 0.24)"
          strokeWidth="1.1"
        />
      </svg>

      {/* Floating Musical Symbols */}
      {FLOATING_NOTES.map((note, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          style={{ left: note.left, top: note.top }}
          animate={
            shouldReduceMotion
              ? undefined
              : { y: [-10, 10, -10], opacity: [0.35, 0.85, 0.35] }
          }
          transition={{
            duration: note.duration,
            delay: note.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`hidden sm:block absolute text-xl pointer-events-none select-none ${note.color}`}
        >
          {note.symbol}
        </motion.span>
      ))}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <div className="flex items-center justify-center gap-4 mb-3">
            <span className="w-12 sm:w-20 h-px bg-gold/30" />
            <span className="font-jost text-[11px] tracking-[0.35em] uppercase text-gold">
              Musical Genres
            </span>
            <span className="w-12 sm:w-20 h-px bg-gold/30" />
          </div>
          <h2 className="font-cormorant text-4xl sm:text-5xl md:text-6xl font-light text-ivory">
            My Musical <span className="italic text-gold-light">Universe</span>
          </h2>
          <p className="font-jost text-sm sm:text-base text-muted italic font-light mt-3">
            From timeless classics to modern beats — a blend of eras and emotions.
          </p>
        </motion.div>

        {/* 3-Column Triad Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT: Poetic Tagline */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-3 text-center lg:text-left"
          >
            <p className="font-jost text-[11px] tracking-[0.28em] uppercase text-ivory/80 leading-relaxed">
              A Triad of Sounds, <br />
              A Lifetime of Music.
            </p>
            <div className="w-14 h-px bg-gold/40 mt-4 mx-auto lg:mx-0" />
          </motion.div>

          {/* CENTER: Glowing Triad */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="lg:col-span-6 flex items-center justify-center"
          >
            <div className="relative w-full max-w-[460px] aspect-[1.08/1] flex items-center justify-center">
              {/* Triangle SVG Frame with Harmonic Arcs */}
              <svg
                viewBox="0 0 400 360"
                className="w-full h-full drop-shadow-[0_0_32px_rgba(212,175,55,0.22)]"
                fill="none"
              >
                <defs>
                  <linearGradient id="triBorder" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <radialGradient id="topGlow" cx="50%" cy="22%" r="45%">
                    <stop offset="0%" stopColor="rgba(212,175,55,0.24)" />
                    <stop offset="100%" stopColor="rgba(22,22,22,0)" />
                  </radialGradient>
                  <radialGradient id="leftGlow" cx="24%" cy="80%" r="42%">
                    <stop offset="0%" stopColor="rgba(167,139,250,0.22)" />
                    <stop offset="100%" stopColor="rgba(22,22,22,0)" />
                  </radialGradient>
                  <radialGradient id="rightGlow" cx="76%" cy="80%" r="42%">
                    <stop offset="0%" stopColor="rgba(217,119,6,0.22)" />
                    <stop offset="100%" stopColor="rgba(22,22,22,0)" />
                  </radialGradient>
                </defs>
                <polygon
                  points="200,18 24,332 376,332"
                  stroke="url(#triBorder)"
                  strokeWidth="2"
                  fill="rgba(18, 18, 18, 0.84)"
                />
                <polygon points="200,18 24,332 376,332" fill="url(#topGlow)" />
                <polygon points="200,18 24,332 376,332" fill="url(#leftGlow)" />
                <polygon points="200,18 24,332 376,332" fill="url(#rightGlow)" />

                {/* Delicate Internal Harmonic Curves */}
                <path d="M200 198 Q 130 165 112 175" stroke="rgba(212,175,55,0.32)" strokeWidth="1" />
                <path d="M200 198 Q 270 165 288 175" stroke="rgba(212,175,55,0.32)" strokeWidth="1" />
                <path d="M200 198 L 200 332" stroke="rgba(212,175,55,0.24)" strokeWidth="1" />

                {/* Glowing Vertices */}
                <circle cx="200" cy="18" r="5" fill="#FDE68A" />
                <circle cx="24" cy="332" r="5" fill="#C4B5FD" />
                <circle cx="376" cy="332" r="5" fill="#FBBF24" />
              </svg>

              {/* Top Node: Classical Piano */}
              <div
                onMouseEnter={() => setActiveGenre('classical')}
                onMouseLeave={() => setActiveGenre(null)}
                className={`absolute top-[16%] left-1/2 -translate-x-1/2 text-center w-40 cursor-default transition-transform duration-300 ${
                  activeGenre === 'classical' ? 'scale-105' : ''
                }`}
              >
                <Music className="w-5 h-5 text-gold mx-auto mb-1.5" />
                <h3 className="font-cormorant text-xl sm:text-2xl text-ivory leading-tight">
                  Classical <br /> Piano
                </h3>
                <p className="font-jost text-[9px] tracking-[0.22em] uppercase text-gold/80 mt-1">
                  Timeless Compositions
                </p>
              </div>

              {/* Center Treble Clef Medallion */}
              <div className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-onyx border border-gold/50 flex items-center justify-center shadow-[0_0_24px_rgba(212,175,55,0.32)]">
                <span className="font-cormorant text-2xl sm:text-3xl text-gold-light">𝄞</span>
              </div>

              {/* Bottom-Left Node: Contemporary & Pop */}
              <div
                onMouseEnter={() => setActiveGenre('contemporary')}
                onMouseLeave={() => setActiveGenre(null)}
                className={`absolute bottom-[11%] left-[12%] sm:left-[14%] text-center w-36 cursor-default transition-transform duration-300 ${
                  activeGenre === 'contemporary' ? 'scale-105' : ''
                }`}
              >
                <Headphones className="w-4 h-4 text-[#C4B5FD] mx-auto mb-1" />
                <h3 className="font-cormorant text-lg sm:text-xl text-ivory leading-tight">
                  Contemporary <br /> &amp; Pop
                </h3>
                <p className="font-jost text-[9px] tracking-[0.18em] uppercase text-[#C4B5FD]/80 mt-1">
                  Modern Melodies
                </p>
              </div>

              {/* Bottom-Right Node: Retro Bollywood */}
              <div
                onMouseEnter={() => setActiveGenre('retro')}
                onMouseLeave={() => setActiveGenre(null)}
                className={`absolute bottom-[11%] right-[12%] sm:right-[14%] text-center w-36 cursor-default transition-transform duration-300 ${
                  activeGenre === 'retro' ? 'scale-105' : ''
                }`}
              >
                <Film className="w-4 h-4 text-[#FBBF24] mx-auto mb-1" />
                <h3 className="font-cormorant text-lg sm:text-xl text-ivory leading-tight">
                  Retro <br /> Bollywood
                </h3>
                <p className="font-jost text-[9px] tracking-[0.18em] uppercase text-[#FBBF24]/80 mt-1">
                  Nostalgic Classics
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: Interactive Genre Cards */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-3 space-y-3.5 max-w-xs mx-auto lg:mx-0 w-full"
          >
            {GENRES.map((g) => {
              const isActive = activeGenre === g.key;
              return (
                <div
                  key={g.key}
                  onMouseEnter={() => setActiveGenre(g.key)}
                  onMouseLeave={() => setActiveGenre(null)}
                  className={`p-3.5 rounded-lg border transition-all duration-300 flex items-start gap-3 ${
                    isActive
                      ? 'bg-warm-black/90 border-gold/45 shadow-lg -translate-y-0.5'
                      : 'bg-warm-black/40 border-gold/15 hover:border-gold/30'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${g.dotClass}`} />
                  <div>
                    <h4 className="font-cormorant text-lg text-ivory leading-tight">{g.title}</h4>
                    <p className="font-jost text-xs italic text-muted">{g.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Bottom Footer Label */}
        <div className="flex items-center justify-center gap-4 mt-12">
          <span className="w-12 sm:w-20 h-px bg-gold/30" />
          <span className="font-jost text-[10px] tracking-[0.35em] uppercase text-gold/80">
            Music Beyond Boundaries
          </span>
          <span className="w-12 sm:w-20 h-px bg-gold/30" />
        </div>
      </div>
    </section>
  );
}

