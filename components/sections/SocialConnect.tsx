'use client';
import { Instagram, MessageCircle, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants/site';

export function SocialConnect() {
  const channels = [
    {
      name: 'Instagram',
      handle: '@anubhuti_piano',
      url: SITE_CONFIG.social.instagram,
      description: 'Follow recital highlights, rehearsal clips, and upcoming performance dates',
      icon: Instagram,
      ariaLabel: 'Follow Anubhuti Agnihotri on Instagram',
    },
    {
      name: 'WhatsApp',
      handle: 'Direct Inquiries',
      url: SITE_CONFIG.social.whatsapp,
      description: 'Instant response for event reservations, dates, and concert bookings',
      icon: MessageCircle,
      ariaLabel: 'Connect with Anubhuti on WhatsApp',
    },
    {
      name: 'Email',
      handle: SITE_CONFIG.email,
      url: `mailto:${SITE_CONFIG.email}`,
      description: 'Official communications, performance contracts, and private inquiries',
      icon: Mail,
      ariaLabel: 'Email Anubhuti Agnihotri',
    },
  ];

  return (
    <section className="section-pad bg-warm-black border-t border-gold/10 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-5xl text-center">
        <span className="font-jost text-xs uppercase tracking-[0.25em] text-gold block mb-3">
          Stay Connected
        </span>
        <h2 className="font-cormorant text-4xl sm:text-5xl text-ivory font-light mb-6">
          Follow the Musical Journey
        </h2>
        <div className="w-16 h-px bg-gold/40 mx-auto mb-12" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <a
                key={ch.name}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ch.ariaLabel}
                className="p-8 bg-onyx border border-gold/15 hover:border-gold/50 transition-all duration-300 flex flex-col items-center text-center group"
              >
                <div className="w-12 h-12 rounded-full border border-gold/25 flex items-center justify-center text-gold bg-gold/5 group-hover:bg-gold/15 group-hover:border-gold transition-colors mb-5">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-cormorant text-2xl text-ivory font-light mb-1 group-hover:text-gold-light transition-colors">
                  {ch.name}
                </h3>
                <span className="font-jost text-xs text-gold/80 tracking-wider mb-3 block">
                  {ch.handle}
                </span>
                <p className="font-jost text-xs text-muted leading-relaxed font-light">
                  {ch.description}
                </p>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
