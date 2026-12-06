/**
 * src/components/arena/ArenaTextInputCard.jsx
 * 
 * Interactive Type-In-The-Word Component for Atlas English Arena.
 * Features:
 * - Anti-Autocorrect & Anti-Cheating guards (spellcheck=false, autocomplete=off, autocorrect=off)
 * - Auto-focus on question load with mobile viewport auto-scroll pinning
 * - 2-Step Enter Flow (Type -> Enter to Check -> Enter to Advance)
 * - Mobile ergonomics bar: instant Submit, Clear, and Skip thumb buttons
 * - Mobile keyboard hardening: enterKeyHint="go", inputMode="text", data-lpignore="true"
 * - In-situ Character Diff Viewer for visual error correction
 */

import React, { useRef, useEffect } from 'react';
import { Keyboard, CheckCircle2, XCircle, Sparkles, X, SkipForward, CornerDownLeft } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { triggerHaptic } from '../../utils/hapticHelper.js';

export default function ArenaTextInputCard({
  value = '',
  onChange,
  onSubmit,
  question,
  userInputText,
  onUserInputChange,
  onCheckAnswer,
  onSkip,
  isAnswerChecked = false,
  isCorrect = null,
  isSkipped = false,
  nearMissState = null,
  validationResult = null,
  correctAnswer = '',
  acceptableAnswers = [],
  showInlineActions = true
}) {
  const { t, isEn } = useTranslation();
  const inputRef = useRef(null);

  const activeValue = userInputText !== undefined ? userInputText : value;
  const activeChange = onUserInputChange || onChange;
  const activeSubmit = onCheckAnswer || onSubmit;
  const activeTarget = question?.correctAnswer || correctAnswer;
  const activeAcceptable = question?.acceptableAnswers || acceptableAnswers || [activeTarget];

  const scrollToInput = () => {
    if (inputRef.current) {
      inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // Auto-focus input on question mount or advance with viewport pinning
  useEffect(() => {
    if (!isAnswerChecked && inputRef.current) {
      inputRef.current.focus();
      scrollToInput();
    }
  }, [isAnswerChecked]);

  // Re-focus and select input when Near-Miss grace window triggers
  useEffect(() => {
    if (nearMissState?.isNearMiss && !isAnswerChecked && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
      scrollToInput();
    }
  }, [nearMissState, isAnswerChecked]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229) return;
      if (activeValue.trim()) {
        activeSubmit?.();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onSkip?.();
    }
  };

  const handleClear = () => {
    activeChange?.('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const diffTokens = validationResult?.diff || [];

  const activePlaceholder = isEn
    ? (question?.placeholderEn || question?.placeholder || 'Type the missing word and press Enter...')
    : (question?.placeholderVi || question?.placeholder || 'Gõ từ còn thiếu rồi nhấn Enter...');

  return (
    <div className="w-full flex flex-col gap-2 my-0.5">
      {/* Misspelled Word Target Cue (Unambiguous Spelling Correction) */}
      {question?.misspelledWord && !isAnswerChecked && (
        <div className="flex items-center gap-2 text-xs sm:text-sm text-rose-300 bg-rose-950/50 border border-rose-700/60 px-3 py-1.5 rounded-lg w-fit shadow-xs">
          <span className="font-semibold text-rose-400">{isEn ? '⚠️ Fix spelling for:' : '⚠️ Sửa lỗi chính tả cho từ:'}</span>
          <span className="font-mono font-black text-rose-100 text-sm sm:text-base line-through bg-rose-900/80 px-2 py-0.5 rounded border border-rose-600 shadow-xs">
            {question.misspelledWord}
          </span>
        </div>
      )}

      {/* Phase 2: Near-Miss Grace Warning Banner */}
      {nearMissState?.isNearMiss && !isAnswerChecked && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-950/70 border border-amber-500/70 text-amber-200 text-xs font-semibold animate-pulse shadow-lg shadow-amber-950/40">
          <span className="text-lg shrink-0">⚡</span>
          <div className="flex flex-col gap-0.5">
            <span className="font-bold text-amber-300 text-xs sm:text-sm">
              {isEn ? "Almost there! You're only 1 letter away from the correct spelling." : "Suýt đúng rồi! Bạn chỉ lệch đúng 1 chữ cái."}
            </span>
            <span className="text-amber-400/90 font-normal text-[11px] sm:text-xs">
              {isEn ? "Quickly fix your spelling and press Enter to save your combo!" : "Hãy nhanh tay sửa lại rồi nhấn Enter để bảo toàn combo và khiên!"}
            </span>
          </div>
        </div>
      )}

      {/* Input container */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
          <Keyboard className="w-5 h-5" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={activeValue}
          disabled={isAnswerChecked}
          onChange={(e) => activeChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={scrollToInput}
          enterKeyHint="go"
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          data-lpignore="true"
          placeholder={activePlaceholder}
          className={`w-full pl-11 pr-12 py-3 sm:py-3.5 rounded-xl text-base sm:text-lg md:text-xl font-mono font-bold tracking-wide transition-all outline-hidden border select-text cursor-text ${
            isAnswerChecked
              ? isCorrect
                ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/30'
                : 'bg-rose-950/40 border-rose-500 text-rose-200 ring-2 ring-rose-500/30'
              : nearMissState?.isNearMiss
                ? 'bg-amber-950/30 border-amber-500 text-amber-100 ring-2 ring-amber-500/40 focus:border-amber-400'
                : 'bg-slate-900/90 border-slate-700/80 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 hover:border-slate-600'
          }`}
        />

        {/* Clear Button (Active while typing) */}
        {!isAnswerChecked && Boolean(activeValue) && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={isEn ? 'Clear input' : 'Xóa nội dung'}
          >
            <X className="w-5 h-5 rounded-full bg-slate-800/80 p-1 hover:bg-slate-700" />
          </button>
        )}

        {/* Status Icon (After checking) */}
        {isAnswerChecked && (
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-in zoom-in-75 duration-200" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-400 animate-in zoom-in-75 duration-200" />
            )}
          </div>
        )}
      </div>

      {/* Mobile Ergonomics Quick-Affix & Special Character Bar */}
      {!isAnswerChecked && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5 select-none text-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 shrink-0">
            {isEn ? '⚡ Suffix:' : '⚡ Đuôi từ:'}
          </span>
          {['-tion', '-ment', '-able', '-ible', '-ly', '-ness', '-ing', '-ed', '-al', '-ity', '-'].map((affix) => (
            <button
              key={affix}
              type="button"
              onClick={() => {
                triggerHaptic('chipTap');
                const cleanAffix = affix.startsWith('-') ? affix.slice(1) : affix;
                const newVal = (activeValue || '') + cleanAffix;
                activeChange?.(newVal);
                if (inputRef.current) {
                  inputRef.current.focus();
                }
              }}
              className="px-2 py-1 bg-slate-800/80 hover:bg-slate-700/80 active:bg-indigo-600/30 border border-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-mono font-semibold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
              title={isEn ? `Append "${affix}"` : `Chèn nhanh "${affix}"`}
            >
              {affix}
            </button>
          ))}
        </div>
      )}

      {/* Mobile Ergonomics Action Bar (Quick thumb buttons directly below input - hidden when unified sticky dock is active) */}
      {showInlineActions && !isAnswerChecked && (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2">
            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all cursor-pointer active:scale-95"
                title={isEn ? 'Skip question (Esc)' : 'Bỏ qua câu này (Esc)'}
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{isEn ? 'Skip' : 'Bỏ qua'}</span>
              </button>
            )}
            {Boolean(activeValue) && (
              <button
                type="button"
                onClick={handleClear}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-800/40 hover:bg-slate-800 border border-slate-800 transition-all cursor-pointer"
              >
                <span>{isEn ? 'Clear' : 'Xóa'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!activeValue?.trim()}
              onClick={() => {
                if (activeValue.trim()) {
                  activeSubmit?.();
                }
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95 ${
                activeValue?.trim()
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-indigo-950/50'
                  : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed opacity-60'
              }`}
            >
              <span>{isEn ? 'Submit' : 'Kiểm tra'}</span>
              <CornerDownLeft className="w-3.5 h-3.5 opacity-80" />
            </button>
          </div>
        </div>
      )}

      {/* Visual Character Diff Display when incorrect */}
      {isAnswerChecked && !isCorrect && (
        <div className="p-3 sm:p-4 rounded-xl bg-slate-900/90 border border-rose-800/60 flex flex-col gap-2 text-xs sm:text-sm shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-bold text-rose-400 flex items-center gap-1.5">
              <span>⚠️</span>
              <span>{isEn ? 'Your spelling vs authentic Cambridge spelling:' : 'Đối chiếu chính tả của bạn với chuẩn Cambridge:'}</span>
            </span>
          </div>

          {/* User's typed diff with red indicators OR skipped state */}
          {activeValue ? (
            <div className="flex items-center gap-1.5 font-mono text-base sm:text-lg tracking-wider flex-wrap bg-slate-950/80 p-3 sm:p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-xs sm:text-sm font-sans mr-1">{isEn ? 'You typed:' : 'Bạn đã gõ:'}</span>
              {diffTokens.map((token, idx) => (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded-md font-black ${
                    token.type === 'match'
                      ? 'text-slate-200 bg-slate-800'
                      : token.type === 'wrong'
                      ? 'text-rose-100 bg-rose-600 line-through'
                      : 'text-rose-200 bg-rose-900/90'
                  }`}
                >
                  {token.char}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-300 bg-amber-950/40 border border-amber-800/40 p-3 rounded-xl font-medium">
              <span>⏭️</span>
              <span>{isEn ? 'Question skipped without input' : 'Câu hỏi đã được bỏ qua'}</span>
            </div>
          )}

          {/* Correct Cambridge answer */}
          <div className="flex items-center gap-2 text-sm sm:text-base text-slate-300">
            <span className="text-emerald-400 font-bold">{isEn ? 'Correct Answer:' : 'Đáp Án Đúng:'}</span>
            <span className="font-mono font-black text-emerald-300 text-base sm:text-lg tracking-wider bg-emerald-950/60 px-3 py-1 rounded-xl border border-emerald-800/60 shadow-xs">
              {activeTarget}
            </span>
            {activeAcceptable.length > 1 && (
              <span className="text-slate-400 italic text-xs ml-1 font-sans">
                ({isEn ? 'Also accepted:' : 'Cũng chấp nhận:'} {activeAcceptable.filter(a => a.toLowerCase() !== String(activeTarget).toLowerCase()).join(', ')})
              </span>
            )}
          </div>
        </div>
      )}

      {/* Helper cue */}
      {!isAnswerChecked && (
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="flex items-center gap-1 text-indigo-300">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>{isEn ? 'Cambridge Active Recall • Type exact word' : 'Phản xạ chủ động Cambridge • Gõ từ chính xác'}</span>
          </span>
          <span className="hidden sm:inline font-mono text-slate-500">Press Enter ↵</span>
        </div>
      )}
    </div>
  );
}
