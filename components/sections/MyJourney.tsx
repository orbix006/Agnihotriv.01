'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Sparkles, Music, Award, GraduationCap } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface TimelineMilestone {
  yearOrEra: string;
  tag: string;
  title: string;
  description: string;
  quote?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MILESTONES: TimelineMilestone[] = [
  {
    yearOrEra: 'Early Beginnings',
    tag: 'Foundation & Ear Training',
    title: 'Discovering the Acoustic Touch',
    description:
      'Immersing into the disciplined world of Western classical harmony from an early age. Discovering that the piano is far more than an instrument—it is an infinite medium of emotional nuance, dynamic control, and poetic storytelling.',
    quote: 'Discipline, ear training, and a profound reverence for classical masters.',
    icon: Music,
  },
  {
    yearOrEra: 'Conservatory Studies',
    tag: 'Classical Rigour',
    title: 'The Delhi School of Music',
    description:
      'Receiving formal classical training under dedicated mentors at the Delhi School of Music. Rigorous study encompassing baroque contrapuntal voice-leading, classical sonata architecture, and romantic expressive phrasing.',
    quote: 'Refining virtuosic precision, touch sensitivity, and harmonic maturity.',
    icon: GraduationCap,
  },
  {
    yearOrEra: 'Diploma & Laureate',
    tag: 'International Recognition',
    title: 'ATCL Trinity College London',
    description:
      'Achieving the prestigious Associate of Trinity College London (ATCL) Diploma as one of the youngest female pianists in the region. Further distinction followed with top prizes and championship victories across state and national instrumental competitions.',
    quote: 'Youth virtuosity recognized by international classical examination boards.',
    icon: Award,
  },
  {
    yearOrEra: 'Distinguished Stages',
    tag: 'Concert Artistry',
    title: 'National Venues & Luxury Soirées',
    description:
      'Bringing the masterworks of Chopin, Beethoven, Liszt, and Debussy to celebrated cultural institutions and distinguished gatherings—including Manekshaw Centre Delhi, Bharat Bhawan Bhopal, The Oberoi Sukhvilas, Mercedes-Benz showcases, and Glen Grant / Royal Stag galas.',
    quote: 'Transforming iconic spaces through evocative, live grand piano melodies.',
    icon: Sparkles,
  },
  {
    yearOrEra: 'Artistic Association',
    tag: 'Brand Collaboration',
    title: 'Yamaha Piano Product Specialist Artist',
    description:
      'An association with Yamaha that celebrates a deep connection with piano artistry, musical expression, and the world of Yamaha pianos—showcasing the instrument’s tonal depth and expressive range.',
    quote: 'Celebrating piano craftsmanship and expressive artistry.',
    icon: Music,
  },
];

export function MyJourney() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll tracking across the timeline section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 70%'],
  });

  // Smooth line draw height: maps scroll progress to 0% -> 100%
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section id="my-journey" className="section-pad bg-warm-black relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute right-0 top-1/4 w-[500px] h-[500px] rounded-full bg-gold/[0.015] blur-[150px] pointer-events-none" />
      <div className="absolute left-0 bottom-1/4 w-[500px] h-[500px] rounded-full bg-gold/[0.01] blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 md:mb-20">
          <SectionHeading
            eyebrow="My Journey"
            heading="A Life Shaped by Melody"
            center
          />
          <p className="font-jost text-muted text-base md:text-lg leading-relaxed font-light mt-4">
            The unfolding narrative of dedication, passion, and artistic evolution—from early classical studies to performing at celebrated national stages.
          </p>
        </div>

        {/* ── CONTINUOUS VERTICAL TIMELINE ── */}
        <div ref={containerRef} className="relative max-w-5xl mx-auto py-8">

          {/* Background Timeline Track (Subtle guide line) */}
          <div
            className="absolute top-0 bottom-0 w-px bg-gold/15 left-6 md:left-1/2 -translate-x-1/2 pointer-events-none"
            aria-hidden="true"
          />

          {/* Dynamic Scroll-Drawn Timeline Line (Draws progressively as user scrolls) */}
          <motion.div
            style={{ height: lineHeight }}
            className="absolute top-0 w-[2px] bg-gradient-to-b from-gold via-gold-light to-gold left-6 md:left-1/2 -translate-x-1/2 origin-top z-10 pointer-events-none shadow-[0_0_12px_rgba(201,168,76,0.6)]"
            aria-hidden="true"
          />

          {/* Timeline Milestones */}
          <div className="space-y-16 md:space-y-24">
            {MILESTONES.map((milestone, index) => (
              <TimelineItem
                key={milestone.title}
                milestone={milestone}
                index={index}
                isEven={index % 2 === 1}
              />
            ))}
          </div>

          {/* Decorative Terminal Point */}
          <div className="flex justify-center mt-12 md:mt-16 relative z-10">
            <div className="w-2.5 h-2.5 rounded-full bg-gold border-2 border-warm-black shadow-[0_0_10px_rgba(201,168,76,0.8)]" />
          </div>

        </div>

      </div>
    </section>
  );
}

// Individual Milestone Row Component with scroll-into-view triggers
function TimelineItem({ milestone, isEven }: { milestone: TimelineMilestone; index?: number; isEven: boolean }) {
  const itemRef = useRef<HTMLDivElement>(null);
  const inView = useInView(itemRef, { once: true, margin: '-10% 0px -10% 0px' });
  const IconComponent = milestone.icon;

  return (
    <div
      ref={itemRef}
      className="relative flex flex-col md:flex-row items-start md:items-center w-full"
    >
      {/* ── TIMELINE CENTER NODE ── */}
      <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-onyx border-2 border-gold flex items-center justify-center shadow-lg shadow-gold/20"
        >
          <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
        </motion.div>
      </div>

      {/* ── LEFT SIDE (Desktop: Milestone Content if odd, Year/Era if even) ── */}
      <div
        className={`w-full md:w-1/2 pl-16 md:pl-0 ${
          isEven
            ? 'md:pr-16 md:text-right flex flex-col md:items-end order-1'
            : 'md:pr-16 md:text-right flex flex-col md:items-end order-1'
        }`}
      >
        {!isEven ? (
          // Content on Left for Odd Items (Desktop)
          <MilestoneContent milestone={milestone} inView={inView} alignRight={true} />
        ) : (
          // Era & Tag on Left for Even Items (Desktop)
          <MilestoneMetadata milestone={milestone} inView={inView} alignRight={true} />
        )}
      </div>

      {/* ── RIGHT SIDE (Desktop: Year/Era if odd, Milestone Content if even) ── */}
      <div
        className={`w-full md:w-1/2 pl-16 md:pl-16 ${
          isEven
            ? 'flex flex-col items-start order-2 mt-4 md:mt-0'
            : 'flex flex-col items-start order-2 mt-4 md:mt-0'
        }`}
      >
        {!isEven ? (
          // Era & Tag on Right for Odd Items (Desktop)
          <MilestoneMetadata milestone={milestone} inView={inView} alignRight={false} />
        ) : (
          // Content on Right for Even Items (Desktop)
          <MilestoneContent milestone={milestone} inView={inView} alignRight={false} />
        )}
      </div>
    </div>
  );
}

// Milestone Content Block (Title, Description, Quote) - Minimal, Elegant, Card-Free
function MilestoneContent({
  milestone,
  inView,
  alignRight,
}: {
  milestone: TimelineMilestone;
  inView: boolean;
  alignRight: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: alignRight ? -30 : 30, y: 15 }}
      animate={inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: alignRight ? -30 : 30, y: 15 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`max-w-lg ${alignRight ? 'md:text-right' : 'text-left'}`}
    >
      {/* Mobile-only date label */}
      <div className="md:hidden mb-2">
        <span className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold font-medium">
          {milestone.yearOrEra}
        </span>
      </div>

      {/* Milestone Title */}
      <h3 className="font-cormorant text-2xl sm:text-3xl lg:text-4xl text-ivory font-light leading-snug mb-3">
        {milestone.title}
      </h3>

      {/* Milestone Description */}
      <p className="font-jost text-xs sm:text-sm md:text-base text-muted leading-relaxed font-light mb-4">
        {milestone.description}
      </p>

      {/* Elegant Italic Quote Accent */}
      {milestone.quote && (
        <div
          className={`flex items-center gap-2 pt-2 ${
            alignRight ? 'md:justify-end' : 'justify-start'
          }`}
        >
          <div className="w-6 h-px bg-gold/40 flex-shrink-0" />
          <p className="font-cormorant text-sm sm:text-base text-gold/90 italic font-light">
            &ldquo;{milestone.quote}&rdquo;
          </p>
        </div>
      )}
    </motion.div>
  );
}

// Milestone Metadata Block (Year, Era, Sub-Tag) - Minimal and Typographically Distinct
function MilestoneMetadata({
  milestone,
  inView,
  alignRight,
}: {
  milestone: TimelineMilestone;
  inView: boolean;
  alignRight: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: alignRight ? -20 : 20 }}
      animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: alignRight ? -20 : 20 }}
      transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
      className={`hidden md:block max-w-xs ${alignRight ? 'text-right' : 'text-left'}`}
    >
      <span className="font-cormorant text-3xl sm:text-4xl text-gold font-light tracking-wide block mb-1">
        {milestone.yearOrEra}
      </span>
      <span className="font-jost text-[10px] uppercase tracking-[0.3em] text-muted/80 block">
        {milestone.tag}
      </span>
    </motion.div>
  );
}
