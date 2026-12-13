import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  Volume2,
  Loader2,
  SkipBack,
  SkipForward,
  MonitorPlay,
  Globe,
  AlertCircle
} from 'lucide-react';
import { formatSecondsToTimestamp } from '../../utils/transcriptParser.js';

const SPEED_OPTIONS = [0.6, 0.75, 0.9, 1.0, 1.15, 1.25];
const ACCENT_OPTIONS = [
  { id: 'en-GB', labelEn: 'UK', labelVi: 'Anh-Anh' },
  { id: 'en-US', labelEn: 'US', labelVi: 'Anh-Mỹ' },
  { id: 'en-AU', labelEn: 'AU', labelVi: 'Anh-Úc' }
];

/**
 * DictationAudioDock
 * Unified playback controller for HTML5 Audio (R2/Cambridge), YouTube IFrame, and Multi-Accent Web Speech TTS.
 */
export default function DictationAudioDock({
  isEn,
  activeEngine, // 'audio' | 'youtube' | 'tts'
  isPlaying,
  isLoading,
  errorMessage,
  currentTime = 0,
  segmentStart = 0,
  segmentEnd = 0,
  playbackRate = 1.0,
  onChangeSpeed,
  isLooping = false,
  onToggleLoop,
  ttsAccent = 'en-GB',
  onChangeAccent,
  onPlayPause,
  onReplaySegment,
  onPrevSegment,
  onNextSegment,
  canPrev = false,
  canNext = false,
  showVideo = false,
  onToggleVideo,
  segmentIndex = 0,
  totalSegments = 1
}) {
  const hasRange = activeEngine !== 'tts' && segmentEnd > segmentStart;
  const clampedPos = hasRange
    ? Math.max(0, Math.min(100, ((currentTime - segmentStart) / Math.max(0.5, segmentEnd - segmentStart)) * 100))
    : 0;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-3 sm:p-4 space-y-3">
      {/* Main Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Transport Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPrevSegment}
            disabled={!canPrev}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title={isEn ? 'Previous segment (Ctrl + ←)' : 'Câu trước (Ctrl + ←)'}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPlayPause}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60"
            title={isEn ? 'Play / Pause segment (Ctrl + Space)' : 'Phát / Tạm dừng câu (Ctrl + Space)'}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>
              {isLoading
                ? (isEn ? 'Loading...' : 'Đang tải...')
                : isPlaying
                  ? (isEn ? 'Pause' : 'Tạm dừng')
                  : (isEn ? 'Play Clip' : 'Nghe Câu')}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplaySegment}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-bold transition-colors cursor-pointer"
            title={isEn ? 'Replay current segment from start (Ctrl + R)' : 'Nghe lại từ đầu câu (Ctrl + R)'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Replay' : 'Nghe lại'}</span>
          </button>

          <button
            type="button"
            onClick={onNextSegment}
            disabled={!canNext}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            title={isEn ? 'Next segment (Ctrl + →)' : 'Câu tiếp theo (Ctrl + →)'}
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Loop, Speed, Accent, Video Toggle */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Loop Toggle */}
          <button
            type="button"
            onClick={onToggleLoop}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isLooping
                ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
            title={isEn ? 'Auto-loop current clip' : 'Tự động lặp lại câu hiện tại'}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{isEn ? 'Loop' : 'Lặp'}</span>
          </button>

          {/* Speed Selector */}
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5">
            {SPEED_OPTIONS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChangeSpeed(rate)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  Math.abs(playbackRate - rate) < 0.01
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>

          {/* Accent Selector (only when TTS engine is active) */}
          {activeEngine === 'tts' && (
            <div className="flex items-center gap-1 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-0.5">
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ml-1.5" />
              {ACCENT_OPTIONS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onChangeAccent(acc.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    ttsAccent === acc.id
                      ? 'bg-emerald-600 text-white'
                      : 'text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                  }`}
                >
                  {isEn ? acc.labelEn : acc.labelVi}
                </button>
              ))}
            </div>
          )}

          {/* YouTube Video Toggle */}
          {activeEngine === 'youtube' && (
            <button
              type="button"
              onClick={onToggleVideo}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showVideo
                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              <span>{showVideo ? (isEn ? 'Hide Video' : 'Ẩn Video') : (isEn ? 'Show Video' : 'Hiện Video')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Segment Progress Bar & Engine Badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
          <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'text-indigo-600 animate-pulse' : 'text-slate-400'}`} />
          <span>
            {isEn ? `Clip ${segmentIndex + 1}/${totalSegments}` : `Câu ${segmentIndex + 1}/${totalSegments}`}
          </span>
        </div>

        <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
          {hasRange ? (
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all duration-150"
              style={{ width: `${clampedPos}%` }}
            />
          ) : (
            <div
              className={`h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 ${
                isPlaying ? 'w-full animate-pulse' : 'w-0'
              }`}
            />
          )}
        </div>

        <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">
          {hasRange
            ? `${formatSecondsToTimestamp(segmentStart)} – ${formatSecondsToTimestamp(segmentEnd)}`
            : activeEngine === 'tts'
              ? (isEn ? 'Neural TTS' : 'Giọng Đọc AI')
              : '00:00'}
        </span>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
