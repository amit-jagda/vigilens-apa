'use client';

import React, { useState } from 'react';
import { Play, CheckCircle2, ArrowRight, ArrowLeft, Maximize2, Sparkles, Layers, MessageSquare, Video } from 'lucide-react';
import { DEMO_MODULES, type DemoModule } from './config';
import { ZoneDemo } from './ZoneDemo';

const MODULE_ICONS: Record<string, React.ElementType> = {
  'upload-configure': Layers,
  'view-analytics': Video,
  'ai-assistant': MessageSquare,
};

export function DemoSection() {
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const activeModule: DemoModule = DEMO_MODULES[activeModuleIndex] || DEMO_MODULES[0];

  const handleNextModule = () => {
    if (activeModuleIndex < DEMO_MODULES.length - 1) {
      setActiveModuleIndex((prev) => prev + 1);
    }
  };

  const handlePrevModule = () => {
    if (activeModuleIndex > 0) {
      setActiveModuleIndex((prev) => prev - 1);
    }
  };

  const handleLaunchModal = () => {
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('open-demo-modal', {
        detail: { moduleIndex: activeModuleIndex },
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <section
      id="demo"
      aria-labelledby="demo-heading"
      className="py-16 sm:py-24 border-t border-border/50 bg-secondary/10 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Interactive Simulator & Video Tour</span>
          </div>
          <h2
            id="demo-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
          >
            Watch the system in action
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Test our real-time zone detection below, then follow the 3-part guided video walkthrough.
          </p>
        </div>

        {/* 1. Interactive Zone-Drawing Demo */}
        <div className="mb-16">
          <div className="mb-3 text-center sm:text-left">
            <p className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
              Try it yourself — draw a zone below.
            </p>
          </div>
          <ZoneDemo />
        </div>

        {/* 2. Three-Part Guided Video Walkthrough Track */}
        <div className="pt-6 border-t border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>3-Part Guided Masterclass</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Introductory Product Tour
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xl">
                Explore the three key workflows of Vigilens APA: Ingestion, Analytics, and Natural Language Q&A.
              </p>
            </div>

            {/* Step Counter Indicator */}
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground bg-secondary/40 px-3 py-1.5 rounded-lg border border-border/70 self-start sm:self-auto">
              <span className="text-primary font-bold">Part {activeModuleIndex + 1}</span>
              <span>of</span>
              <span>{DEMO_MODULES.length}</span>
            </div>
          </div>

          {/* 3 Module Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {DEMO_MODULES.map((mod, idx) => {
              const Icon = MODULE_ICONS[mod.id] || Video;
              const isSelected = idx === activeModuleIndex;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModuleIndex(idx)}
                  className={`group relative flex flex-col text-left rounded-2xl p-5 transition-all duration-300 cursor-pointer border ${
                    isSelected
                      ? 'border-primary bg-card shadow-lg ring-2 ring-primary/40 -translate-y-1'
                      : 'border-border/80 bg-card/60 hover:bg-card hover:border-primary/40 hover:-translate-y-0.5'
                  }`}
                >
                  {/* Top Bar inside card */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground group-hover:text-foreground'
                      }`}
                    >
                      Part {mod.step}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {mod.duration}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-primary/20 text-primary'
                          : 'bg-secondary text-muted-foreground group-hover:text-primary'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="text-sm font-semibold text-foreground tracking-tight">
                      {mod.title}
                    </h4>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                    {mod.tagline}
                  </p>

                  {/* Active Indicator Bar */}
                  {isSelected && (
                    <div className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-primary pt-2 border-t border-border/60">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      <span>Now Viewing Video</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Module Video Display */}
          <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Active Video Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border bg-secondary/30">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2.5 w-2.5 rounded-full bg-primary" />
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-foreground">
                    Part {activeModule.step}: {activeModule.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {activeModule.description}
                  </p>
                </div>
              </div>

              {/* Fullscreen Modal Trigger */}
              <button
                type="button"
                onClick={handleLaunchModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/80 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary hover:border-primary/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer self-start sm:self-auto shrink-0"
                title="Open video in theater modal"
              >
                <Maximize2 className="h-3.5 w-3.5 text-primary" />
                <span>Theater View</span>
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-video w-full bg-black">
              <video
                key={activeModule.id} // Re-mount when switching module to load clean source & poster
                src={activeModule.videoUrl}
                poster={activeModule.posterUrl}
                controls
                playsInline
                className="h-full w-full object-contain"
              >
                Your browser does not support HTML5 video.
              </video>
            </div>

            {/* Key Learning Outcomes & Next/Prev Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-secondary/20 border-t border-border">
              {/* Key Outcomes Tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground mr-1">
                  Key Capabilities:
                </span>
                {activeModule.keyOutcomes.map((outcome, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground border border-border/60"
                  >
                    <CheckCircle2 className="h-3 w-3 text-primary" />
                    {outcome}
                  </span>
                ))}
              </div>

              {/* Step Navigation Buttons */}
              <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                <button
                  type="button"
                  onClick={handlePrevModule}
                  disabled={activeModuleIndex === 0}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                    activeModuleIndex === 0
                      ? 'border-border/40 text-muted-foreground/40 cursor-not-allowed'
                      : 'border-border bg-secondary hover:bg-secondary/80 text-foreground cursor-pointer'
                  }`}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextModule}
                  disabled={activeModuleIndex === DEMO_MODULES.length - 1}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeModuleIndex === DEMO_MODULES.length - 1
                      ? 'border border-border/40 text-muted-foreground/40 cursor-not-allowed'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm cursor-pointer'
                  }`}
                >
                  <span>
                    Next: Part {activeModuleIndex + 2}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
