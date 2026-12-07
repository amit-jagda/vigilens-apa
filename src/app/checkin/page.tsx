/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Camera,
  Shirt,
  CheckCircle2,
  Clock,
  User,
  Eye,
  X,
  Layers,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Table as TableIcon,
  LayoutGrid,
  Download,
  ExternalLink,
  ArrowRight,
  FileSpreadsheet,
  Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { listDailyCheckins } from '@/lib/api/advancedpeopleanalytics';
import { listEmployees } from '@/lib/api/employees';
import { DailyCheckinModal } from '@/components/people/DailyCheckinModal';
import type { DailyCheckinRecord } from '@/types/advancedpeopleanalytics';
import type { Employee } from '@/types/employees';

export default function DailyCheckinPage() {
  const router = useRouter();
  const [checkins, setCheckins] = useState<DailyCheckinRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // View Mode: Table Report (scannable, audit-focused) vs Compact Cards (visual balance)
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vigilens_checkin_view_mode');
      if (saved === 'table' || saved === 'cards') return saved;
    }
    return 'table';
  });

  const handleSetViewMode = (mode: 'table' | 'cards') => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('vigilens_checkin_view_mode', mode);
    }
  };

  // Filter States
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [anchorTypeFilter, setAnchorTypeFilter] = useState<'all' | 'both' | 'face_only'>('all');

  // Modal States
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string; subtitle?: string } | null>(null);
  const [inspectRecord, setInspectRecord] = useState<DailyCheckinRecord | null>(null);

  // Helper date presets
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }, []);

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const [checkinRes, empRes] = await Promise.all([
        listDailyCheckins({
          checkin_date: dateFilter || undefined,
          employee_id: selectedEmployeeId !== 'all' ? selectedEmployeeId : undefined,
        }),
        listEmployees(),
      ]);

      if (checkinRes?.data) {
        setCheckins(checkinRes.data);
      }
      if (empRes?.data) {
        setEmployees(empRes.data);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch daily check-ins');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [dateFilter, selectedEmployeeId]);

  // Client-side filtering
  const filteredCheckins = useMemo(() => {
    return checkins.filter((item) => {
      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const nameMatch = item.employee_name.toLowerCase().includes(query);
        const codeMatch = item.employee_code?.toLowerCase().includes(query) || false;
        if (!nameMatch && !codeMatch) return false;
      }

      // Anchor type filter
      if (anchorTypeFilter === 'both' && (!item.face_anchored || !item.appearance_anchored)) {
        return false;
      }
      if (anchorTypeFilter === 'face_only' && item.appearance_anchored) {
        return false;
      }

      return true;
    });
  }, [checkins, searchQuery, anchorTypeFilter]);

  // KPI Calculations
  const stats = useMemo(() => {
    const total = checkins.length;
    const todayCount = checkins.filter((c) => c.checkin_date === todayStr).length;
    const dualCount = checkins.filter((c) => c.face_anchored && c.appearance_anchored).length;
    const faceOnlyCount = checkins.filter((c) => c.face_anchored && !c.appearance_anchored).length;
    const completionRate = total > 0 ? Math.round((dualCount / total) * 100) : 0;
    return { total, todayCount, dualCount, faceOnlyCount, completionRate };
  }, [checkins, todayStr]);

  const formatDisplayDate = (dateStr: string) => {
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return date.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatDisplayTime = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return '';
    }
  };

  const getFullImageUrl = (url?: string | null) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `http://localhost:8000/${url.replace(/^[\/\\]+/, '')}`;
  };

  // CSV Audit Report Export
  const handleExportCSV = () => {
    if (filteredCheckins.length === 0) {
      toast.error('No check-in records to export');
      return;
    }

    const headers = [
      'Employee Name',
      'Employee Code',
      'Check-in Date',
      'Check-in Time',
      'Face Vector (ArcFace)',
      'Outfit Vector (OSNet)',
      'Dual Vector Status',
      'Record ID',
    ];

    const rows = filteredCheckins.map((item) => [
      `"${item.employee_name.replace(/"/g, '""')}"`,
      `"${(item.employee_code || '').replace(/"/g, '""')}"`,
      `"${item.checkin_date}"`,
      `"${formatDisplayTime(item.created_at)}"`,
      item.face_anchored ? '512-D ArcFace Locked' : 'Missing',
      item.appearance_anchored ? '512-D OSNet Locked' : 'Missing',
      item.face_anchored && item.appearance_anchored ? 'Complete Dual Lock' : 'Face Only',
      `"${item.id}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `vigilens_checkins_report_${dateFilter || 'all'}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredCheckins.length} check-in audit record(s) to CSV`);
  };

  return (
    <div className="flex-1 space-y-5 p-4 sm:p-6 md:p-8 bg-background text-foreground min-h-screen max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 shadow-xs">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Daily Appearance Check-Ins
              </h1>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                Spatial ReID Anchors
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Morning face and outfit signature anchors for spatio-temporal CCTV tracking and multi-camera ReID
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Export Report CSV */}
          <button
            type="button"
            onClick={handleExportCSV}
            title="Download CSV audit report of filtered check-in records"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-border/80 bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export Report</span>
          </button>

          {/* Refresh */}
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-border/80 bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all disabled:opacity-50 cursor-pointer shadow-2xs"
            title="Refresh check-in records"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Anchor New Check-In Button */}
          <button
            type="button"
            onClick={() => setIsCheckinModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Anchor Daily Check-In</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip (Compact, High-Value, Non-Bloated) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Check-Ins */}
        <div className="rounded-xl border border-border/70 bg-card/70 p-3.5 backdrop-blur-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Total Records
            </div>
            <div className="text-xl font-black text-foreground mt-0.5">{stats.total}</div>
            <div className="text-[11px] text-muted-foreground/80 mt-0.5">Across all dates</div>
          </div>
          <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <Layers className="h-4 w-4" />
          </div>
        </div>

        {/* Checked In Today */}
        <div className="rounded-xl border border-border/70 bg-card/70 p-3.5 backdrop-blur-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Checked In Today
            </div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">{stats.todayCount}</div>
            <div className="text-[11px] text-muted-foreground/80 mt-0.5">{todayStr}</div>
          </div>
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <Calendar className="h-4 w-4" />
          </div>
        </div>

        {/* Dual Vector Anchors (Full ReID Ready) */}
        <div className="rounded-xl border border-border/70 bg-card/70 p-3.5 backdrop-blur-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Dual-Anchored
            </div>
            <div className="text-xl font-black text-indigo-400 mt-0.5 flex items-baseline gap-1.5">
              <span>{stats.dualCount}</span>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                {stats.completionRate}%
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground/80 mt-0.5">ArcFace + OSNet ReID</div>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>

        {/* Attention Needed: Face Only */}
        <div className="rounded-xl border border-border/70 bg-card/70 p-3.5 backdrop-blur-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Face-Only (No Outfit)
            </div>
            <div className="text-xl font-black text-amber-400 mt-0.5">{stats.faceOnlyCount}</div>
            <div className="text-[11px] text-muted-foreground/80 mt-0.5">Ceiling ReID limited</div>
          </div>
          <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Unified Filter, Search & View Controls Bar */}
      <div className="rounded-xl border border-border/80 bg-card/60 p-3 backdrop-blur-md space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Quick Date Presets & Date Input */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mr-1">
              <Filter className="h-3 w-3" /> Date:
            </span>
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                dateFilter === ''
                  ? 'bg-cyan-500 text-white shadow-2xs'
                  : 'bg-card border border-border/80 hover:bg-muted text-muted-foreground'
              }`}
            >
              All Dates
            </button>
            <button
              type="button"
              onClick={() => setDateFilter(todayStr)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                dateFilter === todayStr
                  ? 'bg-cyan-500 text-white shadow-2xs'
                  : 'bg-card border border-border/80 hover:bg-muted text-muted-foreground'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDateFilter(yesterdayStr)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                dateFilter === yesterdayStr
                  ? 'bg-cyan-500 text-white shadow-2xs'
                  : 'bg-card border border-border/80 hover:bg-muted text-muted-foreground'
              }`}
            >
              Yesterday
            </button>

            {/* Custom Date Input */}
            <div className="relative ml-1">
              <Calendar className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-8 pr-2.5 py-1 text-xs rounded-lg border border-border/80 bg-card text-foreground focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
              />
            </div>
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="text-xs text-muted-foreground hover:text-foreground underline decoration-dotted px-1"
                title="Clear date filter"
              >
                Clear
              </button>
            )}
          </div>

          {/* Right: Layout Switcher (Table Report vs Compact Cards) */}
          <div className="flex items-center gap-1 bg-muted/40 p-0.5 rounded-lg border border-border/70">
            <button
              type="button"
              onClick={() => handleSetViewMode('table')}
              title="Table Audit Report View (Dense & Scannable)"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-card text-foreground shadow-2xs border border-border/60'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5 text-cyan-400" />
              <span>Report Table</span>
            </button>
            <button
              type="button"
              onClick={() => handleSetViewMode('cards')}
              title="Visual Cards View (Proportionate Grid)"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-card text-foreground shadow-2xs border border-border/60'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 text-cyan-400" />
              <span>Card Grid</span>
            </button>
          </div>
        </div>

        {/* Secondary Filter Row: Search & Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-border/50">
          {/* Employee Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search staff name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border/80 bg-card focus:outline-none focus:border-cyan-500 transition-colors text-foreground"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Employee Dropdown Filter */}
          <div>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border/80 bg-card focus:outline-none focus:border-cyan-500 transition-colors text-foreground cursor-pointer"
            >
              <option value="all">All Employees ({employees.length})</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.first_name} {emp.last_name} {emp.employee_code ? `(${emp.employee_code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Anchor Status Filter */}
          <div>
            <select
              value={anchorTypeFilter}
              onChange={(e) => setAnchorTypeFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border/80 bg-card focus:outline-none focus:border-cyan-500 transition-colors text-foreground cursor-pointer"
            >
              <option value="all">All Statuses ({checkins.length})</option>
              <option value="both">Complete Dual Lock (Face + Outfit)</option>
              <option value="face_only">Face Only (Missing Outfit)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <RefreshCw className="h-8 w-8 animate-spin text-cyan-500" />
          <p className="text-xs text-muted-foreground font-medium">Loading check-in audit records...</p>
        </div>
      ) : filteredCheckins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/30 p-12 text-center flex flex-col items-center justify-center space-y-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <UserCheck className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">No Daily Check-Ins Found</h3>
            <p className="text-xs text-muted-foreground max-w-sm mt-1">
              {dateFilter
                ? `No staff appearance check-ins were registered for ${formatDisplayDate(dateFilter)}.`
                : 'No employee daily check-in records match the active criteria. Anchor a staff member to start tracking.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCheckinModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Anchor New Check-In</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>
              Showing <strong className="text-foreground">{filteredCheckins.length}</strong> record(s)
            </span>
            {dateFilter && (
              <span className="font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-md text-[11px]">
                Date: {dateFilter}
              </span>
            )}
          </div>

          {/* VIEW MODE 1: AUDIT TABLE REPORT VIEW (Dense, Scannable, High-Value) */}
          {viewMode === 'table' ? (
            <div className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground font-semibold">
                      <th className="py-2.5 px-3.5">Employee</th>
                      <th className="py-2.5 px-3.5">Check-In Time</th>
                      <th className="py-2.5 px-3.5">Face Anchor (ArcFace)</th>
                      <th className="py-2.5 px-3.5">Outfit Anchor (OSNet)</th>
                      <th className="py-2.5 px-3.5">ReID Biometric Status</th>
                      <th className="py-2.5 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredCheckins.map((item) => {
                      const isDual = item.face_anchored && item.appearance_anchored;
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-accent/40 transition-colors group"
                        >
                          {/* 1. Employee Info */}
                          <td className="py-2.5 px-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="h-9 w-9 rounded-xl overflow-hidden border border-border/80 bg-muted shrink-0 flex items-center justify-center">
                                {item.employee_photo ? (
                                  <img
                                    src={getFullImageUrl(item.employee_photo)}
                                    alt={item.employee_name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <User className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-foreground group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                                  <span>{item.employee_name}</span>
                                </div>
                                <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1 mt-0.5">
                                  {item.employee_code && (
                                    <span className="bg-muted px-1.5 py-0.2 rounded text-[10px]">
                                      {item.employee_code}
                                    </span>
                                  )}
                                  <span className="text-muted-foreground/60">•</span>
                                  <span>ID: {item.id.slice(0, 6)}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Check-In Time & Date */}
                          <td className="py-2.5 px-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3 text-cyan-400" />
                                {formatDisplayTime(item.created_at)}
                              </span>
                              <span className="text-[11px] text-muted-foreground font-mono mt-0.5">
                                {item.checkin_date}
                              </span>
                            </div>
                          </td>

                          {/* 3. Face Anchor (ArcFace) */}
                          <td className="py-2.5 px-3.5">
                            <div className="flex items-center gap-2">
                              <div
                                onClick={() =>
                                  setPreviewImage({
                                    url: getFullImageUrl(item.face_photo_url),
                                    title: `${item.employee_name} — Face Anchor`,
                                    subtitle: `Recorded on ${item.checkin_date} at ${formatDisplayTime(item.created_at)}`,
                                  })
                                }
                                title="Click to view full image"
                                className="relative h-10 w-10 rounded-lg overflow-hidden border border-border/80 bg-black/40 shrink-0 cursor-pointer group/thumb hover:border-cyan-400 transition-all"
                              >
                                <img
                                  src={getFullImageUrl(item.face_photo_url)}
                                  alt="Face"
                                  className="h-full w-full object-cover group-hover/thumb:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-white">
                                  <Eye className="h-3.5 w-3.5" />
                                </div>
                              </div>
                              <div className="flex flex-col">
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  ArcFace Locked
                                </span>
                                <span className="text-[10px] text-muted-foreground">512-D Embedding</span>
                              </div>
                            </div>
                          </td>

                          {/* 4. Outfit Anchor (OSNet) */}
                          <td className="py-2.5 px-3.5">
                            {item.appearance_photo_url ? (
                              <div className="flex items-center gap-2">
                                <div
                                  onClick={() =>
                                    setPreviewImage({
                                      url: getFullImageUrl(item.appearance_photo_url),
                                      title: `${item.employee_name} — Outfit Appearance Anchor`,
                                      subtitle: `Recorded on ${item.checkin_date} at ${formatDisplayTime(item.created_at)}`,
                                    })
                                  }
                                  title="Click to view full image"
                                  className="relative h-10 w-10 rounded-lg overflow-hidden border border-border/80 bg-black/40 shrink-0 cursor-pointer group/thumb hover:border-purple-400 transition-all"
                                >
                                  <img
                                    src={getFullImageUrl(item.appearance_photo_url)}
                                    alt="Outfit"
                                    className="h-full w-full object-cover group-hover/thumb:scale-105 transition-transform"
                                  />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-white">
                                    <Eye className="h-3.5 w-3.5" />
                                  </div>
                                </div>
                                <div className="flex flex-col">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                                    OSNet ReID
                                  </span>
                                  <span className="text-[10px] text-muted-foreground">Ceiling Signature</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <div className="h-10 w-10 rounded-lg border border-dashed border-border/70 bg-muted/20 flex items-center justify-center shrink-0">
                                  <Shirt className="h-4 w-4 opacity-30" />
                                </div>
                                <span className="text-[11px] text-amber-400/90 font-medium">Missing Outfit</span>
                              </div>
                            )}
                          </td>

                          {/* 5. Biometric Status Badge */}
                          <td className="py-2.5 px-3.5">
                            {isDual ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>Dual Vector Locked</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-semibold">
                                <AlertCircle className="h-3.5 w-3.5" />
                                <span>Face Only</span>
                              </span>
                            )}
                          </td>

                          {/* 6. Actions */}
                          <td className="py-2.5 px-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectRecord(item)}
                                title="Inspect biometric anchors side-by-side"
                                className="p-1.5 rounded-lg border border-border/80 hover:bg-muted text-muted-foreground hover:text-cyan-400 transition-colors cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => router.push(`/people?search=${encodeURIComponent(item.employee_name)}`)}
                                title="View Employee Journey & Timeline"
                                className="p-1.5 rounded-lg border border-border/80 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* VIEW MODE 2: COMPACT CARD GRID (Proportionate, 3-4 per row, No Bloat) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredCheckins.map((item) => {
                const isDual = item.face_anchored && item.appearance_anchored;
                return (
                  <div
                    key={item.id}
                    className="group rounded-xl border border-border/70 bg-card hover:border-cyan-500/50 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
                  >
                    {/* Header */}
                    <div className="p-3 border-b border-border/50 bg-card/60">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-8 w-8 rounded-lg overflow-hidden border border-border/80 bg-muted shrink-0 flex items-center justify-center">
                            {item.employee_photo ? (
                              <img
                                src={getFullImageUrl(item.employee_photo)}
                                alt={item.employee_name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <User className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-foreground truncate group-hover:text-cyan-400 transition-colors">
                              {item.employee_name}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-mono">
                              {item.employee_code && (
                                <span className="bg-muted px-1 rounded">{item.employee_code}</span>
                              )}
                              <span>{formatDisplayTime(item.created_at)}</span>
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/60 shrink-0">
                          {item.checkin_date}
                        </span>
                      </div>
                    </div>

                    {/* Body: Compact Paired Thumbnails */}
                    <div className="p-3 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        {/* Face Thumbnail */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-muted-foreground flex items-center gap-0.5">
                              <Camera className="h-2.5 w-2.5 text-cyan-400" /> Face
                            </span>
                            <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded">
                              ArcFace
                            </span>
                          </div>
                          <div
                            onClick={() =>
                              setPreviewImage({
                                url: getFullImageUrl(item.face_photo_url),
                                title: `${item.employee_name} — Face Anchor`,
                                subtitle: `Recorded on ${item.checkin_date}`,
                              })
                            }
                            className="cursor-pointer relative group/img rounded-lg border border-border/80 overflow-hidden bg-black/40 h-20 flex items-center justify-center hover:border-cyan-400 transition-all"
                          >
                            <img
                              src={getFullImageUrl(item.face_photo_url)}
                              alt="Face"
                              className="w-full h-full object-cover group-hover/img:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Eye className="h-4 w-4" />
                            </div>
                          </div>
                        </div>

                        {/* Outfit Thumbnail */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-muted-foreground flex items-center gap-0.5">
                              <Shirt className="h-2.5 w-2.5 text-purple-400" /> Outfit
                            </span>
                            <span
                              className={`text-[9px] px-1 py-0.2 rounded ${
                                item.appearance_anchored
                                  ? 'text-purple-400 bg-purple-500/10'
                                  : 'text-muted-foreground bg-muted'
                              }`}
                            >
                              {item.appearance_anchored ? 'OSNet' : 'None'}
                            </span>
                          </div>
                          {item.appearance_photo_url ? (
                            <div
                              onClick={() =>
                                setPreviewImage({
                                  url: getFullImageUrl(item.appearance_photo_url),
                                  title: `${item.employee_name} — Outfit Anchor`,
                                  subtitle: `Recorded on ${item.checkin_date}`,
                                })
                              }
                              className="cursor-pointer relative group/img rounded-lg border border-border/80 overflow-hidden bg-black/40 h-20 flex items-center justify-center hover:border-purple-400 transition-all"
                            >
                              <img
                                src={getFullImageUrl(item.appearance_photo_url)}
                                alt="Outfit"
                                className="w-full h-full object-cover group-hover/img:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <Eye className="h-4 w-4" />
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-lg border border-dashed border-border/70 bg-muted/20 h-20 flex flex-col items-center justify-center text-muted-foreground p-1 text-center">
                              <Shirt className="h-4 w-4 opacity-30 mb-0.5" />
                              <span className="text-[9px]">No outfit</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Status Strip */}
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        {isDual ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-medium text-[10px]">
                            <CheckCircle2 className="h-3 w-3" />
                            Dual-Locked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-400 font-medium text-[10px]">
                            <AlertCircle className="h-3 w-3" />
                            Face Only
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setInspectRecord(item)}
                          className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-0.5 cursor-pointer"
                        >
                          Inspect <ArrowRight className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal 1: Daily Checkin Register Modal */}
      <DailyCheckinModal
        isOpen={isCheckinModalOpen}
        onClose={() => setIsCheckinModalOpen(false)}
        onSuccess={() => {
          setIsCheckinModalOpen(false);
          loadData(true);
        }}
      />

      {/* Modal 2: Side-by-Side Dual Lightbox Verification Modal */}
      {inspectRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-150 select-none"
          onClick={() => setInspectRecord(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-card border border-border/80 rounded-2xl overflow-hidden shadow-2xl space-y-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/70 bg-card/80">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl overflow-hidden border border-border/80 bg-muted shrink-0 flex items-center justify-center">
                  {inspectRecord.employee_photo ? (
                    <img
                      src={getFullImageUrl(inspectRecord.employee_photo)}
                      alt={inspectRecord.employee_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    {inspectRecord.employee_name}
                    {inspectRecord.employee_code && (
                      <span className="text-[11px] font-mono text-muted-foreground bg-muted px-1.5 py-0.2 rounded">
                        {inspectRecord.employee_code}
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                    <span>Date: {inspectRecord.checkin_date}</span>
                    <span>•</span>
                    <span>Time: {formatDisplayTime(inspectRecord.created_at)}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectRecord(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body: High-Res Side-by-Side Comparison */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Face Anchor Card */}
                <div className="rounded-xl border border-border/80 bg-background/50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Camera className="h-3.5 w-3.5 text-cyan-400" /> Morning Face Crop
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      ArcFace 512-D
                    </span>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-border/70 bg-black/60 aspect-square flex items-center justify-center">
                    <img
                      src={getFullImageUrl(inspectRecord.face_photo_url)}
                      alt="Face Anchor"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-[11px] text-muted-foreground text-center">
                    Extracted facial feature vector active for ReID matching
                  </div>
                </div>

                {/* Outfit Anchor Card */}
                <div className="rounded-xl border border-border/80 bg-background/50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Shirt className="h-3.5 w-3.5 text-purple-400" /> Morning Outfit Crop
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                        inspectRecord.appearance_anchored
                          ? 'text-purple-400 bg-purple-500/10 border-purple-500/20'
                          : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                      }`}
                    >
                      {inspectRecord.appearance_anchored ? 'OSNet ReID 512-D' : 'Missing'}
                    </span>
                  </div>
                  {inspectRecord.appearance_photo_url ? (
                    <div className="rounded-lg overflow-hidden border border-border/70 bg-black/60 aspect-square flex items-center justify-center">
                      <img
                        src={getFullImageUrl(inspectRecord.appearance_photo_url)}
                        alt="Outfit Anchor"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border/70 bg-muted/20 aspect-square flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                      <Shirt className="h-8 w-8 opacity-30 mb-2" />
                      <span className="text-xs font-medium">No Outfit Image Anchor</span>
                      <span className="text-[10px] text-muted-foreground/70 mt-1">
                        Ceiling camera tracking will only use face biometrics
                      </span>
                    </div>
                  )}
                  <div className="text-[11px] text-muted-foreground text-center">
                    Upper-body clothing color signature for ceiling CCTV cameras
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                  inspectRecord.face_anchored && inspectRecord.appearance_anchored
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {inspectRecord.face_anchored && inspectRecord.appearance_anchored ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <span>
                    {inspectRecord.face_anchored && inspectRecord.appearance_anchored
                      ? 'Dual-vector lock active. System is fully primed for high-accuracy cross-camera ReID and dwell analytics.'
                      : 'Only face vector locked. Re-anchoring with an outfit image is recommended for ceiling camera coverage.'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInspectRecord(null);
                    router.push(`/people?search=${encodeURIComponent(inspectRecord.employee_name)}`);
                  }}
                  className="px-3 py-1 rounded-lg bg-card border border-border/70 text-foreground font-semibold hover:border-cyan-500 hover:text-cyan-400 transition-all shrink-0 cursor-pointer text-xs"
                >
                  View Journey
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Single Photo Lightbox Zoom */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in duration-150 select-none"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-xl w-full bg-card border border-border/80 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3.5 border-b border-border/60 bg-card/60">
              <div>
                <h3 className="text-xs font-bold text-foreground">{previewImage.title}</h3>
                {previewImage.subtitle && (
                  <p className="text-[11px] text-muted-foreground">{previewImage.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 bg-black/80 flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={previewImage.url}
                alt="Full Preview"
                className="max-h-[65vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
