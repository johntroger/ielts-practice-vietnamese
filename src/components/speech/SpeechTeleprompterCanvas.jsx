import React, { useEffect, useRef } from 'react';
import SpeechTeleprompterLineCard from './SpeechTeleprompterLineCard.jsx';

export default function SpeechTeleprompterCanvas({
  lines = [],
  activeLineIndex = 0,
  isPlaying = false,
  isEn = false,
  fontSizeScale = 'md',
  showPauses = true,
  showPitchAndStress = true,
  showLinking = true,
  showDeliveryCues = true,
  showTranslation = true,
  autoScroll = true,
  onSeekToLine,
  onReplayLine
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!autoScroll || !containerRef.current) return;
    const activeCard = containerRef.current.querySelector(
      `[data-speech-line-index="${activeLineIndex}"]`
    );
    if (activeCard) {
      activeCard.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [activeLineIndex, autoScroll]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/80 dark:bg-slate-950/90">
      {/* Compact Prosody Legend Strip */}
      <div className="px-3 sm:px-5 py-1.5 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
        <span className="inline-flex items-center space-x-1">
          <span className="px-1.5 py-0.2 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono font-black">/</span>
          <span>{isEn ? 'Breath Pause' : 'Ngắt hơi'}</span>
        </span>
        <span className="inline-flex items-center space-x-1">
          <span className="px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-900/55 text-rose-700 dark:text-rose-300 font-mono font-black">//</span>
          <span>{isEn ? 'Dramatic Pause' : 'Dừng nhấn mạnh'}</span>
        </span>
        <span className="inline-flex items-center space-x-1">
          <span className="text-emerald-600 dark:text-emerald-400 font-black">↗</span>
          <span>/</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-black">↘</span>
          <span>{isEn ? 'Rise / Fall Pitch' : 'Lên / Hạ giọng'}</span>
        </span>
        <span className="inline-flex items-center space-x-1">
          <span className="px-1 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-black underline decoration-amber-400">WORD</span>
          <span>{isEn ? 'Power Stress' : 'Từ nhấn lực'}</span>
        </span>
        <span className="inline-flex items-center space-x-1">
          <span className="text-cyan-600 dark:text-cyan-400 font-black">‿</span>
          <span>{isEn ? 'Linking' : 'Nối âm'}</span>
        </span>
      </div>

      {/* Full-Transcript Teleprompter List */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-2.5 py-3 sm:px-6 sm:py-4 space-y-2.5 sm:space-y-3"
      >
        {lines.map((line) => (
          <SpeechTeleprompterLineCard
            key={line.id || line.index}
            line={line}
            isActive={line.index === activeLineIndex}
            isPast={line.index < activeLineIndex}
            isPlaying={isPlaying}
            isEn={isEn}
            fontSizeScale={fontSizeScale}
            showPauses={showPauses}
            showPitchAndStress={showPitchAndStress}
            showLinking={showLinking}
            showDeliveryCues={showDeliveryCues}
            showTranslation={showTranslation}
            onSeekToLine={onSeekToLine}
            onReplayLine={onReplayLine}
          />
        ))}
      </div>
    </div>
  );
}
