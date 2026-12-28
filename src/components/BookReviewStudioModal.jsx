import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  BookOpen,
  Headphones,
  CheckSquare,
  ArrowLeft,
  Clock,
  Sparkles,
  Search,
  Award,
  Volume2,
  BookmarkCheck,
  SlidersHorizontal,
  RotateCcw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { BOOK_CATALOG, loadBookWithTimings, loadBookVariants } from '../data/books/bookCatalog';
import BookAudioPlayerDock from './bookReview/BookAudioPlayerDock';
import BookSyncedReader from './bookReview/BookSyncedReader';
import BookComprehensionQuiz from './bookReview/BookComprehensionQuiz';
import BookDailyVocabLab from './bookReview/BookDailyVocabLab';
import { safeGet, safeSet } from '../utils/storageService';
import { speakText, stopSpeech } from '../utils/speechAudio';
import { useTranslation } from '../i18n';

const PROGRESS_STORAGE_KEY = 'ielts_book_review_progress_v1';
const BOOKS_PER_PAGE = 9;

const VOCAB_TAB_URLS = {
  daily: '/book-review/vocab',
  flashcard: '/book-review/flashcard',
  practice: '/book-review/practice',
  weekend: '/book-review/quiz',
  export: '/book-review/wordlist'
};

function normalizeVocabTab(rawTab) {
  const t = String(rawTab || '').trim().toLowerCase();
  if (t === 'flashcard' || t === 'flashcards' || t === 'cards') return 'flashcard';
  if (t === 'practice' || t === 'drill' || t === 'drills') return 'practice';
  if (t === 'quiz' || t === 'weekend' || t === 'test') return 'weekend';
  if (t === 'wordlist' || t === 'export' || t === 'bank' || t === 'list') return 'export';
  if (t === 'vocab' || t === 'daily') return 'daily';
  return null;
}

export default function BookReviewStudioModal({
  isOpen,
  onClose,
  initialParams = null,
  apiKey = '',
  model = 'gemini-3.6-flash',
  vocabList = [],
  onSaveVocabItem
}) {
  const { isEn } = useTranslation();

  // Library vs Active Book state
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [activeBook, setActiveBook] = useState(null);
  const [isLoadingBook, setIsLoadingBook] = useState(false);
  const [activeTab, setActiveTab] = useState('read'); // 'read' | 'quiz'
  const [studioView, setStudioView] = useState('library'); // 'library' | 'vocabLab'
  const [vocabSubTab, setVocabSubTab] = useState('daily'); // 'daily' | 'flashcard' | 'practice' | 'weekend' | 'export'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const libraryMainRef = useRef(null);

  // Multi-level CEFR comparison state (A1 - C2)
  const [activeLevel, setActiveLevel] = useState('C1');
  const [compareLevel, setCompareLevel] = useState(null);
  const [bookVariants, setBookVariants] = useState(null);
  const [isLoadingVariants, setIsLoadingVariants] = useState(false);
  const [speechCharIndex, setSpeechCharIndex] = useState(-1);

  // Persistent progress per book slug
  const [progressMap, setProgressMap] = useState(() => safeGet(PROGRESS_STORAGE_KEY, {}));

  // Audio playback & sync state
  const audioRef = useRef(null);
  const rafRef = useRef(null);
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
  const [fallbackActiveParagraphId, setFallbackActiveParagraphId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Persist progress helper
  const updateBookProgress = useCallback((slug, patch) => {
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

  // Sync browser URL cleanly without triggering full reloads
  const syncBrowserUrl = useCallback((targetPath) => {
    if (typeof window === 'undefined' || !targetPath) return;
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  }, []);

  // Handle initial deep-link params (e.g. /book-review?book=atomic-habits, /book-review/flashcard, /book-review/practice)
  useEffect(() => {
    if (!isOpen) return;
    if (initialParams && typeof initialParams === 'object') {
      const normalizedTab = normalizeVocabTab(initialParams.tab);
      if (normalizedTab) {
        setSelectedSlug(null);
        setStudioView('vocabLab');
        setVocabSubTab(normalizedTab);
        syncBrowserUrl(VOCAB_TAB_URLS[normalizedTab] || '/book-review/vocab');
      } else if (initialParams.book) {
        const match = BOOK_CATALOG.find((b) => b.slug === initialParams.book);
        if (match) {
          setSelectedSlug(match.slug);
          setStudioView('library');
        }
      }
    }
  }, [isOpen, initialParams, syncBrowserUrl]);

  // Reset audio & load full book + synced timings when selectedSlug changes
  useEffect(() => {
    stopSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setAudioError(false);
    setCurrentTime(0);
    setDuration(0);
    setHighlightedEvidenceId(null);
    setFallbackActiveParagraphId(null);
    setSpeechCharIndex(-1);
    setCompareLevel(null);
    setBookVariants(null);

    if (!selectedSlug) {
      setActiveBook(null);
      return;
    }

    let cancelled = false;
    setIsLoadingBook(true);
    setIsLoadingVariants(true);
    loadBookWithTimings(selectedSlug)
      .then((loaded) => {
        if (cancelled) return;
        setActiveBook(loaded);
        setActiveLevel(loaded?.cefrLevel || 'C1');
        if (loaded?.timings?.duration) {
          setDuration(loaded.timings.duration);
        }
        // Restore last audio position if user was partway through
        const savedPos = progressMap[selectedSlug]?.lastTime || 0;
        if (savedPos > 3 && savedPos < (loaded?.timings?.duration || 9999) - 10) {
          setCurrentTime(savedPos);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBook(false);
      });

    loadBookVariants(selectedSlug)
      .then((variants) => {
        if (!cancelled) setBookVariants(variants);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingVariants(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  // Clean up audio when modal closes
  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [isOpen]);

  // High-frequency smooth sync loop while playing R2 audio
  useEffect(() => {
    if (!isPlaying || audioError) {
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
          updateBookProgress(selectedSlug, {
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
  }, [isPlaying, audioError, selectedSlug, duration, updateBookProgress]);

  // Sync playbackRate to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Flat list of paragraph segments for Prev/Next navigation & active paragraph detection
  const paragraphSegments = useMemo(() => {
    if (!activeBook?.timings?.segments) return [];
    return activeBook.timings.segments.filter((s) => s.type === 'paragraph');
  }, [activeBook]);

  const activeSegment = useMemo(() => {
    if (!activeBook?.timings?.segments) return null;
    const segs = activeBook.timings.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (currentTime >= s.start - 0.1 && currentTime <= s.end + 0.5) {
        return s;
      }
    }
    // Between paragraphs: highlight the most recent started segment
    let lastStarted = null;
    for (const s of segs) {
      if (currentTime >= s.start) lastStarted = s;
    }
    return lastStarted;
  }, [activeBook, currentTime]);

  const displayedBook = useMemo(() => {
    if (!activeBook) return null;
    if (!activeLevel || activeLevel === activeBook.cefrLevel) return activeBook;
    const variant = bookVariants?.[activeLevel];
    if (!variant) return activeBook;
    return {
      ...activeBook,
      taglineEn: variant.taglineEn || activeBook.taglineEn,
      taglineVi: variant.taglineVi || activeBook.taglineVi,
      chapters: variant.chapters || activeBook.chapters
    };
  }, [activeBook, activeLevel, bookVariants]);

  const isUsingAdaptedSpeech = Boolean(
    activeBook && (audioError || activeLevel !== activeBook.cefrLevel)
  );

  const flatParagraphs = useMemo(() => {
    if (!displayedBook?.chapters) return [];
    const list = [];
    for (const ch of displayedBook.chapters) {
      for (const p of ch.paragraphs || []) {
        list.push({ ...p, chapterId: ch.id, chapterTitle: ch.title });
      }
    }
    return list;
  }, [displayedBook]);

  const activeParagraphId = isUsingAdaptedSpeech
    ? fallbackActiveParagraphId
    : activeSegment?.type === 'paragraph'
    ? activeSegment.paragraphId
    : null;

  const activeChapterTitle = useMemo(() => {
    if (!displayedBook) return '';
    if (isUsingAdaptedSpeech && fallbackActiveParagraphId) {
      const found = flatParagraphs.find((p) => p.id === fallbackActiveParagraphId);
      if (found) return found.chapterTitle;
    }
    const chId = activeSegment?.chapterId;
    if (!chId) return displayedBook.title;
    const ch = displayedBook.chapters.find((c) => c.id === chId);
    return ch ? ch.title : displayedBook.title;
  }, [displayedBook, activeSegment, isUsingAdaptedSpeech, fallbackActiveParagraphId, flatParagraphs]);

  // Saved vocab words lookup set
  const savedWordsSet = useMemo(() => {
    const s = new Set();
    (vocabList || []).forEach((v) => {
      if (v?.word) s.add(String(v.word).toLowerCase());
    });
    return s;
  }, [vocabList]);

  const speechSequenceRef = useRef(0);

  const playSpeechFromParagraph = useCallback((startParagraphId) => {
    if (!flatParagraphs.length) return;
    const startIdx = Math.max(0, flatParagraphs.findIndex((p) => p.id === startParagraphId));
    const seqId = ++speechSequenceRef.current;

    const playAt = (idx) => {
      if (seqId !== speechSequenceRef.current) return;
      if (idx >= flatParagraphs.length) {
        setIsPlaying(false);
        setSpeechCharIndex(-1);
        return;
      }
      const p = flatParagraphs[idx];
      setIsPlaying(true);
      setFallbackActiveParagraphId(p.id);
      setSpeechCharIndex(0);
      speakText(p.en, {
        rate: playbackRate,
        lang: activeBook?.voice?.includes('en-GB') ? 'en-GB' : 'en-US',
        onWordBoundary: ({ charIndex }) => {
          if (seqId === speechSequenceRef.current) {
            setSpeechCharIndex(charIndex);
          }
        },
        onEnd: () => {
          if (seqId === speechSequenceRef.current) {
            playAt(idx + 1);
          }
        }
      });
    };

    stopSpeech();
    playAt(startIdx);
  }, [flatParagraphs, playbackRate, activeBook]);

  const handleChangeLevel = useCallback((nextLevel) => {
    if (!activeBook || nextLevel === activeLevel) return;
    speechSequenceRef.current++;
    stopSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setSpeechCharIndex(-1);
    setFallbackActiveParagraphId(null);
    setActiveLevel(nextLevel);
    if (compareLevel === nextLevel) {
      setCompareLevel(null);
    }
  }, [activeBook, activeLevel, compareLevel]);

  const compareChapters = useMemo(() => {
    if (!activeBook || !compareLevel) return null;
    if (compareLevel === activeBook.cefrLevel) return activeBook.chapters;
    return bookVariants?.[compareLevel]?.chapters || null;
  }, [activeBook, compareLevel, bookVariants]);

  // Audio transport controls
  const handleTogglePlay = useCallback(() => {
    if (!activeBook) return;
    if (isUsingAdaptedSpeech) {
      if (isPlaying) {
        speechSequenceRef.current++;
        stopSpeech();
        setIsPlaying(false);
        setSpeechCharIndex(-1);
        return;
      }
      const targetId = fallbackActiveParagraphId || flatParagraphs[0]?.id;
      if (targetId) {
        playSpeechFromParagraph(targetId);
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
        .catch(() => {
          setAudioError(true);
        });
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [activeBook, audioError, isPlaying, playbackRate, currentTime]);

  const handleSeek = useCallback((targetSec, autoPlay = false) => {
    const safeSec = Math.max(0, Math.min(targetSec, duration || 9999));
    setCurrentTime(safeSec);
    const el = audioRef.current;
    if (el && !audioError) {
      el.currentTime = safeSec;
      if (autoPlay && el.paused) {
        el.playbackRate = playbackRate;
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setAudioError(true));
      }
    }
  }, [duration, audioError, playbackRate]);

  const handleSkipSeconds = useCallback((delta) => {
    const el = audioRef.current;
    const base = el && !audioError ? el.currentTime : currentTime;
    handleSeek(base + delta, false);
  }, [audioError, currentTime, handleSeek]);

  const handlePrevParagraph = useCallback(() => {
    if (isUsingAdaptedSpeech) {
      if (!flatParagraphs.length) return;
      const idx = flatParagraphs.findIndex((p) => p.id === fallbackActiveParagraphId);
      const prevIdx = idx > 0 ? idx - 1 : 0;
      playSpeechFromParagraph(flatParagraphs[prevIdx].id);
      return;
    }
    if (!paragraphSegments.length) return;
    const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
    const prevIdx = idx > 0 ? idx - 1 : 0;
    handleSeek(paragraphSegments[prevIdx].start, true);
  }, [isUsingAdaptedSpeech, flatParagraphs, fallbackActiveParagraphId, playSpeechFromParagraph, paragraphSegments, activeParagraphId, handleSeek]);

  const handleNextParagraph = useCallback(() => {
    if (isUsingAdaptedSpeech) {
      if (!flatParagraphs.length) return;
      const idx = flatParagraphs.findIndex((p) => p.id === fallbackActiveParagraphId);
      const nextIdx = idx >= 0 && idx < flatParagraphs.length - 1 ? idx + 1 : 0;
      playSpeechFromParagraph(flatParagraphs[nextIdx].id);
      return;
    }
    if (!paragraphSegments.length) return;
    const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
    const nextIdx = idx >= 0 && idx < paragraphSegments.length - 1 ? idx + 1 : 0;
    handleSeek(paragraphSegments[nextIdx].start, true);
  }, [isUsingAdaptedSpeech, flatParagraphs, fallbackActiveParagraphId, playSpeechFromParagraph, paragraphSegments, activeParagraphId, handleSeek]);

  const handlePlayParagraphFallback = useCallback((paragraphId) => {
    playSpeechFromParagraph(paragraphId);
  }, [playSpeechFromParagraph]);

  const handleSaveVocab = useCallback((item) => {
    if (!item || !onSaveVocabItem) return;
    onSaveVocabItem({
      word: item.word,
      meaning: isEn ? item.defEn : `${item.defVi} (${item.defEn})`,
      ipa: item.ipa || '',
      example: item.example || '',
      topic: activeBook ? `Book Review: ${activeBook.title}` : 'Book Review Studio',
      level: activeBook?.cefrLevel || 'C1'
    });
    setToastMsg(isEn ? `Saved "${item.word}" to Vocab Vault` : `Đã lưu "${item.word}" vào Sổ Tay Từ Vựng`);
    setTimeout(() => setToastMsg(''), 2500);
  }, [onSaveVocabItem, isEn, activeBook]);

  const handleJumpToEvidence = useCallback((paragraphId) => {
    setActiveTab('read');
    setHighlightedEvidenceId(paragraphId);
    setTimeout(() => setHighlightedEvidenceId(null), 6000);
  }, []);

  // Library filtering
  const categories = useMemo(() => {
    const map = new Map();
    BOOK_CATALOG.forEach((b) => map.set(b.category, isEn ? b.category : b.categoryVi));
    return Array.from(map.entries());
  }, [isEn]);

  const categoryCounts = useMemo(() => {
    const counts = { all: BOOK_CATALOG.length };
    BOOK_CATALOG.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return counts;
  }, []);

  const libraryStats = useMemo(() => {
    let listened = 0;
    let quizzed = 0;
    BOOK_CATALOG.forEach((b) => {
      const p = progressMap[b.slug];
      if (p?.lastTime > 10 || p?.listenedCompleted) listened += 1;
      if (typeof p?.mcqScore === 'number') quizzed += 1;
    });
    return { listened, quizzed, total: BOOK_CATALOG.length };
  }, [progressMap]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedStatus !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedStatus('all');
  };

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BOOK_CATALOG.filter((b) => {
      if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
      if (selectedStatus !== 'all') {
        const p = progressMap[b.slug] || {};
        const hasQuiz = typeof p.mcqScore === 'number';
        const inProg = !hasQuiz && (p.lastTime > 5 || p.listenedCompleted);
        if (selectedStatus === 'completed' && !hasQuiz) return false;
        if (selectedStatus === 'in_progress' && !inProg) return false;
        if (selectedStatus === 'not_started' && (hasQuiz || inProg)) return false;
      }
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (!isEn && b.categoryVi.toLowerCase().includes(q)) ||
        b.taglineEn.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, selectedStatus, progressMap, isEn]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / BOOKS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedBooks = useMemo(() => {
    const start = (safeCurrentPage - 1) * BOOKS_PER_PAGE;
    return filteredBooks.slice(start, start + BOOKS_PER_PAGE);
  }, [filteredBooks, safeCurrentPage]);

  const handlePageChange = useCallback((nextPage) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    libraryMainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [totalPages]);

  const renderFilterSidebarContent = (onCloseMobile = null) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
            {isEn ? 'Filters' : 'Bộ Lọc'}
          </span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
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
              placeholder={isEn ? 'Title, author, topic...' : 'Tên sách, tác giả...'}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-colors"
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

        {/* Categories */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            {isEn ? 'Categories' : 'Chủ đề sách'}
          </div>
          <button
            type="button"
            onClick={() => { setSelectedCategory('all'); setIsMobileFilterOpen(false); }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="truncate">{isEn ? 'All Books' : 'Tất cả sách'}</span>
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
                    ? 'bg-indigo-600 text-white shadow-sm'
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

        {/* Progress Status */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Reading Status' : 'Trạng thái học'}</span>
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
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white'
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
          {isEn ? 'Your Library Progress' : 'Tiến độ thư viện'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-center">
            <div className="text-base font-black text-indigo-600 dark:text-indigo-400">
              {libraryStats.listened}/{libraryStats.total}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Started' : 'Đã nghe'}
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

        {/* Hidden HTML5 Audio Engine for Cloudflare R2 Neural Audio */}
        {activeBook?.audioUrl && (
          <audio
            ref={audioRef}
            key={activeBook.slug}
            src={activeBook.audioUrl}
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
                updateBookProgress(selectedSlug, { listenedCompleted: true });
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
                  syncBrowserUrl('/book-review');
                }}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                title={isEn ? 'Back to Library' : 'Quay lại Thư viện sách'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {activeBook
                    ? activeBook.title
                    : (isEn ? 'Book Review Studio' : 'Thư Viện Tóm Tắt Sách Học Thuật')}
                </h2>
                {!activeBook && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    {studioView === 'vocabLab' ? (VOCAB_TAB_URLS[vocabSubTab] || '/book-review/vocab') : '/book-review'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeBook
                  ? `${activeBook.author} · ${activeBook.voiceLabel}`
                  : (isEn
                      ? '7–12 min graded English book syntheses (A1–C2) · Synced AI Audio · MCQ & AI Reflection'
                      : 'Tổng hợp sách hay chuẩn CEFR A1–C2 · Giọng đọc AI khớp chữ · Trắc nghiệm & Tự luận AI')}
              </p>
            </div>
          </div>

          {/* Center Tabs: Library vs Daily B2-C2 Vocab Lab OR Read vs Quiz inside a book */}
          {!activeBook ? (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => {
                  setStudioView('library');
                  syncBrowserUrl('/book-review');
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studioView === 'library'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="sm:hidden">{isEn ? 'Books' : 'Sách'}</span>
                <span className="hidden sm:inline">{isEn ? `Book Library (${BOOK_CATALOG.length})` : `Thư Viện Sách (${BOOK_CATALOG.length})`}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioView('vocabLab');
                  syncBrowserUrl(VOCAB_TAB_URLS[vocabSubTab] || '/book-review/vocab');
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studioView === 'vocabLab'
                    ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-violet-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="sm:hidden">B2–C2</span>
                <span className="hidden sm:inline">{isEn ? 'Daily Vocab B2–C2 & Quiz' : 'Luyện Từ B2–C2 & Quiz'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('read')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'read'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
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
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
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

        {/* BODY: DAILY VOCAB LAB, LIBRARY VIEW, OR ACTIVE BOOK VIEW */}
        {!selectedSlug && studioView === 'vocabLab' ? (
          <BookDailyVocabLab
            isEn={isEn}
            apiKey={apiKey}
            model={model}
            savedWordsSet={savedWordsSet}
            onSaveVocab={handleSaveVocab}
            initialSubTab={vocabSubTab}
            onSubTabChange={(nextTab) => {
              setVocabSubTab(nextTab);
              syncBrowserUrl(VOCAB_TAB_URLS[nextTab] || '/book-review/vocab');
            }}
            onOpenBook={(slug) => {
              setStudioView('library');
              setSelectedSlug(slug);
              syncBrowserUrl(`/book-review?book=${encodeURIComponent(slug)}`);
            }}
          />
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
                    <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{isEn ? 'Filters' : 'Bộ lọc'}</span>
                    {activeFilterCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-600 text-white">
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
                      placeholder={isEn ? 'Search books...' : 'Tìm sách...'}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                {/* Hero Banner */}
                <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white p-4 sm:p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
                  <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 text-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                      <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                      <span>{isEn ? 'Immersion Reading · All Levels A1–C2' : 'Đọc & Nghe Sách Chuyên Sâu · Mọi Trình Độ A1–C2'}</span>
                    </div>
                    <h1 className="text-lg sm:text-3xl font-black tracking-tight leading-snug">
                      {isEn
                        ? 'Master Iconic Books From A1 to C2 — With Live AI Narration'
                        : 'Nắm Trọn Tinh Hoa Sách Kinh Điển Từ A1 Đến C2 Với Giọng Đọc AI Cảm Xúc'}
                    </h1>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {isEn
                        ? 'Listen to expressive neural narration while every spoken word lights up in real time, then lock in your understanding with IELTS-style multiple-choice and AI-graded critical reflection questions.'
                        : 'Nghe giọng đọc Neural giàu ngữ điệu với chữ chạy khớp từng từ theo thời gian thực, sau đó củng cố kiến thức qua câu hỏi trắc nghiệm chuẩn IELTS và tự luận chấm bởi Gemini AI.'}
                    </p>
                  </div>
                </div>

                {/* Result Summary Row */}
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {filteredBooks.length === 0
                      ? (isEn ? '0 books found' : 'Không có sách nào')
                      : isEn
                      ? `Showing ${(safeCurrentPage - 1) * BOOKS_PER_PAGE + 1}–${Math.min(safeCurrentPage * BOOKS_PER_PAGE, filteredBooks.length)} of ${filteredBooks.length} books`
                      : `Hiển thị ${(safeCurrentPage - 1) * BOOKS_PER_PAGE + 1}–${Math.min(safeCurrentPage * BOOKS_PER_PAGE, filteredBooks.length)} / ${filteredBooks.length} cuốn sách`}
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isEn ? 'Clear filters' : 'Xóa bộ lọc'}</span>
                    </button>
                  )}
                </div>

                {/* Book Shelf Grid */}
                {filteredBooks.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
                    <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {isEn ? 'No books match your current filters.' : 'Không tìm thấy cuốn sách phù hợp với bộ lọc hiện tại.'}
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Reset Filters' : 'Đặt lại bộ lọc'}
                    </button>
                  </div>
                ) : (
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedBooks.map((book) => {
                  const prog = progressMap[book.slug] || {};
                  const listenPct =
                    prog.duration > 0
                      ? Math.min(100, Math.round(((prog.lastTime || 0) / prog.duration) * 100))
                      : 0;
                  const hasQuizScore = typeof prog.mcqScore === 'number';

                  return (
                    <div
                      key={book.slug}
                      onClick={() => {
                        setSelectedSlug(book.slug);
                        syncBrowserUrl(`/book-review?book=${encodeURIComponent(book.slug)}`);
                      }}
                      className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                    >
                      {/* Editorial Book Cover Top */}
                      <div className={`p-5 bg-gradient-to-br ${book.coverGradient} text-white relative min-h-[156px] flex flex-col justify-between`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-white/20 backdrop-blur-sm">
                            {isEn ? '6 Levels · A1–C2' : '6 Cấp Độ · A1–C2'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-black/25 px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />
                            <span>~{book.estimatedMinutes}m</span>
                          </span>
                        </div>

                        <div className="mt-4">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                            {book.author} · {book.year}
                          </div>
                          <h3 className="text-xl font-black tracking-tight leading-tight mt-0.5 group-hover:underline decoration-white/60">
                            {book.title}
                          </h3>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            {isEn ? book.category : book.categoryVi}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                            {isEn ? book.taglineEn : book.taglineVi}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1 font-semibold truncate">
                              <Volume2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span className="truncate">{book.voiceLabel}</span>
                            </span>
                            <span className="shrink-0 font-bold">
                              {book.mcqCount} MCQ · {book.essayCount} {isEn ? 'Essays' : 'Tự luận'}
                            </span>
                          </div>

                          {(listenPct > 0 || hasQuizScore) && (
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              {listenPct > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold">
                                  {isEn ? `Listened ${listenPct}%` : `Đã nghe ${listenPct}%`}
                                </span>
                              )}
                              {hasQuizScore && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                                  <Award className="w-3 h-3" />
                                  <span>
                                    {prog.mcqScore}/{book.mcqCount}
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
                        ? `Page ${safeCurrentPage} of ${totalPages} (${BOOKS_PER_PAGE} per page)`
                        : `Trang ${safeCurrentPage} / ${totalPages} (${BOOKS_PER_PAGE} sách/trang)`}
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
                              ? 'bg-indigo-600 text-white shadow-sm'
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
        ) : isLoadingBook || !activeBook ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            <span className="text-sm font-semibold">
              {isEn ? 'Loading book & synced audio timeline...' : 'Đang tải nội dung sách & dữ liệu đồng bộ giọng đọc...'}
            </span>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {activeTab === 'read' ? (
              <>
                <BookSyncedReader
                  book={displayedBook}
                  timings={activeLevel === activeBook.cefrLevel ? activeBook.timings : null}
                  activeLevel={activeLevel}
                  nativeLevel={activeBook.cefrLevel}
                  compareLevel={compareLevel}
                  compareChapters={compareChapters}
                  isLoadingVariants={isLoadingVariants}
                  onChangeLevel={handleChangeLevel}
                  onChangeCompareLevel={setCompareLevel}
                  currentTime={currentTime}
                  speechCharIndex={speechCharIndex}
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
                  onSeekToTime={(sec, play) => {
                    if (isUsingAdaptedSpeech) {
                      const seg = activeBook.timings?.segments?.find((s) => s.type === 'paragraph' && Math.abs(s.start - sec) < 0.5);
                      if (seg) playSpeechFromParagraph(seg.paragraphId);
                    } else {
                      handleSeek(sec, play);
                    }
                  }}
                  onPlayParagraph={handlePlayParagraphFallback}
                  onSaveVocab={handleSaveVocab}
                  onGoToQuiz={() => setActiveTab('quiz')}
                />

                <BookAudioPlayerDock
                  isPlaying={isPlaying}
                  isAudioLoading={isAudioLoading}
                  audioError={isUsingAdaptedSpeech}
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
                  voiceLabel={
                    activeLevel === activeBook.cefrLevel
                      ? activeBook.voiceLabel
                      : `${activeLevel} · ${isEn ? 'Live Synced Voice' : 'Giọng đọc đồng bộ'}`
                  }
                  onTogglePlay={handleTogglePlay}
                  onSeek={(sec) => handleSeek(sec, false)}
                  onSkipSeconds={handleSkipSeconds}
                  onPrevParagraph={handlePrevParagraph}
                  onNextParagraph={handleNextParagraph}
                  onChangeRate={setPlaybackRate}
                  onToggleAutoScroll={() => setAutoScroll((v) => !v)}
                  onToggleFocusMode={() => setFocusMode((v) => !v)}
                  onChangeTheme={setReaderTheme}
                  onChangeFontSize={setFontSize}
                  onToggleViTranslation={() => setShowViTranslation((v) => !v)}
                />
              </>
            ) : (
              <BookComprehensionQuiz
                book={activeBook}
                isEn={isEn}
                apiKey={apiKey}
                model={model}
                savedQuizState={progressMap[activeBook.slug]}
                onSaveQuizState={(patch) => updateBookProgress(activeBook.slug, patch)}
                onJumpToEvidence={handleJumpToEvidence}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
