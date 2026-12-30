'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  Video,
  Users,
  History,
  Sparkles,
  UserCheck2,
  Building2,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  FileAudio,
} from 'lucide-react';
import { logoutUser } from '@/lib/api/auth';
import { useApaStore } from '@/stores/apaStore';

const NAV_ITEMS = [
  {
    name: 'Video Analytics',
    href: '/analytics',
    icon: Video,
    description: 'Topology & Footage Analysis',
  },
  {
    name: 'People & Journeys',
    href: '/people',
    icon: Users,
    description: 'Directory & Multi-Camera Pathways',
  },
  {
    name: 'History',
    href: '/history',
    icon: History,
    description: 'Past Analyzed Video Sessions',
  },
  {
    name: 'Staff Directory',
    href: '/staff',
    icon: UserCheck2,
    description: 'Staff Face Enrollment',
  },
  {
    name: 'Daily Check-Ins',
    href: '/checkin',
    icon: ShieldCheck,
    description: 'Daily Appearance & Outfit Anchors',
  },
  {
    name: 'AI Assistant',
    href: '/assistant',
    icon: Sparkles,
    description: 'Natural Language Intelligence',
    badge: 'AI',
  },
  {
    name: 'Audio Summaries',
    href: '/audio-summaries',
    icon: FileAudio,
    description: 'Daily Speech Transcripts & Summaries',
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const mainTab = useApaStore((s) => s.mainTab);
  const activeStep = useApaStore((s) => s.activeStep);
  const topologyViewMode = useApaStore((s) => s.topologyViewMode);
  const isSidebarCollapsed = useApaStore((s) => s.isSidebarCollapsed);
  const setIsSidebarCollapsed = useApaStore((s) => s.setIsSidebarCollapsed);

  const [currentUser, setCurrentUser] = useState<{
    name?: string;
    email?: string;
    role?: string;
  } | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('vigilens_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        const name =
          [parsed.first_name, parsed.last_name].filter(Boolean).join(' ') ||
          parsed.organization_name ||
          parsed.email;
        setCurrentUser({
          name: name || 'Admin Account',
          email: parsed.email || 'admin@vigilens.ai',
          role: parsed.role || 'Admin',
        });
      }
    } catch {
      // Fallback silently if localStorage is unreadable
    }
  }, []);

  // Automatically shrink to icon rail when on the Floor Plan Canvas to give canvas maximum screen width
  const isCanvasOpen =
    pathname === '/analytics' &&
    mainTab === 'analytics' &&
    activeStep === 1 &&
    topologyViewMode === 'floorplan';
  const isCollapsed = isSidebarCollapsed !== null ? isSidebarCollapsed : isCanvasOpen;

  // Hide sidebar on login/register pages
  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  return (
    <aside
      className={`sticky top-0 flex h-screen flex-col justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-in-out shrink-0 z-40 select-none overflow-x-hidden ${
        isCollapsed ? 'w-[68px] px-2.5 py-3.5' : 'w-64 px-2.5 py-3.5'
      }`}
    >
      {/* Brand Header & Navigation Links */}
      <div className="w-full">
        {/* Brand Header */}
        <div
          onClick={() => isCollapsed && setIsSidebarCollapsed(false)}
          title={isCollapsed ? 'Click to expand Vigilens APA' : undefined}
          className={`group flex items-center w-full rounded-xl p-1.5 transition-all duration-300 ease-in-out ${
            isCollapsed ? 'cursor-pointer hover:bg-sidebar-accent/50' : ''
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform duration-200 group-hover:scale-105">
            <ShieldCheck className="h-5 w-5 shrink-0" />
          </div>
          <div
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out flex-1 min-w-0 ${
              isCollapsed
                ? 'max-w-0 opacity-0 -translate-x-3 pointer-events-none ml-0'
                : 'max-w-[180px] opacity-100 translate-x-0 ml-2.5'
            }`}
          >
            <h1 className="text-sm font-bold tracking-tight text-sidebar-foreground leading-none">
              VIGILENS <span className="text-primary font-black">APA</span>
            </h1>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">
              Spatial & People Analytics
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1.5 w-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <a
                key={item.name}
                href={item.href}
                className={`group relative flex items-center w-full rounded-xl p-1.5 transition-all duration-300 ease-in-out ${
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/25'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                }`}
              >
                {/* Icon Container with Stable Geometry */}
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg relative">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive
                        ? 'text-primary-foreground'
                        : 'text-muted-foreground group-hover:text-primary'
                    }`}
                  />
                  {/* Collapsed Badge Dot/Indicator */}
                  {item.badge && (
                    <span
                      className={`absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground shadow-xs ring-2 ring-sidebar transition-all duration-300 ${
                        isCollapsed ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Text Label & Badge Container */}
                <div
                  className={`flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                    isCollapsed
                      ? 'max-w-0 opacity-0 -translate-x-3 pointer-events-none ml-0'
                      : 'max-w-[180px] opacity-100 translate-x-0 ml-2.5'
                  }`}
                >
                  <span className="text-xs font-medium truncate">{item.name}</span>
                  {item.badge ? (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ml-1.5 ${
                        isActive
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : 'bg-primary/10 text-primary border border-primary/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    <ChevronRight
                      className={`h-3.5 w-3.5 shrink-0 ml-1 opacity-0 transition-all duration-200 group-hover:opacity-100 ${
                        isActive ? 'opacity-100 text-primary-foreground' : 'text-muted-foreground'
                      }`}
                    />
                  )}
                </div>

                {/* Floating Tooltip when Collapsed */}
                <div
                  className={`pointer-events-none absolute left-full ml-3.5 rounded-lg bg-slate-900/95 backdrop-blur-md border border-slate-700/80 px-2.5 py-1.5 text-xs text-white shadow-2xl whitespace-nowrap z-50 transition-all duration-200 ease-out ${
                    isCollapsed
                      ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                      : 'hidden'
                  }`}
                >
                  <div className="font-semibold text-slate-100">{item.name}</div>
                  {item.description && (
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.description}</div>
                  )}
                </div>
              </a>
            );
          })}
        </nav>
      </div>

      {/* Footer / Profile, Sign Out & Shrink Toggle */}
      <div className="space-y-1.5 border-t border-sidebar-border/80 pt-3 w-full">
        {/* Workspace / Profile Pill */}
        <div
          className="group relative flex items-center w-full rounded-xl border border-sidebar-border bg-sidebar-accent/30 p-1.5 transition-all duration-300 ease-in-out hover:border-sidebar-border hover:bg-sidebar-accent/50 cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20 transition-transform duration-200 group-hover:scale-105">
            <Building2 className="h-4.5 w-4.5 shrink-0" />
          </div>
          <div
            className={`flex-1 min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
              isCollapsed
                ? 'max-w-0 opacity-0 -translate-x-3 pointer-events-none ml-0'
                : 'max-w-[180px] opacity-100 translate-x-0 ml-2.5'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="block text-xs font-semibold text-sidebar-foreground truncate">
                {currentUser?.name || 'Main HQ Campus'}
              </span>
              <span
                className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse ml-1.5 shrink-0"
                title="Online & Connected"
              />
            </div>
            <span className="block text-[10px] text-muted-foreground font-mono truncate">
              {currentUser?.email ? currentUser.email : 'Tenant: Default'}
            </span>
          </div>

          {/* Floating Tooltip when Collapsed */}
          <div
            className={`pointer-events-none absolute left-full ml-3.5 rounded-lg bg-slate-900/95 backdrop-blur-md border border-slate-700/80 px-2.5 py-1.5 text-xs text-white shadow-2xl whitespace-nowrap z-50 transition-all duration-200 ease-out ${
              isCollapsed
                ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                : 'hidden'
            }`}
          >
            <div className="font-semibold text-slate-100">
              {currentUser?.name || 'Main HQ Campus'}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              {currentUser?.email || 'Tenant: Default'}
            </div>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={logoutUser}
          className="group relative flex items-center w-full rounded-xl p-1.5 text-xs font-medium text-muted-foreground transition-all duration-300 ease-in-out hover:bg-destructive/10 hover:text-destructive cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105">
            <LogOut className="h-4.5 w-4.5 shrink-0" />
          </div>
          <div
            className={`flex-1 min-w-0 text-left overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
              isCollapsed
                ? 'max-w-0 opacity-0 -translate-x-3 pointer-events-none ml-0'
                : 'max-w-[180px] opacity-100 translate-x-0 ml-2.5'
            }`}
          >
            <span className="font-medium">Sign Out</span>
          </div>

          {/* Floating Tooltip when Collapsed */}
          <div
            className={`pointer-events-none absolute left-full ml-3.5 rounded-lg bg-slate-900/95 backdrop-blur-md border border-slate-700/80 px-2.5 py-1.5 text-xs text-white shadow-2xl whitespace-nowrap z-50 transition-all duration-200 ease-out ${
              isCollapsed
                ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                : 'hidden'
            }`}
          >
            <span className="font-semibold text-rose-300">Sign Out</span>
          </div>
        </button>

        {/* Shrink / Expand Toggle Button */}
        <button
          type="button"
          onClick={() => setIsSidebarCollapsed(!isCollapsed)}
          className="group relative flex items-center w-full rounded-xl p-1.5 text-xs font-medium text-muted-foreground transition-all duration-300 ease-in-out hover:bg-sidebar-accent hover:text-sidebar-foreground cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent/50 text-muted-foreground group-hover:text-sidebar-foreground transition-colors duration-200">
            <ChevronLeft
              className={`h-4.5 w-4.5 shrink-0 transition-transform duration-300 ease-in-out ${
                isCollapsed ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </div>
          <div
            className={`flex items-center justify-between flex-1 min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
              isCollapsed
                ? 'max-w-0 opacity-0 -translate-x-3 pointer-events-none ml-0'
                : 'max-w-[180px] opacity-100 translate-x-0 ml-2.5'
            }`}
          >
            <span>Shrink Sidebar</span>
            <span className="text-[10px] text-muted-foreground/60 font-mono tracking-wider border border-sidebar-border/70 rounded px-1.5 py-0.5">
              Fold
            </span>
          </div>

          {/* Floating Tooltip when Collapsed */}
          <div
            className={`pointer-events-none absolute left-full ml-3.5 rounded-lg bg-slate-900/95 backdrop-blur-md border border-slate-700/80 px-2.5 py-1.5 text-xs text-white shadow-2xl whitespace-nowrap z-50 transition-all duration-200 ease-out ${
              isCollapsed
                ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                : 'hidden'
            }`}
          >
            <span className="font-semibold text-slate-100">Expand Sidebar</span>
          </div>
        </button>
      </div>
    </aside>
  );
}

