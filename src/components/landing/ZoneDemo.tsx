'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Users, RotateCcw, Check, Sparkles, MousePointer, ShieldCheck, User } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Person {
  id: string;
  x: number;
  y: number;
  type: 'staff' | 'visitor';
  label: string;
}

// 7 Preset People markers placed strategically across the floor plan
const PRESET_PEOPLE: Person[] = [
  { id: 'p1', x: 180, y: 155, type: 'visitor', label: 'Visitor 01' },
  { id: 'p2', x: 235, y: 295, type: 'staff', label: 'Staff A' },
  { id: 'p3', x: 350, y: 175, type: 'visitor', label: 'Visitor 02' },
  { id: 'p4', x: 425, y: 320, type: 'staff', label: 'Staff B' },
  { id: 'p5', x: 505, y: 145, type: 'visitor', label: 'Visitor 03' },
  { id: 'p6', x: 605, y: 230, type: 'staff', label: 'Staff C' },
  { id: 'p7', x: 685, y: 325, type: 'visitor', label: 'Visitor 04' },
];

// Preset sample zone polygon for 1-click preview
const SAMPLE_ZONE_POINTS: Point[] = [
  { x: 120, y: 80 },
  { x: 450, y: 80 },
  { x: 450, y: 390 },
  { x: 120, y: 390 },
];

/**
 * Standard Ray-Casting algorithm for Point-in-Polygon test.
 * Zero external dependencies.
 */
function isPointInPolygon(point: Point, polygon: Point[]): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }
  return inside;
}

export function ZoneDemo() {
  const [points, setPoints] = useState<Point[]>([]);
  const [isClosed, setIsClosed] = useState<boolean>(false);
  const [cursorPos, setCursorPos] = useState<Point | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Compute people inside zone
  const peopleInZone = isClosed
    ? PRESET_PEOPLE.filter((person) => isPointInPolygon({ x: person.x, y: person.y }, points))
    : [];

  const staffCount = peopleInZone.filter((p) => p.type === 'staff').length;
  const visitorCount = peopleInZone.filter((p) => p.type === 'visitor').length;

  // Convert client mouse/touch event to SVG coordinate space (800 x 460 viewBox)
  const getSvgCoordinates = useCallback((clientX: number, clientY: number): Point | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const x = Math.round(((clientX - rect.left) / rect.width) * 800);
    const y = Math.round(((clientY - rect.top) / rect.height) * 460);

    return {
      x: Math.max(0, Math.min(800, x)),
      y: Math.max(0, Math.min(460, y)),
    };
  }, []);

  // Handle click to add point
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isClosed) return;

    const coords = getSvgCoordinates(e.clientX, e.clientY);
    if (!coords) return;

    // If user clicks near starting point with 3+ points, close polygon
    if (points.length >= 3) {
      const start = points[0];
      const dist = Math.hypot(coords.x - start.x, coords.y - start.y);
      if (dist < 28) {
        setIsClosed(true);
        setCursorPos(null);
        return;
      }
    }

    setPoints((prev) => [...prev, coords]);
  };

  // Double-click to close polygon
  const handleDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    e.preventDefault();
    if (points.length >= 3 && !isClosed) {
      setIsClosed(true);
      setCursorPos(null);
    }
  };

  // Mouse move for interactive preview segment
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isClosed || points.length === 0) {
      if (cursorPos) setCursorPos(null);
      return;
    }
    const coords = getSvgCoordinates(e.clientX, e.clientY);
    setCursorPos(coords);
  };

  const handleMouseLeave = () => {
    setCursorPos(null);
  };

  // Close zone action (also used for mobile tap)
  const handleCloseZone = () => {
    if (points.length >= 3 && !isClosed) {
      setIsClosed(true);
      setCursorPos(null);
    }
  };

  // Clear zone action
  const handleClearZone = () => {
    setPoints([]);
    setIsClosed(false);
    setCursorPos(null);
  };

  // Load sample zone action
  const handleLoadSample = () => {
    setPoints(SAMPLE_ZONE_POINTS);
    setIsClosed(true);
    setCursorPos(null);
  };

  // Keyboard accessibility: Escape to clear
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && points.length > 0) {
        handleClearZone();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [points.length]);

  // SVG Polygon path string
  const polygonPointsString = points.map((p) => `${p.x},${p.y}`).join(' ');

  // SVG Polyline path string including active cursor preview
  const polylineWithCursor =
    points.length > 0 && cursorPos && !isClosed
      ? `${polygonPointsString} ${cursorPos.x},${cursorPos.y}`
      : polygonPointsString;

  const isNearFirstPoint =
    !isClosed &&
    points.length >= 3 &&
    cursorPos &&
    Math.hypot(cursorPos.x - points[0].x, cursorPos.y - points[0].y) < 28;

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-xl">
      {/* Top Header & Instruction Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Live Spatial Simulator
            </span>
          </div>
          <p className="text-sm font-medium text-foreground mt-0.5">
            Click to draw a zone. Double-click to close it.
          </p>
          <p className="text-xs text-muted-foreground hidden sm:block">
            Plot points around any room or area to calculate real-time occupancy.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Close Zone Button (Visible on mobile and whenever 3+ points drawn) */}
          {points.length >= 3 && !isClosed && (
            <button
              type="button"
              onClick={handleCloseZone}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer animate-in fade-in"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close zone</span>
            </button>
          )}

          {/* Load Sample Zone */}
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary hover:border-primary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Sample zone</span>
          </button>

          {/* Clear Button */}
          {points.length > 0 && (
            <button
              type="button"
              onClick={handleClearZone}
              className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-secondary/40 px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              title="Clear zone (Esc)"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative mt-4 aspect-[16/9.2] w-full overflow-hidden rounded-xl border border-border/90 bg-neutral-950 select-none">
        <svg
          ref={svgRef}
          role="region"
          aria-label="Interactive camera zone drawing canvas: click to plot points and double click to close zone"
          tabIndex={0}
          viewBox="0 0 800 460"
          className="h-full w-full cursor-crosshair outline-none"
          onClick={handleSvgClick}
          onDoubleClick={handleDoubleClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Architectural Floor-Plan Background Wireframe */}
          <g className="opacity-25 stroke-foreground" strokeWidth="1" fill="none">
            {/* Outer Perimeter */}
            <rect x="50" y="40" width="700" height="380" rx="4" strokeWidth="1.5" />

            {/* Room Partition 1: Reception / Entrance */}
            <path d="M 280 40 L 280 190 M 280 250 L 280 420" strokeDasharray="none" />
            {/* Doorway arc */}
            <path d="M 280 190 A 60 60 0 0 1 280 250" strokeDasharray="3 3" opacity="0.6" />

            {/* Room Partition 2: Central Workstation / Meeting Hall */}
            <path d="M 540 40 L 540 180 M 540 260 L 540 420" strokeDasharray="none" />
            <path d="M 540 180 A 80 80 0 0 1 540 260" strokeDasharray="3 3" opacity="0.6" />

            {/* Interior furniture / desk blocks */}
            <rect x="100" y="210" width="110" height="60" rx="3" strokeDasharray="2 3" opacity="0.4" />
            <rect x="340" y="90" width="140" height="70" rx="3" strokeDasharray="2 3" opacity="0.4" />
            <rect x="340" y="240" width="140" height="70" rx="3" strokeDasharray="2 3" opacity="0.4" />
            <rect x="600" y="120" width="110" height="180" rx="3" strokeDasharray="2 3" opacity="0.4" />
          </g>

          {/* Subtle Room Labels */}
          <g className="fill-muted-foreground/40 text-[10px] font-mono tracking-wider select-none">
            <text x="75" y="70">ZONE A · ENTRANCE & LOBBY</text>
            <text x="305" y="70">ZONE B · OPEN WORKSTATIONS</text>
            <text x="565" y="70">ZONE C · CONFERENCE</text>
          </g>

          {/* Camera Field-of-View Visual Clues */}
          <g className="opacity-15 stroke-primary" strokeWidth="0.75" fill="none">
            <path d="M 50 40 L 320 280 M 50 40 L 150 420" strokeDasharray="4 4" />
            <circle cx="50" cy="40" r="14" fill="var(--primary)" fillOpacity="0.2" />
            <text x="70" y="48" fill="var(--primary)" fontSize="9" fontFamily="monospace">CAM-01 [1080p]</text>

            <path d="M 750 40 L 480 320 M 750 40 L 620 420" strokeDasharray="4 4" />
            <circle cx="750" cy="40" r="14" fill="var(--primary)" fillOpacity="0.2" />
            <text x="680" y="48" fill="var(--primary)" fontSize="9" fontFamily="monospace">CAM-02 [4K]</text>
          </g>

          {/* Closed Zone Polygon */}
          {isClosed && points.length >= 3 && (
            <polygon
              points={polygonPointsString}
              className="fill-primary/20 stroke-primary transition-all duration-300"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}

          {/* Drawing Polyline (While user is plotting points) */}
          {!isClosed && points.length > 0 && (
            <>
              {/* Completed segments */}
              <polyline
                points={polylineWithCursor}
                className="fill-none stroke-primary"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinejoin="round"
              />

              {/* Connecting back to start if closing preview */}
              {isNearFirstPoint && (
                <line
                  x1={cursorPos?.x}
                  y1={cursorPos?.y}
                  x2={points[0].x}
                  y2={points[0].y}
                  className="stroke-primary"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}
            </>
          )}

          {/* Plotted Vertices */}
          {points.map((pt, idx) => (
            <g key={idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={idx === 0 && isNearFirstPoint ? 9 : 5}
                className={`transition-all duration-200 ${
                  idx === 0
                    ? 'fill-primary stroke-white stroke-2'
                    : 'fill-primary stroke-background stroke-1.5'
                }`}
              />
              {idx === 0 && !isClosed && points.length >= 3 && (
                <text
                  x={pt.x}
                  y={pt.y - 12}
                  textAnchor="middle"
                  className="fill-primary text-[10px] font-sans font-bold select-none drop-shadow"
                >
                  Click to close
                </text>
              )}
            </g>
          ))}

          {/* Fixed Person Markers */}
          {PRESET_PEOPLE.map((person) => {
            const isInside = isClosed && isPointInPolygon({ x: person.x, y: person.y }, points);

            return (
              <g
                key={person.id}
                className="transition-all duration-300 ease-out"
                transform={`translate(${person.x}, ${person.y})`}
              >
                {/* Active Presence Ring (Glows when inside active zone) */}
                {isInside && (
                  <>
                    <circle
                      cx="0"
                      cy="0"
                      r="20"
                      className="fill-primary/20 stroke-primary/50 animate-ping opacity-75"
                      strokeWidth="1"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      className="fill-primary/25 stroke-primary"
                      strokeWidth="1.5"
                    />
                  </>
                )}

                {/* Base Marker Body */}
                <circle
                  cx="0"
                  cy="0"
                  r={isInside ? 8 : 6}
                  className={`transition-colors duration-300 ${
                    isInside
                      ? 'fill-primary stroke-white stroke-2'
                      : person.type === 'staff'
                      ? 'fill-sky-400 stroke-sky-200 stroke-1'
                      : 'fill-amber-400 stroke-amber-200 stroke-1'
                  }`}
                />

                {/* Inner center dot */}
                <circle
                  cx="0"
                  cy="0"
                  r={isInside ? 2.5 : 1.5}
                  className={isInside ? 'fill-white' : 'fill-background'}
                />

                {/* Person ID Label */}
                <text
                  x="0"
                  y={isInside ? 24 : 18}
                  textAnchor="middle"
                  className={`text-[9px] font-mono select-none transition-all duration-200 ${
                    isInside
                      ? 'fill-primary-foreground font-bold drop-shadow-sm'
                      : person.type === 'staff'
                      ? 'fill-sky-300/90 font-medium'
                      : 'fill-amber-300/90 font-medium'
                  }`}
                >
                  {isInside ? `IN ZONE · ${person.label}` : person.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Live Occupancy Metric Badge (HUD Overlay) */}
        <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 flex flex-wrap items-center gap-2">
          {isClosed ? (
            <div className="flex items-center gap-2.5 rounded-lg border border-primary/40 bg-card/95 px-3 py-1.5 shadow-lg backdrop-blur-md animate-in fade-in zoom-in-95">
              <span className="flex h-2.5 w-2.5 rounded-full bg-primary" />
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                <span className="text-primary font-bold">{peopleInZone.length}</span> people in zone
              </span>
              <span className="text-[11px] text-muted-foreground border-l border-border pl-2">
                <span className="text-sky-300 font-medium">{staffCount} staff</span> ·{' '}
                <span className="text-amber-300 font-medium">{visitorCount} visitors</span>
              </span>
            </div>
          ) : points.length > 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card/90 px-3 py-1.5 shadow-md backdrop-blur-md text-xs text-foreground">
              <MousePointer className="h-3.5 w-3.5 text-primary animate-pulse" />
              <span>Drawing boundary ({points.length} points) — double-click to close</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-card/85 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur-md">
              <Users className="h-3.5 w-3.5" />
              <span>Click on the floor plan above to start plotting a boundary</span>
            </div>
          )}
        </div>

        {/* Legend Overlay (Top Right) */}
        <div className="pointer-events-none absolute top-3 right-3 hidden sm:flex items-center gap-3 rounded-lg border border-border/60 bg-card/90 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-md shadow-xs">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-xs" />
            <span className="text-foreground font-medium">Staff</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-xs" />
            <span className="text-foreground font-medium">Visitor</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-primary/40" />
            <span className="text-foreground font-medium">In Zone</span>
          </div>
        </div>
      </div>

      {/* Helpful Mobile Tip */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground/80 sm:hidden">
        <span>Tap canvas to place corners</span>
        {points.length >= 3 && !isClosed && (
          <span className="text-primary font-medium">Tap &apos;Close zone&apos; when done</span>
        )}
      </div>
    </div>
  );
}
