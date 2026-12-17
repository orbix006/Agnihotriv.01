'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Award, GraduationCap, Trophy, Sparkles } from 'lucide-react';
import { GoldDivider } from '@/components/ui/GoldDivider';

export function About() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  // Four balanced academic & achievement highlight boxes
  const achievementBoxes = [
    {
      id: 'atcl',
      acronym: 'ATCL',
      institution: 'Trinity College London',
      detail: 'Associate Diploma',
      icon: Award,
    },
    {
      id: 'dsm',
      acronym: 'DSM',
      institution: 'Delhi School of Music',
      detail: 'Classical Education',
      icon: GraduationCap,
    },
    {
      id: 'laureate',
      acronym: 'Laureate',
      institution: 'Instrumental Winner',
      detail: 'State & National',
      icon: Trophy,
    },
    {
      id: 'recitalist',
      acronym: 'Concert',
      institution: 'Solo & Gala Recitalist',
      detail: 'Premier Venues',
      icon: Sparkles,
    },
  ];

  return (
    <section ref={ref} id="about" className="section-pad bg-warm-black overflow-hidden relative">
      {/* Background ambient lighting */}
      <div className="absolute right-0 top-1/4 w-[500px] h-[500px] rounded-full bg-gold/[0.015] blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

          {/* Text Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            {/* Header Block: Refined hierarchy */}
            <div className="flex flex-col mb-6">
              {/* "THE ARTIST BEHIND THE MUSIC" - reduced size, subtle, elegant uppercase letter-spacing */}
              <div className="overflow-hidden mb-2">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={inView ? { y: 0, opacity: 1 } : {}}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="font-jost text-[10px] sm:text-xs font-medium tracking-[0.25em] sm:tracking-[0.3em] uppercase text-gold/90 block"
                >
                  THE ARTIST BEHIND THE MUSIC
                </motion.span>
              </div>

              {/* Main Heading: "About Me" - Increased prominence, elegant Cormorant Garamond */}
              <div className="overflow-hidden">
                <motion.h2
                  initial={{ y: '80%', opacity: 0 }}
                  animate={inView ? { y: 0, opacity: 1 } : {}}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="font-cormorant text-5xl sm:text-6xl lg:text-7xl xl:text-8xl text-ivory font-light tracking-tight leading-[1.05]"
                >
                  About Me
                </motion.h2>
              </div>

              <GoldDivider center={false} className="my-5" />

              <p className="font-jost text-xs sm:text-sm uppercase tracking-[0.25em] text-gold font-medium">
                Yamaha Piano Product Specialist Artist
              </p>
            </div>

            {/* Professionally Refined Biography - cleanly curated */}
            <div className="space-y-4 font-jost text-muted text-base sm:text-lg leading-relaxed font-light max-w-2xl">
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-ivory/95 font-normal leading-relaxed"
              >
                <strong className="text-gold font-normal">Anubhuti Agnihotri</strong> is a classically trained pianist and performing artist, and one of the youngest female pianists to achieve the <span className="text-ivory font-medium">ATCL diploma from Trinity College London</span>.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                Having received her musical education from the <span className="text-ivory/90 font-normal">Delhi School of Music</span> and earned recognition through various instrumental competitions, she brings a blend of technical excellence, artistic sensitivity, and expressive interpretation to every performance.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                Her performances have graced distinguished venues and prestigious events, including <span className="text-ivory/90 font-normal">Manekshaw Centre, Delhi</span>, <span className="text-ivory/90 font-normal">Bharat Bhawan, Bhopal</span>, luxury hospitality retreats such as <span className="text-ivory/90 font-normal">The Oberoi Sukhvilas</span>, and prestigious corporate gatherings associated with <span className="text-ivory/90 font-normal">Mercedes-Benz</span> and <span className="text-ivory/90 font-normal">Glen Grant / Royal Stag</span>.
              </motion.p>
            </div>

            {/* REPOSITIONED ACADEMIC & ACHIEVEMENT BOXES (4 balanced boxes in 2x2 grid, replacing the removed paragraphs) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-6 mt-6 border-t border-gold/15"
            >
              {achievementBoxes.map((box) => {
                const IconComponent = box.icon;
                return (
                  <div
                    key={box.id}
                    className="p-4 bg-onyx/75 border border-gold/15 hover:border-gold/40 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-cormorant text-xl sm:text-2xl text-gold font-light group-hover:text-gold-light transition-colors">
                        {box.acronym}
                      </span>
                      <IconComponent className="w-4 h-4 text-gold/70 group-hover:text-gold transition-colors" />
                    </div>
                    <div>
                      <span className="font-jost text-xs text-ivory/90 font-medium block leading-snug">
                        {box.institution}
                      </span>
                      <span className="font-jost text-[10px] text-muted tracking-wider uppercase block mt-0.5">
                        {box.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex items-center gap-6 pt-6"
            >
              <Link
                href="#portfolio"
                className="inline-flex items-center gap-2 font-jost text-xs tracking-[0.25em] uppercase text-gold hover:text-gold-light group transition-colors"
              >
                <span>View Performance Portfolio</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Photograph Right Column (Featuring authentic photograph of Anubhuti at grand piano) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden border border-gold/25 shadow-2xl bg-warm-black">
              <Image
                src="/images/artist/anubhuti-portrait-recital.jpg"
                alt="Anubhuti Agnihotri performing at classical grand piano"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover object-top filter contrast-[1.05] hover:scale-105 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-onyx/85 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-onyx/85 backdrop-blur-md border border-gold/20">
                <p className="font-cormorant text-xl text-ivory tracking-wide">
                  Anubhuti Agnihotri
                </p>
                <p className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold">
                  ATCL Diplomat &bull; Classical Pianist
                </p>
              </div>
            </div>

            {/* Decorative golden accent frame */}
            <div className="absolute -bottom-4 -right-4 w-full h-full border border-gold/15 pointer-events-none hidden sm:block -z-10" />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
