import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Flame, Trophy, Volume2, Sparkles, CheckCircle2,
  Bookmark, RotateCcw, Download, FileSpreadsheet, ChevronLeft,
  ChevronRight, ArrowRight, RefreshCw, Brain, Layers, Zap,
  Award, Calendar, Search, Filter, Eye, EyeOff, Send, Loader2,
  HelpCircle, Check, X, Compass, Lightbulb, Target, PlayCircle, Menu,
  Film
} from 'lucide-react';
import { safeGet, safeSet } from '../../utils/storageService';
import { speakText } from '../../utils/speechAudio';
import { calculateNextReview, SRS_GRADES, isItemDue } from '../../utils/srsService';
import { callGeminiApi, robustJsonParse, DEFAULT_MODEL } from '../../services/ai/coreGeminiClient';
import VocabPracticePanel from '../VocabPracticePanel';

const VOCAB_LAB_STORAGE_KEY = 'ielts_movie_vocab_lab_v1';

const TAB_PATH_MAP = {
  daily: '/movie-review/vocab',
  flashcard: '/movie-review/flashcard',
  practice: '/movie-review/practice',
  weekend: '/movie-review/quiz',
  export: '/movie-review/wordlist',
};

const LEVEL_OPTIONS = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(arr, seedStr) {
  const copy = [...arr];
  let seed = hashString(seedStr) || 1;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function maskWordInSentence(sentence, word) {
  if (!sentence || !word) return '_____';
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}[a-z]*\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '______');
  }
  return `${sentence} (Target word: ______)`;
}

function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function MovieDailyVocabLab({
  isEn = true,
  activeSubTab = 'daily',
  onSubTabChange,
  onSaveVocab,
  onOpenMovie,
  onBackToLibrary,
}) {
  const [bankData, setBankData] = useState([]);
  const [bankStats, setBankStats] = useState({ totalWords: 1037, sourceMoviesCount: 20 });
  const [isLoadingBank, setIsLoadingBank] = useState(true);

  const [labState, setLabState] = useState(() => {
    const fallback = {
      dailyTarget: 15,
      levelFilter: 'ALL',
      studyMode: isEn ? 'en' : 'bilingual',
      learnedIds: [],
      srsById: {},
      activityDates: [],
      streakCount: 0,
      lastStudyDate: null,
      quizHistory: [],
      sentencesById: {},
    };
    const saved = safeGet(VOCAB_LAB_STORAGE_KEY, fallback);
    return { ...fallback, ...(saved || {}) };
  });

  const [subTab, setSubTab] = useState(activeSubTab || 'daily');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync subTab if parent URL/props change
  useEffect(() => {
    if (activeSubTab && activeSubTab !== subTab) {
      setSubTab(activeSubTab);
    }
  }, [activeSubTab]);

  const handleTabSwitch = (nextTab) => {
    setSubTab(nextTab);
    setMobileMenuOpen(false);
    if (onSubTabChange) {
      onSubTabChange(nextTab);
    } else if (typeof window !== 'undefined') {
      const nextUrl = TAB_PATH_MAP[nextTab] || '/movie-review/vocab';
      if (window.location.pathname !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    }
  };

  // Daily Pack interactive states
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [sentenceDraft, setSentenceDraft] = useState('');
  const [isGradingSentence, setIsGradingSentence] = useState(false);
  const [sentenceFeedback, setSentenceFeedback] = useState(null);

  // Flashcard states
  const [flashIndex, setFlashIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Weekend Quiz states
  const [quizSeedOffset, setQuizSeedOffset] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Wordlist Explorer states
  const [searchQuery, setSearchQuery] = useState('');
  const [exportLevelFilter, setExportLevelFilter] = useState('ALL');
  const [exportToast, setExportToast] = useState('');

  // Lazy load the movie vocabulary bank
  useEffect(() => {
    let mounted = true;
    import('../../data/movies/movieVocabBank')
      .then((mod) => {
        if (!mounted) return;
        setBankData(mod.MOVIE_VOCAB_BANK || []);
        if (mod.MOVIE_VOCAB_STATS) {
          setBankStats(mod.MOVIE_VOCAB_STATS);
        }
        setIsLoadingBank(false);
      })
      .catch((err) => {
        console.error('Failed to load movieVocabBank:', err);
        if (mounted) setIsLoadingBank(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist lab state
  useEffect(() => {
    safeSet(VOCAB_LAB_STORAGE_KEY, labState);
  }, [labState]);

  const recordStudyActivity = (updater) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setLabState((prev) => {
      const nextDates = prev.activityDates.includes(today)
        ? prev.activityDates
        : [...prev.activityDates, today].slice(-60);

      let nextStreak = prev.streakCount || 0;
      if (prev.lastStudyDate !== today) {
        nextStreak = prev.lastStudyDate === yesterday ? nextStreak + 1 : 1;
      }

      const baseNext = {
        ...prev,
        activityDates: nextDates,
        streakCount: nextStreak,
        lastStudyDate: today,
      };
      return updater ? updater(baseNext) : baseNext;
    });
  };

  // Filtered pool by CEFR level
  const levelFilteredPool = useMemo(() => {
    if (labState.levelFilter === 'ALL') return bankData;
    return bankData.filter((w) => w.cefrLevel === labState.levelFilter);
  }, [bankData, labState.levelFilter]);

  // Daily Pack: deterministic for today, prioritizing unlearned words
  const dailyPack = useMemo(() => {
    if (!levelFilteredPool.length) return [];
    const today = getTodayKey();
    const learnedSet = new Set(labState.learnedIds || []);
    const unlearned = levelFilteredPool.filter((w) => !learnedSet.has(w.id));
    const learned = levelFilteredPool.filter((w) => learnedSet.has(w.id));

    const shuffledUnlearned = seededShuffle(unlearned, `${today}-unlearned-${labState.levelFilter}`);
    const shuffledLearned = seededShuffle(learned, `${today}-learned-${labState.levelFilter}`);
    const combined = [...shuffledUnlearned, ...shuffledLearned];
    return combined.slice(0, labState.dailyTarget || 15);
  }, [levelFilteredPool, labState.learnedIds, labState.dailyTarget, labState.levelFilter]);

  useEffect(() => {
    if (dailyPack.length > 0 && (!selectedWordId || !dailyPack.some((w) => w.id === selectedWordId))) {
      setSelectedWordId(dailyPack[0].id);
      setSentenceDraft('');
      setSentenceFeedback(null);
    }
  }, [dailyPack, selectedWordId]);

  const activeDailyWord = useMemo(
    () => dailyPack.find((w) => w.id === selectedWordId) || dailyPack[0] || null,
    [dailyPack, selectedWordId]
  );

  // Flashcard deck: prioritize SRS due items, then daily pack items
  const flashcardDeck = useMemo(() => {
    if (!dailyPack.length) return [];
    const dueFromAll = levelFilteredPool.filter((w) => {
      const srs = labState.srsById?.[w.id];
      return srs && isItemDue(srs);
    });
    const map = new Map();
    dueFromAll.forEach((w) => map.set(w.id, w));
    dailyPack.forEach((w) => map.set(w.id, w));
    return Array.from(map.values());
  }, [dailyPack, levelFilteredPool, labState.srsById]);

  const activeFlashcard = flashcardDeck[flashIndex] || flashcardDeck[0] || null;

  // 4-in-1 Practice items for VocabPracticePanel
  const practiceItems = useMemo(() => {
    return dailyPack.map((w) => ({
      id: w.id,
      word: w.word,
      meaning: labState.studyMode === 'bilingual' && w.defVi ? w.defVi : w.defEn,
      meaningEn: w.defEn,
      example: w.example,
      level: w.cefrLevel,
      srs: labState.srsById?.[w.id] || null,
    }));
  }, [dailyPack, labState.srsById, labState.studyMode]);

  // Weekend / Cumulative Quiz (15–20 questions)
  const weekendQuiz = useMemo(() => {
    const learnedSet = new Set(labState.learnedIds || []);
    const learnedPool = bankData.filter((w) => learnedSet.has(w.id));
    const sourcePool = learnedPool.length >= 15
      ? learnedPool
      : [...learnedPool, ...dailyPack.filter((w) => !learnedSet.has(w.id))];

    const uniquePool = Array.from(new Map(sourcePool.map((x) => [x.id, x])).values());
    const targetCount = Math.min(20, Math.max(10, uniquePool.length));
    const chosen = seededShuffle(uniquePool, `movie-quiz-${getTodayKey()}-${quizSeedOffset}`).slice(0, targetCount);

    return chosen.map((target, idx) => {
      const mode = idx % 2 === 0 ? 'cloze' : 'meaning';
      const distractors = seededShuffle(
        bankData.filter((x) => x.id !== target.id),
        `dist-${target.id}-${quizSeedOffset}`
      ).slice(0, 3);

      const options = seededShuffle([target, ...distractors], `opt-${target.id}-${quizSeedOffset}`).map((opt) => ({
        id: opt.id,
        label: mode === 'cloze'
          ? opt.word
          : (labState.studyMode === 'bilingual' && opt.defVi ? opt.defVi : opt.defEn),
      }));

      return {
        id: target.id,
        mode,
        target,
        prompt: mode === 'cloze'
          ? maskWordInSentence(target.example, target.word)
          : `${target.word} (${target.pos})`,
        options,
        correctOptionId: target.id,
      };
    });
  }, [bankData, dailyPack, labState.learnedIds, labState.studyMode, quizSeedOffset]);

  // Wordlist Explorer filtering
  const explorerItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bankData.filter((w) => {
      if (exportLevelFilter !== 'ALL' && w.cefrLevel !== exportLevelFilter) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q)
        || (w.defEn && w.defEn.toLowerCase().includes(q))
        || (w.defVi && w.defVi.toLowerCase().includes(q))
        || (w.sourceMovieTitle && w.sourceMovieTitle.toLowerCase().includes(q))
      );
    });
  }, [bankData, searchQuery, exportLevelFilter]);

  const learnedSet = useMemo(() => new Set(labState.learnedIds || []), [labState.learnedIds]);
  const todayLearnedCount = dailyPack.filter((w) => learnedSet.has(w.id)).length;
  const dueSrsCount = useMemo(
    () => Object.values(labState.srsById || {}).filter((s) => isItemDue(s)).length,
    [labState.srsById]
  );

  const toggleWordLearned = (wordItem) => {
    const isAlready = learnedSet.has(wordItem.id);
    recordStudyActivity((prev) => {
      const nextLearned = isAlready
        ? prev.learnedIds.filter((id) => id !== wordItem.id)
        : [...prev.learnedIds, wordItem.id];
      const nextSrs = { ...(prev.srsById || {}) };
      if (!isAlready && !nextSrs[wordItem.id]) {
        nextSrs[wordItem.id] = calculateNextReview(null, SRS_GRADES.GOOD);
      }
      return {
        ...prev,
        learnedIds: nextLearned,
        srsById: nextSrs,
      };
    });
  };

  const handleSaveToNotebook = (wordItem) => {
    if (!onSaveVocab) return;
    onSaveVocab({
      word: wordItem.word,
      defEn: wordItem.defEn,
      defVi: wordItem.defVi,
      ipa: wordItem.ipa,
      example: wordItem.example,
      cefrLevel: wordItem.cefrLevel,
      sourceMovieTitle: wordItem.sourceMovieTitle,
    });
    setExportToast(isEn ? `Saved "${wordItem.word}" to Vocab Notebook!` : `Đã lưu "${wordItem.word}" vào Sổ từ vựng!`);
    setTimeout(() => setExportToast(''), 2500);
  };

  const handleFlashcardRate = (grade) => {
    if (!activeFlashcard) return;
    recordStudyActivity((prev) => {
      const prevSrs = prev.srsById?.[activeFlashcard.id] || null;
      const nextSrs = calculateNextReview(prevSrs, grade);
      const shouldLearn = grade >= SRS_GRADES.GOOD && !prev.learnedIds.includes(activeFlashcard.id);
      return {
        ...prev,
        learnedIds: shouldLearn ? [...prev.learnedIds, activeFlashcard.id] : prev.learnedIds,
        srsById: {
          ...(prev.srsById || {}),
          [activeFlashcard.id]: nextSrs,
        },
      };
    });
    setIsFlipped(false);
    setFlashIndex((i) => (i + 1 >= flashcardDeck.length ? 0 : i + 1));
  };

  const handlePracticeSrsUpdate = (wordId, nextSrs) => {
    recordStudyActivity((prev) => ({
      ...prev,
      learnedIds: prev.learnedIds.includes(wordId) ? prev.learnedIds : [...prev.learnedIds, wordId],
      srsById: {
        ...(prev.srsById || {}),
        [wordId]: nextSrs,
      },
    }));
  };

  const handleEvaluateSentence = async () => {
    if (!activeDailyWord || !sentenceDraft.trim()) return;
    setIsGradingSentence(true);
    setSentenceFeedback(null);

    const prompt = `You are an IELTS Band 8.5 Academic & Film Criticism Coach.
Evaluate the student's sentence using the target word "${activeDailyWord.word}" (${activeDailyWord.pos}, CEFR ${activeDailyWord.cefrLevel}).
Definition: ${activeDailyWord.defEn}
Student's sentence: "${sentenceDraft.trim()}"

Return STRICT JSON only:
{
  "score": 8.0,
  "isCorrectUsage": true,
  "feedback": "${isEn ? 'Concise feedback in English on grammar, collocation, and naturalness.' : 'Nhận xét ngắn gọn bằng tiếng Việt về ngữ pháp, collocation và độ tự nhiên.'}",
  "upgradedSentence": "An IELTS Band 8.5 upgraded version of the student's sentence."
}`;

    try {
      const raw = await callGeminiApi(prompt, DEFAULT_MODEL, null, {
        responseMimeType: 'application/json',
        temperature: 0.3,
        maxOutputTokens: 400,
      });
      const parsed = robustJsonParse(raw);
      if (parsed && parsed.upgradedSentence) {
        setSentenceFeedback(parsed);
        recordStudyActivity((prev) => ({
          ...prev,
          learnedIds: prev.learnedIds.includes(activeDailyWord.id)
            ? prev.learnedIds
            : [...prev.learnedIds, activeDailyWord.id],
          sentencesById: {
            ...(prev.sentencesById || {}),
            [activeDailyWord.id]: {
              draft: sentenceDraft.trim(),
              upgraded: parsed.upgradedSentence,
            },
          },
        }));
      } else {
        throw new Error('Invalid JSON response');
      }
    } catch {
      const usedWord = sentenceDraft.toLowerCase().includes(activeDailyWord.word.toLowerCase().slice(0, 4));
      setSentenceFeedback({
        score: usedWord ? 7.5 : 6.0,
        isCorrectUsage: usedWord,
        feedback: isEn
          ? (usedWord
              ? 'Good effort! Offline check verified your sentence includes the target word. Compare your phrasing with the cinematic example below.'
              : `Make sure to include "${activeDailyWord.word}" naturally in your sentence.`)
          : (usedWord
              ? 'Tốt! Kiểm tra offline xác nhận câu của bạn có dùng từ mục tiêu. Hãy đối chiếu thêm với câu mẫu bên dưới.'
              : `Hãy đảm bảo câu của bạn có sử dụng từ "${activeDailyWord.word}" một cách tự nhiên.`),
        upgradedSentence: activeDailyWord.example,
      });
    } finally {
      setIsGradingSentence(false);
    }
  };

  const handleSubmitWeekendQuiz = () => {
    setQuizSubmitted(true);
    const correctCount = weekendQuiz.filter((q) => quizAnswers[q.id] === q.correctOptionId).length;
    recordStudyActivity((prev) => ({
      ...prev,
      quizHistory: [
        ...(prev.quizHistory || []),
        {
          date: getTodayKey(),
          score: correctCount,
          total: weekendQuiz.length,
        },
      ].slice(-20),
    }));
  };

  const handleExportCsv = () => {
    const headers = ['Word', 'IPA', 'POS', 'CEFR', 'English Definition', 'Vietnamese Meaning', 'Example', 'Source Movie', 'Learned'];
    const rows = explorerItems.map((w) => [
      w.word,
      w.ipa,
      w.pos,
      w.cefrLevel,
      w.defEn,
      w.defVi,
      w.example,
      w.sourceMovieTitle,
      learnedSet.has(w.id) ? 'Yes' : 'No',
    ].map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','));

    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    triggerFileDownload(`movie-vocab-${exportLevelFilter.toLowerCase()}-${getTodayKey()}.csv`, csv, 'text/csv;charset=utf-8;');
    setExportToast(isEn ? `Exported ${explorerItems.length} words to CSV!` : `Đã xuất ${explorerItems.length} từ ra file CSV!`);
    setTimeout(() => setExportToast(''), 3000);
  };

  const handleExportMarkdown = () => {
    const lines = [
      `# Movie Review Vocabulary Pack (${exportLevelFilter})`,
      `Generated on ${getTodayKey()} · ${explorerItems.length} words from Award-Winning Cinema`,
      '',
      ...explorerItems.map((w, i) => (
        `### ${i + 1}. ${w.word} \`${w.ipa}\` (${w.pos} · ${w.cefrLevel})\n`
        + `- **Meaning (EN):** ${w.defEn}\n`
        + (w.defVi ? `- **Meaning (VI):** ${w.defVi}\n` : '')
        + `- **Example:** *${w.example}*\n`
        + `- **Source Movie:** ${w.sourceMovieTitle}\n`
      )),
    ];
    triggerFileDownload(`movie-vocab-study-sheet-${getTodayKey()}.md`, lines.join('\n'), 'text/markdown;charset=utf-8;');
    setExportToast(isEn ? 'Downloaded Markdown Study Sheet!' : 'Đã tải bảng học từ Markdown!');
    setTimeout(() => setExportToast(''), 3000);
  };

  if (isLoadingBank) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500 mb-3" />
        <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
          {isEn ? 'Loading Movie Vocabulary Bank...' : 'Đang tải Ngân hàng Từ vựng Phim...'}
        </p>
      </div>
    );
  }

  const navItems = [
    { id: 'daily', icon: Calendar, label: isEn ? 'Daily Pack' : 'Gói Hôm Nay', badge: `${todayLearnedCount}/${dailyPack.length}` },
    { id: 'flashcard', icon: Layers, label: isEn ? 'Flashcards (SM-2)' : 'Flashcard SM-2', badge: dueSrsCount > 0 ? `${dueSrsCount} due` : `${flashcardDeck.length}` },
    { id: 'practice', icon: Zap, label: isEn ? '4-in-1 Drills' : 'Luyện Tập 4-in-1', badge: 'Quiz' },
    { id: 'weekend', icon: Trophy, label: isEn ? 'Weekend Quiz' : 'Kiểm Tra Tổng Hợp', badge: `${weekendQuiz.length}Q` },
    { id: 'export', icon: FileSpreadsheet, label: isEn ? 'Wordlist & Export' : 'Kho Từ & Xuất CSV', badge: `${bankData.length}` },
  ];

  // Last 7 days activity dots
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      label: d.toLocaleDateString(isEn ? 'en-US' : 'vi-VN', { weekday: 'narrow' }),
      active: (labState.activityDates || []).includes(key),
    };
  });

  const renderSidebarNavContent = () => (
    <>
      <div className="p-4 border-b border-slate-100 dark:border-slate-800">
        <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-3">
          {isEn ? 'Study Modes' : 'Chế Độ Học Tập'}
        </div>
        <div className="space-y-1.5">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSwitch(tab.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-rose-600 text-white shadow-sm shadow-rose-500/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Settings */}
      <div className="p-4 space-y-4">
        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
            {isEn ? 'Language Mode' : 'Ngôn Ngữ Hiển Thị'}
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLabState((p) => ({ ...p, studyMode: 'en' }))}
              className={`py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                labState.studyMode === 'en'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Full English
            </button>
            <button
              type="button"
              onClick={() => setLabState((p) => ({ ...p, studyMode: 'bilingual' }))}
              className={`py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                labState.studyMode === 'bilingual'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              EN + VI
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
            {isEn ? 'CEFR Level Filter' : 'Lọc Trình Độ CEFR'}
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {LEVEL_OPTIONS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLabState((p) => ({ ...p, levelFilter: lvl }))}
                className={`py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer border ${
                  labState.levelFilter === lvl
                    ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-600 dark:text-rose-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
            {isEn ? 'Daily Goal' : 'Mục Tiêu Mỗi Ngày'}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[10, 15, 20].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setLabState((p) => ({ ...p, dailyTarget: cnt }))}
                className={`py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer border ${
                  labState.dailyTarget === cnt
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-700 dark:text-amber-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {cnt} {isEn ? 'words' : 'từ'}
              </button>
            ))}
          </div>
        </div>

        {/* 7-day consistency */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2">
            <span>{isEn ? 'Last 7 Days' : '7 Ngày Gần Nhất'}</span>
            <span className="text-amber-600 dark:text-amber-400 font-black">
              {labState.streakCount || 0}d 🔥
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {last7Days.map((d) => (
              <div key={d.key} className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${
                    d.active
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {d.active ? '✓' : '·'}
                </div>
                <span className="text-[9px] font-bold text-slate-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {onBackToLibrary && (
          <button
            type="button"
            onClick={onBackToLibrary}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Film className="w-3.5 h-3.5" />
            {isEn ? 'Back to Movie Library' : 'Về Thư Viện Phim'}
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Toast */}
      {exportToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-xl flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          {exportToast}
        </div>
      )}

      {/* Top Cinema Vocab Hero Banner */}
      <div className="mb-6 rounded-2xl bg-gradient-to-br from-rose-600 via-orange-600 to-amber-500 p-5 sm:p-6 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-black uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              {isEn ? 'Movie Review Daily Vocabulary Studio' : 'Phòng Luyện Từ Vựng Review Phim Hàng Ngày'}
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              {isEn
                ? `Master ${bankStats.totalWords}+ Cinema & IELTS Words from ${bankStats.sourceMoviesCount} Award-Winning Films`
                : `Làm chủ ${bankStats.totalWords}+ Từ Vựng Điện Ảnh & IELTS từ ${bankStats.sourceMoviesCount} Bộ Phim Đạt Giải`}
            </h2>
            <p className="text-xs sm:text-sm text-rose-50/90 mt-1 max-w-2xl">
              {isEn
                ? 'Learn curated A1–C2 vocabulary extracted directly from Oscar, Cannes, Venice & Berlinale masterpieces with SM-2 flashcards, 4-in-1 drills, AI sentence coaching, and CSV export.'
                : 'Học từ vựng A1–C2 trích xuất trực tiếp từ các kiệt tác Oscar, Cannes, Venice & Berlin với Flashcard SM-2, luyện tập 4-trong-1, AI sửa câu và xuất CSV.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-center">
              <div className="text-lg sm:text-xl font-black">{labState.streakCount || 0}d</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                {isEn ? 'Streak' : 'Chuỗi Ngày'}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-center">
              <div className="text-lg sm:text-xl font-black">{labState.learnedIds?.length || 0}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                {isEn ? 'Mastered' : 'Đã Thuộc'}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-center">
              <div className="text-lg sm:text-xl font-black">{todayLearnedCount}/{dailyPack.length}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                {isEn ? 'Today' : 'Hôm Nay'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Nav Toggle */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-black cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          {navItems.find((t) => t.id === subTab)?.label}
        </button>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabSwitch(t.id)}
                aria-label={t.label}
                className={`p-2 rounded-lg cursor-pointer transition-colors ${
                  subTab === t.id
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-2xl z-10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {isEn ? 'Vocab Lab Menu' : 'Menu Phòng Từ Vựng'}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarNavContent()}
          </div>
        </div>
      )}

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm sticky top-4 overflow-hidden">
          {renderSidebarNavContent()}
        </aside>

        {/* Workspace */}
        <section className="lg:col-span-9 min-w-0">
          {/* TAB 1: DAILY PACK */}
          {subTab === 'daily' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {/* Word List */}
              <div className="xl:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {isEn ? "Today's Cinema Pack" : 'Gói Từ Vựng Hôm Nay'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {isEn
                        ? `${dailyPack.length} curated words · Level: ${labState.levelFilter}`
                        : `${dailyPack.length} từ chọn lọc · Trình độ: ${labState.levelFilter}`}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {todayLearnedCount}/{dailyPack.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                  {dailyPack.map((item) => {
                    const isSelected = activeDailyWord?.id === item.id;
                    const isDone = learnedSet.has(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSelectedWordId(item.id);
                          setSentenceDraft(labState.sentencesById?.[item.id]?.draft || '');
                          setSentenceFeedback(null);
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-400 dark:border-rose-600 shadow-sm'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-black text-slate-900 dark:text-white">
                              {item.word}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                              {item.cefrLevel}
                            </span>
                            <span className="text-[10px] text-slate-400 italic">{item.pos}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {labState.studyMode === 'bilingual' && item.defVi ? item.defVi : item.defEn}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWordLearned(item);
                          }}
                          aria-label={isDone ? 'Mark unlearned' : 'Mark learned'}
                          className={`p-1.5 rounded-lg shrink-0 transition-colors cursor-pointer ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-emerald-600'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Word Deep Dive + AI Coach */}
              <div className="xl:col-span-7 space-y-4">
                {activeDailyWord ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                            {activeDailyWord.word}
                          </h3>
                          <button
                            type="button"
                            onClick={() => speakText(activeDailyWord.word, { lang: 'en-US', rate: 0.95 })}
                            className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer"
                            title={isEn ? 'Listen' : 'Nghe phát âm'}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                          {activeDailyWord.ipa && <span className="font-mono text-rose-600 dark:text-rose-400">{activeDailyWord.ipa}</span>}
                          <span>·</span>
                          <span className="font-bold">{activeDailyWord.pos}</span>
                          <span>·</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black text-[10px]">
                            CEFR {activeDailyWord.cefrLevel}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {onSaveVocab && (
                          <button
                            type="button"
                            onClick={() => handleSaveToNotebook(activeDailyWord)}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Bookmark className="w-3.5 h-3.5 text-rose-500" />
                            {isEn ? 'Save' : 'Lưu Sổ'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleWordLearned(activeDailyWord)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                            learnedSet.has(activeDailyWord.id)
                              ? 'bg-emerald-500 text-white shadow-sm'
                              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {learnedSet.has(activeDailyWord.id)
                            ? (isEn ? 'Learned' : 'Đã Thuộc')
                            : (isEn ? 'Mark Learned' : 'Đánh Dấu Thuộc')}
                        </button>
                      </div>
                    </div>

                    {/* Definitions */}
                    <div className="mt-5 space-y-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                          {isEn ? 'English Definition' : 'Định Nghĩa Tiếng Anh'}
                        </div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                          {activeDailyWord.defEn}
                        </p>
                      </div>

                      {labState.studyMode === 'bilingual' && activeDailyWord.defVi && (
                        <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                          <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                            {isEn ? 'Vietnamese Meaning' : 'Nghĩa Tiếng Việt'}
                          </div>
                          <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                            {activeDailyWord.defVi}
                          </p>
                        </div>
                      )}

                      {activeDailyWord.example && (
                        <div className="p-3.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-100 dark:border-rose-900/40">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              {isEn ? 'Cinematic Context Example' : 'Ví Dụ Ngữ Cảnh Điện Ảnh'}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakText(activeDailyWord.example, { lang: 'en-US', rate: 0.95 })}
                              className="text-rose-600 dark:text-rose-400 hover:underline text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3 h-3" />
                              {isEn ? 'Play' : 'Nghe'}
                            </button>
                          </div>
                          <p className="text-sm italic text-slate-800 dark:text-slate-200 leading-relaxed">
                            “{activeDailyWord.example}”
                          </p>
                        </div>
                      )}

                      {/* Source Movie Link */}
                      {activeDailyWord.sourceMovieTitle && (
                        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                            <Film className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>
                              {isEn ? 'Featured in:' : 'Trích từ phim:'}{' '}
                              <strong className="text-slate-900 dark:text-white">{activeDailyWord.sourceMovieTitle}</strong>
                            </span>
                          </div>
                          {onOpenMovie && activeDailyWord.sourceMovieSlug && (
                            <button
                              type="button"
                              onClick={() => onOpenMovie(activeDailyWord.sourceMovieSlug)}
                              className="text-xs font-black text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              {isEn ? 'Read Review' : 'Đọc Review'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* AI Sentence Coach */}
                    <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Brain className="w-4 h-4 text-rose-500" />
                          {isEn ? 'AI Sentence Coach (Write & Upgrade)' : 'AI Luyện Viết Câu Với Từ Mới'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {isEn ? 'Band 8.5 Feedback' : 'Chấm điểm Band 8.5'}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={sentenceDraft}
                          onChange={(e) => setSentenceDraft(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleEvaluateSentence()}
                          placeholder={
                            isEn
                              ? `Write a sentence using "${activeDailyWord.word}"...`
                              : `Đặt một câu có sử dụng từ "${activeDailyWord.word}"...`
                          }
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                        <button
                          type="button"
                          onClick={handleEvaluateSentence}
                          disabled={isGradingSentence || !sentenceDraft.trim()}
                          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                        >
                          {isGradingSentence ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          {isEn ? 'Check' : 'Chấm'}
                        </button>
                      </div>

                      {sentenceFeedback && (
                        <div className="mt-3 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                              {isEn ? 'Coach Evaluation' : 'Nhận Xét Của AI'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                              Band {sentenceFeedback.score}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300">{sentenceFeedback.feedback}</p>
                          <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-emerald-100 dark:border-emerald-900/40">
                            <div className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 mb-0.5">
                              {isEn ? 'Upgraded Version' : 'Câu Nâng Cấp'}
                            </div>
                            <p className="text-xs font-medium text-slate-900 dark:text-white">
                              {sentenceFeedback.upgradedSentence}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
                    {isEn ? 'No words match this filter.' : 'Không có từ nào khớp bộ lọc.'}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SM-2 FLASHCARDS */}
          {subTab === 'flashcard' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isEn ? 'Spaced Repetition Flashcards (SM-2)' : 'Flashcard Lặp Lại Ngắt Quãng (SM-2)'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? `Card ${flashIndex + 1} of ${flashcardDeck.length} · Click the card to reveal meaning & movie context`
                      : `Thẻ ${flashIndex + 1} / ${flashcardDeck.length} · Bấm vào thẻ để lật xem nghĩa và ngữ cảnh phim`}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setFlashIndex((i) => (i - 1 + flashcardDeck.length) % Math.max(1, flashcardDeck.length));
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setFlashIndex((i) => (i + 1) % Math.max(1, flashcardDeck.length));
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {activeFlashcard && (
                <div className="max-w-xl mx-auto">
                  <div
                    onClick={() => setIsFlipped((f) => !f)}
                    className="min-h-[280px] rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/70 dark:to-slate-900 p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-rose-400 transition-all shadow-sm"
                  >
                    {!isFlipped ? (
                      <>
                        <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-[10px] font-black uppercase mb-3">
                          CEFR {activeFlashcard.cefrLevel} · {activeFlashcard.pos}
                        </span>
                        <h4 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                          {activeFlashcard.word}
                        </h4>
                        {activeFlashcard.ipa && (
                          <p className="text-sm font-mono text-rose-600 dark:text-rose-400 mt-2">
                            {activeFlashcard.ipa}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(activeFlashcard.word, { lang: 'en-US', rate: 0.95 });
                          }}
                          className="mt-4 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-rose-500" />
                          {isEn ? 'Pronounce' : 'Phát âm'}
                        </button>
                        <p className="text-[11px] text-slate-400 mt-6">
                          {isEn ? 'Tap card to flip' : 'Chạm vào thẻ để lật'}
                        </p>
                      </>
                    ) : (
                      <div className="space-y-3 w-full">
                        <div className="text-lg font-black text-rose-600 dark:text-rose-400">
                          {activeFlashcard.word}
                        </div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                          {activeFlashcard.defEn}
                        </p>
                        {labState.studyMode === 'bilingual' && activeFlashcard.defVi && (
                          <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                            {activeFlashcard.defVi}
                          </p>
                        )}
                        {activeFlashcard.example && (
                          <p className="text-xs italic text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                            “{activeFlashcard.example}”
                          </p>
                        )}
                        <div className="text-[11px] text-slate-400">
                          {activeFlashcard.sourceMovieTitle}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SM-2 Rating Buttons */}
                  <div className="grid grid-cols-4 gap-2.5 mt-5">
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate(SRS_GRADES.AGAIN)}
                      className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-black hover:bg-rose-100 cursor-pointer"
                    >
                      {isEn ? 'Again' : 'Học lại'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate(SRS_GRADES.HARD)}
                      className="py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300 text-xs font-black hover:bg-amber-100 cursor-pointer"
                    >
                      {isEn ? 'Hard' : 'Khó'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate(SRS_GRADES.GOOD)}
                      className="py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-black hover:bg-emerald-100 cursor-pointer"
                    >
                      {isEn ? 'Good' : 'Nhớ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate(SRS_GRADES.EASY)}
                      className="py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-900 text-sky-700 dark:text-sky-300 text-xs font-black hover:bg-sky-100 cursor-pointer"
                    >
                      {isEn ? 'Easy' : 'Rất dễ'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: 4-IN-1 PRACTICE DRILLS */}
          {subTab === 'practice' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
              <VocabPracticePanel
                vocabList={practiceItems}
                isEn={isEn}
                onUpdateVocab={handlePracticeSrsUpdate}
              />
            </div>
          )}

          {/* TAB 4: WEEKEND CUMULATIVE QUIZ */}
          {subTab === 'weekend' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    {isEn ? `Cumulative Cinema Quiz (${weekendQuiz.length} Questions)` : `Bài Kiểm Tra Tổng Hợp (${weekendQuiz.length} Câu)`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isEn
                      ? 'Test context cloze & vocabulary precision across the films you have studied.'
                      : 'Kiểm tra điền từ vào ngữ cảnh phim và nghĩa chính xác của các từ đã học.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                    setQuizSeedOffset((s) => s + 1);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer self-start"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isEn ? 'New Quiz Set' : 'Đổi Bộ Đề Mới'}
                </button>
              </div>

              {quizSubmitted && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                      {isEn ? 'Quiz Result' : 'Kết Quả Bài Thi'}
                    </div>
                    <div className="text-2xl font-black">
                      {weekendQuiz.filter((q) => quizAnswers[q.id] === q.correctOptionId).length} / {weekendQuiz.length}
                    </div>
                  </div>
                  <Award className="w-10 h-10 text-emerald-100" />
                </div>
              )}

              <div className="space-y-4">
                {weekendQuiz.map((q, idx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                          {isEn ? `Question ${idx + 1}` : `Câu ${idx + 1}`} · {q.mode === 'cloze' ? (isEn ? 'Context Cloze' : 'Điền Ngữ Cảnh') : (isEn ? 'Definition Match' : 'Chọn Nghĩa Đúng')}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">{q.target.sourceMovieTitle}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mb-3">{q.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt.id;
                          const isCorrect = opt.id === q.correctOptionId;
                          let style = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400';
                          if (quizSubmitted) {
                            if (isCorrect) {
                              style = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                            } else if (isSelected && !isCorrect) {
                              style = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                            }
                          } else if (isSelected) {
                            style = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-700 dark:text-rose-300';
                          }
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt.id }))}
                              className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${style}`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && weekendQuiz.length > 0 && (
                <button
                  type="button"
                  onClick={handleSubmitWeekendQuiz}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-md cursor-pointer transition-colors"
                >
                  {isEn ? 'Submit Quiz & Check Answers' : 'Nộp Bài & Xem Đáp Án'}
                </button>
              )}
            </div>
          )}

          {/* TAB 5: WORDLIST EXPLORER & EXPORT */}
          {subTab === 'export' && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isEn ? 'Movie Wordlist Explorer & Export' : 'Kho Từ Vựng Phim & Xuất Dữ Liệu'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? `Showing ${explorerItems.length} of ${bankData.length} words across 20 award-winning films`
                      : `Hiển thị ${explorerItems.length} / ${bankData.length} từ từ 20 bộ phim đạt giải`}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isEn ? 'Export CSV' : 'Xuất CSV'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    {isEn ? 'Study Sheet (.md)' : 'Bảng Học (.md)'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isEn ? 'Search word, meaning, or movie title...' : 'Tìm từ vựng, nghĩa hoặc tên phim...'}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <select
                  value={exportLevelFilter}
                  onChange={(e) => setExportLevelFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  {LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl === 'ALL' ? (isEn ? 'All CEFR Levels' : 'Tất Cả Trình Độ') : `CEFR ${lvl}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2.5 px-3 font-black uppercase tracking-wider">{isEn ? 'Word' : 'Từ'}</th>
                      <th className="py-2.5 px-3 font-black uppercase tracking-wider">{isEn ? 'Level' : 'Cấp'}</th>
                      <th className="py-2.5 px-3 font-black uppercase tracking-wider">{isEn ? 'Meaning' : 'Nghĩa'}</th>
                      <th className="py-2.5 px-3 font-black uppercase tracking-wider">{isEn ? 'Film' : 'Phim'}</th>
                      <th className="py-2.5 px-3 font-black uppercase tracking-wider text-right">{isEn ? 'Action' : 'Thao tác'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {explorerItems.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3">
                          <div className="font-black text-slate-900 dark:text-white">{w.word}</div>
                          <div className="text-[10px] font-mono text-slate-400">{w.ipa}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-black text-[10px]">
                            {w.cefrLevel}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-md">
                          <div>{w.defEn}</div>
                          {labState.studyMode === 'bilingual' && w.defVi && (
                            <div className="text-[11px] text-amber-700 dark:text-amber-300 font-medium mt-0.5">{w.defVi}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {onOpenMovie && w.sourceMovieSlug ? (
                            <button
                              type="button"
                              onClick={() => onOpenMovie(w.sourceMovieSlug)}
                              className="text-rose-600 dark:text-rose-400 font-bold hover:underline cursor-pointer text-left"
                            >
                              {w.sourceMovieTitle}
                            </button>
                          ) : (
                            <span className="text-slate-500">{w.sourceMovieTitle}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => speakText(w.word, { lang: 'en-US', rate: 0.95 })}
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
                            title={isEn ? 'Speak' : 'Nghe'}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
