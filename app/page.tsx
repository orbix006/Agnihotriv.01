import nextDynamic from 'next/dynamic';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { PhotoGallerySlider } from '@/components/sections/PhotoGallerySlider';
import { PerformancePortfolio } from '@/components/sections/PerformancePortfolio';
import { EventBookings } from '@/components/sections/EventBookings';
import { MyJourney } from '@/components/sections/MyJourney';
import { MilestonesExcellence } from '@/components/sections/MusicalJourney';
import { MusicalUniverse } from '@/components/sections/MusicalUniverse';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';

const EntryEnquiryModal = nextDynamic(
  () => import('@/components/ui/EntryEnquiryModal').then((m) => m.EntryEnquiryModal),
  { ssr: false }
);

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Anubhuti Agnihotri | Classical Pianist & Performing Artist',
  description:
    'Official portfolio of Anubhuti Agnihotri — Youngest female ATCL-grade classical pianist from Trinity College London. Available for prestigious galas, luxury hotels, and private recitals.',
};

export default function Home() {
  return (
    <>
      {/* 1. Header */}
      <Navbar />
      
      <main>
        {/* 2. Hero Section */}
        <Hero />

        {/* 3. About Me */}
        <About />

        {/* 3.5 Photo Gallery Slider */}
        <PhotoGallerySlider />

        {/* 4. Portfolio / Performances */}
        <PerformancePortfolio />

        {/* 4.5 Our Musical Universe */}
        <MusicalUniverse />

        {/* 5. Events */}
        <EventBookings />

        {/* 6. My Journey */}
        <MyJourney />

        {/* 7. Milestones & Excellence */}
        <MilestonesExcellence />

        {/* 8. Booking Enquiry Form / Contact Us */}
        <Contact />
      </main>

      {/* 9. Footer */}
      <Footer />

      {/* Website Entry Pop-Up Enquiry Modal */}
      <EntryEnquiryModal />
    </>
  );
}
