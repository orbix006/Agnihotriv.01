import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { EventBookings } from '@/components/sections/EventBookings';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Event Engagements & Bookings | Anubhuti Agnihotri',
  description:
    'Book classical pianist Anubhuti Agnihotri for corporate events, luxury hotel soirées, private celebrations, brand launches, and cultural evenings.',
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero banner */}
        <section className="relative pt-44 pb-20 bg-onyx overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-onyx via-warm-black/70 to-onyx" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <span className="font-jost text-xs uppercase tracking-[0.25em] text-gold block mb-4">
              Performance Services
            </span>
            <h1 className="font-cormorant text-5xl md:text-7xl lg:text-8xl text-ivory leading-tight mb-6 font-light">
              Event <em className="text-gold italic font-normal">Engagements</em>
            </h1>
            <div className="w-24 h-px bg-gold/40 mx-auto mb-6" />
            <p className="font-jost text-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-light">
              Transforming atmospheres with virtuosic grand piano artistry. ₹50,000 inclusive of digital grand piano.
            </p>
          </div>
        </section>

        {/* Event Bookings Component */}
        <EventBookings />

        {/* Contact Form */}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
