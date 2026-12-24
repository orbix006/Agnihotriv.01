'use client';

import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

type GenreKey = 'classical' | 'contemporary' | 'retro';

interface GenreItem {
  key: GenreKey;
  title: string;
  subtitle: string;
  dotColor: string;
  dotGlow: string;
  accentText: string;
}

const GENRES: GenreItem[] = [
  {
    key: 'classical',
    title: 'Classical Piano',
    subtitle: 'Timeless Compositions',
    dotColor: '#F1D48A',
    dotGlow: '0 0 12px rgba(241, 212, 138, 0.9), 0 0 24px rgba(212, 175, 55, 0.45)',
    accentText: '#F4DF9E',
  },
  {
    key: 'contemporary',
    title: 'Contemporary & Pop',
    subtitle: 'Modern Melodies',
    dotColor: '#B794FF',
    dotGlow: '0 0 12px rgba(183, 148, 255, 0.9), 0 0 24px rgba(139, 92, 246, 0.5)',
    accentText: '#C9B2FF',
  },
  {
    key: 'retro',
    title: 'Retro Bollywood',
    subtitle: 'Nostalgic Classics',
    dotColor: '#EDA14B',
    dotGlow: '0 0 12px rgba(237, 161, 75, 0.9), 0 0 24px rgba(217, 119, 6, 0.45)',
    accentText: '#F4B970',
  },
];

// Scattered glowing musical notes (eighth, sixteenth) and tiny 4-point sparkles
const FLOATING_ELEMENTS: {
  kind: 'eighth' | 'sixteenth' | 'sparkle';
  left: string;
  top: string;
  size: number;
  color: string;
  opacity: number;
  duration: number;
  delay: number;
  rotate?: number;
}[] = [
  { kind: 'eighth', left: '6%', top: '16%', size: 22, color: '#F1D48A', opacity: 0.34, duration: 8.5, delay: 0, rotate: -10 },
  { kind: 'sparkle', left: '13%', top: '28%', size: 12, color: '#FDEFC4', opacity: 0.55, duration: 4.8, delay: 0.6 },
  { kind: 'sixteenth', left: '89%', top: '19%', size: 24, color: '#B794FF', opacity: 0.3, duration: 10, delay: 1.1, rotate: 8 },
  { kind: 'sparkle', left: '82%', top: '12%', size: 10, color: '#DFD2FF', opacity: 0.45, duration: 5.2, delay: 1.7 },
  { kind: 'sparkle', left: '24%', top: '11%', size: 8, color: '#F1D48A', opacity: 0.4, duration: 6, delay: 0.4 },
  { kind: 'eighth', left: '18%', top: '69%', size: 20, color: '#B794FF', opacity: 0.28, duration: 9.2, delay: 0.8, rotate: 12 },
  { kind: 'sparkle', left: '8%', top: '76%', size: 11, color: '#D8BFFF', opacity: 0.5, duration: 5.5, delay: 2.1 },
  { kind: 'sixteenth', left: '85%', top: '72%', size: 22, color: '#EDA14B', opacity: 0.28, duration: 9.6, delay: 1.5, rotate: -8 },
  { kind: 'sparkle', left: '93%', top: '58%', size: 13, color: '#FDE3B2', opacity: 0.48, duration: 6.2, delay: 0.9 },
  { kind: 'eighth', left: '72%', top: '83%', size: 16, color: '#F1D48A', opacity: 0.24, duration: 11, delay: 1.8, rotate: -6 },
  { kind: 'sparkle', left: '34%', top: '84%', size: 9, color: '#D8BFFF', opacity: 0.38, duration: 4.5, delay: 1.3 },
  { kind: 'sparkle', left: '64%', top: '15%', size: 8, color: '#FDEFC4', opacity: 0.42, duration: 5.8, delay: 2.4 },
  { kind: 'sparkle', left: '3%', top: '46%', size: 9, color: '#F1D48A', opacity: 0.32, duration: 6.4, delay: 0.3 },
  { kind: 'sparkle', left: '96%', top: '34%', size: 8, color: '#C9B2FF', opacity: 0.38, duration: 5.1, delay: 1.9 },
];

function FloatingNoteGlyph({
  kind,
  size,
  color,
}: {
  kind: 'eighth' | 'sixteenth' | 'sparkle';
  size: number;
  color: string;
}) {
  if (kind === 'eighth') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      >
        <path
          d="M12 4v11.6c-.7-.5-1.7-.8-2.7-.8-2.1 0-3.8 1.3-3.8 3s1.7 3 3.8 3c2 0 3.7-1.3 3.7-3V8.2c2.2.4 4.1 1.9 4.5 4.2.9-1.9.4-4.7-1.6-6.2C14.7 5.3 13.3 4.8 12 4z"
          fill={color}
        />
      </svg>
    );
  }
  if (kind === 'sixteenth') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      >
        <path
          d="M9 17.5c0 1.4-1.3 2.5-3 2.5s-3-1.1-3-2.5S4.3 15 6 15c.7 0 1.4.2 1.9.5V5.2l11-2.2v12.5c0 1.4-1.3 2.5-3 2.5s-3-1.1-3-2.5 1.3-2.5 3-2.5c.7 0 1.4.2 1.9.5V7.9L9 9.7v7.8z M9 6.3L18.9 4.3v1.6L9 7.9V6.3z"
          fill={color}
          fillRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ filter: `drop-shadow(0 0 5px ${color})` }}
    >
      <path
        d="M12 1.5C12.3 7.6 16.4 11.7 22.5 12C16.4 12.3 12.3 16.4 12 22.5C11.7 16.4 7.6 12.3 1.5 12C7.6 11.7 11.7 7.6 12 1.5Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Triangle geometry constants in viewBox 0 0 600 540
 * True equilateral triangle: side = 552, height = 478
 */
const TRI_TOP = { x: 300, y: 26 };
const TRI_LEFT = { x: 24, y: 504 };
const TRI_RIGHT = { x: 576, y: 504 };
const TRI_MID_L = { x: 162, y: 265 };
const TRI_MID_R = { x: 438, y: 265 };
const TRI_MID_B = { x: 300, y: 504 };
const TRI_CENTER = { x: 300, y: 345 };

// Organic curved dividing paths from center to each edge midpoint
const DIV_LEFT = `M ${TRI_CENTER.x} ${TRI_CENTER.y} C 266 340, 224 272, ${TRI_MID_L.x} ${TRI_MID_L.y}`;
const DIV_RIGHT = `M ${TRI_CENTER.x} ${TRI_CENTER.y} C 334 340, 376 272, ${TRI_MID_R.x} ${TRI_MID_R.y}`;
const DIV_BOTTOM = `M ${TRI_CENTER.x} ${TRI_CENTER.y} C 282 396, 318 450, ${TRI_MID_B.x} ${TRI_MID_B.y}`;

// Closed curved segment paths for clipping, fills, and interactive hover targets
const SEG_TOP = `M ${TRI_TOP.x} ${TRI_TOP.y} L ${TRI_MID_R.x} ${TRI_MID_R.y} C 376 272, 334 340, ${TRI_CENTER.x} ${TRI_CENTER.y} C 266 340, 224 272, ${TRI_MID_L.x} ${TRI_MID_L.y} Z`;
const SEG_LEFT = `M ${TRI_MID_L.x} ${TRI_MID_L.y} C 224 272, 266 340, ${TRI_CENTER.x} ${TRI_CENTER.y} C 282 396, 318 450, ${TRI_MID_B.x} ${TRI_MID_B.y} L ${TRI_LEFT.x} ${TRI_LEFT.y} Z`;
const SEG_RIGHT = `M ${TRI_MID_R.x} ${TRI_MID_R.y} L ${TRI_RIGHT.x} ${TRI_RIGHT.y} L ${TRI_MID_B.x} ${TRI_MID_B.y} C 318 450, 282 396, ${TRI_CENTER.x} ${TRI_CENTER.y} C 334 340, 376 272, ${TRI_MID_R.x} ${TRI_MID_R.y} Z`;

export function MusicalUniverse() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();
  const [activeGenre, setActiveGenre] = useState<GenreKey | null>(null);

  const toggleGenre = (key: GenreKey) => {
    setActiveGenre((prev) => (prev === key ? null : key));
  };

  const easeSmooth = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const segTransition = `opacity 420ms ${easeSmooth}, filter 420ms ${easeSmooth}`;
  const scaleTransition = `transform 440ms ${easeSmooth}`;

  const getSegmentOpacity = (key: GenreKey) => {
    if (!activeGenre) return 1;
    return activeGenre === key ? 1 : 0.68;
  };

  const getContentScale = (key: GenreKey) => (activeGenre === key ? 1.07 : 1);

  return (
    <section
      ref={ref}
      id="musical-universe"
      className="relative w-full py-20 md:py-24 lg:py-28 overflow-hidden border-t border-b border-[#C9A84C]/15"
      style={{ backgroundColor: '#050406' }}
      aria-labelledby="musical-universe-heading"
    >
      {/* Subtle Radial Vignette & GPU-Composited Atmospheric Glow Layers */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 52%, rgba(28, 20, 36, 0.55) 0%, rgba(5, 4, 6, 0.92) 72%, #050406 100%)',
        }}
      />
      {/* Base ambient glow */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] md:w-[700px] md:h-[700px] rounded-full blur-[135px] pointer-events-none"
        style={{
          backgroundColor: 'rgba(212, 175, 55, 0.08)',
          opacity: activeGenre ? 0 : 1,
          transition: `opacity 480ms ${easeSmooth}`,
          willChange: 'opacity',
        }}
      />
      {/* Genre-specific ambient overlays (cross-fade via opacity only — zero repaint) */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] md:w-[700px] md:h-[700px] rounded-full blur-[135px] pointer-events-none"
        style={{
          backgroundColor: 'rgba(232, 198, 108, 0.14)',
          opacity: activeGenre === 'classical' ? 1 : 0,
          transition: `opacity 480ms ${easeSmooth}`,
          willChange: 'opacity',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] md:w-[700px] md:h-[700px] rounded-full blur-[135px] pointer-events-none"
        style={{
          backgroundColor: 'rgba(155, 109, 240, 0.16)',
          opacity: activeGenre === 'contemporary' ? 1 : 0,
          transition: `opacity 480ms ${easeSmooth}`,
          willChange: 'opacity',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] md:w-[700px] md:h-[700px] rounded-full blur-[135px] pointer-events-none"
        style={{
          backgroundColor: 'rgba(232, 148, 56, 0.14)',
          opacity: activeGenre === 'retro' ? 1 : 0,
          transition: `opacity 480ms ${easeSmooth}`,
          willChange: 'opacity',
        }}
      />

      {/* Diagonal Translucent Gold & Purple Soundwave Ribbons */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
        style={{ willChange: shouldReduceMotion ? undefined : 'transform' }}
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [-14, 14, -14], y: [8, -8, 8] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id="muRibbonPurpleA" x1="0%" y1="90%" x2="100%" y2="10%">
            <stop offset="0%" stopColor="#6D3BD6" stopOpacity="0" />
            <stop offset="28%" stopColor="#8B5CF6" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#A78BFA" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#6D3BD6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="muRibbonGoldA" x1="0%" y1="85%" x2="100%" y2="15%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0" />
            <stop offset="32%" stopColor="#E6C66D" stopOpacity="0.24" />
            <stop offset="68%" stopColor="#C98A3A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C9A84C" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="muRibbonVioletStroke" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9B6DF0" stopOpacity="0" />
            <stop offset="40%" stopColor="#B794FF" stopOpacity="0.38" />
            <stop offset="75%" stopColor="#7C3AED" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#9B6DF0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="muRibbonGoldStroke" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E6C66D" stopOpacity="0" />
            <stop offset="35%" stopColor="#F5DEA0" stopOpacity="0.4" />
            <stop offset="75%" stopColor="#D48C32" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#E6C66D" stopOpacity="0" />
          </linearGradient>
          <filter id="muRibbonBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        {/* Soft Wide Ribbon Washes */}
        <path
          d="M -120 790 C 260 560, 560 660, 880 420 C 1180 195, 1380 260, 1720 60 L 1720 155 C 1390 350, 1170 295, 880 510 C 570 740, 270 650, -120 865 Z"
          fill="url(#muRibbonPurpleA)"
          filter="url(#muRibbonBlur)"
        />
        <path
          d="M -140 650 C 240 430, 540 530, 920 300 C 1220 115, 1440 210, 1720 20 L 1720 95 C 1430 285, 1210 195, 920 375 C 550 605, 250 515, -140 725 Z"
          fill="url(#muRibbonGoldA)"
          filter="url(#muRibbonBlur)"
        />
        <path
          d="M -80 860 C 310 680, 620 740, 1020 490 C 1300 315, 1480 390, 1720 220 L 1720 290 C 1480 455, 1300 385, 1020 555 C 620 800, 310 745, -80 915 Z"
          fill="url(#muRibbonGoldA)"
          opacity="0.7"
          filter="url(#muRibbonBlur)"
        />

        {/* Delicate Diagonal Soundwave Filaments */}
        <path
          d="M -80 760 C 250 550, 580 655, 900 415 C 1190 198, 1400 265, 1700 80"
          stroke="url(#muRibbonVioletStroke)"
          strokeWidth="1.4"
          fill="none"
        />
        <path
          d="M -80 792 C 260 582, 595 680, 912 440 C 1205 220, 1412 288, 1700 105"
          stroke="url(#muRibbonVioletStroke)"
          strokeWidth="0.9"
          opacity="0.65"
          fill="none"
        />
        <path
          d="M -100 665 C 245 450, 560 550, 930 315 C 1230 125, 1450 218, 1700 38"
          stroke="url(#muRibbonGoldStroke)"
          strokeWidth="1.4"
          fill="none"
        />
        <path
          d="M -100 692 C 252 478, 570 578, 940 342 C 1238 152, 1455 245, 1700 62"
          stroke="url(#muRibbonGoldStroke)"
          strokeWidth="0.8"
          opacity="0.55"
          fill="none"
        />
        <path
          d="M -60 855 C 330 680, 650 750, 1030 495 C 1310 308, 1490 382, 1700 230"
          stroke="url(#muRibbonGoldStroke)"
          strokeWidth="1"
          opacity="0.5"
          fill="none"
        />
        {/* Secondary Reverse-Slope Translucent Harmonics */}
        <path
          d="M -60 155 C 320 335, 640 245, 1020 495 C 1280 665, 1460 580, 1700 720"
          stroke="url(#muRibbonVioletStroke)"
          strokeWidth="1"
          opacity="0.32"
          fill="none"
        />
        <path
          d="M -60 190 C 310 365, 635 280, 1015 525 C 1275 695, 1460 615, 1700 755"
          stroke="url(#muRibbonGoldStroke)"
          strokeWidth="0.9"
          opacity="0.28"
          fill="none"
        />
      </motion.svg>

      {/* Scattered Glowing Musical Notes & Star Sparkles */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {FLOATING_ELEMENTS.map((item, idx) => (
          <motion.div
            key={idx}
            style={{
              left: item.left,
              top: item.top,
              opacity: item.opacity,
              transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
              willChange: shouldReduceMotion ? undefined : 'transform, opacity',
            }}
            animate={
              shouldReduceMotion
                ? undefined
                : item.kind === 'sparkle'
                ? { opacity: [item.opacity * 0.4, item.opacity, item.opacity * 0.4], scale: [0.85, 1.15, 0.85] }
                : { y: [-8, 8, -8], opacity: [item.opacity * 0.65, item.opacity, item.opacity * 0.65] }
            }
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={item.kind === 'sparkle' ? 'absolute' : 'hidden sm:block absolute'}
          >
            <FloatingNoteGlyph kind={item.kind} size={item.size} color={item.color} />
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-12 md:mb-16"
        >
          <div className="flex items-center justify-center gap-4 mb-3.5">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#CFC8BC]/40" />
            <span className="font-jost text-[11px] sm:text-xs font-medium tracking-[0.38em] uppercase text-[#C9C2B6]">
              Musical Genres
            </span>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#CFC8BC]/40" />
          </div>

          <h2
            id="musical-universe-heading"
            className="font-cormorant text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-normal tracking-tight text-[#F6F1E8] leading-[1.08]"
          >
            Our Musical{' '}
            <span className="italic font-light text-[#EED592]">Universe</span>
          </h2>

          <p className="font-cormorant italic text-lg sm:text-xl md:text-[22px] text-[#BFB8AC] font-light mt-3.5 tracking-[0.01em]">
            From timeless classics to modern beats — a blend of eras and emotions.
          </p>
        </motion.div>

        {/* Main 3-Column Desktop Layout (Stacks cleanly on mobile/tablet) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 xl:gap-10 items-center max-w-7xl mx-auto">
          {/* 1. Left Column: Wide-tracked Uppercase Caption */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="lg:col-span-3 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            <p className="font-jost text-[11px] sm:text-xs tracking-[0.3em] uppercase text-[#D8D0C2]/85 leading-[2.05] max-w-[230px]">
              A Triad of Sounds,
              <br />
              A Lifetime of Music.
            </p>
            <span className="block w-12 h-px bg-gradient-to-r from-[#E6C66D]/60 to-transparent mt-5 mx-auto lg:mx-0" />
          </motion.div>

          {/* 2. Center Column: Glowing Triangular Triad Graphic */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex items-center justify-center"
          >
            <div className="relative w-full max-w-[540px] sm:max-w-[560px]">
              <svg
                viewBox="0 0 600 540"
                className="w-full h-auto overflow-visible select-none"
                role="img"
                aria-label="Musical Universe triad diagram featuring Classical Piano, Contemporary and Pop, and Retro Bollywood"
              >
                <defs>
                  {/* Clip Paths for Organic Curved Segments */}
                  <clipPath id="muClipTop">
                    <path d={SEG_TOP} />
                  </clipPath>
                  <clipPath id="muClipLeft">
                    <path d={SEG_LEFT} />
                  </clipPath>
                  <clipPath id="muClipRight">
                    <path d={SEG_RIGHT} />
                  </clipPath>

                  {/* Outer Triangle Edge Gradient: Warm Gold (top & right) -> Soft Violet (bottom-left) */}
                  <linearGradient id="muOuterStroke" x1="15%" y1="95%" x2="80%" y2="0%">
                    <stop offset="0%" stopColor="#9B6DF0" />
                    <stop offset="28%" stopColor="#C4A0FF" />
                    <stop offset="56%" stopColor="#F5DEA0" />
                    <stop offset="82%" stopColor="#E6B655" />
                    <stop offset="100%" stopColor="#F6E0A0" />
                  </linearGradient>

                  <linearGradient id="muOuterRightEdge" x1="50%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F8E7B2" />
                    <stop offset="55%" stopColor="#E3AF52" />
                    <stop offset="100%" stopColor="#D6832E" />
                  </linearGradient>

                  {/* Segment Radial Glow Gradients */}
                  <radialGradient id="muTopFill" cx="50%" cy="32%" r="60%">
                    <stop offset="0%" stopColor="#EED183" stopOpacity="0.42" />
                    <stop offset="48%" stopColor="#A97F2E" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#140F08" stopOpacity="0.92" />
                  </radialGradient>

                  <radialGradient id="muTopHoverFill" cx="50%" cy="32%" r="65%">
                    <stop offset="0%" stopColor="#F6DF9C" stopOpacity="0.6" />
                    <stop offset="52%" stopColor="#C69538" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#1C140A" stopOpacity="0.92" />
                  </radialGradient>

                  <radialGradient id="muLeftFill" cx="30%" cy="76%" r="62%">
                    <stop offset="0%" stopColor="#9E6BFF" stopOpacity="0.46" />
                    <stop offset="52%" stopColor="#4C2291" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0E0917" stopOpacity="0.94" />
                  </radialGradient>

                  <radialGradient id="muLeftHoverFill" cx="30%" cy="76%" r="66%">
                    <stop offset="0%" stopColor="#BA96FF" stopOpacity="0.65" />
                    <stop offset="52%" stopColor="#6B32C4" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#140C22" stopOpacity="0.94" />
                  </radialGradient>

                  <radialGradient id="muRightFill" cx="72%" cy="76%" r="62%">
                    <stop offset="0%" stopColor="#EC9B3D" stopOpacity="0.44" />
                    <stop offset="52%" stopColor="#8F4A14" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="#140B06" stopOpacity="0.94" />
                  </radialGradient>

                  <radialGradient id="muRightHoverFill" cx="72%" cy="76%" r="66%">
                    <stop offset="0%" stopColor="#F7B866" stopOpacity="0.62" />
                    <stop offset="52%" stopColor="#B86018" stopOpacity="0.36" />
                    <stop offset="100%" stopColor="#1D1008" stopOpacity="0.94" />
                  </radialGradient>

                  {/* Center Medallion Gradient */}
                  <radialGradient id="muCenterDisc" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#2A2011" />
                    <stop offset="70%" stopColor="#120E09" />
                    <stop offset="100%" stopColor="#090705" />
                  </radialGradient>

                  <radialGradient id="muCenterHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F5DA8E" stopOpacity="0.48" />
                    <stop offset="50%" stopColor="#C99A3B" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#C99A3B" stopOpacity="0" />
                  </radialGradient>

                  {/* Soft Bloom Filters */}
                  <filter id="muBloomWide" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="12" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <filter id="muBloomSoft" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <filter id="muDotGlow" x="-150%" y="-150%" width="400%" height="400%">
                    <feGaussianBlur stdDeviation="5.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <linearGradient id="muDividerGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5DC93" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#C99636" stopOpacity="0.35" />
                  </linearGradient>

                  <linearGradient id="muDividerViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E6CE8C" stopOpacity="0.75" />
                    <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                {/* Base Obsidian Triangle Fill */}
                <polygon
                  points={`${TRI_TOP.x},${TRI_TOP.y} ${TRI_LEFT.x},${TRI_LEFT.y} ${TRI_RIGHT.x},${TRI_RIGHT.y}`}
                  fill="#0A080C"
                />

                {/* Soft Outer Light-Bloom Halo around the Triangle */}
                <g aria-hidden="true">
                  <polygon
                    points={`${TRI_TOP.x},${TRI_TOP.y} ${TRI_LEFT.x},${TRI_LEFT.y} ${TRI_RIGHT.x},${TRI_RIGHT.y}`}
                    fill="none"
                    stroke="url(#muOuterStroke)"
                    strokeWidth="12"
                    strokeLinejoin="round"
                    opacity="0.22"
                    filter="url(#muBloomWide)"
                  />
                  {/* Right-edge warm amber/gold boost */}
                  <line
                    x1={TRI_TOP.x}
                    y1={TRI_TOP.y}
                    x2={TRI_RIGHT.x}
                    y2={TRI_RIGHT.y}
                    stroke="url(#muOuterRightEdge)"
                    strokeWidth="7"
                    opacity="0.28"
                    filter="url(#muBloomWide)"
                  />
                  {/* Bottom-left violet bloom boost */}
                  <path
                    d={`M ${TRI_MID_L.x} ${TRI_MID_L.y} L ${TRI_LEFT.x} ${TRI_LEFT.y} L ${TRI_MID_B.x} ${TRI_MID_B.y}`}
                    fill="none"
                    stroke="#9B6DF0"
                    strokeWidth="9"
                    strokeLinejoin="round"
                    opacity="0.28"
                    filter="url(#muBloomWide)"
                  />
                </g>

                {/* === TOP SEGMENT: CLASSICAL PIANO === */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Classical Piano — Timeless Compositions"
                  onMouseEnter={() => setActiveGenre('classical')}
                  onMouseLeave={() => setActiveGenre(null)}
                  onFocus={() => setActiveGenre('classical')}
                  onBlur={() => setActiveGenre(null)}
                  onClick={() => toggleGenre('classical')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGenre('classical');
                    }
                  }}
                  style={{
                    cursor: 'pointer',
                    outline: 'none',
                    opacity: getSegmentOpacity('classical'),
                    transition: segTransition,
                    willChange: 'opacity',
                  }}
                >
                  <path d={SEG_TOP} fill="url(#muTopFill)" />
                  <path
                    d={SEG_TOP}
                    fill="url(#muTopHoverFill)"
                    style={{
                      opacity: activeGenre === 'classical' ? 1 : 0,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                  />

                  {/* Subtle Background Grand Piano Keys Silhouette Texture */}
                  <g
                    clipPath="url(#muClipTop)"
                    style={{
                      opacity: activeGenre === 'classical' ? 0.2 : 0.11,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                    aria-hidden="true"
                  >
                    {Array.from({ length: 15 }).map((_, i) => (
                      <rect
                        key={i}
                        x={168 + i * 18}
                        y={252}
                        width={16}
                        height={54}
                        rx="1"
                        fill="#F4DC96"
                        opacity={0.45}
                      />
                    ))}
                    {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((pos) => (
                      <rect
                        key={pos}
                        x={179 + pos * 18}
                        y={252}
                        width={10}
                        height={30}
                        rx="1"
                        fill="#0A0806"
                        opacity={0.75}
                      />
                    ))}
                  </g>

                  {/* Piano Icon + Text */}
                  <g
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: `scale(${getContentScale('classical')})`,
                      transition: scaleTransition,
                      willChange: 'transform',
                    }}
                  >
                    {/* Crisp Piano Keys Icon */}
                    <g transform="translate(277, 134)" aria-hidden="true">
                      <rect
                        x="0"
                        y="0"
                        width="46"
                        height="29"
                        rx="3"
                        fill="rgba(241, 212, 138, 0.08)"
                        stroke="#F4DC98"
                        strokeWidth="1.6"
                      />
                      <line x1="11.5" y1="0" x2="11.5" y2="29" stroke="#F4DC98" strokeWidth="1.2" opacity="0.7" />
                      <line x1="23" y1="0" x2="23" y2="29" stroke="#F4DC98" strokeWidth="1.2" opacity="0.7" />
                      <line x1="34.5" y1="0" x2="34.5" y2="29" stroke="#F4DC98" strokeWidth="1.2" opacity="0.7" />
                      <rect x="7.5" y="0" width="7.5" height="17" rx="1" fill="#F4DC98" />
                      <rect x="19.2" y="0" width="7.5" height="17" rx="1" fill="#F4DC98" />
                      <rect x="31" y="0" width="7.5" height="17" rx="1" fill="#F4DC98" />
                    </g>

                    <text
                      x="300"
                      y="196"
                      textAnchor="middle"
                      fill="#FAF4E8"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '27px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      Classical
                    </text>
                    <text
                      x="300"
                      y="222"
                      textAnchor="middle"
                      fill="#FAF4E8"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '27px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      Piano
                    </text>
                    <text
                      x="300"
                      y="246"
                      textAnchor="middle"
                      fill="#F0D48C"
                      style={{
                        fontFamily: 'var(--font-jost), sans-serif',
                        fontSize: '9.5px',
                        fontWeight: 400,
                        letterSpacing: '0.18em',
                      }}
                    >
                      TIMELESS COMPOSITIONS
                    </text>
                  </g>
                </g>

                {/* === BOTTOM-LEFT SEGMENT: CONTEMPORARY & POP === */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Contemporary & Pop — Modern Melodies"
                  onMouseEnter={() => setActiveGenre('contemporary')}
                  onMouseLeave={() => setActiveGenre(null)}
                  onFocus={() => setActiveGenre('contemporary')}
                  onBlur={() => setActiveGenre(null)}
                  onClick={() => toggleGenre('contemporary')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGenre('contemporary');
                    }
                  }}
                  style={{
                    cursor: 'pointer',
                    outline: 'none',
                    opacity: getSegmentOpacity('contemporary'),
                    transition: segTransition,
                    willChange: 'opacity',
                  }}
                >
                  <path d={SEG_LEFT} fill="url(#muLeftFill)" />
                  <path
                    d={SEG_LEFT}
                    fill="url(#muLeftHoverFill)"
                    style={{
                      opacity: activeGenre === 'contemporary' ? 1 : 0,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                  />

                  {/* Subtle Concert Crowd Silhouette & Stage Lights Texture */}
                  <g
                    clipPath="url(#muClipLeft)"
                    style={{
                      opacity: activeGenre === 'contemporary' ? 0.42 : 0.28,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                    aria-hidden="true"
                  >
                    {/* Faint concert spotlight rays */}
                    <polygon points="150,270 60,505 135,505" fill="#C4A0FF" opacity="0.12" />
                    <polygon points="210,295 160,505 245,505" fill="#9B6DF0" opacity="0.1" />
                    {/* Tiny stage light bokeh dots */}
                    <circle cx="110" cy="442" r="2.2" fill="#E6DAFF" opacity="0.45" />
                    <circle cx="136" cy="410" r="1.5" fill="#C9B2FF" opacity="0.35" />
                    <circle cx="242" cy="428" r="2" fill="#E6DAFF" opacity="0.35" />
                    <circle cx="164" cy="368" r="1.4" fill="#B794FF" opacity="0.38" />
                    {/* Concert crowd heads & raised hands silhouette along the bottom */}
                    <path
                      d="M 20 506 L 20 492 C 30 492 34 480 42 480 C 49 480 51 490 58 490 C 62 490 61 472 65 466 C 67 463 70 464 70 468 C 70 475 68 485 74 485 C 82 485 84 473 94 473 C 102 473 105 486 112 486 C 117 486 121 477 129 477 C 135 477 137 488 142 488 C 145 488 143 466 147 458 C 149 455 152 456 152 461 C 152 471 151 486 158 486 C 166 486 168 475 177 475 C 186 475 188 488 197 488 C 204 488 206 479 214 479 C 221 479 222 489 228 489 C 232 489 233 468 237 462 C 239 459 242 461 241 466 C 240 476 241 487 248 487 C 256 487 258 475 267 475 C 276 475 280 489 289 489 C 296 489 299 480 306 480 L 306 506 Z"
                      fill="#120624"
                      opacity="0.92"
                    />
                  </g>

                  {/* Headphones Icon + Text */}
                  <g
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: `scale(${getContentScale('contemporary')})`,
                      transition: scaleTransition,
                      willChange: 'transform',
                    }}
                  >
                    {/* Crisp Headphones Icon */}
                    <g transform="translate(169, 362)" aria-hidden="true">
                      <path
                        d="M3 18v-5.5C3 7.3 7 3 12 3s9 4.3 9 9.5V18"
                        fill="none"
                        stroke="#D4BEFF"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <rect
                        x="2"
                        y="16"
                        width="5"
                        height="9"
                        rx="2"
                        fill="rgba(183, 148, 255, 0.25)"
                        stroke="#D4BEFF"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="17"
                        y="16"
                        width="5"
                        height="9"
                        rx="2"
                        fill="rgba(183, 148, 255, 0.25)"
                        stroke="#D4BEFF"
                        strokeWidth="1.5"
                      />
                    </g>

                    <text
                      x="181"
                      y="416"
                      textAnchor="middle"
                      fill="#FAF6FF"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '23.5px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      Contemporary
                    </text>
                    <text
                      x="181"
                      y="441"
                      textAnchor="middle"
                      fill="#FAF6FF"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '23.5px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      &amp; Pop
                    </text>
                    <text
                      x="178"
                      y="465"
                      textAnchor="middle"
                      fill="#CBB5FF"
                      style={{
                        fontFamily: 'var(--font-jost), sans-serif',
                        fontSize: '9.5px',
                        fontWeight: 400,
                        letterSpacing: '0.17em',
                      }}
                    >
                      MODERN MELODIES
                    </text>
                  </g>
                </g>

                {/* === BOTTOM-RIGHT SEGMENT: RETRO BOLLYWOOD === */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Retro Bollywood — Nostalgic Classics"
                  onMouseEnter={() => setActiveGenre('retro')}
                  onMouseLeave={() => setActiveGenre(null)}
                  onFocus={() => setActiveGenre('retro')}
                  onBlur={() => setActiveGenre(null)}
                  onClick={() => toggleGenre('retro')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGenre('retro');
                    }
                  }}
                  style={{
                    cursor: 'pointer',
                    outline: 'none',
                    opacity: getSegmentOpacity('retro'),
                    transition: segTransition,
                    willChange: 'opacity',
                  }}
                >
                  <path d={SEG_RIGHT} fill="url(#muRightFill)" />
                  <path
                    d={SEG_RIGHT}
                    fill="url(#muRightHoverFill)"
                    style={{
                      opacity: activeGenre === 'retro' ? 1 : 0,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                  />

                  {/* Subtle Vintage Film Reel Texture */}
                  <g
                    clipPath="url(#muClipRight)"
                    style={{
                      opacity: activeGenre === 'retro' ? 0.34 : 0.21,
                      transition: `opacity 440ms ${easeSmooth}`,
                      willChange: 'opacity',
                    }}
                    aria-hidden="true"
                  >
                    {/* Large faint film reel wheel nested in lower-right corner */}
                    <g transform="translate(510, 442)">
                      <circle r="76" fill="none" stroke="#F5BD6B" strokeWidth="2.5" />
                      <circle r="67" fill="none" stroke="#F5BD6B" strokeWidth="1" strokeDasharray="4 6" />
                      <circle r="22" fill="none" stroke="#F5BD6B" strokeWidth="2" />
                      {[0, 60, 120, 180, 240, 300].map((deg) => (
                        <circle
                          key={deg}
                          cx={Math.cos((deg * Math.PI) / 180) * 44}
                          cy={Math.sin((deg * Math.PI) / 180) * 44}
                          r="13"
                          fill="#0E0804"
                          stroke="#F5BD6B"
                          strokeWidth="1.2"
                        />
                      ))}
                      <circle r="6" fill="#F5BD6B" />
                    </g>
                    {/* Delicate film strip band curving along the bottom edge */}
                    <g opacity="0.55">
                      <rect x="300" y="486" width="280" height="18" fill="none" stroke="#F4B254" strokeWidth="1" />
                      {Array.from({ length: 14 }).map((_, i) => (
                        <rect
                          key={i}
                          x={308 + i * 20}
                          y={490}
                          width="9"
                          height="5"
                          rx="1"
                          fill="#F4B254"
                          opacity="0.7"
                        />
                      ))}
                    </g>
                  </g>

                  {/* Clapperboard Icon + Text */}
                  <g
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: `scale(${getContentScale('retro')})`,
                      transition: scaleTransition,
                      willChange: 'transform',
                    }}
                  >
                    {/* Crisp Clapperboard Icon */}
                    <g transform="translate(402, 360)" aria-hidden="true">
                      <path
                        d="M2.6 8.2L21.4 2.5l1.3 4.3L3.9 12.5z"
                        fill="rgba(244, 185, 112, 0.22)"
                        stroke="#F4C27D"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <line x1="7.8" y1="6.6" x2="10.8" y2="10.4" stroke="#F4C27D" strokeWidth="1.4" />
                      <line x1="13.8" y1="4.8" x2="16.8" y2="8.6" stroke="#F4C27D" strokeWidth="1.4" />
                      <rect
                        x="3"
                        y="13"
                        width="21"
                        height="12.5"
                        rx="2"
                        fill="rgba(244, 185, 112, 0.14)"
                        stroke="#F4C27D"
                        strokeWidth="1.5"
                      />
                      <circle cx="5.2" cy="14.6" r="1" fill="#F4C27D" />
                    </g>

                    <text
                      x="414"
                      y="416"
                      textAnchor="middle"
                      fill="#FFF8EC"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '25px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      Retro
                    </text>
                    <text
                      x="414"
                      y="441"
                      textAnchor="middle"
                      fill="#FFF8EC"
                      style={{
                        fontFamily: 'var(--font-cormorant), Georgia, serif',
                        fontSize: '25px',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      Bollywood
                    </text>
                    <text
                      x="418"
                      y="465"
                      textAnchor="middle"
                      fill="#F3C07A"
                      style={{
                        fontFamily: 'var(--font-jost), sans-serif',
                        fontSize: '9.5px',
                        fontWeight: 400,
                        letterSpacing: '0.16em',
                      }}
                    >
                      NOSTALGIC CLASSICS
                    </text>
                  </g>
                </g>

                {/* === CURVED ORGANIC GLOWING SEGMENT DIVIDERS (GPU opacity cross-fade) === */}
                <g aria-hidden="true" pointerEvents="none">
                  <path
                    d={DIV_LEFT}
                    fill="none"
                    stroke="url(#muDividerViolet)"
                    strokeWidth={2}
                    filter="url(#muBloomSoft)"
                    style={{
                      opacity: activeGenre === 'contemporary' || activeGenre === 'classical' ? 1 : 0.65,
                      transition: segTransition,
                      willChange: 'opacity',
                    }}
                  />
                  <path
                    d={DIV_RIGHT}
                    fill="none"
                    stroke="url(#muDividerGold)"
                    strokeWidth={2}
                    filter="url(#muBloomSoft)"
                    style={{
                      opacity: activeGenre === 'retro' || activeGenre === 'classical' ? 1 : 0.65,
                      transition: segTransition,
                      willChange: 'opacity',
                    }}
                  />
                  <path
                    d={DIV_BOTTOM}
                    fill="none"
                    stroke="url(#muDividerGold)"
                    strokeWidth={1.8}
                    filter="url(#muBloomSoft)"
                    style={{
                      opacity: activeGenre === 'contemporary' || activeGenre === 'retro' ? 1 : 0.6,
                      transition: segTransition,
                      willChange: 'opacity',
                    }}
                  />
                </g>

                {/* === CRISP OUTER GLOWING TRIANGLE BORDER === */}
                <polygon
                  points={`${TRI_TOP.x},${TRI_TOP.y} ${TRI_LEFT.x},${TRI_LEFT.y} ${TRI_RIGHT.x},${TRI_RIGHT.y}`}
                  fill="none"
                  stroke="url(#muOuterStroke)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  filter="url(#muBloomSoft)"
                  pointerEvents="none"
                />

                {/* Extra delicate inner rim accent */}
                <polygon
                  points="300,32 34,498 566,498"
                  fill="none"
                  stroke="rgba(255, 240, 200, 0.14)"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                  pointerEvents="none"
                />

                {/* === GLOWING CORNER NODE DOTS === */}
                <g aria-hidden="true" pointerEvents="none">
                  {/* Top vertex (Champagne Gold) */}
                  <circle cx={TRI_TOP.x} cy={TRI_TOP.y} r="6.5" fill="#FBE8B0" filter="url(#muDotGlow)" />
                  <circle cx={TRI_TOP.x} cy={TRI_TOP.y} r="3" fill="#FFFDF5" />

                  {/* Bottom-left vertex (Soft Violet/Purple) */}
                  <circle cx={TRI_LEFT.x} cy={TRI_LEFT.y} r="6.5" fill="#C4A0FF" filter="url(#muDotGlow)" />
                  <circle cx={TRI_LEFT.x} cy={TRI_LEFT.y} r="3" fill="#F5EEFF" />

                  {/* Bottom-right vertex (Warm Amber/Gold) */}
                  <circle cx={TRI_RIGHT.x} cy={TRI_RIGHT.y} r="6.5" fill="#F5B356" filter="url(#muDotGlow)" />
                  <circle cx={TRI_RIGHT.x} cy={TRI_RIGHT.y} r="3" fill="#FFF7E6" />
                </g>

                {/* === CENTRAL GLOWING GOLD CIRCLE WITH CRISP TREBLE CLEF === */}
                <g aria-hidden="true" pointerEvents="none">
                  <circle cx={TRI_CENTER.x} cy={TRI_CENTER.y} r="66" fill="url(#muCenterHalo)" />
                  <circle
                    cx={TRI_CENTER.x}
                    cy={TRI_CENTER.y}
                    r="42"
                    fill="url(#muCenterDisc)"
                    stroke="#F1D284"
                    strokeWidth="2"
                    filter="url(#muBloomSoft)"
                  />
                  <circle
                    cx={TRI_CENTER.x}
                    cy={TRI_CENTER.y}
                    r="35.5"
                    fill="none"
                    stroke="rgba(241, 210, 132, 0.32)"
                    strokeWidth="1"
                  />

                  {/* Crisp Vector Treble Clef */}
                  <g transform="translate(284, 314) scale(0.92)">
                    <path
                      d="M21.2 4.2c-2.6 0-4.7 3.7-4.5 9.1.1 2.2.6 4.6 1.2 7.1-4.6 4.1-8.7 8.4-8.7 13.7 0 5.4 4.2 9.4 9.7 9.4 1.6 0 3.1-.3 4.5-.8l.7 3.6c.4 2.1.3 4-.4 5.4-.7 1.3-2 2-3.5 2-1.2 0-2.1-.4-2.5-.9.9-.2 1.7-1 1.7-2.2 0-1.4-1.1-2.5-2.5-2.5-1.6 0-2.9 1.4-2.9 3.1 0 2.7 2.6 4.7 6 4.7 2.7 0 5.1-1.3 6.3-3.6 1-1.9 1.2-4.4.7-7.1l-.6-3.2c3.2-1.9 5.3-5.2 5.3-9 0-5.4-4-9.5-9.1-9.5-1.2 0-2.3.2-3.3.6l-.6-3.3c3.5-3.9 6.3-8.1 6.3-12.5 0-3.2-1.4-5.1-3.5-5.1zm1 4.1c.9 0 1.4 1.1 1.4 2.8 0 2.6-1.9 5.8-4.7 8.8-.3-1.6-.6-3.2-.6-4.7-.1-3.9 1.7-6.9 3.9-6.9zm-2.3 19.6c3-.5 5.8 1.5 6.4 4.6.6 2.8-.9 5.6-3.5 7l-2.9-11.6zm-2.1.8l2.8 11.4c-.9.3-1.8.4-2.8.4-3.7 0-6.5-2.7-6.5-6.2 0-2.7 2.6-4.8 6.5-5.6z"
                      fill="#F6DF98"
                      fillRule="evenodd"
                      style={{ filter: 'drop-shadow(0 0 8px rgba(246, 223, 152, 0.5))' }}
                    />
                  </g>
                </g>
              </svg>
            </div>
          </motion.div>

          {/* 3. Right Column: Vertically Centered Minimalist Legend */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="lg:col-span-3 flex justify-center lg:justify-start"
          >
            <div className="lg:border-l lg:border-[#C9A84C]/25 lg:pl-7 space-y-5 w-full max-w-xs">
              {GENRES.map((genre) => {
                const isActive = activeGenre === genre.key;
                return (
                  <button
                    key={genre.key}
                    type="button"
                    onMouseEnter={() => setActiveGenre(genre.key)}
                    onMouseLeave={() => setActiveGenre(null)}
                    onFocus={() => setActiveGenre(genre.key)}
                    onBlur={() => setActiveGenre(null)}
                    onClick={() => toggleGenre(genre.key)}
                    className={`w-full text-left flex items-center gap-3.5 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E6C66D]/60 rounded-sm py-1 ${
                      activeGenre && !isActive ? 'opacity-50' : 'opacity-100'
                    }`}
                    style={{
                      transition: `opacity 380ms ${easeSmooth}, transform 380ms ${easeSmooth}`,
                      willChange: 'opacity, transform',
                    }}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        isActive ? 'scale-125' : 'group-hover:scale-125'
                      }`}
                      style={{
                        backgroundColor: genre.dotColor,
                        boxShadow: genre.dotGlow,
                        transition: `transform 380ms ${easeSmooth}`,
                        willChange: 'transform',
                      }}
                    />
                    <span className="font-cormorant text-[19px] sm:text-[20px] leading-snug text-[#F5EFE4]">
                      <span
                        className="font-medium transition-colors duration-300"
                        style={{ color: isActive ? genre.accentText : '#F5EFE4' }}
                      >
                        {genre.title}
                      </span>
                      <span className="text-[#9E9588] mx-1.5">—</span>
                      <em className="italic font-light text-[#BDB4A7]">
                        {genre.subtitle}
                      </em>
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Footer Caption with Glowing Wave Accents Beneath */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, delay: 0.28 }}
          className="flex flex-col items-center justify-center mt-14 md:mt-16"
        >
          <span className="font-jost text-[11px] sm:text-xs font-medium tracking-[0.42em] uppercase text-[#CFC6B8]/90 text-center">
            Music Beyond Boundaries
          </span>

          <svg
            viewBox="0 0 420 44"
            className="w-64 sm:w-80 md:w-96 h-10 mt-2 overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="muFooterWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9B6DF0" stopOpacity="0" />
                <stop offset="28%" stopColor="#B794FF" stopOpacity="0.6" />
                <stop offset="52%" stopColor="#F5DEA0" stopOpacity="0.88" />
                <stop offset="76%" stopColor="#E69B42" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#E69B42" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="muFooterWaveViolet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E6C66D" stopOpacity="0" />
                <stop offset="30%" stopColor="#E6C66D" stopOpacity="0.45" />
                <stop offset="58%" stopColor="#B794FF" stopOpacity="0.72" />
                <stop offset="82%" stopColor="#8B5CF6" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
              </linearGradient>
              <filter id="muFooterGlow" x="-10%" y="-80%" width="120%" height="260%">
                <feGaussianBlur stdDeviation="2.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 10 22 C 75 6, 145 38, 210 22 C 275 6, 345 38, 410 22"
              stroke="url(#muFooterWaveGold)"
              strokeWidth="1.6"
              filter="url(#muFooterGlow)"
            />
            <path
              d="M 32 25 C 95 38, 155 10, 210 24 C 268 38, 330 12, 388 25"
              stroke="url(#muFooterWaveViolet)"
              strokeWidth="1.1"
              opacity="0.8"
              filter="url(#muFooterGlow)"
            />
            <path
              d="M 75 23 C 128 15, 172 30, 210 23 C 248 15, 294 30, 345 23"
              stroke="url(#muFooterWaveGold)"
              strokeWidth="0.75"
              opacity="0.55"
            />
          </svg>
        </motion.div>
      </div>
    </section>
  );
}
