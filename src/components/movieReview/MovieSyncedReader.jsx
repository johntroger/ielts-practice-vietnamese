import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Volume2,
  Languages,
  Crosshair,
  Quote,
  BookmarkPlus,
  Check,
  Film,
  ArrowRight,
  Trophy,
  Globe,
  Clock,
  Star,
  Tag,
  Columns2,
  GraduationCap
} from 'lucide-react';

const ALL_CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/**
 * Renders a paragraph with live word-by-word highlight when R2 timings are available,
 * or clean typography when using continuous Web Speech paragraph narration.
 */
function SyncedParagraphText({
  text,
  wordsTimings,
  isActive,
  currentTime,
  readerTheme,
  onWordClick
}) {
  if (!Array.isArray(wordsTimings) || wordsTimings.length === 0) {
    return <span>{text}</span>;
  }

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
        result.push({ type: 'word', text: wText, start: ws, end: we, idx: i, synthetic: true });
      }
    }
    if (searchPos < text.length) {
      result.push({ type: 'gap', text: text.slice(searchPos) });
    }
    return result;
  }, [text, wordsTimings]);

  const hasSynthetic = useMemo(() => tokens.some((t) => t.synthetic), [tokens]);
  if (hasSynthetic) {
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
                    ? 'text-amber-200'
                    : 'text-slate-900'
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
                  ? 'text-amber-200'
                  : readerTheme === 'sepia'
                  ? 'text-[#2b2116]'
                  : 'text-slate-900'
                : 'hover:bg-amber-500/10'
            }`}
          >
            {tok.text}
          </span>
        );
      })}
    </span>
  );
}

export default function MovieSyncedReader({
  movie,
  timings,
  activeLevel,
  compareLevel,
  onSelectLevel,
  onChangeCompareLevel,
  currentTime,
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

  const currentLevel = activeLevel || movie.cefrLevel;
  const isBaseLevel = currentLevel === movie.cefrLevel;

  const getLevelPayload = useCallback((lvl) => {
    if (!lvl || lvl === movie.cefrLevel) {
      return {
        taglineEn: movie.taglineEn,
        keyTakeaways: movie.keyTakeaways,
        chapters: movie.chapters
      };
    }
    const adapted = movie.levels?.[lvl];
    if (!adapted) {
      return {
        taglineEn: movie.taglineEn,
        keyTakeaways: movie.keyTakeaways,
        chapters: movie.chapters
      };
    }
    return {
      taglineEn: adapted.taglineEn || movie.taglineEn,
      keyTakeaways: Array.isArray(adapted.keyTakeaways)
        ? adapted.keyTakeaways.map((txt, idx) =>
            typeof txt === 'string'
              ? { en: txt, vi: movie.keyTakeaways[idx]?.vi || '' }
              : txt
          )
        : movie.keyTakeaways,
      chapters: movie.chapters.map((baseCh) => {
        const adCh = adapted.chapters?.find((c) => c.id === baseCh.id);
        if (!adCh) return baseCh;
        return {
          ...baseCh,
          title: adCh.title || baseCh.title,
          paragraphs: baseCh.paragraphs.map((baseP) => {
            const adP = adCh.paragraphs?.find((p) => p.id === baseP.id);
            return adP ? { ...baseP, en: adP.en } : baseP;
          })
        };
      })
    };
  }, [movie]);

  const activeContent = useMemo(() => getLevelPayload(currentLevel), [getLevelPayload, currentLevel]);
  const compareContent = useMemo(() => (compareLevel ? getLevelPayload(compareLevel) : null), [getLevelPayload, compareLevel]);

  const compareParaMap = useMemo(() => {
    if (!compareContent?.chapters) return {};
    const map = {};
    for (const ch of compareContent.chapters) {
      for (const p of ch.paragraphs || []) {
        map[p.id] = p.en;
      }
    }
    return map;
  }, [compareContent]);

  const availableLevels = useMemo(() => {
    return ALL_CEFR_LEVELS.filter((lvl) => lvl === movie.cefrLevel || Boolean(movie.levels?.[lvl]));
  }, [movie]);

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

  const scrollToParagraph = useCallback((paragraphId, behavior = 'smooth') => {
    const container = scrollContainerRef.current;
    if (!container || !paragraphId) return;
    const el = container.querySelector(`[data-movie-paragraph="${paragraphId}"]`);
    if (!el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const eyeRatio = container.clientWidth < 640 ? 0.22 : 0.26;
    const targetTop = Math.max(0, eRect.top - cRect.top + container.scrollTop - container.clientHeight * eyeRatio);
    container.scrollTo({ top: targetTop, behavior });
  }, []);

  useEffect(() => {
    if (!autoScroll || userScrolledAway || !activeParagraphId) return;
    scrollToParagraph(activeParagraphId, 'smooth');
  }, [activeParagraphId, autoScroll, userScrolledAway, scrollToParagraph]);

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

    if (relY > viewH * 0.52 || relY < viewH * 0.14) {
      lastWordScrollAtRef.current = now;
      const targetEyeY = viewH * 0.34;
      const targetTop = Math.max(0, container.scrollTop + (relY - targetEyeY));
      container.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [currentTime, isPlaying, autoScroll, userScrolledAway, activeParagraphId]);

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
            scrollToParagraph(activeParagraphId, 'smooth');
          }}
          className="fixed bottom-28 sm:bottom-24 right-4 sm:right-6 z-40 px-3.5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xl flex items-center gap-1.5 cursor-pointer animate-bounce"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>{isEn ? 'Jump to live narration' : 'Quay lại đoạn đang đọc'}</span>
        </button>
      )}

      <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 pb-20 sm:pb-12">
        {/* Film Editorial Header */}
        <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-8 bg-gradient-to-br ${movie.coverGradient} text-white shadow-xl relative overflow-hidden`}>
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="relative z-10 space-y-3">
            {/* Top Trophy & Meta Pills */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/95">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-200 backdrop-blur-sm">
                <Trophy className="w-3 h-3 text-amber-300" />
                <span>{isEn ? movie.primaryAwardBadge : movie.primaryAwardBadgeVi}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                CEFR {currentLevel}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/25 backdrop-blur-sm">
                <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                <span>IMDb {movie.imdbRating}</span>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                {movie.title}
              </h1>
              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <div className="text-xs sm:text-sm text-white/75 font-medium mt-0.5">
                  {movie.originalTitle}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-white/90 font-semibold">
              <span>{isEn ? `Directed by ${movie.director}` : `Đạo diễn: ${movie.director}`} ({movie.year})</span>
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-white/75" />
                <span>{isEn ? movie.country : movie.countryVi}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-white/75" />
                <span>{movie.runtimeMinutes} {isEn ? 'min' : 'phút'}</span>
              </span>
            </div>

            <p className="text-sm text-white/85 italic border-l-2 border-amber-300/70 pl-3 pt-0.5">
              {isEn || !isBaseLevel ? activeContent.taglineEn : movie.taglineVi}
            </p>

            {/* IELTS Themes */}
            {Array.isArray(movie.ieltsThemes) && movie.ieltsThemes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-white/70 inline-flex items-center gap-1 mr-1">
                  <Tag className="w-3 h-3" />
                  <span>{isEn ? 'IELTS Angles:' : 'Chủ đề IELTS:'}</span>
                </span>
                {movie.ieltsThemes.map((theme) => (
                  <span
                    key={theme}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/15 border border-white/20 text-white"
                  >
                    {theme}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CEFR Level Switcher & Side-by-Side Compare Bar */}
        {availableLevels.length > 1 && (
          <div className={`rounded-2xl border p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cardClasses}`}>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider opacity-70 mr-1">
                <GraduationCap className="w-3.5 h-3.5 text-rose-500" />
                <span>{isEn ? 'Reading Level:' : 'Chọn cấp độ:'}</span>
              </span>
              {availableLevels.map((lvl) => {
                const isSelected = currentLevel === lvl;
                const isNative = lvl === movie.cefrLevel;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onSelectLevel?.(lvl)}
                    title={
                      isNative
                        ? (isEn ? `${lvl} (Original Neural Audio + Word Sync)` : `${lvl} (Bản gốc có giọng Neural + chạy chữ)`)
                        : (isEn ? `Switch text to CEFR ${lvl}` : `Đọc bản cấp độ ${lvl}`)
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-all flex items-center gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'border-current/15 hover:border-rose-400 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <span>{lvl}</span>
                    {isNative && (
                      <Volume2 className={`w-3 h-3 ${isSelected ? 'text-amber-200' : 'text-rose-500'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (compareLevel) {
                    onChangeCompareLevel?.(null);
                  } else {
                    const fallback = currentLevel !== movie.cefrLevel
                      ? movie.cefrLevel
                      : (availableLevels.find((l) => l !== currentLevel) || 'A2');
                    onChangeCompareLevel?.(fallback);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  compareLevel
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'border-current/15 hover:border-amber-400'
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
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {availableLevels
                    .filter((l) => l !== currentLevel)
                    .map((lvl) => (
                      <option key={lvl} value={lvl}>
                        vs. {lvl}
                      </option>
                    ))}
                </select>
              )}
            </div>
          </div>
        )}

        {/* International Awards & Honors Showcase */}
        {Array.isArray(movie.awards) && movie.awards.length > 0 && (
          <div className={`rounded-2xl border p-4 sm:p-5 shadow-sm ${cardClasses}`}>
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h2 className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                {isEn ? 'International Awards & Festival Honors' : 'Giải Thưởng Quốc Tế & Vinh Danh Liên Hoan Phim'}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {movie.awards.map((aw, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 truncate">
                      {aw.body}
                    </span>
                    <span className="text-[10px] font-bold opacity-60 shrink-0">{aw.year}</span>
                  </div>
                  <p className="text-xs leading-snug opacity-90 font-medium">
                    {isEn ? aw.badge : (aw.badgeVi || aw.badge)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Takeaways Summary Box */}
        <div className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${cardClasses}`}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <h2 className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
              {isEn ? '5 Core Insights Before You Read & Listen' : '5 Điểm Cốt Lõi Cần Nắm Trước Khi Đọc & Nghe'}
            </h2>
          </div>
          <ul className="space-y-2.5">
            {activeContent.keyTakeaways.map((tk, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm">
                <span className="w-5 h-5 rounded-full bg-rose-600/15 text-rose-600 dark:text-rose-400 text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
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

        {/* Quick Section Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {activeContent.chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                const start = chapterStartById[ch.id];
                if (typeof start === 'number') {
                  onSeekToTime?.(start, true);
                } else {
                  scrollToParagraph(ch.paragraphs[0]?.id, 'smooth');
                  onPlayParagraph?.(ch.paragraphs[0]?.id);
                }
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                readerTheme === 'dark'
                  ? 'bg-slate-900 border-slate-700 hover:border-rose-500 text-slate-300'
                  : readerTheme === 'sepia'
                  ? 'bg-[#f4ecd8] border-[#dccca7] hover:border-rose-500 text-[#4a3b27]'
                  : 'bg-white border-slate-200 hover:border-rose-500 text-slate-700'
              }`}
            >
              {isEn ? `Part ${idx + 1}` : `Phần ${idx + 1}`}
            </button>
          ))}
        </div>

        {/* Chapters & Synced Paragraphs */}
        <div className="space-y-10">
          {activeContent.chapters.map((chapter) => (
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
                  title={isEn ? 'Listen from this section' : 'Nghe từ phần này'}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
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
                      data-movie-paragraph={p.id}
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
                            ? 'bg-rose-950/40 border-rose-500/70 shadow-lg shadow-rose-950/40'
                            : readerTheme === 'sepia'
                            ? 'bg-[#efe3c6] border-amber-500/70 shadow-md'
                            : 'bg-rose-50/70 border-rose-300 shadow-md'
                          : `${cardClasses} hover:border-rose-400/60`
                      } ${isDimmed ? 'opacity-40 hover:opacity-90' : 'opacity-100'}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-600 text-white">
                              <Volume2 className="w-3 h-3 animate-pulse" />
                              {isEn ? 'Narrating' : 'Đang đọc'}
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

                      {compareLevel && compareParaMap[p.id] ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-rose-600/15 text-rose-600 dark:text-rose-400">
                              {currentLevel}
                            </span>
                            <p className={`font-serif tracking-[0.005em] ${fontClass}`}>
                              <SyncedParagraphText
                                text={p.en}
                                wordsTimings={seg?.words}
                                isActive={isActive}
                                currentTime={currentTime}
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
                              {compareParaMap[p.id]}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className={`font-serif tracking-[0.005em] ${fontClass}`}>
                          <SyncedParagraphText
                            text={p.en}
                            wordsTimings={seg?.words}
                            isActive={isActive}
                            currentTime={currentTime}
                            readerTheme={readerTheme}
                            onWordClick={(t) => onSeekToTime?.(t, true)}
                          />
                        </p>
                      )}

                      {p.highlightQuote && (
                        <div className="mt-4 pl-4 border-l-4 border-amber-500 py-1.5 flex items-start gap-2 italic text-sm font-semibold opacity-90">
                          <Quote className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <span>“{p.highlightQuote}”</span>
                        </div>
                      )}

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

        {/* Inline C1/C2 Cinema & Academic Vocab Strip */}
        <div className={`rounded-2xl border p-5 sm:p-6 ${cardClasses}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-black">
                {isEn ? `Key Cinema & Study Vocabulary (${movie.cefrLevel})` : `Từ Vựng Điện Ảnh & Học Thuật (${movie.cefrLevel})`}
              </h3>
            </div>
            <span className="text-[11px] font-semibold opacity-60">
              {movie.glossary.length} {isEn ? 'terms' : 'thuật ngữ'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {movie.glossary.map((item) => {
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
                        : 'bg-rose-600/10 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400'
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
        <div className="rounded-3xl bg-gradient-to-r from-rose-600 via-amber-600 to-orange-600 text-white p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-amber-100">
              {isEn ? 'Ready to Test Your Critical Analysis?' : 'Sẵn Sàng Kiểm Tra Tư Duy Phân Tích Phim?'}
            </div>
            <h3 className="text-lg sm:text-xl font-black mt-1">
              {isEn
                ? `Take the ${movie.mcqQuestions.length}-Question Quiz & AI Reflection Check`
                : `Làm ${movie.mcqQuestions.length} câu Trắc nghiệm & Tự luận chấm bằng AI`}
            </h3>
            <p className="text-xs sm:text-sm text-amber-50 mt-1">
              {isEn
                ? 'Verify themes, decode cinematic techniques, and practice C1–C2 IELTS critical writing.'
                : 'Kiểm chứng chủ đề, giải mã thủ pháp điện ảnh và luyện viết nghị luận IELTS C1–C2.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="shrink-0 px-5 py-3 rounded-2xl bg-white text-rose-700 hover:bg-amber-50 font-black text-sm shadow-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
          >
            <span>{isEn ? 'Start Comprehension Check' : 'Bắt đầu kiểm tra'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
