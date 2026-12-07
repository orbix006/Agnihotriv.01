'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlideData {
  id: string;
  headingLine1: string;
  headingLine2: string;
  tagline: string;
  description: string;
  backgroundImage: string;
  fallbackImage: string;
  alt: string;
}

// Integrated authentic artist images provided by the user alongside concert stage captures
const PIANIST_SLIDES: HeroSlideData[] = [
  {
    id: '1',
    headingLine1: 'Anubhuti',
    headingLine2: 'Agnihotri.',
    tagline: 'Where silence finds its melody, and every breath becomes an expression beyond words.',
    description: 'ATCL – Trinity College London | Delhi School of Music | Bringing classical masterpieces to distinguished stages.',
    backgroundImage: '/images/artist/anubhuti-candlelight-recital.jpg',
    fallbackImage: '/images/hero/piano-stage.jpg',
    alt: 'Anubhuti Agnihotri performing classical grand piano at an illuminated candlelight recital',
  },
  {
    id: '2',
    headingLine1: 'Poetry in',
    headingLine2: 'Motion.',
    tagline: 'An expression beyond words, carried through the resonance of timeless keys.',
    description: 'Bespoke concert recitals & luxury galas across India | Grand piano artistry tailored to distinguished audiences.',
    backgroundImage: '/images/artist/anubhuti-piano-staircase.jpg',
    fallbackImage: '/images/hero/piano-hands.jpg',
    alt: 'Anubhuti Agnihotri playing classical grand piano in an elegant venue',
  },
  {
    id: '3',
    headingLine1: 'Timeless',
    headingLine2: 'Harmonies.',
    tagline: 'From Chopin to Debussy, awakening the soul with virtuosic nuance and depth.',
    description: 'Youngest female ATCL diploma holder from Trinity College London | Soloist for premier cultural celebrations.',
    backgroundImage: '/images/artist/anubhuti-portrait-recital.jpg',
    fallbackImage: '/images/artist/anubhuti-candlelight-recital.jpg',
    alt: 'Anubhuti Agnihotri performing at classical grand piano',
  },
];

interface HeroProps {
  slides?: any[];
  settings?: any;
}

export function Hero({ slides: _slides, settings: _settings }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const activeSlides = PIANIST_SLIDES;

  // Auto-rotate background slides every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % activeSlides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  // Pre-load all slide images to prevent blank screens or delays during rotation
  useEffect(() => {
    activeSlides.forEach((slide) => {
      const img = new window.Image();
      img.src = slide.backgroundImage;
    });
  }, [activeSlides]);

  // Floating ambient gold specks canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Array<{
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      alpha: number;
    }> = [];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let resizeTimeout: number;
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    const onResize = () => {
      cancelAnimationFrame(resizeTimeout);
      resizeTimeout = requestAnimationFrame(resizeCanvas);
    };

    window.addEventListener('resize', onResize, { passive: true });
    resizeCanvas();

    const particleCount = 40;
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.4,
        speedY: -(Math.random() * 0.35 + 0.15),
        speedX: Math.random() * 0.2 - 0.1,
        alpha: Math.random() * 0.45 + 0.15,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201, 168, 76, ${p.alpha})`;
        ctx.fill();

        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y < 0) {
          p.y = canvas.height;
          p.x = Math.random() * canvas.width;
        }
      });
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(resizeTimeout);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const elem = document.getElementById(targetId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${targetId}`);
    } else {
      window.location.href = `/#${targetId}`;
    }
  };

  const handleImageError = useCallback((slideId: string) => {
    setFailedImages((prev) => ({ ...prev, [slideId]: true }));
  }, []);

  const activeSlide = activeSlides[current];

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-center overflow-hidden bg-black">
      {/* ── FULL-SCREEN BACKGROUND SLIDESHOW WITH RESILIENT FALLBACK ── */}
      <div className="absolute inset-0 z-0 bg-black overflow-hidden">
        {/* Static base layer ensures hero is NEVER completely black even between crossfades */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src={PIANIST_SLIDES[0].backgroundImage}
            alt="Anubhuti Agnihotri Classical Piano"
            fill
            priority
            className="object-cover object-center filter brightness-[0.72] contrast-[1.1] dark:brightness-[0.45] dark:contrast-[1.15]"
            sizes="100vw"
          />
        </div>

        {/* Animated crossfade slideshow */}
        <AnimatePresence mode="sync">
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full"
          >
            <Image
              src={
                failedImages[activeSlide.id]
                  ? activeSlide.fallbackImage
                  : activeSlide.backgroundImage
              }
              alt={activeSlide.alt}
              fill
              priority
              className="object-cover object-center filter brightness-[0.72] contrast-[1.1] dark:brightness-[0.45] dark:contrast-[1.15]"
              sizes="100vw"
              onError={() => handleImageError(activeSlide.id)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── CINEMATIC LUXURY OVERLAYS (Preserves rich image contrast while keeping text razor-sharp) ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25 dark:from-onyx dark:via-onyx/55 dark:to-onyx/40 z-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent dark:from-onyx/85 dark:via-onyx/40 dark:to-transparent z-10 pointer-events-none" />

      {/* Floating Gold Particles Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-10 pointer-events-none mix-blend-screen opacity-70"
      />

      {/* Vertical Accent Architecture Grid Lines */}
      <div
        className="absolute top-0 bottom-0 w-px z-10 hidden md:block pointer-events-none"
        style={{
          left: '8%',
          background: 'linear-gradient(to bottom, transparent, rgba(201,168,76,0.1) 20%, rgba(201,168,76,0.1) 80%, transparent)',
        }}
      />
      <div
        className="absolute top-0 bottom-0 w-px z-10 hidden md:block pointer-events-none"
        style={{
          right: '8%',
          background: 'linear-gradient(to bottom, transparent, rgba(201,168,76,0.1) 20%, rgba(201,168,76,0.1) 80%, transparent)',
        }}
      />

      {/* ── LEFT-ALIGNED HERO CONTENT (EXACT BLUEPRINT HIERARCHY) ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20 pt-32 pb-20 sm:pt-36 sm:pb-24">
        <div className="max-w-4xl">

          {/* Small Introductory Eyebrow Label */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="flex items-center gap-3 mb-6 sm:mb-8"
          >
            <div className="w-8 h-px bg-gold" />
            <span className="font-jost text-[10px] sm:text-xs text-gold tracking-[0.3em] uppercase font-light">
              CLASSICAL PIANIST &amp; PERFORMING ARTIST
            </span>
          </motion.div>

          {/* Large Multi-Line Serif Headline */}
          <div className="min-h-[140px] md:min-h-[220px]">
            <AnimatePresence mode="wait">
              <motion.h1
                key={current}
                initial={{ opacity: 0, y: 35 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -25 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="font-cormorant text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] leading-[1.05] text-[#FAFAFA] dark:text-ivory tracking-wide font-light uppercase drop-shadow-sm"
              >
                <span>{activeSlide.headingLine1}</span>
                <br />
                <em className="text-gold not-italic block mt-1 font-light drop-shadow-sm">
                  {activeSlide.headingLine2}
                </em>
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Tagline & Supporting Description */}
          <div className="min-h-[85px] md:min-h-[110px] mt-6 sm:mt-8 max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
                className="space-y-3"
              >
                {/* Poetic Tagline */}
                <p className="font-cormorant text-lg sm:text-xl md:text-2xl text-[#F2EFE9] dark:text-ivory/90 italic font-light leading-snug drop-shadow-sm">
                  &ldquo;{activeSlide.tagline}&rdquo;
                </p>
                {/* Supporting description */}
                <p className="font-jost text-xs sm:text-sm md:text-base text-[#D4CFC6] dark:text-muted font-light leading-relaxed">
                  {activeSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── TWO CTA BUTTONS BENEATH DESCRIPTION (EXACT PROPORTIONS) ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
            className="flex flex-wrap items-center gap-4 mt-8 sm:mt-10"
          >
            {/* CTA 1: EXPLORE MY JOURNEY (Muted Gold Background, Dark Text, Arrow) */}
            <a
              href="#portfolio"
              onClick={(e) => handleScrollTo(e, 'portfolio')}
              id="hero-cta-primary"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-gold text-onyx font-jost text-[10px] sm:text-xs tracking-[0.24em] uppercase font-medium hover:bg-gold-light hover:shadow-lg hover:shadow-gold/15 transition-all duration-300 group cursor-pointer"
            >
              <span>EXPLORE MY JOURNEY</span>
              <ArrowRight className="ml-2 w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            {/* CTA 2: CONNECT ME (Smooth scroll to Booking Enquiry Form) */}
            <a
              href="#contact"
              onClick={(e) => handleScrollTo(e, 'contact')}
              id="hero-cta-secondary"
              className="inline-flex items-center justify-center px-7 py-3.5 border border-gold/40 text-gold font-jost text-[10px] sm:text-xs tracking-[0.24em] uppercase hover:bg-gold hover:text-onyx hover:border-gold transition-all duration-300 cursor-pointer"
            >
              <span>CONNECT ME</span>
            </a>
          </motion.div>

        </div>
      </div>

      {/* ── BOTTOM-RIGHT: MINIMAL SLIDER INDICATORS ── */}
      <div className="absolute bottom-8 sm:bottom-10 right-4 sm:right-8 lg:right-12 z-20 flex items-center gap-2.5">
        {activeSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className="group relative flex items-center justify-center p-1.5 focus:outline-none"
            aria-label={`Go to slide ${index + 1}`}
          >
            <span
              className={cn(
                'h-1 rounded-full transition-all duration-500',
                current === index
                  ? 'w-8 bg-gold'
                  : 'w-2 bg-ivory/25 group-hover:bg-ivory/50'
              )}
            />
          </button>
        ))}
      </div>

      {/* ── BOTTOM-CENTER: SUBTLE SCROLL INDICATOR ── */}
      <motion.a
        href="#about"
        onClick={(e) => handleScrollTo(e, 'about')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        aria-label="Scroll to About section"
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-muted hover:text-gold transition-colors cursor-pointer group"
      >
        <span className="font-jost text-[8px] tracking-[0.4em] uppercase text-muted/80 group-hover:text-gold transition-colors">
          SCROLL
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-3.5 h-3.5 text-gold/80 group-hover:text-gold transition-colors" />
        </motion.div>
      </motion.a>
    </section>
  );
}
