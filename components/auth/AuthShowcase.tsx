'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function AuthShowcase() {
  return (
    <div className="hidden lg:flex lg:w-[55%] relative flex-col justify-between p-14 xl:p-16 overflow-hidden border-r border-gold/15 bg-warm-black">
      {/* Background Ambient Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(212,175,55,0.06)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(212,175,55,0.03)_0%,transparent_60%)] pointer-events-none" />

      {/* Floating Premium Ambient Lighting */}
      <motion.div
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -30, 30, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 18,
          ease: 'easeInOut',
        }}
        className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-gold/10 blur-[130px] pointer-events-none"
      />

      <motion.div
        animate={{
          x: [0, -40, 30, 0],
          y: [0, 30, -40, 0],
          scale: [1, 0.95, 1.08, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 22,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-40 -right-20 w-[550px] h-[550px] rounded-full bg-gold/5 blur-[140px] pointer-events-none"
      />

      {/* Brand Header */}
      <div className="z-10">
        <Link href="/" className="inline-block group focus:outline-none" aria-label="Anubhuti Agnihotri Home">
          <span className="font-cormorant text-2xl tracking-[0.2em] uppercase text-ivory font-light group-hover:text-gold transition-colors duration-300">
            Anubhuti <span className="font-normal italic text-gold">Agnihotri</span>
          </span>
          <p className="font-jost text-[10px] tracking-[0.3em] uppercase text-muted mt-1 font-light">
            Classical Pianist &bull; Performing Artist
          </p>
        </Link>
      </div>

      {/* Core Classical Music Headline & Visual Composition */}
      <div className="my-auto z-10 space-y-12">
        
        {/* Headline & Body */}
        <div className="space-y-6 max-w-xl">
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="h-[1px] w-24 bg-gradient-to-r from-gold to-transparent origin-left"
          />
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="font-cormorant text-6xl xl:text-7xl font-light text-ivory leading-[1.1] tracking-tight"
          >
            Where Music <br />
            <span className="font-normal italic text-gold">
              Meets Emotion.
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm xl:text-base text-muted font-jost font-light leading-relaxed max-w-lg"
          >
            Anubhuti Agnihotri brings classical artistry and expressive performances to distinguished stages, creating moments that resonate beyond the music.
          </motion.p>
        </div>

        {/* Minimalist Piano & Musical Rhythm Composition (Replaces architectural blueprints) */}
        <div className="relative w-full h-[280px] xl:h-[320px] flex items-center justify-center overflow-hidden">
          
          {/* Subtle Stave Lines (Staff) in warm gold opacity */}
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex flex-col justify-between h-20 opacity-20 pointer-events-none">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-full h-px bg-gold/40" />
            ))}
          </div>

          {/* Flowing Musical Harmonic Wave Lines */}
          <svg className="w-full h-full text-gold pointer-events-none" viewBox="0 0 600 240" fill="none">
            {/* Primary Soundwave / Harmonic resonance curve */}
            <motion.path
              d="M 20 120 C 120 40, 200 200, 300 120 C 400 40, 480 200, 580 120"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeOpacity="0.45"
              animate={{
                d: [
                  "M 20 120 C 120 40, 200 200, 300 120 C 400 40, 480 200, 580 120",
                  "M 20 120 C 120 180, 200 60, 300 120 C 400 180, 480 60, 580 120",
                  "M 20 120 C 120 40, 200 200, 300 120 C 400 40, 480 200, 580 120",
                ],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Secondary gentle overtone curve */}
            <motion.path
              d="M 20 120 C 150 170, 240 70, 330 130 C 420 180, 500 80, 580 120"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeOpacity="0.25"
              strokeDasharray="4 4"
              animate={{
                d: [
                  "M 20 120 C 150 170, 240 70, 330 130 C 420 180, 500 80, 580 120",
                  "M 20 120 C 150 70, 240 170, 330 110 C 420 60, 500 160, 580 120",
                  "M 20 120 C 150 170, 240 70, 330 130 C 420 180, 500 80, 580 120",
                ],
              }}
              transition={{
                duration: 16,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </svg>

          {/* Minimalist Piano Keys Graphic Composition (Artistic, restrained) */}
          <div className="absolute bottom-6 flex items-end justify-center gap-1.5 opacity-65">
            {[32, 48, 64, 40, 56, 72, 48, 36, 60, 80, 68, 52, 40, 58, 44, 30].map((height, i) => (
              <motion.div
                key={i}
                className="w-1.5 rounded-full bg-gradient-to-t from-gold/30 via-gold/70 to-ivory"
                style={{ height }}
                animate={{
                  scaleY: [1, 1.25, 0.85, 1],
                  opacity: [0.35, 0.8, 0.45, 0.35],
                }}
                transition={{
                  duration: 2.4 + (i % 5) * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.12,
                }}
              />
            ))}
          </div>

          {/* Floating Golden Musical Dust / Resonant particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-gold"
              style={{
                left: `${15 + i * 14}%`,
                top: `${25 + (i % 3) * 20}%`,
                opacity: 0.3,
                filter: 'blur(0.5px)',
              }}
              animate={{
                y: [0, -28, 0],
                x: [0, i % 2 === 0 ? 10 : -10, 0],
                opacity: [0.15, 0.6, 0.15],
              }}
              transition={{
                duration: 6 + i * 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.4,
              }}
            />
          ))}

        </div>
      </div>

      {/* Footer copyright */}
      <div className="z-10 text-[11px] text-muted/50 tracking-wider font-light">
        <span>&copy; {new Date().getFullYear()} Anubhuti Agnihotri. All rights reserved.</span>
      </div>
    </div>
  );
}
