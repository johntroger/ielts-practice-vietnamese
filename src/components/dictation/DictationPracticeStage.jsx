import React, { useMemo, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Eye,
  ArrowRight,
  BookmarkPlus,
  RotateCcw,
  Sparkles,
  Trophy,
  Award,
  Check,
  XCircle,
  Keyboard
} from 'lucide-react';
import {
  CLOZE_DIFFICULTIES,
  buildClozeTokens,
  buildSentenceHintSkeleton
} from '../../utils/dictationEngine.js';

/**
 * DictationPracticeStage
 * Renders the core interactive dictation workspace:
 * - Segment stepper dots
 * - Full Sentence Dictation OR Smart Word Cloze input area
 * - Progressive Hint bar
 * - Color-coded LCS diff with 1-click "Save to Vocab Notebook"
 * - Lesson Completion Summary Card
 */
export default function DictationPracticeStage({
  isEn,
  lesson,
  segment,
  segmentIndex,
  totalSegments,
  segmentResults = {}, // { [segIdx]: { accuracy, missedWords, checked } }
  practiceMode, // 'sentence' | 'cloze'
  clozeDifficulty,
  onChangeClozeDifficulty,
  userSentence,
  onChangeUserSentence,
  clozeInputs,
  onChangeClozeInput,
  currentEvaluation,
  hintLevel,
  onRequestHint,
  isAnswerRevealed,
  onToggleRevealAnswer,
  onCheckAnswer,
  onRetrySegment,
  onSelectSegment,
  onNextSegment,
  onSaveWordToNotebook,
  savedWordsSet,
  isLessonCompleted,
  sessionSummary,
  onRestartLesson
}) {
  const textareaRef = useRef(null);

  const clozeTokens = useMemo(() => {
    if (practiceMode !== 'cloze' || !segment?.text) return [];
    return buildClozeTokens(segment.text, clozeDifficulty, `${lesson?.id || 'l'}-${segment.id || segmentIndex}`);
  }, [practiceMode, segment?.text, segment?.id, clozeDifficulty, lesson?.id, segmentIndex]);

  // Auto-focus typing input when switching segments
  useEffect(() => {
    if (practiceMode === 'sentence' && textareaRef.current && !isLessonCompleted) {
      textareaRef.current.focus();
    }
  }, [segmentIndex, lesson?.id, practiceMode, isLessonCompleted]);

  if (isLessonCompleted && sessionSummary) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 dark:from-emerald-950/40 dark:via-slate-900 dark:to-cyan-950/30 p-6 sm:p-8 text-center space-y-5 shadow-sm">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
          <Trophy className="w-7 h-7" />
        </div>

        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {isEn ? 'Dictation Session Complete!' : 'Hoàn Thành Bài Chép Chính Tả!'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isEn ? lesson?.titleEn : lesson?.titleVi}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              {isEn ? 'Avg Accuracy' : 'Độ Chính Xác'}
            </div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
              {sessionSummary.avgAccuracy}%
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              {isEn ? 'Words Typed' : 'Số Từ Đã Chép'}
            </div>
            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
              {sessionSummary.totalWords}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              {isEn ? 'Rewards' : 'Phần Thưởng'}
            </div>
            <div className="text-lg font-black text-amber-600 dark:text-amber-400 mt-1 flex items-center justify-center gap-1">
              <Award className="w-4 h-4" />
              <span>+{sessionSummary.xpEarned} XP</span>
            </div>
          </div>
        </div>

        {sessionSummary.trickyWords.length > 0 && (
          <div className="max-w-xl mx-auto rounded-xl bg-white/90 dark:bg-slate-800/80 border border-amber-200 dark:border-amber-800/70 p-4 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                {isEn
                  ? `Tricky Words to Review (${sessionSummary.trickyWords.length})`
                  : `Từ Cần Ôn Lại (${sessionSummary.trickyWords.length})`}
              </span>
              <span className="text-[11px] text-slate-400">
                {isEn ? 'Click to save to Vocab Notebook' : 'Bấm để lưu vào Sổ Từ Vựng'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sessionSummary.trickyWords.map((word) => {
                const isSaved = savedWordsSet.has(word.toLowerCase());
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => onSaveWordToNotebook(word, lesson?.titleEn || 'Dictation')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {isSaved ? <Check className="w-3 h-3" /> : <BookmarkPlus className="w-3 h-3" />}
                    <span>{word}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onRestartLesson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'Practice Again' : 'Luyện Lại Bài Này'}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!segment) return null;

  const targetWordCount = segment.wordCount || String(segment.text || '').split(/\s+/).filter(Boolean).length;
  const userWordCount = String(userSentence || '').trim().split(/\s+/).filter(Boolean).length;
  const tipText = isEn ? (segment.tipEn || segment.tipVi) : (segment.tipVi || segment.tipEn);
  const segTitle = isEn ? (segment.titleEn || segment.titleVi) : (segment.titleVi || segment.titleEn);

  const hintText = hintLevel > 0 ? buildSentenceHintSkeleton(segment.text, hintLevel >= 2 ? 2 : 1) : '';

  return (
    <div className="space-y-4">
      {/* Segment Stepper Ribbon */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {Array.from({ length: totalSegments }).map((_, idx) => {
          const res = segmentResults[idx];
          const isCurrent = idx === segmentIndex;
          let style = 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700';
          if (isCurrent) {
            style = 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200 dark:ring-indigo-900';
          } else if (res?.checked) {
            style = res.accuracy >= 80
              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800';
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSegment(idx)}
              className={`min-w-[28px] h-7 px-1.5 rounded-lg border text-[11px] font-extrabold transition-all shrink-0 cursor-pointer ${style}`}
              title={isEn ? `Jump to clip ${idx + 1}` : `Chuyển tới câu ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Typing Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-5 space-y-4">
        {/* Card Header: Speaker + Optional Title + Cloze Difficulty */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {segment.speaker && (
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold">
                {segment.speaker}
              </span>
            )}
            {segment.isSpellingTarget && (
              <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold">
                {isEn ? 'Type Exact Name / Code / Number' : 'Gõ Chính Xác Tên / Mã / Số'}
              </span>
            )}
            {segTitle && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {segTitle}
              </span>
            )}
          </div>

          {practiceMode === 'cloze' && (
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              {CLOZE_DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeClozeDifficulty(d.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    clozeDifficulty === d.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isEn ? d.labelEn : d.labelVi}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input Mode 1: Full Sentence Dictation */}
        {practiceMode === 'sentence' && (
          <div className="space-y-2.5">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={userSentence}
                onChange={(e) => onChangeUserSentence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (currentEvaluation) {
                      onNextSegment();
                    } else {
                      onCheckAnswer();
                    }
                  }
                }}
                rows={3}
                placeholder={
                  segment.isSpellingTarget
                    ? (isEn ? 'Listen carefully and type the exact target name, number, postcode, or date...' : 'Nghe kỹ và gõ chính xác tên riêng, số điện thoại, mã bưu điện hoặc ngày tháng...')
                    : (isEn ? 'Listen to the audio clip and type what you hear here... (Press Enter to check)' : 'Nghe đoạn audio và chép lại nguyên văn những gì bạn nghe được... (Nhấn Enter để chấm)')
                }
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-400 bg-slate-50/50 dark:bg-slate-800/60 px-4 py-3 text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-colors resize-none"
                spellCheck={false}
                autoComplete="off"
              />
              <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-400 font-semibold">
                <span className="flex items-center gap-1">
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>
                    {isEn
                      ? 'Ctrl+Space: Play • Enter: Check/Next • Ctrl+H: Hint'
                      : 'Ctrl+Space: Nghe • Enter: Chấm/Tiếp • Ctrl+H: Gợi ý'}
                  </span>
                </span>
                <span className={userWordCount === targetWordCount ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>
                  {userWordCount} / {targetWordCount} {isEn ? 'words' : 'từ'}
                </span>
              </div>
            </div>

            {/* Progressive Letter Skeleton Hint */}
            {hintLevel > 0 && !isAnswerRevealed && (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs font-mono text-amber-900 dark:text-amber-200 leading-relaxed">
                <span className="font-sans font-extrabold uppercase text-[10px] text-amber-700 dark:text-amber-400 mr-2">
                  {isEn ? `Hint L${hintLevel}:` : `Gợi ý Cấp ${hintLevel}:`}
                </span>
                {hintText}
              </div>
            )}
          </div>
        )}

        {/* Input Mode 2: Smart Word Cloze */}
        {practiceMode === 'cloze' && (
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 leading-loose text-sm sm:text-base text-slate-800 dark:text-slate-100 flex flex-wrap items-baseline gap-y-2 gap-x-1.5">
            {clozeTokens.map((tok) => {
              if (!tok.isBlank) {
                return <span key={tok.index}>{tok.text}</span>;
              }
              const val = clozeInputs[tok.blankId] || '';
              const res = currentEvaluation?.results?.[tok.blankId];
              let inputBorder = 'border-indigo-300 dark:border-indigo-700 focus:border-indigo-600 bg-white dark:bg-slate-900';
              if (res) {
                inputBorder = res.isCorrect
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300';
              }
              const hintPlaceholder = hintLevel > 0
                ? `${tok.core.slice(0, hintLevel >= 2 ? 2 : 1)}${'•'.repeat(Math.max(1, tok.core.length - (hintLevel >= 2 ? 2 : 1)))}`
                : '•'.repeat(Math.min(7, Math.max(3, tok.core.length)));

              return (
                <span key={tok.index} className="inline-flex items-baseline">
                  {tok.prefix && <span>{tok.prefix}</span>}
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => onChangeClozeInput(tok.blankId, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (currentEvaluation) onNextSegment();
                        else onCheckAnswer();
                      }
                    }}
                    placeholder={hintPlaceholder}
                    style={{ width: `${Math.max(5.5, tok.core.length * 0.72 + 1.8)}rem` }}
                    className={`px-2 py-0.5 rounded-lg border-2 text-center font-bold text-sm outline-none transition-colors ${inputBorder}`}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {res && !res.isCorrect && (
                    <span className="ml-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      ({res.expected})
                    </span>
                  )}
                  {tok.suffix && <span>{tok.suffix}</span>}
                </span>
              );
            })}
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRequestHint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-xs font-bold transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>
                {hintLevel === 0
                  ? (isEn ? 'Hint (1st Letter)' : 'Gợi Ý (Chữ Đầu)')
                  : (isEn ? 'More Hint' : 'Gợi Ý Thêm')}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleRevealAnswer}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>
                {isAnswerRevealed
                  ? (isEn ? 'Hide Script' : 'Ẩn Đáp Án')
                  : (isEn ? 'Reveal Script' : 'Xem Đáp Án')}
              </span>
            </button>

            {currentEvaluation && (
              <button
                type="button"
                onClick={onRetrySegment}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Retry' : 'Làm Lại'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!currentEvaluation ? (
              <button
                type="button"
                onClick={onCheckAnswer}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEn ? 'Check Answer' : 'Chấm Điểm'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextSegment}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer"
              >
                <span>
                  {segmentIndex + 1 < totalSegments
                    ? (isEn ? 'Next Clip' : 'Câu Tiếp Theo')
                    : (isEn ? 'Finish Session' : 'Hoàn Thành Bài')}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Evaluation Diff Feedback Panel */}
        {currentEvaluation && (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              currentEvaluation.accuracy >= 85
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : currentEvaluation.accuracy >= 60
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                  : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentEvaluation.accuracy >= 85 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                )}
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {isEn ? `Accuracy: ${currentEvaluation.accuracy}%` : `Độ chính xác: ${currentEvaluation.accuracy}%`}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ({currentEvaluation.correctCount}/{currentEvaluation.totalCount || currentEvaluation.totalBlanks}{' '}
                  {isEn ? 'correct' : 'đúng'})
                </span>
              </div>
              {currentEvaluation.accuracy === 100 && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase">
                  {isEn ? 'Perfect!' : 'Hoàn Hảo!'}
                </span>
              )}
            </div>

            {/* Word-by-word LCS Diff for Sentence Mode */}
            {practiceMode === 'sentence' && Array.isArray(currentEvaluation.targetDiff) && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {isEn ? 'Official Transcript Comparison (Click missed words to save):' : 'So sánh với Script Gốc (Bấm từ bị thiếu để lưu vào Sổ Từ Vựng):'}
                </div>
                <div className="flex flex-wrap gap-1.5 leading-relaxed">
                  {currentEvaluation.targetDiff.map((tok, i) => {
                    if (tok.type === 'correct') {
                      return (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded-md bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-sm font-semibold"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    const cleanWord = tok.text.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
                    const isSaved = savedWordsSet.has(cleanWord.toLowerCase());
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => cleanWord && onSaveWordToNotebook(cleanWord, segment.text)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-900/50 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-sm font-extrabold hover:bg-rose-200 dark:hover:bg-rose-800/60 transition-colors cursor-pointer"
                        title={isEn ? 'Save missed word to Vocab Notebook' : 'Lưu từ nghe thiếu vào Sổ Từ Vựng'}
                      >
                        <span>{tok.text}</span>
                        {isSaved ? <Check className="w-3 h-3 text-emerald-600" /> : <BookmarkPlus className="w-3 h-3 opacity-70" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Revealed Full Script (when manually toggled before checking) */}
        {isAnswerRevealed && !currentEvaluation && (
          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3.5 text-sm text-indigo-950 dark:text-indigo-100 font-medium leading-relaxed">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              {isEn ? 'Official Transcript' : 'Nội Dung Gốc (Script)'}
            </div>
            {segment.text}
            {segment.spokenText && segment.spokenText !== segment.text && (
              <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 italic">
                {isEn ? 'Full Spoken Audio: ' : 'Câu thoại đầy đủ: '}{segment.spokenText}
              </div>
            )}
          </div>
        )}

        {/* Phonetic / Listening Tip */}
        {tipText && (currentEvaluation || isAnswerRevealed) && (
          <div className="flex items-start gap-2 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/70 p-3 text-xs text-purple-900 dark:text-purple-200">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold mr-1.5">{isEn ? 'Phonetic & Listening Tip:' : 'Mẹo Nghe & Nối Âm:'}</span>
              <span>{tipText}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
