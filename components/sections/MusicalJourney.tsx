'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Award, Music, Sparkles, BookOpen, Trophy, Star } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

const MILESTONES = [
  {
    step: '01',
    icon: BookOpen,
    title: 'Delhi School of Music',
    subtitle: 'Rigorous Musical Education',
    description:
      'Cultivated classical technique, ear training, and harmonic mastery under esteemed faculty at one of India’s premier institutions for Western classical music.',
  },
  {
    step: '02',
    icon: Award,
    title: 'ATCL Grade Diploma',
    subtitle: 'Trinity College London',
    description:
      'Conferred the prestigious Associate of Trinity College London (ATCL) Diploma, demonstrating concert-level performance, artistry, and demanding classical repertoire.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Youngest Female Achiever',
    subtitle: 'Trinity College Honors',
    description:
      'Recognized as one of the youngest female pianists in the region to attain the ATCL grade, standing as a testament to youth virtuosity and unwavering commitment.',
  },
  {
    step: '04',
    icon: Trophy,
    title: 'Instrumental Laureate',
    subtitle: 'State & National Competitions',
    description:
      'Winner and top laureate across instrumental music competitions, earning critical acclaim from classical juries and fellow musicians alike.',
  },
  {
    step: '05',
    icon: Music,
    title: 'Prestigious Venues & Galas',
    subtitle: 'Concert Stages & Exclusive Soirées',
    description:
      'Commanded audiences at Manekshaw Centre, Bharat Bhawan, The Oberoi Sukhvilas, Mercedes-Benz galas, and bespoke luxury celebrations across India.',
  },
  {
    step: '06',
    icon: Star,
    title: 'Yamaha Piano Product Specialist Artist',
    subtitle: 'Official Brand Association',
    description:
      'Recognised as a Yamaha Piano Product Specialist Artist, reflecting a strong association with Yamaha and a passion for piano artistry, musical excellence and expression.',
  },
];

export function MilestonesExcellence() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} id="milestones" className="section-pad bg-onyx relative overflow-hidden">
      {/* Background radial atmosphere */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-gold/[0.015] blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <SectionHeading
            eyebrow="Milestones & Excellence"
            heading="A Standard of Musical Mastery"
            center
          />
          <p className="font-jost text-muted text-base md:text-lg leading-relaxed font-light mt-4">
            Key professional accolades, competitive victories, and artistic achievements marking Anubhuti Agnihotri’s distinguished career.
          </p>
        </div>

        {/* Milestone Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {MILESTONES.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.12 }}
                className="group relative p-8 md:p-10 bg-warm-black border border-gold/15 hover:border-gold/50 transition-all duration-500 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-cormorant text-2xl text-gold/40 group-hover:text-gold transition-colors">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-full border border-gold/20 flex items-center justify-center bg-gold/5 group-hover:bg-gold/10 group-hover:border-gold transition-colors duration-300">
                      <Icon className="w-4 h-4 text-gold" />
                    </div>
                  </div>

                  <span className="font-jost text-[10px] tracking-[0.25em] uppercase text-gold/80 block mb-2">
                    {item.subtitle}
                  </span>
                  <h3 className="font-cormorant text-2xl md:text-3xl text-ivory font-light mb-4 group-hover:text-gold-light transition-colors">
                    {item.title}
                  </h3>
                  <div className="w-12 h-px bg-gold/30 mb-6 group-hover:w-20 transition-all duration-300" />
                  <p className="font-jost text-sm text-muted leading-relaxed font-light">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-gold/5 flex items-center justify-between">
                  <span className="font-jost text-[9px] uppercase tracking-[0.3em] text-muted/60">
                    Artistic Milestone
                  </span>
                  <span className="w-2 h-2 rounded-full bg-gold/30 group-hover:bg-gold transition-colors" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

// Retain alias for backward compatibility
export const MusicalJourney = MilestonesExcellence;
