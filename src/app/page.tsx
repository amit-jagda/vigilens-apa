import type { Metadata } from 'next';
import React from 'react';
import { Header } from '@/components/landing/Header';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Achievements } from '@/components/landing/Achievements';
import { ResultsShowcase } from '@/components/landing/ResultsShowcase';
import { DemoSection } from '@/components/landing/DemoSection';
import { Contact } from '@/components/landing/Contact';
import { Footer } from '@/components/landing/Footer';
import { DemoModal } from '@/components/landing/DemoModal';
import { BackgroundFX } from '@/components/landing/BackgroundFX';
import { DEMO_POSTER_URL } from '@/components/landing/config';

export const metadata: Metadata = {
  metadataBase: new URL('https://vigilens.ai'),
  title: 'Vigilens APA — Turn Ordinary CCTV Into People Analytics',
  description:
    'Vigilens APA turns everyday CCTV footage into spatial intelligence, people counting, staff recognition, and zone flow timelines for office, retail, and facility managers.',
  openGraph: {
    title: 'Vigilens APA — Turn Ordinary CCTV Into People Analytics',
    description:
      'Understand who is in your space, and where, using the cameras you already have. Occupancy tracking, employee recognition, and zone analytics without extra sensors.',
    url: '/',
    siteName: 'Vigilens APA',
    images: [
      {
        url: DEMO_POSTER_URL,
        width: 1280,
        height: 720,
        alt: 'Vigilens APA Product Overview and Computer Vision Dashboard',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vigilens APA — Turn Ordinary CCTV Into People Analytics',
    description:
      'Understand who is in your space, and where, using the cameras you already have.',
    images: [DEMO_POSTER_URL],
  },
};

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      {/* Background depth layers: calm architectural grid & 60s+ slow ambient blobs */}
      <BackgroundFX />

      {/* Skip to content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none"
      >
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Hero />
        <Features />
        <ResultsShowcase />
        <HowItWorks />
        <Achievements />
        <DemoSection />
        <Contact />
      </main>

      <Footer />

      {/* Accessible client-side video player modal */}
      <DemoModal />
    </div>
  );
}
