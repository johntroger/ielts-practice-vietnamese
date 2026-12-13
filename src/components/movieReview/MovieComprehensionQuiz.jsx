import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Film,
  RotateCcw,
  Send,
  Award,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import { evaluateMovieEssay } from '../../services/ai/movieReviewAiService';

const TYPE_LABELS = {
  main_idea: { en: 'Core Theme', vi: 'Chủ Đề Cốt Lõi' },
  cinematic_craft: { en: 'Cinematic Craft', vi: 'Thủ Pháp Điện Ảnh' },
  applied_scenario: { en: 'IELTS Application', vi: 'Ứng Dụng IELTS' },
  misconception: { en: 'Misconception Trap', vi: 'Bẫy Ngộ Nhận' },
  inference: { en: 'Critical Inference', vi: 'Suy Luận Sâu' }
};

export default function MovieComprehensionQuiz({
  movie,
  isEn,
  apiKey,
  model,
  savedQuizState,
  onSaveQuizState,
  onJumpToEvidence
}) {
  const [selectedAnswers, setSelectedAnswers] = useState(() => savedQuizState?.selectedAnswers || {});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(() => Boolean(savedQuizState?.isQuizSubmitted));

  const [essayDrafts, setEssayDrafts] = useState(() => savedQuizState?.essayDrafts || {});
  const [essayResults, setEssayResults] = useState(() => savedQuizState?.essayResults || {});
  const [gradingId, setGradingId] = useState(null);
  const [gradingError, setGradingError] = useState('');
  const [showModelMap, setShowModelMap] = useState({});

  const mcqQuestions = movie.mcqQuestions || [];
  const essayPrompts = movie.essayPrompts || [];

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = mcqQuestions.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const persistState = (next) => {
    onSaveQuizState?.({
      selectedAnswers: next.selectedAnswers ?? selectedAnswers,
      isQuizSubmitted: next.isQuizSubmitted ?? isQuizSubmitted,
      mcqScore: next.mcqScore ?? (isQuizSubmitted ? correctCount : savedQuizState?.mcqScore ?? null),
      mcqTotal: mcqQuestions.length,
      essayDrafts: next.essayDrafts ?? essayDrafts,
      essayResults: next.essayResults ?? essayResults
    });
  };

  const handleSelectOption = (qId, optIdx) => {
    if (isQuizSubmitted) return;
    const next = { ...selectedAnswers, [qId]: optIdx };
    setSelectedAnswers(next);
    persistState({ selectedAnswers: next });
  };

  const handleSubmitQuiz = () => {
    setIsQuizSubmitted(true);
    const score = mcqQuestions.reduce(
      (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    persistState({ isQuizSubmitted: true, mcqScore: score });
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    persistState({ selectedAnswers: {}, isQuizSubmitted: false, mcqScore: null });
  };

  const handleEvaluateEssay = async (prompt) => {
    const answer = (essayDrafts[prompt.id] || '').trim();
    if (!answer) {
      setGradingError(isEn ? 'Please write your reflection before submitting.' : 'Vui lòng viết câu trả lời trước khi chấm.');
      return;
    }
    setGradingError('');
    setGradingId(prompt.id);
    try {
      const result = await evaluateMovieEssay({
        movie,
        prompt,
        userAnswer: answer,
        apiKey,
        model,
        isEn
      });
      const nextResults = { ...essayResults, [prompt.id]: result };
      setEssayResults(nextResults);
      persistState({ essayResults: nextResults });
    } catch (err) {
      setGradingError(err.message || (isEn ? 'Could not evaluate response.' : 'Không thể chấm bài lúc này.'));
    } finally {
      setGradingId(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-3xl mx-auto space-y-10 pb-12">
        {/* PART 1: MULTIPLE-CHOICE COMPREHENSION */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                {isEn ? 'Part 1 · Film Comprehension Check' : 'Phần 1 · Kiểm Tra Trắc Nghiệm Phân Tích Phim'}
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {isEn ? 'Did You Decode the Film’s Themes & Craft?' : 'Bạn Đã Giải Mã Trọn Vẹn Chủ Đề & Nghệ Thuật Phim Chưa?'}
              </h2>
            </div>

            {isQuizSubmitted && (
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-black shadow-sm flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    {correctCount} / {mcqQuestions.length} ({Math.round((correctCount / Math.max(1, mcqQuestions.length)) * 100)}%)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Retry' : 'Làm lại'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {mcqQuestions.map((q, qIdx) => {
              const userChoice = selectedAnswers[q.id];
              const isCorrect = isQuizSubmitted && userChoice === q.correctIndex;
              const typeMeta = TYPE_LABELS[q.type] || TYPE_LABELS.main_idea;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                      Q{qIdx + 1} · {isEn ? typeMeta.en : typeMeta.vi}
                    </span>
                    {isQuizSubmitted && (
                      <span
                        className={`text-xs font-extrabold flex items-center gap-1 ${
                          isCorrect ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isEn ? 'Correct' : 'Chính xác'}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>{isEn ? 'Review' : 'Cần xem lại'}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {q.question}
                    </p>
                    {!isEn && q.questionVi && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{q.questionVi}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userChoice === optIdx;
                      const isRightOpt = optIdx === q.correctIndex;
                      let optionStyle =
                        'border-slate-200 dark:border-slate-700 hover:border-rose-400 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200';

                      if (!isQuizSubmitted && isSelected) {
                        optionStyle =
                          'border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100 ring-1 ring-rose-500';
                      } else if (isQuizSubmitted) {
                        if (isRightOpt) {
                          optionStyle =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                        } else if (isSelected && !isRightOpt) {
                          optionStyle =
                            'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                        } else {
                          optionStyle =
                            'border-slate-200/70 dark:border-slate-800 opacity-60 text-slate-600 dark:text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isQuizSubmitted}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full text-left p-3 rounded-xl border text-sm transition-all flex items-start gap-3 ${optionStyle} ${
                            isQuizSubmitted ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-current/20 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isQuizSubmitted && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <span className="font-black text-rose-600 dark:text-rose-400 mr-1.5">
                          {isEn ? 'Explanation:' : 'Giải thích:'}
                        </span>
                        {isEn ? q.explanationEn : q.explanationVi}
                      </p>
                      {q.evidenceParagraphId && (
                        <button
                          type="button"
                          onClick={() => onJumpToEvidence?.(q.evidenceParagraphId)}
                          className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Jump to evidence in review' : 'Xem lại đoạn dẫn chứng trong bài'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!isQuizSubmitted && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-xs font-semibold text-slate-500">
                {isEn
                  ? `${answeredCount} of ${mcqQuestions.length} answered`
                  : `Đã chọn ${answeredCount}/${mcqQuestions.length} câu`}
              </span>
              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={handleSubmitQuiz}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-black shadow-md transition-colors cursor-pointer"
              >
                {isEn ? 'Check Answers' : 'Chấm điểm trắc nghiệm'}
              </button>
            </div>
          )}
        </section>

        {/* PART 2: OPEN-ENDED ESSAY / CRITICAL REFLECTION */}
        <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {isEn ? 'Part 2 · Critical Film Reflection & AI Grading' : 'Phần 2 · Tự Luận Phê Bình & Chấm Bài Bằng AI'}
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {isEn ? 'Connect Cinema Themes to IELTS Writing & Speaking' : 'Kết Nối Chủ Đề Điện Ảnh Với IELTS Writing & Speaking'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isEn
                ? 'Write in Academic English to practice C1–C2 critical argumentation. Evaluated by Gemini AI (with instant offline rubric fallback).'
                : 'Viết bằng tiếng Anh học thuật để luyện tư duy nghị luận C1–C2. Chấm bằng Gemini AI (có chế độ chấm khung chuẩn ngoại tuyến nếu chưa nhập API Key).'}
            </p>
          </div>

          {gradingError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{gradingError}</span>
            </div>
          )}

          <div className="space-y-6">
            {essayPrompts.map((prompt, idx) => {
              const draft = essayDrafts[prompt.id] || '';
              const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;
              const evalRes = essayResults[prompt.id];
              const isGrading = gradingId === prompt.id;
              const isModelOpen = Boolean(showModelMap[prompt.id]);

              return (
                <div
                  key={prompt.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4"
                >
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                      {isEn ? `Critical Prompt ${idx + 1}` : `Câu hỏi tự luận ${idx + 1}`}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug pt-1">
                      {prompt.promptEn}
                    </p>
                    {!isEn && prompt.promptVi && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{prompt.promptVi}</p>
                    )}
                  </div>

                  <div>
                    <textarea
                      rows={5}
                      value={draft}
                      onChange={(e) => {
                        const next = { ...essayDrafts, [prompt.id]: e.target.value };
                        setEssayDrafts(next);
                        persistState({ essayDrafts: next });
                      }}
                      placeholder={
                        isEn
                          ? `Write at least ${prompt.minWords} words analyzing the film’s themes in Academic English...`
                          : `Viết tối thiểu ${prompt.minWords} từ bằng tiếng Anh học thuật để phân tích chủ đề phim...`
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none resize-y"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                      <span
                        className={`text-xs font-bold ${
                          words >= prompt.minWords ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {words} / {prompt.minWords}+ {isEn ? 'words' : 'từ'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setShowModelMap((prev) => ({ ...prev, [prompt.id]: !prev[prompt.id] }))
                          }
                          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Model Answer' : 'Bài mẫu'}</span>
                          {isModelOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          disabled={isGrading || words < 10}
                          onClick={() => handleEvaluateEssay(prompt)}
                          className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          {isGrading ? (
                            <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isGrading
                              ? (isEn ? 'Evaluating...' : 'Đang chấm...')
                              : apiKey
                              ? (isEn ? 'Grade with Gemini AI' : 'Chấm bằng Gemini AI')
                              : (isEn ? 'Check Key Concepts' : 'Kiểm tra ý chính')}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Evaluation Feedback Card */}
                  {evalRes && (
                    <div className="rounded-2xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-300">
                            {evalRes.mode === 'ai'
                              ? (isEn ? 'Gemini AI Examiner Report' : 'Đánh Giá Từ Gemini AI Examiner')
                              : (isEn ? 'Offline Concept Rubric Check' : 'Đánh Giá Khung Ý Chính Ngoại Tuyến')}
                          </span>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black">
                          {evalRes.overallScore} / 10
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: isEn ? 'Film Insight' : 'Hiểu phim', val: evalRes.comprehensionScore },
                          { label: isEn ? 'Critical Depth' : 'Chiều sâu', val: evalRes.criticalThinkingScore },
                          { label: isEn ? 'Academic Style' : 'Diễn đạt C1/C2', val: evalRes.academicExpressionScore }
                        ].map((s) => (
                          <div
                            key={s.label}
                            className="rounded-xl bg-white dark:bg-slate-900 border border-rose-200/70 dark:border-slate-800 p-2.5 text-center"
                          >
                            <div className="text-[10px] font-bold uppercase text-slate-500">{s.label}</div>
                            <div className="text-base font-black text-rose-700 dark:text-rose-300 mt-0.5">
                              {s.val}/10
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {evalRes.summaryFeedback}
                      </p>

                      {evalRes.strengths?.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                            {isEn ? 'Concepts Covered Well' : 'Luận Điểm Đã Nắm Tốt'}
                          </div>
                          <ul className="space-y-1">
                            {evalRes.strengths.map((st, i) => (
                              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{st}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {evalRes.missedConcepts?.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-black uppercase text-amber-700 dark:text-amber-400">
                            {isEn ? 'Points to Deepen' : 'Ý Nên Bổ Sung Để Trọn Vẹn Hơn'}
                          </div>
                          <ul className="space-y-1">
                            {evalRes.missedConcepts.map((mc, i) => (
                              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                <span>{mc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {evalRes.upgradedVersion && (
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
                          <div className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1">
                            {isEn ? 'C1–C2 Academic Upgrade' : 'Phiên Bản Nâng Cấp Học Thuật (C1–C2)'}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
                            {evalRes.upgradedVersion}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Collapsible Reference Checklist & Model Answer */}
                  {isModelOpen && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                      <div>
                        <div className="text-[11px] font-black uppercase text-slate-500 mb-1.5">
                          {isEn ? 'Key Analytical Checklist' : 'Danh sách luận điểm cần có'}
                        </div>
                        <ul className="space-y-1">
                          {prompt.keyPoints.map((kp, i) => (
                            <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                              <span className="text-rose-600 font-black">•</span>
                              <span>{isEn ? kp.en : kp.vi}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                        <div className="text-[11px] font-black uppercase text-rose-600 dark:text-rose-400 mb-1">
                          {isEn ? 'Model C1–C2 Response' : 'Bài mẫu tham khảo (C1–C2)'}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
                          {prompt.modelAnswerEn}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
