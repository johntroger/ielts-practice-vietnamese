import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  Send, 
  RotateCcw,
  Sparkles,
  Award,
  Flag,
  ChevronUp,
  ChevronDown,
  LayoutGrid
} from 'lucide-react';
import { useTranslation } from '../../i18n/index.js';
import { safeGet, safeSet } from '../../utils/storageService.js';

export default function QuestionPaletteBar({
  totalQuestions = 40,
  activePassageNum = 1,
  userAnswers = {},
  flaggedQuestions = {},
  isSubmitted = false,
  questionsData = [],
  bandResult = null,
  onSubmitExam,
  onResetExam,
  onJumpToQuestion,
  onSelectPassage,
  onOpenResultModal
}) {
  const { t, isEn } = useTranslation();
  const [isPaletteExpanded, setIsPaletteExpanded] = useState(() => {
    const saved = safeGet('ielts_reading_palette_open', null);
    return saved === 'true';
  });

  const handleTogglePalette = () => {
    const next = !isPaletteExpanded;
    setIsPaletteExpanded(next);
    safeSet('ielts_reading_palette_open', String(next));
  };
  const answeredCount = Object.keys(userAnswers).filter(k => {
    const val = userAnswers[k];
    if (Array.isArray(val)) return val.length > 0;
    return val && val.trim && val.trim().length > 0;
  }).length;

  const flaggedCount = Object.keys(flaggedQuestions).filter(k => flaggedQuestions[k]).length;

  // Dynamically detect which passages exist in this exam test
  const parts = useMemo(() => {
    if (!questionsData || questionsData.length === 0) {
      return [{ partNum: 1, label: 'Part 1', start: 1, end: 13, questions: [] }];
    }

    // Group questions by their passageNumber
    const grouped = Object.groupBy(questionsData, (q) => q.passageNumber || 1);

    const passageNumbers = Object.keys(grouped).map(Number).sort((a, b) => a - b);
    
    // If only 1 passage exists, construct its exact question range
    return passageNumbers.map(pNum => {
      const qList = grouped[pNum].sort((a, b) => a.order - b.order);
      const orders = qList.map(q => q.order);
      return {
        partNum: pNum,
        label: `Passage ${pNum}`,
        start: orders[0],
        end: orders[orders.length - 1],
        orders: orders
      };
    });
  }, [questionsData]);

  const renderQuestionBtn = (num, targetPassage) => {
    const hasAns = !!userAnswers[num] && (
      Array.isArray(userAnswers[num]) ? userAnswers[num].length > 0 : String(userAnswers[num]).trim().length > 0
    );
    const isFlagged = !isSubmitted && !!flaggedQuestions[num];

    let isCorrect = false;
    let isWrong = false;
    if (isSubmitted) {
      const diag = bandResult?.questionsBreakdown?.find(q => q.order === num);
      if (diag) {
        isCorrect = Boolean(diag.isCorrect);
        isWrong = !isCorrect;
      } else {
        const qObj = questionsData.find(q => q.order === num);
        if (qObj) {
          const uAns = userAnswers[num];
          if (Array.isArray(uAns)) {
            const correctArr = Array.isArray(qObj.answer) ? qObj.answer : [qObj.answer];
            isCorrect = uAns.length === correctArr.length && uAns.every(a => correctArr.includes(a));
            isWrong = !isCorrect;
          } else if (uAns) {
            const acceptable = [
              qObj.answer,
              ...(qObj.acceptableAnswers || []),
              ...(qObj.acceptableAlternatives || [])
            ].filter(Boolean).map(a => String(a).trim().toLowerCase());
            isCorrect = acceptable.includes(String(uAns).trim().toLowerCase());
            isWrong = !isCorrect;
          } else {
            isWrong = true;
          }
        }
      }
    }

    let btnClass = 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300';
    if (isSubmitted) {
      if (isCorrect) {
        btnClass = 'bg-emerald-500 text-white font-black border-emerald-600 shadow-2xs';
      } else {
        btnClass = 'bg-rose-500 text-white font-bold border-rose-600 shadow-2xs';
      }
    } else if (hasAns) {
      btnClass = 'bg-blue-600 text-white font-bold border-blue-700 shadow-2xs';
    }

    return (
      <button
        key={num}
        onClick={() => {
          if (activePassageNum !== targetPassage && onSelectPassage) {
            onSelectPassage(targetPassage);
          }
          setTimeout(() => {
            if (onJumpToQuestion) onJumpToQuestion(num);
          }, 100);
        }}
        title={isEn 
          ? `Question ${num} (${isFlagged ? 'Flagged for review' : hasAns ? 'Answered' : 'Unanswered'})` 
          : `Câu ${num} (${isFlagged ? 'Đang cắm cờ xem lại' : hasAns ? 'Đã làm' : 'Chưa làm'})`}
        className={`relative w-7 h-7 rounded-md text-xs font-semibold flex items-center justify-center border transition-all ${btnClass} shrink-0`}
      >
        <span>{num}</span>
        {/* Yellow Flag marker in top-right corner */}
        {isFlagged && (
          <span 
            className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 border border-amber-600 rounded-full shadow-xs"
            title={isEn ? "Flagged for review" : "Được đánh dấu cờ Review"}
          />
        )}
      </button>
    );
  };

  const showFullMatrix = isPaletteExpanded || isSubmitted;

  return (
    <div className="bg-white/95 backdrop-blur-xs border-t border-slate-200 px-2.5 sm:px-6 pt-1.5 sm:pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] flex flex-col gap-1.5 shadow-lg shrink-0 sticky bottom-0 z-20">
      {/* Compact Primary Row: Progress + Passage Quick Pills + Map Collapse Toggle + Submit */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Score or Progress summary + Passage Quick Jump */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {isSubmitted && bandResult ? (
            <button
              onClick={() => onOpenResultModal && onOpenResultModal()}
              className="flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-2 sm:px-3 py-1 rounded-xl text-emerald-950 font-bold shadow-2xs transition-colors cursor-pointer text-[11px] sm:text-xs"
              title={isEn ? "Click to view detailed analysis report & Band Score" : "Nhấp để xem Báo cáo phân tích chi tiết & Band Score"}
            >
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>{bandResult.correctCount}/{totalQuestions} {isEn ? 'correct' : 'câu'}</span>
              <span className="bg-emerald-600 text-white px-1.5 py-0.2 rounded-md text-[10px] sm:text-xs font-black">
                Band {bandResult.band.toFixed(1)}
              </span>
            </button>
          ) : (
            <div className="flex items-center space-x-1.5 text-slate-600 font-semibold text-[11px] sm:text-xs">
              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-200">
                {answeredCount}/{totalQuestions} {isEn ? 'answered' : 'đã làm'}
              </span>
              {flaggedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold border border-amber-200 flex items-center gap-1">
                  <Flag className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                  <span>{flaggedCount}</span>
                </span>
              )}
            </div>
          )}

          {/* Quick Passage Pills when 40-question matrix is collapsed */}
          {!showFullMatrix && parts.length > 1 && (
            <div className="hidden md:flex items-center space-x-1 pl-1 border-l border-slate-200">
              {parts.map((part) => {
                const isCurrent = activePassageNum === part.partNum;
                return (
                  <button
                    key={part.partNum}
                    type="button"
                    onClick={() => onSelectPassage && onSelectPassage(part.partNum)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    Passage {part.partNum} ({part.start}–{part.end})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Collapse/Expand Question Map Button + Submit/Reset */}
        <div className="flex items-center space-x-2 shrink-0">
          {!isSubmitted && (
            <button
              type="button"
              onClick={handleTogglePalette}
              className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                isPaletteExpanded
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
              title={isEn ? 'Show or hide the 40-question navigation map' : 'Ẩn hoặc hiện bảng điều hướng 40 câu hỏi'}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden xs:inline">
                {isPaletteExpanded
                  ? (isEn ? 'Hide Question Map' : 'Ẩn bảng câu hỏi')
                  : (isEn ? `Question Map (${totalQuestions})` : `Bảng câu hỏi (${totalQuestions})`)}
              </span>
              <span className="xs:hidden">{isEn ? 'Map' : 'Câu hỏi'}</span>
              {isPaletteExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          )}

          {isSubmitted ? (
            <button
              onClick={onResetExam}
              className="flex items-center space-x-1.5 px-3 py-1 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-300 text-[11px] sm:text-xs cursor-pointer transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Start Over' : 'Làm lại'}</span>
            </button>
          ) : (
            <button
              onClick={onSubmitExam}
              className="flex items-center space-x-1.5 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold shadow-md shadow-blue-500/20 text-[11px] sm:text-xs cursor-pointer transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('reading.submitTest', 'Nộp bài chấm điểm')}</span>
              <span className="sm:hidden">{isEn ? 'Submit' : 'Nộp bài'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible 40-Question Palette Matrix */}
      {showFullMatrix && (
        <div className="w-full overflow-x-auto pt-1.5 border-t border-slate-100 py-0.5 px-0.5 scrollbar-thin touch-pan-x animate-in fade-in duration-150">
          <div className="flex items-center gap-2 sm:gap-3 min-w-max">
            {parts.map(part => {
              const isCurrentPart = activePassageNum === part.partNum;
              const qOrders = part.orders && part.orders.length > 0 
                ? part.orders 
                : Array.from({ length: part.end - part.start + 1 }, (_, i) => part.start + i);

              return (
                <div 
                  key={part.partNum}
                  className={`flex items-center gap-1 p-0.5 sm:p-1 rounded-lg border transition-all ${
                    isCurrentPart 
                      ? 'bg-blue-50/60 border-blue-300 shadow-2xs' 
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <button
                    onClick={() => onSelectPassage && onSelectPassage(part.partNum)}
                    className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                      isCurrentPart ? 'text-blue-800 bg-blue-100 font-extrabold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title={isEn ? `Jump to Passage ${part.partNum}` : `Chuyển tới Passage ${part.partNum}`}
                  >
                    P{part.partNum}
                  </button>
                  <div className="flex items-center gap-1">
                    {qOrders.map(num => renderQuestionBtn(num, part.partNum))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}