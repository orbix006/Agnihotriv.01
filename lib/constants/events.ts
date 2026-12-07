// Responsibility: Data model and default events for Anubhuti Agnihotri
export interface EventItem {
  id: string;
  name: string;
  description: string;
  bulletPoints: string[];
  image?: string | null;
  dateOrInfo?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'corporate-events',
    name: 'Corporate Galas & Leadership Summits',
    description:
      'Prestigious grand piano performances tailored to elevate annual summits, high-stakes banquets, executive dinners, and award ceremonies with sophisticated classical acoustics.',
    bulletPoints: [
      'Welcome receptions and keynote preludes',
      'Curated classical and refined crossover repertoire',
      'Digital grand piano sound and staging included',
      'Flawless professional etiquette and punctuality',
    ],
    image: '/images/artist/anubhuti-piano-staircase.jpg',
    dateOrInfo: 'Available Nationwide & Internationally',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'luxury-hotel-soirees',
    name: 'Luxury Hotel & Resort Soirées',
    description:
      'Ambient classical recitals for five-star hotels, luxury resort evenings, fine dining galas, and VIP hospitality showcases, tailored specifically to the acoustic ambience of the space.',
    bulletPoints: [
      'Tailored sets for grand lobbies, lounges, and courtyards',
      'Timeless European masters (Chopin, Debussy, Liszt)',
      'Acoustic balance tuned specifically to the space',
      'Experience at luxury venues like The Oberoi Sukhvilas',
    ],
    image: '/images/artist/anubhuti-candlelight-recital.jpg',
    dateOrInfo: 'Residency & Bespoke Evening Bookings',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'private-celebrations',
    name: 'Private Celebrations & Salon Gatherings',
    description:
      'Intimate acoustic piano artistry for milestone birthdays, anniversary dinners, art collector evenings, and exclusive salon gatherings in heritage properties and private residences.',
    bulletPoints: [
      'Intimate, emotionally captivating music curated for guests',
      'Personalized repertoire requests upon advance notice',
      'Unobtrusive setup fitting elegant residences',
      'Memorable, bespoke artistic ambiance',
    ],
    image: '/images/artist/anubhuti-portrait-recital.jpg',
    dateOrInfo: 'Curated Intimate Performances',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'cultural-festivals',
    name: 'Cultural Evenings & Prestigious Auditoriums',
    description:
      'Formal classical solo recitals and multi-disciplinary collaborations for cultural institutions, literature festivals, and arts societies celebrating classical virtuosity.',
    bulletPoints: [
      'Full solo recital programs with program notes',
      'Virtuosic classical repertoire and ATCL diploma works',
      'Engaging stage presence and artist introduction',
      'Past performances at Bharat Bhawan & Manekshaw Centre',
    ],
    image: '/images/artist/anubhuti-grand-recital.jpg',
    dateOrInfo: 'State & Cultural Venues',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'brand-launches',
    name: 'Brand Launches & VIP Showcases',
    description:
      'Bespoke musical experiences designed for luxury product launches, high-end automobile reveals, watchmakers, and premium fashion events reflecting brand prestige.',
    bulletPoints: [
      'Sleek aesthetic matching premium brand identity',
      'Custom timed cues and entrance compositions',
      'Digital grand piano with impeccable visual presence',
      'Experience with Mercedes-Benz, Glen Grant & Royal Stag',
    ],
    image: '/images/hero/piano-hands.jpg',
    dateOrInfo: 'Custom Production Cues Included',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'wedding-recitals',
    name: 'Intimate Wedding Recitals & Receptions',
    description:
      'Romantic classical melodies and elegant arrangements setting a transcendent emotional atmosphere for cocktail receptions, ceremony entrances, and celebratory dinners.',
    bulletPoints: [
      'Emotional entrance and ceremony prelude music',
      'Bespoke arrangements of couple’s meaningful pieces',
      'Discreet volume tuned for natural guest conversation',
      'Acoustic grandeur with complete electronic amplification',
    ],
    image: '/images/hero/piano-stage.jpg',
    dateOrInfo: 'Bespoke Wedding Engagements',
    isActive: true,
    sortOrder: 6,
  },
];
