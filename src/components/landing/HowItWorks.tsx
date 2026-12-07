import React from 'react';
import { ArrowRight } from 'lucide-react';
import { LANDING_CONTENT } from './config';

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="py-16 sm:py-24 border-t border-border/50 bg-secondary/15 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Process</span>
          </div>
          <h2
            id="how-it-works-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
          >
            How it works
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            No complex sensor networks to buy or install. Start getting insights from your existing cameras right away.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative">
          {LANDING_CONTENT.howItWorks.map((step, idx) => (
            <div
              key={step.number}
              className="group relative flex flex-col rounded-2xl border border-border/80 bg-card/80 backdrop-blur-xs p-7 sm:p-8 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/50 hover:bg-card hover:shadow-xl hover:shadow-primary/10"
            >
              {/* Top accent light */}
              <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary transition-all duration-500 rounded-t-2xl" />

              <div className="flex items-center justify-between mb-6">
                <span className="text-3xl sm:text-4xl font-extrabold text-primary/70 font-mono tracking-tighter group-hover:text-primary group-hover:scale-105 transition-all duration-300 origin-left">
                  {step.number}
                </span>
                <span className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground group-hover:text-foreground group-hover:bg-primary/10 transition-colors">
                  Step {idx + 1}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors duration-200">
                {step.title}
              </h3>

              <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">
                {step.description}
              </p>

              {/* Progress connector indicator */}
              {idx < LANDING_CONTENT.howItWorks.length - 1 && (
                <div className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 h-8 w-8 items-center justify-center rounded-full bg-card border border-border text-muted-foreground/60 shadow-xs">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
