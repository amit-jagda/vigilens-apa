import React from 'react';
import Link from 'next/link';
import { Play, ArrowUpRight } from 'lucide-react';
import { LANDING_CONTENT } from './config';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-extrabold text-sm shadow-sm">
            V
          </div>
          <span className="text-base sm:text-lg font-semibold tracking-tight">
            {LANDING_CONTENT.brand.name}
          </span>
        </Link>

        {/* Navigation & Actions */}
        <nav aria-label="Main Navigation" className="flex items-center gap-3 sm:gap-6">
          <a
            href="#what-it-does"
            className="hidden sm:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Capabilities
          </a>
          <a
            href="#results"
            className="hidden md:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Sample Results
          </a>
          <a
            href="#how-it-works"
            className="hidden lg:inline-block text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            How it works
          </a>
          <a
            href="#contact"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Contact
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Watch demo button */}
            <a
              href="#demo"
              data-trigger-demo="true"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-3 py-1.5 text-xs sm:text-sm font-medium text-foreground hover:bg-secondary hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current text-primary" aria-hidden="true" />
              <span>Watch demo</span>
            </a>

            {/* Optional Open app link */}
            <Link
              href="/analytics"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1"
            >
              <span>Open app</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
