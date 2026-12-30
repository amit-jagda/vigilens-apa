'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  History,
  Calendar,
  Eye,
  Trash2,
  RefreshCw,
  Video,
  Users,
  UserCheck,
  UserPlus,
  TrendingUp,
  AlertTriangle,
  Play,
} from 'lucide-react';
import {
  listAnalyticsSessions,
  deleteAdvancedSession,
  resetAnalyticsData,
  rerunAdvancedSession,
  resumeAdvancedSession,
  getAnnotatedVideoUrl,
} from '@/lib/api/advancedpeopleanalytics';
import type { AdvancedAnalyticsSession } from '@/types/advancedpeopleanalytics';

export default function HistoryPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<AdvancedAnalyticsSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [rerunningId, setRerunningId] = useState<string | null>(null);
  const [resumingId, setResumingId] = useState<string | null>(null);
  const [sessionToDelete, setSessionToDelete] = useState<AdvancedAnalyticsSession | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const res = await listAnalyticsSessions();
      if (res?.data) {
        setSessions(res.data);
      }
    } catch {
      toast.error('Failed to load past sessions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleRerun = async (session: AdvancedAnalyticsSession) => {
    setRerunningId(session.id);
    try {
      const res = await rerunAdvancedSession(session.id);
      if (res?.data) {
        toast.success(`Rerunning analysis for "${session.video_name}"...`, { id: 'session-status-toast' });
        router.push(`/analytics?sessionId=${res.data.id}`);
      } else {
        toast.error(res?.message || 'Failed to rerun analysis', { id: 'session-status-toast' });
      }
    } catch {
      toast.error('Failed to rerun analysis', { id: 'session-status-toast' });
    } finally {
      setRerunningId(null);
    }
  };

  const handleResume = async (session: AdvancedAnalyticsSession) => {
    setResumingId(session.id);
    try {
      const res = await resumeAdvancedSession(session.id);
      if (res?.data) {
        toast.success(`Resuming "${session.video_name}" from ${session.checkpoint_progress ?? 0}% checkpoint...`, { id: 'session-status-toast' });
        router.push(`/analytics?sessionId=${res.data.id}`);
      } else {
        toast.error(res?.message || 'Failed to resume session', { id: 'session-status-toast' });
      }
    } catch {
      toast.error('Failed to resume session', { id: 'session-status-toast' });
    } finally {
      setResumingId(null);
    }
  };

  const handleDelete = async () => {
    if (!sessionToDelete) return;
    const id = sessionToDelete.id;
    setDeletingId(id);
    try {
      await deleteAdvancedSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setSessionToDelete(null);
      toast.success('Session deleted');
    } catch {
      toast.error('Failed to delete session');
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetAll = async () => {
    setIsResetting(true);
    try {
      await resetAnalyticsData();
      setSessions([]);
      setIsResetConfirmOpen(false);
      toast.success('All analytics data cleared');
    } catch {
      toast.error('Failed to clear analytics data');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2.5">
            <History className="h-6 w-6 text-primary" /> Analyzed Video Sessions History
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            View, inspect, or manage all past video analytics jobs across your camera network
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchSessions}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear All
          </button>
        </div>
      </div>

      {/* Overview Statistical Summary */}
      {!isLoading && sessions.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-muted-foreground">Total Sessions</span>
            <div className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {sessions.length}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-muted-foreground">Completed</span>
            <div className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
              {sessions.filter((s) => (s.status || '').toUpperCase() === 'COMPLETED').length}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-muted-foreground">Total People Tracked</span>
            <div className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-primary">
              {sessions.reduce((acc, s) => acc + (s.total_person_count ?? s.total_people_detected ?? 0), 0)}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-muted-foreground">Employees / Visitors</span>
            <div className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
              <span className="text-emerald-600 dark:text-emerald-400">
                {sessions.reduce((acc, s) => acc + (s.employee_count ?? s.employees_detected_count ?? 0), 0)}
              </span>
              <span className="text-muted-foreground/50 mx-1.5">/</span>
              <span className="text-amber-600 dark:text-amber-400">
                {sessions.reduce((acc, s) => acc + (s.visitor_count ?? s.unique_visitors_count ?? 0), 0)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Sessions List */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <RefreshCw className="h-7 w-7 animate-spin text-primary" />
        </div>
      ) : sessions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {sessions.map((s) => {
            const upperStatus = (s.status || '').toUpperCase();
            const isCompleted = upperStatus === 'COMPLETED';
            const isProcessing = upperStatus === 'PROCESSING';
            const empCount = s.employee_count ?? s.employees_detected_count ?? 0;
            const visCount = s.visitor_count ?? s.unique_visitors_count ?? 0;
            const totalCount = s.total_person_count ?? s.total_people_detected ?? 0;
            const inCount = s.entry_count ?? s.line_crossings_in_count ?? 0;
            const outCount = s.exit_count ?? s.line_crossings_out_count ?? 0;

            return (
              <div
                key={s.id}
                className="rounded-2xl border border-border bg-card shadow-2xs hover:shadow-md hover:border-primary/35 transition-all overflow-hidden flex flex-col md:flex-row"
              >
                {/* Left Side: Compact Video Preview */}
                <div
                  onClick={() => router.push(`/analytics?sessionId=${s.id}`)}
                  className="w-full md:w-[30%] h-[185px] md:h-auto md:min-h-[190px] relative bg-slate-950 flex items-center justify-center overflow-hidden group border-b md:border-b-0 md:border-r border-border cursor-pointer shrink-0"
                >
                  <video
                    src={`${getAnnotatedVideoUrl(s.id)}#t=0.5`}
                    preload="metadata"
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onLoadedMetadata={(e) => {
                      try {
                        (e.target as HTMLVideoElement).currentTime = 0.5;
                      } catch {}
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15 pointer-events-none" />

                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-10 w-10 rounded-full bg-white/90 text-primary flex items-center justify-center shadow-md transition-transform group-hover:scale-110">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 left-3 right-3 pointer-events-none">
                    <p className="text-xs font-semibold text-white truncate drop-shadow-sm">
                      {s.video_name}
                    </p>
                    <span className="text-[11px] text-white/75 flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3 w-3" />
                      {s.created_at ? new Date(s.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Right Side: Minimal Header + Statistical Values */}
                <div className="w-full md:w-[70%] p-5 flex flex-col justify-between gap-4">
                  {/* Top Row: Status + Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                            : isProcessing
                            ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30'
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCompleted ? 'bg-emerald-500 dark:bg-emerald-400' : isProcessing ? 'bg-blue-500 dark:bg-blue-400 animate-pulse' : 'bg-rose-500 dark:bg-rose-400'
                          }`}
                        />
                        {upperStatus}
                        {isProcessing && (s.completed_percentage || s.checkpoint_progress) ? (
                          <span className="ml-0.5 tabular-nums">
                            · {s.completed_percentage || s.checkpoint_progress}%
                          </span>
                        ) : null}
                      </span>
                      <span className="text-sm font-semibold text-foreground truncate max-w-[240px]" title={s.video_name}>
                        {s.video_name}
                      </span>
                      {s.has_checkpoint && !isCompleted && !s.is_actively_running && (
                        <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                          Paused at {s.checkpoint_progress ?? 0}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {s.has_checkpoint && !isCompleted && !s.is_actively_running && (
                        <button
                          type="button"
                          onClick={() => handleResume(s)}
                          disabled={resumingId === s.id}
                          className="flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 disabled:opacity-50 transition-colors cursor-pointer"
                          title={`Resume interrupted session from ${s.checkpoint_progress ?? 0}%`}
                        >
                          <Play className={`h-3 w-3 ${resumingId === s.id ? 'animate-spin' : 'fill-amber-600 dark:fill-amber-300'}`} />
                          {resumingId === s.id ? 'Resuming...' : `Resume (${s.checkpoint_progress ?? 0}%)`}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRerun(s)}
                        disabled={rerunningId === s.id || isProcessing}
                        className="flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-40 transition-colors cursor-pointer"
                        title="Rerun analysis from start"
                      >
                        <RefreshCw className={`h-3 w-3 ${rerunningId === s.id ? 'animate-spin' : ''}`} />
                        {rerunningId === s.id ? 'Rerunning' : 'Rerun'}
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push(`/analytics?sessionId=${s.id}`)}
                        className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isCompleted ? 'Dashboard' : 'View Live'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSessionToDelete(s)}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                        title="Delete session"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Primary Statistical Values Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 dark:bg-emerald-500/10 dark:border-emerald-500/25 px-3.5 py-3">
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium text-[11px] flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5" /> Employees
                      </span>
                      <span className="mt-1 block text-2xl font-bold tracking-tight tabular-nums text-emerald-700 dark:text-emerald-400">
                        {empCount}
                      </span>
                    </div>

                    <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 dark:bg-amber-500/10 dark:border-amber-500/25 px-3.5 py-3">
                      <span className="text-amber-700 dark:text-amber-400 font-medium text-[11px] flex items-center gap-1">
                        <UserPlus className="h-3.5 w-3.5" /> Visitors
                      </span>
                      <span className="mt-1 block text-2xl font-bold tracking-tight tabular-nums text-amber-700 dark:text-amber-400">
                        {visCount}
                      </span>
                    </div>

                    <div className="rounded-xl bg-secondary/60 border border-border px-3.5 py-3">
                      <span className="text-muted-foreground font-medium text-[11px] flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-primary" /> Total People
                      </span>
                      <span className="mt-1 block text-2xl font-bold tracking-tight tabular-nums text-foreground">
                        {totalCount}
                      </span>
                    </div>

                    <div className="rounded-xl bg-secondary/60 border border-border px-3.5 py-3">
                      <span className="text-muted-foreground font-medium text-[11px] flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" /> Gate In / Out
                      </span>
                      <span className="mt-1 block text-2xl font-bold tracking-tight tabular-nums text-foreground">
                        {inCount} <span className="text-muted-foreground/50 font-normal">/</span> {outCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-xs text-muted-foreground">
          No analyzed video sessions in history yet. Launch your first video analysis from the main page.
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {sessionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-bold text-foreground flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" /> Delete Analyzed Session?
            </h4>
            <p className="text-xs text-muted-foreground">
              Are you sure you want to delete &quot;{sessionToDelete.video_name}&quot;? All associated ReID detections and dwell events will be permanently removed.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setSessionToDelete(null)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={Boolean(deletingId)}
                className="rounded-lg bg-destructive px-4 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 shadow-sm"
              >
                {deletingId ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-destructive/40 bg-card p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-bold text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> Reset All Analytics Data?
            </h4>
            <p className="text-xs text-muted-foreground">
              This will wipe all sessions, timeline occurrences, and visitor records from the database. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                disabled={isResetting}
                className="rounded-lg bg-destructive px-4 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 shadow-sm"
              >
                {isResetting ? 'Clearing...' : 'Clear All Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
