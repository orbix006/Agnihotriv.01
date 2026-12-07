export interface PerformanceTrack {
  id: string;
  title: string;
  composer: string;
  genre: string;
  duration: string;
  description: string;
  audioUrl?: string;
  videoUrl?: string;
  coverImage: string;
  featured?: boolean;
}

export const PERFORMANCE_TRACKS: PerformanceTrack[] = [
  {
    id: 'track-1',
    title: 'Clair de Lune',
    composer: 'Claude Debussy',
    genre: 'Impressionist',
    duration: '5:12',
    description: 'An evocative, delicate interpretation capturing the moonlit serenity and harmonic poetry of Debussy’s Suite bergamasque.',
    videoUrl: 'https://www.youtube.com/embed/WNcsUNKlAKw',
    coverImage: 'https://images.unsplash.com/photo-1520523839898-507121c7a7bd?auto=format&fit=crop&w=1200&q=80',
    featured: true,
  },
  {
    id: 'track-2',
    title: 'Nocturne in C-sharp minor, Op. posth.',
    composer: 'Frédéric Chopin',
    genre: 'Romantic',
    duration: '4:28',
    description: 'Performed with expressive rubato and emotional depth, evoking Chopin’s profound melancholic elegance and expressive lyricism.',
    videoUrl: 'https://www.youtube.com/embed/kzTQ49ez4OE',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    featured: true,
  },
  {
    id: 'track-3',
    title: 'Moonlight Sonata, 1st & 3rd Movement',
    composer: 'Ludwig van Beethoven',
    genre: 'Classical',
    duration: '6:45',
    description: 'From the hypnotic adagio sostenuto to the turbulent tempest of presto agitato, showcasing technical precision and dramatic command.',
    videoUrl: 'https://www.youtube.com/embed/4Tr0otuiQuU',
    coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    featured: true,
  },
  {
    id: 'track-4',
    title: 'Liebestraum No. 3 in A-flat major',
    composer: 'Franz Liszt',
    genre: 'Romantic',
    duration: '4:45',
    description: 'A romantic tour de force balancing lyrical cantabile lines with virtuosic cadenzas, expressing love through pure melodic beauty.',
    videoUrl: 'https://www.youtube.com/embed/ubVVSWHkXxY',
    coverImage: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1200&q=80',
    featured: true,
  },
  {
    id: 'track-5',
    title: 'Prelude in C-sharp minor, Op. 3 No. 2',
    composer: 'Sergei Rachmaninoff',
    genre: 'Late Romantic',
    duration: '4:15',
    description: 'Thunderous, bell-like chords coupled with brooding intensity, illustrating powerful dynamic range and resonant acoustics.',
    videoUrl: 'https://www.youtube.com/embed/wXQCPAKN65Y',
    coverImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80',
    featured: false,
  },
  {
    id: 'track-6',
    title: 'Gymnopédie No. 1',
    composer: 'Erik Satie',
    genre: 'Minimalist / Avant-Garde',
    duration: '3:30',
    description: 'A meditative, ethereal piece performed for exclusive luxury ambient evenings, offering understated grace and atmospheric calm.',
    videoUrl: 'https://www.youtube.com/embed/S-Xm7s9eGxU',
    coverImage: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80',
    featured: false,
  },
];
