// Responsibility: Venues and performance showcases for Anubhuti Agnihotri
export interface PerformanceVenue {
  id: string;
  title: string;
  slug: string;
  category: string;
  venueName: string;
  location: string;
  date?: string;
  description: string;
  coverImage: string;
  tags: string[];
  featured: boolean;
  repertoireHighlight?: string;
}

export const PROJECTS: any[] = [
  {
    id: '1',
    title: 'Gala Recital at Manekshaw Centre',
    slug: 'manekshaw-centre-delhi',
    category: 'prestigious-venues',
    venueName: 'Manekshaw Centre',
    location: 'New Delhi',
    description:
      'An evening of grand classical sonatas and romantic masterworks performed before distinguished state guests and music connoisseurs in the prestigious auditorium of Manekshaw Centre.',
    coverImage: 'https://images.unsplash.com/photo-1520523839898-507121c7a7bd?auto=format&fit=crop&w=1600&q=85',
    tags: ['Chopin', 'Beethoven', 'Symphonic Hall', 'Solo Recital'],
    client: 'Distinguished State & Military Dignitaries',
    year: 2024,
    featured: true,
    repertoireHighlight: 'Beethoven Moonlight Sonata & Chopin Nocturnes',
  },
  {
    id: '2',
    title: 'Cultural Evening at Bharat Bhawan',
    slug: 'bharat-bhawan-bhopal',
    category: 'cultural-festivals',
    venueName: 'Bharat Bhawan',
    location: 'Bhopal',
    description:
      'A multi-arts festival performance celebrating the richness of Western classical piano tradition amidst India’s iconic cultural hub of fine arts.',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1600&q=85',
    tags: ['Debussy', 'Liszt', 'Cultural Centre', 'Arts Festival'],
    client: 'Bharat Bhawan Trust & Art Connoisseurs',
    year: 2024,
    featured: true,
    repertoireHighlight: 'Debussy Suite bergamasque & Liszt Liebestraum',
  },
  {
    id: '3',
    title: 'Luxury Evenings with Mercedes-Benz',
    slug: 'mercedes-benz-private-showcase',
    category: 'luxury-galas',
    venueName: 'Mercedes-Benz Exclusive Showcase',
    location: 'Delhi NCR',
    description:
      'A refined musical atmosphere accompanying the launch of flagship luxury automobiles, harmonizing modern engineering elegance with classical virtuosity.',
    coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=85',
    tags: ['Brand Launch', 'Luxury Automobiles', 'Grand Piano', 'Bespoke Sets'],
    client: 'Mercedes-Benz India',
    year: 2024,
    featured: true,
    repertoireHighlight: 'Contemporary Classical & Romantic Arrangements',
  },
  {
    id: '4',
    title: 'Royal Heritage Gala at The Oberoi Sukhvilas',
    slug: 'the-oberoi-sukhvilas-recital',
    category: 'luxury-galas',
    venueName: 'The Oberoi Sukhvilas Spa Resort',
    location: 'New Chandigarh',
    description:
      'Grand piano performance nestled within the tranquil courtyards of The Oberoi Sukhvilas, serenading distinguished international guests at an exclusive luxury retreat.',
    coverImage: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1600&q=85',
    tags: ['The Oberoi', 'Private Retreat', 'Ambient Grand', 'VIP Soirée'],
    client: 'The Oberoi Luxury Hotels',
    year: 2023,
    featured: true,
    repertoireHighlight: 'Chopin Waltzes, Satie & Impressionist Repertoire',
  },
  {
    id: '5',
    title: 'Exclusive Evenings with Glen Grant & Royal Stag',
    slug: 'glen-grant-royal-stag-events',
    category: 'brand-collaborations',
    venueName: 'Single Malt & Spirits Connoisseurs Gala',
    location: 'Delhi & Mumbai',
    description:
      'Intimate acoustic piano performances curated for exclusive single malt tasting soirees, providing sophisticated melodic warmth to high-profile gatherings.',
    coverImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1600&q=85',
    tags: ['Pernod Ricard / Campari Group', 'Private Tasting', 'Lounge Piano'],
    client: 'Glen Grant & Royal Stag Barrels',
    year: 2024,
    featured: false,
    repertoireHighlight: 'Jazz-Infused Classical & Romantic Ballades',
  },
  {
    id: '6',
    title: 'Delhi School of Music Honors & Laureate Recitals',
    slug: 'delhi-school-of-music-laureates',
    category: 'prestigious-venues',
    venueName: 'Delhi School of Music Hall',
    location: 'New Delhi',
    description:
      'Celebratory recitals marking graduation, ATCL Trinity honors, and championship victories across prominent national classical instrumental competitions.',
    coverImage: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1600&q=85',
    tags: ['Trinity College London', 'ATCL Diploma', 'Laureate Performance'],
    client: 'Delhi School of Music / Trinity Guildhall',
    year: 2023,
    featured: false,
    repertoireHighlight: 'Rachmaninoff, Bach & Classical Sonatas',
  },
];
