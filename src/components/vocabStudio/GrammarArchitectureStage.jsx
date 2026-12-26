import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Bookmark,
  Check,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  PenLine,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { getLocalizedGrammarItem, getLocalizedGrammarPrompt } from '../../utils/vocabLocalization';
import { scoreUserRewrite } from '../../utils/rewriteScorer';
import { analyzeGrammarSignals } from '../../utils/grammarFormulaChecker';
import QuickJumpDropdown from './QuickJumpDropdown';

export default function GrammarArchitectureStage({
  isEn,
  grammarItem,
  currentIndex,
  totalItems,
  allItems = [],
  onSelectIndex,
  masteredIds = [],
  onPrev,
  onNext,
  isMastered,
  onToggleMastered,
  onSaveToNotebook,
  onRecordAttempt
}) {
  if (!grammarItem) return null;

  const loc = getLocalizedGrammarItem(grammarItem, isEn);
  const drillsList = (loc.drills && loc.drills.length > 0) ? loc.drills : (grammarItem.drills || []);
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const currentDrill = drillsList[activeDrillIdx] || drillsList[0] || null;
  const drillPromptText = isEn
    ? getLocalizedGrammarPrompt(currentDrill?.question || loc.prompt, loc.title, true)
    : (currentDrill?.questionVi || currentDrill?.question || loc.prompt);

  const [activePhase, setActivePhase] = useState('blueprint');
  const [selectedDrillChoice, setSelectedDrillChoice] = useState(null);
  const [isDrillChecked, setIsDrillChecked] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);

  // Phase 3: Active Sentence Upgrade Lab state
  const [userSentence, setUserSentence] = useState('');
  const [labResult, setLabResult] = useState(null);
  const [labSignals, setLabSignals] = useState([]);
  const [showLabModel, setShowLabModel] = useState(false);

  const firstDrill = drillsList[0] || null;
  const labBaseSentence = firstDrill?.origin || grammarItem.testInput || loc.basicSentence || '';
  const labModelAnswer = firstDrill?.correctPattern || loc.band8Sentence || loc.modelAnswer || '';

  useEffect(() => {
    setActiveDrillIdx(0);
    setSelectedDrillChoice(null);
    setIsDrillChecked(false);
    setUserSentence('');
    setLabResult(null);
    setLabSignals([]);
    setShowLabModel(false);
  }, [grammarItem.id]);

  const handleSwitchDrill = (idx) => {
    setActiveDrillIdx(idx);
    setSelectedDrillChoice(null);
    setIsDrillChecked(false);
  };

  const handleCheckLab = () => {
    const result = scoreUserRewrite(userSentence, labBaseSentence, labModelAnswer, isEn);
    const signals = analyzeGrammarSignals(grammarItem, userSentence, isEn);
    setLabResult(result);
    setLabSignals(signals);
    if (result.score > 0 && onRecordAttempt) {
      onRecordAttempt(grammarItem.id, result.score >= 7);
    }
  };

  const handleResetLab = () => {
    setUserSentence('');
    setLabResult(null);
    setLabSignals([]);
    setShowLabModel(false);
  };

  // Derive high-yield IELTS context tags for Phase 1
  const contextTags = (() => {
    const raw = `${loc.title || ''} ${loc.topic || ''} ${loc.rationale || ''}`.toLowerCase();
    const tags = [];
    if (/task 1|chart|trend|proportion|future|narrative|process|comparative/.test(raw)) {
      tags.push({ id: 't1', label: 'Writing Task 1', cls: 'bg-sky-50 text-sky-700 border-sky-200' });
    }
    if (/task 2|argument|essay|nominal|inversion|cleft|hedging|cohesion|paragraph|concession|passive/.test(raw) || tags.length === 0) {
      tags.push({ id: 't2', label: 'Writing Task 2', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' });
    }
    if (/speaking|used to|would|narrative|conditional|modal|part 1|part 2|part 3|continuous/.test(raw)) {
      tags.push({ id: 'sp', label: 'Speaking Part 2–3', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' });
    }
    return tags;
  })();

  const handlePlayAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const sentenceToRead = loc.band8Sentence || loc.modelAnswer || loc.title;
      const utterance = new SpeechSynthesisUtterance(sentenceToRead);
      utterance.lang = 'en-GB';
      utterance.rate = 0.88;
      setIsAudioPlaying(true);
      utterance.onend = () => setIsAudioPlaying(false);
      utterance.onerror = () => setIsAudioPlaying(false);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsAudioPlaying(false);
    }
  };

  const handleCheckDrill = () => {
    if (selectedDrillChoice === null) return;
    setIsDrillChecked(true);
    const isCorrect = selectedDrillChoice === (currentDrill?.correctIndex ?? 0);
    if (onRecordAttempt) onRecordAttempt(grammarItem.id, isCorrect);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 flex flex-col justify-between">
      <div className="max-w-3xl mx-auto w-full space-y-4 sm:space-y-6">
        {/* UNIT OVERVIEW BANNER */}
        <div className="bg-white rounded-2xl border border-[#e5e9ea] p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs relative">
          <div className="flex items-start sm:items-center space-x-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setIsQuickJumpOpen(prev => !prev)}
              className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-[#004646] hover:bg-[#003838] text-[#27c4b5] font-black text-[11px] sm:text-xs tracking-wider shrink-0 mt-0.5 sm:mt-0 flex items-center space-x-1 cursor-pointer transition-colors shadow-xs"
              title={isEn ? "Select grammar rule" : "Chọn bài học nhanh"}
            >
              <span>RULE #{String(currentIndex + 1).padStart(2, '0')}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-[#27c4b5] transition-transform duration-200 ${isQuickJumpOpen ? 'rotate-180' : ''}`} />
            </button>

            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setIsQuickJumpOpen(prev => !prev)}
                className="text-left group cursor-pointer block w-full"
                title={isEn ? "Select grammar rule" : "Chọn bài học nhanh"}
              >
                <div className="flex items-center flex-wrap gap-1.5">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800 leading-snug group-hover:text-[#004646] transition-colors flex items-center space-x-1">
                    <span>{loc.title}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-[#004646] shrink-0 transition-transform duration-200 ${isQuickJumpOpen ? 'rotate-180' : ''}`} />
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0 whitespace-nowrap">
                    {loc.bandTarget || `Band ${loc.bandLevel || '7.0+'}`}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 group-hover:text-[#004646] transition-colors flex items-center space-x-1">
                  <span>{isEn ? `${totalItems} Cambridge architectures` : `${totalItems} kiến trúc ngữ pháp`}</span>
                  <span className="text-[#27c4b5] font-bold">• {isEn ? 'Click to jump' : 'Bấm để chọn bài'}</span>
                </p>
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handlePlayAudio}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-xs border transition cursor-pointer shadow-2xs ${
                isAudioPlaying
                  ? 'bg-[#27c4b5] text-[#003838] border-[#27c4b5] animate-pulse'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-[#d9e3e4]'
              }`}
            >
              <Volume2 className="w-4 h-4 text-[#004646]" />
              <span className="hidden sm:inline">{isEn ? 'Listen Model' : 'Phát âm'}</span>
            </button>

            {onSaveToNotebook && (
              <button
                type="button"
                onClick={() => onSaveToNotebook({
                  word: loc.title,
                  meaning: loc.rationale || loc.formula,
                  tag: 'Grammar Rule'
                })}
                className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-slate-50 border border-[#d9e3e4] text-slate-600 hover:text-amber-600 transition cursor-pointer shadow-2xs"
                title={isEn ? "Save to notebook" : "Lưu vào sổ tay"}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleMastered(grammarItem.id)}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-xs border transition cursor-pointer shadow-2xs ${
                isMastered
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border-[#d9e3e4]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isMastered ? (isEn ? 'Mastered' : 'Đã thuộc') : (isEn ? 'Mark Mastered' : 'Chưa thuộc')}</span>
            </button>
          </div>

          {/* Quick Jump Dropdown Menu */}
          {isQuickJumpOpen && (
            <QuickJumpDropdown
              isOpen={isQuickJumpOpen}
              onClose={() => setIsQuickJumpOpen(false)}
              items={allItems}
              currentIndex={currentIndex}
              onSelectIndex={(idx) => {
                if (onSelectIndex) onSelectIndex(idx);
                setIsQuickJumpOpen(false);
              }}
              masteredIds={masteredIds}
              isEn={isEn}
              type="grammar"
            />
          )}
        </div>

        {/* THREE-PHASE SELECTOR */}
        <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-2xl border border-[#e5e9ea] shadow-2xs">
          <button
            type="button"
            onClick={() => setActivePhase('blueprint')}
            className={`py-2 px-1.5 sm:px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1 sm:space-x-1.5 min-h-[40px] ${
              activePhase === 'blueprint'
                ? 'bg-[#004646] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-black/10">01</span>
            <span className="truncate">{isEn ? 'Blueprint' : 'Công thức'}</span>
            <span className="hidden md:inline">{isEn ? ' Architecture' : ' kiến trúc'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePhase('drill')}
            className={`py-2 px-1.5 sm:px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1 sm:space-x-1.5 min-h-[40px] ${
              activePhase === 'drill'
                ? 'bg-[#004646] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-black/10">02</span>
            <span className="truncate">{isEn ? 'Practice Drill' : 'Bài tập'}</span>
            <span className="hidden md:inline">{isEn ? ' MCQ' : ' trắc nghiệm'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePhase('lab')}
            className={`py-2 px-1.5 sm:px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-1 sm:space-x-1.5 min-h-[40px] ${
              activePhase === 'lab'
                ? 'bg-[#004646] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-black/10">03</span>
            <span className="truncate">{isEn ? 'Upgrade Lab' : 'Viết nâng Band'}</span>
          </button>
        </div>

        {/* PHASE 1: BLUEPRINT */}
        {activePhase === 'blueprint' && (
          <div className="space-y-3.5 sm:space-y-4">
            {/* Examiner Context Tag Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                {isEn ? 'High-Yield For:' : 'Ứng dụng trọng tâm:'}
              </span>
              {contextTags.map(tag => (
                <span key={tag.id} className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${tag.cls}`}>
                  {tag.label}
                </span>
              ))}
              {loc.topic && (
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {loc.topic}
                </span>
              )}
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#e5e9ea] p-4 sm:p-7 shadow-xs space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                {isEn ? 'MATHEMATICAL GRAMMAR FORMULA' : 'CÔNG THỨC KIẾN TRÚC TOÁN HỌC'}
              </span>
              <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-indigo-50/70 border border-indigo-200/80 font-mono text-xs sm:text-base font-bold text-indigo-950 overflow-x-auto leading-relaxed">
                {loc.formula}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                {loc.rationale}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  {isEn ? 'Band 6.0 Basic Sentence' : 'Câu cơ bản Band 6.0'}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 font-serif leading-relaxed pt-1">
                  "{loc.basicSentence}"
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#e6f5f3] border border-[#27c4b5] shadow-2xs space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[#004646] text-white">
                  {isEn ? 'Band 8.0+ Academic Upgrade' : 'Nâng cấp Band 8.0+'}
                </span>
                <p className="text-xs sm:text-sm text-[#003838] font-serif font-bold leading-relaxed pt-1">
                  "{loc.band8Sentence || loc.modelAnswer}"
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActivePhase('lab')}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#e6f5f3] border border-[#d9e3e4] hover:border-[#27c4b5] text-xs font-extrabold text-[#004646] transition cursor-pointer shadow-2xs"
              >
                <PenLine className="w-3.5 h-3.5 text-[#27c4b5]" />
                <span>{isEn ? 'Try Active Upgrade Lab →' : 'Thử viết nâng Band ngay →'}</span>
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: DRILL */}
        {activePhase === 'drill' && (
          <div className="bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#004646]">
                {isEn ? 'TASK 2 SENTENCE TRANSFORMATION' : 'BÀI TẬP CHUYỂN CÂU NÂNG BAND'}
              </span>

              {drillsList.length > 1 && (
                <div className="flex items-center space-x-1 bg-[#f7f5ef] p-1 rounded-xl border border-[#d9e3e4]">
                  {drillsList.map((_, dIdx) => (
                    <button
                      key={dIdx}
                      type="button"
                      onClick={() => handleSwitchDrill(dIdx)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                        activeDrillIdx === dIdx
                          ? 'bg-[#004646] text-white shadow-2xs'
                          : 'text-slate-600 hover:bg-white'
                      }`}
                    >
                      {isEn ? `Drill ${dIdx + 1}` : `Câu ${dIdx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {currentDrill && currentDrill.options && currentDrill.options.length > 0 ? (
              <div className="space-y-4">
                <p className="font-serif text-sm sm:text-base text-slate-800 font-semibold leading-relaxed">
                  {drillPromptText}
                </p>

                <div className="space-y-2.5">
                  {currentDrill.options.map((opt, oIdx) => {
                    const isSelected = selectedDrillChoice === oIdx;
                    const isCorrect = oIdx === currentDrill.correctIndex;

                    let optStyle = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800';
                    if (isDrillChecked) {
                      if (isCorrect) {
                        optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-400/30 font-bold';
                      } else if (isSelected && !isCorrect) {
                        optStyle = 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-400/30';
                      } else {
                        optStyle = 'opacity-40 border-slate-200';
                      }
                    } else if (isSelected) {
                      optStyle = 'bg-[#e6f5f3] border-[#27c4b5] text-[#004646] ring-2 ring-[#27c4b5]/30 font-bold';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={isDrillChecked}
                        onClick={() => setSelectedDrillChoice(oIdx)}
                        className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition cursor-pointer shadow-2xs flex items-center justify-between ${optStyle}`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {isDrillChecked && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                        {isDrillChecked && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>

                {!isDrillChecked ? (
                  <button
                    type="button"
                    onClick={handleCheckDrill}
                    disabled={selectedDrillChoice === null}
                    className="px-6 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] disabled:opacity-40 text-white font-extrabold text-xs transition cursor-pointer shadow-md"
                  >
                    {isEn ? 'Check Transformation' : 'Kiểm tra câu viết'}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-1">
                      <p className="font-bold">{isEn ? 'Examiner Rationale:' : 'Phân tích của giám khảo:'}</p>
                      <p>{(isEn ? currentDrill.explanationEn : currentDrill.explanation) || currentDrill.explanation || loc.rationale}</p>
                    </div>
                    {drillsList.length > 1 && activeDrillIdx < drillsList.length - 1 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleSwitchDrill(activeDrillIdx + 1)}
                          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs font-extrabold cursor-pointer shadow-xs"
                        >
                          <span>{isEn ? `Next Drill (${activeDrillIdx + 2}/${drillsList.length})` : `Câu tiếp theo (${activeDrillIdx + 2}/${drillsList.length})`}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : currentDrill?.origin ? (
              <div className="space-y-4">
                <p className="font-serif text-sm sm:text-base text-slate-800 font-semibold leading-relaxed">
                  {drillPromptText}
                </p>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                  <span className="text-[10px] font-black uppercase text-amber-800">
                    {isEn ? 'ORIGINAL BASIC SENTENCE' : 'CÂU GỐC CẦN NÂNG CẤP'}
                  </span>
                  <p className="text-xs sm:text-sm font-serif italic text-slate-800">
                    "{currentDrill.origin}"
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#e6f5f3] border border-[#27c4b5] space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#004646]">
                    {isEn ? 'UPGRADED ACADEMIC PATTERN' : 'MẪU CÂU HỌC THUẬT CHUẨN MỰC'}
                  </span>
                  <p className="text-xs sm:text-sm font-serif font-bold text-[#003838]">
                    "{currentDrill.correctPattern}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#f7f5ef] border border-slate-200 text-center text-xs text-slate-600 space-y-2">
                <p className="font-bold">{loc.modelAnswer}</p>
                <p>{isEn ? 'Apply this sentence structure to your next Writing Task 2 essay.' : 'Áp dụng mẫu câu này vào bài viết Task 2 tiếp theo của bạn.'}</p>
              </div>
            )}
          </div>
        )}
        {/* PHASE 3: ACTIVE SENTENCE UPGRADE LAB */}
        {activePhase === 'lab' && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#e5e9ea] p-4 sm:p-7 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#004646] flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#27c4b5]" />
                <span>{isEn ? 'ACTIVE SENTENCE UPGRADE LAB' : 'PHÒNG LAB VIẾT CÂU NÂNG BAND'}</span>
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {isEn ? 'Instant Offline Scoring' : 'Chấm điểm tự động tức thì'}
              </span>
            </div>

            {/* Target Formula Reminder Chip */}
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 text-xs font-mono font-bold text-indigo-950 overflow-x-auto">
              <span className="text-[10px] font-sans uppercase tracking-wider text-indigo-600 block mb-0.5">
                {isEn ? 'Target Formula Reminder' : 'Công thức cần áp dụng'}
              </span>
              {loc.formula}
            </div>

            {/* Source Sentence to Upgrade */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1">
              <span className="text-[10px] font-black uppercase text-amber-800">
                {isEn ? 'ORIGINAL SENTENCE TO UPGRADE' : 'CÂU GỐC CẦN SỬA / NÂNG CẤP'}
              </span>
              <p className="text-xs sm:text-sm font-serif italic text-slate-800 leading-relaxed">
                "{labBaseSentence}"
              </p>
            </div>

            {/* User Rewrite Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                {isEn
                  ? 'Rewrite this sentence using the target grammar architecture:'
                  : 'Viết lại câu hoàn chỉnh áp dụng đúng cấu trúc ngữ pháp mục tiêu:'}
              </label>
              <textarea
                rows={3}
                value={userSentence}
                onChange={(e) => setUserSentence(e.target.value)}
                placeholder={
                  isEn
                    ? 'Type your upgraded Band 7.5–8.0 sentence here...'
                    : 'Nhập câu đã sửa / nâng cấp chuẩn Band 7.5–8.0 của bạn tại đây...'
                }
                className="w-full p-3.5 rounded-2xl border border-[#d9e3e4] bg-[#fffdfa] text-sm font-serif text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#27c4b5] focus:ring-2 focus:ring-[#27c4b5]/20 resize-none transition"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCheckLab}
                className="px-5 py-2.5 rounded-2xl bg-[#004646] hover:bg-[#003838] text-white font-extrabold text-xs transition cursor-pointer shadow-sm flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#27c4b5]" />
                <span>{isEn ? 'Check My Upgrade' : 'Chấm câu viết'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLabModel(prev => !prev)}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-[#d9e3e4] text-slate-700 font-bold text-xs transition cursor-pointer flex items-center space-x-1.5"
              >
                {showLabModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {showLabModel
                    ? (isEn ? 'Hide Band 8.0+ Model' : 'Ẩn câu mẫu')
                    : (isEn ? 'Show Band 8.0+ Model' : 'Xem câu mẫu Band 8.0+')}
                </span>
              </button>

              {(userSentence || labResult) && (
                <button
                  type="button"
                  onClick={handleResetLab}
                  className="px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset' : 'Làm lại'}</span>
                </button>
              )}
            </div>

            {/* Instant Score Result */}
            {labResult && (
              <div
                className={`p-4 rounded-2xl border space-y-2 ${
                  labResult.color === 'emerald'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : labResult.color === 'blue'
                    ? 'bg-sky-50 border-sky-300 text-sky-950'
                    : labResult.color === 'red'
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-black px-2.5 py-0.5 rounded-lg bg-white/90 border border-current/20">
                      {labResult.score}/10
                    </span>
                    <span className="text-xs font-extrabold uppercase tracking-wide">
                      {isEn ? 'Rewrite Score' : 'Điểm câu viết lại'}
                    </span>
                  </div>
                  <span className="text-xs font-bold opacity-80">
                    {isEn ? `Model Alignment: ${labResult.similarity}%` : `Độ sát câu mẫu: ${labResult.similarity}%`}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed font-medium">{labResult.message}</p>

                {labSignals.length > 0 && (
                  <div className="pt-2 border-t border-current/15 flex flex-wrap gap-1.5">
                    {labSignals.map((sig, sIdx) => (
                      <span
                        key={sIdx}
                        className={`inline-flex items-center space-x-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                          sig.passed
                            ? 'bg-emerald-100/90 text-emerald-900 border-emerald-300'
                            : 'bg-rose-100/90 text-rose-900 border-rose-300'
                        }`}
                      >
                        {sig.passed ? <CheckCircle2 className="w-3 h-3 shrink-0" /> : <XCircle className="w-3 h-3 shrink-0" />}
                        <span>{sig.label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Side-by-Side Comparison when Model toggled or after scoring */}
            {(showLabModel || labResult) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {userSentence.trim() && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-500">
                      {isEn ? 'YOUR SENTENCE' : 'CÂU CỦA BẠN'}
                    </span>
                    <p className="text-xs sm:text-sm font-serif text-slate-800 leading-relaxed">
                      "{userSentence.trim()}"
                    </p>
                  </div>
                )}
                <div className={`p-3.5 rounded-2xl bg-[#e6f5f3] border border-[#27c4b5] space-y-1 ${!userSentence.trim() ? 'md:col-span-2' : ''}`}>
                  <span className="text-[10px] font-black uppercase text-[#004646]">
                    {isEn ? 'BAND 8.0+ EXAMINER MODEL' : 'CÂU MẪU BAND 8.0+ CHUẨN GIÁM KHẢO'}
                  </span>
                  <p className="text-xs sm:text-sm font-serif font-bold text-[#003838] leading-relaxed">
                    "{labModelAnswer}"
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* STICKY BOTTOM ACTION BAR */}
      <div className="max-w-3xl mx-auto w-full pt-4 sm:pt-6 mt-3 sm:mt-4 border-t border-[#e5e9ea] flex items-center justify-between gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onPrev}
          disabled={currentIndex === 0}
          className="flex items-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-30 border border-[#d9e3e4] text-xs font-bold text-slate-700 transition cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Previous' : 'Trước'}</span>
        </button>

        <div className="text-xs font-bold text-slate-500 px-2.5 py-1 rounded-lg bg-white border border-[#e5e9ea]">
          {currentIndex + 1} / {totalItems}
        </div>

        <button
          type="button"
          onClick={onNext}
          className="flex items-center space-x-1.5 sm:space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs font-extrabold transition cursor-pointer shadow-xs"
        >
          <span>{isEn ? 'Next Rule' : 'Tiếp theo'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
