import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Crosshair, Bookmark } from 'lucide-react';
import SpeechTeleprompterLineCard from './SpeechTeleprompterLineCard.jsx';

export default function SpeechTeleprompterCanvas({
  lines = [],
  chapters = [],
  activeLineIndex = 0,
  currentTime = 0,
  isPlaying = false,
  isEn = false,
  fontSizeScale = 'md',
  showPauses = true,
  showPitchAndStress = true,
  showLinking = true,
  showDeliveryCues = true,
  autoScroll = true,
  onSeekToLine,
  onReplayLine
}) {
  const containerRef = useRef(null);
  const [userScrolledAway, setUserScrolledAway] = useState(false);

  const scrollActiveLineIntoEyeZone = useCallback(
    (behavior = 'smooth') => {
      const container = containerRef.current;
      if (!container) return;
      const activeCard = container.querySelector(
        `[data-speech-line-index="${activeLineIndex}"]`
      );
      if (!activeCard) return;

      // Position active line at ~28% from the top so upcoming lines roll upward naturally
      const containerRect = container.getBoundingClientRect();
      const cardRect = activeCard.getBoundingClientRect();
      const relativeTop = cardRect.top - containerRect.top + container.scrollTop;
      const targetScrollTop = Math.max(0, relativeTop - container.clientHeight * 0.28);

      container.scrollTo({
        top: targetScrollTop,
        behavior
      });
    },
    [activeLineIndex]
  );

  // Auto-roll upward whenever activeLineIndex advances
  useEffect(() => {
    if (!autoScroll || userScrolledAway) return;
    scrollActiveLineIntoEyeZone('smooth');
  }, [activeLineIndex, autoScroll, userScrolledAway, scrollActiveLineIntoEyeZone]);

  // Reset userScrolledAway when switching speech or toggling autoScroll ON
  useEffect(() => {
    setUserScrolledAway(false);
  }, [lines[0]?.text, autoScroll]);

  const handleWheelIntent = useCallback(
    (e) => {
      // Ignore tiny accidental trackpad micro-brushes
      if (autoScroll && !userScrolledAway && Math.abs(e.deltaY) >= 24) {
        setUserScrolledAway(true);
      }
    },
    [autoScroll, userScrolledAway]
  );

  const handleTouchMoveIntent = useCallback(() => {
    if (autoScroll && !userScrolledAway) {
      setUserScrolledAway(true);
    }
  }, [autoScroll, userScrolledAway]);

  const handleResumeSync = useCallback(() => {
    setUserScrolledAway(false);
    scrollActiveLineIntoEyeZone('smooth');
  }, [scrollActiveLineIntoEyeZone]);

  const activeLine = lines[activeLineIndex];
  const activeDuration = activeLine ? Math.max(0.5, (activeLine.end || 0) - (activeLine.start || 0)) : 1;
  const activeLineProgressPct = activeLine
    ? Math.min(100, Math.max(0, ((currentTime - activeLine.start) / activeDuration) * 100))
    : 0;

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-slate-50/85 dark:bg-slate-950/90">
      {/* Compact Prosody Legend Strip */}
      <div className="px-3 sm:px-5 py-1.5 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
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
            <span className="text-cyan-600 dark:text-cyan-400 font-black">‿</span>
            <span>{isEn ? 'Linking' : 'Nối âm'}</span>
          </span>
        </div>

        <span className="hidden xl:inline-flex items-center space-x-1 text-[10px] text-slate-400 font-mono">
          <span>Space: Play/Pause • R: Replay • L: Loop • M: Solo</span>
        </span>
      </div>

      {/* Chapter Jumpers Bar */}
      {Array.isArray(chapters) && chapters.length > 0 && (
        <div className="px-3 sm:px-5 py-1.5 bg-slate-100/80 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center space-x-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0 mr-1">
            <Bookmark className="w-3 h-3 text-amber-500" />
            <span>{isEn ? 'Chapters:' : 'Chặng:'}</span>
          </span>
          {chapters.map((ch, idx) => {
            const nextChapterStartIdx = chapters[idx + 1]?.lineIndex ?? Infinity;
            const isCurrentChapter =
              activeLineIndex >= ch.lineIndex && activeLineIndex < nextChapterStartIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setUserScrolledAway(false);
                  onSeekToLine?.(ch.lineIndex, true);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isCurrentChapter
                    ? 'bg-amber-500 text-slate-950 font-black shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-700 border border-slate-200/70 dark:border-slate-700'
                }`}
              >
                {isEn ? ch.labelEn : ch.labelVi}
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Transcript Clean Flow Teleprompter List (bottom padding lets last lines roll up cleanly) */}
      <div
        ref={containerRef}
        onWheel={handleWheelIntent}
        onTouchMove={handleTouchMoveIntent}
        className="flex-1 overflow-y-auto px-2.5 pt-3 pb-[45vh] sm:px-6 sm:pt-4 space-y-1.5"
      >
        {lines.map((line) => (
          <SpeechTeleprompterLineCard
            key={line.id || line.index}
            line={line}
            isActive={line.index === activeLineIndex}
            isNext={line.index === activeLineIndex + 1}
            isPast={line.index < activeLineIndex}
            isPlaying={isPlaying}
            lineProgressPct={line.index === activeLineIndex ? activeLineProgressPct : 0}
            isEn={isEn}
            fontSizeScale={fontSizeScale}
            showPauses={showPauses}
            showPitchAndStress={showPitchAndStress}
            showLinking={showLinking}
            showDeliveryCues={showDeliveryCues}
            onSeekToLine={(idx, play) => {
              setUserScrolledAway(false);
              onSeekToLine?.(idx, play);
            }}
            onReplayLine={(idx) => {
              setUserScrolledAway(false);
              onReplayLine?.(idx);
            }}
          />
        ))}
      </div>

      {/* Floating Resume Sync Pill when user manually scrolled away */}
      {userScrolledAway && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <button
            type="button"
            onClick={handleResumeSync}
            className="px-3.5 py-2 rounded-full bg-slate-900/95 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-black shadow-xl border border-slate-700 dark:border-amber-400 inline-flex items-center space-x-1.5 cursor-pointer hover:scale-105 transition-transform"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{isEn ? 'Back to Active Line' : 'Quay lại câu đang nói'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
