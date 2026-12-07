import React from 'react';
import Link from 'next/link';
import { LANDING_CONTENT } from './config';

export function Footer() {
  return (
    <footer
      role="contentinfo"
      className="border-t border-border/60 bg-secondary/30 py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand & Copyright */}
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="font-bold tracking-tight text-foreground">
                {LANDING_CONTENT.brand.name}
              </span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                Advanced People Analytics
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {LANDING_CONTENT.footer.copyright}
            </p>
          </div>

          {/* Privacy Note */}
          <div className="text-center md:text-right max-w-md">
            <p className="text-xs text-muted-foreground/90 font-medium">
              Privacy Notice: {LANDING_CONTENT.footer.privacyNote}
            </p>
          </div>
        </div>

        {/* Bottom subtle links */}
        <div className="mt-8 pt-6 border-t border-border/40 flex flex-wrap items-center justify-center md:justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-6">
            <a href="#what-it-does" className="hover:text-foreground transition-colors">
              Capabilities
            </a>
            <a href="#results" className="hover:text-foreground transition-colors">
              Sample Results
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">
              Process
            </a>
            <a href="#achievements" className="hover:text-foreground transition-colors">
              Milestones
            </a>
            <a href="#contact" className="hover:text-foreground transition-colors">
              Inquiries
            </a>
          </div>
          <Link href="/analytics" className="hover:text-foreground transition-colors">
            App Console &rarr;
          </Link>
        </div>
      </div>
    </footer>
  );
}
