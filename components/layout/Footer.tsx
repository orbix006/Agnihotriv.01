'use client';

import React from 'react';
import Link from 'next/link';
import { Instagram, Facebook, MessageCircle, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants/site';

// Clean, minimal custom X icon matching outline aesthetics
function XIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const FOOTER_NAV_LINKS = [
  { label: 'Home', href: '/#' },
  { label: 'About Us', href: '/#about' },
  { label: 'Portfolio', href: '/#portfolio' },
  { label: 'Contact Us', href: '/#contact' },
];

export function Footer() {
  return (
    <footer className="bg-onyx border-t border-gold/15 pt-16 pb-12 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Main Grid: Left side (Branding, Description, Socials) & Right side (Navigation Links & Email) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 pb-14">

          {/* LEFT SIDE: Brand Name, Tagline/Description, Social & Communication Icons */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col items-start text-left">
            {/* Artist Brand / Logo */}
            <Link
              href="/"
              className="group inline-block focus:outline-none mb-3"
              aria-label="Anubhuti Agnihotri Home"
            >
              <span className="font-cormorant text-2xl sm:text-3xl tracking-[0.2em] uppercase text-ivory font-light group-hover:text-gold transition-colors duration-300">
                Anubhuti <span className="font-normal italic text-gold">Agnihotri</span>
              </span>
            </Link>

            {/* Short descriptive text */}
            <p className="font-jost text-xs sm:text-sm text-muted font-light leading-relaxed max-w-md mb-8">
              {SITE_CONFIG.description}
            </p>

            {/* Social Media & Communication Icons */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Instagram */}
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Profile"
                className="w-10 h-10 rounded-full border border-gold/25 hover:border-gold bg-warm-black/60 hover:bg-gold/10 text-muted hover:text-gold flex items-center justify-center transition-all duration-300"
              >
                <Instagram className="w-4 h-4" />
              </a>

              {/* Facebook */}
              <a
                href={SITE_CONFIG.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Page"
                className="w-10 h-10 rounded-full border border-gold/25 hover:border-gold bg-warm-black/60 hover:bg-gold/10 text-muted hover:text-gold flex items-center justify-center transition-all duration-300"
              >
                <Facebook className="w-4 h-4" />
              </a>

              {/* X (Twitter) */}
              <a
                href={SITE_CONFIG.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (formerly Twitter)"
                className="w-10 h-10 rounded-full border border-gold/25 hover:border-gold bg-warm-black/60 hover:bg-gold/10 text-muted hover:text-gold flex items-center justify-center transition-all duration-300"
              >
                <XIcon className="w-3.5 h-3.5" />
              </a>

              {/* WhatsApp */}
              <a
                href={SITE_CONFIG.social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="w-10 h-10 rounded-full border border-gold/25 hover:border-gold bg-warm-black/60 hover:bg-gold/10 text-muted hover:text-gold flex items-center justify-center transition-all duration-300"
              >
                <MessageCircle className="w-4 h-4" />
              </a>

              {/* Email */}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                aria-label={`Email ${SITE_CONFIG.email}`}
                className="w-10 h-10 rounded-full border border-gold/25 hover:border-gold bg-warm-black/60 hover:bg-gold/10 text-muted hover:text-gold flex items-center justify-center transition-all duration-300"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* RIGHT SIDE: Navigation Column (Ordered: Home, About Us, Portfolio, Contact Us) & Direct Email Contact */}
          <div className="md:col-span-5 lg:col-span-4 flex flex-col md:items-start text-left md:pl-6 lg:pl-10">
            <span className="font-jost text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-gold font-medium mb-5">
              Navigation
            </span>

            <nav aria-label="Footer Navigation" className="flex flex-col space-y-3.5 mb-8">
              {FOOTER_NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="font-jost text-sm text-muted hover:text-gold transition-colors duration-300 tracking-wide font-light"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Direct Email Link */}
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-2.5 font-jost text-xs sm:text-sm text-gold hover:text-gold-light transition-colors duration-300"
            >
              <Mail className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span className="truncate">{SITE_CONFIG.email}</span>
            </a>
          </div>

        </div>

        {/* BOTTOM SECTION: Subtle Horizontal Divider & Centered Copyright */}
        <div className="pt-8 border-t border-gold/10 flex items-center justify-center text-center">
          <p className="font-jost text-xs text-muted/60 tracking-wider font-light">
            &copy; 2026 Anubhuti Agnihotri. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
