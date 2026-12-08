import React, { memo, useMemo } from 'react';
import {
  Play,
  Volume2,
  RotateCcw,
  Gauge,
  Star,
  Mic,
  Repeat
} from 'lucide-react';
import { parseSpeechProsodyTokens } from '../../utils/speechOratoryParser.js';

const SpeechTeleprompterLineCard = memo(function SpeechTeleprompterLineCard({
  line,
  isActive = false,
  isNext = false,
  isPast = false,
  isPlaying = false,
  isStarred = false,
  isInLoopRange = false,
  isLoopStart = false,
  isLoopEnd = false,
  lineProgressPct = 0,
  isEn = false,
  fontSizeScale = 'md', // 'sm' | 'md' | 'lg'
  showPauses = true,
  showPitchAndStress = true,
  showLinking = true,
  showDeliveryCues = true,
  onSeekToLine,
  onReplayLine,
  onToggleStarLine,
  onToggleAbPoint,
  onOpenVoiceCheck
}) {
  const tokens = useMemo(
    () => parseSpeechProsodyTokens(line?.prosodyText, line?.text),
    [line?.prosodyText, line?.text]
  );

  // Mobile-first compact typography so full paragraphs fit comfortably on 375px screens
  const textSizeClass = isActive
    ? fontSizeScale === 'lg'
      ? 'text-[17px] sm:text-2xl leading-[1.6] sm:leading-[1.75]'
      : fontSizeScale === 'sm'
      ? 'text-[13.5px] sm:text-lg leading-[1.52] sm:leading-[1.65]'
      : 'text-[15px] sm:text-xl leading-[1.56] sm:leading-[1.7]'
    : fontSizeScale === 'lg'
    ? 'text-[15.5px] sm:text-xl leading-[1.56] sm:leading-[1.7]'
    : fontSizeScale === 'sm'
    ? 'text-[12.5px] sm:text-base leading-[1.48] sm:leading-[1.6]'
    : 'text-[13.5px] sm:text-lg leading-[1.52] sm:leading-[1.65]';

  return (
    <div
      data-speech-line-index={line.index}
      onClick={() => onSeekToLine?.(line.index, true)}
      className={`group relative overflow-hidden transition-all duration-200 cursor-pointer ${
        isActive
          ? 'rounded-xl sm:rounded-2xl border px-3 py-2.5 sm:px-5 sm:py-4 bg-gradient-to-br from-amber-50/95 via-white to-orange-50/75 dark:from-slate-900 dark:via-amber-950/35 dark:to-slate-900 border-amber-400 dark:border-amber-500 shadow-md sm:shadow-lg ring-2 ring-amber-400/25'
          : isInLoopRange
          ? 'rounded-xl border border-purple-300/80 dark:border-purple-700/70 px-2.5 py-2 sm:px-4 sm:py-2.5 bg-purple-50/45 dark:bg-purple-950/25'
          : isPast
          ? 'rounded-xl border border-transparent px-2.5 py-1.5 sm:px-4 sm:py-2.5 opacity-55 hover:opacity-95 hover:bg-white/80 dark:hover:bg-slate-900/75 hover:border-slate-200 dark:hover:border-slate-800'
          : isNext
          ? 'rounded-xl border border-amber-200/50 dark:border-amber-900/40 px-2.5 py-2 sm:px-4 sm:py-3 bg-white/75 dark:bg-slate-900/65 opacity-95 hover:border-amber-300'
          : 'rounded-xl border border-transparent px-2.5 py-1.5 sm:px-4 sm:py-2.5 opacity-80 hover:opacity-100 hover:bg-white/80 dark:hover:bg-slate-900/75 hover:border-slate-200 dark:hover:border-slate-800'
      }`}
    >
      {/* Stack meta on top on mobile so text gets 100% full width; side-by-side on sm+ */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
        {/* Top Meta Strip on Mobile / Left Timestamp Pill on Desktop */}
        <div className="flex items-center justify-between sm:block shrink-0">
          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSeekToLine?.(line.index, true);
              }}
              className={`sm:mt-0.5 inline-flex items-center space-x-1 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg font-mono text-[10px] sm:text-[11px] font-black transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 group-hover:text-amber-800 dark:group-hover:text-amber-300'
              }`}
              title={isEn ? 'Jump video to this line' : 'Nhảy video tới câu này'}
            >
              {isActive && isPlaying ? (
                <Volume2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-pulse" />
              ) : (
                <Play className="w-2.5 h-2.5 fill-current" />
              )}
              <span>{line.timestampLabel}</span>
            </button>

            {(isLoopStart || isLoopEnd) && (
              <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[9px] font-black">
                {isLoopStart && isLoopEnd ? 'A-B' : isLoopStart ? 'A' : 'B'}
              </span>
            )}
          </div>

          {/* Mobile-only inline quick actions */}
          <div className="flex sm:hidden items-center space-x-1">
            {isActive && showDeliveryCues && line.targetWpm && (
              <span className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                <Gauge className="w-2.5 h-2.5" />
                <span>~{line.targetWpm}</span>
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStarLine?.(line.index);
              }}
              className={`p-1 rounded cursor-pointer ${
                isStarred ? 'text-amber-500' : 'text-slate-400'
              }`}
              title={isEn ? 'Star quote' : 'Lưu câu hay'}
            >
              <Star className={`w-3 h-3 ${isStarred ? 'fill-amber-400' : ''}`} />
            </button>
            {isActive && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenVoiceCheck?.(line);
                  }}
                  className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold cursor-pointer"
                >
                  <Mic className="w-2.5 h-2.5" />
                  <span>{isEn ? 'Try' : 'Thử'}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReplayLine?.(line.index);
                  }}
                  className="inline-flex items-center space-x-0.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[10px] font-bold cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Prosody Script */}
        <div className="min-w-0 flex-1">
          <p
            className={`${textSizeClass} ${
              isActive
                ? 'font-bold text-slate-950 dark:text-white'
                : 'font-medium text-slate-800 dark:text-slate-200'
            }`}
          >
            {tokens.map((tok, idx) => {
              if (tok.type === 'pause_short') {
                if (!showPauses) return null;
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center mx-0.5 sm:mx-1 px-1 sm:px-1.5 py-0.2 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono text-[0.75em] font-black align-middle select-none"
                    title={isEn ? 'Short breath pause' : 'Ngắt nhịp lấy hơi ngắn'}
                  >
                    /
                  </span>
                );
              }

              if (tok.type === 'pause_long') {
                if (!showPauses) return null;
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center mx-1 sm:mx-1.5 px-1.5 sm:px-2 py-0.2 rounded-md bg-rose-100 dark:bg-rose-900/55 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-700/60 font-mono text-[0.72em] font-black align-middle select-none"
                    title={isEn ? 'Dramatic pause (~0.8-1.2s)' : 'Dừng nhấn tạo sức nặng (~0.8-1.2s)'}
                  >
                    // {isEn ? 'PAUSE' : 'NGẮT'}
                  </span>
                );
              }

              if (tok.type === 'pitch_up' || tok.type === 'pitch_down' || tok.type === 'pitch_wave') {
                if (!showPitchAndStress) return null;
                const colorClass =
                  tok.type === 'pitch_up'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : tok.type === 'pitch_down'
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-purple-600 dark:text-purple-400';
                const titleText =
                  tok.type === 'pitch_up'
                    ? isEn ? 'Rising pitch' : 'Lên giọng'
                    : tok.type === 'pitch_down'
                    ? isEn ? 'Falling pitch' : 'Hạ giọng dứt khoát'
                    : isEn ? 'Sustained / contrastive pitch' : 'Giữ / chuyển giọng tương phản';
                return (
                  <span
                    key={idx}
                    className={`inline-block mx-0.5 font-black ${colorClass} select-none`}
                    title={titleText}
                  >
                    {tok.value}
                  </span>
                );
              }

              if (tok.type === 'link') {
                if (!showLinking) {
                  return <span key={idx}> </span>;
                }
                return (
                  <span
                    key={idx}
                    className="inline-block text-cyan-600 dark:text-cyan-400 font-black mx-0.5 select-none"
                    title={isEn ? 'Connected speech linking' : 'Nối âm liền mạch'}
                  >
                    ‿
                  </span>
                );
              }

              const nextIsLink = tokens[idx + 1]?.type === 'link';
              return (
                <span key={idx}>
                  {tok.value}
                  {nextIsLink ? '' : ' '}
                </span>
              );
            })}
          </p>

          {/* Desktop Active-only metadata strip */}
          {isActive && showDeliveryCues && line.targetWpm && (
            <div className="hidden sm:flex mt-2 items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60">
                <Gauge className="w-3 h-3" />
                <span>~{line.targetWpm} WPM</span>
              </span>
              <span className="text-amber-700 dark:text-amber-400">
                {isEn ? 'Delivering now' : 'Đang nói'}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Right Action Buttons (Star, A-B Loop, Mic Try, Replay) */}
        <div
          className={`hidden sm:flex items-center space-x-1 shrink-0 transition-opacity ${
            isActive || isStarred || isInLoopRange ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStarLine?.(line.index);
            }}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isStarred
                ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-amber-500'
            }`}
            title={isEn ? 'Star this quote' : 'Lưu câu diễn thuyết hay'}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-400' : ''}`} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleAbPoint?.(line.index);
            }}
            className={`px-1.5 py-1 rounded-lg text-[10px] font-black transition-colors cursor-pointer inline-flex items-center space-x-0.5 ${
              isLoopStart || isLoopEnd
                ? 'bg-purple-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-purple-100 hover:text-purple-700'
            }`}
            title={isEn ? 'Set A-B section loop point' : 'Chọn điểm lặp đoạn A–B'}
          >
            <Repeat className="w-3 h-3" />
            <span>A-B</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenVoiceCheck?.(line);
            }}
            className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 text-[11px] font-bold inline-flex items-center space-x-1 cursor-pointer"
            title={isEn ? 'Record your voice & compare WPM pace' : 'Thu âm thử giọng & đọ tốc độ WPM'}
          >
            <Mic className="w-3 h-3" />
            <span>{isEn ? 'Try' : 'Thử'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReplayLine?.(line.index);
            }}
            className={`inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              isActive
                ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 hover:bg-amber-200'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-100 hover:text-amber-800'
            }`}
            title={isEn ? 'Replay this line (R)' : 'Nghe lại câu này (R)'}
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Smooth Pacing Progress Bar inside Active Spotlight Card */}
      {isActive && (
        <div className="absolute left-0 right-0 bottom-0 h-1 bg-amber-200/50 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-[width] duration-150 ease-linear"
            style={{ width: `${Math.min(100, Math.max(0, lineProgressPct))}%` }}
          />
        </div>
      )}
    </div>
  );
});

export default SpeechTeleprompterLineCard;
