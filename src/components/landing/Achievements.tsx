import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { LANDING_CONTENT } from './config';

export function Achievements() {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="py-16 sm:py-24 border-t border-border/50 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Milestones</span>
          </div>
          <h2
            id="achievements-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
          >
            What we have achieved
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Built from practical testing with actual facility footage. Here is what the system reliably delivers today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {LANDING_CONTENT.achievements.map((item) => (
            <div
              key={item.id}
              className="group relative flex items-start gap-4 rounded-xl border border-border/80 bg-card/70 backdrop-blur-xs p-5 sm:p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/50 hover:bg-card hover:shadow-lg hover:shadow-primary/5"
            >
              {/* Subtle left glow bar on hover */}
              <span className="absolute left-0 inset-y-0 w-1 bg-primary/0 group-hover:bg-primary rounded-l-xl transition-all duration-300" />

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary mt-0.5 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-primary/20 group-hover:shadow-xs">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="text-sm sm:text-base text-foreground font-medium leading-relaxed group-hover:text-foreground transition-colors">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
