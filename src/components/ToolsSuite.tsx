import React from 'react';
import { FileText, Download } from 'lucide-react';
import { VideoJoiner } from './VideoJoiner';

interface ToolsSuiteProps {
  onExportSRT: () => void;
  onExportASS?: () => void;
}

export const ToolsSuite: React.FC<ToolsSuiteProps> = ({ onExportSRT, onExportASS }) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4">
      {/* Multi-Clip Video Joiner */}
      <VideoJoiner />

      {/* SRT & Subtitle Export Utility */}
      <div className="glass-panel p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-studio-border/60 pb-3 mb-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <FileText className="h-5 w-5 text-brownie-400" /> Subtitle & Timestamp Exporters
            </h3>
            <p className="text-xs text-studio-muted mt-0.5">
              Download word-level transcript subtitles in standard .SRT, Advanced SubStation Alpha (.ASS), or JSON format.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-elevated p-4 rounded-xl flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white">Standard .SRT Subtitles</h4>
              <p className="text-[11px] text-studio-muted">For Premiere Pro, Final Cut, or YouTube</p>
            </div>
            <button
              onClick={onExportSRT}
              className="flex items-center gap-1.5 bg-studio-surface hover:bg-studio-hover text-brownie-400 border border-studio-border px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Download .SRT
            </button>
          </div>

          <div className="glass-elevated p-4 rounded-xl flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white">Styled .ASS Subtitles</h4>
              <p className="text-[11px] text-studio-muted">For FFmpeg & CapCut burning</p>
            </div>
            <button
              onClick={onExportASS || onExportSRT}
              className="flex items-center gap-1.5 bg-studio-surface hover:bg-studio-hover text-amber-400 border border-studio-border px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Download .ASS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
