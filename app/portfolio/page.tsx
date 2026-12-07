import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { PerformancePortfolio } from '@/components/sections/PerformancePortfolio';
import { EventBookings } from '@/components/sections/EventBookings';
import { Footer } from '@/components/layout/Footer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Performances & Stages | Anubhuti Agnihotri',
  description:
    'Explore the performance stages, venues, and recitals of classical pianist Anubhuti Agnihotri across India.',
};

export default function PortfolioPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero banner */}
        <section className="relative pt-44 pb-20 bg-onyx overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-onyx via-warm-black/70 to-onyx" />
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{ right: '7%', background: 'linear-gradient(to bottom, transparent, rgba(201,168,76,0.15) 50%, transparent)' }}
          />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <span className="font-jost text-xs uppercase tracking-[0.25em] text-gold block mb-4">
              Concert Stages
            </span>
            <h1 className="font-cormorant text-5xl md:text-7xl lg:text-8xl text-ivory leading-tight mb-6 font-light">
              Performance <em className="text-gold italic font-normal">Portfolio</em>
            </h1>
            <div className="w-24 h-px bg-gold/40 mx-auto mb-8" />
            <p className="font-jost text-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-light">
              A curated retrospective of prestigious concert halls, state auditoriums, luxury resorts, and high-profile brand showcases.
            </p>
          </div>
        </section>

        {/* Filterable portfolio grid */}
        <PerformancePortfolio />

        {/* Bookings Strip */}
        <EventBookings />
      </main>
      <Footer />
    </>
  );
}
