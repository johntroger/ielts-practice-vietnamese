import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Volume2,
  Languages,
  Crosshair,
  Quote,
  BookmarkPlus,
  Check,
  BookOpen,
  ArrowRight,
  Columns2
} from 'lucide-react';

/**
 * Renders a paragraph with live word-by-word karaoke highlight synced to R2 Neural Audio timestamps.
 * Falls back cleanly to paragraph-level highlight when timings aren't loaded yet or in Web Speech mode.
 */
function SyncedParagraphText({
  text,
  wordsTimings,
  isActive,
  currentTime,
  speechCharIndex,
  readerTheme,
  onWordClick
}) {
  if (!Array.isArray(wordsTimings) || wordsTimings.length === 0) {
    if (isActive && typeof speechCharIndex === 'number' && speechCharIndex >= 0) {
      const chunks = text.split(/(\s+)/);
      let cursor = 0;
      return (
        <span>
          {chunks.map((chunk, i) => {
            const start = cursor;
            const end = cursor + chunk.length;
            cursor = end;
            if (!chunk.trim()) return <React.Fragment key={i}>{chunk}</React.Fragment>;
            const isCurrent = speechCharIndex >= start && speechCharIndex < end;
            const isSpoken = end <= speechCharIndex;
            return (
              <span
                key={i}
                data-active-word={isCurrent ? 'true' : undefined}
                className={`rounded px-0.5 transition-colors duration-100 ${
                  isCurrent
                    ? 'bg-amber-300/95 text-slate-950 font-semibold shadow-sm'
                    : isSpoken
                    ? readerTheme === 'dark'
                      ? 'text-indigo-200'
                      : 'text-indigo-950'
                    : ''
                }`}
              >
                {chunk}
              </span>
            );
          })}
        </span>
      );
    }
    return <span>{text}</span>;
  }

  // Build character-accurate spans aligned to the original English paragraph text
  const tokens = useMemo(() => {
    const result = [];
    let searchPos = 0;
    for (let i = 0; i < wordsTimings.length; i++) {
      const [ws, we, wText] = wordsTimings[i];
      const idx = text.indexOf(wText, searchPos);
      if (idx !== -1 && idx - searchPos <= 14) {
        if (idx > searchPos) {
          result.push({ type: 'gap', text: text.slice(searchPos, idx) });
        }
        result.push({ type: 'word', text: wText, start: ws, end: we, idx: i });
        searchPos = idx + wText.length;
      } else {
        // Fallback: keep timeline word clickable even if punctuation slightly normalized
        result.push({ type: 'word', text: wText, start: ws, end: we, idx: i, synthetic: true });
      }
    }
    if (searchPos < text.length) {
      result.push({ type: 'gap', text: text.slice(searchPos) });
    }
    return result;
  }, [text, wordsTimings]);

  // If alignment drifted (e.g., percent -> % normalized), render original text cleanly with active highlight
  const hasSynthetic = useMemo(() => tokens.some((t) => t.synthetic), [tokens]);
  if (hasSynthetic) {
    // Still render exact words from timing array smoothly if needed, or clean paragraph text
    const rawWords = text.split(/(\s+)/);
    const wordCount = Math.max(1, rawWords.filter((s) => s.trim()).length);
    const pStart = wordsTimings[0][0];
    const pEnd = wordsTimings[wordsTimings.length - 1][1];
    const pProgress = isActive && pEnd > pStart
      ? Math.max(0, Math.min(1, (currentTime - pStart) / (pEnd - pStart)))
      : -1;
    const activeApproxIdx = pProgress >= 0 ? Math.floor(pProgress * wordCount) : -1;

    let wCounter = 0;
    return (
      <span>
        {rawWords.map((chunk, i) => {
          if (!chunk.trim()) return <React.Fragment key={i}>{chunk}</React.Fragment>;
          const myIdx = wCounter++;
          const isCurrent = isActive && myIdx === activeApproxIdx;
          const isSpoken = isActive && myIdx < activeApproxIdx;
          return (
            <span
              key={i}
              data-active-word={isCurrent ? 'true' : undefined}
              className={`rounded px-0.5 transition-colors duration-100 ${
                isCurrent
                  ? 'bg-amber-300/90 text-slate-950 font-semibold shadow-sm'
                  : isSpoken
                  ? readerTheme === 'dark'
                    ? 'text-indigo-200'
                    : 'text-indigo-950'
                  : ''
              }`}
            >
              {chunk}
            </span>
          );
        })}
      </span>
    );
  }

  return (
    <span>
      {tokens.map((tok, i) => {
        if (tok.type === 'gap') {
          return <React.Fragment key={i}>{tok.text}</React.Fragment>;
        }
        const isCurrentWord = isActive && currentTime >= tok.start - 0.04 && currentTime <= tok.end + 0.08;
        const isAlreadySpoken = isActive && currentTime > tok.end + 0.08;
        return (
          <span
            key={i}
            data-active-word={isCurrentWord ? 'true' : undefined}
            onClick={(e) => {
              e.stopPropagation();
              onWordClick?.(tok.start);
            }}
            className={`rounded-[4px] transition-colors duration-75 cursor-pointer ${
              isCurrentWord
                ? 'bg-amber-300/95 text-slate-950 font-semibold px-0.5 shadow-sm'
                : isAlreadySpoken
                ? readerTheme === 'dark'
                  ? 'text-indigo-200'
                  : readerTheme === 'sepia'
                  ? 'text-[#2b2116]'
                  : 'text-slate-900'
                : 'hover:bg-indigo-500/10'
            }`}
          >
            {tok.text}
          </span>
        );
      })}
    </span>
  );
}

export default function BookSyncedReader({
  book,
  timings,
  activeLevel = 'C1',
  nativeLevel = 'C1',
  compareLevel = null,
  compareChapters = null,
  isLoadingVariants = false,
  onChangeLevel,
  onChangeCompareLevel,
  currentTime,
  speechCharIndex = -1,
  isPlaying,
  activeParagraphId,
  highlightedEvidenceId,
  autoScroll,
  focusMode,
  readerTheme,
  fontSize,
  showViTranslation,
  isEn,
  savedWordsSet,
  onSeekToTime,
  onPlayParagraph,
  onSaveVocab,
  onGoToQuiz
}) {
  const scrollContainerRef = useRef(null);
  const [userScrolledAway, setUserScrolledAway] = useState(false);
  const [expandedViMap, setExpandedViMap] = useState({});

  // Map paragraphId -> timing segment for O(1) lookup
  const segmentByParagraphId = useMemo(() => {
    const map = {};
    if (timings?.segments) {
      for (const seg of timings.segments) {
        if (seg.type === 'paragraph' && seg.paragraphId) {
          map[seg.paragraphId] = seg;
        }
      }
    }
    return map;
  }, [timings]);

  const chapterStartById = useMemo(() => {
    const map = {};
    if (timings?.segments) {
      for (const seg of timings.segments) {
        if (seg.type === 'chapter' && seg.chapterId) {
          map[seg.chapterId] = seg.start;
        }
      }
    }
    return map;
  }, [timings]);

  const compareParaMap = useMemo(() => {
    if (!compareLevel || !Array.isArray(compareChapters)) return {};
    const map = {};
    for (const ch of compareChapters) {
      for (const p of ch.paragraphs || []) {
        map[p.id] = p;
      }
    }
    return map;
  }, [compareLevel, compareChapters]);

  const scrollToParagraph = useCallback((paragraphId, behavior = 'smooth') => {
    const container = scrollContainerRef.current;
    if (!container || !paragraphId) return;
    const el = container.querySelector(`[data-book-paragraph="${paragraphId}"]`);
    if (!el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const eyeRatio = container.clientWidth < 640 ? 0.22 : 0.26;
    const targetTop = Math.max(0, eRect.top - cRect.top + container.scrollTop - container.clientHeight * eyeRatio);
    container.scrollTo({ top: targetTop, behavior });
  }, []);

  // Keep the active paragraph in view when switching paragraphs
  useEffect(() => {
    if (!autoScroll || userScrolledAway || !activeParagraphId) return;
    scrollToParagraph(activeParagraphId, 'smooth');
  }, [activeParagraphId, autoScroll, userScrolledAway, scrollToParagraph]);

  // Word-level eye-zone tracking: keeps the currently spoken word centered in the
  // comfortable upper-middle reading zone (~34% from top), crucial on narrow mobile screens
  // where a single paragraph can span 10-15 lines.
  const lastWordScrollAtRef = useRef(0);
  useEffect(() => {
    if (!isPlaying || !autoScroll || userScrolledAway || !activeParagraphId) return;
    const now = performance.now();
    if (now - lastWordScrollAtRef.current < 320) return;

    const container = scrollContainerRef.current;
    if (!container) return;
    const wordEl = container.querySelector('[data-active-word="true"]');
    if (!wordEl) return;

    const cRect = container.getBoundingClientRect();
    const wRect = wordEl.getBoundingClientRect();
    const relY = wRect.top - cRect.top;
    const viewH = container.clientHeight;

    // Comfortable eye band: between 16% and 52% of visible reader height
    if (relY > viewH * 0.52 || relY < viewH * 0.14) {
      lastWordScrollAtRef.current = now;
      const targetEyeY = viewH * 0.34;
      const targetTop = Math.max(0, container.scrollTop + (relY - targetEyeY));
      container.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [currentTime, speechCharIndex, isPlaying, autoScroll, userScrolledAway, activeParagraphId]);

  // Jump to evidence paragraph when user clicks "Jump to Evidence" from Quiz
  useEffect(() => {
    if (highlightedEvidenceId) {
      setUserScrolledAway(false);
      scrollToParagraph(highlightedEvidenceId, 'smooth');
    }
  }, [highlightedEvidenceId, scrollToParagraph]);

  const handleWheel = useCallback((e) => {
    if (autoScroll && !userScrolledAway && Math.abs(e.deltaY) >= 24) {
      setUserScrolledAway(true);
    }
  }, [autoScroll, userScrolledAway]);

  const themeClasses =
    readerTheme === 'dark'
      ? 'bg-slate-950 text-slate-200'
      : readerTheme === 'sepia'
      ? 'bg-[#fbf6ea] text-[#3a2e1f]'
      : 'bg-slate-50/70 text-slate-800';

  const cardClasses =
    readerTheme === 'dark'
      ? 'bg-slate-900 border-slate-800'
      : readerTheme === 'sepia'
      ? 'bg-[#f6eedb] border-[#e4d7b7]'
      : 'bg-white border-slate-200/80';

  const fontClass =
    fontSize === 'sm'
      ? 'text-[15px] leading-[1.8]'
      : fontSize === 'lg'
      ? 'text-[19px] leading-[1.9]'
      : 'text-[17px] leading-[1.85]';

  return (
    <div
      ref={scrollContainerRef}
      onWheel={handleWheel}
      onTouchMove={() => {
        if (autoScroll && !userScrolledAway) setUserScrolledAway(true);
      }}
      className={`relative flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-10 py-4 sm:py-6 transition-colors ${themeClasses}`}
    >
      {/* Floating "Resume Auto-Sync" Pill */}
      {userScrolledAway && isPlaying && activeParagraphId && (
        <button
          type="button"
          onClick={() => {
            setUserScrolledAway(false);
            const container = scrollContainerRef.current;
            const wordEl = container?.querySelector('[data-active-word="true"]');
            if (container && wordEl) {
              const cRect = container.getBoundingClientRect();
              const wRect = wordEl.getBoundingClientRect();
              const targetTop = Math.max(0, container.scrollTop + (wRect.top - cRect.top - container.clientHeight * 0.34));
              container.scrollTo({ top: targetTop, behavior: 'smooth' });
            } else {
              scrollToParagraph(activeParagraphId, 'smooth');
            }
          }}
          className="fixed bottom-28 sm:bottom-24 right-4 sm:right-6 z-40 px-3.5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xl flex items-center gap-1.5 cursor-pointer animate-bounce"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>{isEn ? 'Jump to live audio' : 'Quay lại đoạn đang đọc'}</span>
        </button>
      )}

      <div className={`${compareLevel ? 'max-w-5xl' : 'max-w-3xl'} mx-auto space-y-6 sm:space-y-8 pb-20 sm:pb-12 transition-all duration-300`}>
        {/* Book Editorial Header */}
        <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-8 bg-gradient-to-br ${book.coverGradient} text-white shadow-xl relative overflow-hidden`}>
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/90">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                {isEn ? book.category : book.categoryVi}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                CEFR {activeLevel}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                ~{timings?.duration ? Math.round(timings.duration / 60) : book.estimatedMinutes} {isEn ? 'min listen' : 'phút nghe'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              {book.title}
            </h1>
            <p className="text-sm sm:text-base text-white/90 font-medium">
              {book.author} ({book.year}) — {book.subtitle}
            </p>
            <p className="text-sm text-white/85 italic border-l-2 border-white/50 pl-3 pt-0.5">
              {isEn ? book.taglineEn : book.taglineVi}
            </p>
          </div>
        </div>

        {/* 6-Level CEFR Switcher & Side-by-Side Compare Bar */}
        <div className={`rounded-2xl border p-3.5 sm:p-4 shadow-sm ${cardClasses}`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {isEn ? 'Reading Level:' : 'Cấp Độ Đọc:'}
              </span>
              {isLoadingVariants && (
                <span className="w-3.5 h-3.5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
              )}
              <div className="grid grid-cols-6 gap-1 sm:flex sm:items-center">
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => {
                  const isSelected = activeLevel === lvl;
                  const isNative = nativeLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChangeLevel?.(lvl)}
                      title={
                        isNative
                          ? (isEn ? `${lvl} (Original Studio R2 Audio)` : `${lvl} (Bản gốc Studio Audio R2)`)
                          : (isEn ? `Read & listen at ${lvl} level` : `Đọc & nghe ở trình độ ${lvl}`)
                      }
                      className={`relative px-2.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : readerTheme === 'dark'
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          : readerTheme === 'sepia'
                          ? 'bg-[#eae0c7] hover:bg-[#dfd2b3] text-[#3d3122]'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <span>{lvl}</span>
                      {isNative && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-amber-300' : 'bg-indigo-500'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side-by-Side Compare Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (compareLevel) {
                    onChangeCompareLevel?.(null);
                  } else {
                    const fallback =
                      activeLevel !== nativeLevel
                        ? nativeLevel
                        : activeLevel === 'C1' || activeLevel === 'C2'
                        ? 'A2'
                        : 'C1';
                    onChangeCompareLevel?.(fallback);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  compareLevel
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : readerTheme === 'dark'
                    ? 'bg-slate-800 border-slate-700 hover:border-amber-400 text-slate-200'
                    : readerTheme === 'sepia'
                    ? 'bg-[#eae0c7] border-[#d5c5a1] hover:border-amber-500 text-[#3d3122]'
                    : 'bg-white border-slate-200 hover:border-amber-400 text-slate-700'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Compare' : 'So sánh'}</span>
              </button>

              {compareLevel && (
                <select
                  value={compareLevel}
                  onChange={(e) => onChangeCompareLevel?.(e.target.value)}
                  aria-label={isEn ? 'Compare with level' : 'So sánh với cấp độ'}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold outline-none cursor-pointer ${
                    readerTheme === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : readerTheme === 'sepia'
                      ? 'bg-[#fbf6ea] border-[#d5c5a1] text-[#3d3122]'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
                    .filter((l) => l !== activeLevel)
                    .map((lvl) => (
                      <option key={lvl} value={lvl}>
                        vs. {lvl}
                      </option>
                    ))}
                </select>
              )}
            </div>
          </div>
          <p className="text-[11px] opacity-70 mt-2">
            {compareLevel
              ? (isEn
                  ? `Side-by-side comparison: ${activeLevel} (synced audio) vs. ${compareLevel}.`
                  : `Đang so sánh song song: ${activeLevel} (có giọng đọc) đối chiếu với ${compareLevel}.`)
              : activeLevel === nativeLevel
              ? (isEn
                  ? `Playing Studio Neural Audiobook (${book.voiceLabel}) with exact word-by-word sync.`
                  : `Đang dùng bản gốc Studio Neural Audiobook (${book.voiceLabel}) khớp từng từ.`)
              : (isEn
                  ? `Adapted to CEFR ${activeLevel} — tap Compare to view two levels side-by-side.`
                  : `Phiên bản chuyển thể trình độ ${activeLevel} — bấm So sánh để đối chiếu song song 2 cấp độ.`)}
          </p>
        </div>

        {/* Key Takeaways Summary Box */}
        <div className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${cardClasses}`}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h2 className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isEn ? '5 Core Ideas Before You Listen' : '5 Ý Cốt Lõi Cần Nắm Trước Khi Nghe'}
            </h2>
          </div>
          <ul className="space-y-2.5">
            {book.keyTakeaways.map((tk, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm">
                <span className="w-5 h-5 rounded-full bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="space-y-0.5">
                  <div className="font-semibold leading-snug">{tk.en}</div>
                  {!isEn && showViTranslation && (
                    <div className="text-xs opacity-75 leading-snug">{tk.vi}</div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Chapter Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {book.chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                const start = chapterStartById[ch.id];
                if (typeof start === 'number') {
                  onSeekToTime?.(start, true);
                } else {
                  scrollToParagraph(ch.paragraphs[0]?.id, 'smooth');
                }
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                readerTheme === 'dark'
                  ? 'bg-slate-900 border-slate-700 hover:border-indigo-500 text-slate-300'
                  : readerTheme === 'sepia'
                  ? 'bg-[#f4ecd8] border-[#dccca7] hover:border-indigo-500 text-[#4a3b27]'
                  : 'bg-white border-slate-200 hover:border-indigo-500 text-slate-700'
              }`}
            >
              {isEn ? `Ch. ${idx + 1}` : `Chương ${idx + 1}`}
            </button>
          ))}
        </div>

        {/* Chapters & Synced Paragraphs */}
        <div className="space-y-10">
          {book.chapters.map((chapter) => (
            <section key={chapter.id} className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-current/10 pb-2.5">
                <div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight">
                    {chapter.title}
                  </h2>
                  {!isEn && showViTranslation && (
                    <p className="text-xs font-semibold opacity-70 mt-0.5">{chapter.titleVi}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const start = chapterStartById[chapter.id];
                    if (typeof start === 'number') {
                      onSeekToTime?.(start, true);
                    } else {
                      onPlayParagraph?.(chapter.paragraphs[0]?.id);
                    }
                  }}
                  title={isEn ? 'Listen from this chapter' : 'Nghe từ chương này'}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Listen' : 'Nghe'}</span>
                </button>
              </div>

              <div className="space-y-4">
                {chapter.paragraphs.map((p) => {
                  const seg = segmentByParagraphId[p.id];
                  const isActive = activeParagraphId === p.id;
                  const isEvidence = highlightedEvidenceId === p.id;
                  const isDimmed = focusMode && activeParagraphId && !isActive && !isEvidence;
                  const showThisVi = !isEn && (showViTranslation || Boolean(expandedViMap[p.id]));

                  return (
                    <div
                      key={p.id}
                      data-book-paragraph={p.id}
                      onClick={() => {
                        if (seg && typeof seg.start === 'number') {
                          onSeekToTime?.(seg.start, true);
                        } else {
                          onPlayParagraph?.(p.id);
                        }
                      }}
                      className={`group relative rounded-2xl p-4 sm:p-5 border transition-all duration-300 cursor-pointer ${
                        isEvidence
                          ? 'ring-2 ring-emerald-500 border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-md'
                          : isActive
                          ? readerTheme === 'dark'
                            ? 'bg-indigo-950/50 border-indigo-500/70 shadow-lg shadow-indigo-950/40'
                            : readerTheme === 'sepia'
                            ? 'bg-[#efe3c6] border-amber-500/70 shadow-md'
                            : 'bg-indigo-50/70 border-indigo-300 shadow-md'
                          : `${cardClasses} hover:border-indigo-400/60`
                      } ${isDimmed ? 'opacity-40 hover:opacity-90' : 'opacity-100'}`}
                    >
                      {/* Top-right micro actions */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-600 text-white">
                              <Volume2 className="w-3 h-3 animate-pulse" />
                              {isEn ? 'Reading aloud' : 'Đang đọc'}
                            </span>
                          )}
                          {isEvidence && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-600 text-white">
                              {isEn ? 'Quiz Evidence' : 'Dẫn chứng câu hỏi'}
                            </span>
                          )}
                        </div>
                        {!isEn && !showViTranslation && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedViMap((prev) => ({ ...prev, [p.id]: !prev[p.id] }));
                            }}
                            className="opacity-70 group-hover:opacity-100 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-500/10 hover:bg-emerald-600/15 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <Languages className="w-3 h-3" />
                            <span>{expandedViMap[p.id] ? 'Ẩn dịch' : 'Dịch VI'}</span>
                          </button>
                        )}
                      </div>

                      {/* Synced Academic English Text (Single or Side-by-Side Compare) */}
                      {compareLevel && compareParaMap[p.id] ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-indigo-600/15 text-indigo-600 dark:text-indigo-400">
                              {activeLevel}
                            </span>
                            <p className={`font-serif tracking-[0.005em] ${fontClass}`}>
                              <SyncedParagraphText
                                text={p.en}
                                wordsTimings={activeLevel === nativeLevel ? seg?.words : null}
                                isActive={isActive}
                                currentTime={currentTime}
                                speechCharIndex={isActive ? speechCharIndex : -1}
                                readerTheme={readerTheme}
                                onWordClick={(t) => onSeekToTime?.(t, true)}
                              />
                            </p>
                          </div>
                          <div className="space-y-1.5 md:border-l md:border-current/15 md:pl-4 pt-3 md:pt-0 border-t md:border-t-0 border-current/15">
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-amber-500/20 text-amber-700 dark:text-amber-300">
                              {compareLevel}
                            </span>
                            <p className={`font-serif tracking-[0.005em] opacity-90 ${fontClass}`}>
                              {compareParaMap[p.id].en}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className={`font-serif tracking-[0.005em] ${fontClass}`}>
                          <SyncedParagraphText
                            text={p.en}
                            wordsTimings={activeLevel === nativeLevel ? seg?.words : null}
                            isActive={isActive}
                            currentTime={currentTime}
                            speechCharIndex={isActive ? speechCharIndex : -1}
                            readerTheme={readerTheme}
                            onWordClick={(t) => onSeekToTime?.(t, true)}
                          />
                        </p>
                      )}

                      {/* Pull Quote if present */}
                      {p.highlightQuote && (
                        <div className="mt-4 pl-4 border-l-4 border-amber-500 py-1.5 flex items-start gap-2 italic text-sm font-semibold opacity-90">
                          <Quote className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <span>“{p.highlightQuote}”</span>
                        </div>
                      )}

                      {/* Optional Vietnamese Translation */}
                      {showThisVi && (
                        <div className="mt-3.5 pt-3 border-t border-current/10 text-sm leading-relaxed opacity-80">
                          <span className="inline-block text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 mr-2">
                            VI
                          </span>
                          {p.vi}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Inline C1/C2 Vocab Preview Strip */}
        <div className={`rounded-2xl border p-5 sm:p-6 ${cardClasses}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-black">
                {isEn ? 'Key Academic Vocabulary (C1–C2)' : 'Từ Vựng Học Thuật Nổi Bật (C1–C2)'}
              </h3>
            </div>
            <span className="text-[11px] font-semibold opacity-60">
              {book.glossary.length} {isEn ? 'terms' : 'thuật ngữ'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {book.glossary.map((item) => {
              const isSaved = savedWordsSet?.has(item.word.toLowerCase());
              return (
                <div
                  key={item.word}
                  className="p-3 rounded-xl border border-current/10 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-extrabold text-sm">{item.word}</span>
                      <span className="text-[11px] font-mono opacity-60">{item.ipa}</span>
                    </div>
                    <p className="text-xs opacity-80 mt-0.5 leading-snug">
                      {isEn ? item.defEn : item.defVi}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isSaved}
                    onClick={() => onSaveVocab?.(item)}
                    title={isEn ? 'Save to Vocabulary Notebook' : 'Lưu vào Sổ Tay Từ Vựng'}
                    className={`shrink-0 p-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-emerald-600/15 text-emerald-600 cursor-default'
                        : 'bg-indigo-600/10 hover:bg-indigo-600 hover:text-white text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* End-of-Reading Call-to-Action to Quiz & Essay */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-indigo-100">
              {isEn ? 'Ready to Test Your Mastery?' : 'Sẵn Sàng Kiểm Tra Độ Hiểu Sách?'}
            </div>
            <h3 className="text-lg sm:text-xl font-black mt-1">
              {isEn
                ? `Take the ${book.mcqQuestions.length}-Question Quiz & AI Reflection Check`
                : `Làm ${book.mcqQuestions.length} câu Trắc nghiệm & Tự luận chấm bằng AI`}
            </h3>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1">
              {isEn
                ? 'Verify main ideas, spot common misconceptions, and practice C1–C2 critical synthesis.'
                : 'Kiểm chứng ý chính, nhận diện ngộ nhận phổ biến và luyện tư duy tổng hợp học thuật.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="shrink-0 px-5 py-3 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 font-black text-sm shadow-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
          >
            <span>{isEn ? 'Start Comprehension Check' : 'Bắt đầu kiểm tra'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
