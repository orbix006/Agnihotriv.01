import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/layout/LenisProvider";
import { RootLayoutContent } from "@/components/layout/RootLayoutContent";
import { Loader } from "@/components/ui/Loader";
import { Suspense } from "react";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://anubhutiagnihotri.com'),
  title: {
    default: "Anubhuti Agnihotri | Classical Pianist & Performing Artist",
    template: "%s | Anubhuti Agnihotri",
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  description:
    "Anubhuti Agnihotri is an acclaimed classical pianist and one of the youngest female ATCL-grade artists from Trinity College London, performing at premier cultural venues and luxury events across India.",
  keywords: [
    "Anubhuti Agnihotri",
    "Classical Pianist",
    "Pianist India",
    "ATCL Trinity College London",
    "Delhi School of Music",
    "Live Piano Performance",
    "Grand Piano Soloist",
    "Luxury Event Music",
    "Corporate Gala Pianist",
    "Wedding Pianist India",
    "Classical Musician Delhi",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://anubhutiagnihotri.com",
    siteName: "Anubhuti Agnihotri",
    title: "Anubhuti Agnihotri | Classical Pianist & Performing Artist",
    description:
      "Where timeless melodies meet artistic expression. Explore the musical journey, live performances, and bookings of classical pianist Anubhuti Agnihotri.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1520523839898-507121c7a7bd?auto=format&fit=crop&w=1200&h=630&q=85",
        width: 1200,
        height: 630,
        alt: "Anubhuti Agnihotri - Classical Pianist & Performing Artist",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anubhuti Agnihotri | Classical Pianist & Performing Artist",
    description: "Where timeless melodies meet artistic expression. Youngest female ATCL-grade classical pianist.",
    creator: "@anubhuti_piano",
    images: ["https://images.unsplash.com/photo-1520523839898-507121c7a7bd?auto=format&fit=crop&w=1200&h=630&q=85"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-warm-black text-ivory antialiased selection:bg-gold selection:text-onyx font-jost overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <ToastProvider>
            <LenisProvider>
              <Loader />
              <RootLayoutContent>{children}</RootLayoutContent>
            </LenisProvider>
          </ToastProvider>
        </ThemeProvider>
        <Suspense fallback={null}>
          <GoogleAnalytics />
          <PageViewTracker />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
