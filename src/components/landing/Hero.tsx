import React from 'react';
import { Play, ArrowDown } from 'lucide-react';
import { LANDING_CONTENT } from './config';

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden py-16 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtle Category Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-secondary/50 px-3.5 py-1 text-xs font-medium text-muted-foreground mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span>Computer Vision for Physical Spaces</span>
        </div>

        {/* Clear Headline */}
        <h1
          id="hero-title"
          className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.12]"
        >
          {LANDING_CONTENT.brand.tagline}
        </h1>

        {/* One Supporting Sentence */}
        <p className="mt-6 text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {LANDING_CONTENT.brand.subheadline}
        </p>

        {/* Call to Actions */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <a
            href="#demo"
            data-trigger-demo="true"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Watch demo</span>
          </a>

          <a
            href="#what-it-does"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary/40 px-5 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-secondary hover:border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Explore features</span>
            <ArrowDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
