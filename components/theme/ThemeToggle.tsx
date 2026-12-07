'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  // Ensure SSR safety to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="w-9 h-9 rounded-full border border-gold/15 bg-transparent"
        aria-hidden="true"
      />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative p-2 rounded-full border border-gold/25 hover:border-gold/60 bg-onyx/40 dark:bg-onyx/60 hover:bg-gold/10 transition-all duration-300 focus:outline-none w-9 h-9 flex items-center justify-center group"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {/* Sun Icon (Visible in Light Mode) */}
        <Sun className="h-4 w-4 transition-all duration-500 text-gold transform rotate-0 scale-100 dark:-rotate-90 dark:scale-0 absolute" />
        
        {/* Moon Icon (Visible in Dark Mode) */}
        <Moon className="h-4 w-4 transition-all duration-500 text-gold transform rotate-90 scale-0 dark:rotate-0 dark:scale-100 absolute" />
      </div>
    </button>
  );
}
