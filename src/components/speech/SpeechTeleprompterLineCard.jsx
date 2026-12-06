import React, { memo, useMemo } from 'react';
import {
  Play,
  Volume2,
  RotateCcw,
  Sparkles,
  Gauge,
  Mic
} from 'lucide-react';
import { parseSpeechProsodyTokens } from '../../utils/speechOratoryParser.js';

const SpeechTeleprompterLineCard = memo(function SpeechTeleprompterLineCard({
  line,
  isActive = false,
  isPast = false,
  isPlaying = false,
  isEn = false,
  fontSizeScale = 'md', // 'sm' | 'md' | 'lg'
  showPauses = true,
  showPitchAndStress = true,
  showLinking = true,
  showDeliveryCues = true,
  showTranslation = true,
  onSeekToLine,
  onReplayLine
}) {
  const tokens = useMemo(
    () => parseSpeechProsodyTokens(line?.prosodyText, line?.text),
    [line?.prosodyText, line?.text]
  );

  const sectionLabel = isEn ? line?.sectionEn : (line?.sectionVi || line?.sectionEn);
  const deliveryCue = isEn ? line?.deliveryCueEn : (line?.deliveryCueVi || line?.deliveryCueEn);
  const coachTip = isEn ? line?.coachTipEn : (line?.coachTipVi || line?.coachTipEn);

  const textSizeClass =
    fontSizeScale === 'lg'
      ? 'text-lg sm:text-2xl leading-[1.85]'
      : fontSizeScale === 'sm'
      ? 'text-sm sm:text-base leading-[1.7]'
      : 'text-base sm:text-lg leading-[1.75]';

  return (
    <div
      data-speech-line-index={line.index}
      onClick={() => onSeekToLine?.(line.index, true)}
      className={`group rounded-2xl border px-3.5 py-3 sm:px-5 sm:py-4 transition-all duration-200 cursor-pointer ${
        isActive
          ? 'bg-gradient-to-br from-amber-50/95 via-white to-orange-50/80 dark:from-slate-900 dark:via-amber-950/35 dark:to-slate-900 border-amber-400 dark:border-amber-500 shadow-md ring-2 ring-amber-400/25'
          : isPast
          ? 'bg-white/75 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800/70 opacity-80 hover:opacity-100'
          : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700/70'
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSeekToLine?.(line.index, true);
            }}
            className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg font-mono text-[11px] font-black transition-all cursor-pointer ${
              isActive
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 group-hover:text-amber-800 dark:group-hover:text-amber-300'
            }`}
            title={isEn ? 'Jump video to this line' : 'Nhảy video tới câu này'}
          >
            {isActive && isPlaying ? (
              <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            <span>[{line.timestampLabel}]</span>
          </button>

          {sectionLabel && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {sectionLabel}
            </span>
          )}

          {line.targetWpm && (
            <span
              className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60"
              title={isEn ? 'Speaker pace for this segment' : 'Tốc độ nói của diễn giả ở đoạn này'}
            >
              <Gauge className="w-3 h-3" />
              <span>~{line.targetWpm} WPM</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReplayLine?.(line.index);
          }}
          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-slate-700 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-200 text-[11px] font-bold transition-colors cursor-pointer"
          title={isEn ? 'Replay this segment' : 'Nghe lại đoạn này'}
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">{isEn ? 'Replay' : 'Nghe lại'}</span>
        </button>
      </div>

      {/* Delivery Cue Banner */}
      {showDeliveryCues && deliveryCue && (
        <div
          className={`mb-2.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold flex items-center space-x-1.5 ${
            isActive
              ? 'bg-amber-100/90 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border border-amber-300/70 dark:border-amber-700/60'
              : 'bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400'
          }`}
        >
          <Mic className="w-3 h-3 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{deliveryCue}</span>
        </div>
      )}

      {/* Teleprompter Prosody Script */}
      <p className={`${textSizeClass} font-semibold text-slate-900 dark:text-slate-100 tracking-normal`}>
        {tokens.map((tok, idx) => {
          if (tok.type === 'pause_short') {
            if (!showPauses) return null;
            return (
              <span
                key={idx}
                className="inline-flex items-center mx-1 px-1.5 py-0.2 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono text-[0.72em] font-black align-middle select-none"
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
                className="inline-flex items-center mx-1.5 px-2 py-0.2 rounded-md bg-rose-100 dark:bg-rose-900/55 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-700/60 font-mono text-[0.72em] font-black align-middle select-none"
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

          if (tok.type === 'stress') {
            return (
              <span key={idx}>
                <span
                  className={
                    showPitchAndStress
                      ? 'font-black text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-500/20 px-1 py-0.2 rounded underline decoration-amber-400/70 decoration-2 underline-offset-4'
                      : 'font-semibold'
                  }
                >
                  {tok.value}
                </span>
                {tok.punct}
                {' '}
              </span>
            );
          }

          // Normal word token: avoid space right before link token
          const nextIsLink = tokens[idx + 1]?.type === 'link';
          return (
            <span key={idx}>
              {tok.value}
              {nextIsLink ? '' : ' '}
            </span>
          );
        })}
      </p>

      {/* Coaching Tip + Vietnamese Translation (hidden when isEn === true) */}
      {(coachTip || (!isEn && showTranslation && line.translationVi)) && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1 text-xs">
          {!isEn && showTranslation && line.translationVi && (
            <p className="text-slate-600 dark:text-slate-400 italic">
              {line.translationVi}
            </p>
          )}
          {coachTip && (
            <p className="text-indigo-700 dark:text-indigo-300 font-medium flex items-start space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-indigo-500" />
              <span>{coachTip}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default SpeechTeleprompterLineCard;
