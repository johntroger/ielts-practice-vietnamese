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
  BookmarkCheck
} from 'lucide-react';
import { BOOK_CATALOG, loadBookWithTimings } from '../data/books/bookCatalog';
import BookAudioPlayerDock from './bookReview/BookAudioPlayerDock';
import BookSyncedReader from './bookReview/BookSyncedReader';
import BookComprehensionQuiz from './bookReview/BookComprehensionQuiz';
import { safeGet, safeSet } from '../utils/storageService';
import { speakText, stopSpeech } from '../utils/speechAudio';
import { useTranslation } from '../i18n';

const PROGRESS_STORAGE_KEY = 'ielts_book_review_progress_v1';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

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

  // Handle initial deep-link params (e.g. /book-review?book=atomic-habits)
  useEffect(() => {
    if (!isOpen) return;
    if (initialParams && typeof initialParams === 'object' && initialParams.book) {
      const match = BOOK_CATALOG.find((b) => b.slug === initialParams.book);
      if (match) {
        setSelectedSlug(match.slug);
      }
    }
  }, [isOpen, initialParams]);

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

    if (!selectedSlug) {
      setActiveBook(null);
      return;
    }

    let cancelled = false;
    setIsLoadingBook(true);
    loadBookWithTimings(selectedSlug)
      .then((loaded) => {
        if (cancelled) return;
        setActiveBook(loaded);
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

  const activeParagraphId = audioError
    ? fallbackActiveParagraphId
    : activeSegment?.type === 'paragraph'
    ? activeSegment.paragraphId
    : null;

  const activeChapterTitle = useMemo(() => {
    if (!activeBook) return '';
    const chId = activeSegment?.chapterId;
    if (!chId) return activeBook.title;
    const ch = activeBook.chapters.find((c) => c.id === chId);
    return ch ? ch.title : activeBook.title;
  }, [activeBook, activeSegment]);

  // Saved vocab words lookup set
  const savedWordsSet = useMemo(() => {
    const s = new Set();
    (vocabList || []).forEach((v) => {
      if (v?.word) s.add(String(v.word).toLowerCase());
    });
    return s;
  }, [vocabList]);

  // Audio transport controls
  const handleTogglePlay = useCallback(() => {
    if (!activeBook) return;
    if (audioError) {
      // Browser Web Speech fallback
      if (isPlaying) {
        stopSpeech();
        setIsPlaying(false);
        return;
      }
      const firstPara = activeBook.chapters[0]?.paragraphs[0];
      if (firstPara) {
        setIsPlaying(true);
        setFallbackActiveParagraphId(firstPara.id);
        speakText(firstPara.en, {
          rate: playbackRate,
          accent: activeBook.voice?.includes('en-GB') ? 'en-GB' : 'en-US',
          onEnd: () => setIsPlaying(false)
        });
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
    if (!paragraphSegments.length) return;
    const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
    const prevIdx = idx > 0 ? idx - 1 : 0;
    handleSeek(paragraphSegments[prevIdx].start, true);
  }, [paragraphSegments, activeParagraphId, handleSeek]);

  const handleNextParagraph = useCallback(() => {
    if (!paragraphSegments.length) return;
    const idx = paragraphSegments.findIndex((s) => s.paragraphId === activeParagraphId);
    const nextIdx = idx >= 0 && idx < paragraphSegments.length - 1 ? idx + 1 : 0;
    handleSeek(paragraphSegments[nextIdx].start, true);
  }, [paragraphSegments, activeParagraphId, handleSeek]);

  const handlePlayParagraphFallback = useCallback((paragraphId) => {
    if (!activeBook) return;
    let found = null;
    for (const ch of activeBook.chapters) {
      const p = ch.paragraphs.find((item) => item.id === paragraphId);
      if (p) {
        found = p;
        break;
      }
    }
    if (!found) return;
    stopSpeech();
    setIsPlaying(true);
    setFallbackActiveParagraphId(paragraphId);
    speakText(found.en, {
      rate: playbackRate,
      accent: activeBook.voice?.includes('en-GB') ? 'en-GB' : 'en-US',
      onEnd: () => setIsPlaying(false)
    });
  }, [activeBook, playbackRate]);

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

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BOOK_CATALOG.filter((b) => {
      if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.taglineEn.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-0 sm:p-3 md:p-5 animate-in fade-in duration-150">
      <div className="relative w-full h-full sm:max-w-6xl sm:h-[94vh] sm:rounded-3xl bg-white dark:bg-slate-950 shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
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
        <header className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedSlug ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(null);
                  setActiveTab('read');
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
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    /book-review
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {activeBook
                  ? `${activeBook.author} · ${activeBook.voiceLabel}`
                  : (isEn
                      ? '10–15 min Academic English syntheses · Expressive AI Audio Sync · MCQ & AI Reflection'
                      : 'Tổng hợp sách kinh điển tiếng Anh học thuật · Giọng đọc AI cảm xúc khớp chữ · Trắc nghiệm & Tự luận AI')}
              </p>
            </div>
          </div>

          {/* Center Tabs when inside a book */}
          {activeBook && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('read')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'read'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Read & Listen' : 'Đọc & Nghe'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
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

        {/* BODY: LIBRARY VIEW OR ACTIVE BOOK VIEW */}
        {!selectedSlug ? (
          <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Hero Banner */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-2xl space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Immersion Reading · IELTS C1–C2' : 'Đọc & Nghe Sách Chuyên Sâu · IELTS C1–C2'}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {isEn
                      ? 'Master Iconic Books in 12 Minutes — With Live AI Narration'
                      : 'Nắm Trọn Tinh Hoa Sách Kinh Điển Trong 12 Phút Với Giọng Đọc AI Cảm Xúc'}
                  </h1>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {isEn
                      ? 'Listen to expressive neural narration while every spoken word lights up in real time, then lock in your understanding with IELTS-style multiple-choice and AI-graded critical reflection questions.'
                      : 'Nghe giọng đọc Neural giàu ngữ điệu với chữ chạy khớp từng từ theo thời gian thực, sau đó củng cố kiến thức qua câu hỏi trắc nghiệm chuẩn IELTS và tự luận chấm bởi Gemini AI.'}
                  </p>
                </div>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isEn ? 'Search books, authors, or topics...' : 'Tìm theo tên sách, tác giả hoặc chủ đề...'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isEn ? 'All Books' : 'Tất cả'} ({BOOK_CATALOG.length})
                  </button>
                  {categories.map(([catKey, catLabel]) => (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setSelectedCategory(catKey)}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        selectedCategory === catKey
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {catLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Book Shelf Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredBooks.map((book) => {
                  const prog = progressMap[book.slug] || {};
                  const listenPct =
                    prog.duration > 0
                      ? Math.min(100, Math.round(((prog.lastTime || 0) / prog.duration) * 100))
                      : 0;
                  const hasQuizScore = typeof prog.mcqScore === 'number';

                  return (
                    <div
                      key={book.slug}
                      onClick={() => setSelectedSlug(book.slug)}
                      className="group rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                    >
                      {/* Editorial Book Cover Top */}
                      <div className={`p-5 bg-gradient-to-br ${book.coverGradient} text-white relative min-h-[156px] flex flex-col justify-between`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-white/20 backdrop-blur-sm">
                            {book.cefrLevel}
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
            </div>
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
                  book={activeBook}
                  timings={activeBook.timings}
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
                  onPlayParagraph={handlePlayParagraphFallback}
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
                  voiceLabel={activeBook.voiceLabel}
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
