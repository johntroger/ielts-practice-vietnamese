import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Crosshair, Bookmark, Search, X, Repeat, Star } from 'lucide-react';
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
  starredIndices = {},
  abLoopRange = null, // { startIdx, endIdx } | null
  onSeekToLine,
  onReplayLine,
  onToggleStarLine,
  onToggleAbPoint,
  onClearAbLoop,
  onOpenVoiceCheck
}) {
  const containerRef = useRef(null);
  const [userScrolledAway, setUserScrolledAway] = useState(false);
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  const scrollActiveLineIntoEyeZone = useCallback(
    (behavior = 'smooth') => {
      const container = containerRef.current;
      if (!container) return;
      const activeCard = container.querySelector(
        `[data-speech-line-index="${activeLineIndex}"]`
      );
      if (!activeCard) return;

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

  useEffect(() => {
    if (!autoScroll || userScrolledAway || transcriptQuery.trim() || showStarredOnly) return;
    scrollActiveLineIntoEyeZone('smooth');
  }, [activeLineIndex, autoScroll, userScrolledAway, transcriptQuery, showStarredOnly, scrollActiveLineIntoEyeZone]);

  useEffect(() => {
    setUserScrolledAway(false);
    setTranscriptQuery('');
    setShowStarredOnly(false);
  }, [lines[0]?.text]);

  useEffect(() => {
    if (autoScroll) setUserScrolledAway(false);
  }, [autoScroll]);

  const handleWheelIntent = useCallback(
    (e) => {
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
    setTranscriptQuery('');
    setShowStarredOnly(false);
    scrollActiveLineIntoEyeZone('smooth');
  }, [scrollActiveLineIntoEyeZone]);

  // Stable callbacks so React.memo on SpeechTeleprompterLineCard skips 99% of cards on 100ms ticks!
  const handleSeekStable = useCallback(
    (idx, play) => {
      setUserScrolledAway(false);
      onSeekToLine?.(idx, play);
    },
    [onSeekToLine]
  );

  const handleReplayStable = useCallback(
    (idx) => {
      setUserScrolledAway(false);
      onReplayLine?.(idx);
    },
    [onReplayLine]
  );

  const starredCount = useMemo(
    () => Object.values(starredIndices || {}).filter(Boolean).length,
    [starredIndices]
  );

  const displayedLines = useMemo(() => {
    let list = lines;
    if (showStarredOnly) {
      list = list.filter((l) => Boolean(starredIndices?.[l.index]));
    }
    if (transcriptQuery.trim()) {
      const q = transcriptQuery.toLowerCase().trim();
      list = list.filter((l) => l.text.toLowerCase().includes(q));
    }
    return list;
  }, [lines, showStarredOnly, starredIndices, transcriptQuery]);

  const activeLine = lines[activeLineIndex];
  const activeDuration = activeLine ? Math.max(0.5, (activeLine.end || 0) - (activeLine.start || 0)) : 1;
  const activeLineProgressPct = activeLine
    ? Math.min(100, Math.max(0, ((currentTime - activeLine.start) / activeDuration) * 100))
    : 0;

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-slate-50/85 dark:bg-slate-950/90">
      {/* Compact Prosody Legend + In-Transcript Search + Starred Filter */}
      <div className="px-2.5 sm:px-5 py-1.5 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="inline-flex items-center space-x-1">
            <span className="px-1 py-0.2 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 font-mono font-black">/</span>
            <span>{isEn ? 'Pause' : 'Ngắt hơi'}</span>
          </span>
          <span className="inline-flex items-center space-x-1">
            <span className="px-1 py-0.2 rounded bg-rose-100 dark:bg-rose-900/55 text-rose-700 dark:text-rose-300 font-mono font-black">//</span>
            <span>{isEn ? 'Hold' : 'Dừng nhấn'}</span>
          </span>
          <span className="inline-flex items-center space-x-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-black">↗</span>
            <span>/</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-black">↘</span>
            <span className="hidden sm:inline">{isEn ? 'Pitch' : 'Lên/Hạ'}</span>
          </span>
          <span className="inline-flex items-center space-x-1">
            <span className="text-cyan-600 dark:text-cyan-400 font-black">‿</span>
            <span className="hidden sm:inline">{isEn ? 'Link' : 'Nối âm'}</span>
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          {/* Starred Quotes Filter */}
          <button
            type="button"
            onClick={() => setShowStarredOnly((p) => !p)}
            className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg border text-[10px] font-extrabold cursor-pointer transition-colors ${
              showStarredOnly
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
            }`}
            title={isEn ? 'Filter starred golden quotes' : 'Lọc các câu diễn thuyết hay đã lưu'}
          >
            <Star className={`w-3 h-3 ${showStarredOnly || starredCount > 0 ? 'fill-amber-400 text-amber-500' : ''}`} />
            <span>{starredCount}</span>
          </button>

          {/* In-Transcript Search */}
          <div className="relative w-32 sm:w-44">
            <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={transcriptQuery}
              onChange={(e) => setTranscriptQuery(e.target.value)}
              placeholder={isEn ? 'Find in speech...' : 'Tìm trong bài...'}
              className="w-full pl-6 pr-5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
            />
            {transcriptQuery && (
              <button
                type="button"
                onClick={() => setTranscriptQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chapter Jumpers + Active A-B Section Loop Banner */}
      {(abLoopRange || (Array.isArray(chapters) && chapters.length > 0)) && (
        <div className="px-2.5 sm:px-5 py-1.5 bg-slate-100/80 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
          <div className="flex items-center space-x-1.5 min-w-0">
            <span className="inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0 mr-0.5">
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
                  onClick={() => handleSeekStable(ch.lineIndex, true)}
                  className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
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

          {abLoopRange && (
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-lg bg-purple-600 text-white text-[10px] font-black shrink-0">
              <Repeat className="w-3 h-3" />
              <span>
                {abLoopRange.endIdx !== null && abLoopRange.endIdx !== undefined
                  ? `A–B: #${abLoopRange.startIdx + 1} → #${abLoopRange.endIdx + 1}`
                  : isEn
                  ? `A: #${abLoopRange.startIdx + 1} (Pick B)`
                  : `Điểm A: #${abLoopRange.startIdx + 1} (Chọn B)`}
              </span>
              <button
                type="button"
                onClick={onClearAbLoop}
                className="ml-1 hover:text-purple-200 cursor-pointer"
                title={isEn ? 'Clear A-B loop' : 'Tắt lặp A-B'}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Full-Transcript Clean Flow Teleprompter List */}
      <div
        ref={containerRef}
        onWheel={handleWheelIntent}
        onTouchMove={handleTouchMoveIntent}
        className="flex-1 overflow-y-auto px-2.5 pt-2.5 pb-[45vh] sm:px-6 sm:pt-4 space-y-1.5"
      >
        {displayedLines.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <p className="font-bold">
              {showStarredOnly
                ? isEn
                  ? 'No starred quotes in this speech yet. Tap the star icon on any memorable line!'
                  : 'Chưa có câu hay nào được lưu ở bài này. Bấm biểu tượng ngôi sao ở câu bạn thích nhé!'
                : isEn
                ? 'No matching lines found in this transcript.'
                : 'Không tìm thấy câu nào khớp từ khóa trong bài nói này.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setTranscriptQuery('');
                setShowStarredOnly(false);
              }}
              className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-black cursor-pointer"
            >
              {isEn ? 'Show Full Transcript' : 'Hiện Toàn Bộ Bài Nói'}
            </button>
          </div>
        ) : (
          displayedLines.map((line) => {
            const isActive = line.index === activeLineIndex;
            const hasFullRange =
              abLoopRange &&
              abLoopRange.endIdx !== null &&
              abLoopRange.endIdx !== undefined;
            const isInLoopRange = Boolean(
              abLoopRange &&
                (hasFullRange
                  ? line.index >= abLoopRange.startIdx && line.index <= abLoopRange.endIdx
                  : line.index === abLoopRange.startIdx)
            );
            return (
              <SpeechTeleprompterLineCard
                key={line.id || line.index}
                line={line}
                isActive={isActive}
                isNext={line.index === activeLineIndex + 1}
                isPast={line.index < activeLineIndex}
                isPlaying={isActive ? isPlaying : false}
                isStarred={Boolean(starredIndices?.[line.index])}
                isInLoopRange={isInLoopRange}
                isLoopStart={Boolean(abLoopRange && line.index === abLoopRange.startIdx)}
                isLoopEnd={Boolean(hasFullRange && line.index === abLoopRange.endIdx)}
                lineProgressPct={isActive ? activeLineProgressPct : 0}
                isEn={isEn}
                fontSizeScale={fontSizeScale}
                showPauses={showPauses}
                showPitchAndStress={showPitchAndStress}
                showLinking={showLinking}
                showDeliveryCues={showDeliveryCues}
                onSeekToLine={handleSeekStable}
                onReplayLine={handleReplayStable}
                onToggleStarLine={onToggleStarLine}
                onToggleAbPoint={onToggleAbPoint}
                onOpenVoiceCheck={onOpenVoiceCheck}
              />
            );
          })
        )}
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
