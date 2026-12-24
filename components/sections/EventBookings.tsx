'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

export interface PublicEventItem {
  id: string;
  name: string;
  description: string;
  bulletPoints: string[];
  image?: string;
  video?: string;
  mediaType?: 'image' | 'video';
}

export function EventBookings() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [events, setEvents] = useState<PublicEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Handle click on Enquire / Reserve button with smooth scrolling and pre-fill
  const handleEnquire = useCallback((e: React.MouseEvent<HTMLAnchorElement>, eventName: string) => {
    e.preventDefault();
    const encodedEvent = encodeURIComponent(eventName);
    const targetHash = `#contact?event=${encodedEvent}`;

    if (pathname === '/') {
      // Already on homepage: update hash without full reload, dispatch event and smoothly scroll
      window.history.pushState(null, '', `/#contact?event=${encodedEvent}`);
      window.dispatchEvent(new CustomEvent('select-event-enquiry', { detail: { eventName } }));
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // On another page: navigate to homepage with hash query
      router.push(`/${targetHash}`);
    }
  }, [pathname, router]);

  // Fetch dynamic events managed via admin panel
  useEffect(() => {
    let isMounted = true;
    async function loadEvents() {
      try {
        setLoading(true);
        const res = await fetch('/api/events', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && isMounted) {
            setEvents(json.data);
          }
        }
      } catch (err) {
        console.warn('Using default events data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section ref={ref} id="bookings" className="section-pad bg-warm-black relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute right-0 top-1/3 w-[600px] h-[600px] rounded-full bg-gold/[0.015] blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
          <SectionHeading
            eyebrow="Performance & Event Bookings"
            heading="Bring Music to Your Event"
            center
          />
        </div>

        {/* Elegant Performance Engagement Card */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto mb-10 md:mb-12 p-8 md:p-10 bg-onyx border border-gold/30 relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-center md:text-left">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold/10 border border-gold/30 text-gold font-jost text-[10px] tracking-[0.25em] uppercase mb-3">
                <Sparkles className="w-3 h-3" />
                <span>Performance Engagement</span>
              </div>
              <h3 className="font-cormorant text-3xl sm:text-4xl text-ivory font-light mb-2">
                Standard Performance Engagement
              </h3>
              <p className="font-jost text-muted text-sm sm:text-base font-light">
                Every booking is curated specifically to the venue’s acoustic ambience, including repertoire arrangement, staging consultation, a professional digital grand piano setup, and complete musical execution.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end flex-shrink-0">
              <a
                href={`/#contact?event=${encodeURIComponent('Standard Performance Engagement')}`}
                onClick={(e) => handleEnquire(e, 'Standard Performance Engagement')}
                className="px-8 py-3.5 bg-gold text-onyx font-jost text-[10px] tracking-[0.25em] uppercase font-medium hover:bg-gold-light transition-all duration-300 shadow-md inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Reserve Date</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Event Cards Grid or Empty State */}
        {loading ? (
          <div className="flex flex-wrap justify-center gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-onyx border border-gold/15 h-80 animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-onyx border border-gold/15 p-12 text-center max-w-2xl mx-auto">
            <p className="font-cormorant text-2xl text-ivory mb-2">
              Curated Event Experiences
            </p>
            <p className="font-jost text-xs sm:text-sm text-muted font-light">
              No event packages are currently published. Please check back soon or enquire below for bespoke bookings.
            </p>
          </div>
        ) : (
        <div className="flex flex-wrap justify-center gap-6 lg:gap-8">
          {events.map((event: PublicEventItem, index: number) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.35rem)] bg-onyx border border-gold/15 hover:border-gold/50 transition-all duration-500 flex flex-col justify-between overflow-hidden group shadow-lg"
            >
              {/* Optional Event Image or Video */}
              {event.video ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-warm-black">
                  <video
                    src={event.video}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : event.image ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-warm-black">
                  <Image
                    src={event.image}
                    alt={event.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 brightness-95 group-hover:brightness-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/20 to-transparent pointer-events-none" />
                </div>
              ) : null}

              <div className="p-6 sm:p-8 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-jost text-[10px] tracking-[0.3em] uppercase text-gold">
                      {`0${index + 1}`}
                    </span>
                  </div>

                  <h4 className="font-cormorant text-2xl text-ivory font-light group-hover:text-gold-light transition-colors mb-3 leading-snug">
                    {event.name}
                  </h4>
                  <p className="font-jost text-xs sm:text-sm text-muted leading-relaxed font-light mb-6">
                    {event.description}
                  </p>

                  {/* Bullet points / Highlights */}
                  {event.bulletPoints && event.bulletPoints.length > 0 && (
                    <ul className="space-y-2.5 pt-3 border-t border-gold/10 mb-6">
                      {event.bulletPoints.map((bullet: string, i: number) => (
                        <li key={i} className="flex items-start gap-2.5 font-jost text-xs text-muted/85">
                          <CheckCircle2 className="w-3.5 h-3.5 text-gold/80 flex-shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Enquire For This Event CTA - Scrolls to Booking Enquiry Form on homepage */}
                <div className="pt-4 border-t border-gold/10 flex items-center justify-between">
                  <a
                    href={`/#contact?event=${encodeURIComponent(event.name)}`}
                    onClick={(e) => handleEnquire(e, event.name)}
                    className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold hover:text-gold-light inline-flex items-center gap-2 group-hover:translate-x-1 transition-all cursor-pointer"
                  >
                    <span>Enquire For This Event</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        )}

      </div>
    </section>
  );
}
