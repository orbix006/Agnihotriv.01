// Responsibility: Event types & booking offerings for Anubhuti Agnihotri
export interface EventBookingService {
  id: string;
  title: string;
  slug: string;
  description: string;
  iconName: string;
  features: string[];
  startingPrice?: string | null;
  feeNotice?: string;
}

export const SERVICES: EventBookingService[] = [
  {
    id: '1',
    title: 'Corporate Events & Summits',
    slug: 'corporate-events',
    description:
      'Prestigious grand piano performances tailored to elevate annual summits, high-stakes banquets, and executive leadership dinners.',
    iconName: 'Award',
    features: [
      'Welcome receptions and keynote preludes',
      'Curated classical and refined crossover repertoire',
      'Digital grand piano sound and staging included',
      'Flawless professional etiquette and punctuality',
    ],
  },
  {
    id: '2',
    title: 'Luxury Hotel & Resort Soirées',
    slug: 'luxury-hotel-events',
    description:
      'Ambient classical recitals for five-star hotels, luxury resort evenings, fine dining galas, and VIP hospitality showcases.',
    iconName: 'Sparkles',
    features: [
      'Tailored sets for grand lobbies, lounges and courtyards',
      'Timeless European masters (Chopin, Debussy, Liszt)',
      'Acoustic balance tuned specifically to the space',
      'Experience at luxury venues like The Oberoi Sukhvilas',
    ],
  },
  {
    id: '3',
    title: 'Private Celebrations & Soirées',
    slug: 'private-celebrations',
    description:
      'Intimate acoustic piano artistry for milestone birthdays, anniversary dinners, art collector evenings, and exclusive salon gatherings.',
    iconName: 'Heart',
    features: [
      'Intimate, emotionally captivating music curated for guests',
      'Personalized repertoire requests upon advance notice',
      'Unobtrusive setup fitting elegant residences',
      'Memorable, bespoke artistic ambiance',
    ],
  },
  {
    id: '4',
    title: 'Cultural Evenings & Festivals',
    slug: 'cultural-evenings',
    description:
      'Formal classical solo recitals and multi-disciplinary collaborations for cultural institutions, literature fests, and arts societies.',
    iconName: 'Music',
    features: [
      'Full solo recital programs with program notes',
      'Virtuosic classical repertoire and ATCL diploma works',
      'Engaging stage presence and artist introduction',
      'Past performances at Bharat Bhawan & Manekshaw Centre',
    ],
  },
  {
    id: '5',
    title: 'Brand Launches & VIP Gatherings',
    slug: 'brand-launches',
    description:
      'Bespoke musical experiences designed for luxury product launches, high-end automobile reveals, watchmakers, and premium fashion events.',
    iconName: 'Crown',
    features: [
      'Sleek aesthetic matching premium brand identity',
      'Custom timed cues and entrance compositions',
      'Digital grand piano with impeccable visual presence',
      'Collaborations with brands like Mercedes and Glen Grant',
    ],
  },
  {
    id: '6',
    title: 'Wedding Functions & Ceremonies',
    slug: 'wedding-functions',
    description:
      'Sophisticated piano melodies to accompany cocktail soirees, ceremonial walks, cocktail dinners, and high-end wedding receptions.',
    iconName: 'GlassWater',
    features: [
      'Romantic classical melodies and classical adaptations',
      'Seamless coordination with event planners & sound engineers',
      'Flawless tone and elegant artist attire',
      'Transparent pricing inclusive of digital grand piano',
    ],
  },
];
