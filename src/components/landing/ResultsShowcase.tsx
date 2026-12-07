'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Users,
  Footprints,
  ArrowRightLeft,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from 'lucide-react';

type TabKey = 'occupancy' | 'journey' | 'staff' | 'flow';

const HOURLY_FLOW_DATA = [
  { hour: '08:00', total: 14, staff: 10, visitors: 4, height: '28%' },
  { hour: '09:00', total: 38, staff: 26, visitors: 12, height: '76%' },
  { hour: '10:00', total: 44, staff: 28, visitors: 16, height: '88%' },
  { hour: '11:00', total: 42, staff: 27, visitors: 15, height: '84%' },
  { hour: '12:00', total: 35, staff: 20, visitors: 15, height: '70%' },
  { hour: '13:00', total: 48, staff: 24, visitors: 24, height: '96%', peak: true },
  { hour: '14:00', total: 40, staff: 26, visitors: 14, height: '80%' },
  { hour: '15:00', total: 36, staff: 25, visitors: 11, height: '72%' },
  { hour: '16:00', total: 30, staff: 22, visitors: 8, height: '60%' },
  { hour: '17:00', total: 22, staff: 16, visitors: 6, height: '44%' },
  { hour: '18:00', total: 10, staff: 8, visitors: 2, height: '20%' },
];

const ZONE_STATUSES = [
  { name: 'Zone A · Main Lobby & Reception', count: 6, max: 15, pct: 40, status: 'Normal' },
  { name: 'Zone B · Open Workstations', count: 24, max: 35, pct: 68, status: 'Active' },
  { name: 'Zone C · Executive Conference', count: 8, max: 12, pct: 66, status: 'In Session' },
  { name: 'Zone D · Café & Breakout Lounge', count: 4, max: 20, pct: 20, status: 'Low Traffic' },
];

const SAMPLE_JOURNEY_STOPS = [
  {
    time: '09:02:14 AM',
    cam: 'CAM-01',
    camName: 'Turnstile Portal North',
    event: 'Entry Logged',
    detail: 'Classified as Visitor #108. Began tracking across entrance zone.',
    dwell: '35s',
  },
  {
    time: '09:04:48 AM',
    cam: 'CAM-02',
    camName: 'Elevator Lobby Ground',
    event: 'Zone Transition',
    detail: 'Matched trajectory from CAM-01 without ID duplication. Boarded Car 2.',
    dwell: '1m 20s',
  },
  {
    time: '09:07:30 AM',
    cam: 'CAM-04',
    camName: 'Floor 2 Workstation Hall',
    event: 'Stationary Dwell',
    detail: 'Seated at Collaboration Pod #4. Dwell duration recorded continuously.',
    dwell: '42m 15s',
  },
  {
    time: '09:50:10 AM',
    cam: 'CAM-05',
    camName: 'Conference Corridor East',
    event: 'Zone Transition',
    detail: 'Moved into Meeting Suite 2B. Total session pathway logged.',
    dwell: 'Ongoing',
  },
];

const STAFF_VISITOR_RECORDS = [
  {
    id: 'EMP-041',
    name: 'Sarah Chen',
    category: 'Registered Staff',
    firstSeen: '08:48 AM',
    totalDwell: '4h 12m',
    currentZone: 'Zone B · Workstations',
    status: 'Verified',
  },
  {
    id: 'EMP-019',
    name: 'David Miller',
    category: 'Registered Staff',
    firstSeen: '09:01 AM',
    totalDwell: '3h 58m',
    currentZone: 'Zone C · Conference',
    status: 'Verified',
  },
  {
    id: 'VIS-204',
    name: 'Anonymous Visitor',
    category: 'Visitor (Privacy Protected)',
    firstSeen: '09:02 AM',
    totalDwell: '52m',
    currentZone: 'Zone C · Conference',
    status: 'Anonymous',
  },
  {
    id: 'VIS-205',
    name: 'Anonymous Visitor',
    category: 'Visitor (Privacy Protected)',
    firstSeen: '09:14 AM',
    totalDwell: '40m',
    currentZone: 'Zone D · Café',
    status: 'Anonymous',
  },
];

export function ResultsShowcase() {
  const [activeTab, setActiveTab] = useState<TabKey>('occupancy');

  return (
    <section
      id="results"
      aria-labelledby="results-heading"
      className="py-16 sm:py-24 border-t border-border/50 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Actual Analytics Output</span>
          </div>
          <h2
            id="results-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
          >
            What the software delivers
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Here is the concrete intelligence generated from your camera feeds — clear charts, verified attendance, and continuous journey logs without manual tallying.
          </p>
        </div>

        {/* 1. Live Headline Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs uppercase font-medium tracking-wider">Live Occupancy</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-foreground">42</span>
              <span className="text-xs text-muted-foreground">people on-site</span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
                <span className="text-sky-300 font-medium">18 Staff</span>
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
                <span className="text-amber-300 font-medium">24 Visitors</span>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs uppercase font-medium tracking-wider">Average Dwell</span>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-foreground">14m 20s</span>
              <span className="text-xs text-muted-foreground">per zone</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Peak: 42m in Collaboration Pods
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs uppercase font-medium tracking-wider">Line Crossings</span>
              <ArrowRightLeft className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-foreground">342</span>
              <span className="text-xs text-muted-foreground">today</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="text-emerald-400 font-medium">↑ 184 entries</span>
              <span>·</span>
              <span className="text-muted-foreground font-medium">↓ 158 exits</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between text-muted-foreground mb-2">
              <span className="text-xs uppercase font-medium tracking-wider">Tracking Accuracy</span>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-foreground">99.2%</span>
              <span className="text-xs text-muted-foreground">continuity</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Zero phantom duplicates across feeds
            </p>
          </div>
        </div>

        {/* 2. Interactive Results Dashboard Tabs */}
        <div className="rounded-2xl border border-border bg-card shadow-xl overflow-hidden">
          {/* Tab Selector Header */}
          <div className="flex items-center gap-1 border-b border-border bg-secondary/30 p-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('occupancy')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'occupancy'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Occupancy & Flow</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('journey')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'journey'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <Footprints className="h-4 w-4" />
              <span>Multi-Camera Pathways</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'staff'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Staff vs. Visitors</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('flow')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'flow'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span>Portal Crossings</span>
            </button>
          </div>

          {/* Tab Content Display */}
          <div className="p-6 sm:p-8">
            {/* Tab 1: Occupancy & Flow */}
            {activeTab === 'occupancy' && (
              <div className="space-y-8 animate-in fade-in duration-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground">
                      Hourly Site Density & Peak Traffic Hours
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                      Distribution of people flow tracked automatically across all cameras from opening to close.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-foreground font-medium">
                      <span className="h-2.5 w-2.5 rounded bg-sky-400 shadow-sm" /> Staff Attendance
                    </span>
                    <span className="flex items-center gap-1.5 text-foreground font-medium">
                      <span className="h-2.5 w-2.5 rounded bg-amber-400 shadow-sm" /> Visitor Footfall
                    </span>
                  </div>
                </div>

                {/* Hourly Bar Chart Simulation with Two-Tone Stacked Bars */}
                <div className="pt-6 pb-2">
                  <div className="h-48 w-full flex items-end justify-between gap-2 border-b border-border/80 pb-2">
                    {HOURLY_FLOW_DATA.map((item) => (
                      <div
                        key={item.hour}
                        className="group relative flex-1 flex flex-col items-center h-full justify-end"
                      >
                        {/* Hover Tooltip */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-14 z-20 pointer-events-none rounded-lg bg-card border border-border p-2 text-[11px] text-foreground font-mono shadow-xl whitespace-nowrap">
                          <div className="font-bold text-foreground mb-1">{item.hour}: {item.total} People</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sky-400 font-semibold">● {item.staff} staff</span>
                            <span className="text-amber-400 font-semibold">● {item.visitors} visitors</span>
                          </div>
                        </div>

                        {/* Stacked Two-Tone Bar: Sky Blue (Staff) & Warm Amber (Visitors) */}
                        <div
                          style={{ height: item.height }}
                          className={`w-full max-w-[36px] flex flex-col-reverse rounded-t-lg overflow-hidden transition-all duration-300 group-hover:brightness-110 shadow-xs ${
                            item.peak ? 'ring-2 ring-primary/60' : ''
                          }`}
                        >
                          <div
                            style={{ height: `${Math.round((item.staff / item.total) * 100)}%` }}
                            className="w-full bg-sky-400 transition-all"
                            title={`${item.staff} Staff`}
                          />
                          <div
                            style={{ height: `${Math.round((item.visitors / item.total) * 100)}%` }}
                            className="w-full bg-amber-400 transition-all"
                            title={`${item.visitors} Visitors`}
                          />
                        </div>
                        <span className="mt-2 text-[10px] sm:text-xs text-muted-foreground font-mono">
                          {item.hour.split(':')[0]}h
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Zone Breakdown Meters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {ZONE_STATUSES.map((zone) => (
                    <div
                      key={zone.name}
                      className="rounded-xl border border-border/70 bg-secondary/30 p-4"
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold text-foreground">{zone.name}</span>
                        <span className="font-mono text-muted-foreground">
                          {zone.count} / {zone.max} cap
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                        <div
                          style={{ width: `${zone.pct}%` }}
                          className="h-full bg-primary rounded-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Multi-Camera Journey Pathways */}
            {activeTab === 'journey' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Chronological Multi-Camera Pathway
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    Continuous cross-camera trajectory of an individual without losing identity when passing blind spots.
                  </p>
                </div>

                <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-border">
                  {SAMPLE_JOURNEY_STOPS.map((stop, index) => (
                    <div key={index} className="relative flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6 group">
                      {/* Node Circle */}
                      <div className="absolute -left-6 sm:-left-8 top-1 flex h-5 w-5 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-card border-2 border-primary text-primary transition-transform group-hover:scale-110">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                      </div>

                      <div className="flex-1 rounded-xl border border-border/80 bg-secondary/25 p-4 transition-all group-hover:border-primary/40 group-hover:bg-secondary/40">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-primary">
                              {stop.cam}
                            </span>
                            <span className="text-xs text-muted-foreground">·</span>
                            <span className="text-xs font-semibold text-foreground">
                              {stop.camName}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                            <span>{stop.time}</span>
                            <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-primary">
                              Dwell: {stop.dwell}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-muted-foreground">
                          {stop.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Staff vs. Visitor Separation */}
            {activeTab === 'staff' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Staff Attendance Audit & Privacy-Safe Visitor Log
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    Recognizes pre-enrolled employees for site compliance while preserving anonymous visitor privacy.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-secondary/50 font-semibold uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">Subject ID</th>
                        <th className="px-4 py-3">Classification</th>
                        <th className="px-4 py-3">First Seen</th>
                        <th className="px-4 py-3">Cumulative Dwell</th>
                        <th className="px-4 py-3">Current Location</th>
                        <th className="px-4 py-3">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {STAFF_VISITOR_RECORDS.map((row) => (
                        <tr key={row.id} className="hover:bg-secondary/30 transition-colors">
                          <td className="px-4 py-3.5 font-mono font-medium text-foreground">
                            {row.id}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-semibold text-foreground">{row.name}</span>
                            <span className={`block text-[10px] font-medium ${
                              row.status === 'Verified' ? 'text-sky-400' : 'text-amber-400'
                            }`}>
                              {row.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-muted-foreground">
                            {row.firstSeen}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-muted-foreground">
                            {row.totalDwell}
                          </td>
                          <td className="px-4 py-3.5 text-foreground">{row.currentZone}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                row.status === 'Verified'
                                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40 shadow-xs'
                                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-xs'
                              }`}
                            >
                              {row.status === 'Verified' ? (
                                <CheckCircle2 className="h-3 w-3 text-sky-400" />
                              ) : null}
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 4: Portal & Line Crossings */}
            {activeTab === 'flow' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Directional Portal & Line-Crossing Audit
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    Bidirectional ingress and egress tallies across physical doorways and corridors.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-border bg-secondary/25 p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                      <span className="font-semibold text-foreground">North Turnstiles [Portal 1]</span>
                      <span className="font-mono text-[10px]">CAM-01</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-emerald-400 font-bold">Inflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">+112</span>
                      </div>
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-muted-foreground font-bold">Outflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">-84</span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/60">
                      <span>Net Portal Change:</span>
                      <span className="font-mono font-bold text-primary">+28</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-secondary/25 p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                      <span className="font-semibold text-foreground">South Courtyard [Portal 2]</span>
                      <span className="font-mono text-[10px]">CAM-03</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-emerald-400 font-bold">Inflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">+52</span>
                      </div>
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-muted-foreground font-bold">Outflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">-61</span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/60">
                      <span>Net Portal Change:</span>
                      <span className="font-mono font-bold text-muted-foreground">-9</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-secondary/25 p-5 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                      <span className="font-semibold text-foreground">Cafeteria Transit [Line C]</span>
                      <span className="font-mono text-[10px]">CAM-06</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-emerald-400 font-bold">Inflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">+74</span>
                      </div>
                      <div className="rounded-lg bg-card/80 p-2.5 border border-border/80">
                        <span className="block text-[10px] uppercase text-muted-foreground font-bold">Outflow</span>
                        <span className="text-xl font-bold font-mono text-foreground">-68</span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/60">
                      <span>Net Portal Change:</span>
                      <span className="font-mono font-bold text-primary">+6</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
