import React from 'react';
import { Users, ShieldCheck, Layers, Activity } from 'lucide-react';
import { LANDING_CONTENT } from './config';

const FEATURE_ICONS: Record<string, React.ElementType> = {
  occupancy: Users,
  'employee-recognition': ShieldCheck,
  'multi-camera': Layers,
  reporting: Activity,
};

export function Features() {
  return (
    <section
      id="what-it-does"
      aria-labelledby="features-heading"
      className="py-16 sm:py-24 border-t border-border/50 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* What It Does (2-3 sentences) */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Capabilities</span>
          </div>
          <h2
            id="features-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
          >
            {LANDING_CONTENT.whatItDoes.heading}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            {LANDING_CONTENT.whatItDoes.description}
          </p>
        </div>

        {/* 4 Feature Blocks with Refined Animations and Hover Depth */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LANDING_CONTENT.features.map((feature, idx) => {
            const Icon = FEATURE_ICONS[feature.id] || Users;
            return (
              <div
                key={feature.id}
                className="group relative flex flex-col rounded-2xl border border-border/80 bg-card/75 backdrop-blur-xs p-6 sm:p-7 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/50 hover:bg-card hover:shadow-xl hover:shadow-primary/10"
              >
                {/* Subtle top edge illumination on hover */}
                <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary transition-all duration-500 rounded-t-2xl" />

                {/* Subtle corner index badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-primary/20 group-hover:shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-mono font-medium text-muted-foreground/60 group-hover:text-primary/70 transition-colors">
                    0{idx + 1}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors duration-200">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed flex-1">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
