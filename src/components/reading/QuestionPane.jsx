import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Sparkles, 
  ArrowRight, 
  Eye, 
  Info, 
  Flag,
  Bookmark,
  Check,
  RefreshCw,
  AlertCircle,
  BookOpen,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import ImageViewerModal from '../ImageViewerModal';
import HeadingInfoTip from '../common/HeadingInfoTip';
import { explainReadingQuestion } from '../../services/geminiService';
import DistractorTrapExplainer from '../DistractorTrapExplainer';
import { evaluateQuestionAnswer } from '../../services/answerEvaluationService';
import { getTheoryContext, openTheoryModalWithContext } from '../../services/theoryContextService';
import { useTranslation } from '../../i18n';
import { safeSetRaw } from '../../utils/storageService.js';

export default function QuestionPane({
  passageTitle = '',
  passageParagraphs = [],
  questionGroups = [],
  userAnswers = {},
  flaggedQuestions = {},
  onToggleFlag,
  onAnswerChange,
  isSubmitted = false,
  showExplanationFor = null,
  onToggleExplanation,
  onLocateEvidence,
  fontSize = 'base',
  apiKey,
  model,
  onOpenSettings,
  onSaveToVocabNotebook,
  theme = 'standard',
  isSingleColumn = false
}) {
  const { isEn } = useTranslation();
  const [aiExplanations, setAiExplanations] = useState({}); // { [order]: data }
  const [loadingAiFor, setLoadingAiFor] = useState(null); // order
  const [aiErrorFor, setAiErrorFor] = useState({}); // { [order]: string }
  const [savedVocabIds, setSavedVocabIds] = useState({}); // { [word]: boolean }
  const [previewImage, setPreviewImage] = useState(null); // { url, title }
  const [diagramZoom, setDiagramZoom] = useState({}); // { [groupId]: scale }

  // Track clicks to handle double-click deselection on desktop and touch devices
  const lastOptionClickRef = useRef({});

  const handleOptionSelect = (qOrder, optValue) => {
    if (isSubmitted) return;
    const now = Date.now();
    const currentAns = String(userAnswers[qOrder] || '').trim().toUpperCase();
    const targetOpt = String(optValue || '').trim().toUpperCase();
    const last = lastOptionClickRef.current[qOrder] || { time: 0, opt: '', wasAlreadySelected: false };

    // If double-clicked / double-tapped on an ALREADY SELECTED option within 500ms -> deselect!
    if (
      last.wasAlreadySelected &&
      last.opt === targetOpt &&
      now - last.time > 0 &&
      now - last.time < 500
    ) {
      onAnswerChange(qOrder, '');
      lastOptionClickRef.current[qOrder] = { time: 0, opt: '', wasAlreadySelected: false };
      return;
    }

    // Otherwise select this option
    const wasAlready = currentAns === targetOpt;
    lastOptionClickRef.current[qOrder] = {
      time: now,
      opt: targetOpt,
      wasAlreadySelected: wasAlready
    };
    onAnswerChange(qOrder, optValue);
  };

  const handleOptionDoubleClick = (e, qOrder, optValue) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSubmitted) return;
    const last = lastOptionClickRef.current[qOrder];
    const currentAns = String(userAnswers[qOrder] || '').trim().toUpperCase();
    const targetOpt = String(optValue || '').trim().toUpperCase();

    // If native double-click fires on an already selected option -> deselect!
    if ((last && last.wasAlreadySelected) || currentAns === targetOpt) {
      onAnswerChange(qOrder, '');
      lastOptionClickRef.current[qOrder] = { time: 0, opt: '', wasAlreadySelected: false };
    }
  };

  const themeStyles = {
    standard: {
      container: 'bg-slate-50/50 text-slate-800',
      headerCard: 'bg-white border-slate-200 text-slate-900',
      instruction: 'text-slate-900',
      meta: 'text-slate-500',
      badge: 'bg-blue-50 text-blue-700 border-blue-100',
      note: 'text-slate-500',
      card: 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs',
      box: 'bg-slate-50 border-slate-200 text-slate-800',
      chip: 'bg-white border-slate-200',
      text: 'text-slate-900'
    },
    sepia: {
      container: 'bg-[#f4efe0]/40 text-[#2c3038]',
      headerCard: 'bg-[#fbf7ee] border-[#e8dfc8] text-[#2c3038]',
      instruction: 'text-[#24272e]',
      meta: 'text-[#776c56]',
      badge: 'bg-[#efe6cf] text-[#7d5612] border-[#ded3b6]',
      note: 'text-[#776c56]',
      card: 'bg-[#fbf7ee] border-[#e8dfc8] hover:border-[#dbcfae] text-[#2c3038] shadow-2xs',
      box: 'bg-[#f4efe0] border-[#e2d8c0] text-[#3c3f48]',
      chip: 'bg-[#fbf7ee] border-[#e2d8c0]',
      text: 'text-[#2c3038]'
    },
    slate: {
      container: 'bg-[#0b1120] text-[#e2e8f0]',
      headerCard: 'bg-[#1e293b] border-slate-800 text-slate-100',
      instruction: 'text-white',
      meta: 'text-slate-400',
      badge: 'bg-blue-950/80 text-blue-300 border-blue-800',
      note: 'text-slate-400',
      card: 'bg-[#1e293b] border-slate-800 hover:border-slate-700 text-slate-100 shadow-2xs',
      box: 'bg-slate-800/60 border-slate-700 text-slate-200',
      chip: 'bg-slate-800 border-slate-700',
      text: 'text-white'
    }
  };

  const ts = themeStyles[theme] || themeStyles.standard;

  const handleRequestAiExplanation = async (q) => {
    if (!apiKey) {
      if (onOpenSettings) onOpenSettings();
      return;
    }

    const qOrder = q.order || q.questionNumber || q.id;
    const qEvPara = q.evidenceParagraph || q.evidenceParagraphId;

    setLoadingAiFor(qOrder);
    setAiErrorFor(prev => ({ ...prev, [qOrder]: null }));

    try {
      // Find paragraph text
      const paraObj = passageParagraphs.find(p => p.id === qEvPara);
      const paragraphText = paraObj ? paraObj.text : '';

      const explanation = await explainReadingQuestion({
        passageTitle,
        paragraphText,
        question: q,
        userAnswer: userAnswers[qOrder],
        apiKey,
        model
      });

      setAiExplanations(prev => ({
        ...prev,
        [qOrder]: explanation
      }));
    } catch (err) {
      console.error('Lỗi khi tải giải thích AI:', err);
      setAiErrorFor(prev => ({
        ...prev,
        [qOrder]: err.message || (isEn ? 'Unable to generate AI explanation right now.' : 'Không thể tạo giải thích AI vào lúc này.')
      }));
    } finally {
      setLoadingAiFor(null);
    }
  };

  const handleSaveWord = (vocab) => {
    if (!onSaveToVocabNotebook) return;
    onSaveToVocabNotebook({
      id: `vocab-${Date.now()}-${Math.random()}`,
      phrase: vocab.word,
      meaningVi: `${vocab.meaningVi} ${vocab.collocation ? `(Cụm: ${vocab.collocation})` : ''}`,
      example: vocab.collocation || `Từ vựng trong bài đọc ${passageTitle}`,
      topic: 'general',
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
    setSavedVocabIds(prev => ({ ...prev, [vocab.word]: true }));
  };
  const renderFlagButton = (order) => {
    if (isSubmitted) return null;
    const isFlagged = !!flaggedQuestions[order];
    return (
      <button
        onClick={() => onToggleFlag && onToggleFlag(order)}
        title={isFlagged 
          ? (isEn ? "Remove review flag" : "Bỏ cắm cờ xem lại") 
          : (isEn ? "Flag for review" : "Cắm cờ để xem lại sau (Review flag)")}
        className={`p-1 rounded-md transition-colors ${
          isFlagged 
            ? 'text-amber-500 bg-amber-50 border border-amber-300 shadow-2xs' 
            : 'text-slate-300 hover:text-slate-500 hover:bg-slate-100'
        }`}
      >
        <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-400' : ''}`} />
      </button>
    );
  };
  const renderTFNGGroup = (group) => {
    const rawType = (group.type || '').replace(/-/g, '_').toLowerCase();
    const isYesNo = rawType === 'yes_no_not_given';
    const options = isYesNo ? ['YES', 'NO', 'NOT GIVEN'] : ['TRUE', 'FALSE', 'NOT GIVEN'];

    return (
      <div className="space-y-4">
        {group.questions.map(q => {
          const qOrder = q.order || q.questionNumber || q.id;
          const qText = q.questionText || q.text || '';
          const qAns = String(q.answer || q.correctAnswer || '').trim();
          const currentAns = userAnswers[qOrder] || '';
          const isCorrect = isSubmitted && currentAns.trim().toUpperCase() === qAns.toUpperCase();
          const isWrong = isSubmitted && currentAns && !isCorrect;

          return (
            <div 
              key={qOrder}
              id={`question-card-${qOrder}`}
              className={`p-4 rounded-xl border transition-all ${
                isSubmitted
                  ? isCorrect 
                    ? 'bg-emerald-50/50 border-emerald-300' 
                    : 'bg-rose-50/50 border-rose-300'
                  : ts.card
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                    {qOrder}
                  </span>
                  {renderFlagButton(qOrder)}
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {qText}
                  </p>

                  {/* Segmented Button Choice */}
                  <div className="flex flex-wrap gap-2 pt-1 select-none">
                    {options.map(opt => {
                      const isSelected = currentAns.toUpperCase() === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleOptionSelect(qOrder, opt)}
                          onDoubleClick={(e) => handleOptionDoubleClick(e, qOrder, opt)}
                          title={isSelected ? (isEn ? "Double-click to deselect" : "Double-click để bỏ chọn") : ""}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all border select-none touch-manipulation min-h-[40px] flex items-center justify-center ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm ring-2 ring-blue-200'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          } ${isSubmitted ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {renderExplanationCard(q)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMultipleChoiceGroup = (group) => {
    return (
      <div className="space-y-4">
        {group.questions.map(q => {
          const qOrder = q.order || q.questionNumber || q.id;
          const qText = q.questionText || q.text || '';
          const qAns = String(q.answer || q.correctAnswer || '').trim();
          const currentAns = userAnswers[qOrder] || '';
          const isCorrect = isSubmitted && currentAns.trim().toUpperCase() === qAns.toUpperCase();

          const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
          const normalizedOptions = (q.options || []).map((opt, idx) => {
            if (typeof opt === 'object' && opt !== null) {
              return {
                letter: String(opt.letter || opt.value || letters[idx]).toUpperCase(),
                text: opt.text || opt.label || ''
              };
            }
            const str = String(opt || '').trim();
            const m = str.match(/^([A-H])[\.\)\:\-\s]\s*(.*)$/i);
            if (m) {
              return { letter: m[1].toUpperCase(), text: m[2].trim() || str };
            }
            return { letter: letters[idx] || String.fromCharCode(65 + idx), text: str };
          });

          return (
            <div 
              key={qOrder}
              id={`question-card-${qOrder}`}
              className={`p-4 rounded-xl border transition-all ${
                isSubmitted
                  ? isCorrect 
                    ? 'bg-emerald-50/50 border-emerald-300' 
                    : 'bg-rose-50/50 border-rose-300'
                  : ts.card
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                    {qOrder}
                  </span>
                  {renderFlagButton(qOrder)}
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                    {qText}
                  </p>

                  <div className="space-y-2 pt-1 select-none">
                    {normalizedOptions.map(opt => {
                      const isSelected = currentAns.toUpperCase() === opt.letter.toUpperCase();
                      const isKey = isSubmitted && qAns.toUpperCase() === opt.letter.toUpperCase();

                      return (
                        <button
                          key={opt.letter}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleOptionSelect(qOrder, opt.letter)}
                          onDoubleClick={(e) => handleOptionDoubleClick(e, qOrder, opt.letter)}
                          title={isSelected ? (isEn ? "Double-click to deselect" : "Double-click để bỏ chọn") : ""}
                          className={`w-full text-left p-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-start gap-2.5 border select-none touch-manipulation min-h-[44px] ${
                            isSelected
                              ? 'bg-blue-50 text-blue-900 border-blue-400 ring-2 ring-blue-100 font-semibold'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          } ${isKey ? 'ring-2 ring-emerald-500 bg-emerald-50 text-emerald-950 font-bold' : ''}`}
                        >
                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {opt.letter}
                          </span>
                          <span className="leading-snug pt-0.5">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {renderExplanationCard(q)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMultiSelectGroup = (group) => {
    return (
      <div className="space-y-4">
        {group.questions.map(q => {
          const currentAns = userAnswers[q.order] || [];
          const selectedArray = Array.isArray(currentAns) ? currentAns : (currentAns ? currentAns.split(',') : []);

          const toggleOption = (letter) => {
            if (isSubmitted) return;
            const limit = q.maxSelect || 2;
            let updated;
            if (selectedArray.includes(letter)) {
              updated = selectedArray.filter(l => l !== letter);
            } else {
              if (selectedArray.length >= limit) {
                updated = [...selectedArray.slice(1), letter];
              } else {
                updated = [...selectedArray, letter];
              }
            }
            onAnswerChange(q.order, updated);
          };

          return (
            <div 
              key={q.order}
              id={`question-card-${q.order}`}
              className={`p-4 rounded-xl border space-y-3 ${ts.card}`}
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center shrink-0">
                  {q.order}
                </span>
                <div className="flex-1 space-y-3">
                  <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                    {q.questionText}
                  </p>
                  <div className="text-xs text-blue-600 font-medium">
                    (Choose {q.maxSelect || 2} options. Selected: {selectedArray.join(', ') || 'None'})
                  </div>

                  <div className="space-y-2 pt-1">
                    {q.options?.map(opt => {
                      const isSelected = selectedArray.includes(opt.letter);
                      return (
                        <button
                          key={opt.letter}
                          disabled={isSubmitted}
                          onClick={() => toggleOption(opt.letter)}
                          className={`w-full text-left p-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-start gap-2.5 border ${
                            isSelected
                              ? 'bg-indigo-50 text-indigo-900 border-indigo-400 ring-2 ring-indigo-100 font-semibold'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {opt.letter}
                          </span>
                          <span className="leading-snug pt-0.5">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {renderExplanationCard(q)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderCompletionGroup = (group) => {
    const rawBank = group.wordBank || group.options || group.questions?.[0]?.options || null;
    const resolvedWordBank = Array.isArray(rawBank)
      ? rawBank
          .map((item, idx) => {
            if (typeof item === 'object' && item !== null) {
              const key = item.key || item.letter || item.id || item.value || String.fromCharCode(65 + idx);
              const text = item.text || item.label || item.name || '';
              return { key, text };
            }
            return null;
          })
          .filter(item => item && item.text && String(item.text).trim() !== String(item.key).trim())
      : null;

    return (
      <div className="space-y-4">
        {/* Summary Passage / Context Box if available */}
        {group.summaryText && (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 text-sm leading-relaxed font-serif">
            <span className="text-xs font-bold font-sans text-blue-700 block mb-2 uppercase tracking-wide">
              Summary Context:
            </span>
            <p className="whitespace-pre-line">
              {group.summaryText}
            </p>
          </div>
        )}

        {/* Word Bank if available */}
        {resolvedWordBank && resolvedWordBank.length > 0 && (
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-700 block">Word Bank / Reference Options:</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {resolvedWordBank.map(item => (
                <div key={item.key} className="bg-white p-2 rounded-lg border border-slate-200 flex items-center gap-1.5 shadow-2xs">
                  <span className="font-bold text-blue-700 shrink-0">{item.key}.</span>
                  <span className="text-slate-800 truncate" title={item.text}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {group.questions.map(q => {
          const qOrder = q.order || q.questionNumber || q.id;
          const qText = q.questionText || q.text || '';
          const qAns = String(q.answer || q.correctAnswer || '').trim();
          const currentAns = userAnswers[qOrder] || '';
          const evalRes = evaluateQuestionAnswer(q, currentAns);
          const isCorrect = isSubmitted && evalRes.isCorrect;

          return (
            <div 
              key={qOrder}
              id={`question-card-${qOrder}`}
              className={`p-4 rounded-xl border transition-all ${
                isSubmitted
                  ? isCorrect 
                    ? 'bg-emerald-50/50 border-emerald-300' 
                    : 'bg-rose-50/50 border-rose-300'
                  : ts.card
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                    {qOrder}
                  </span>
                  {renderFlagButton(qOrder)}
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">
                    {qText}
                  </p>

                  <div className="pt-1">
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={currentAns}
                      onChange={(e) => onAnswerChange(qOrder, e.target.value)}
                      placeholder={resolvedWordBank && resolvedWordBank.length > 0 ? "Enter letter or phrase..." : "Type your answer..."}
                      className={`w-full sm:max-w-md px-3.5 py-2 rounded-xl text-sm border focus:outline-hidden focus:ring-2 transition-all ${
                        isSubmitted
                          ? isCorrect 
                            ? 'bg-emerald-100 text-emerald-950 border-emerald-400' 
                            : 'bg-rose-100 text-rose-950 border-rose-400'
                          : 'bg-slate-50 focus:bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-100'
                      }`}
                    />
                  </div>

                  {renderExplanationCard(q)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMatchingGroup = (group) => {
    const rawRefList = group.headings || group.headingsList || group.features || group.options || group.questions?.[0]?.options || null;
    const referenceItems = Array.isArray(rawRefList)
      ? rawRefList
          .map((item, idx) => {
            if (typeof item === 'object' && item !== null) {
              const id = item.id || item.letter || item.key || item.value || String.fromCharCode(65 + idx);
              const text = item.text || item.name || item.label || '';
              return { id, text };
            }
            return null;
          })
          .filter(item => item && item.text && String(item.text).trim().toUpperCase() !== String(item.id).trim().toUpperCase() && !/^Paragraph\s+[A-Z]$/i.test(String(item.text).trim()))
      : null;

    const isHeadingsGroup = Boolean(group.headings || group.headingsList || (group.type || '').includes('heading'));

    return (
      <div className="space-y-4">
        {/* Headings or Features Reference Box */}
        {referenceItems && referenceItems.length > 0 && (
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-700 block">
              {isHeadingsGroup ? 'List of Headings:' : 'List of Features / Categories:'}
            </span>
            <div className="space-y-1 text-xs">
              {referenceItems.map(item => (
                <div key={item.id} className="bg-white p-2 rounded-lg border border-slate-200 flex items-start gap-2 shadow-2xs">
                  <span className="font-bold text-blue-700 shrink-0">{item.id}.</span>
                  <span className="text-slate-800 leading-tight">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {group.questions.map(q => {
          const qOrder = q.order || q.questionNumber || q.id;
          const qText = q.questionText || q.text || '';
          const qAns = String(q.answer || q.correctAnswer || '').trim();
          const currentAns = userAnswers[qOrder] || '';
          const isCorrect = isSubmitted && currentAns.trim().toUpperCase() === qAns.toUpperCase();

          const optionsList = group.headings 
            ? group.headings.map(h => h.id || h.letter) 
            : group.headingsList
              ? group.headingsList.map(h => h.id || h.letter)
              : group.features 
                ? group.features.map(f => f.letter || f.id) 
                : group.options && group.options.length > 0
                  ? group.options.map(o => (typeof o === 'object' ? (o.letter || o.id || o.value) : o))
                  : (q.options && q.options.length > 0)
                    ? q.options.map(o => (typeof o === 'object' ? (o.letter || o.id || o.value) : o))
                    : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

          return (
            <div 
              key={qOrder}
              id={`question-card-${qOrder}`}
              className={`p-4 rounded-xl border transition-all ${
                isSubmitted
                  ? isCorrect 
                    ? 'bg-emerald-50/50 border-emerald-300' 
                    : 'bg-rose-50/50 border-rose-300'
                  : ts.card
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                    {qOrder}
                  </span>
                  {renderFlagButton(qOrder)}
                </div>
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                      {qText}
                    </p>
                  </div>

                  {/* Dropdown / Segmented selector */}
                  <div className="flex flex-wrap gap-1.5 pt-1 select-none">
                    {optionsList.map(opt => {
                      const isSelected = currentAns.toUpperCase() === String(opt).toUpperCase();
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleOptionSelect(qOrder, opt)}
                          onDoubleClick={(e) => handleOptionDoubleClick(e, qOrder, opt)}
                          title={isSelected ? (isEn ? "Double-click to deselect" : "Double-click để bỏ chọn") : ""}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border select-none touch-manipulation ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {renderExplanationCard(q)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderExplanationCard = (q) => {
    if (!isSubmitted) return null;

    const qOrder = q.order || q.questionNumber || q.id;
    const qAns = q.answer ?? q.correctAnswer ?? '';
    const qEvPara = q.evidenceParagraph || q.evidenceParagraphId || '';
    const qEvQuote = q.evidenceQuote || q.evidence || '';
    const qExplanation = isEn
      ? (q.explanationEn || q.explanation || '')
      : (q.explanation || q.explanationEn || '');

    const isExpanded = showExplanationFor === qOrder;
    const currentAns = userAnswers[qOrder] || '';
    const evalResult = evaluateQuestionAnswer(q, currentAns);
    const isCorrect = evalResult.isCorrect;

    return (
      <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600">{isEn ? 'Correct Answer:' : 'Đáp án đúng:'}</span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-black">
              {qAns}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {qEvPara && (
              <button
                onClick={() => onLocateEvidence && onLocateEvidence(qEvPara)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md border border-blue-200 transition-colors"
                title={isEn ? "Scroll to paragraph containing evidence" : "Cuộn tới đoạn văn chứa đáp án"}
              >
                <Eye className="w-3 h-3" />
                <span>{isEn ? `View Para ${qEvPara}` : `Xem đoạn ${qEvPara}`}</span>
              </button>
            )}

            <button
              onClick={() => onToggleExplanation && onToggleExplanation(qOrder)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors"
            >
              <HelpCircle className="w-3 h-3 text-slate-500" />
              <span>{isExpanded ? (isEn ? 'Collapse explanation' : 'Thu gọn giải thích') : (isEn ? 'Detailed explanation' : 'Giải thích chi tiết')}</span>
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3 animate-fadeIn">
            {/* Cambridge Distractor Trap Explainer (Automatic Offline Analysis) */}
            {!isCorrect && (
              <DistractorTrapExplainer
                question={q}
                userAnswer={userAnswers[qOrder]}
                correctAnswer={qAns}
                evidenceQuote={qEvQuote}
                skill="reading"
                onSaveMistake={(mistake) => {
                  try {
                    const raw = localStorage.getItem('ielts_mistakes_log') || '[]';
                    const list = JSON.parse(raw);
                    safeSetRaw('ielts_mistakes_log', JSON.stringify([mistake, ...list]));
                  } catch (e) {
                    console.warn('Failed to save mistake:', e);
                  }
                }}
              />
            )}

            {qEvQuote && (
              <div className="space-y-1">
                <span className="font-bold text-amber-900 block text-[11px]">{isEn ? 'Passage Evidence Quote:' : 'Trích dẫn bằng chứng trong bài:'}</span>
                <p className="italic text-amber-950 font-serif bg-white/80 p-2.5 rounded-lg border border-amber-200/60 leading-relaxed text-xs">
                  "{qEvQuote}"
                </p>
              </div>
            )}
            <div className="space-y-1">
              <span className="font-bold text-amber-900 block text-[11px]">{isEn ? 'Paraphrasing Analysis & Cambridge Rationale:' : 'Phân tích Paraphrasing & Lời giải Cambridge:'}</span>
              <p className="text-slate-700 leading-relaxed bg-white/60 p-2.5 rounded-lg border border-amber-100 text-xs">
                {qExplanation}
              </p>
            </div>

            {/* AI On-Demand Explanation Section */}
            <div className="pt-2 border-t border-amber-200/80">
              {!aiExplanations[qOrder] ? (
                <button
                  disabled={loadingAiFor === qOrder}
                  onClick={() => handleRequestAiExplanation(q)}
                  className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-70"
                >
                  {loadingAiFor === qOrder ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{isEn ? 'AI analyzing distractor traps & paraphrasing...' : 'AI đang mổ xẻ bẫy & lập bản đồ Paraphrase...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isEn ? 'Analyze Traps & Advanced Vocabulary with AI' : 'Mổ xẻ bẫy & Từ vựng chuyên sâu bằng AI'}</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between pb-1 border-b border-amber-200">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5 text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>{isEn ? 'AI Examiner In-Depth Analysis:' : 'Phân Tích Chuyên Sâu Của Giám Khảo AI:'}</span>
                    </span>
                    <button
                      onClick={() => handleRequestAiExplanation(q)}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isEn ? 'Re-analyze' : 'Phân tích lại'}</span>
                    </button>
                  </div>

                  {/* 1. Mổ xẻ bẫy đề thi (Trap Analysis) */}
                  {aiExplanations[qOrder].trapAnalysis && (
                    <div className="bg-rose-50/80 border border-rose-200 p-2.5 rounded-lg space-y-1">
                      <span className="font-bold text-rose-900 block text-[11px] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-rose-600" />
                        <span>{isEn ? 'Exam Trap Analysis:' : 'Mổ xẻ bẫy đề thi (Trap Analysis):'}</span>
                      </span>
                      <p className="text-rose-950 text-xs leading-relaxed">
                        {aiExplanations[qOrder].trapAnalysis}
                      </p>
                    </div>
                  )}

                  {/* 2. Lập luận từng bước */}
                  {aiExplanations[qOrder].stepByStepReasoning && (
                    <div className="bg-white/80 border border-amber-200 p-2.5 rounded-lg space-y-1">
                      <span className="font-bold text-slate-800 block text-[11px]">{isEn ? 'Step-by-step reasoning for this answer:' : 'Lập luận từng bước vì sao chọn đáp án này:'}</span>
                      <p className="text-slate-700 text-xs leading-relaxed">
                        {aiExplanations[qOrder].stepByStepReasoning}
                      </p>
                    </div>
                  )}

                  {/* 3. Bản đồ Paraphrase Map */}
                  {aiExplanations[qOrder].paraphraseMap && aiExplanations[qOrder].paraphraseMap.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="font-bold text-amber-900 block text-[11px]">{isEn ? 'Keyword Paraphrase Map:' : 'Bản đồ biến đổi từ khóa (Paraphrase Map):'}</span>
                      <div className="grid grid-cols-1 gap-1.5">
                        {aiExplanations[qOrder].paraphraseMap.map((pMap, idx) => (
                          <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs gap-2">
                            <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              {pMap.questionKeyword}
                            </span>
                            <ArrowRight className="w-3 h-3 text-blue-500 shrink-0" />
                            <span className="font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                              {pMap.passageEquivalent}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. Dịch song ngữ câu bằng chứng */}
                  {aiExplanations[qOrder].bilingualTranslation && (
                    <div className="bg-blue-50/70 border border-blue-200 p-2.5 rounded-lg space-y-1">
                      <span className="font-bold text-blue-900 block text-[11px]">{isEn ? 'Evidence sentence translation:' : 'Dịch nghĩa tiếng Việt câu bằng chứng:'}</span>
                      <p className="text-blue-950 text-xs leading-relaxed italic">
                        "{aiExplanations[qOrder].bilingualTranslation}"
                      </p>
                    </div>
                  )}

                  {/* 5. Từ vựng C1/C2 & Nút 1-chạm lưu Sổ tay */}
                  {aiExplanations[qOrder].keyVocabulary && aiExplanations[qOrder].keyVocabulary.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="font-bold text-amber-900 block text-[11px]">{isEn ? 'Key Academic Vocabulary:' : 'Từ vựng học thuật quan trọng:'}</span>
                      <div className="space-y-1.5">
                        {aiExplanations[qOrder].keyVocabulary.map((vItem, vIdx) => {
                          const isSaved = savedVocabIds[vItem.word];
                          return (
                            <div key={vIdx} className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between gap-2 text-xs">
                              <div>
                                <span className="font-bold text-slate-900">{vItem.word}</span>
                                {vItem.ipa && <span className="text-slate-400 font-mono text-[11px] ml-1.5">[{vItem.ipa}]</span>}
                                <p className="text-slate-600 text-[11px] mt-0.5">{vItem.meaningVi}</p>
                              </div>
                              <button
                                onClick={() => handleSaveWord(vItem)}
                                disabled={isSaved}
                                className={`shrink-0 p-1.5 rounded-md border text-[11px] font-bold flex items-center gap-1 transition-all ${
                                  isSaved
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 hover:scale-102'
                                }`}
                                title={isSaved ? (isEn ? "Saved to notebook" : "Đã lưu vào sổ tay") : (isEn ? "Save to C1/C2 Vocab Notebook" : "Lưu từ này vào Sổ tay từ vựng C1/C2")}
                              >
                                {isSaved ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    <span>{isEn ? 'Saved' : 'Đã lưu'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Bookmark className="w-3 h-3 text-amber-600" />
                                    <span>{isEn ? 'Save' : 'Lưu từ'}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {aiErrorFor[qOrder] && (
                <div className="mt-2 p-2 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {aiErrorFor[qOrder]}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    );
  };

  const questionFontSizeClasses = {
    sm: 'text-[13px]',
    base: 'text-[14px]',
    lg: 'text-[16px]'
  };

  return (
    <div className={`${isSingleColumn ? 'flex flex-col px-4 sm:px-6 pt-4 pb-10 space-y-6 sm:space-y-8' : 'h-full flex flex-col overflow-y-auto px-3 sm:px-6 pt-4 pb-28 sm:pb-32 space-y-6 sm:space-y-8'} transition-colors duration-150 ${ts.container} ${questionFontSizeClasses[fontSize] || questionFontSizeClasses.base}`}>
      {questionGroups.map((group, idx) => (
        <div key={group.id || idx} className="space-y-4">
          {/* Group Header Card */}
          <div className={`p-3.5 sm:p-4 rounded-2xl border shadow-2xs space-y-2 transition-colors duration-150 ${ts.headerCard}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${ts.badge}`}>
                  Questions {group.questions[0]?.order || group.questions[0]?.questionNumber} - {group.questions[group.questions.length - 1]?.order || group.questions[group.questions.length - 1]?.questionNumber}
                </span>
                <HeadingInfoTip
                  content={[
                    group.instructionEn || group.instruction || group.instructions,
                    group.extraNotes
                  ].filter(Boolean).join('\n\n')}
                  title={isEn ? "Reading Instructions & Notes" : "Hướng Dẫn Phần Đọc & Ghi Chú"}
                  isEn={isEn}
                />
              </div>
              <span className={`text-[11px] font-semibold ${ts.meta}`}>
                {group.questions.length} {group.questions.length > 1 ? 'questions' : 'question'}
              </span>
            </div>
            {(() => {
              const theoryCtx = getTheoryContext({
                skill: 'reading',
                questionType: group.type,
                isEn
              });
              if (!theoryCtx) return null;
              return (
                <div className="pt-2 mt-2 border-t border-slate-100/70 flex items-center justify-between flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openTheoryModalWithContext(theoryCtx)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50/80 hover:bg-blue-100 text-blue-900 border border-blue-200/80 text-[11px] font-bold transition-colors cursor-pointer"
                    title={theoryCtx.tip}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{theoryCtx.badge}</span>
                  </button>
                  <a
                    href={theoryCtx.gitbookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline shrink-0"
                    title={isEn ? "Read detailed strategy guide on GitBook" : "Đọc cẩm nang chi tiết trên GitBook"}
                  >
                    <span>{isEn ? "Web Guide" : "Bản Web"}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              );
            })()}
          </div>

          {/* Group Diagram / Illustration / Map (If Present) */}
          {(group.diagramImageUrl || group.imageUrl || group.mapImageUrl) && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-900 relative shadow-sm">
              <div className="absolute top-2 right-2 z-10 flex items-center space-x-1 bg-slate-900/85 backdrop-blur-xs p-1 rounded-lg border border-slate-700 text-white shadow-md">
                <button
                  type="button"
                  onClick={() => setDiagramZoom(prev => ({
                    ...prev,
                    [group.id || idx]: Math.min((prev[group.id || idx] || 1) + 0.25, 2.5)
                  }))}
                  className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  title={isEn ? "Zoom in" : "Phóng to"}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDiagramZoom(prev => ({
                    ...prev,
                    [group.id || idx]: Math.max((prev[group.id || idx] || 1) - 0.25, 0.75)
                  }))}
                  className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  title={isEn ? "Zoom out" : "Thu nhỏ"}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDiagramZoom(prev => ({
                    ...prev,
                    [group.id || idx]: 1
                  }))}
                  className="px-1.5 py-0.5 text-[10px] font-bold hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  title={isEn ? "Reset (100%)" : "Cỡ chuẩn (100%)"}
                >
                  {Math.round((diagramZoom[group.id || idx] || 1) * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImage({
                    url: group.diagramImageUrl || group.imageUrl || group.mapImageUrl,
                    title: group.title || (isEn ? "Reading Diagram / Illustration" : "Sơ đồ minh họa bài đọc")
                  })}
                  className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  title={isEn ? "Full Screen View" : "Mở toàn màn hình"}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-auto max-h-[380px] flex items-center justify-center p-3 bg-slate-950">
                <img
                  src={group.diagramImageUrl || group.imageUrl || group.mapImageUrl}
                  alt={group.title || (isEn ? "Reading Diagram" : "Sơ đồ bài đọc")}
                  style={{
                    transform: `scale(${diagramZoom[group.id || idx] || 1})`,
                    transformOrigin: 'center center'
                  }}
                  className="max-w-full h-auto transition-transform duration-150 rounded-lg cursor-pointer"
                  onClick={() => setPreviewImage({
                    url: group.diagramImageUrl || group.imageUrl || group.mapImageUrl,
                    title: group.title || (isEn ? "Reading Diagram / Illustration" : "Sơ đồ minh họa bài đọc")
                  })}
                />
              </div>
              <div className="px-3 py-1.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>{isEn ? "💡 Click image or use controls to inspect diagram details" : "💡 Nhấp vào ảnh hoặc dùng nút điều khiển để soi chi tiết sơ đồ"}</span>
                <span className="text-slate-500 font-mono text-[10px]">{isEn ? "HD Diagram" : "Sơ đồ HD"}</span>
              </div>
            </div>
          )}

          {/* Render by Question Group Type */}
          {(() => {
            const rawType = (group.type || '').replace(/-/g, '_').toLowerCase();
            const isTFNG = rawType === 'true_false_not_given' || rawType === 'yes_no_not_given';
            const isMCSingle = rawType === 'multiple_choice_single' || rawType === 'multiple_choice';
            const isMCMulti = rawType === 'multiple_choice_multi' || rawType === 'multiple_choice_multiple';
            const isMatching = rawType.includes('matching') || rawType.includes('classification');
            const isCompletion = rawType.includes('completion') || rawType.includes('short_answer');

            if (isTFNG) return renderTFNGGroup(group);
            if (isMCSingle) return renderMultipleChoiceGroup(group);
            if (isMCMulti) return renderMultiSelectGroup(group);
            if (isCompletion) return renderCompletionGroup(group);
            if (isMatching) return renderMatchingGroup(group);
            return renderCompletionGroup(group);
          })()}
        </div>
      ))}

      {/* Fullscreen Interactive Image Viewer Modal */}
      {previewImage && (
        <ImageViewerModal
          isOpen={!!previewImage}
          onClose={() => setPreviewImage(null)}
          imageUrl={previewImage.url}
          title={previewImage.title}
        />
      )}
    </div>
  );
}