import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  Crosshair,
  Eye,
  Sun,
  Moon,
  BookOpen,
  Languages,
  SlidersHorizontal
} from 'lucide-react';

const SPEED_OPTIONS = [0.75, 0.9, 1.0, 1.15, 1.25, 1.5];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function BookAudioPlayerDock({
  isPlaying,
  isAudioLoading,
  audioError,
  currentTime,
  duration,
  playbackRate,
  autoScroll,
  focusMode,
  readerTheme,
  fontSize,
  showViTranslation,
  isEn,
  activeChapterTitle,
  voiceLabel,
  onTogglePlay,
  onSeek,
  onSkipSeconds,
  onPrevParagraph,
  onNextParagraph,
  onChangeRate,
  onToggleAutoScroll,
  onToggleFocusMode,
  onChangeTheme,
  onChangeFontSize,
  onToggleViTranslation
}) {
  const [showMobilePrefs, setShowMobilePrefs] = useState(false);
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const dockBg =
    readerTheme === 'dark'
      ? 'bg-slate-900/95 border-slate-800 text-slate-100'
      : readerTheme === 'sepia'
      ? 'bg-[#f4ecd8]/95 border-[#e2d5b5] text-[#3d3122]'
      : 'bg-white/95 border-slate-200 text-slate-800';

  const subtleText =
    readerTheme === 'dark'
      ? 'text-slate-400'
      : readerTheme === 'sepia'
      ? 'text-[#7c6a51]'
      : 'text-slate-500';

  const pillBtn =
    readerTheme === 'dark'
      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
      : readerTheme === 'sepia'
      ? 'bg-[#eae0c7] hover:bg-[#dfd2b3] text-[#3d3122] border-[#d5c5a1]'
      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200';

  return (
    <div className={`sticky bottom-0 z-30 border-t backdrop-blur-md transition-colors ${dockBg}`}>
      {/* Mobile Reader Preferences Popover */}
      {showMobilePrefs && (
        <div className={`sm:hidden px-3 py-2 border-b flex items-center justify-between gap-1.5 ${dockBg}`}>
          <button
            type="button"
            onClick={onToggleAutoScroll}
            className={`flex-1 py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
              autoScroll ? 'bg-indigo-600 text-white border-indigo-600' : pillBtn
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{isEn ? 'Sync' : 'Cuộn'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`flex-1 py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
              focusMode ? 'bg-amber-500 text-white border-amber-500' : pillBtn
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isEn ? 'Focus' : 'Tập trung'}</span>
          </button>

          {!isEn && (
            <button
              type="button"
              onClick={onToggleViTranslation}
              className={`flex-1 py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                showViTranslation ? 'bg-emerald-600 text-white border-emerald-600' : pillBtn
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Dịch VI</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const order = ['sm', 'md', 'lg'];
              onChangeFontSize(order[(order.indexOf(fontSize) + 1) % order.length]);
            }}
            className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-extrabold cursor-pointer ${pillBtn}`}
          >
            {fontSize === 'sm' ? 'A-' : fontSize === 'lg' ? 'A+' : 'A'}
          </button>

          <button
            type="button"
            onClick={() => {
              const order = ['light', 'sepia', 'dark'];
              onChangeTheme(order[(order.indexOf(readerTheme) + 1) % order.length]);
            }}
            className={`p-1.5 rounded-xl border cursor-pointer ${pillBtn}`}
          >
            {readerTheme === 'dark' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : readerTheme === 'sepia' ? (
              <BookOpen className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      )}

      {/* Interactive Scrubber Bar */}
      <div className="px-3 sm:px-4 pt-2 sm:pt-2.5 pb-1">
        <div className="max-w-5xl mx-auto flex items-center gap-2 sm:gap-3">
          <span className={`text-[10px] sm:text-[11px] font-mono font-semibold tabular-nums w-9 sm:w-10 text-right ${subtleText}`}>
            {formatTime(currentTime)}
          </span>
          <div className="relative flex-1 group">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              aria-label={isEn ? 'Audio progress' : 'Tiến độ nghe'}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-indigo-600 bg-slate-300/70 dark:bg-slate-700"
              style={{
                background: `linear-gradient(to right, #4f46e5 ${progressPct}%, rgba(148,163,184,0.35) ${progressPct}%)`
              }}
            />
          </div>
          <span className={`text-[10px] sm:text-[11px] font-mono font-semibold tabular-nums w-9 sm:w-10 ${subtleText}`}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Main Controls Row */}
      <div className="px-3 sm:px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-3 pt-1">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2.5">
          {/* Left: Now Playing Meta */}
          <div className="hidden md:flex items-center gap-2.5 min-w-0 max-w-[260px]">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/15 text-indigo-600 flex items-center justify-center shrink-0">
              <Volume2 className={`w-4 h-4 ${isPlaying ? 'animate-pulse' : ''}`} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {activeChapterTitle || (isEn ? 'Introduction' : 'Giới thiệu')}
              </div>
              <div className={`text-[10px] truncate ${subtleText}`}>
                {audioError
                  ? (isEn ? 'Browser Speech Fallback Active' : 'Đang dùng giọng dự phòng trình duyệt')
                  : (voiceLabel || 'AI Neural Narrator')}
              </div>
            </div>
          </div>

          {/* Center: Transport Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onPrevParagraph}
              title={isEn ? 'Previous paragraph' : 'Đoạn trước'}
              className={`p-1.5 sm:p-2 rounded-xl border transition-colors cursor-pointer ${pillBtn}`}
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onSkipSeconds(-10)}
              title={isEn ? 'Back 10s' : 'Lùi 10 giây'}
              className={`px-1.5 sm:px-2 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-bold flex items-center gap-0.5 sm:gap-1 transition-colors cursor-pointer ${pillBtn}`}
            >
              <RotateCcw className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={isAudioLoading}
              aria-label={isPlaying ? (isEn ? 'Pause' : 'Tạm dừng') : (isEn ? 'Play' : 'Phát giọng đọc')}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center transition-all cursor-pointer disabled:opacity-60"
            >
              {isAudioLoading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 sm:w-5 h-4 sm:h-5 fill-current" />
              ) : (
                <Play className="w-4 sm:w-5 h-4 sm:h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkipSeconds(10)}
              title={isEn ? 'Forward 10s' : 'Tua 10 giây'}
              className={`px-1.5 sm:px-2 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-bold flex items-center gap-0.5 sm:gap-1 transition-colors cursor-pointer ${pillBtn}`}
            >
              <span>10s</span>
              <RotateCw className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
            </button>

            <button
              type="button"
              onClick={onNextParagraph}
              title={isEn ? 'Next paragraph' : 'Đoạn tiếp theo'}
              className={`p-1.5 sm:p-2 rounded-xl border transition-colors cursor-pointer ${pillBtn}`}
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right: Speed & Reading Preferences */}
          <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
            {/* Speed Selector */}
            <button
              type="button"
              onClick={() => {
                const idx = SPEED_OPTIONS.indexOf(playbackRate);
                const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
                onChangeRate(next);
              }}
              title={isEn ? 'Playback speed' : 'Tốc độ đọc'}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-extrabold tabular-nums transition-colors cursor-pointer ${pillBtn}`}
            >
              {playbackRate.toFixed(playbackRate === 1 ? 1 : 2).replace(/0$/, '')}x
            </button>

            {/* Mobile Preferences Toggle */}
            <button
              type="button"
              onClick={() => setShowMobilePrefs((v) => !v)}
              aria-label={isEn ? 'Reader display settings' : 'Tùy chỉnh hiển thị đọc'}
              className={`sm:hidden p-1.5 rounded-xl border transition-colors cursor-pointer ${
                showMobilePrefs ? 'bg-indigo-600 text-white border-indigo-600' : pillBtn
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {/* Desktop inline preferences */}
            <div className="hidden sm:flex items-center gap-1.5">

            {/* Auto-scroll toggle */}
            <button
              type="button"
              onClick={onToggleAutoScroll}
              title={isEn ? 'Auto-scroll synced text' : 'Tự động cuộn theo giọng đọc'}
              className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                autoScroll
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : pillBtn
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Sync' : 'Cuộn'}</span>
            </button>

            {/* Focus Mode toggle */}
            <button
              type="button"
              onClick={onToggleFocusMode}
              title={isEn ? 'Focus mode (dim non-active paragraphs)' : 'Chế độ tập trung (làm mờ đoạn chưa đọc)'}
              className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                focusMode
                  ? 'bg-amber-500 text-white border-amber-500'
                  : pillBtn
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Focus' : 'Tập trung'}</span>
            </button>

            {/* Vietnamese Translation Toggle (strictly hidden in English UI mode per GEMINI.md) */}
            {!isEn && (
              <button
                type="button"
                onClick={onToggleViTranslation}
                title="Bật/tắt bản dịch tiếng Việt bên dưới mỗi đoạn"
                className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  showViTranslation
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : pillBtn
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dịch VI</span>
              </button>
            )}

            {/* Font size cycle */}
            <button
              type="button"
              onClick={() => {
                const order = ['sm', 'md', 'lg'];
                onChangeFontSize(order[(order.indexOf(fontSize) + 1) % order.length]);
              }}
              title={isEn ? 'Text size' : 'Cỡ chữ'}
              className={`px-2 py-1.5 rounded-xl border text-[11px] font-extrabold transition-colors cursor-pointer ${pillBtn}`}
            >
              {fontSize === 'sm' ? 'A-' : fontSize === 'lg' ? 'A+' : 'A'}
            </button>

            {/* Theme cycle: Light -> Sepia -> Dark */}
            <button
              type="button"
              onClick={() => {
                const order = ['light', 'sepia', 'dark'];
                onChangeTheme(order[(order.indexOf(readerTheme) + 1) % order.length]);
              }}
              title={isEn ? 'Reading theme (Light / Sepia / Dark)' : 'Màu nền đọc (Sáng / Giấy sách / Tối)'}
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${pillBtn}`}
            >
              {readerTheme === 'dark' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : readerTheme === 'sepia' ? (
                <BookOpen className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
