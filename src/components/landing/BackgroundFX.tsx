import React from 'react';

/**
 * BackgroundFX provides full-bleed spatial depth behind all landing page sections:
 * 1. A calm architectural floor-plan / coordinate grid (static, 5-7% opacity).
 * 2. Three large, heavily blurred gradient blobs in accent indigo and secondary muted tones,
 *    drifting slowly on 60s+ loops at 10-14% opacity.
 * 3. Adapts to dark/light theme tokens and respects prefers-reduced-motion.
 */
export function BackgroundFX() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* 1. Full-bleed architectural coordinate / floor-plan grid (Static, calm, no motion) */}
      <svg
        className="absolute inset-0 h-full w-full stroke-foreground opacity-[0.06] dark:opacity-[0.045]"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          {/* Main 48px coordinate grid pattern */}
          <pattern
            id="spatial-grid-pattern"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            {/* Fine coordinate lines */}
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              strokeWidth="0.75"
              strokeDasharray="2 4"
            />
            {/* Architectural intersection tick */}
            <path
              d="M 0 4 L 0 0 4 0 M 44 48 L 48 48 48 44"
              fill="none"
              strokeWidth="1.25"
            />
          </pattern>

          {/* Radial gradient mask to soften edges toward the periphery */}
          <mask id="spatial-grid-mask">
            <rect
              width="100%"
              height="100%"
              fill="url(#spatial-mask-gradient)"
            />
          </mask>
          <radialGradient
            id="spatial-mask-gradient"
            cx="50%"
            cy="35%"
            r="65%"
            fx="50%"
            fy="35%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
          </radialGradient>
        </defs>

        <rect
          width="100%"
          height="100%"
          fill="url(#spatial-grid-pattern)"
          mask="url(#spatial-grid-mask)"
        />
      </svg>

      {/* 2. Blob 1: Accent Indigo (Positioned behind Hero section, 70s loop) */}
      <div
        className="absolute -top-32 -left-32 sm:top-[-8%] sm:left-[15%] w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] rounded-full blur-[110px] sm:blur-[135px] animate-blob-1 opacity-[0.13] dark:opacity-[0.14]"
        style={{
          background: 'radial-gradient(circle, var(--primary) 0%, rgba(99, 102, 241, 0.4) 60%, transparent 80%)',
        }}
      />

      {/* 3. Blob 2: Secondary Muted Tone (Positioned behind middle sections / Features & Steps, 85s loop) */}
      <div
        className="absolute top-[35%] -right-28 sm:right-[4%] w-[420px] sm:w-[600px] h-[420px] sm:h-[600px] rounded-full blur-[120px] sm:blur-[140px] animate-blob-2 opacity-[0.10] dark:opacity-[0.12]"
        style={{
          background: 'radial-gradient(circle, var(--secondary) 0%, rgba(139, 92, 246, 0.35) 50%, transparent 75%)',
        }}
      />

      {/* 4. Blob 3: Accent Indigo / Deep Violet (Positioned behind Demo & Contact sections, 65s loop) */}
      <div
        className="absolute bottom-[5%] left-[10%] sm:left-[18%] w-[400px] sm:w-[580px] h-[400px] sm:h-[580px] rounded-full blur-[115px] sm:blur-[130px] animate-blob-3 opacity-[0.11] dark:opacity-[0.13]"
        style={{
          background: 'radial-gradient(circle, var(--primary) 0%, rgba(124, 58, 237, 0.3) 55%, transparent 80%)',
        }}
      />
    </div>
  );
}
