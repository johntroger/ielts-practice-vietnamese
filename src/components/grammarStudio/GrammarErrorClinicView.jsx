import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Check,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Stethoscope,
  AlertTriangle,
  Bookmark,
  Lightbulb,
  BookOpen,
  RotateCcw,
  PenLine,
  ListChecks,
  X
} from 'lucide-react';
import { GRAMMAR_CLINIC_CASES, GRAMMAR_CLINIC_CATEGORIES } from '../../data/grammarClinicData';
import { scoreUserRewrite } from '../../utils/rewriteScorer';

function renderHighlightedSentence(sentence, errorSpan, highlightActive) {
  if (!highlightActive || !errorSpan || !sentence.includes(errorSpan)) {
    return <span>{sentence}</span>;
  }
  const idx = sentence.indexOf(errorSpan);
  const before = sentence.slice(0, idx);
  const match = sentence.slice(idx, idx + errorSpan.length);
  const after = sentence.slice(idx + errorSpan.length);
  return (
    <>
      <span>{before}</span>
      <span className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 border-b-2 border-rose-500 font-bold">
        {match}
      </span>
      <span>{after}</span>
    </>
  );
}

export default function GrammarErrorClinicView({
  isEn,
  masteredIds = [],
  onToggleMastered,
  onSaveToNotebook,
  onRecordAttempt,
  onJumpToUnit
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [practiceMode, setPracticeMode] = useState('mcq'); // 'mcq' | 'rewrite'
  const [showHint, setShowHint] = useState(false);

  // MCQ state
  const [selectedOption, setSelectedOption] = useState(null);
  const [isChecked, setIsChecked] = useState(false);

  // Rewrite state
  const [rewriteInput, setRewriteInput] = useState('');
  const [rewriteResult, setRewriteResult] = useState(null);

  const filteredCases = useMemo(() => {
    let list = GRAMMAR_CLINIC_CASES;
    if (selectedCategory !== 'all') {
      list = list.filter(item => item.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(item =>
        item.brokenSentence.toLowerCase().includes(q) ||
        item.correctedSentence.toLowerCase().includes(q) ||
        item.errorTagEn.toLowerCase().includes(q) ||
        item.errorTagVi.toLowerCase().includes(q) ||
        item.goldenRuleEn.toLowerCase().includes(q) ||
        item.goldenRuleVi.toLowerCase().includes(q)
      );
    }
    return list;
  }, [selectedCategory, searchQuery]);

  const currentCase = filteredCases[currentIdx] || filteredCases[0] || null;

  useEffect(() => {
    setCurrentIdx(0);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    setSelectedOption(null);
    setIsChecked(false);
    setShowHint(false);
    setRewriteInput('');
    setRewriteResult(null);
  }, [currentCase?.id, practiceMode]);

  const masteredInClinic = useMemo(() => {
    return GRAMMAR_CLINIC_CASES.filter(c => masteredIds.includes(c.id)).length;
  }, [masteredIds]);

  const handleCheckMcq = () => {
    if (selectedOption === null || !currentCase) return;
    setIsChecked(true);
    setShowHint(true);
    const isCorrect = selectedOption === currentCase.correctIndex;
    if (onRecordAttempt) onRecordAttempt(currentCase.id, isCorrect);
  };

  const handleCheckRewrite = () => {
    if (!currentCase) return;
    const res = scoreUserRewrite(rewriteInput, currentCase.brokenSentence, currentCase.correctedSentence, isEn);
    setRewriteResult(res);
    setShowHint(true);
    if (res.score > 0 && onRecordAttempt) {
      onRecordAttempt(currentCase.id, res.score >= 7);
    }
  };

  const severityMeta = (severity) => {
    if (severity === 'critical') {
      return {
        label: isEn ? 'CRITICAL TRAP' : 'LỖI CHÍ MẠNG',
        cls: 'bg-rose-50 text-rose-700 border-rose-200'
      };
    }
    if (severity === 'high') {
      return {
        label: isEn ? 'HIGH IMPACT' : 'ẢNH HƯỞNG CAO',
        cls: 'bg-amber-50 text-amber-800 border-amber-200'
      };
    }
    return {
      label: isEn ? 'BAND 7.5+ POLISH' : 'NÂNG CẤP BAND 7.5+',
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    };
  };

  const isMastered = currentCase ? masteredIds.includes(currentCase.id) : false;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#f7f5ef]">
      {/* TOP FILTER & SEARCH BAR */}
      <div className="px-4 sm:px-8 py-3.5 bg-[#fffdfa] border-b border-[#e5e9ea] space-y-3 shrink-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-[#004646] truncate">
                {isEn ? 'IELTS Grammar Error Clinic' : 'Phòng Khám Lỗi Sai Ngữ Pháp IELTS'}
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {isEn
                  ? `${masteredInClinic}/${GRAMMAR_CLINIC_CASES.length} high-frequency traps fixed`
                  : `Đã khắc phục ${masteredInClinic}/${GRAMMAR_CLINIC_CASES.length} lỗi ngữ pháp kinh điển`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search error trap or rule...' : 'Tìm lỗi sai hoặc quy tắc...'}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white rounded-xl border border-[#d9e3e4] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#27c4b5] shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mode Switch */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-[#d9e3e4] shrink-0">
              <button
                type="button"
                onClick={() => setPracticeMode('mcq')}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  practiceMode === 'mcq' ? 'bg-[#004646] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Spot & Fix' : 'Trắc nghiệm'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeMode('rewrite')}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  practiceMode === 'rewrite' ? 'bg-[#004646] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Surgery Rewrite' : 'Tự sửa câu'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {GRAMMAR_CLINIC_CATEGORIES.map((cat) => {
            const count = cat.id === 'all'
              ? GRAMMAR_CLINIC_CASES.length
              : GRAMMAR_CLINIC_CASES.filter(c => c.category === cat.id).length;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition border ${
                  isActive
                    ? 'bg-[#004646] text-white border-[#004646] shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border-[#d9e3e4]'
                }`}
              >
                {isEn ? cat.labelEn : cat.labelVi}
                <span className={`ml-1.5 text-[10px] ${isActive ? 'text-[#27c4b5]' : 'text-slate-400'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN CLINIC CASE STAGE */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col justify-between">
        {!currentCase ? (
          <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-3 py-12">
            <p className="text-sm font-bold text-slate-700">
              {isEn ? 'No error cases match your filter.' : 'Không có lỗi ngữ pháp phù hợp với bộ lọc.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#004646] text-white text-xs font-bold cursor-pointer"
            >
              {isEn ? 'Reset Filters' : 'Đặt lại bộ lọc'}
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full space-y-4 sm:space-y-5">
            {/* Case Banner */}
            <div className="bg-white rounded-2xl border border-[#e5e9ea] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg bg-[#004646] text-[#27c4b5]">
                    CASE #{String(currentIdx + 1).padStart(2, '0')}
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${severityMeta(currentCase.severity).cls}`}>
                    {severityMeta(currentCase.severity).label}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    <span>{isEn ? currentCase.bandImpactEn : currentCase.bandImpactVi}</span>
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-800">
                  {isEn ? currentCase.errorTagEn : currentCase.errorTagVi}
                </h3>
              </div>

              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-auto">
                {onSaveToNotebook && (
                  <button
                    type="button"
                    onClick={() => onSaveToNotebook({
                      word: isEn ? currentCase.errorTagEn : currentCase.errorTagVi,
                      meaning: isEn ? currentCase.goldenRuleEn : currentCase.goldenRuleVi,
                      tag: 'Grammar Trap'
                    })}
                    className="p-2 rounded-xl bg-white hover:bg-slate-50 border border-[#d9e3e4] text-slate-600 hover:text-amber-600 transition cursor-pointer"
                    title={isEn ? 'Save rule to notebook' : 'Lưu quy tắc vào sổ tay'}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleMastered && onToggleMastered(currentCase.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-bold text-xs border transition cursor-pointer ${
                    isMastered
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white hover:bg-slate-50 text-slate-600 border-[#d9e3e4]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isMastered ? (isEn ? 'Fixed' : 'Đã nắm vững') : (isEn ? 'Mark Fixed' : 'Đánh dấu đã nắm')}</span>
                </button>
              </div>
            </div>

            {/* Broken Sentence Patient Card */}
            <div className="bg-white rounded-3xl border border-rose-200/80 p-5 sm:p-7 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">
                  {isEn ? 'DIAGNOSE THIS SENTENCE' : 'CHẨN ĐOÁN CÂU BỊ LỖI'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint(prev => !prev)}
                  className="flex items-center space-x-1 text-[11px] font-bold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showHint ? (isEn ? 'Hide Error Highlight' : 'Ẩn vùng lỗi') : (isEn ? 'Highlight Error' : 'Gợi ý vùng lỗi')}</span>
                </button>
              </div>
              <p className="font-serif text-base sm:text-lg text-slate-900 leading-relaxed">
                "{renderHighlightedSentence(currentCase.brokenSentence, currentCase.errorSpan, showHint)}"
              </p>
            </div>

            {/* Practice Mode 1: MCQ */}
            {practiceMode === 'mcq' && (
              <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-7 shadow-xs space-y-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#004646]">
                  {isEn ? 'SELECT THE GRAMMATICALLY ACCURATE CORRECTION' : 'CHỌN CÂU SỬA ĐÚNG CHUẨN CAMBRIDGE'}
                </span>
                <div className="space-y-2.5">
                  {currentCase.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentCase.correctIndex;
                    let cls = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800';
                    if (isChecked) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-400/30';
                      else if (isSelected && !isCorrect) cls = 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-400/30';
                      else cls = 'opacity-45 border-slate-200';
                    } else if (isSelected) {
                      cls = 'bg-[#e6f5f3] border-[#27c4b5] text-[#004646] font-bold ring-2 ring-[#27c4b5]/30';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isChecked}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition cursor-pointer flex items-center justify-between gap-2 ${cls}`}
                      >
                        <div className="flex items-start space-x-2.5">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600 shrink-0 mt-0.5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="font-serif leading-relaxed">{opt}</span>
                        </div>
                        {isChecked && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {isChecked && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {!isChecked && (
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleCheckMcq}
                    className="px-6 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] disabled:opacity-40 text-white font-extrabold text-xs transition cursor-pointer shadow-sm"
                  >
                    {isEn ? 'Verify Fix' : 'Kiểm tra đáp án'}
                  </button>
                )}
              </div>
            )}

            {/* Practice Mode 2: Surgery Rewrite */}
            {practiceMode === 'rewrite' && (
              <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-7 shadow-xs space-y-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#004646]">
                  {isEn ? 'SURGERY REWRITE: FIX THE SENTENCE YOURSELF' : 'TỰ PHẪU THUẬT & VIẾT LẠI CÂU ĐÚNG'}
                </span>
                <textarea
                  rows={3}
                  value={rewriteInput}
                  onChange={(e) => setRewriteInput(e.target.value)}
                  placeholder={isEn ? 'Type the corrected sentence here...' : 'Nhập câu đã sửa lỗi tại đây...'}
                  className="w-full p-3.5 rounded-2xl border border-[#d9e3e4] bg-[#fffdfa] text-sm font-serif text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#27c4b5] focus:ring-2 focus:ring-[#27c4b5]/20 resize-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckRewrite}
                    className="px-5 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] text-white font-extrabold text-xs transition cursor-pointer shadow-sm"
                  >
                    {isEn ? 'Grade My Fix' : 'Chấm câu sửa'}
                  </button>
                  {(rewriteInput || rewriteResult) && (
                    <button
                      type="button"
                      onClick={() => {
                        setRewriteInput('');
                        setRewriteResult(null);
                      }}
                      className="px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reset' : 'Làm lại'}</span>
                    </button>
                  )}
                </div>

                {rewriteResult && (
                  <div className={`p-4 rounded-2xl border space-y-1.5 ${
                    rewriteResult.color === 'emerald'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : rewriteResult.color === 'blue'
                      ? 'bg-sky-50 border-sky-300 text-sky-950'
                      : rewriteResult.color === 'red'
                      ? 'bg-rose-50 border-rose-300 text-rose-950'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-black">
                      <span>{rewriteResult.score}/10 — {isEn ? 'Surgery Score' : 'Điểm sửa câu'}</span>
                      <span>{isEn ? `Alignment: ${rewriteResult.similarity}%` : `Độ sát mẫu: ${rewriteResult.similarity}%`}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium">{rewriteResult.message}</p>
                  </div>
                )}
              </div>
            )}

            {/* Examiner Verdict Card (shown after checking) */}
            {(isChecked || rewriteResult) && (
              <div className="p-5 sm:p-6 rounded-3xl bg-[#e6f5f3] border border-[#27c4b5] space-y-3 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#004646]">
                    {isEn ? 'GOLDEN RULE TO REMEMBER' : 'QUY TẮC VÀNG GHI NHỚ'}
                  </span>
                  <div className="p-3 rounded-xl bg-white/90 border border-[#27c4b5]/40 font-mono text-xs sm:text-sm font-bold text-[#004646]">
                    {isEn ? currentCase.goldenRuleEn : currentCase.goldenRuleVi}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    {isEn ? 'CLEAN CORRECTED SENTENCE' : 'CÂU SỬA CHUẨN MỰC'}
                  </span>
                  <p className="font-serif text-sm sm:text-base font-bold text-[#003838]">
                    "{currentCase.correctedSentence}"
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong className="text-[#004646]">{isEn ? 'Examiner Explanation: ' : 'Giải thích giám khảo: '}</strong>
                  {isEn ? currentCase.explanationEn : currentCase.explanationVi}
                </p>

                {currentCase.relatedUnitId && onJumpToUnit && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onJumpToUnit(currentCase.relatedUnitId)}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs font-extrabold transition cursor-pointer shadow-sm"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#27c4b5]" />
                      <span>{isEn ? 'Study Full Grammar Unit →' : 'Học chuyên sâu bài gốc →'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* BOTTOM NAVIGATION */}
        {filteredCases.length > 0 && (
          <div className="max-w-3xl mx-auto w-full pt-5 mt-5 border-t border-[#e5e9ea] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-30 border border-[#d9e3e4] text-xs font-bold text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isEn ? 'Previous Case' : 'Ca trước'}</span>
            </button>

            <span className="text-xs font-bold text-slate-500 px-3 py-1 rounded-lg bg-white border border-[#e5e9ea]">
              {currentIdx + 1} / {filteredCases.length}
            </span>

            <button
              type="button"
              onClick={() => setCurrentIdx(prev => (prev < filteredCases.length - 1 ? prev + 1 : 0))}
              className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs font-extrabold cursor-pointer shadow-xs"
            >
              <span>{isEn ? 'Next Case' : 'Ca tiếp theo'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
