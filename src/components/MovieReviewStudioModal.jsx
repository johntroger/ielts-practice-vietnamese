import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  Film,
  Headphones,
  CheckSquare,
  ArrowLeft,
  Clock,
  Sparkles,
  Search,
  Award,
  Trophy,
  Star,
  Globe,
  Volume2,
  BookmarkCheck,
  SlidersHorizontal,
  RotateCcw,
  GraduationCap,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { MOVIE_CATALOG, AWARD_FILTER_OPTIONS, THEME_FILTER_OPTIONS, loadMovieWithTimings } from '../data/movies/movieCatalog';
import BookAudioPlayerDock from './bookReview/BookAudioPlayerDock';
import MovieSyncedReader from './movieReview/MovieSyncedReader';
import MovieComprehensionQuiz from './movieReview/MovieComprehensionQuiz';
import MovieDailyVocabLab from './movieReview/MovieDailyVocabLab';
import { safeGet, safeSet } from '../utils/storageService';
import { speakText, stopSpeech } from '../utils/speechAudio';
import { useTranslation } from '../i18n';

const PROGRESS_STORAGE_KEY = 'ielts_movie_review_progress_v1';
const MOVIES_PER_PAGE = 9;

const VOCAB_TAB_URLS = {
  daily: '/movie-review/vocab',
  flashcard: '/movie-review/flashcard',
  practice: '/movie-review/practice',
  weekend: '/movie-review/quiz',
  export: '/movie-review/wordlist',
};

function normalizeVocabTab(rawTab) {
  if (!rawTab) return 'daily';
  const t = String(rawTab).toLowerCase();
  if (t === 'flashcards' || t === 'flashcard') return 'flashcard';
  if (t === 'practice') return 'practice';
  if (t === 'quiz' || t === 'weekend') return 'weekend';
  if (t === 'wordlist' || t === 'export') return 'export';
  return 'daily';
}

export default function MovieReviewStudioModal({
  isOpen,
  onClose,
  initialParams = null,
  apiKey = '',
  model = 'gemini-3.6-flash',
  vocabList = [],
  onSaveVocabItem
}) {
  const { isEn } = useTranslation();

  // Library vs Active Movie state
  const [studioView, setStudioView] = useState('library'); // 'library' | 'vocabLab'
  const [vocabSubTab, setVocabSubTab] = useState('daily');
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [activeMovie, setActiveMovie] = useState(null);
  const [isLoadingMovie, setIsLoadingMovie] = useState(false);
  const [activeTab, setActiveTab] = useState('read'); // 'read' | 'quiz'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAward, setSelectedAward] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTheme, setSelectedTheme] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const libraryMainRef = useRef(null);

  // Persistent progress per movie slug
  const [progressMap, setProgressMap] = useState(() => safeGet(PROGRESS_STORAGE_KEY, {}));

  // Audio playback & continuous speech narration state
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const speechSessionRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);

  // Reader UX preferences
  const [autoScroll, setAutoScroll] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [readerTheme, setReaderTheme] = useState('light'); // 'light' | 'sepia' | 'dark'
  const [fontSize, setFontSize] = useState('md'); // 'sm' | 'md' | 'lg'
  const [showViTranslation, setShowViTranslation] = useState(false);
  const [highlightedEvidenceId, setHighlightedEvidenceId] = useState(null);
  const [speechParagraphIdx, setSpeechParagraphIdx] = useState(-1);
  const [selectedReadingLevel, setSelectedReadingLevel] = useState(null);
  const [compareLevel, setCompareLevel] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Persist progress helper
  const updateMovieProgress = useCallback((slug, patch) => {
    if (!slug) return;
    setProgressMap((prev) => {
      const next = {
        ...prev,
        [slug]: {
          ...(prev[slug] || {}),
          ...patch,
          updatedAt: Date.now()
        }
      };
      safeSet(PROGRESS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const activeLevel = selectedReadingLevel || activeMovie?.cefrLevel || 'B1';
  const isBaseLevel = !activeMovie || activeLevel === activeMovie.cefrLevel;

  const activeChapters = useMemo(() => {
    if (!activeMovie?.chapters) return [];
    if (isBaseLevel || !activeMovie?.levels?.[activeLevel]?.chapters) {
      return activeMovie.chapters;
    }
    const adaptedChs = activeMovie.levels[activeLevel].chapters;
    return activeMovie.chapters.map((baseCh) => {
      const adCh = adaptedChs.find((c) => c.id === baseCh.id);
      if (!adCh) return baseCh;
      return {
        ...baseCh,
        title: adCh.title || baseCh.title,
        paragraphs: baseCh.paragraphs.map((baseP) => {
          const adP = adCh.paragraphs?.find((p) => p.id === baseP.id);
          return adP ? { ...baseP, en: adP.en } : baseP;
        })
      };
    });
  }, [activeMovie, isBaseLevel, activeLevel]);

  // Flatten paragraphs for continuous Web Speech narration
  const flatParagraphs = useMemo(() => {
    if (!activeChapters.length) return [];
    const list = [];
    for (const ch of activeChapters) {
      for (const p of ch.paragraphs || []) {
        list.push({
          id: p.id,
          en: p.en,
          chapterId: ch.id,
          chapterTitle: ch.title
        });
      }
    }
    return list;
  }, [activeChapters]);

  const useR2Audio = Boolean(isBaseLevel && activeMovie?.audioUrl && !audioError);

  const syncBrowserUrl = useCallback((nextView, nextSubTab = vocabSubTab, movieSlug = null) => {
    if (typeof window === 'undefined') return;
    let targetUrl = '/movie-review';
    if (movieSlug) {
      targetUrl = `/movie-review?movie=${encodeURIComponent(movieSlug)}`;
    } else if (nextView === 'vocabLab') {
      targetUrl = VOCAB_TAB_URLS[nextSubTab] || '/movie-review/vocab';
    }
    const current = window.location.pathname + window.location.search;
    if (current !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [vocabSubTab]);

  // Handle initial deep-link params (e.g. /movie-review?movie=parasite or /movie-review/vocab)
  useEffect(() => {
    if (!isOpen) return;
    if (initialParams && typeof initialParams === 'object') {
      if (initialParams.movie) {
        const match = MOVIE_CATALOG.find((m) => m.slug === initialParams.movie);
        if (match) {
          setSelectedSlug(match.slug);
          setStudioView('library');
        }
      } else if (initialParams.tab) {
        const normalized = normalizeVocabTab(initialParams.tab);
        setSelectedSlug(null);
        setStudioView('vocabLab');
        setVocabSubTab(normalized);
      }
    }
  }, [isOpen, initialParams]);

  // Reset audio & load full movie when selectedSlug changes
  useEffect(() => {
    speechSessionRef.current += 1;
    stopSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setAudioError(false);
    setCurrentTime(0);
    setDuration(0);
    setHighlightedEvidenceId(null);
    setSpeechParagraphIdx(-1);
    setSelectedReadingLevel(null);
    setCompareLevel(null);

    if (!selectedSlug) {
      setActiveMovie(null);
      return;
    }

    let cancelled = false;
    setIsLoadingMovie(true);
    loadMovieWithTimings(selectedSlug)
      .then((loaded) => {
        if (cancelled) return;
        setActiveMovie(loaded);
        if (loaded?.timings?.duration) {
          setDuration(loaded.timings.duration);
          const savedPos = progressMap[selectedSlug]?.lastTime || 0;
          if (savedPos > 3 && savedPos < loaded.timings.duration - 10) {
            setCurrentTime(savedPos);
          }
        } else if (loaded?.chapters) {
          const totalParas = loaded.chapters.reduce((acc, ch) => acc + (ch.paragraphs?.length || 0), 0);
          setDuration(totalParas * 30);
          const savedParaIdx = progressMap[selectedSlug]?.lastParagraphIdx;
          if (typeof savedParaIdx === 'number' && savedParaIdx > 0) {
            setSpeechParagraphIdx(savedParaIdx);
            setCurrentTime(savedParaIdx * 30);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingMovie(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  // Clean up audio when modal closes
  useEffect(() => {
    if (!isOpen) {
      speechSessionRef.current += 1;
      stopSpeech();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [isOpen]);

  // High-frequency sync loop for R2 audio (when available)
  useEffect(() => {
    if (!isPlaying || !useR2Audio) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    let lastSaved = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el && !el.paused) {
        const t = el.currentTime;
        setCurrentTime(t);
        if (selectedSlug && Math.abs(t - lastSaved) >= 5) {
          lastSaved = t;
          updateMovieProgress(selectedSlug, {
            lastTime: Math.floor(t),
            duration: Math.floor(el.duration || duration || 0)
          });
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, useR2Audio, selectedSlug, duration, updateMovieProgress]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Continuous Web Speech paragraph narrator
  const speakFromIndex = useCallback((idx, rateOverride) => {
    if (!activeMovie || idx < 0 || idx >= flatParagraphs.length) {
      setIsPlaying(false);
      return;
    }
    const session = ++speechSessionRef.current;
    stopSpeech();

    const para = flatParagraphs[idx];
    const totalDur = Math.max(1, flatParagraphs.length * 30);
    setSpeechParagraphIdx(idx);
    setCurrentTime(idx * 30);
    setDuration(totalDur);
    setIsPlaying(true);

    if (selectedSlug) {
      updateMovieProgress(selectedSlug, {
        lastParagraphIdx: idx,
        lastTime: idx * 30,
        duration: totalDur,
        listenedCompleted: idx >= flatParagraphs.length - 1
      });
    }

    speakText(para.en, {
      rate: rateOverride ?? playbackRate,
      lang: activeMovie.voice?.includes('en-GB') ? 'en-GB' : 'en-US',
      onEnd: () => {
        if (speechSessionRef.current !== session) return;
        if (idx + 1 < flatParagraphs.length) {
          speakFromIndex(idx + 1, rateOverride ?? playbackRate);
        } else {
          setIsPlaying(false);
          if (selectedSlug) {
            updateMovieProgress(selectedSlug, {
              lastParagraphIdx: flatParagraphs.length - 1,
              lastTime: totalDur,
              duration: totalDur,
              listenedCompleted: true
            });
          }
        }
      }
    });
  }, [activeMovie, flatParagraphs, playbackRate, selectedSlug, updateMovieProgress]);

  const paragraphSegments = useMemo(() => {
    if (!activeMovie?.timings?.segments) return [];
    return activeMovie.timings.segments.filter((s) => s.type === 'paragraph');
  }, [activeMovie]);

  const activeSegment = useMemo(() => {
    if (!useR2Audio || !activeMovie?.timings?.segments) return null;
    const segs = activeMovie.timings.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (currentTime >= s.start - 0.1 && currentTime <= s.end + 0.5) {
        return s;
      }
    }
    let lastStarted = null;
    for (const s of segs) {
      if (currentTime >= s.start) lastStarted = s;
    }
    return lastStarted;
  }, [useR2Audio, activeMovie, currentTime]);

  const activeParagraphId = useMemo(() => {
    if (useR2Audio) {
      return activeSegment?.type === 'paragraph' ? activeSegment.paragraphId : null;
    }
    if (speechParagraphIdx >= 0 && speechParagraphIdx < flatParagraphs.length) {
      return flatParagraphs[speechParagraphIdx].id;
    }
    return null;
  }, [useR2Audio, activeSegment, speechParagraphIdx, flatParagraphs]);

  const activeChapterTitle = useMemo(() => {
    if (!activeMovie) return '';
    if (useR2Audio && activeSegment?.chapterId) {
      const ch = activeMovie.chapters.find((c) => c.id === activeSegment.chapterId);
      if (ch) return ch.title;
    }
    if (!useR2Audio && speechParagraphIdx >= 0 && speechParagraphIdx < flatParagraphs.length) {
      return flatParagraphs[speechParagraphIdx].chapterTitle;
    }
    return activeMovie.title;
  }, [activeMovie, useR2Audio, activeSegment, speechParagraphIdx, flatParagraphs]);

  const savedWordsSet = useMemo(() => {
    const s = new Set();
    (vocabList || []).forEach((v) => {
      if (v?.word) s.add(String(v.word).toLowerCase());
    });
    return s;
  }, [vocabList]);

  // Transport Controls
  const handleTogglePlay = useCallback(() => {
    if (!activeMovie) return;
    if (!useR2Audio) {
      if (isPlaying) {
        speechSessionRef.current += 1;
        stopSpeech();
        setIsPlaying(false);
      } else {
        const startIdx = speechParagraphIdx >= 0 && speechParagraphIdx < flatParagraphs.length ? speechParagraphIdx : 0;
        speakFromIndex(startIdx);
      }
      return;
    }

    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      if (currentTime > 0 && Math.abs(el.currentTime - currentTime) > 1.5) {
        el.currentTime = currentTime;
      }
      el.playbackRate = playbackRate;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError(true));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [activeMovie, useR2Audio, isPlaying, speechParagraphIdx, flatParagraphs.length, speakFromIndex, playbackRate, currentTime]);

  const handleSeek = useCallback((targetSec, autoPlay = false) => {
    const safeSec = Math.max(0, Math.min(targetSec, duration || 9999));
    setCurrentTime(safeSec);
    if (!useR2Audio) {
      const targetIdx = Math.min(flatParagraphs.length - 1, Math.max(0, Math.floor(safeSec / 30)));
      if (isPlaying || autoPlay) {
        speakFromIndex(targetIdx);
      } else {
        setSpeechParagraphIdx(targetIdx);
      }
      return;
    }
    const el = audioRef.current;
    if (el) {
      el.currentTime = safeSec;
      if (autoPlay && el.paused) {
        el.playbackRate = playbackRate;
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setAudioError(true));
      }
    }
  }, [duration, useR2Audio, flatParagraphs.length, isPlaying, speakFromIndex, playbackRate]);

  const handleSkipSeconds = useCallback((delta) => {
    if (!useR2Audio) {
      const curr = speechParagraphIdx >= 0 ? speechParagraphIdx : 0;
      const next = delta > 0 ? Math.min(flatParagraphs.length - 1, curr + 1) : Math.max(0, curr - 1);
      speakFromIndex(next);
      return;
    }
    const el = audioRef.current;
    const base = el ? el.currentTime : currentTime;
    handleSeek(base + delta, false);
  }, [useR2Audio, speechParagraphIdx, flatParagraphs.length, speakFromIndex, currentTime, handleSeek]);

  const handlePrevParagraph = useCallback(() => {
    if (useR2Audio && paragraphSegments.length) {
      const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
      const prevIdx = idx > 0 ? idx - 1 : 0;
      handleSeek(paragraphSegments[prevIdx].start, true);
      return;
    }
    if (!flatParagraphs.length) return;
    const curr = speechParagraphIdx > 0 ? speechParagraphIdx - 1 : 0;
    speakFromIndex(curr);
  }, [useR2Audio, paragraphSegments, activeParagraphId, handleSeek, flatParagraphs.length, speechParagraphIdx, speakFromIndex]);

  const handleNextParagraph = useCallback(() => {
    if (useR2Audio && paragraphSegments.length) {
      const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
      const nextIdx = idx >= 0 && idx < paragraphSegments.length - 1 ? idx + 1 : 0;
      handleSeek(paragraphSegments[nextIdx].start, true);
      return;
    }
    if (!flatParagraphs.length) return;
    const next = speechParagraphIdx >= 0 && speechParagraphIdx < flatParagraphs.length - 1 ? speechParagraphIdx + 1 : 0;
    speakFromIndex(next);
  }, [useR2Audio, paragraphSegments, activeParagraphId, handleSeek, flatParagraphs.length, speechParagraphIdx, speakFromIndex]);

  const handlePlayParagraph = useCallback((paragraphId) => {
    const idx = flatParagraphs.findIndex((p) => p.id === paragraphId);
    if (idx !== -1) {
      speakFromIndex(idx);
    }
  }, [flatParagraphs, speakFromIndex]);

  const handleSelectLevel = useCallback((nextLevel) => {
    speechSessionRef.current += 1;
    stopSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setSpeechParagraphIdx(-1);
    setSelectedReadingLevel(nextLevel);
    if (compareLevel === nextLevel) {
      setCompareLevel(null);
    }
  }, [compareLevel]);
  const handleChangeRate = useCallback((nextRate) => {
    setPlaybackRate(nextRate);
    if (!useR2Audio && isPlaying && speechParagraphIdx >= 0) {
      speakFromIndex(speechParagraphIdx, nextRate);
    }
  }, [useR2Audio, isPlaying, speechParagraphIdx, speakFromIndex]);

  const handleSaveVocab = useCallback((item) => {
    if (!item || !onSaveVocabItem) return;
    onSaveVocabItem({
      word: item.word,
      meaning: isEn ? item.defEn : `${item.defVi} (${item.defEn})`,
      ipa: item.ipa || '',
      example: item.example || '',
      topic: activeMovie ? `Movie Review: ${activeMovie.title}` : 'Movie Review Studio',
      level: activeMovie?.cefrLevel || 'C1'
    });
    setToastMsg(isEn ? `Saved "${item.word}" to Vocab Vault` : `Đã lưu "${item.word}" vào Sổ Tay Từ Vựng`);
    setTimeout(() => setToastMsg(''), 2500);
  }, [onSaveVocabItem, isEn, activeMovie]);

  const handleJumpToEvidence = useCallback((paragraphId) => {
    setActiveTab('read');
    setHighlightedEvidenceId(paragraphId);
    setTimeout(() => setHighlightedEvidenceId(null), 6000);
  }, []);

  // Library filtering
  const categories = useMemo(() => {
    const map = new Map();
    MOVIE_CATALOG.forEach((m) => map.set(m.category, isEn ? m.category : m.categoryVi));
    return Array.from(map.entries());
  }, [isEn]);

  const categoryCounts = useMemo(() => {
    const counts = { all: MOVIE_CATALOG.length };
    MOVIE_CATALOG.forEach((m) => {
      counts[m.category] = (counts[m.category] || 0) + 1;
    });
    return counts;
  }, []);

  const awardCounts = useMemo(() => {
    const counts = { all: MOVIE_CATALOG.length };
    MOVIE_CATALOG.forEach((m) => {
      (m.awardBodies || []).forEach((body) => {
        counts[body] = (counts[body] || 0) + 1;
      });
    });
    return counts;
  }, []);

  const themeCounts = useMemo(() => {
    const counts = {};
    THEME_FILTER_OPTIONS.forEach((opt) => {
      counts[opt.id] = opt.slugs ? opt.slugs.length : MOVIE_CATALOG.length;
    });
    return counts;
  }, []);

  const libraryStats = useMemo(() => {
    let listened = 0;
    let quizzed = 0;
    MOVIE_CATALOG.forEach((m) => {
      const p = progressMap[m.slug];
      if (p?.lastTime > 0 || p?.listenedCompleted) listened += 1;
      if (typeof p?.mcqScore === 'number') quizzed += 1;
    });
    return { listened, quizzed, total: MOVIE_CATALOG.length };
  }, [progressMap]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (selectedAward !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedTheme !== 'all' ? 1 : 0) +
    (selectedStatus !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedAward('all');
    setSelectedCategory('all');
    setSelectedTheme('all');
    setSelectedStatus('all');
  };

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeThemeOpt = selectedTheme !== 'all'
      ? THEME_FILTER_OPTIONS.find((t) => t.id === selectedTheme)
      : null;

    return MOVIE_CATALOG.filter((m) => {
      if (selectedAward !== 'all' && !(m.awardBodies || []).includes(selectedAward)) return false;
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (activeThemeOpt?.slugs && !activeThemeOpt.slugs.includes(m.slug)) return false;
      if (selectedStatus !== 'all') {
        const p = progressMap[m.slug] || {};
        const hasQuiz = typeof p.mcqScore === 'number';
        const inProg = !hasQuiz && (p.lastTime > 0 || p.listenedCompleted);
        if (selectedStatus === 'completed' && !hasQuiz) return false;
        if (selectedStatus === 'in_progress' && !inProg) return false;
        if (selectedStatus === 'not_started' && (hasQuiz || inProg)) return false;
      }
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
        m.director.toLowerCase().includes(q) ||
        m.country.toLowerCase().includes(q) ||
        (!isEn && m.countryVi.toLowerCase().includes(q)) ||
        m.category.toLowerCase().includes(q) ||
        (!isEn && m.categoryVi.toLowerCase().includes(q)) ||
        m.primaryAwardBadge.toLowerCase().includes(q) ||
        m.taglineEn.toLowerCase().includes(q) ||
        (m.ieltsThemes || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedAward, selectedCategory, selectedTheme, selectedStatus, progressMap, isEn]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedAward, selectedCategory, selectedTheme, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredMovies.length / MOVIES_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedMovies = useMemo(() => {
    const start = (safeCurrentPage - 1) * MOVIES_PER_PAGE;
    return filteredMovies.slice(start, start + MOVIES_PER_PAGE);
  }, [filteredMovies, safeCurrentPage]);

  const handlePageChange = useCallback((nextPage) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    libraryMainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [totalPages]);

  const renderFilterSidebarContent = (onCloseMobile = null) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
            {isEn ? 'Filters' : 'Bộ Lọc'}
          </span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isEn ? 'Reset' : 'Đặt lại'}</span>
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={isEn ? 'Close filters' : 'Đóng bộ lọc'}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {isEn ? 'Search' : 'Tìm kiếm'}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Film, director, award, theme...' : 'Tên phim, đạo diễn, giải thưởng...'}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isEn ? 'Clear search' : 'Xóa tìm kiếm'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Major International Awards Filter */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>{isEn ? 'International Awards' : 'Giải Thưởng Quốc Tế'}</span>
          </div>
          {AWARD_FILTER_OPTIONS.map((aw) => {
            const active = selectedAward === aw.id;
            const count = awardCounts[aw.id] || 0;
            return (
              <button
                key={aw.id}
                type="button"
                onClick={() => { setSelectedAward(aw.id); setIsMobileFilterOpen(false); }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{isEn ? aw.labelEn : aw.labelVi}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Genres / Categories */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            {isEn ? 'Genres & Themes' : 'Thể loại phim'}
          </div>
          <button
            type="button"
            onClick={() => { setSelectedCategory('all'); setIsMobileFilterOpen(false); }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="truncate">{isEn ? 'All Films' : 'Tất cả phim'}</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
              selectedCategory === 'all'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}>
              {categoryCounts.all}
            </span>
          </button>
          {categories.map(([catKey, catLabel]) => {
            const active = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => { setSelectedCategory(catKey); setIsMobileFilterOpen(false); }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{catLabel}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {categoryCounts[catKey] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Movie Themes (IELTS & Life Topics) */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>{isEn ? 'Movie Themes' : 'Chủ đề phim'}</span>
          </div>
          {THEME_FILTER_OPTIONS.map((th) => {
            const active = selectedTheme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => { setSelectedTheme(th.id); setIsMobileFilterOpen(false); }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{isEn ? th.labelEn : th.labelVi}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {themeCounts[th.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Progress Status */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Study Status' : 'Trạng thái học'}</span>
          </div>
          {[
            { id: 'all', label: isEn ? 'All Statuses' : 'Mọi trạng thái' },
            { id: 'in_progress', label: isEn ? 'In Progress' : 'Đang nghe / đọc' },
            { id: 'completed', label: isEn ? 'Quiz Completed' : 'Đã làm kiểm tra' },
            { id: 'not_started', label: isEn ? 'Not Started' : 'Chưa bắt đầu' }
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => { setSelectedStatus(st.id); setIsMobileFilterOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                selectedStatus === st.id
                  ? 'bg-slate-900 dark:bg-rose-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar Bottom Stats */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
          {isEn ? 'Your Cinema Progress' : 'Tiến độ tủ phim'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-center">
            <div className="text-base font-black text-rose-600 dark:text-rose-400">
              {libraryStats.listened}/{libraryStats.total}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Started' : 'Đã xem/nghe'}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-center">
            <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
              {libraryStats.quizzed}/{libraryStats.total}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Quizzed' : 'Đã test'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-white dark:bg-slate-950 flex flex-col overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full h-full bg-white dark:bg-slate-950 flex flex-col overflow-hidden">
        {/* Toast feedback */}
        {toastMsg && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-xl flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2">
            <BookmarkCheck className="w-4 h-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Optional HTML5 Audio Engine when R2 MP3 is attached */}
        {activeMovie?.audioUrl && (
          <audio
            ref={audioRef}
            key={activeMovie.slug}
            src={activeMovie.audioUrl}
            preload="metadata"
            onLoadStart={() => setIsAudioLoading(true)}
            onCanPlay={() => {
              setIsAudioLoading(false);
              setAudioError(false);
            }}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                setDuration(e.currentTarget.duration);
              }
              setIsAudioLoading(false);
            }}
            onEnded={() => {
              setIsPlaying(false);
              if (selectedSlug) {
                updateMovieProgress(selectedSlug, { listenedCompleted: true });
              }
            }}
            onError={() => {
              setIsAudioLoading(false);
              setAudioError(true);
            }}
          />
        )}

        {/* TOP HEADER */}
        <header className="shrink-0 px-3 sm:px-6 py-2.5 sm:py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedSlug ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(null);
                  setActiveTab('read');
                  syncBrowserUrl(studioView, vocabSubTab, null);
                }}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                title={isEn ? 'Back to Cinema Library' : 'Quay lại Thư viện phim'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
                <Film className="w-5 h-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {activeMovie
                    ? `${activeMovie.title} (${activeMovie.year})`
                    : (isEn ? 'Movie Review Studio' : 'Thư Viện Review Phim Đạt Giải Quốc Tế')}
                </h2>
                {!activeMovie && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                    /movie-review
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeMovie
                  ? `${activeMovie.director} · ${isEn ? activeMovie.primaryAwardBadge : activeMovie.primaryAwardBadgeVi}`
                  : (isEn
                      ? 'Oscar, Cannes, Venice & Berlinale Masterpieces · Synced Neural Audio · CEFR A1–C2'
                      : 'Tuyệt tác đoạt giải Oscar, Cannes, Venice & Berlin · Giọng đọc Neural · Trình độ A1–C2')}
              </p>
            </div>
          </div>

          {/* Center Tabs when in Library / Vocab Lab */}
          {!activeMovie && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStudioView('library');
                  syncBrowserUrl('library');
                }}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studioView === 'library'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>{isEn ? `Movie Library (${MOVIE_CATALOG.length})` : `Thư Viện Phim (${MOVIE_CATALOG.length})`}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioView('vocabLab');
                  syncBrowserUrl('vocabLab', vocabSubTab);
                }}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studioView === 'vocabLab'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isEn ? 'Daily Vocab & Quiz' : 'Từ Vựng & Quiz'}</span>
              </button>
            </div>
          )}

          {/* Center Tabs when inside a movie */}
          {activeMovie && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('read')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'read'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span className="sm:hidden">{isEn ? 'Read' : 'Đọc'}</span>
                <span className="hidden sm:inline">{isEn ? 'Read & Listen' : 'Đọc & Nghe'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span className="sm:hidden">{isEn ? 'Quiz' : 'Test'}</span>
                <span className="hidden sm:inline">{isEn ? 'Quiz & Essay' : 'Trắc nghiệm & Tự luận'}</span>
              </button>
            </div>
          )}

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Đóng'}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* BODY: VOCAB LAB, LIBRARY VIEW, OR ACTIVE MOVIE VIEW */}
        {!selectedSlug && studioView === 'vocabLab' ? (
          <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6">
            <MovieDailyVocabLab
              isEn={isEn}
              activeSubTab={vocabSubTab}
              onSubTabChange={(nextTab) => {
                setVocabSubTab(nextTab);
                syncBrowserUrl('vocabLab', nextTab);
              }}
              onSaveVocab={handleSaveVocab}
              onOpenMovie={(slug) => {
                setSelectedSlug(slug);
                setStudioView('library');
                syncBrowserUrl('library', 'daily', slug);
              }}
              onBackToLibrary={() => {
                setStudioView('library');
                syncBrowserUrl('library');
              }}
            />
          </div>
        ) : !selectedSlug ? (
          <div className="flex-1 flex min-h-0 overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:flex flex-col w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {renderFilterSidebarContent()}
            </aside>

            {/* Mobile Filter Drawer */}
            {isMobileFilterOpen && (
              <div className="fixed inset-0 z-[110] lg:hidden flex">
                <div
                  className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
                  onClick={() => setIsMobileFilterOpen(false)}
                />
                <aside className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 shadow-2xl border-r border-slate-200 dark:border-slate-800 flex flex-col z-10 animate-in slide-in-from-left duration-200">
                  {renderFilterSidebarContent(() => setIsMobileFilterOpen(false))}
                </aside>
              </div>
            )}

            {/* Right Main Content */}
            <main ref={libraryMainRef} className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="w-full space-y-6">
                {/* Mobile Filter Trigger Bar */}
                <div className="flex lg:hidden items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 shadow-xs cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-rose-600" />
                    <span>{isEn ? 'Filters' : 'Bộ lọc'}</span>
                    {activeFilterCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={isEn ? 'Search award-winning films...' : 'Tìm phim đạt giải...'}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>
                </div>

                {/* Cinema Hero Banner */}
                <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-950 via-rose-950 to-amber-950 text-white p-4 sm:p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
                  <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                      <Trophy className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                      <span>{isEn ? 'Award-Winning World Cinema · CEFR A1–C2' : 'Tuyển Chọn Điện Ảnh Đạt Giải Quốc Tế · Trình Độ A1–C2'}</span>
                    </div>
                    <h1 className="text-lg sm:text-3xl font-black tracking-tight leading-snug">
                      {isEn
                        ? 'Explore Oscar, Cannes, Venice & Berlinale Masterpieces From A1 to C2'
                        : 'Khám Phá Tuyệt Tác Đạt Giải Oscar, Cannes, Venice & Berlin Từ A1 Đến C2'}
                    </h1>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {isEn
                        ? 'Dive into leveled film reviews (A1–C2) with expressive Neural audio narration and word-by-word sync, decode visual storytelling, and sharpen your English writing with AI feedback.'
                        : 'Đọc và nghe phân tích điện ảnh phân cấp từ A1 đến C2 với giọng đọc Neural truyền cảm khớp từng từ, giải mã ngôn ngữ hình ảnh và luyện viết tiếng Anh cùng Gemini AI.'}
                    </p>
                  </div>
                </div>

                {/* Result Summary Row */}
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {filteredMovies.length === 0
                      ? (isEn ? '0 films found' : 'Không có bộ phim nào')
                      : isEn
                      ? `Showing ${(safeCurrentPage - 1) * MOVIES_PER_PAGE + 1}–${Math.min(safeCurrentPage * MOVIES_PER_PAGE, filteredMovies.length)} of ${filteredMovies.length} award-winning films`
                      : `Hiển thị ${(safeCurrentPage - 1) * MOVIES_PER_PAGE + 1}–${Math.min(safeCurrentPage * MOVIES_PER_PAGE, filteredMovies.length)} / ${filteredMovies.length} bộ phim đạt giải quốc tế`}
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isEn ? 'Clear filters' : 'Xóa bộ lọc'}</span>
                    </button>
                  )}
                </div>

                {/* Movie Shelf Grid */}
                {filteredMovies.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
                    <Film className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {isEn ? 'No films match your current filters.' : 'Không tìm thấy bộ phim phù hợp với bộ lọc hiện tại.'}
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Reset Filters' : 'Đặt lại bộ lọc'}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {paginatedMovies.map((movie) => {
                        const prog = progressMap[movie.slug] || {};
                        const listenPct =
                          prog.duration > 0
                            ? Math.min(100, Math.round(((prog.lastTime || 0) / prog.duration) * 100))
                            : 0;
                        const hasQuizScore = typeof prog.mcqScore === 'number';

                        return (
                          <div
                            key={movie.slug}
                            onClick={() => setSelectedSlug(movie.slug)}
                            className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                          >
                            {/* Editorial Cinema Poster Top */}
                            <div className={`p-5 bg-gradient-to-br ${movie.coverGradient} text-white relative min-h-[172px] flex flex-col justify-between`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-white/20 backdrop-blur-sm">
                                  A1–C2 · {movie.cefrLevel} Audio
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-black/30 px-2 py-0.5 rounded-full text-amber-300">
                                    <Star className="w-3 h-3 fill-amber-300" />
                                    <span>{movie.imdbRating}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-black/25 px-2 py-0.5 rounded-full">
                                    <Clock className="w-3 h-3" />
                                    <span>~{movie.estimatedMinutes}m</span>
                                  </span>
                                </div>
                              </div>

                              <div className="mt-3 space-y-1.5">
                                {/* International Award Trophy Ribbon */}
                                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/35 text-amber-200 text-[10px] font-extrabold max-w-full">
                                  <Trophy className="w-3 h-3 text-amber-300 shrink-0" />
                                  <span className="truncate">
                                    {isEn ? movie.primaryAwardBadge : movie.primaryAwardBadgeVi}
                                  </span>
                                </div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1.5 flex-wrap">
                                  <span>{movie.director} · {movie.year}</span>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-0.5">
                                    <Globe className="w-3 h-3" />
                                    <span>{isEn ? movie.country : movie.countryVi}</span>
                                  </span>
                                </div>
                                <h3 className="text-xl font-black tracking-tight leading-tight group-hover:underline decoration-white/60">
                                  {movie.title}
                                </h3>
                              </div>
                            </div>

                            {/* Card Body */}
                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2.5">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                  {isEn ? movie.category : movie.categoryVi}
                                </div>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                  {isEn ? movie.taglineEn : movie.taglineVi}
                                </p>
                                {Array.isArray(movie.ieltsThemes) && (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {movie.ieltsThemes.slice(0, 3).map((th) => (
                                      <span
                                        key={th}
                                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                      >
                                        {th}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                  <span className="flex items-center gap-1 font-semibold truncate">
                                    <Volume2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                    <span className="truncate">{movie.runtimeMinutes} {isEn ? 'min film' : 'phút'}</span>
                                  </span>
                                  <span className="shrink-0 font-bold">
                                    {movie.mcqCount} MCQ · {movie.essayCount} {isEn ? 'Essays' : 'Tự luận'}
                                  </span>
                                </div>

                                {(listenPct > 0 || hasQuizScore) && (
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    {listenPct > 0 && (
                                      <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold">
                                        {isEn ? `Listened ${listenPct}%` : `Đã nghe ${listenPct}%`}
                                      </span>
                                    )}
                                    {hasQuizScore && (
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                                        <Award className="w-3 h-3" />
                                        <span>
                                          {prog.mcqScore}/{movie.mcqCount}
                                        </span>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                      <div className="pt-2 pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {isEn
                            ? `Page ${safeCurrentPage} of ${totalPages} (${MOVIES_PER_PAGE} per page)`
                            : `Trang ${safeCurrentPage} / ${totalPages} (${MOVIES_PER_PAGE} phim/trang)`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safeCurrentPage <= 1}
                            onClick={() => handlePageChange(safeCurrentPage - 1)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Prev' : 'Trước'}</span>
                          </button>

                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-8 h-8 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                                pageNum === safeCurrentPage
                                  ? 'bg-rose-600 text-white shadow-sm'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {pageNum}
                            </button>
                          ))}

                          <button
                            type="button"
                            disabled={safeCurrentPage >= totalPages}
                            onClick={() => handlePageChange(safeCurrentPage + 1)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <span>{isEn ? 'Next' : 'Sau'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </main>
          </div>
        ) : isLoadingMovie || !activeMovie ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
            <div className="w-8 h-8 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin" />
            <span className="text-sm font-semibold">
              {isEn ? 'Loading film analysis & narration...' : 'Đang tải bài phân tích phim & giọng đọc...'}
            </span>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {activeTab === 'read' ? (
              <>
                <MovieSyncedReader
                  movie={activeMovie}
                  timings={isBaseLevel ? activeMovie.timings : null}
                  activeLevel={activeLevel}
                  compareLevel={compareLevel}
                  onSelectLevel={handleSelectLevel}
                  onChangeCompareLevel={setCompareLevel}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  activeParagraphId={activeParagraphId}
                  highlightedEvidenceId={highlightedEvidenceId}
                  autoScroll={autoScroll}
                  focusMode={focusMode}
                  readerTheme={readerTheme}
                  fontSize={fontSize}
                  showViTranslation={showViTranslation}
                  isEn={isEn}
                  savedWordsSet={savedWordsSet}
                  onSeekToTime={(sec, play) => handleSeek(sec, play)}
                  onPlayParagraph={handlePlayParagraph}
                  onSaveVocab={handleSaveVocab}
                  onGoToQuiz={() => setActiveTab('quiz')}
                />

                <BookAudioPlayerDock
                  isPlaying={isPlaying}
                  isAudioLoading={isAudioLoading}
                  audioError={audioError}
                  currentTime={currentTime}
                  duration={duration}
                  playbackRate={playbackRate}
                  autoScroll={autoScroll}
                  focusMode={focusMode}
                  readerTheme={readerTheme}
                  fontSize={fontSize}
                  showViTranslation={showViTranslation}
                  isEn={isEn}
                  activeChapterTitle={activeChapterTitle}
                  voiceLabel={activeMovie.voiceLabel || (isEn ? 'Interactive English Narrator' : 'Giọng đọc tiếng Anh tương tác')}
                  onTogglePlay={handleTogglePlay}
                  onSeek={(sec) => handleSeek(sec, false)}
                  onSkipSeconds={handleSkipSeconds}
                  onPrevParagraph={handlePrevParagraph}
                  onNextParagraph={handleNextParagraph}
                  onChangeRate={handleChangeRate}
                  onToggleAutoScroll={() => setAutoScroll((v) => !v)}
                  onToggleFocusMode={() => setFocusMode((v) => !v)}
                  onChangeTheme={setReaderTheme}
                  onChangeFontSize={setFontSize}
                  onToggleViTranslation={() => setShowViTranslation((v) => !v)}
                />
              </>
            ) : (
              <MovieComprehensionQuiz
                movie={activeMovie}
                isEn={isEn}
                apiKey={apiKey}
                model={model}
                savedQuizState={progressMap[activeMovie.slug]}
                onSaveQuizState={(patch) => updateMovieProgress(activeMovie.slug, patch)}
                onJumpToEvidence={handleJumpToEvidence}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
