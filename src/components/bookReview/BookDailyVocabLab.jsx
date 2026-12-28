import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Volume2,
  CheckCircle2,
  RotateCcw,
  Download,
  FileSpreadsheet,
  FileText,
  Trophy,
  Flame,
  Calendar,
  BookOpen,
  BookmarkPlus,
  Check,
  Search,
  Send,
  XCircle,
  Shuffle,
  Layers,
  Languages,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { safeGet, safeSet } from '../../utils/storageService';
import { speakText } from '../../utils/speechAudio';
import { callGeminiApi, robustJsonParse, DEFAULT_MODEL } from '../../services/ai/coreGeminiClient';

const VOCAB_LAB_STORAGE_KEY = 'ielts_book_vocab_lab_v1';

function getTodayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDaySeed(isoDate) {
  let hash = 0;
  for (let i = 0; i < isoDate.length; i++) {
    hash = (hash * 31 + isoDate.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function seededShuffle(arr, seed) {
  const copy = [...arr];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function maskWordInSentence(sentence, word) {
  if (!sentence || !word) return sentence || '';
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const root = word.length > 5 ? escaped.slice(0, -1) : escaped;
  const regex = new RegExp(`\\b${root}[a-z-]*\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '________');
  }
  return `${sentence} (Target: ________)`;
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
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function BookDailyVocabLab({
  isEn = false,
  apiKey = '',
  model = DEFAULT_MODEL,
  savedWordsSet,
  onSaveVocab,
  onOpenBook
}) {
  const [bank, setBank] = useState([]);
  const [stats, setStats] = useState({ total: 0, B2: 0, C1: 0, C2: 0 });
  const [isLoadingBank, setIsLoadingBank] = useState(true);

  const [subTab, setSubTab] = useState('daily'); // 'daily' | 'weekend' | 'export'
  const [levelFilter, setLevelFilter] = useState('ALL'); // 'ALL' | 'B2' | 'C1' | 'C2'
  const [deckOffset, setDeckOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState({});
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Persistent learner state
  const [labState, setLabState] = useState(() =>
    safeGet(VOCAB_LAB_STORAGE_KEY, {
      dailyTarget: 15,
      studyMode: null, // 'en' | 'bilingual' | null (auto)
      masteredIds: [],
      reviewIds: [],
      weeklyLog: {}, // { 'YYYY-MM-DD': [id1, id2, ...] }
      quizHistory: []
    })
  );

  // Study mode: 'en' (Full English immersion) vs 'bilingual' (EN–VI bilingual study)
  const studyMode = labState.studyMode || (isEn ? 'en' : 'bilingual');
  const isBilingual = studyMode === 'bilingual';

  // Daily AI sentence practice state
  const [practiceWordId, setPracticeWordId] = useState(null);
  const [sentenceDraft, setSentenceDraft] = useState('');
  const [sentenceFeedback, setSentenceFeedback] = useState(null);
  const [isCheckingSentence, setIsCheckingSentence] = useState(false);

  // Weekend Quiz state
  const [quizSource, setQuizSource] = useState('weekly'); // 'weekly' | 'challenge'
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Lazy-load the 378-word B2-C2 bank
  useEffect(() => {
    let cancelled = false;
    setIsLoadingBank(true);
    import('../../data/books/b2c1c2VocabBank.js')
      .then((mod) => {
        if (cancelled) return;
        setBank(mod.B2_C1_C2_VOCAB_BANK || []);
        setStats(mod.B2_C1_C2_VOCAB_STATS || { total: 0, B2: 0, C1: 0, C2: 0 });
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBank(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistLab = useCallback((updater) => {
    setLabState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      safeSet(VOCAB_LAB_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const masteredSet = useMemo(() => new Set(labState.masteredIds || []), [labState.masteredIds]);
  const reviewSet = useMemo(() => new Set(labState.reviewIds || []), [labState.reviewIds]);

  const filteredPool = useMemo(() => {
    if (levelFilter === 'ALL') return bank;
    return bank.filter((item) => item.cefrLevel === levelFilter);
  }, [bank, levelFilter]);

  const todayIso = getTodayIso();

  // Compute words learned in the last 7 days
  const weeklyWordIds = useMemo(() => {
    const log = labState.weeklyLog || {};
    const now = new Date();
    const set = new Set();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      (log[iso] || []).forEach((id) => set.add(id));
    }
    return Array.from(set);
  }, [labState.weeklyLog]);

  // Daily active streak (consecutive days with >= 1 word studied)
  const studyStreak = useMemo(() => {
    const log = labState.weeklyLog || {};
    const now = new Date();
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if ((log[iso] || []).length > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [labState.weeklyLog]);

  // Today's 10/15/20 words deck: prioritizes review words + unmastered words
  const dailyDeck = useMemo(() => {
    if (!filteredPool.length) return [];
    const target = labState.dailyTarget || 15;
    const seed = getDaySeed(`${todayIso}-${levelFilter}-${deckOffset}`);
    const priorityReview = filteredPool.filter((w) => reviewSet.has(w.id));
    const unmastered = seededShuffle(
      filteredPool.filter((w) => !masteredSet.has(w.id) && !reviewSet.has(w.id)),
      seed
    );
    const masteredFallback = seededShuffle(
      filteredPool.filter((w) => masteredSet.has(w.id)),
      seed + 7
    );
    return [...priorityReview, ...unmastered, ...masteredFallback].slice(0, target);
  }, [filteredPool, labState.dailyTarget, todayIso, levelFilter, deckOffset, reviewSet, masteredSet]);

  const todayStudiedCount = (labState.weeklyLog?.[todayIso] || []).length;

  const markWordStatus = useCallback((wordId, status) => {
    persistLab((prev) => {
      const nextMastered = new Set(prev.masteredIds || []);
      const nextReview = new Set(prev.reviewIds || []);
      if (status === 'mastered') {
        nextMastered.add(wordId);
        nextReview.delete(wordId);
      } else {
        nextReview.add(wordId);
        nextMastered.delete(wordId);
      }
      const prevToday = new Set(prev.weeklyLog?.[todayIso] || []);
      prevToday.add(wordId);
      return {
        ...prev,
        masteredIds: Array.from(nextMastered),
        reviewIds: Array.from(nextReview),
        weeklyLog: {
          ...(prev.weeklyLog || {}),
          [todayIso]: Array.from(prevToday)
        }
      };
    });
  }, [persistLab, todayIso]);

  // Build Weekend Quiz (15-20 mixed Meaning + Context Gap-Fill questions)
  const startWeekendQuiz = useCallback((sourceMode = quizSource) => {
    if (filteredPool.length < 4) return;
    const poolById = new Map(bank.map((item) => [item.id, item]));
    let targetItems = [];

    if (sourceMode === 'weekly') {
      const weeklyItems = weeklyWordIds
        .map((id) => poolById.get(id))
        .filter((it) => it && (levelFilter === 'ALL' || it.cefrLevel === levelFilter));
      if (weeklyItems.length >= 15) {
        targetItems = seededShuffle(weeklyItems, Date.now()).slice(0, 20);
      } else {
        const weeklySet = new Set(weeklyItems.map((w) => w.id));
        const extra = seededShuffle(
          filteredPool.filter((w) => !weeklySet.has(w.id)),
          Date.now()
        ).slice(0, Math.max(0, 15 - weeklyItems.length));
        targetItems = seededShuffle([...weeklyItems, ...extra], Date.now() + 3);
      }
    } else {
      targetItems = seededShuffle(filteredPool, Date.now()).slice(0, 20);
    }

    const built = targetItems.map((item, idx) => {
      const isGapFill = idx % 2 === 1 && Boolean(item.example);
      const distractors = seededShuffle(
        bank.filter((other) => other.id !== item.id && other.cefrLevel === item.cefrLevel),
        Date.now() + idx * 17
      ).slice(0, 3);

      if (isGapFill) {
        const options = seededShuffle([item, ...distractors], Date.now() + idx * 31).map((o) => ({
          id: o.id,
          label: o.word
        }));
        return {
          id: `wq-${item.id}-${idx}`,
          wordItem: item,
          kind: 'gap_fill',
          prompt: maskWordInSentence(item.example, item.word),
          options,
          correctOptionId: item.id
        };
      }

      const options = seededShuffle([item, ...distractors], Date.now() + idx * 29).map((o) => ({
        id: o.id,
        labelEn: o.defEn,
        labelBi: `${o.defVi} (${o.defEn})`,
        label: isBilingual ? `${o.defVi} (${o.defEn})` : o.defEn
      }));
      return {
        id: `wq-${item.id}-${idx}`,
        wordItem: item,
        kind: 'meaning',
        prompt: item.word,
        ipa: item.ipa,
        pos: item.pos,
        options,
        correctOptionId: item.id
      };
    });

    setQuizQuestions(built);
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [bank, filteredPool, weeklyWordIds, levelFilter, quizSource, isBilingual]);

  // Auto-generate quiz when switching to weekend tab for the first time
  useEffect(() => {
    if (subTab === 'weekend' && quizQuestions.length === 0 && filteredPool.length >= 4) {
      startWeekendQuiz(quizSource);
    }
  }, [subTab, quizQuestions.length, filteredPool.length, quizSource, startWeekendQuiz]);

  const handleSubmitWeekendQuiz = () => {
    setQuizSubmitted(true);
    const correct = quizQuestions.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctOptionId ? 1 : 0),
      0
    );
    const weakIds = quizQuestions
      .filter((q) => quizAnswers[q.id] !== q.correctOptionId)
      .map((q) => q.wordItem.id);

    persistLab((prev) => {
      const nextReview = new Set(prev.reviewIds || []);
      weakIds.forEach((id) => nextReview.add(id));
      const history = [
        {
          date: todayIso,
          level: levelFilter,
          score: correct,
          total: quizQuestions.length
        },
        ...(prev.quizHistory || [])
      ].slice(0, 12);
      return {
        ...prev,
        reviewIds: Array.from(nextReview),
        quizHistory: history
      };
    });
  };

  // AI Sentence Coach for daily practice
  const handleCheckSentence = async () => {
    const wordObj = dailyDeck.find((w) => w.id === practiceWordId) || dailyDeck[0];
    const draft = sentenceDraft.trim();
    if (!wordObj || !draft) return;

    setIsCheckingSentence(true);
    setSentenceFeedback(null);

    const root = wordObj.word.toLowerCase().slice(0, Math.max(4, wordObj.word.length - 2));
    const containsWord = draft.toLowerCase().includes(root);

    if (!apiKey || !String(apiKey).trim()) {
      const wordCount = draft.split(/\s+/).filter(Boolean).length;
      setSentenceFeedback({
        mode: 'offline',
        isCorrect: containsWord && wordCount >= 6,
        feedback: containsWord
          ? (!isBilingual
              ? `Nice job using "${wordObj.word}" in a ${wordCount}-word sentence! Compare with the reference example below or add your Gemini API Key in Settings for full grammar & collocation coaching.`
              : `Rất tốt, bạn đã dùng "${wordObj.word}" trong câu ${wordCount} từ! Hãy đối chiếu thêm với câu mẫu bên dưới hoặc thêm Gemini API Key trong Cài đặt để AI sửa ngữ pháp và collocation chi tiết.`)
          : (!isBilingual
              ? `Your sentence doesn't seem to include "${wordObj.word}" yet. Try weaving "${wordObj.word}" naturally into your sentence.`
              : `Câu của bạn chưa thấy có từ "${wordObj.word}". Hãy thử đặt lại câu có chứa từ này nhé.`),
        upgraded: wordObj.example
      });
      setIsCheckingSentence(false);
      return;
    }

    try {
      const langRule = !isBilingual
        ? 'Write feedback strictly in clear, encouraging English.'
        : 'Viết nhận xét bằng tiếng Việt dễ hiểu, thân thiện cho học sinh; giữ câu nâng cấp bằng tiếng Anh tự nhiên.';
      const prompt = `You are an encouraging IELTS vocabulary coach.
Target word: "${wordObj.word}" (${wordObj.cefrLevel}, ${wordObj.pos}) — meaning: ${wordObj.defEn}
Student's sentence: "${draft}"
${langRule}
Return ONLY valid JSON:
{
  "isCorrect": true,
  "feedback": "1-2 concise sentences checking accuracy, collocation, and grammar.",
  "upgraded": "A natural, polished Band 8.0 English version of the student's sentence."
}`;
      const res = await callGeminiApi({
        model,
        apiKey,
        body: {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.25, responseMimeType: 'application/json' }
        },
        cacheable: true
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = robustJsonParse(raw, null);
      if (parsed && typeof parsed.feedback === 'string') {
        setSentenceFeedback({ mode: 'ai', ...parsed });
      } else {
        throw new Error('Parse error');
      }
    } catch (e) {
      setSentenceFeedback({
        mode: 'offline',
        isCorrect: containsWord,
        feedback: containsWord
          ? (isEn ? `Good attempt using "${wordObj.word}"! Compare with the model sentence below.` : `Bạn đã dùng đúng từ "${wordObj.word}"! Hãy so sánh với câu mẫu bên dưới.`)
          : (isEn ? `Try including "${wordObj.word}" in your sentence.` : `Hãy thử đưa từ "${wordObj.word}" vào trong câu của bạn.`),
        upgraded: wordObj.example
      });
    } finally {
      setIsCheckingSentence(false);
    }
  };

  // Export CSV (UTF-8 BOM for Excel / Anki / Quizlet)
  const handleExportCsv = (targetLevel) => {
    const list = targetLevel === 'ALL' ? bank : bank.filter((w) => w.cefrLevel === targetLevel);
    const esc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    const header = ['CEFR', 'Word', 'IPA', 'Part of Speech', 'English Definition', 'Vietnamese Meaning', 'Example Sentence', 'Source Book'];
    const rows = list.map((w) => [
      w.cefrLevel, w.word, w.ipa, w.pos, w.defEn, w.defVi, w.example, w.sourceBookTitle
    ].map(esc).join(','));
    const csv = '\uFEFF' + [header.map(esc).join(','), ...rows].join('\n');
    const tag = targetLevel === 'ALL' ? 'B2-C1-C2' : targetLevel;
    triggerFileDownload(`IELTS-Book-Vocab-${tag}.csv`, csv, 'text/csv;charset=utf-8;');
  };

  // Export AI-Ready Markdown Study Pack (with built-in daily 10-20 words + weekend quiz prompt!)
  const handleExportMarkdown = (targetLevel) => {
    const list = targetLevel === 'ALL' ? bank : bank.filter((w) => w.cefrLevel === targetLevel);
    const tag = targetLevel === 'ALL' ? 'B2, C1, C2' : targetLevel;
    const promptBlock = `# IELTS Academic & Book Vocabulary Pack (${tag} — ${list.length} words)

> **Prompt mẫu để dán vào ChatGPT / Gemini luyện mỗi ngày:**
> "Hãy đóng vai gia sư tiếng Anh IELTS. Mỗi ngày chọn giúp mình 15 từ mới từ danh sách bên dưới (ghi nhớ những từ đã học). Với mỗi từ, hãy giải thích ngắn gọn cách dùng + collocation phổ biến, rồi yêu cầu mình đặt câu và sửa lỗi. Vào cuối tuần (sau mỗi 5–6 ngày), hãy tạo một bài Quiz 20 câu gồm trắc nghiệm nghĩa và điền từ vào ngữ cảnh để kiểm tra lại toàn bộ từ trong tuần."

| # | Level | Word | IPA | POS | English Definition | Vietnamese Meaning | Example |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
`;
    const rows = list.map((w, i) =>
      `| ${i + 1} | ${w.cefrLevel} | **${w.word}** | ${w.ipa} | ${w.pos} | ${w.defEn} | ${w.defVi} | ${w.example} |`
    );
    const md = promptBlock + rows.join('\n') + '\n';
    const fileTag = targetLevel === 'ALL' ? 'B2-C1-C2' : targetLevel;
    triggerFileDownload(`IELTS-Book-Vocab-${fileTag}-AI-Pack.md`, md, 'text/markdown;charset=utf-8;');
  };

  const searchableList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredPool;
    return filteredPool.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.defEn.toLowerCase().includes(q) ||
        (isBilingual && w.defVi.toLowerCase().includes(q)) ||
        w.sourceBookTitle.toLowerCase().includes(q)
    );
  }, [filteredPool, searchQuery, isBilingual]);

  if (isLoadingBank) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <span className="text-sm font-semibold">
          {isEn ? 'Loading B2–C2 vocabulary bank...' : 'Đang tải kho từ vựng B2–C2...'}
        </span>
      </div>
    );
  }

  const quizCorrectCount = quizSubmitted
    ? quizQuestions.reduce((acc, q) => acc + (quizAnswers[q.id] === q.correctOptionId ? 1 : 0), 0)
    : 0;

  const renderSidebarContent = (onCloseMobile = null) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
            {isEn ? 'Vocab Lab Controls' : 'Điều Khiển Luyện Từ'}
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={isEn ? 'Close sidebar' : 'Đóng thanh bên'}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Practice Mode */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            {isEn ? 'Study Mode' : 'Chế độ luyện tập'}
          </div>
          {[
            { id: 'daily', icon: Calendar, label: isEn ? 'Daily 10–20 Words' : 'Học Hằng Ngày (10–20 từ)' },
            { id: 'weekend', icon: Trophy, label: isEn ? 'Weekend Review Quiz' : 'Quiz Tổng Ôn Cuối Tuần' },
            { id: 'export', icon: Download, label: isEn ? '1,000-Word Bank & Export' : 'Kho 1.000 Từ & Tải File' }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSubTab(tab.id);
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Immersion Mode */}
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {isEn ? 'Display Language' : 'Chế độ ngôn ngữ'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => persistLab({ studyMode: 'en' })}
              className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                !isBilingual
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {isEn ? 'Full English' : 'Full Tiếng Anh'}
            </button>
            <button
              type="button"
              onClick={() => persistLab({ studyMode: 'bilingual' })}
              className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                isBilingual
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
              }`}
            >
              <Languages className="w-3 h-3" />
              <span>{isEn ? 'EN–VI' : 'Song ngữ'}</span>
            </button>
          </div>
        </div>

        {/* CEFR Level Filter */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            {isEn ? 'CEFR Level Bank' : 'Lọc theo trình độ'}
          </div>
          {[
            { id: 'ALL', label: isEn ? 'All Levels (B2–C2)' : 'Tất cả (B2–C2)', count: stats.total },
            { id: 'B2', label: 'CEFR B2 (Upper-Int)', count: stats.B2 },
            { id: 'C1', label: 'CEFR C1 (Advanced)', count: stats.C1 },
            { id: 'C2', label: 'CEFR C2 (Mastery)', count: stats.C2 }
          ].map((lvl) => {
            const active = levelFilter === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl.id);
                  setQuizQuestions([]);
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{lvl.label}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}>
                  {lvl.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Daily Goal Selector */}
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {isEn ? 'Daily Target' : 'Mục tiêu mỗi ngày'}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[10, 15, 20].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => persistLab({ dailyTarget: n })}
                className={`py-2 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                  (labState.dailyTarget || 15) === n
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                {n} {isEn ? 'w' : 'từ'}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            {isEn
              ? `${todayStudiedCount} words practiced today`
              : `Hôm nay đã luyện ${todayStudiedCount} từ`}
          </p>
        </div>
      </div>

      {/* Bottom Progress Summary */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {isEn ? 'Your Vocab Progress' : 'Tiến độ từ vựng'}
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
            <div className="flex items-center justify-center gap-0.5 text-amber-500 font-black text-sm">
              <Flame className="w-3.5 h-3.5" />
              <span>{studyStreak}</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-500">{isEn ? 'Streak' : 'Chuỗi'}</div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
            <div className="font-black text-sm text-emerald-600 dark:text-emerald-400">
              {masteredSet.size}
            </div>
            <div className="text-[10px] font-semibold text-slate-500">{isEn ? 'Mastered' : 'Thuộc'}</div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
            <div className="font-black text-sm text-indigo-600 dark:text-indigo-400">
              {weeklyWordIds.length}
            </div>
            <div className="text-[10px] font-semibold text-slate-500">{isEn ? '7 Days' : '7 ngày'}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 shadow-2xl border-r border-slate-200 dark:border-slate-800 flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {renderSidebarContent(() => setIsMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Right Full-Width Main Workspace */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="w-full space-y-5 pb-12">
          {/* Mobile Quick Controls Bar */}
          <div className="flex lg:hidden items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isEn ? 'Menu & Filters' : 'Chế độ & Lọc'}</span>
            </button>

            <div className="inline-flex items-center bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => persistLab({ studyMode: 'en' })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                  !isBilingual ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {isEn ? 'Full EN' : 'Full Anh'}
              </button>
              <button
                type="button"
                onClick={() => persistLab({ studyMode: 'bilingual' })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                  isBilingual ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {isEn ? 'EN–VI' : 'Song ngữ'}
              </button>
            </div>
          </div>

          {/* Full-Width Compact Hero Banner */}
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-900 via-violet-900 to-slate-950 text-white p-5 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isEn ? `Daily Vocabulary Lab · ${stats.total} Words (B2–C2)` : `Phòng Luyện Từ Mới Hằng Ngày · ${stats.total} Từ (B2–C2)`}</span>
                </div>
                <h1 className="text-lg sm:text-2xl font-black tracking-tight">
                  {isEn
                    ? 'Master 10–20 New Words Daily & Ace Your Weekend Quiz'
                    : 'Luyện 10–20 Từ Mới B2–C2 Mỗi Ngày & Làm Quiz Tổng Ôn Cuối Tuần'}
                </h1>
                <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
                  {isEn
                    ? `${stats.total} curated academic words (B2: ${stats.B2} · C1: ${stats.C1} · C2: ${stats.C2}) with pronunciation, Full English / Bilingual toggle, AI sentence coaching, weekend quizzes, and CSV/Markdown export.`
                    : `${stats.total} từ vựng học thuật tinh tuyển (B2: ${stats.B2} · C1: ${stats.C1} · C2: ${stats.C2}) — có phát âm, chuyển đổi Full Tiếng Anh / Song ngữ, AI sửa đặt câu, Quiz cuối tuần và tải file CSV/Markdown.`}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {subTab === 'daily' && (
                  <button
                    type="button"
                    onClick={() => setDeckOffset((v) => v + 1)}
                    className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Next Word Set' : 'Đổi bộ từ mới'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

        {/* TAB 1: DAILY 10-20 WORDS TRAINER */}
        {subTab === 'daily' && (
          <div className="space-y-6">
            {/* Daily Word Cards Grid — Full-Screen 1 to 4 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {dailyDeck.map((item, idx) => {
                const isMastered = masteredSet.has(item.id);
                const isReview = reviewSet.has(item.id);
                const isSaved = savedWordsSet?.has(item.word.toLowerCase());
                const isRevealed = Boolean(revealedIds[item.id]);

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 sm:p-5 bg-white dark:bg-slate-900 shadow-sm transition-all flex flex-col justify-between gap-3 ${
                      isMastered
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/10'
                        : isReview
                        ? 'border-amber-300 dark:border-amber-800'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black text-slate-400">#{idx + 1}</span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                              {item.cefrLevel}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400 italic">{item.pos}</span>
                          </div>
                          <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                            {item.word}
                          </h3>
                          <div className="text-xs font-mono text-slate-500">{item.ipa}</div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakText(item.word, { lang: 'en-US', rate: 0.92 })}
                            title={isEn ? 'Pronounce' : 'Nghe phát âm'}
                            className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isSaved}
                            onClick={() => onSaveVocab?.(item)}
                            title={isEn ? 'Save to Vocab Vault' : 'Lưu vào Sổ Tay Từ Vựng'}
                            className={`p-2 rounded-xl cursor-pointer transition-colors ${
                              isSaved
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 cursor-default'
                                : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isSaved ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Flip / Reveal Meaning */}
                      <div
                        onClick={() => setRevealedIds((p) => ({ ...p, [item.id]: !p[item.id] }))}
                        className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3 cursor-pointer hover:border-indigo-400 transition-colors space-y-1.5"
                      >
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium leading-snug">
                          {item.defEn}
                        </p>
                        {isBilingual && (
                          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold leading-snug">
                            <span className="inline-block text-[9px] font-black uppercase px-1 py-0.2 rounded bg-emerald-600/15 mr-1.5">
                              VI
                            </span>
                            {item.defVi}
                          </p>
                        )}
                        {item.example && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1 border-t border-slate-200/70 dark:border-slate-700">
                            {isRevealed || !isBilingual
                              ? `“${item.example}”`
                              : `“${item.example}”`}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {item.sourceBookSlug ? (
                        <button
                          type="button"
                          onClick={() => onOpenBook?.(item.sourceBookSlug)}
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 truncate cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3 shrink-0" />
                          <span className="truncate">{item.sourceBookTitle}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400 truncate">
                          {item.sourceBookTitle}
                        </span>
                      )}

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => markWordStatus(item.id, 'review')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            isReview
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-100'
                          }`}
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isEn ? 'Review' : 'Ôn lại'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => markWordStatus(item.id, 'mastered')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            isMastered
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-100'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{isEn ? 'Mastered' : 'Đã thuộc'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI Sentence Practice Box */}
            {dailyDeck.length > 0 && (
              <div className="rounded-2xl border border-violet-200 dark:border-violet-800/70 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {isEn ? 'Active Recall: Write a Sentence with AI Coach' : 'Luyện Đặt Câu Chủ Động Với AI Coach'}
                    </h3>
                  </div>
                  <select
                    value={practiceWordId || dailyDeck[0]?.id || ''}
                    onChange={(e) => {
                      setPracticeWordId(e.target.value);
                      setSentenceFeedback(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-extrabold text-slate-800 dark:text-slate-100 outline-none"
                  >
                    {dailyDeck.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.word} ({w.cefrLevel})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={sentenceDraft}
                    onChange={(e) => setSentenceDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCheckSentence();
                    }}
                    placeholder={
                      isEn
                        ? 'Write an English sentence using the selected word...'
                        : 'Viết 1 câu tiếng Anh sử dụng từ vừa chọn để AI kiểm tra...'
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                  <button
                    type="button"
                    disabled={isCheckingSentence || !sentenceDraft.trim()}
                    onClick={handleCheckSentence}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isCheckingSentence ? (isEn ? 'Checking...' : 'Đang chấm...') : (isEn ? 'Check Sentence' : 'Kiểm tra câu')}</span>
                  </button>
                </div>

                {sentenceFeedback && (
                  <div className="rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{sentenceFeedback.feedback}</p>
                    {sentenceFeedback.upgraded && (
                      <p className="text-indigo-700 dark:text-indigo-300 italic">
                        <span className="font-black not-italic mr-1">{isEn ? 'Band 8.0 Model:' : 'Câu mẫu tự nhiên:'}</span>
                        “{sentenceFeedback.upgraded}”
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WEEKEND REVIEW QUIZ */}
        {subTab === 'weekend' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setQuizSource('weekly');
                    startWeekendQuiz('weekly');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                    quizSource === 'weekly'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isEn ? `This Week's Review (${weeklyWordIds.length} learned)` : `Tổng ôn tuần này (${weeklyWordIds.length} từ đã học)`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizSource('challenge');
                    startWeekendQuiz('challenge');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                    quizSource === 'challenge'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isEn ? '20-Question Random Challenge' : 'Thử thách 20 câu ngẫu nhiên'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => startWeekendQuiz(quizSource)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEn ? 'New Quiz' : 'Tạo đề mới'}</span>
              </button>
            </div>

            {quizSubmitted && (
              <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-5 shadow-lg flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-100">
                    {isEn ? 'Weekend Quiz Complete!' : 'Hoàn Thành Quiz Cuối Tuần!'}
                  </div>
                  <div className="text-2xl font-black mt-0.5">
                    {quizCorrectCount} / {quizQuestions.length} ({Math.round((quizCorrectCount / Math.max(1, quizQuestions.length)) * 100)}%)
                  </div>
                  <p className="text-xs text-emerald-100 mt-1">
                    {isEn
                      ? 'Any missed words have been automatically prioritized into your Daily Review queue.'
                      : 'Các từ làm sai đã được tự động đưa vào danh sách Ưu tiên Ôn lại cho ngày mai.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startWeekendQuiz(quizSource)}
                  className="px-4 py-2.5 rounded-xl bg-white text-emerald-700 font-black text-xs shadow cursor-pointer"
                >
                  {isEn ? 'Practice Another Set' : 'Làm bộ đề tiếp theo'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {quizQuestions.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isRight = quizSubmitted && chosen === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          Q{qIdx + 1} · {q.wordItem.cefrLevel}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          {q.kind === 'gap_fill'
                            ? (isEn ? 'Context Gap-Fill' : 'Điền từ vào ngữ cảnh')
                            : (isEn ? 'Meaning Match' : 'Chọn nghĩa chính xác')}
                        </span>
                      </div>
                      {quizSubmitted && (
                        <span className={`text-xs font-extrabold flex items-center gap-1 ${isRight ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isRight ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span>{isRight ? (isEn ? 'Correct' : 'Đúng') : (isEn ? 'Review' : 'Cần ôn')}</span>
                        </span>
                      )}
                    </div>

                    {q.kind === 'meaning' ? (
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg font-black text-slate-900 dark:text-white">{q.prompt}</span>
                        <span className="text-xs font-mono text-slate-500">{q.ipa}</span>
                        <button
                          type="button"
                          onClick={() => speakText(q.prompt, { lang: 'en-US', rate: 0.92 })}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm sm:text-base font-serif font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                        “{q.prompt}”
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === opt.id;
                        const isCorrectOpt = opt.id === q.correctOptionId;
                        let cls = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200';
                        if (!quizSubmitted && isSelected) {
                          cls = 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-100 ring-1 ring-indigo-500';
                        } else if (quizSubmitted) {
                          if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100';
                          else if (isSelected) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                          else cls = 'border-slate-200/60 dark:border-slate-800 opacity-55 text-slate-500';
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt.id }))}
                            className={`text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-start gap-2.5 ${cls} ${quizSubmitted ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            <span className="w-5 h-5 rounded-md bg-white/80 dark:bg-slate-900 border border-current/20 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="leading-snug">
                              {q.kind === 'meaning' && opt.labelEn
                                ? (isBilingual ? opt.labelBi : opt.labelEn)
                                : opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {!quizSubmitted && quizQuestions.length > 0 && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-500">
                  {isEn
                    ? `${Object.keys(quizAnswers).length} / ${quizQuestions.length} answered`
                    : `Đã chọn ${Object.keys(quizAnswers).length} / ${quizQuestions.length} câu`}
                </span>
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length === 0}
                  onClick={handleSubmitWeekendQuiz}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-black shadow-md cursor-pointer"
                >
                  {isEn ? 'Submit Weekend Quiz' : 'Nộp bài Quiz Cuối Tuần'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FULL WORDLIST & 1-CLICK FILE EXPORT */}
        {subTab === 'export' && (
          <div className="space-y-5">
            {/* Download Cards */}
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {isEn
                    ? 'Download Compiled B2, C1, C2 Vocabulary Files (Ready for AI / Excel / Anki)'
                    : 'Tải File Tổng Hợp Từ Mới B2, C1, C2 (Dùng trực tiếp cho AI / Excel / Anki)'}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { id: 'B2', title: `B2 Academic (${stats.B2})`, desc: isEn ? 'Upper-Intermediate core' : 'Từ vựng B2 nền tảng' },
                  { id: 'C1', title: `C1 Advanced (${stats.C1})`, desc: isEn ? 'IELTS 7.0–8.0 lexis' : 'Từ vựng học thuật C1' },
                  { id: 'C2', title: `C2 Mastery (${stats.C2})`, desc: isEn ? 'IELTS 8.5+ precision' : 'Từ vựng tinh hoa C2' },
                  { id: 'ALL', title: `Full B2–C2 (${stats.total})`, desc: isEn ? 'Complete 3-level pack' : 'Trọn bộ cả 3 cấp độ' }
                ].map((pack) => (
                  <div
                    key={pack.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs"
                  >
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">{pack.title}</div>
                      <div className="text-[11px] text-slate-500">{pack.desc}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportMarkdown(pack.id)}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>AI .MD</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportCsv(pack.id)}
                        className="flex-1 py-1.5 px-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Excel .CSV</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Searchable Wordlist Table */}
            <div className="space-y-3">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isEn ? 'Search words, meanings, or source books...' : 'Tìm kiếm từ vựng, nghĩa hoặc tên sách...'}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 px-3.5 font-black">{isEn ? 'Level' : 'Cấp'}</th>
                        <th className="py-2.5 px-3.5 font-black">{isEn ? 'Word' : 'Từ vựng'}</th>
                        <th className="py-2.5 px-3.5 font-black">{isEn ? 'Meaning' : 'Nghĩa'}</th>
                        <th className="py-2.5 px-3.5 font-black hidden md:table-cell">{isEn ? 'Source' : 'Nguồn sách'}</th>
                        <th className="py-2.5 px-3.5 font-black text-right">{isEn ? 'Action' : 'Thao tác'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {searchableList.slice(0, 120).map((w) => {
                        const isSaved = savedWordsSet?.has(w.word.toLowerCase());
                        return (
                          <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 px-3.5">
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                                {w.cefrLevel}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5">
                              <div className="font-extrabold text-slate-900 dark:text-white">{w.word}</div>
                              <div className="text-[11px] font-mono text-slate-400">{w.ipa}</div>
                            </td>
                            <td className="py-2.5 px-3.5 max-w-md">
                              <div className="text-slate-700 dark:text-slate-200 leading-snug">{w.defEn}</div>
                              {isBilingual && <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">{w.defVi}</div>}
                            </td>
                            <td className="py-2.5 px-3.5 hidden md:table-cell text-xs text-slate-500">
                              {w.sourceBookTitle}
                            </td>
                            <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => speakText(w.word, { lang: 'en-US', rate: 0.92 })}
                                className="p-1.5 rounded-lg hover:bg-indigo-100 text-indigo-600 cursor-pointer mr-1"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isSaved}
                                onClick={() => onSaveVocab?.(w)}
                                className={`p-1.5 rounded-lg cursor-pointer ${
                                  isSaved ? 'text-emerald-600 cursor-default' : 'hover:bg-indigo-600 hover:text-white text-slate-500'
                                }`}
                              >
                                {isSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {searchableList.length > 120 && (
                  <div className="p-3 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/50">
                    {isEn
                      ? `Showing first 120 of ${searchableList.length} words — use search or download the full CSV/Markdown file above.`
                      : `Đang hiển thị 120/${searchableList.length} từ — hãy tìm kiếm hoặc bấm tải trọn bộ file CSV/Markdown ở trên.`}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
