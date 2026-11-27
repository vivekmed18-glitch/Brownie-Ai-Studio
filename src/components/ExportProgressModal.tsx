import React from 'react';
import { Film, Download, CheckCircle2, AlertCircle, X, Loader2, Sparkles, RefreshCw } from 'lucide-react';

export interface ExportProgressModalProps {
  isOpen: boolean;
  status: 'rendering' | 'completed' | 'error';
  progress: number;
  fileName?: string;
  downloadUrl?: string | null;
  errorMessage?: string;
  onClose: () => void;
  onCancel?: () => void;
  onDownloadAgain?: () => void;
}

export const ExportProgressModal: React.FC<ExportProgressModalProps> = ({
  isOpen,
  status,
  progress,
  fileName,
  downloadUrl,
  errorMessage,
  onClose,
  onCancel,
  onDownloadAgain,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all duration-200"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#141419] p-6 shadow-2xl text-white overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-[#07518A]/20 blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          onClick={status === 'rendering' ? onCancel : onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          title={status === 'rendering' ? 'Cancel Export' : 'Close Dialog'}
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* STATE 1: RENDERING */}
        {status === 'rendering' && (
          <div className="flex flex-col items-center text-center space-y-4 pt-2 pb-1">
            <div className="relative flex items-center justify-center h-16 w-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-inner">
              <Film className="h-7 w-7 animate-pulse" />
              <div className="absolute inset-0 rounded-2xl border-2 border-amber-400/40 border-t-amber-400 animate-spin" />
            </div>

            <div className="space-y-1">
              <h3 id="export-modal-title" className="text-lg font-bold text-white">
                Exporting Burned-in Video
              </h3>
              <p className="text-xs text-zinc-400">
                Compositing video frames, styled captions, and audio track...
              </p>
            </div>

            {/* Progress percentage & progress bar */}
            <div className="w-full space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {progress < 15
                    ? 'Initializing canvas & audio...'
                    : progress < 95
                    ? `Recording frames in real-time (${progress}%)...`
                    : 'Finalizing MP4 file & packaging...'}
                </span>
                <span className="text-white font-bold">{progress}%</span>
              </div>

              <div className="w-full h-3 bg-zinc-800/80 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-all duration-200 shadow-sm"
                  style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/5 p-3 text-[11px] text-zinc-400 text-left space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-xs">
                <span>⏱️ Real-Time 1:1 Rendering Notice</span>
              </div>
              <p className="leading-relaxed">
                To keep your video audio in sync with zero robotic pitch distortion, client-side rendering records at natural 1.0x playback speed (e.g. a 30s video takes ~30 seconds).
              </p>
            </div>

            <p className="text-[11px] text-zinc-500 pt-0.5">
              Please keep this browser tab active during recording for optimal frame pacing.
            </p>

            <div className="w-full pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
              >
                Cancel Export
              </button>
            </div>
          </div>
        )}

        {/* STATE 2: COMPLETED */}
        {status === 'completed' && (
          <div className="flex flex-col items-center text-center space-y-4 pt-2 pb-1">
            <div className="relative flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="h-8 w-8" />
              <div className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F5E500] text-[#07518A]">
                <Sparkles className="h-2.5 w-2.5" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 id="export-modal-title" className="text-lg font-bold text-white">
                Video Exported Successfully! 🎉
              </h3>
              <p className="text-xs text-zinc-300">
                Your video file with burned-in subtitles is downloaded and ready to share.
              </p>
            </div>

            {/* File info card */}
            <div className="w-full rounded-xl border border-white/10 bg-white/5 p-3 flex items-center gap-3 text-left">
              <div className="h-10 w-10 shrink-0 rounded-lg bg-white/10 flex items-center justify-center text-amber-400">
                <Film className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate" title={fileName}>
                  {fileName || 'BrownieAI_Short.mp4'}
                </p>
                <p className="text-[11px] text-emerald-400 font-medium">
                  ✓ Saved directly to your Downloads folder
                </p>
              </div>
            </div>

            <div className="w-full flex flex-col sm:flex-row gap-2 pt-2">
              {onDownloadAgain && (
                <button
                  type="button"
                  onClick={onDownloadAgain}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] px-4 py-2.5 text-xs font-black shadow-md shadow-[#F5E500]/20 hover:scale-[1.01] transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Again</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* STATE 3: ERROR */}
        {status === 'error' && (
          <div className="flex flex-col items-center text-center space-y-4 pt-2 pb-1">
            <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertCircle className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <h3 id="export-modal-title" className="text-lg font-bold text-white">
                Export Notice
              </h3>
              <p className="text-xs text-rose-300">
                {errorMessage || 'Video export encountered an issue during compositing.'}
              </p>
            </div>

            <p className="text-[11px] text-zinc-400">
              Tip: Ensure the video is loaded and preview playback is operational, then click try again.
            </p>

            <div className="w-full flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-white/10 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
