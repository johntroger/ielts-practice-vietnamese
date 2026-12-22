import React, { useState, useMemo } from 'react';
import {
  Zap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Target,
  Flame,
  BookOpen
} from 'lucide-react';
import { IELTS_GRAMMAR_PACK } from '../../data/vocabGrammarSpellingData';
import { GRAMMAR_CLINIC_CASES } from '../../data/grammarClinicData';
import { getLocalizedGrammarItem } from '../../utils/vocabLocalization';
import { safeSetRaw } from '../../utils/storageService.js';

const STORAGE_KEY = 'ielts_grammar_diagnostic_v1';

function loadLastDiagnostic() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestionPool(preset, isEn) {
  const curriculumQuestions = IELTS_GRAMMAR_PACK
    .filter(item => item.drills?.[0]?.options?.length >= 2)
    .map(item => {
      const loc = getLocalizedGrammarItem(item, isEn);
      const drill = loc.drills?.[0] || item.drills[0];
      return {
        id: `diag-cur-${item.id}`,
        source: 'curriculum',
        unitId: item.id,
        bandLevel: item.bandLevel || '6.5',
        categoryKey: item.id.startsWith('gr-col-') ? 'collins' : 'core-gra',
        categoryLabelEn: item.id.startsWith('gr-col-') ? `Collins Unit ${item.unit}` : 'Core Band GRA',
        categoryLabelVi: item.id.startsWith('gr-col-') ? `Collins Unit ${item.unit}` : 'Trọng tâm Band GRA',
        prompt: isEn ? (drill.question || loc.prompt) : (drill.questionVi || drill.question || item.prompt),
        options: drill.options,
        correctIndex: drill.correctIndex ?? 0,
        explanationEn: drill.explanationEn || drill.explanation || loc.rationale,
        explanationVi: drill.explanation || item.rationale,
        titleEn: loc.title,
        titleVi: item.title
      };
    });

  const clinicQuestions = GRAMMAR_CLINIC_CASES.map(c => ({
    id: `diag-cli-${c.id}`,
    source: 'clinic',
    unitId: c.relatedUnitId || null,
    bandLevel: c.severity === 'critical' ? '5.5' : c.severity === 'high' ? '6.5' : '7.5',
    categoryKey: c.category,
    categoryLabelEn: c.errorTagEn,
    categoryLabelVi: c.errorTagVi,
    prompt: isEn
      ? `Spot and fix the error: "${c.brokenSentence}"`
      : `Tìm và chọn câu sửa đúng cho: "${c.brokenSentence}"`,
    options: c.options,
    correctIndex: c.correctIndex,
    explanationEn: c.explanationEn,
    explanationVi: c.explanationVi,
    titleEn: c.errorTagEn,
    titleVi: c.errorTagVi
  }));

  let pool = [...curriculumQuestions, ...clinicQuestions];
  if (preset === 'band-5.5') {
    pool = pool.filter(q => q.bandLevel === '5.5' || q.bandLevel === '6.0');
  } else if (preset === 'band-6.5') {
    pool = pool.filter(q => q.bandLevel === '6.0' || q.bandLevel === '6.5');
  } else if (preset === 'band-7.5') {
    pool = pool.filter(q => q.bandLevel === '7.0' || q.bandLevel === '7.5');
  }

  // Ensure at least 10 questions by falling back to full pool if filtered too small
  if (pool.length < 10) {
    const rest = [...curriculumQuestions, ...clinicQuestions].filter(q => !pool.some(p => p.id === q.id));
    pool = [...pool, ...shuffleArray(rest)];
  }

  return shuffleArray(pool).slice(0, 10);
}

function estimateGraBand(correctCount, totalCount, preset) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  let base = 5.0;
  if (pct >= 0.9) base = 8.0;
  else if (pct >= 0.8) base = 7.5;
  else if (pct >= 0.7) base = 7.0;
  else if (pct >= 0.6) base = 6.5;
  else if (pct >= 0.5) base = 6.0;
  else if (pct >= 0.35) base = 5.5;
  else base = 5.0;

  if (preset === 'band-5.5' && base > 6.5) return 6.5;
  if (preset === 'band-6.5' && base > 7.5) return 7.5;
  return base;
}

export default function GrammarDiagnosticView({
  isEn,
  onJumpToUnit,
  onOpenClinic,
  onRecordAttempt
}) {
  const [stage, setStage] = useState('intro'); // 'intro' | 'quiz' | 'report'
  const [preset, setPreset] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastResult, setLastResult] = useState(() => loadLastDiagnostic());

  const presets = [
    {
      id: 'all',
      title: isEn ? 'Full Diagnostic (All Bands)' : 'Kiểm tra tổng hợp (Mọi Band)',
      desc: isEn ? 'Balanced mix across Band 5.5–8.0+ GRA traps & Collins units' : 'Cân bằng lỗi nền tảng Band 5.5–8.0+ và kiến trúc Collins'
    },
    {
      id: 'band-5.5',
      title: isEn ? 'Band 5.5–6.0 Foundation' : 'Nền tảng Band 5.5–6.0',
      desc: isEn ? 'Comma splices, subject–verb agreement, basic tenses' : 'Phẩy ghép câu, hòa hợp C–V, chia thì cơ bản'
    },
    {
      id: 'band-6.5',
      title: isEn ? 'Band 6.5 Core Control' : 'Cốt lõi Band 6.5',
      desc: isEn ? 'Complex clauses, passive voice, articles & modals' : 'Câu phức, bị động, mạo từ & động từ khuyết thiếu'
    },
    {
      id: 'band-7.5',
      title: isEn ? 'Band 7.5+ Advanced' : 'Nâng cao Band 7.5+',
      desc: isEn ? 'Inversion, nominalization, conditionals & hedging' : 'Đảo ngữ, danh từ hóa, điều kiện & hedging'
    }
  ];

  const handleStart = (chosenPreset = preset) => {
    const built = buildQuestionPool(chosenPreset, isEn);
    setPreset(chosenPreset);
    setQuestions(built);
    setQIdx(0);
    setSelectedChoice(null);
    setIsAnswered(false);
    setAnswers([]);
    setStreak(0);
    setBestStreak(0);
    setStage('quiz');
  };

  const currentQuestion = questions[qIdx];

  const handleSelectAnswer = (idx) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedChoice(idx);
    setIsAnswered(true);
    const isCorrect = idx === currentQuestion.correctIndex;
    const nextStreak = isCorrect ? streak + 1 : 0;
    setStreak(nextStreak);
    if (nextStreak > bestStreak) setBestStreak(nextStreak);
    setAnswers(prev => [...prev, { question: currentQuestion, chosen: idx, isCorrect }]);
    if (onRecordAttempt && currentQuestion.unitId) {
      onRecordAttempt(currentQuestion.unitId, isCorrect);
    }
  };

  const handleNextQuestion = () => {
    if (qIdx < questions.length - 1) {
      setQIdx(prev => prev + 1);
      setSelectedChoice(null);
      setIsAnswered(false);
    } else {
      const correctCount = answers.filter(a => a.isCorrect).length;
      const estimatedBand = estimateGraBand(correctCount, questions.length, preset);
      const summary = {
        date: new Date().toISOString(),
        preset,
        correctCount,
        totalCount: questions.length,
        accuracy: Math.round((correctCount / questions.length) * 100),
        estimatedBand,
        bestStreak
      };
      setLastResult(summary);
      try {
        safeSetRaw(STORAGE_KEY, JSON.stringify(summary));
      } catch (e) {}
      setStage('report');
    }
  };

  const reportData = useMemo(() => {
    if (stage !== 'report') return null;
    const correctCount = answers.filter(a => a.isCorrect).length;
    const totalCount = answers.length || 1;
    const accuracy = Math.round((correctCount / totalCount) * 100);
    const estimatedBand = estimateGraBand(correctCount, totalCount, preset);

    const catMap = {};
    answers.forEach(a => {
      const key = a.question.categoryKey;
      const label = isEn ? a.question.categoryLabelEn : a.question.categoryLabelVi;
      if (!catMap[key]) catMap[key] = { label, correct: 0, total: 0 };
      catMap[key].total += 1;
      if (a.isCorrect) catMap[key].correct += 1;
    });

    const missed = answers.filter(a => !a.isCorrect);

    return {
      correctCount,
      totalCount,
      accuracy,
      estimatedBand,
      breakdown: Object.values(catMap).sort((a, b) => (a.correct / a.total) - (b.correct / b.total)),
      missed
    };
  }, [stage, answers, preset, isEn]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7f5ef] p-4 sm:p-8">
      {/* INTRO SCREEN */}
      {stage === 'intro' && (
        <div className="max-w-3xl mx-auto space-y-6 py-2 sm:py-6">
          <div className="bg-[#004646] text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-lg">
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full border border-white/10 pointer-events-none" />
            <div className="relative z-10 space-y-3">
              <span className="inline-flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-widest text-[#27c4b5] bg-white/10 px-3 py-1 rounded-full">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{isEn ? '10-QUESTION GRA ASSESSMENT' : 'ĐÁNH GIÁ NHANH 10 CÂU GRA'}</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                {isEn ? 'Grammar Band Diagnostic' : 'Kiểm Tra Trình Độ Ngữ Pháp GRA'}
              </h2>
              <p className="text-sm text-teal-100/85 max-w-xl leading-relaxed">
                {isEn
                  ? 'Pinpoint exact grammatical weaknesses holding back your IELTS Writing & Speaking score. Receive an estimated GRA Band and a personalized unit study plan in under 3 minutes.'
                  : 'Xác định chính xác lỗ hổng ngữ pháp đang kéo điểm Writing & Speaking của bạn. Nhận ước lượng Band GRA cùng lộ trình ôn từng bài cụ thể chỉ trong 3 phút.'}
              </p>

              {lastResult && (
                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                  <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center space-x-2">
                    <Trophy className="w-4 h-4 text-amber-300" />
                    <span>
                      {isEn ? 'Last Result:' : 'Lần kiểm tra gần nhất:'}{' '}
                      <strong className="text-[#27c4b5]">Band {Number(lastResult.estimatedBand).toFixed(1)}</strong>{' '}
                      ({lastResult.accuracy}%)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              {isEn ? 'Select Diagnostic Level' : 'Chọn cấp độ kiểm tra'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {presets.map(p => {
                const isActive = preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreset(p.id)}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      isActive
                        ? 'bg-[#e6f5f3] border-[#27c4b5] shadow-xs ring-2 ring-[#27c4b5]/25'
                        : 'bg-white border-[#e5e9ea] hover:border-[#27c4b5]/50'
                    }`}
                  >
                    <p className={`text-sm font-extrabold ${isActive ? 'text-[#004646]' : 'text-slate-800'}`}>
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{p.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => handleStart(preset)}
              className="px-8 py-3.5 rounded-2xl bg-[#004646] hover:bg-[#003838] text-white font-black text-sm transition cursor-pointer shadow-md flex items-center space-x-2"
            >
              <Zap className="w-4 h-4 text-[#27c4b5] fill-current" />
              <span>{isEn ? 'Start 10-Question Diagnostic' : 'Bắt đầu kiểm tra 10 câu'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE QUIZ SCREEN */}
      {stage === 'quiz' && currentQuestion && (
        <div className="max-w-3xl mx-auto space-y-5 py-2">
          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#004646] text-[#27c4b5] font-black">
                  Q{qIdx + 1} / {questions.length}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px]">
                  {isEn ? currentQuestion.categoryLabelEn : currentQuestion.categoryLabelVi}
                </span>
              </div>
              {streak > 0 && (
                <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-black">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-current" />
                  <span>{streak}</span>
                </span>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-[#27c4b5] transition-all duration-300"
                style={{ width: `${Math.round(((qIdx + (isAnswered ? 1 : 0)) / questions.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-7 shadow-xs space-y-5">
            <p className="font-serif text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
              {currentQuestion.prompt}
            </p>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedChoice === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                let cls = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800';
                if (isAnswered) {
                  if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-400/30';
                  else if (isSelected && !isCorrect) cls = 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-400/30';
                  else cls = 'opacity-45 border-slate-200';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectAnswer(idx)}
                    className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition cursor-pointer flex items-center justify-between gap-2 ${cls}`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600 shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="font-serif leading-relaxed">{opt}</span>
                    </div>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="space-y-4 pt-1">
                <div className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed ${
                  selectedChoice === currentQuestion.correctIndex
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}>
                  <p className="font-extrabold mb-1">
                    {selectedChoice === currentQuestion.correctIndex
                      ? (isEn ? 'Correct!' : 'Chính xác!')
                      : (isEn ? 'Not quite — Review the rule:' : 'Chưa đúng — Xem lại quy tắc:')}
                  </p>
                  <p>{isEn ? currentQuestion.explanationEn : currentQuestion.explanationVi}</p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-6 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] text-white font-extrabold text-xs transition cursor-pointer shadow-sm flex items-center space-x-1.5"
                  >
                    <span>
                      {qIdx < questions.length - 1
                        ? (isEn ? 'Next Question' : 'Câu tiếp theo')
                        : (isEn ? 'View Diagnostic Report' : 'Xem báo cáo Band GRA')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DIAGNOSTIC REPORT SCREEN */}
      {stage === 'report' && reportData && (
        <div className="max-w-3xl mx-auto space-y-6 py-2">
          {/* Score Hero */}
          <div className="bg-[#004646] text-white rounded-3xl p-6 sm:p-8 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="sm:col-span-2 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#27c4b5]">
                {isEn ? 'DIAGNOSTIC COMPLETE' : 'HOÀN THÀNH ĐÁNH GIÁ'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                {isEn ? `Estimated GRA Readiness: Band ${reportData.estimatedBand.toFixed(1)}` : `Ước lượng GRA: Band ${reportData.estimatedBand.toFixed(1)}`}
              </h2>
              <p className="text-xs sm:text-sm text-teal-100/85">
                {isEn
                  ? `You answered ${reportData.correctCount}/${reportData.totalCount} correctly (${reportData.accuracy}% accuracy) with a best streak of ${bestStreak}.`
                  : `Bạn trả lời đúng ${reportData.correctCount}/${reportData.totalCount} câu (${reportData.accuracy}% chính xác), chuỗi đúng cao nhất: ${bestStreak}.`}
              </p>
            </div>
            <div className="flex sm:justify-end">
              <div className="w-24 h-24 rounded-3xl bg-white/10 border border-[#27c4b5]/50 flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold uppercase text-teal-200">GRA</span>
                <span className="text-3xl font-black text-[#27c4b5]">{reportData.estimatedBand.toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-black text-[#004646] flex items-center space-x-2">
              <Target className="w-4 h-4 text-[#27c4b5]" />
              <span>{isEn ? 'Accuracy by Grammar Category' : 'Độ chính xác theo nhóm kiến thức'}</span>
            </h3>
            <div className="space-y-3">
              {reportData.breakdown.map((row, idx) => {
                const pct = Math.round((row.correct / row.total) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 truncate pr-2">{row.label}</span>
                      <span className={pct >= 80 ? 'text-emerald-700' : pct >= 50 ? 'text-amber-700' : 'text-rose-700'}>
                        {row.correct}/{row.total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full transition-all ${pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-400' : 'bg-rose-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personalized Action Plan */}
          {reportData.missed.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-6 space-y-3 shadow-xs">
              <h3 className="text-sm font-black text-[#004646]">
                {isEn ? `Recommended Study Plan (${reportData.missed.length} Priority Fixes)` : `Lộ trình ưu tiên ôn tập (${reportData.missed.length} điểm yếu)`}
              </h3>
              <div className="space-y-2.5">
                {reportData.missed.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-800 truncate">
                        {isEn ? item.question.titleEn : item.question.titleVi}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {isEn ? item.question.explanationEn : item.question.explanationVi}
                      </p>
                    </div>
                    {item.question.unitId && onJumpToUnit ? (
                      <button
                        type="button"
                        onClick={() => onJumpToUnit(item.question.unitId)}
                        className="shrink-0 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs font-bold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#27c4b5]" />
                        <span>{isEn ? 'Practice This Unit →' : 'Học bài này →'}</span>
                      </button>
                    ) : onOpenClinic ? (
                      <button
                        type="button"
                        onClick={onOpenClinic}
                        className="shrink-0 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <span>{isEn ? 'Open Error Clinic →' : 'Mở Phòng khám lỗi →'}</span>
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleStart(preset)}
              className="px-6 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] text-white font-extrabold text-xs cursor-pointer shadow-sm flex items-center space-x-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isEn ? 'Retake Diagnostic' : 'Làm lại bài kiểm tra'}</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('intro')}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-[#d9e3e4] text-slate-700 font-bold text-xs cursor-pointer"
            >
              {isEn ? 'Change Difficulty Level' : 'Đổi cấp độ'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
