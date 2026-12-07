// Responsibility: Static testimonial data for Anubhuti Agnihotri
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  rating: number;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    quote:
      'Anubhuti completely transformed the atmosphere of our evening. The elegance of her touch, the emotional depth of the classical repertoire — it exceeded every expectation.',
    name: 'Alexandra Chen',
    role: 'CEO',
    company: 'Luminary Gems',
    rating: 5,
  },
  {
    id: '2',
    quote:
      'Experiencing Anubhuti live was an absolute privilege. Her musical precision and stage presence captured the audience completely. Truly world-class artistry.',
    name: 'Marcus Williams',
    role: 'Founder',
    company: 'Verde Organics',
    rating: 5,
  },
  {
    id: '3',
    quote:
      "The new website has completely elevated our studio's reputation. Clients consistently mention it as the reason they chose us over competitors. Phenomenal ROI.",
    name: 'Isabella Torres',
    role: 'Principal Architect',
    company: 'Apex Studio',
    rating: 5,
  },
  {
    id: '4',
    quote:
      'From the initial consultation to the final performance, Anubhuti was exceptionally professional, poised, and deeply committed to artistic excellence.',
    name: 'James Hartley',
    role: 'Director',
    company: 'Meridian Partners',
    rating: 5,
  },
  {
    id: '5',
    quote:
      'The level of craft and musical nuance Anubhuti brings to every note is extraordinary. Her performance elevated our event into an unforgettable cultural highlight.',
    name: 'Sofia Laurent',
    role: 'CMO',
    company: 'Solstice Wellness',
    rating: 5,
  },
];

export const BLOG_POSTS = [
  {
    id: '1',
    title: 'The Psychology of Luxury Web Design',
    slug: 'psychology-luxury-web-design',
    excerpt:
      'How premium brands use typography, whitespace, and motion to signal quality and drive trust before a single word is read.',
    coverImage: 'https://picsum.photos/seed/blog1/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-11-12',
    tags: ['Design', 'Psychology', 'Luxury'],
    readTime: 6,
  },
  {
    id: '2',
    title: 'Why Your Website Speed Is Killing Your Conversions',
    slug: 'website-speed-conversions',
    excerpt:
      'A 1-second delay in page response causes a 7% reduction in conversions. Here is how we tackle performance at the code level.',
    coverImage: 'https://picsum.photos/seed/blog2/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-10-28',
    tags: ['Performance', 'Development', 'SEO'],
    readTime: 8,
  },
  {
    id: '3',
    title: 'Building Brand Trust Through Consistent Design Systems',
    slug: 'brand-trust-design-systems',
    excerpt:
      'Inconsistency is the silent killer of brand credibility. Learn how a solid design system protects your reputation at scale.',
    coverImage: 'https://picsum.photos/seed/blog3/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-10-05',
    tags: ['Branding', 'Design Systems', 'Strategy'],
    readTime: 5,
  },
  {
    id: '4',
    title: 'Next.js 14 App Router: Our Production Experience',
    slug: 'nextjs-14-app-router-production',
    excerpt:
      'After shipping 12 client projects with the App Router, here are the patterns that work, the pitfalls to avoid, and our go-to stack.',
    coverImage: 'https://picsum.photos/seed/blog4/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-09-18',
    tags: ['Next.js', 'Development', 'React'],
    readTime: 10,
  },
  {
    id: '5',
    title: 'The ROI of Premium Web Design',
    slug: 'roi-premium-web-design',
    excerpt:
      'Investing in premium design is not a cost — it is your highest-leverage marketing spend. The data behind the case for quality.',
    coverImage: 'https://picsum.photos/seed/blog5/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-09-02',
    tags: ['Business', 'Design', 'ROI'],
    readTime: 7,
  },
  {
    id: '6',
    title: 'Micro-Animations That Actually Improve UX',
    slug: 'micro-animations-ux',
    excerpt:
      'Not all motion is equal. The science-backed principles we use to decide when animation helps and when it hurts the user experience.',
    coverImage: 'https://picsum.photos/seed/blog6/800/500',
    author: { name: 'Anubhuti Editorial' },
    publishedAt: '2024-08-14',
    tags: ['Animation', 'UX', 'Framer Motion'],
    readTime: 6,
  },
];
