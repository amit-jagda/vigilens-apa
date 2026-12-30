'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileAudio, Loader2, ShieldAlert } from 'lucide-react';

export interface ConfirmForceProcessModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (forceRetranscribe: boolean) => void | Promise<void>;
  dateLabel: string;
  pendingCount: number;
  totalVideos: number;
  loading?: boolean;
}

export function ConfirmForceProcessModal({
  open,
  onClose,
  onConfirm,
  dateLabel,
  pendingCount,
  totalVideos,
  loading = false,
}: ConfirmForceProcessModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [forceRetranscribe, setForceRetranscribe] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(1);
      setForceRetranscribe(pendingCount === 0 && totalVideos > 0);
    }
  }, [open, pendingCount, totalVideos]);

  if (!open) return null;

  const targetCount = forceRetranscribe ? totalVideos : pendingCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md select-none"
      onClick={() => !loading && onClose()}
    >
      <div
        className="border-border bg-card w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`h-1 w-full bg-gradient-to-r ${
            step === 1 ? 'from-primary to-sky-400' : 'from-amber-500 to-orange-500'
          }`}
        />
        <div className="space-y-5 p-6">
          <div className="flex items-start gap-4">
            <div
              className={`shrink-0 rounded-xl border p-3 ${
                step === 1
                  ? 'border-primary/20 bg-primary/10 text-primary'
                  : 'border-amber-500/20 bg-amber-500/10 text-amber-500'
              }`}
            >
              {step === 1 ? (
                <FileAudio className="h-6 w-6" />
              ) : (
                <ShieldAlert className="h-6 w-6" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  Step {step} of 2
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {dateLabel}
                </span>
              </div>
              <h2 className="text-foreground text-base font-bold tracking-tight">
                {step === 1
                  ? 'Force Process Uploaded Audio?'
                  : 'Final Confirmation Required'}
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {step === 1
                  ? 'Normally, all uploaded footage for the day is automatically transcribed by the 10:00 PM scheduled job. Force processing immediately extracts audio and transcribes footage uploaded so far.'
                  : `You are about to immediately queue ${targetCount} uploaded video(s) from ${dateLabel} for Gemini audio transcription.`}
              </p>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-3 rounded-xl border border-border bg-secondary/40 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total videos on {dateLabel}</span>
                <span className="font-semibold text-foreground">{totalVideos}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Pending / untranscribed</span>
                <span className="font-semibold text-primary">{pendingCount}</span>
              </div>
              {totalVideos > 0 && (
                <label className="flex items-center gap-2 pt-1.5 border-t border-border/60 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forceRetranscribe}
                    onChange={(e) => setForceRetranscribe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-border accent-primary"
                  />
                  <span className="text-foreground/90">
                    Re-process already transcribed videos too ({totalVideos} total)
                  </span>
                </label>
              )}
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
              <div className="space-y-1 text-foreground/90">
                <p className="font-semibold">Please confirm again to start processing.</p>
                <p className="text-muted-foreground">
                  Videos will be transcribed chronologically (Morning → Noon → Evening) using Gemini audio processing.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            {step === 1 ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={loading || targetCount === 0}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  Continue ({targetCount})
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => onConfirm(forceRetranscribe)}
                  disabled={loading || targetCount === 0}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Yes, Process Now
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
