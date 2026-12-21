import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, Volume2, Plus, Check, Dumbbell, RotateCw, Flame, X, Share2,
  Globe, Languages, Info, Sparkles
} from 'lucide-react';
import { ENGLISH_IDIOMS, VIETNAMESE_PROVERBS_EN, ALL_IDIOMS, IDIOM_CATEGORIES } from '../data/idiomsData';
import { shuffle, normalizeAnswer } from '../utils/vocabPractice';
import { normalizeVocabPhrase } from '../utils/vocabDuplicate';
import { initSrsItem } from '../utils/srsService';
import { speakText, stopSpeech } from '../utils/speechAudio';
import { playArenaSfx } from '../utils/audioHelper';
import { ExampleWithAudio } from './VocabPronunciationParts';

const PAGE_SIZE = 24;

function getSavePhrase(item) {
  return item.type === 'en-to-vi' ? item.idiomEn : item.englishTranslation;
}

function getSaveMeaningVi(item) {
  return item.type === 'en-to-vi'
    ? item.meaningVi
    : `${item.proverbVi} — ${item.meaningVi}`;
}

export default function IdiomsPanel({ vocabList = [], isEn, onAddVocab }) {
  const [subMode, setSubMode] = useState('en-to-vi'); // 'en-to-vi' | 'vi-to-en' | 'quiz'
  const [copiedLink, setCopiedLink] = useState(false);

  // Browse filters
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [ieltsOnly, setIeltsOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortAz, setSortAz] = useState(false);
  const [page, setPage] = useState(1);

  // Quiz state
  const [quizSourceType, setQuizSourceType] = useState('all'); // 'all' | 'en-to-vi' | 'vi-to-en'
  const [quizSize, setQuizSize] = useState(10);
  const [quizRunning, setQuizRunning] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [qResult, setQResult] = useState(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [missed, setMissed] = useState([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => () => stopSpeech(), []);

  const handleCopyShareLink = async () => {
    try {
      const url = `${window.location.origin}/idiom`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {}
  };

  const savedSet = useMemo(
    () => new Set(vocabList.map(v => normalizeVocabPhrase(v?.phrase))),
    [vocabList]
  );

  const activeBaseList = subMode === 'vi-to-en' ? VIETNAMESE_PROVERBS_EN : ENGLISH_IDIOMS;

  const savedCountInTab = useMemo(
    () => activeBaseList.filter(item => savedSet.has(normalizeVocabPhrase(getSavePhrase(item)))).length,
    [activeBaseList, savedSet]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeBaseList.filter(item => {
      if (category !== 'all' && item.category !== category) return false;
      if (ieltsOnly && !item.ielts) return false;
      if (savedOnly && !savedSet.has(normalizeVocabPhrase(getSavePhrase(item)))) return false;
      if (q) {
        const hay = [
          item.idiomEn,
          item.proverbVi,
          item.englishTranslation,
          item.literalEn,
          item.meaningVi,
          item.meaningEn,
          item.example
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortAz) {
      return [...list].sort((a, b) => getSavePhrase(a).localeCompare(getSavePhrase(b), 'en'));
    }
    return list;
  }, [activeBaseList, query, category, ieltsOnly, savedOnly, savedSet, sortAz]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSaveIdiom = (item) => {
    if (!onAddVocab) return;
    const entry = initSrsItem({
      id: `vocab-idiom-${item.id}-${Date.now()}`,
      phrase: getSavePhrase(item),
      meaningVi: getSaveMeaningVi(item),
      meaningEn: item.meaningEn,
      example: item.example,
      topic: 'general',
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
    onAddVocab(entry);
  };

  // Quiz pool
  const quizPool = useMemo(() => {
    let base = ALL_IDIOMS;
    if (quizSourceType === 'en-to-vi') base = ENGLISH_IDIOMS;
    else if (quizSourceType === 'vi-to-en') base = VIETNAMESE_PROVERBS_EN;
    return base.filter(item => {
      if (ieltsOnly && !item.ielts) return false;
      if (savedOnly && !savedSet.has(normalizeVocabPhrase(getSavePhrase(item)))) return false;
      return true;
    });
  }, [quizSourceType, ieltsOnly, savedOnly, savedSet]);

  const buildIdiomQuiz = (poolItems) => {
    const picked = shuffle(poolItems).slice(0, Math.min(quizSize, poolItems.length));
    return picked.map(item => {
      const sameTypePool = item.type === 'en-to-vi' ? ENGLISH_IDIOMS : VIETNAMESE_PROVERBS_EN;
      const answer = getSavePhrase(item);
      const distractors = shuffle(sameTypePool.filter(x => x.id !== item.id))
        .slice(0, 3)
        .map(getSavePhrase);
      const prompt =
        item.type === 'en-to-vi'
          ? (isEn ? `${item.meaningVi}\n(${item.meaningEn})` : item.meaningVi)
          : `${item.proverbVi}${isEn ? `\n(${item.meaningEn})` : ''}`;
      return {
        item,
        prompt,
        answer,
        options: shuffle([answer, ...distractors])
      };
    });
  };

  const startQuiz = (customItems) => {
    const src = customItems && customItems.length > 0 ? customItems : quizPool;
    if (src.length === 0) return;
    setQuizQuestions(buildIdiomQuiz(src));
    setQIdx(0);
    setQResult(null);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setMissed([]);
    setFinished(false);
    setQuizRunning(true);
    setSubMode('quiz');
  };

  const currentQ = quizQuestions[qIdx];

  const pickOption = (opt) => {
    if (!currentQ || qResult) return;
    const correct = normalizeAnswer(opt) === normalizeAnswer(currentQ.answer);
    if (correct) {
      const nextCombo = combo + 1;
      setScore(s => s + 1);
      setCombo(nextCombo);
      setBestCombo(b => Math.max(b, nextCombo));
      playArenaSfx('correct', nextCombo);
    } else {
      setCombo(0);
      setMissed(m => [...m, currentQ.item]);
      playArenaSfx('wrong');
    }
    setQResult({ correct, given: opt });
  };

  const nextQuestion = () => {
    if (qIdx >= quizQuestions.length - 1) {
      setFinished(true);
      playArenaSfx('victory');
      return;
    }
    setQIdx(i => i + 1);
    setQResult(null);
  };

  // Keyboard shortcuts during quiz (1-4 pick option, Enter advances)
  useEffect(() => {
    if (subMode !== 'quiz' || !quizRunning || finished || !currentQ) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Enter' && qResult) {
        e.preventDefault();
        nextQuestion();
        return;
      }
      if (!qResult) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQ.options.length) {
          e.preventDefault();
          pickOption(currentQ.options[num - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isBrowse = subMode === 'en-to-vi' || subMode === 'vi-to-en';

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sub-header Bar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => { setSubMode('en-to-vi'); setQuizRunning(false); setPage(1); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              subMode === 'en-to-vi'
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>
              {isEn
                ? `English → Vietnamese (${ENGLISH_IDIOMS.length})`
                : `Thành ngữ Anh → Việt (${ENGLISH_IDIOMS.length})`}
            </span>
          </button>

          <button
            onClick={() => { setSubMode('vi-to-en'); setQuizRunning(false); setPage(1); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              subMode === 'vi-to-en'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>
              {isEn
                ? `Vietnamese → English (${VIETNAMESE_PROVERBS_EN.length})`
                : `Tục ngữ Việt → Anh (${VIETNAMESE_PROVERBS_EN.length})`}
            </span>
          </button>

          <button
            onClick={() => setSubMode('quiz')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              subMode === 'quiz'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>{isEn ? 'Idiom Quiz' : 'Luyện Thành Ngữ'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            {isEn ? `Open to all learners · ${ALL_IDIOMS.length} idioms` : `Mở cho tất cả học viên · ${ALL_IDIOMS.length} thành ngữ`}
          </span>
          <button
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white border border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-700 cursor-pointer transition-colors"
            title={isEn ? 'Copy shareable link (/idiom)' : 'Sao chép link chia sẻ (/idiom)'}
          >
            {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Share2 className="w-3 h-3" />}
            <span>{copiedLink ? (isEn ? 'Copied!' : 'Đã chép link!') : (isEn ? 'Share' : 'Chia sẻ')}</span>
          </button>
        </div>
      </div>

      {/* === BROWSE MODES (EN->VI & VI->EN) === */}
      {isBrowse && (
        <>
          {/* Important Usage Note Banner */}
          <div
            className={`px-4 py-2.5 border-b flex items-start gap-2.5 text-xs shrink-0 ${
              subMode === 'en-to-vi'
                ? 'bg-indigo-50/70 border-indigo-100 text-indigo-900'
                : 'bg-rose-50/70 border-rose-100 text-rose-900'
            }`}
          >
            <Info className={`w-4 h-4 shrink-0 mt-0.5 ${subMode === 'en-to-vi' ? 'text-indigo-600' : 'text-rose-600'}`} />
            <div className="leading-relaxed">
              {subMode === 'en-to-vi' ? (
                isEn ? (
                  <>
                    <span className="font-bold">Note (English Idioms → Vietnamese):</span> These are authentic native English idioms. Use them naturally in <span className="font-semibold">IELTS Speaking (Band 7–8+)</span> and daily conversation, and avoid overusing informal idioms in Academic Writing Task 2.
                  </>
                ) : (
                  <>
                    <span className="font-bold">Lưu ý (Thành ngữ Tiếng Anh → Dịch nghĩa Tiếng Việt):</span> Đây là các thành ngữ chuẩn của người bản xứ, rất hiệu quả cho <span className="font-semibold">IELTS Speaking (Band 7–8+)</span> và giao tiếp tự nhiên; hạn chế dùng thành ngữ thân mật trong bài viết học thuật Writing Task 2.
                  </>
                )
              ) : (
                isEn ? (
                  <>
                    <span className="font-bold">Note (Vietnamese Proverbs → English):</span> These are Vietnamese cultural proverbs & idioms rendered into natural English equivalents alongside their literal imagery. Ideal for IELTS Speaking Part 2/3 when sharing Vietnamese culture (e.g., <span className="italic">"As a Vietnamese proverb goes..."</span>).
                  </>
                ) : (
                  <>
                    <span className="font-bold">Lưu ý (Thành ngữ / Tục ngữ Việt Nam → Dịch sang Tiếng Anh):</span> Mỗi mục gồm <span className="font-semibold">cách diễn đạt tiếng Anh tự nhiên</span> và <span className="font-semibold">nghĩa dịch sát hình ảnh gốc</span> để bạn giới thiệu văn hóa Việt trong IELTS Speaking Part 2/3 (ví dụ: <span className="italic">"As a Vietnamese proverb goes..."</span>) mà không bị dịch máy cứng nhắc.
                  </>
                )
              )}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="p-3 sm:p-4 bg-white border-b border-slate-200 space-y-2.5 shrink-0">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder={
                    subMode === 'en-to-vi'
                      ? (isEn ? 'Search English idiom, meaning, or example...' : 'Tìm thành ngữ tiếng Anh, nghĩa tiếng Việt hoặc ví dụ...')
                      : (isEn ? 'Search Vietnamese proverb or English translation...' : 'Tìm tục ngữ Việt Nam hoặc bản dịch tiếng Anh...')
                  }
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => { setIeltsOnly(v => !v); setPage(1); }}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    ieltsOnly
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isEn ? '★ IELTS Speaking' : '★ Trọng tâm IELTS'}
                </button>
                <button
                  onClick={() => setSortAz(s => !s)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {sortAz ? 'A → Z' : (isEn ? 'Curated order' : 'Thứ tự chọn lọc')}
                </button>
                <button
                  onClick={() => {
                    setQuizSourceType(subMode);
                    startQuiz(filtered);
                  }}
                  disabled={filtered.length === 0}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1 disabled:opacity-40"
                >
                  <Dumbbell className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Quiz this list' : 'Luyện nhóm này'}</span>
                </button>
              </div>
            </div>

            {/* Topic & Saved pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {IDIOM_CATEGORIES.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setCategory(c.id); setPage(1); }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                    category === c.id && !savedOnly
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {isEn ? c.en : c.vi}
                </button>
              ))}
              <button
                onClick={() => { setSavedOnly(v => !v); setPage(1); }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
                  savedOnly
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <Check className="w-3 h-3" />
                <span>{isEn ? `Saved (${savedCountInTab})` : `Đã lưu (${savedCountInTab})`}</span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {paged.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                {savedOnly && savedCountInTab === 0
                  ? (isEn
                    ? 'No idioms saved in this tab yet. Click "+ Save" on any idiom card to add it to your vault.'
                    : 'Chưa có thành ngữ nào được lưu ở mục này. Hãy bấm "+ Lưu" trên thẻ bạn muốn giữ lại.')
                  : (isEn ? 'No idioms match your filter.' : 'Không tìm thấy thành ngữ phù hợp.')}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {paged.map((item) => {
                  const engText = getSavePhrase(item);
                  const isSaved = savedSet.has(normalizeVocabPhrase(engText));
                  const isEnToVi = item.type === 'en-to-vi';
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border bg-white shadow-2xs space-y-2.5 transition-all ${
                        isEnToVi
                          ? 'border-slate-200 hover:border-indigo-300'
                          : 'border-slate-200 hover:border-rose-300'
                      }`}
                    >
                      {/* Top Badges + Audio + Save */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              isEnToVi
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {isEnToVi
                              ? (isEn ? 'EN → VI Idiom' : 'Anh → Việt')
                              : (isEn ? 'VI → EN Proverb' : 'Việt → Anh')}
                          </span>
                          {item.ielts && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              IELTS
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakText(engText, { rate: 0.92 })}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title={isEn ? 'Listen in English' : 'Nghe tiếng Anh'}
                            aria-label={isEn ? 'Listen in English' : 'Nghe tiếng Anh'}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => speakText(engText, { rate: 0.65 })}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            title={isEn ? 'Listen slowly (0.65x)' : 'Nghe chậm (0.65x)'}
                          >
                            0.7x
                          </button>
                          {onAddVocab && (
                            <button
                              type="button"
                              onClick={() => handleSaveIdiom(item)}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer border transition-colors ${
                                isSaved
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-amber-400 hover:text-amber-700'
                              }`}
                            >
                              {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                              <span>{isSaved ? (isEn ? 'Saved' : 'Đã lưu') : (isEn ? 'Save' : 'Lưu')}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Main Content */}
                      {isEnToVi ? (
                        <div className="space-y-1.5">
                          <div className="text-sm font-black text-slate-900">{item.idiomEn}</div>
                          <div className="p-2 rounded-lg bg-indigo-50/70 border border-indigo-100 space-y-0.5">
                            <div className="text-[10px] font-bold uppercase text-indigo-400">
                              {isEn ? 'Vietnamese Meaning' : 'Nghĩa tiếng Việt'}
                            </div>
                            <div className="text-xs font-bold text-indigo-800">{item.meaningVi}</div>
                          </div>
                          <div className="text-[11px] text-slate-500">{item.meaningEn}</div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="text-sm font-black text-rose-800">“{item.proverbVi}”</div>
                          <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                            <div className="text-[10px] font-bold uppercase text-slate-400">
                              {isEn ? 'Natural English Rendering' : 'Diễn đạt tiếng Anh tự nhiên'}
                            </div>
                            <div className="text-xs font-bold text-slate-900">{item.englishTranslation}</div>
                            {item.literalEn && (
                              <div className="text-[11px] text-slate-500">
                                <span className="font-semibold">{isEn ? 'Literal: ' : 'Nghĩa gốc: '}</span>
                                {item.literalEn}
                              </div>
                            )}
                          </div>
                          <div className="text-xs font-medium text-slate-700">{item.meaningVi}</div>
                          {isEn && (
                            <div className="text-[11px] text-slate-500">{item.meaningEn}</div>
                          )}
                        </div>
                      )}

                      {/* Usage / Cultural Note */}
                      <div className="flex items-start gap-1.5 text-[11px] text-amber-900 bg-amber-50/70 border border-amber-100 rounded-lg p-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{isEn ? item.noteEn : item.noteVi}</span>
                      </div>

                      {/* Example Sentence with Dedicated Audio */}
                      <ExampleWithAudio example={item.example} isEn={isEn} />
                    </div>
                  );
                })}
              </div>
            )}

            {filtered.length > PAGE_SIZE && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <span className="text-[11px] text-slate-500 font-medium">
                  {isEn
                    ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length}`
                    : `Hiển thị ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} / ${filtered.length} thành ngữ`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    {isEn ? 'Prev' : 'Trước'}
                  </button>
                  <span className="px-2 text-xs font-bold text-slate-700">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    {isEn ? 'Next' : 'Sau'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* === QUIZ SETUP === */}
      {subMode === 'quiz' && !quizRunning && (
        <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {isEn ? 'Idioms & Proverbs Quick Quiz' : 'Luyện Tập Thành Ngữ & Tục Ngữ'}
              </h3>
              <button
                type="button"
                onClick={() => setSubMode('en-to-vi')}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
              >
                ← {isEn ? 'Browse' : 'Tra cứu'}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {isEn
                ? 'Match each meaning or Vietnamese proverb to the right English idiom. Press keys 1–4 to answer and Enter for next.'
                : 'Chọn thành ngữ tiếng Anh tương ứng với nghĩa hoặc câu tục ngữ Việt Nam. Có thể dùng phím 1–4 để chọn và Enter để qua câu.'}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-[11px] font-bold text-slate-500 space-y-1">
                <span>{isEn ? 'Idiom set' : 'Nhóm thành ngữ'}</span>
                <select
                  value={quizSourceType}
                  onChange={e => setQuizSourceType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 font-medium"
                >
                  <option value="all">{isEn ? `All (${ALL_IDIOMS.length})` : `Tất cả (${ALL_IDIOMS.length})`}</option>
                  <option value="en-to-vi">{isEn ? `English → Vietnamese (${ENGLISH_IDIOMS.length})` : `Anh → Việt (${ENGLISH_IDIOMS.length})`}</option>
                  <option value="vi-to-en">{isEn ? `Vietnamese → English (${VIETNAMESE_PROVERBS_EN.length})` : `Việt → Anh (${VIETNAMESE_PROVERBS_EN.length})`}</option>
                </select>
              </label>

              <label className="text-[11px] font-bold text-slate-500 space-y-1">
                <span>{isEn ? 'Questions' : 'Số câu'}</span>
                <select
                  value={quizSize}
                  onChange={e => setQuizSize(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 font-medium"
                >
                  {[10, 20, 30].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={ieltsOnly}
                onChange={e => setIeltsOnly(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>{isEn ? 'Focus on IELTS Speaking idioms only' : 'Chỉ luyện thành ngữ trọng tâm IELTS Speaking'}</span>
            </label>

            <button
              onClick={() => startQuiz()}
              disabled={quizPool.length === 0}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
            >
              {isEn
                ? `Start Quiz (${Math.min(quizSize, quizPool.length)} idioms)`
                : `Bắt đầu (${Math.min(quizSize, quizPool.length)} câu)`}
            </button>
          </div>
        </div>
      )}

      {/* === QUIZ SUMMARY === */}
      {subMode === 'quiz' && quizRunning && finished && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="text-4xl">{score / quizQuestions.length >= 0.8 ? '🏆' : '💪'}</div>
            <h3 className="text-lg font-bold text-slate-900">
              {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
            </h3>
            <div className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              {isEn ? `Best combo: ${bestCombo}` : `Combo cao nhất: ${bestCombo}`}
            </div>

            {missed.length > 0 && (
              <div className="text-left grid sm:grid-cols-2 gap-2 pt-2">
                {missed.map(item => (
                  <div key={item.id} className="p-3 rounded-xl border border-red-100 bg-red-50/50 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{getSavePhrase(item)}</div>
                      <div className="text-[11px] text-slate-600">
                        {item.type === 'vi-to-en' ? item.proverbVi : (isEn ? item.meaningEn : item.meaningVi)}
                      </div>
                    </div>
                    <button
                      onClick={() => speakText(getSavePhrase(item), { rate: 0.9 })}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 cursor-pointer shrink-0"
                      aria-label={isEn ? 'Listen' : 'Nghe'}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {missed.length > 0 && (
                <button
                  onClick={() => startQuiz(missed)}
                  className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  {isEn ? `Retry missed (${missed.length})` : `Làm lại câu sai (${missed.length})`}
                </button>
              )}
              <button
                onClick={() => startQuiz()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {isEn ? 'New round' : 'Lượt mới'}
              </button>
              <button
                onClick={() => setQuizRunning(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Settings' : 'Cài đặt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === QUIZ QUESTION === */}
      {subMode === 'quiz' && quizRunning && !finished && currentQ && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col">
          <div className="w-full max-w-6xl mx-auto my-auto space-y-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <button onClick={() => setQuizRunning(false)} className="hover:text-slate-800 cursor-pointer">
                ← {isEn ? 'Back' : 'Quay lại'}
              </button>
              <span>{isEn ? `Question ${qIdx + 1} / ${quizQuestions.length}` : `Câu ${qIdx + 1} / ${quizQuestions.length}`}</span>
              <span className="inline-flex items-center gap-2">
                {combo >= 2 && <span className="inline-flex items-center gap-0.5 text-orange-500"><Flame className="w-3.5 h-3.5" />{combo}</span>}
                <span className="text-emerald-600">{isEn ? `Score ${score}` : `Điểm ${score}`}</span>
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-600 h-full transition-all" style={{ width: `${((qIdx + (qResult ? 1 : 0)) / quizQuestions.length) * 100}%` }} />
            </div>

            <div className="grid lg:grid-cols-2 gap-5 lg:gap-8">
              <div className="p-6 lg:p-10 rounded-2xl bg-slate-900 text-white text-center space-y-3 min-h-[160px] lg:min-h-[320px] flex flex-col items-center justify-center">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    currentQ.item.type === 'en-to-vi'
                      ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'
                      : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {currentQ.item.type === 'en-to-vi'
                    ? (isEn ? 'English Idiom' : 'Thành ngữ Anh → Việt')
                    : (isEn ? 'Vietnamese Proverb → English' : 'Tục ngữ Việt → Anh')}
                </span>
                <div className="text-lg lg:text-2xl font-bold leading-relaxed whitespace-pre-line">{currentQ.prompt}</div>
              </div>

              <div className="space-y-4 lg:flex lg:flex-col lg:justify-center">
                <div className="grid gap-2 lg:gap-3">
                  {currentQ.options.map((opt, idx) => {
                    const isAns = normalizeAnswer(opt) === normalizeAnswer(currentQ.answer);
                    const isPicked = qResult && normalizeAnswer(qResult.given) === normalizeAnswer(opt);
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400';
                    if (qResult && isAns) cls = 'bg-emerald-50 border-emerald-400 text-emerald-800';
                    else if (qResult && isPicked) cls = 'bg-red-50 border-red-400 text-red-700';
                    return (
                      <button
                        key={opt}
                        onClick={() => pickOption(opt)}
                        disabled={Boolean(qResult)}
                        className={`px-4 py-3 lg:px-5 lg:py-4 rounded-xl border text-xs lg:text-sm font-semibold text-left transition-all cursor-pointer disabled:cursor-default flex items-center gap-3 ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-500 text-xs font-bold inline-flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {qResult && (
                  <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${qResult.correct ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    <div className="font-bold inline-flex items-center gap-1.5 text-sm">
                      {qResult.correct ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      {qResult.correct ? (isEn ? 'Correct!' : 'Chính xác!') : currentQ.answer}
                    </div>
                    <div className="opacity-90">{isEn ? currentQ.item.noteEn : currentQ.item.noteVi}</div>
                    {currentQ.item.example && <div className="italic opacity-80">"{currentQ.item.example}"</div>}
                  </div>
                )}

                {qResult && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => speakText(currentQ.answer, { rate: 0.9 })}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                      aria-label={isEn ? 'Listen' : 'Nghe'}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={nextQuestion}
                      className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      {qIdx >= quizQuestions.length - 1 ? (isEn ? 'Finish' : 'Hoàn thành') : (isEn ? 'Next' : 'Tiếp theo')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
