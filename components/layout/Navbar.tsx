'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, Instagram, MessageCircle, LayoutDashboard, LogOut, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_LINKS } from '@/lib/constants/navigation';
import { SITE_CONFIG } from '@/lib/constants/site';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { supabase } from '@/lib/supabase/client';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ email: string; name?: string; isAdmin: boolean } | null>(null);
  const [activeHash, setActiveHash] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    const syncUser = async (user: any) => {
      if (!user) {
        setAuthUser(null);
        return;
      }
      const { data: profile } = await (supabase.from('profiles' as any) as any)
        .select('role, is_active')
        .eq('id', user.id)
        .maybeSingle();

      const roleLower = (profile?.role || 'user').toLowerCase();
      const isAdmin =
        profile?.is_active !== false &&
        (roleLower === 'admin' || roleLower === 'super_admin');

      setAuthUser({
        email: user.email || '',
        name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Account',
        isAdmin,
      });
    };

    supabase.auth.getUser().then(({ data }) => syncUser(data?.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthUser(null);
    setProfileOpen(false);
    window.location.assign('/');
  };

  // Scroll detection for sticky header backdrop styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track active section hash on client
  useEffect(() => {
    const handleHashChange = () => {
      setActiveHash(window.location.hash);
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [pathname]);

  // Close mobile drawer on route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const isLinkActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' && !activeHash;
    }
    if (href.startsWith('/#')) {
      return pathname === '/' && activeHash === href.replace('/', '');
    }
    return pathname === href;
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out',
          scrolled
            ? 'bg-warm-black/95 dark:bg-onyx/90 backdrop-blur-md border-b border-gold/20 py-3.5 shadow-sm dark:shadow-2xl'
            : 'bg-gradient-to-b from-black/75 via-black/30 to-transparent dark:from-onyx/90 dark:via-onyx/30 dark:to-transparent py-5 sm:py-6'
        )}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Flex layout for spacious alignment without wrapping */}
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            
            {/* 1. LEFT SECTION – ARTIST BRAND */}
            <div className="flex items-center justify-start">
              <Link
                href="/"
                className="group inline-flex items-center gap-2.5 sm:gap-3 text-left focus:outline-none select-none"
                aria-label="Anubhuti Agnihotri Homepage"
              >
                <span className={cn(
                  'font-cormorant text-base sm:text-xl lg:text-2xl tracking-[0.12em] sm:tracking-[0.2em] uppercase font-light transition-colors duration-300 whitespace-nowrap',
                  scrolled ? 'text-ivory group-hover:text-gold' : 'text-white dark:text-ivory group-hover:text-gold'
                )}>
                  Anubhuti <span className="font-normal italic text-gold group-hover:text-gold-light transition-colors">Agnihotri</span>
                </span>
              </Link>
            </div>

            {/* 2. CENTER SECTION – NAVIGATION */}
            <nav className="hidden lg:flex items-center justify-center gap-5 xl:gap-8" aria-label="Primary Navigation">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      if (link.href.startsWith('/#')) {
                        const hash = link.href.replace('/', '');
                        setActiveHash(hash);
                        if (pathname === '/') {
                          e.preventDefault();
                          const target = document.getElementById(hash.slice(1));
                          if (target) {
                            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            window.history.replaceState(null, '', link.href);
                          }
                        }
                      } else {
                        setActiveHash('');
                      }
                    }}
                    className={cn(
                      'font-jost text-xs tracking-[0.2em] uppercase transition-all duration-300 relative py-1.5 whitespace-nowrap',
                      active
                        ? 'text-gold font-medium'
                        : scrolled
                        ? 'text-muted hover:text-ivory font-normal'
                        : 'text-white/90 dark:text-muted hover:text-white dark:hover:text-ivory font-normal'
                    )}
                  >
                    <span>{link.label}</span>
                    {/* Active / Hover underline animation */}
                    <span
                      className={cn(
                        'absolute bottom-0 left-0 h-px bg-gold transition-all duration-300',
                        active ? 'w-full' : 'w-0 hover:w-full group-hover:w-full'
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* 3. RIGHT SECTION – ACTIONS (Socials + Theme Switcher + Login + Mobile Toggle) */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-3 lg:gap-4 shrink-0">
              {/* Social Icons (Instagram & WhatsApp) */}
              <div className="flex items-center gap-1 sm:gap-2">
                <a
                  href="https://www.instagram.com/anubhuti_agnihotri_?avpt=YzBpMXhkcnU5dTQ0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Profile"
                  className={cn(
                    'p-1.5 transition-colors duration-300',
                    scrolled
                      ? 'text-ivory/80 hover:text-gold'
                      : 'text-white/90 dark:text-ivory/80 hover:text-gold'
                  )}
                >
                  <Instagram className="w-4 h-4" />
                </a>

                <a
                  href={SITE_CONFIG.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  className={cn(
                    'p-1.5 transition-colors duration-300',
                    scrolled
                      ? 'text-ivory/80 hover:text-gold'
                      : 'text-white/90 dark:text-ivory/80 hover:text-gold'
                  )}
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>

              {/* Theme Switcher */}
              <div className="flex items-center">
                <ThemeToggle />
              </div>

              {/* Login Button (when logged out) OR Profile Icon + Dropdown (when logged in) */}
              {!authUser ? (
                <Link
                  href="/auth/login"
                  className={cn(
                    'inline-flex items-center gap-2 font-jost text-xs tracking-[0.2em] uppercase px-3 sm:px-4 py-2 border rounded transition-all duration-300 group',
                    scrolled
                      ? 'border-gold/30 hover:border-gold text-ivory hover:text-gold bg-onyx/50 hover:bg-gold/10'
                      : 'border-white/30 dark:border-gold/30 hover:border-gold text-white dark:text-ivory hover:text-gold bg-black/30 dark:bg-onyx/50 hover:bg-gold/10'
                  )}
                  aria-label="Account Login"
                >
                  <LogIn className="w-3.5 h-3.5 text-gold/80 group-hover:text-gold transition-colors" />
                  <span className="hidden sm:inline">Login</span>
                </Link>
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className={cn(
                      'inline-flex items-center justify-center p-2 border rounded transition-all duration-300 group',
                      scrolled
                        ? 'border-gold/30 hover:border-gold text-ivory hover:text-gold bg-onyx/50 hover:bg-gold/10'
                        : 'border-white/30 dark:border-gold/30 hover:border-gold text-white dark:text-ivory hover:text-gold bg-black/30 dark:bg-onyx/50 hover:bg-gold/10'
                    )}
                    aria-label="Account Menu"
                  >
                    <User className="w-4 h-4 text-gold/80 group-hover:text-gold transition-colors" />
                  </button>

                  {profileOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setProfileOpen(false)}
                      />
                      <div className="absolute right-0 mt-3 w-60 bg-warm-black border border-gold/25 rounded-xl shadow-2xl py-2 z-50">
                        <div className="px-4 py-2.5 border-b border-gold/10">
                          <p className="text-xs font-medium text-ivory truncate">{authUser.name}</p>
                          <p className="text-[11px] text-muted truncate">{authUser.email}</p>
                        </div>
                        {authUser.isAdmin && (
                          <Link
                            href="/admin/dashboard"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-ivory hover:text-gold hover:bg-gold/5 transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-gold" />
                            <span>Admin Panel</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors border-t border-gold/10"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Mobile Hamburger Toggle Button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1.5 sm:p-2 text-ivory hover:text-gold transition-colors focus:outline-none lg:hidden"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {menuOpen ? <X className="w-6 h-6 text-gold" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-onyx/95 dark:bg-onyx/98 backdrop-blur-2xl flex flex-col justify-between pt-28 pb-10 px-6 lg:hidden overflow-y-auto"
          >
            <div className="flex flex-col items-center text-center">
              {/* Artist Monogram Stamp */}
              <div className="w-12 h-12 rounded-full border border-gold/40 flex items-center justify-center bg-gold/5 mb-3">
                <span className="font-cormorant text-xl text-gold font-light tracking-widest">
                  AA
                </span>
              </div>
              <p className="font-cormorant text-2xl text-ivory tracking-[0.2em] uppercase font-light">
                Anubhuti Agnihotri
              </p>
              <span className="font-jost text-[10px] tracking-[0.3em] uppercase text-gold/80 mt-1">
                Classical Pianist
              </span>

              <div className="w-16 h-px bg-gold/30 my-6" />

              {/* Mobile Navigation List */}
              <nav className="flex flex-col gap-5 w-full max-w-xs">
                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link.href);
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => {
                        setMenuOpen(false);
                        if (link.href.startsWith('/#')) {
                          setActiveHash(link.href.replace('/', ''));
                        } else {
                          setActiveHash('');
                        }
                      }}
                      className={cn(
                        'font-cormorant text-2xl tracking-[0.16em] uppercase transition-colors py-1',
                        active ? 'text-gold font-medium' : 'text-ivory hover:text-gold'
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Footer Actions (Theme + Login) */}
            <div className="flex flex-col items-center gap-5 pt-6 border-t border-gold/15 w-full max-w-xs mx-auto">
              <Link
                href="/auth/login"
                onClick={() => setMenuOpen(false)}
                className="w-full text-center py-3 border border-gold/40 text-ivory font-jost text-xs tracking-[0.25em] uppercase hover:bg-gold hover:text-onyx transition-all duration-300"
              >
                Login to Portal
              </Link>
              <div className="flex items-center gap-3 text-muted text-xs font-jost tracking-wider">
                <span>Theme Mode</span>
                <ThemeToggle />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
