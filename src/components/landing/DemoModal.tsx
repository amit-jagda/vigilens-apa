'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, Play, Sparkles, Layers, Video, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import { DEMO_MODULES, type DemoModule, LANDING_CONTENT } from './config';

const MODULE_ICONS: Record<string, React.ElementType> = {
  'upload-configure': Layers,
  'view-analytics': Video,
  'ai-assistant': MessageSquare,
};

export function DemoModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  const activeModule: DemoModule = DEMO_MODULES[activeModuleIndex] || DEMO_MODULES[0];

  const closeModal = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsOpen(false);
    // Return focus to triggering element
    if (triggerElementRef.current && typeof triggerElementRef.current.focus === 'function') {
      triggerElementRef.current.focus();
    }
  }, []);

  const openModal = useCallback((trigger?: HTMLElement, moduleIndex?: number) => {
    if (trigger) {
      triggerElementRef.current = trigger;
    }
    if (typeof moduleIndex === 'number' && moduleIndex >= 0 && moduleIndex < DEMO_MODULES.length) {
      setActiveModuleIndex(moduleIndex);
    }
    setIsOpen(true);
  }, []);

  // Global event and delegation listeners for all "Watch demo" triggers
  useEffect(() => {
    const handleCustomOpen = (event: Event) => {
      const customEvent = event as CustomEvent<{ trigger?: HTMLElement; moduleIndex?: number }>;
      openModal(customEvent.detail?.trigger, customEvent.detail?.moduleIndex);
    };

    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest<HTMLElement>('[data-trigger-demo="true"], a[href="#demo"]');
      if (trigger) {
        e.preventDefault();
        openModal(trigger);
        return;
      }

      // Graceful smooth scroll for in-page section links
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (anchor) {
        const hash = anchor.getAttribute('href');
        if (hash && hash.startsWith('#') && hash.length > 1) {
          const targetEl = document.querySelector(hash);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.pushState(null, '', hash);
          }
        }
      }
    };

    const checkHash = () => {
      if (typeof window !== 'undefined' && window.location.hash === '#demo') {
        openModal();
      }
    };

    window.addEventListener('open-demo-modal', handleCustomOpen);
    document.addEventListener('click', handleDocumentClick);
    window.addEventListener('hashchange', checkHash);

    // Initial hash check
    checkHash();

    return () => {
      window.removeEventListener('open-demo-modal', handleCustomOpen);
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('hashchange', checkHash);
    };
  }, [openModal]);

  // Handle module video change
  useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {
        // Autoplay policy might catch, user can use native controls
      });
    }
  }, [activeModuleIndex, isOpen]);

  // Focus trap and Escape key listener when modal is open
  useEffect(() => {
    if (!isOpen) return;

    // Focus the close button when opened
    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), video'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 bg-black/85 backdrop-blur-md"
      role="presentation"
      onClick={(e) => {
        // Close if click is directly on backdrop
        if (e.target === e.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        aria-describedby="demo-modal-description"
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl bg-card border border-border/80 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
      >
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border px-5 py-3.5 gap-3 bg-secondary/20">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
            <div>
              <h2 id="demo-modal-title" className="text-sm sm:text-base font-semibold text-foreground">
                {LANDING_CONTENT.brand.name} Video Masterclass
              </h2>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Part {activeModule.step}: {activeModule.title} ({activeModule.duration})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Step navigation tabs */}
            <div className="flex items-center gap-1 bg-secondary/50 p-1 rounded-lg border border-border/60">
              {DEMO_MODULES.map((mod, idx) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModuleIndex(idx)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    activeModuleIndex === idx
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                  }`}
                  aria-pressed={activeModuleIndex === idx}
                >
                  Part {mod.step}
                </button>
              ))}
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeModal}
              aria-label="Close demo video dialog"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors ml-1"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p id="demo-modal-description" className="sr-only">
          Watch {activeModule.title} - {activeModule.description}
        </p>

        {/* Video Player Area */}
        <div className="relative aspect-video w-full bg-black flex-1 min-h-0">
          <video
            key={activeModule.id}
            ref={videoRef}
            src={activeModule.videoUrl}
            poster={activeModule.posterUrl}
            controls
            playsInline
            className="h-full w-full object-contain"
          >
            Your browser does not support HTML5 video.
          </video>
        </div>

        {/* Bottom Module Summary and Controls */}
        <div className="border-t border-border bg-card/90 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground text-sm">
                Part {activeModule.step}: {activeModule.title}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground border border-border/60">
                {activeModule.duration}
              </span>
            </div>
            <p className="text-muted-foreground line-clamp-1 max-w-2xl">
              {activeModule.description}
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              type="button"
              disabled={activeModuleIndex === 0}
              onClick={() => setActiveModuleIndex((prev) => prev - 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-secondary/40 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev Part</span>
            </button>
            <button
              type="button"
              disabled={activeModuleIndex === DEMO_MODULES.length - 1}
              onClick={() => setActiveModuleIndex((prev) => prev + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-secondary/40 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <span>Next Part</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
