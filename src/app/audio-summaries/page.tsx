'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  FileAudio,
  Loader2,
  Mic,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Video,
  VolumeX,
  AlertCircle,
  Zap,
  Play,
} from 'lucide-react';
import {
  forceTranscribeDay,
  generateDaySummary,
  getDayAudioDetail,
  listAudioDays,
  updateAudioSummarySettings,
} from '@/lib/api/audiosummary';
import type {
  AudioSummarySettings,
  DayDetailResponse,
  DayListItem,
  VideoTranscript,
} from '@/types/audiosummary';
import { ConfirmForceProcessModal } from '@/components/audiosummary/ConfirmForceProcessModal';

type DayPhase = 'Morning' | 'Noon' | 'Evening' | 'Night';

const PHASE_ORDER: DayPhase[] = ['Morning', 'Noon', 'Evening', 'Night'];

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPhaseFromIso(iso: string): DayPhase {
  const dt = new Date(iso);
  const hour = dt.getHours();
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Noon';
  if (hour >= 17 && hour < 21) return 'Evening';
  return 'Night';
}

function getPhaseMeta(phase: DayPhase) {
  switch (phase) {
    case 'Morning':
      return { icon: Sunrise, range: '05:00 AM – 11:59 AM', accent: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
    case 'Noon':
      return { icon: Sun, range: '12:00 PM – 04:59 PM', accent: 'text-sky-400 border-sky-500/30 bg-sky-500/10' };
    case 'Evening':
      return { icon: Sunset, range: '05:00 PM – 08:59 PM', accent: 'text-orange-400 border-orange-500/30 bg-orange-500/10' };
    case 'Night':
      return { icon: Moon, range: '09:00 PM – 04:59 AM', accent: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10' };
  }
}

function formatTimeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function normalizeTimeToken(raw: string): string {
  return raw.trim().toUpperCase().replace(/^0(\d:)/, '$1');
}

function extractTextFromChildren(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractTextFromChildren).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextFromChildren(node.props.children);
  }
  return '';
}

function formatTimeInZone(iso: string, timeZone?: string, hour12 = true): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12,
      ...(timeZone ? { timeZone } : {}),
    });
  } catch {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12,
    });
  }
}

function resolveTranscriptTarget(
  labelText: string,
  transcripts: VideoTranscript[],
  cameraHint?: string | null,
  timeZone?: string,
): { sessionId: string; startSec: number; videoName: string; matchedTime: string } | null {
  if (!transcripts.length) return null;
  const timeMatch = labelText.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
  if (!timeMatch) return null;

  const targetTime = normalizeTimeToken(timeMatch[1]);
  const camMatch = labelText.match(/—\s*([^|\]]+)/);
  const camFromLabel = camMatch ? camMatch[1].trim().toLowerCase() : null;
  const effectiveCam = (cameraHint || camFromLabel || '').trim().toLowerCase();

  const matches = transcripts.filter((tx) => {
    if (!tx.session_id) return false;
    const t12 = normalizeTimeToken(formatTimeInZone(tx.recorded_at, timeZone, true));
    const t24 = normalizeTimeToken(formatTimeInZone(tx.recorded_at, timeZone, false));
    const tLocal = normalizeTimeToken(formatTimeLabel(tx.recorded_at));
    return t12 === targetTime || t24 === targetTime || tLocal === targetTime;
  });

  if (!matches.length) return null;

  const picked =
    (effectiveCam
      ? matches.find((tx) => (tx.camera_name || '').trim().toLowerCase() === effectiveCam)
      : undefined) || matches[0];

  if (!picked.session_id) return null;

  // Optional MM:SS offset if present inside labelText (e.g. @ 00:16)
  const offsetMatch = labelText.match(/(?:@|\()\s*(\d{1,2}):(\d{2})\s*\)?/);
  const startSec = offsetMatch
    ? Number(offsetMatch[1]) * 60 + Number(offsetMatch[2])
    : 0;

  return {
    sessionId: picked.session_id,
    startSec,
    videoName: picked.video_name,
    matchedTime: timeMatch[1],
  };
}

function formatDuration(sec?: number | null): string {
  if (!sec || sec <= 0) return '—';
  const total = Math.round(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function formatScheduleTime(hhmm?: string): string {
  const [hStr, mStr] = (hhmm || '22:00').split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm || '22:00';
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export default function AudioSummariesPage() {
  const router = useRouter();
  const [days, setDays] = useState<DayListItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getLocalTodayIso());
  const [dayDetail, setDayDetail] = useState<DayDetailResponse | null>(null);
  const [settings, setSettings] = useState<AudioSummarySettings>({
    auto_transcribe_enabled: true,
    auto_summary_enabled: false,
    transcribe_time: '22:00',
    summary_time: '23:00',
    timezone: 'Asia/Kolkata',
  });

  const [isLoadingDays, setIsLoadingDays] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(true);
  const [isForcingTranscribe, setIsForcingTranscribe] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isForceModalOpen, setIsForceModalOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const loadDays = useCallback(async (keepSelected = true) => {
    setIsLoadingDays(true);
    try {
      const res = await listAudioDays();
      const items = res.data || [];
      setDays(items);
      if (!keepSelected && items.length > 0) {
        setSelectedDate(items[0].date);
      }
    } catch {
      // handled by apiClient
    } finally {
      setIsLoadingDays(false);
    }
  }, []);

  const loadDayDetail = useCallback(async (targetDate: string, silent = false) => {
    if (!silent) setIsLoadingDetail(true);
    try {
      const res = await getDayAudioDetail(targetDate);
      if (res.data) {
        setDayDetail(res.data);
        setSettings(res.data.settings);
      }
    } catch {
      // handled by apiClient
    } finally {
      if (!silent) setIsLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    loadDays(false);
  }, [loadDays]);

  useEffect(() => {
    if (selectedDate) {
      loadDayDetail(selectedDate);
    }
  }, [selectedDate, loadDayDetail]);

  // Poll while any transcript is pending/processing
  const hasActiveProcessing = useMemo(() => {
    if (!dayDetail) return false;
    return (
      dayDetail.transcripts.some((t) => t.status === 'pending' || t.status === 'processing') ||
      dayDetail.pending_videos.some((v) => v.status === 'pending' || v.status === 'processing')
    );
  }, [dayDetail]);

  useEffect(() => {
    if (!hasActiveProcessing || !selectedDate) return;
    const timer = setInterval(() => {
      loadDayDetail(selectedDate, true);
      loadDays(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [hasActiveProcessing, selectedDate, loadDayDetail, loadDays]);

  const handleToggleAutoSummary = async () => {
    const nextVal = !settings.auto_summary_enabled;
    setIsSavingSettings(true);
    try {
      const res = await updateAudioSummarySettings({ auto_summary_enabled: nextVal });
      if (res.data) {
        setSettings(res.data);
        toast.success(
          nextVal
            ? 'Auto-summary enabled for 11:00 PM daily'
            : 'Auto-summary disabled (on-demand only)',
        );
      }
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleToggleAutoTranscribe = async () => {
    const nextVal = !settings.auto_transcribe_enabled;
    setIsSavingSettings(true);
    try {
      const res = await updateAudioSummarySettings({ auto_transcribe_enabled: nextVal });
      if (res.data) {
        setSettings(res.data);
        toast.success(
          nextVal
            ? '10:00 PM nightly audio transcription enabled'
            : '10:00 PM nightly audio transcription paused',
        );
      }
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleForceProcessConfirm = async (forceRetranscribe: boolean) => {
    setIsForcingTranscribe(true);
    try {
      const res = await forceTranscribeDay(selectedDate, forceRetranscribe);
      setIsForceModalOpen(false);
      if (res.data && res.data.queued_count > 0) {
        toast.success(res.data.message);
      } else {
        toast(res.data?.message || 'No videos queued');
      }
      await Promise.all([loadDayDetail(selectedDate, true), loadDays(true)]);
    } finally {
      setIsForcingTranscribe(false);
    }
  };

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const res = await generateDaySummary(selectedDate, true);
      if (res.data) {
        toast.success(`Daily audio summary ready for ${selectedDate}`);
        await Promise.all([loadDayDetail(selectedDate, true), loadDays(true)]);
      }
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleCopySummary = () => {
    const md = dayDetail?.summary?.summary_markdown;
    if (!md) return;
    navigator.clipboard.writeText(md);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const totalVideosForDay = useMemo(() => {
    if (!dayDetail) return 0;
    const txIds = new Set(dayDetail.transcripts.map((t) => t.id));
    const unprocessedOnly = dayDetail.pending_videos.filter((p) => p.status === 'unprocessed').length;
    return txIds.size + unprocessedOnly;
  }, [dayDetail]);

  const pendingOrFailedCount = useMemo(() => {
    if (!dayDetail) return 0;
    return dayDetail.pending_videos.length;
  }, [dayDetail]);

  const cleanTranscriptCount = useMemo(() => {
    if (!dayDetail) return 0;
    return dayDetail.transcripts.filter((t) => t.status === 'completed' && t.clean_transcript).length;
  }, [dayDetail]);

  // Group transcripts chronologically into Morning -> Noon -> Evening -> Night for timeline context
  const groupedTimeline = useMemo(() => {
    const groups: Record<DayPhase, VideoTranscript[]> = {
      Morning: [],
      Noon: [],
      Evening: [],
      Night: [],
    };
    const sorted = [...(dayDetail?.transcripts || [])].sort(
      (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime(),
    );
    for (const tx of sorted) {
      groups[getPhaseFromIso(tx.recorded_at)].push(tx);
    }
    return PHASE_ORDER.map((phase) => ({
      phase,
      items: groups[phase],
    })).filter((g) => g.items.length > 0);
  }, [dayDetail]);

  const summary = dayDetail?.summary;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileAudio className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Daily Audio Transcripts & Summaries
              </h1>
              <p className="text-xs text-muted-foreground">
                Chronological speech transcripts (Morning → Noon → Evening) & audio-only conversation summaries
              </p>
            </div>
          </div>
        </div>

        {/* Cron Schedule Controls & Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Auto-Transcribe Toggle */}
          <button
            type="button"
            onClick={handleToggleAutoTranscribe}
            disabled={isSavingSettings}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              settings.auto_transcribe_enabled
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-border bg-secondary/40 text-muted-foreground'
            }`}
            title={`Toggle nightly ${formatScheduleTime(settings.transcribe_time)} audio transcription cron job`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>
              {formatScheduleTime(settings.transcribe_time)} Auto-Transcribe:{' '}
              {settings.auto_transcribe_enabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Auto-Summary Toggle */}
          <button
            type="button"
            onClick={handleToggleAutoSummary}
            disabled={isSavingSettings}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              settings.auto_summary_enabled
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border bg-secondary/40 text-muted-foreground'
            }`}
            title={`Toggle nightly ${formatScheduleTime(settings.summary_time)} daily summary cron job`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {formatScheduleTime(settings.summary_time)} Auto-Summary:{' '}
              {settings.auto_summary_enabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Force Process Button (Double Confirmation Modal) */}
          <button
            type="button"
            onClick={() => setIsForceModalOpen(true)}
            disabled={totalVideosForDay === 0 || isForcingTranscribe}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-400 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>
              Force Process Audio{pendingOrFailedCount > 0 ? ` (${pendingOrFailedCount})` : ''}
            </span>
          </button>

          {/* On-Demand Generate Summary Button */}
          <button
            type="button"
            onClick={handleGenerateSummary}
            disabled={isGeneratingSummary || cleanTranscriptCount === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isGeneratingSummary ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{summary ? 'Regenerate Summary' : 'Generate Day Summary'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Day-by-Day Picker + Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Day-by-Day Selector */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4 lg:col-span-3 h-fit">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Calendar className="h-4 w-4 text-primary" />
              <span>Day-by-Day</span>
            </div>
            <button
              type="button"
              onClick={() => {
                loadDays(true);
                loadDayDetail(selectedDate);
              }}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingDays ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
          />

          <div className="max-h-[540px] space-y-1.5 overflow-y-auto pr-1">
            {days.length === 0 && !isLoadingDays ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No uploaded video days found yet.
              </p>
            ) : (
              days.map((d) => {
                const isSelected = d.date === selectedDate;
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-xs'
                        : 'border-border/70 bg-background/60 hover:bg-secondary/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">{d.date}</span>
                      {d.summary_status === 'completed' ? (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                          Summarized
                        </span>
                      ) : d.pending_count > 0 ? (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                          {d.pending_count} Pending
                        </span>
                      ) : (
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          On-demand
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span>{d.total_videos} video{d.total_videos === 1 ? '' : 's'}</span>
                      <span>•</span>
                      <span>{d.meaningful_count} clean transcript{d.meaningful_count === 1 ? '' : 's'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Whole-Day Summary + Chronological Timeline */}
        <div className="space-y-6 lg:col-span-9">
          {isLoadingDetail ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Whole-Day Audio Summary Card */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <h2 className="text-base font-bold text-foreground">
                        Whole-Day Conversation Summary — {selectedDate}
                      </h2>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Audio-only synthesis from {cleanTranscriptCount} clean video transcript(s). Broken 1–2 line fragments & noise excluded.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {summary?.generation_mode && (
                      <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {summary.generation_mode === 'cron'
                          ? `Generated by ${formatScheduleTime(settings.summary_time)} Cron`
                          : 'Generated On-Demand'}
                      </span>
                    )}
                    {summary?.summary_markdown && (
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                      >
                        {copiedSummary ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {summary && summary.status === 'completed' && summary.summary_markdown ? (
                  <div className="space-y-5">
                    {summary.key_topics && summary.key_topics.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {summary.key_topics.map((topic, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="max-w-none text-sm leading-relaxed text-foreground/95 space-y-2">
                      <ReactMarkdown
                        components={{
                          h2: ({ children }) => (
                            <h2 className="text-sm font-bold text-foreground mt-4 mb-1.5 first:mt-0">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-xs font-bold uppercase tracking-wider text-primary mt-4 mb-2 first:mt-0 border-b border-border/50 pb-1">
                              {children}
                            </h3>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc pl-5 space-y-1.5 my-1.5">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal pl-5 space-y-1.5 my-1.5">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="text-sm text-foreground/90 leading-relaxed marker:text-primary">
                              {children}
                            </li>
                          ),
                          p: ({ children }) => (
                            <p className="text-sm text-foreground/90 leading-relaxed my-1.5">
                              {children}
                            </p>
                          ),
                          strong: ({ children }) => {
                            const text = extractTextFromChildren(children);
                            const target = resolveTranscriptTarget(
                              text,
                              dayDetail?.transcripts || [],
                              null,
                              settings.timezone,
                            );
                            if (target) {
                              const idx = text.indexOf(target.matchedTime);
                              const before = idx >= 0 ? text.slice(0, idx) : '';
                              const after = idx >= 0 ? text.slice(idx + target.matchedTime.length) : '';
                              return (
                                <strong className="font-semibold text-foreground">
                                  {before}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      router.push(
                                        `/analytics?sessionId=${target.sessionId}&t=${target.startSec}`,
                                      )
                                    }
                                    title={`Open "${target.videoName}" at ${target.startSec}s`}
                                    className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/25 hover:border-primary/70 transition-colors cursor-pointer align-baseline mx-0.5"
                                  >
                                    <Play className="h-2.5 w-2.5 fill-current shrink-0" />
                                    <span>{target.matchedTime}</span>
                                  </button>
                                  {after}
                                </strong>
                              );
                            }
                            return (
                              <strong className="font-semibold text-foreground">
                                {children}
                              </strong>
                            );
                          },
                        }}
                      >
                        {summary.summary_markdown}
                      </ReactMarkdown>
                    </div>

                    {summary.highlights && summary.highlights.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-border/60">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Chronological Conversation Highlights
                        </h3>
                        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                          {summary.highlights.map((h, i) => {
                            const target = resolveTranscriptTarget(
                              h.time_label,
                              dayDetail?.transcripts || [],
                              h.camera_name,
                              settings.timezone,
                            );
                            return (
                              <div
                                key={i}
                                className="rounded-xl border border-border/80 bg-background/60 p-3 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px] text-primary font-semibold">
                                  {target ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        router.push(
                                          `/analytics?sessionId=${target.sessionId}&t=${target.startSec}`,
                                        )
                                      }
                                      title={`Open "${target.videoName}" at ${target.startSec}s`}
                                      className="inline-flex items-center gap-1 rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary/20 hover:border-primary/60 transition-colors cursor-pointer"
                                    >
                                      <Play className="h-2.5 w-2.5 fill-current shrink-0" />
                                      <span>{h.time_label}</span>
                                    </button>
                                  ) : (
                                    <span>{h.time_label}</span>
                                  )}
                                  {h.camera_name && (
                                    <span className="text-muted-foreground font-normal">{h.camera_name}</span>
                                  )}
                                </div>
                                <div className="font-semibold text-foreground">{h.topic}</div>
                                <p className="text-muted-foreground leading-relaxed">{h.summary}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : summary && summary.status === 'no_speech' ? (
                  <div className="rounded-xl border border-border bg-secondary/30 p-4 text-xs text-muted-foreground">
                    {summary.summary_markdown || 'No meaningful spoken conversations were detected for this day.'}
                  </div>
                ) : summary && summary.status === 'failed' ? (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{summary.error_message || 'Daily summary generation failed.'}</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-8 text-center">
                    <Sparkles className="h-6 w-6 text-muted-foreground/60" />
                    <p className="text-xs text-muted-foreground max-w-md">
                      {cleanTranscriptCount > 0
                        ? 'Clean transcripts are ready for this day. Click "Generate Day Summary" to synthesize all conversations.'
                        : `Transcribe uploaded videos first (via ${formatScheduleTime(settings.transcribe_time)} cron or Force Process Audio), then generate the day summary.`}
                    </p>
                  </div>
                )}
              </div>

              {/* Unprocessed Videos Notice (uploaded today, awaiting 10 PM cron or Force Process) */}
              {dayDetail && dayDetail.pending_videos.filter((p) => p.status === 'unprocessed').length > 0 && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                      <Clock className="h-4 w-4" />
                      <span>
                        {dayDetail.pending_videos.filter((p) => p.status === 'unprocessed').length} Uploaded Video(s) Awaiting {formatScheduleTime(settings.transcribe_time)} Cron
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsForceModalOpen(true)}
                      className="text-xs font-semibold text-amber-400 underline hover:text-amber-300 cursor-pointer"
                    >
                      Force Process Now
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dayDetail.pending_videos
                      .filter((p) => p.status === 'unprocessed')
                      .map((v, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] text-foreground/85"
                        >
                          <Video className="h-3 w-3 text-muted-foreground" />
                          <span>{v.video_name}</span>
                          <span className="text-muted-foreground">({formatTimeLabel(v.recorded_at)})</span>
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {/* Chronological Clean Transcripts Timeline */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Mic className="h-4 w-4 text-primary" />
                    <span>Chronological Video Transcripts</span>
                  </h2>
                  {hasActiveProcessing && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-primary">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Transcribing audio...
                    </span>
                  )}
                </div>

                {groupedTimeline.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-xs text-muted-foreground">
                    No processed audio transcripts for {selectedDate} yet.
                  </div>
                ) : (
                  groupedTimeline.map(({ phase, items }) => {
                    const meta = getPhaseMeta(phase);
                    const PhaseIcon = meta.icon;
                    return (
                      <div key={phase} className="space-y-3">
                        {/* Timeline Phase Context Divider */}
                        <div className="flex items-center gap-2.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.accent}`}>
                            <PhaseIcon className="h-3.5 w-3.5" />
                            <span>{phase}</span>
                          </span>
                          <span className="text-[11px] text-muted-foreground">{meta.range}</span>
                          <div className="h-px flex-1 bg-border/60" />
                        </div>

                        {/* Videos in this phase (strictly ordered by recorded_at) */}
                        <div className="space-y-3 pl-2 border-l-2 border-border/60 ml-3">
                          {items.map((tx) => (
                            <div
                              key={tx.id}
                              className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3 ml-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <Video className="h-4 w-4 text-primary shrink-0" />
                                  <div>
                                    <div className="text-sm font-semibold text-foreground">
                                      {tx.video_name}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                      <span>{formatTimeLabel(tx.recorded_at)}</span>
                                      {tx.camera_name && (
                                        <>
                                          <span>•</span>
                                          <span>Camera: {tx.camera_name}</span>
                                        </>
                                      )}
                                      <span>•</span>
                                      <span>Duration: {formatDuration(tx.duration_seconds)}</span>
                                      {tx.language && (
                                        <>
                                          <span>•</span>
                                          <span>{tx.language}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Status Badge */}
                                {tx.status === 'completed' ? (
                                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                                    Clean Transcript
                                  </span>
                                ) : tx.status === 'pending' || tx.status === 'processing' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    {tx.status === 'processing' ? 'Transcribing' : 'Queued'}
                                  </span>
                                ) : tx.status === 'no_audio' || tx.status === 'no_meaningful_speech' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    <VolumeX className="h-3 w-3" />
                                    {tx.status === 'no_audio' ? 'No Audio Track' : 'No Meaningful Speech'}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-400">
                                    Failed
                                  </span>
                                )}
                              </div>

                              {/* Clean Transcript Content */}
                              {tx.status === 'completed' && (
                                <div className="rounded-xl border border-border/70 bg-background/60 p-3.5 space-y-2">
                                  {tx.segments && tx.segments.length > 0 ? (
                                    <div className="space-y-1.5">
                                      {tx.segments.map((seg, idx) => (
                                        <div key={idx} className="flex gap-2.5 text-xs leading-relaxed">
                                          <span className="shrink-0 font-mono text-[11px] text-primary/90 pt-0.5">
                                            [{seg.timestamp_label}]
                                          </span>
                                          <div className="text-foreground/95">
                                            {seg.speaker && (
                                              <span className="font-semibold text-foreground mr-1.5">
                                                {seg.speaker}:
                                              </span>
                                            )}
                                            <span>{seg.text}</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/95">
                                      {tx.clean_transcript}
                                    </p>
                                  )}
                                </div>
                              )}

                              {tx.status === 'failed' && tx.error_message && (
                                <p className="text-xs text-rose-400">{tx.error_message}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Double Confirmation Modal for Force Processing Uploaded Footage */}
      <ConfirmForceProcessModal
        open={isForceModalOpen}
        onClose={() => setIsForceModalOpen(false)}
        onConfirm={handleForceProcessConfirm}
        dateLabel={selectedDate}
        pendingCount={pendingOrFailedCount}
        totalVideos={totalVideosForDay}
        loading={isForcingTranscribe}
      />
    </div>
  );
}
