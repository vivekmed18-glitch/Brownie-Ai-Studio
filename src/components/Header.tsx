import React from 'react';
import { Sparkles, Download, Wand2, Scissors, Layers, Film, Upload, Highlighter, Youtube, Undo2, Redo2, Tag, DollarSign, ExternalLink, Palette } from 'lucide-react';
import { PageRoute } from '../types/routes';
import { COLOR_THEMES, getActiveTheme, applyTheme } from '../utils/theme';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  activeStudioTab?: 'editor' | 'thumbnails' | 'tools' | 'youtube';
  onSelectStudioTab?: (tab: 'editor' | 'thumbnails' | 'tools' | 'youtube') => void;
  onExportVideo: () => void;
  onExportSRT: () => void;
  onUploadFile: (file: File) => void;
  onUploadSubtitleFile?: (file: File) => void;
  isExporting: boolean;
  videoTitle?: string;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  activeStudioTab = 'editor',
  onSelectStudioTab,
  onExportVideo,
  onExportSRT,
  onUploadFile,
  onUploadSubtitleFile,
  isExporting,
  videoTitle = 'Untitled_Clip.mp4',
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo
}) => {
  const [currentTheme, setCurrentTheme] = React.useState<string>(() => getActiveTheme());

  const handleThemeChange = (themeId: string) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
  };
  return (
    <header className="sticky top-0 z-50 border-b border-[#FFF0D5]/15 bg-[#05355B]/95 backdrop-blur-md px-3 sm:px-4 h-14 flex items-center shadow-md">
      <div className="mx-auto flex max-w-[1700px] w-full items-center justify-between gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
        {/* Left: Brand Logo & Internal Home Link */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => onNavigate('studio')}
            className="flex items-center gap-2.5 focus:outline-none group text-left"
            title="BrownieAI Studio Home"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#F5E500] to-[#E5D600] shadow-md shadow-[#F5E500]/25 group-hover:scale-105 transition-transform">
              <Sparkles className="h-4 w-4 text-[#07518A] fill-[#07518A]" />
            </div>
            <span className="font-extrabold text-base text-[#FFF0D5] tracking-tight">
              brownie<span className="text-[#F5E500] font-black">AI</span>
            </span>
          </button>

          <span className="hidden sm:inline text-[#FFF0D5]/30 font-light">/</span>
          <span
            className="hidden sm:inline text-xs text-[#FFF0D5]/80 font-mono font-medium max-w-[140px] md:max-w-[180px] truncate"
            title={videoTitle}
          >
            {videoTitle}
          </span>

          {/* Undo / Redo Controls */}
          {onUndo && onRedo && (
            <div className="hidden md:flex items-center gap-0.5 bg-[#042845] border border-[#FFF0D5]/15 rounded-lg p-0.5 ml-1">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                className={`p-1 rounded text-xs transition-colors ${
                  canUndo ? 'text-[#FFF0D5] hover:bg-white/10' : 'text-[#FFF0D5]/20 cursor-not-allowed'
                }`}
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                className={`p-1 rounded text-xs transition-colors ${
                  canRedo ? 'text-[#FFF0D5] hover:bg-white/10' : 'text-[#FFF0D5]/20 cursor-not-allowed'
                }`}
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Auto-Saved Status */}
          <div className="hidden lg:flex items-center gap-1.5 text-[10px] text-[#F5E500] bg-[#F5E500]/15 border border-[#F5E500]/30 px-2 py-0.5 rounded-full font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5E500] animate-pulse" />
            <span>Auto-saved</span>
          </div>
        </div>

        {/* Center: 4 Top-Level Page Route Slugs (Internal Links) - Guaranteed Never Collapsed */}
        <nav className="flex items-center gap-1 rounded-xl border border-[#FFF0D5]/15 bg-[#042845] p-1 shadow-inner shrink-0 min-w-max">
          {/* Page 1: / (Studio) */}
          <button
            onClick={() => {
              onNavigate('studio');
              if (onSelectStudioTab) onSelectStudioTab('editor');
            }}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
              currentRoute === 'studio'
                ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/25 font-black'
                : 'text-[#FFF0D5]/80 hover:text-[#FFF0D5] hover:bg-white/10'
            }`}
          >
            <Film className="h-3.5 w-3.5 shrink-0" />
            <span>Studio</span>
          </button>

          {/* Page 2: /styles */}
          <button
            onClick={() => onNavigate('styles')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
              currentRoute === 'styles'
                ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/25 font-black'
                : 'text-[#FFF0D5]/80 hover:text-[#FFF0D5] hover:bg-white/10'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>Styles</span>
          </button>

          {/* Page 3: /features */}
          <button
            onClick={() => onNavigate('features')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
              currentRoute === 'features'
                ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/25 font-black'
                : 'text-[#FFF0D5]/80 hover:text-[#FFF0D5] hover:bg-white/10'
            }`}
          >
            <Youtube className="h-3.5 w-3.5 shrink-0" />
            <span>YouTube Suite</span>
          </button>

          {/* Page 4: /pricing */}
          <button
            onClick={() => onNavigate('pricing')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
              currentRoute === 'pricing'
                ? 'bg-[#F5E500] text-[#07518A] shadow-md shadow-[#F5E500]/25 font-black'
                : 'text-[#FFF0D5]/80 hover:text-[#FFF0D5] hover:bg-white/10'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5 shrink-0" />
            <span>Pricing</span>
          </button>
        </nav>

        {/* Right: Quick Action Controls & Export */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Live Color Theme Switcher */}
          <div className="relative flex items-center" title="Switch Theme Palette">
            <label htmlFor="theme-select-header" className="sr-only">Color Theme</label>
            <div className="relative flex items-center">
              <Palette className="h-3.5 w-3.5 text-[var(--accent-color)] absolute left-2.5 pointer-events-none" />
              <select
                id="theme-select-header"
                value={currentTheme}
                onChange={(e) => handleThemeChange(e.target.value)}
                aria-label="Color Theme Palette"
                className="theme-selector-pill rounded-lg pl-7 pr-2.5 py-1 text-xs font-semibold cursor-pointer shadow-sm appearance-auto"
              >
                {COLOR_THEMES.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.emoji} {theme.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Caption Highlight Shortcut */}
          <button
            onClick={() => {
              const transcriptBtn = document.querySelector('[data-tool="highlight"]') as HTMLButtonElement | null;
              if (transcriptBtn) transcriptBtn.click();
            }}
            title="Toggle Caption Emphasis Highlight"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white/10 hover:bg-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-sm"
          >
            <Highlighter className="h-3.5 w-3.5 text-[var(--accent-color)]" />
            <span className="hidden md:inline">Highlight</span>
          </button>

          <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#FFF0D5]/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#FFF0D5] transition-colors hover:bg-white/15">
            <Upload className="h-3.5 w-3.5 text-[#F5E500]" />
            <span className="hidden lg:inline">Upload</span>
            <input
              type="file"
              accept="video/*,audio/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  onUploadFile(e.target.files[0]);
                  onNavigate('studio');
                }
              }}
            />
          </label>

          <button
            onClick={onExportSRT}
            className="hidden md:inline-flex items-center gap-1 rounded-lg border border-[#FFF0D5]/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#FFF0D5] hover:bg-white/15 transition-colors"
            title="Export clean SRT subtitle track"
          >
            <Download className="h-3.5 w-3.5" />
            <span>SRT</span>
          </button>

          <button
            onClick={() => {
              if (currentRoute !== 'studio') onNavigate('studio');
              onExportVideo();
            }}
            disabled={isExporting}
            className="flex items-center gap-1.5 rounded-lg bg-[#F5E500] hover:bg-[#FFE600] text-[#07518A] px-3.5 py-1 text-xs font-black transition-all shadow-md shadow-[#F5E500]/30 hover:scale-[1.02] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Export MP4'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
