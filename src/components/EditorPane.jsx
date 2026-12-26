import React, { useState, useEffect, useRef } from 'react';
import { 
  CheckCircle, 
  AlertCircle, 
  SpellCheck, 
  Gauge, 
  Sparkles, 
  FileText, 
  Layers, 
  Save, 
  BarChart2, 
  ChevronDown,
  Info,
  Bookmark,
  ArrowRight,
  Plus,
  Check,
  RotateCcw,
  ListOrdered,
  GitCommit,
  SlidersHorizontal,
  ShieldAlert,
  Zap,
  Copy,
  Trash2,
  Type
} from 'lucide-react';
import { analyzeParagraphs, analyzeLexicalDiversity, calculateWpm } from '../utils/textAnalytics';
import InSituLexicalUpgrader from './InSituLexicalUpgrader';
import { analyzeTask1Overview } from '../services/evaluation/task1AndTask2Analyzers';
import { useTranslation } from '../i18n/index.js';
import { analyzeTask2Coherence } from '../utils/coherenceAnalyzer';
import { analyzeSentenceStructures } from '../services/sentenceAnalyzer';
import { findLexicalUpgrades } from '../data/academicThesaurus';
import { safeGet, safeSet, safeSetRaw } from '../utils/storageService.js';

const Task1DataCoverageModal = React.lazy(() => import('./Task1DataCoverageModal'));
const Task2CoherenceModal = React.lazy(() => import('./Task2CoherenceModal'));
const SentenceHeatmapModal = React.lazy(() => import('./SentenceHeatmapModal'));

export default function EditorPane({
  essayText,
  setEssayText,
  outlineText,
  setOutlineText,
  task,
  mode,
  timeElapsed,
  lastSaved,
  onOpenParaphrase,
  onOpenSlideOver,
  onSubmitEssay,
  onEditorFocus,
  writingViewMode = 'pro',
  onToggleWritingViewMode,
  onAddVocab,
  isSingleColumn = false
}) {
  const { t, isEn } = useTranslation();
  const [spellcheckEnabled, setSpellcheckEnabled] = useState(mode === 'practice');
  const [editorFontSize, setEditorFontSize] = useState(() => safeGet('ielts_writing_editor_font_size', 'base'));
  const [copiedEssay, setCopiedEssay] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isMetricsMenuOpen, setIsMetricsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('essay'); // 'essay' | 'outline'
  const [showParagraphDetails, setShowParagraphDetails] = useState(false);
  const [outlineMode, setOutlineMode] = useState('scaffold'); // 'scaffold' | 'raw'
  const isTask1 = task?.taskNumber === 1 || task?.isTask1;
  const [isTask1CoverageOpen, setIsTask1CoverageOpen] = useState(false);
  const [isTask2CoherenceOpen, setIsTask2CoherenceOpen] = useState(false);

  // In-situ Lexical Upgrader state
  const [lexicalUpgrader, setLexicalUpgrader] = useState({
    isOpen: false,
    selectedWord: '',
    selectionRange: null // { start: number, end: number } | null
  });
  const textareaRef = useRef(null);

  const [scaffold, setScaffold] = useState({
    intro: '',
    overviewOrThesis: '',
    body1: '',
    body2: '',
    conclusion: ''
  });
  const [scaffoldInserted, setScaffoldInserted] = useState(false);

  const handleScaffoldChange = (field, val) => {
    setScaffold(prev => ({ ...prev, [field]: val }));
  };

  const handleInsertOutlineIntoEssay = () => {
    const parts = [];
    if (scaffold.intro.trim()) parts.push(scaffold.intro.trim());
    if (scaffold.overviewOrThesis.trim()) parts.push(scaffold.overviewOrThesis.trim());
    if (scaffold.body1.trim()) parts.push(scaffold.body1.trim());
    if (scaffold.body2.trim()) parts.push(scaffold.body2.trim());
    if (!isTask1 && scaffold.conclusion.trim()) parts.push(scaffold.conclusion.trim());

    if (parts.length === 0) {
      alert(isEn
        ? 'Please enter at least 1 idea in the outline scaffold before inserting into your essay.'
        : 'Vui lòng nhập ít nhất 1 ý trong khung dàn ý trước khi chèn vào bài viết.');
      return;
    }

    const generatedText = parts.join('\n\n');
    if (!essayText.trim()) {
      setEssayText(generatedText);
    } else {
      setEssayText(prev => prev + '\n\n' + generatedText);
    }
    setScaffoldInserted(true);
    setTimeout(() => setScaffoldInserted(false), 2500);
    setActiveTab('essay');
  };

  // Compute live analytics on deferredEssayText so keystrokes always paint at 60fps
  const deferredEssayText = React.useDeferredValue(essayText);

  const paragraphs = React.useMemo(
    () => analyzeParagraphs(deferredEssayText, task.taskNumber),
    [deferredEssayText, task.taskNumber]
  );
  const totalWords = React.useMemo(
    () => paragraphs.reduce((acc, p) => acc + p.words, 0),
    [paragraphs]
  );
  const lexicalData = React.useMemo(
    () => analyzeLexicalDiversity(deferredEssayText),
    [deferredEssayText]
  );
  const currentWpm = calculateWpm(totalWords, timeElapsed);

  const isWordCountMet = totalWords >= task.minWords;
  const wordDiff = task.minWords - totalWords;
  const wordProgressPct = task?.minWords ? Math.min(100, Math.round((totalWords / task.minWords) * 100)) : 0;

  // Auto-grow textarea height smoothly in 1-Column mode so writers never fight double scrollbars
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (isSingleColumn && activeTab === 'essay') {
      el.style.height = 'auto';
      el.style.height = `${Math.max(440, el.scrollHeight)}px`;
    } else {
      el.style.height = '';
    }
  }, [essayText, isSingleColumn, activeTab, editorFontSize]);

  // Reset clear confirmation automatically after 3.5 seconds
  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const handleChangeEditorFontSize = (size) => {
    setEditorFontSize(size);
    safeSet('ielts_writing_editor_font_size', size);
  };

  const handleCopyEssay = async () => {
    if (!essayText?.trim()) return;
    try {
      await navigator.clipboard.writeText(essayText);
      setCopiedEssay(true);
      setTimeout(() => setCopiedEssay(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const handleClearEssay = () => {
    if (!essayText?.trim()) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setEssayText('');
    setConfirmClear(false);
    textareaRef.current?.focus();
  };

  const editorTypographyClass =
    editorFontSize === 'lg'
      ? 'text-[17px] sm:text-[18.5px] leading-[1.9]'
      : editorFontSize === 'sm'
        ? 'text-[14px] sm:text-[15px] leading-[1.75]'
        : 'text-[15.5px] sm:text-[16.5px] leading-[1.85]';

  const task1OverviewCheck = React.useMemo(() => {
    if (!isTask1) return null;
    const rawParas = paragraphs.map(p => p.text).filter(Boolean);
    return analyzeTask1Overview(rawParas);
  }, [isTask1, paragraphs]);

  const task2CoherenceCheck = React.useMemo(() => {
    if (isTask1) return null;
    return analyzeTask2Coherence(deferredEssayText);
  }, [isTask1, deferredEssayText]);

  const [isSentenceHeatmapOpen, setIsSentenceHeatmapOpen] = useState(false);
  const [isMoreToolsOpen, setIsMoreToolsOpen] = useState(false);
  const moreToolsRef = useRef(null);
  const metricsMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreToolsRef.current && !moreToolsRef.current.contains(e.target)) {
        setIsMoreToolsOpen(false);
      }
      if (metricsMenuRef.current && !metricsMenuRef.current.contains(e.target)) {
        setIsMetricsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const sentenceAnalysis = React.useMemo(() => {
    return analyzeSentenceStructures(deferredEssayText);
  }, [deferredEssayText]);

  // Distraction-Free Zen Typing Mode
  const [isActivelyTyping, setIsActivelyTyping] = useState(false);
  const [isToolbarHovered, setIsToolbarHovered] = useState(false);
  const typingTimerRef = useRef(null);

  const handleUserTyping = () => {
    setIsActivelyTyping(true);
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = setTimeout(() => {
      setIsActivelyTyping(false);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  // Textarea word selection detection for in-situ upgrading
  const handleTextareaSelection = (e) => {
    if (!e || !e.target) return;
    const start = e.target.selectionStart;
    const end = e.target.selectionEnd;
    if (typeof start === 'number' && typeof end === 'number' && start !== end && end - start <= 50) {
      const selected = e.target.value.substring(start, end).trim();
      // Only trigger if selection is between 2 and 45 characters and not containing line breaks
      if (selected.length >= 2 && !selected.includes('\n')) {
        setLexicalUpgrader({
          isOpen: true,
          selectedWord: selected,
          selectionRange: { start, end }
        });
      }
    }
  };

  const handleOpenUpgraderForWord = (word) => {
    if (!word) return;
    setLexicalUpgrader({
      isOpen: true,
      selectedWord: word.trim(),
      selectionRange: null
    });
  };

  const handleApplyLexicalReplacement = (oldWord, newWord) => {
    if (!newWord) return;

    if (lexicalUpgrader.selectionRange) {
      const { start, end } = lexicalUpgrader.selectionRange;
      const nextText = essayText.slice(0, start) + newWord + essayText.slice(end);
      setEssayText(nextText);
    } else {
      // Replace the first match of oldWord in the essay text
      const cleanOld = oldWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const reg = new RegExp(`\\b${cleanOld}\\b`, 'i');
      if (reg.test(essayText)) {
        const nextText = essayText.replace(reg, newWord);
        setEssayText(nextText);
      } else {
        setEssayText(prev => prev.replace(oldWord, newWord));
      }
    }

    // Refocus textarea after replacement
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 80);
  };

  const handleSaveVocabToNotebook = (vocabItem) => {
    if (onAddVocab) {
      onAddVocab(vocabItem);
    } else {
      try {
        const raw = localStorage.getItem('ielts_vocab_notebook') || '[]';
        const list = JSON.parse(raw);
        const updated = [vocabItem, ...list.filter(v => v.phrase !== vocabItem.phrase)];
        safeSetRaw('ielts_vocab_notebook', JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to save to localStorage:', err);
      }
    }
  };

  return (
    <div className={`flex flex-col flex-1 bg-slate-50 ${isSingleColumn ? '' : 'h-full overflow-hidden'}`}>
      
      {/* Top Editor Toolbar (Compact, Zero Overflow in Split-Screen) */}
      <div 
        onMouseEnter={() => setIsToolbarHovered(true)}
        onMouseLeave={() => setIsToolbarHovered(false)}
        className="bg-white border-b border-slate-200 px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 sm:gap-2 shadow-2xs shrink-0 relative z-20"
      >
        
        {/* Left: Tab Switcher (Essay vs Scratchpad) */}
        <div className="flex items-center space-x-1 bg-slate-100 p-0.5 sm:p-1 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab('essay')}
            className={`flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'essay' 
                ? 'bg-white text-slate-900 shadow-2xs font-bold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{isEn ? 'Essay' : 'Bài Viết'}</span>
          </button>
          <button
            onClick={() => setActiveTab('outline')}
            className={`flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'outline' 
                ? 'bg-white text-slate-900 shadow-2xs font-bold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{isEn ? 'Outline' : 'Dàn Ý'}</span>
          </button>
        </div>

        {/* Right: Live Metrics & Helper Tools */}
        <div className="flex items-center space-x-1 sm:space-x-1.5 text-xs shrink-0">
          
          {/* Word Count Badge */}
          <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg font-bold border transition-colors shrink-0 text-xs ${
            isWordCountMet 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            {isWordCountMet ? (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            )}
            <span>{totalWords}/{task.minWords} {isEn ? 'words' : 'từ'}</span>
          </div>

          {/* Minimal Mode vs Pro Studio Mode auxiliary indicators */}
          {/* On mobile (< md), ALWAYS use the clean Metrics Menu popover to prevent row crowding. On desktop, only show popover if writingViewMode === 'minimal'. */}
          <div className={`${writingViewMode === 'minimal' ? 'relative shrink-0' : 'md:hidden relative shrink-0'}`} ref={metricsMenuRef}>
            <button
                type="button"
                onClick={() => setIsMetricsMenuOpen(!isMetricsMenuOpen)}
                className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isMetricsMenuOpen
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-inner'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
                title={isEn ? "Open essay analysis metrics overview" : "Mở bảng tóm tắt chỉ số phân tích bài viết"}
              >
                <BarChart2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-medium hidden sm:inline">{isEn ? "Analytics Metrics" : "Chỉ Số Phân Tích"}</span>
                <span className="font-medium sm:hidden">{isEn ? "Metrics" : "Chỉ số"}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isMetricsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMetricsMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2 text-xs">
                  <div className="text-[11px] font-bold text-slate-400 px-1 uppercase tracking-wider">
                    {isEn ? "Real-time Essay Analytics" : "Chỉ số phân tích trực tiếp"}
                  </div>
                  
                  {/* Lexical Diversity (TTR) */}
                  <div 
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-slate-700 font-medium"
                    title={isEn ? "Type-Token Ratio: Vocabulary diversity, non-repetition (Target: > 50%)" : "Type-Token Ratio: Tỷ lệ từ vựng phong phú, không lặp lại (Mục tiêu: > 50%)"}
                  >
                    <span className="text-slate-500 font-bold">{isEn ? "Lexical (TTR):" : "Từ vựng (TTR):"}</span>
                    <span className={`font-bold ${lexicalData.ttr >= 50 ? 'text-emerald-700' : 'text-slate-700'}`}>
                      {lexicalData.ttr}%
                    </span>
                  </div>

                  {/* Task 1 Cambridge Data & Overview Live Inspector */}
                  {isTask1 && (
                    <button
                      onClick={() => {
                        setIsMetricsMenuOpen(false);
                        setIsTask1CoverageOpen(true);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        task1OverviewCheck?.hasOverview && !task1OverviewCheck?.hasRawData
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      }`}
                      title={isEn ? "Check Task 1 data coverage & Overview paragraph (Cambridge standard)" : "Kiểm tra mức độ bao phủ số liệu & đoạn Overview Task 1 theo chuẩn Cambridge"}
                    >
                      <div className="flex items-center space-x-1.5">
                        <BarChart2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{isEn ? "Task 1 Coverage" : "Phủ Số Liệu Task 1"}</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                        task1OverviewCheck?.hasOverview && !task1OverviewCheck?.hasRawData
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-amber-200 text-amber-900'
                      }`}>
                        {task1OverviewCheck?.hasOverview ? (task1OverviewCheck?.hasRawData ? (isEn ? 'Raw Data Found' : 'Dính số liệu') : (isEn ? 'OV Pass ✓' : 'OV Đạt ✓')) : (isEn ? 'Missing OV ⚠️' : 'Thiếu OV ⚠️')}
                      </span>
                    </button>
                  )}

                  {/* Task 2 Cambridge Live Argument Flow & Coherence Inspector */}
                  {!isTask1 && (
                    <button
                      onClick={() => {
                        setIsMetricsMenuOpen(false);
                        setIsTask2CoherenceOpen(true);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        task2CoherenceCheck?.status === 'optimal'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100'
                      }`}
                      title={isEn ? "Analyze Task 2 argument flow, Thesis sentence & paragraph coherence (Cambridge standard)" : "Phân tích cấu trúc lập luận, câu Thesis & tính mạch lạc từng đoạn Task 2 theo chuẩn Cambridge"}
                    >
                      <div className="flex items-center space-x-1.5">
                        <GitCommit className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{isEn ? "Task 2 Reasoning" : "Lập Luận Task 2"}</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                        task2CoherenceCheck?.status === 'optimal'
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-indigo-200 text-indigo-900'
                      }`}>
                        {isEn 
                          ? (task2CoherenceCheck?.statusLabelEn || (task2CoherenceCheck?.status === 'empty' ? 'No essay yet' : task2CoherenceCheck?.statusLabel) || 'Check')
                          : (task2CoherenceCheck?.statusLabel || 'Kiểm tra')}
                      </span>
                    </button>
                  )}

                  {/* Cambridge GRA Sentence Structure Heatmap Inspector */}
                  <button
                    onClick={() => {
                      setIsMetricsMenuOpen(false);
                      setIsSentenceHeatmapOpen(true);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.complexPercentage >= 45
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.simplePercentage > 45
                          ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                    title={isEn ? "Open Sentence Heatmap (Sentence structure ratio analysis - Cambridge GRA standard)" : "Mở Bản Đồ Nhiệt Cấu Trúc Câu (Phân tích tỷ lệ câu đơn, câu ghép và câu phức chuẩn Cambridge GRA)"}
                  >
                    <div className="flex items-center space-x-1.5">
                      <Layers className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>{isEn ? "GRA Structures" : "Cấu Trúc GRA"}</span>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                      sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.complexPercentage >= 45
                        ? 'bg-emerald-200 text-emerald-900'
                        : sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.simplePercentage > 45
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-slate-200 text-slate-800'
                    }`}>
                      {sentenceAnalysis.totalSentences > 0 ? (isEn ? `${sentenceAnalysis.complexPercentage}% Complex` : `${sentenceAnalysis.complexPercentage}% Phức`) : 'GRA'}
                    </span>
                  </button>

                  {/* Quick Paraphrase Helper */}
                  <button
                    onClick={() => {
                      setIsMetricsMenuOpen(false);
                      if (onOpenSlideOver) onOpenSlideOver('paraphrase');
                      else onOpenParaphrase?.();
                    }}
                    className="w-full flex items-center space-x-2 p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold transition-colors cursor-pointer"
                    title={isEn ? "Open Paraphrase lookup panel" : "Mở bảng tra cứu Paraphrase cạnh bài viết"}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{isEn ? "Look up C1-C2 Paraphrase" : "Tra Cứu Paraphrase C1-C2"}</span>
                  </button>

                  {/* Quick In-Situ Lexical Upgrader */}
                  <button
                    onClick={() => {
                      setIsMetricsMenuOpen(false);
                      if (lexicalData.overusedWords && lexicalData.overusedWords.length > 0) {
                        handleOpenUpgraderForWord(lexicalData.overusedWords[0].word);
                      } else {
                        handleOpenUpgraderForWord('important');
                      }
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-semibold transition-colors cursor-pointer"
                    title={isEn ? "Upgrade vocabulary in-situ to C1/C2 instantly (1-Click Replace)" : "Nâng cấp từ vựng C1/C2 tức thì tại chỗ (1-Click Replace)"}
                  >
                    <div className="flex items-center space-x-2">
                      <Zap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{isEn ? "Upgrade Vocab to C1/C2" : "Nâng Cấp Từ Vựng C1/C2"}</span>
                    </div>
                    {lexicalData.overusedWords?.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-black bg-amber-200 text-amber-900">
                        {lexicalData.overusedWords.length} {isEn ? 'repeated' : 'từ lặp'}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

          {writingViewMode === 'pro' && (
            /* Advanced Auxiliary Metrics (Pro Mode): Auto-dim during active typing. Hidden on phone (< md) to avoid crowding. */
            <div className={`hidden md:flex items-center space-x-1 sm:space-x-1.5 transition-opacity duration-300 ${
              isActivelyTyping && !isToolbarHovered ? 'opacity-35 hover:opacity-100' : 'opacity-100'
            }`}>
              {/* Lexical Diversity (TTR) */}
              <div 
                className="flex items-center space-x-1 px-1.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium cursor-help shrink-0 text-xs"
                title={isEn ? "Type-Token Ratio: Vocabulary diversity, non-repetition (Target: > 50%)" : "Type-Token Ratio: Tỷ lệ từ vựng phong phú, không lặp lại (Mục tiêu: > 50%)"}
              >
                <span className="text-slate-400 font-bold">TTR:</span>
                <span className={`font-bold ${lexicalData.ttr >= 50 ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {lexicalData.ttr}%
                </span>
              </div>

              {/* Task 1 Cambridge Data & Overview Live Inspector */}
              {isTask1 && (
                <button
                  onClick={() => setIsTask1CoverageOpen(true)}
                  className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-2xs shrink-0 ${
                    task1OverviewCheck?.hasOverview && !task1OverviewCheck?.hasRawData
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                  }`}
                  title={isEn ? "Check Task 1 data coverage & Overview paragraph (Cambridge standard)" : "Kiểm tra mức độ bao phủ số liệu & đoạn Overview Task 1 theo chuẩn Cambridge"}
                >
                  <BarChart2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="hidden min-[1600px]:inline">{isEn ? "Task 1 Coverage" : "Phủ Số Liệu Task 1"}</span>
                  <span className={`text-[10px] px-1 py-0.2 rounded font-black ${
                    task1OverviewCheck?.hasOverview && !task1OverviewCheck?.hasRawData
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-900'
                  }`}>
                    {task1OverviewCheck?.hasOverview ? (task1OverviewCheck?.hasRawData ? (isEn ? 'Raw Data Found' : 'Dính số liệu') : (isEn ? 'OV Pass ✓' : 'OV Đạt ✓')) : (isEn ? 'Missing OV ⚠️' : 'Thiếu OV ⚠️')}
                  </span>
                </button>
              )}

              {/* Task 2 Cambridge Live Argument Flow & Coherence Inspector */}
              {!isTask1 && (
                <button
                  onClick={() => setIsTask2CoherenceOpen(true)}
                  className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-2xs shrink-0 ${
                    task2CoherenceCheck?.status === 'optimal'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100'
                  }`}
                  title={isEn ? "Analyze Task 2 argument flow, Thesis sentence & paragraph coherence (Cambridge standard)" : "Phân tích cấu trúc lập luận, câu Thesis & tính mạch lạc từng đoạn Task 2 theo chuẩn Cambridge"}
                >
                  <GitCommit className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="hidden min-[1600px]:inline">{isEn ? "Task 2 Reasoning" : "Lập Luận Task 2"}</span>
                  <span className={`text-[10px] px-1 py-0.2 rounded font-black ${
                    task2CoherenceCheck?.status === 'optimal'
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-indigo-200 text-indigo-900'
                  }`}>
                    {isEn 
                      ? (task2CoherenceCheck?.statusLabelEn || (task2CoherenceCheck?.status === 'empty' ? 'No essay yet' : task2CoherenceCheck?.statusLabel) || 'Check')
                      : (task2CoherenceCheck?.statusLabel || 'Kiểm tra')}
                  </span>
                </button>
              )}

              {/* Cambridge GRA Sentence Structure Heatmap Inspector */}
              <button
                onClick={() => setIsSentenceHeatmapOpen(true)}
                className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-2xs shrink-0 ${
                  sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.complexPercentage >= 45
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                    : sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.simplePercentage > 45
                      ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                title={isEn ? "Open Sentence Heatmap (Sentence structure ratio analysis - Cambridge GRA standard)" : "Mở Bản Đồ Nhiệt Cấu Trúc Câu (Phân tích tỷ lệ câu đơn, câu ghép và câu phức chuẩn Cambridge GRA)"}
              >
                <Layers className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="hidden min-[1600px]:inline">{isEn ? "GRA Structures" : "Cấu Trúc GRA"}</span>
                <span className={`text-[10px] px-1 py-0.2 rounded font-black ${
                  sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.complexPercentage >= 45
                    ? 'bg-emerald-200 text-emerald-900'
                    : sentenceAnalysis.totalSentences > 0 && sentenceAnalysis.simplePercentage > 45
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-slate-200 text-slate-800'
                }`}>
                  {sentenceAnalysis.totalSentences > 0 ? (isEn ? `${sentenceAnalysis.complexPercentage}% Complex` : `${sentenceAnalysis.complexPercentage}% Phức`) : 'GRA'}
                </span>
              </button>

              {/* In-situ Lexical Upgrader Helper */}
              <button
                onClick={() => {
                  if (lexicalData.overusedWords && lexicalData.overusedWords.length > 0) {
                    handleOpenUpgraderForWord(lexicalData.overusedWords[0].word);
                  } else {
                    handleOpenUpgraderForWord('important');
                  }
                }}
                className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
                  lexicalData.overusedWords?.length > 0
                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
                }`}
                title={isEn ? "Upgrade vocabulary in-situ to C1/C2 instantly (1-Click Replace)" : "Nâng cấp từ vựng C1/C2 tức thì tại chỗ (1-Click Replace)"}
              >
                <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="hidden sm:inline">{isEn ? "Upgrade C1/C2" : "Nâng Cấp C1/C2"}</span>
                {lexicalData.overusedWords?.length > 0 && (
                  <span className="text-[10px] px-1 py-0.2 rounded font-black bg-amber-200 text-amber-900">
                    {lexicalData.overusedWords.length}
                  </span>
                )}
              </button>

              {/* Quick Paraphrase Helper */}
              <button
                onClick={() => onOpenSlideOver ? onOpenSlideOver('paraphrase') : onOpenParaphrase?.()}
                className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors cursor-pointer shrink-0 text-xs"
                title={isEn ? "Open Paraphrase lookup panel" : "Mở bảng tra cứu Paraphrase cạnh bài viết"}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="hidden sm:inline">Paraphrase</span>
              </button>
            </div>
          )}

          {/* More Tools Menu: Vocab, WPM, Spellcheck */}
          <div className="relative shrink-0" ref={moreToolsRef}>
            <button
              onClick={() => setIsMoreToolsOpen(!isMoreToolsOpen)}
              className={`flex items-center space-x-1 px-2 py-1 rounded-lg font-semibold transition-colors cursor-pointer text-xs ${
                isMoreToolsOpen 
                  ? 'bg-slate-200 text-slate-900 shadow-inner' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title={isEn ? "More utilities: Vocab notebook, Typing speed & Spellcheck" : "Mở rộng tiện ích: Sổ từ vựng, Tốc độ gõ WPM & Kiểm tra chính tả"}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span className="hidden min-[1600px]:inline text-[11px]">{isEn ? "Utilities" : "Tiện ích"}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isMoreToolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMoreToolsOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1 text-xs">
                {/* Sổ từ vựng */}
                <button
                  onClick={() => {
                    setIsMoreToolsOpen(false);
                    if (onOpenSlideOver) onOpenSlideOver('vocab');
                  }}
                  className="w-full flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-50 text-left text-slate-700 font-semibold cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{isEn ? "C1-C2 Vocab Notebook" : "Sổ Từ Vựng C1-C2"}</span>
                </button>

                {/* Sổ lỗi sai thường gặp */}
                <button
                  onClick={() => {
                    setIsMoreToolsOpen(false);
                    if (onOpenSlideOver) onOpenSlideOver('mistakes');
                  }}
                  className="w-full flex items-center space-x-2 p-2 rounded-lg hover:bg-rose-50 text-left text-slate-700 hover:text-rose-900 font-semibold cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{isEn ? 'Mistake Journal' : 'Sổ Lỗi Sai Thường Gặp'}</span>
                </button>

                {/* WPM Speed */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-slate-700">
                  <div className="flex items-center space-x-2">
                    <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{isEn ? 'Typing Speed:' : 'Tốc độ gõ:'}</span>
                  </div>
                  <span className="font-bold">{currentWpm} WPM</span>
                </div>

                {/* Font Size Selector */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-slate-700">
                  <div className="flex items-center space-x-2">
                    <Type className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{isEn ? 'Font Size:' : 'Cỡ chữ:'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {[
                      { id: 'sm', label: 'A-' },
                      { id: 'base', label: 'A' },
                      { id: 'lg', label: 'A+' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleChangeEditorFontSize(opt.id)}
                        className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                          editorFontSize === opt.id
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spellcheck Toggle */}
                <button
                  onClick={() => {
                    setSpellcheckEnabled(!spellcheckEnabled);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
                    spellcheckEnabled ? 'bg-red-50 text-red-700 font-bold' : 'hover:bg-slate-50 text-slate-700 font-semibold'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <SpellCheck className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Spellcheck' : 'Kiểm tra chính tả'}</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-black uppercase">
                    {spellcheckEnabled ? (isEn ? 'ON' : 'BẬT') : (isEn ? 'OFF' : 'TẮT')}
                  </span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Slim Live Word-Target Progress Strip */}
      <div
        className="h-1 w-full bg-slate-100 shrink-0 overflow-hidden"
        role="progressbar"
        aria-valuenow={wordProgressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={isEn ? 'Word count target progress' : 'Tiến độ số từ mục tiêu'}
      >
        <div
          className={`h-full transition-all duration-300 ease-out ${
            isWordCountMet
              ? 'bg-emerald-500'
              : wordProgressPct >= 60
                ? 'bg-indigo-500'
                : 'bg-amber-400'
          }`}
          style={{ width: `${wordProgressPct}%` }}
        />
      </div>

      {/* Main Textarea Area */}
      <div
        className={`flex-1 flex flex-col relative ${
          isSingleColumn
            ? 'p-3 sm:p-5 lg:p-6'
            : 'p-2.5 sm:p-4 lg:p-6 min-h-[300px] sm:min-h-[380px] md:min-h-0 h-full overflow-hidden'
        }`}
      >
        {activeTab === 'essay' ? (
          <div
            className={`flex-1 flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xs relative focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all ${
              isSingleColumn
                ? 'min-h-[440px]'
                : 'h-full min-h-[280px] sm:min-h-[350px] md:min-h-0 overflow-hidden'
            }`}
          >
            <textarea
              ref={textareaRef}
              value={essayText}
              onChange={(e) => {
                setEssayText(e.target.value);
                handleUserTyping();
              }}
              onSelect={handleTextareaSelection}
              onMouseUp={handleTextareaSelection}
              onKeyUp={(e) => {
                handleUserTyping();
                handleTextareaSelection(e);
              }}
              onFocus={(e) => {
                if (onEditorFocus) onEditorFocus(e);
                handleUserTyping();
              }}
              onKeyDown={(e) => {
                handleUserTyping();
                if (!e.nativeEvent?.isComposing && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  if (onSubmitEssay) onSubmitEssay();
                }
              }}
              spellCheck={spellcheckEnabled}
              placeholder={isEn ? "Start writing your essay response here... (Press Enter twice for a new paragraph • Press Ctrl+Enter to submit • Highlight any word to trigger Lexical Upgrader)" : "Bắt đầu viết bài luận của bạn tại đây... (Nhấn Enter hai lần để sang đoạn mới • Nhấn Ctrl+Enter để nộp bài • Bôi đen từ bất kỳ để Nâng Cấp Từ Vựng C1/C2)"}
              className={`flex-1 w-full p-4 sm:p-6 lg:p-8 resize-none focus:outline-none text-slate-800 font-sans tracking-[0.01em] selection:bg-amber-100 selection:text-amber-950 placeholder:text-slate-400 placeholder:font-normal bg-transparent ${editorTypographyClass} ${
                isSingleColumn
                  ? 'min-h-[440px] overflow-hidden'
                  : 'h-full min-h-[280px] sm:min-h-[350px] md:min-h-0 overflow-y-auto'
              }`}
            />

            {/* In-Situ Lexical Upgrader Floating Popover */}
            {lexicalUpgrader.isOpen && (
              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 max-w-sm sm:max-w-md w-[calc(100%-1.5rem)] shadow-2xl rounded-xl border border-indigo-200/80 bg-white animate-in fade-in slide-in-from-bottom-2 duration-150">
                <InSituLexicalUpgrader
                  selectedWord={lexicalUpgrader.selectedWord}
                  onReplaceText={handleApplyLexicalReplacement}
                  onSaveToNotebook={handleSaveVocabToNotebook}
                  onClose={() => setLexicalUpgrader(prev => ({ ...prev, isOpen: false }))}
                />
              </div>
            )}
          </div>
        ) : (
          <div
            className={`flex-1 flex flex-col bg-white rounded-xl border border-indigo-200 shadow-2xs p-3.5 sm:p-5 space-y-3 ${
              isSingleColumn
                ? 'min-h-[440px]'
                : 'h-full min-h-[300px] sm:min-h-[380px] md:min-h-0 overflow-y-auto'
            }`}
          >
            {/* Header & Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    {isEn ? "Interactive Outlining & Scratchpad" : "Khung Dàn Ý Tương Tác & Bản Nháp"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isTask1 
                      ? (isEn ? 'Task 1 Outline: Introduction, Trend Overview & Comparative Body' : 'Dàn ý Task 1: Mở bài, Overview xu hướng & Thân bài đối chiếu') 
                      : (isEn ? 'Task 2 Outline: P.E.E.L Structure & Cambridge Thesis Statement' : 'Dàn ý Task 2: Mô hình P.E.E.L & Thesis Statement chuẩn Cambridge')}
                  </p>
                </div>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-lg text-xs self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOutlineMode('scaffold')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md font-semibold transition-all ${
                    outlineMode === 'scaffold'
                      ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>{isEn ? "Standard PEEL Framework" : "Khung PEEL chuẩn"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOutlineMode('raw')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-md font-semibold transition-all ${
                    outlineMode === 'raw'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{isEn ? "Freeform Scratchpad" : "Ghi chú tự do"}</span>
                </button>
              </div>
            </div>

            {outlineMode === 'scaffold' ? (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {/* 1. Introduction */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      1. {isEn ? 'Introduction' : 'Mở bài (Introduction)'}
                    </label>
                    <span className="text-[10px] text-slate-400">{isEn ? 'Paraphrase prompt' : 'Paraphrase đề bài'}</span>
                  </div>
                  <textarea
                    rows={2}
                    value={scaffold.intro}
                    onChange={(e) => handleScaffoldChange('intro', e.target.value)}
                    placeholder={isTask1 
                      ? (isEn ? "E.g.: The provided line graph illustrates the consumption of three types of fast food in the UK from 1990 to 2010..." : "Ví dụ: The provided line graph illustrates the consumption of three types of fast food in the UK from 1990 to 2010...") 
                      : (isEn ? "E.g.: It is often argued that universities should focus on practical career skills rather than theoretical knowledge..." : "Ví dụ: It is often argued that universities should focus on practical career skills rather than theoretical knowledge...")}
                    className="w-full text-xs text-slate-800 p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-1 focus:ring-indigo-500 outline-hidden"
                  />
                </div>

                {/* 2. Overview (Task 1) or Thesis Statement (Task 2) */}
                <div className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-indigo-950">
                      {isTask1 ? (isEn ? '2. Overview Paragraph (Essential for Band 7.0+)' : '2. Đoạn Tổng Quan (Overview - Bắt buộc Band 7.0+)') : (isEn ? '2. Core Thesis Statement' : '2. Luận Điểm Cốt Lõi (Thesis Statement)')}
                    </label>
                    <span className="text-[10px] text-indigo-600 font-medium">
                      {isTask1 ? (isEn ? 'No raw data' : 'Không đưa số liệu chi tiết') : (isEn ? 'Consistent stance throughout' : 'Lập trường xuyên suốt')}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={scaffold.overviewOrThesis}
                    onChange={(e) => handleScaffoldChange('overviewOrThesis', e.target.value)}
                    placeholder={isTask1 
                      ? (isEn ? "Start with: 'Overall, it is clear that pizza experienced a marked upward trend, whereas fish and chips saw a dramatic decline...'" : "Bắt đầu bằng: 'Overall, it is clear that pizza experienced a marked upward trend, whereas fish and chips saw a dramatic decline...'") 
                      : (isEn ? "E.g.: While academic theory has certain merits, I firmly agree that modern education must prioritize vocational readiness..." : "Ví dụ: While academic theory has certain merits, I firmly agree that modern education must prioritize vocational readiness...")}
                    className="w-full text-xs text-slate-800 p-2.5 rounded-lg border border-indigo-200 bg-white focus:ring-1 focus:ring-indigo-500 outline-hidden"
                  />
                </div>

                {/* 3. Body 1 */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      {isTask1 ? (isEn ? '3. Body 1: First group / key trends' : '3. Thân bài 1: Nhóm đối tượng / số liệu thứ nhất') : (isEn ? '3. Body Paragraph 1 (PEEL)' : '3. Thân bài 1 (Mô hình P.E.E.L)')}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {isTask1 ? (isEn ? 'Key features & comparisons' : 'Chọn lọc đặc điểm & so sánh') : 'Point -> Explain -> Example'}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={scaffold.body1}
                    onChange={(e) => handleScaffoldChange('body1', e.target.value)}
                    placeholder={isTask1 
                      ? (isEn ? "Focus on highest figures, initial points, peaks, and incorporate comparative analysis..." : "Tập trung phân tích các số liệu cao nhất, mốc khởi đầu, đỉnh điểm và lồng ghép so sánh tương quan...") 
                      : (isEn ? "P: First main point...\nE: Explanation of mechanism...\nE: Concrete evidence or example..." : "P: Luận điểm thứ nhất...\nE: Giải thích cơ chế vì sao...\nE: Dẫn chứng hoặc ví dụ cụ thể...")}
                    className="w-full text-xs text-slate-800 p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-1 focus:ring-indigo-500 outline-hidden"
                  />
                </div>

                {/* 4. Body 2 */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      {isTask1 ? (isEn ? '4. Body 2: Remaining trends / groups' : '4. Thân bài 2: Nhóm đối tượng / số liệu thứ hai') : (isEn ? '4. Body Paragraph 2 (PEEL)' : '4. Thân bài 2 (Mô hình P.E.E.L)')}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {isTask1 ? (isEn ? 'Remaining data & contrasts' : 'Phân tích các đối tượng còn lại') : 'Point -> Explain -> Example'}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={scaffold.body2}
                    onChange={(e) => handleScaffoldChange('body2', e.target.value)}
                    placeholder={isTask1 
                      ? (isEn ? "Analyze opposing trends or remaining data groups using transitional linkers (in contrast, conversely)..." : "Phân tích các xu hướng đối lập hoặc các nhóm số liệu còn lại với liên từ so sánh (in contrast, conversely)...") 
                      : (isEn ? "P: Counter-argument or second facet...\nE: In-depth explanation...\nE: Evidence or consequence..." : "P: Luận điểm phản biện hoặc khía cạnh thứ hai...\nE: Giải thích sâu hơn...\nE: Dẫn chứng hoặc hệ quả...")}
                    className="w-full text-xs text-slate-800 p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-1 focus:ring-indigo-500 outline-hidden"
                  />
                </div>

                {/* 5. Conclusion (Task 2 only) */}
                {!isTask1 && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800">
                        5. {isEn ? 'Conclusion' : 'Kết bài (Conclusion)'}
                      </label>
                      <span className="text-[10px] text-slate-400">{isEn ? 'Summarize stance' : 'Đúc kết lập trường'}</span>
                    </div>
                    <textarea
                      rows={2}
                      value={scaffold.conclusion}
                      onChange={(e) => handleScaffoldChange('conclusion', e.target.value)}
                      placeholder={isEn 
                        ? "Start with: 'In conclusion, although theoretical studies maintain importance, practical training ultimately provides greater societal benefits...'" 
                        : "Bắt đầu bằng: 'In conclusion, although theoretical studies maintain importance, practical training ultimately provides greater societal benefits...'"}
                      className="w-full text-xs text-slate-800 p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-1 focus:ring-indigo-500 outline-hidden"
                    />
                  </div>
                )}

                {/* Scaffold Action Bar */}
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    {isEn ? <>💡 A clear outline helps secure at least <strong>Band 7.0 Task Response</strong>.</> : <>💡 Dàn ý rõ ràng giúp đạt tối thiểu <strong>Band 7.0 Task Response</strong>.</>}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={handleInsertOutlineIntoEssay}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      {scaffoldInserted ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>{isEn ? "Inserted into essay!" : "Đã chèn vào bài!"}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isEn ? "Insert outline into Essay" : "Chèn dàn ý vào Bài Viết"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-2">
                <textarea
                  value={outlineText}
                  onChange={(e) => setOutlineText(e.target.value)}
                  placeholder={isEn ? "Jot down ideas, collocations, or free-form notes before writing..." : "Ghi nhanh các ý tưởng, từ vựng hay hoặc dàn ý tự do trước khi viết bài chính..."}
                  className="flex-1 w-full min-h-[220px] md:min-h-0 p-3 resize-none focus:outline-none text-slate-700 font-mono text-sm leading-relaxed rounded-lg border border-slate-200"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t">
                  <span>{isEn ? "Freeform notes are not counted towards official submission" : "Ghi chú tự do không tính vào bài nộp chính thức"}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!outlineText.trim()) return;
                      setEssayText(prev => prev ? prev + '\n\n' + outlineText : outlineText);
                      setActiveTab('essay');
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                  >
                    {isEn ? "Insert scratchpad into essay →" : "Chèn nội dung nháp vào bài viết →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overused Words Warning Bar with 1-Click Lexical Upgrader */}
      {lexicalData.overusedWords && lexicalData.overusedWords.length > 0 && (
        <div className="mx-2.5 sm:mx-4 lg:mx-6 mb-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center space-x-1.5 flex-wrap gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="font-semibold text-amber-950">{isEn ? "Lexical Repetition Warning (LR):" : "Cảnh báo lặp từ (LR):"}</span>
            <span className="text-amber-800 text-[11px] hidden sm:inline">{isEn ? "Click word to upgrade to C1/C2:" : "Nhấp từ để nâng cấp C1/C2:"}</span>
            {lexicalData.overusedWords.map((w, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleOpenUpgraderForWord(w.word)}
                className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-2xs border ${
                  lexicalUpgrader.isOpen && lexicalUpgrader.selectedWord.toLowerCase() === w.word.toLowerCase()
                    ? 'bg-amber-600 text-white border-amber-700 ring-2 ring-amber-300'
                    : 'bg-white hover:bg-amber-100 text-amber-900 border-amber-300 hover:border-amber-400 active:scale-95'
                }`}
                title={isEn ? `Click to see C1/C2 collocations to replace "${w.word}"` : `Nhấp để mở bảng gợi ý collocations C1/C2 thay thế cho "${w.word}"`}
              >
                <span>"{w.word}"</span>
                <span className="text-[10px] opacity-80 font-normal">({w.count}x)</span>
                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2 shrink-0 ml-auto sm:ml-0">
            <button
              onClick={() => {
                if (lexicalData.overusedWords.length > 0) {
                  handleOpenUpgraderForWord(lexicalData.overusedWords[0].word);
                } else {
                  onOpenParaphrase?.();
                }
              }}
              className="text-[11px] font-bold text-amber-900 hover:text-amber-950 hover:underline flex items-center space-x-1 cursor-pointer"
            >
              <span>{isEn ? "Upgrade vocabulary now" : "Nâng cấp từ vựng ngay"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Paragraph Counter, Quick Actions & Auto-save Status Footer */}
      <div className="bg-white border-t border-slate-200 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        
        {/* Left: Paragraph Breakdown Trigger + Live Telemetry */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowParagraphDetails(!showParagraphDetails)}
            className="flex items-center space-x-1 font-semibold text-slate-700 hover:text-red-600 transition-colors cursor-pointer"
          >
            <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{isEn ? `Paragraph breakdown (${paragraphs.length})` : `Phân bổ ${paragraphs.length} đoạn văn`}</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showParagraphDetails ? 'rotate-180' : ''}`} />
          </button>

          {/* Quick inline paragraph badges */}
          {paragraphs.length > 0 && (
            <div className="hidden sm:flex items-center space-x-1.5 pl-2 border-l border-slate-200">
              {paragraphs.map((p, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-600">
                  {isEn ? 'P' : 'Đ'}{i + 1}: <strong>{p.words}w</strong>
                </span>
              ))}
            </div>
          )}

          {/* Live Sentence Count & Word Target Remaining */}
          <div className="hidden md:flex items-center space-x-2 pl-2 border-l border-slate-200 text-[11px] text-slate-400">
            <span>
              {sentenceAnalysis.totalSentences} {isEn ? (sentenceAnalysis.totalSentences === 1 ? 'sentence' : 'sentences') : 'câu'}
            </span>
            <span>•</span>
            <span className={isWordCountMet ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-medium'}>
              {isWordCountMet
                ? (isEn ? 'Word target met ✓' : 'Đủ số từ mục tiêu ✓')
                : (isEn ? `${wordDiff} words to target` : `Còn thiếu ${wordDiff} từ`)}
            </span>
          </div>
        </div>

        {/* Right: Quick Font Size, Copy, Clear & Auto-save */}
        <div className="flex items-center space-x-2 ml-auto">
          {/* Quick Font Size Switcher */}
          <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/70" title={isEn ? 'Adjust editor font size' : 'Chỉnh cỡ chữ trình soạn thảo'}>
            {[
              { id: 'sm', label: 'A-' },
              { id: 'base', label: 'A' },
              { id: 'lg', label: 'A+' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChangeEditorFontSize(opt.id)}
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  editorFontSize === opt.id
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Copy Essay Button */}
          {essayText?.trim().length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopyEssay}
                className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 text-[11px] font-semibold transition-colors cursor-pointer"
                title={isEn ? 'Copy essay to clipboard' : 'Sao chép toàn bộ bài viết'}
              >
                {copiedEssay ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">{isEn ? 'Copied' : 'Đã chép'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span className="hidden sm:inline">{isEn ? 'Copy' : 'Sao chép'}</span>
                  </>
                )}
              </button>

              {/* Safe 2-Step Clear Draft Button */}
              <button
                type="button"
                onClick={handleClearEssay}
                className={`inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  confirmClear
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600'
                }`}
                title={isEn ? 'Clear current draft' : 'Xóa toàn bộ bài nháp hiện tại'}
              >
                <Trash2 className="w-3 h-3" />
                <span>{confirmClear ? (isEn ? 'Confirm clear?' : 'Xác nhận xóa?') : (isEn ? 'Clear' : 'Xóa')}</span>
              </button>
            </>
          )}

          {/* Auto-save timestamp */}
          <div className="flex items-center space-x-1 text-slate-400 text-[11px] pl-1">
            <Save className="w-3 h-3 shrink-0" />
            <span>{isEn ? `Auto-saved: ${lastSaved ? lastSaved.toLocaleTimeString('en-US') : 'Syncing...'}` : `Tự động lưu: ${lastSaved ? lastSaved.toLocaleTimeString('vi-VN') : 'Đang đồng bộ...'}`}</span>
          </div>
        </div>

      </div>

      {/* Detailed Paragraph Breakdown Drawer */}
      {showParagraphDetails && (
        <div className="bg-slate-100 border-t border-slate-200 p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs animate-in slide-in-from-bottom-2 duration-150">
          {paragraphs.map((p, idx) => (
            <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs space-y-1">
              <span className="font-bold text-slate-800 block truncate">{isEn ? (p.labelEn || p.label) : p.label}</span>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{isEn ? "Actual:" : "Thực tế:"}</span>
                <span className="font-bold text-red-600">{p.words} {isEn ? 'words' : 'từ'}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{isEn ? "Recommended:" : "Khuyên dùng:"}</span>
                <span>{isEn ? (p.recommendedEn || p.recommended) : p.recommended}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <React.Suspense fallback={null}>
        {/* Task 1 Cambridge Live Coverage Modal */}
        {isTask1 && isTask1CoverageOpen && (
          <Task1DataCoverageModal
            isOpen={isTask1CoverageOpen}
            onClose={() => setIsTask1CoverageOpen(false)}
            paragraphs={paragraphs}
            onInsertOverview={(sentence) => {
              setEssayText(prev => prev ? `${sentence}\n\n${prev}` : sentence);
              setIsTask1CoverageOpen(false);
            }}
          />
        )}

        {/* Task 2 Cambridge Live Argument Flow & Coherence Modal */}
        {!isTask1 && isTask2CoherenceOpen && (
          <Task2CoherenceModal
            isOpen={isTask2CoherenceOpen}
            onClose={() => setIsTask2CoherenceOpen(false)}
            essayText={essayText}
            onInsertText={(text) => {
              setEssayText(prev => prev ? `${prev}\n\n${text}` : text);
              setIsTask2CoherenceOpen(false);
            }}
          />
        )}

        {/* Cambridge GRA Sentence Structure Heatmap Modal */}
        {isSentenceHeatmapOpen && (
          <SentenceHeatmapModal
            isOpen={isSentenceHeatmapOpen}
            onClose={() => setIsSentenceHeatmapOpen(false)}
            analysisData={sentenceAnalysis}
            onInsertTemplate={(templateText) => {
              if (!essayText.trim()) {
                setEssayText(templateText);
              } else {
                setEssayText(prev => prev + '\n\n' + templateText);
              }
              setIsSentenceHeatmapOpen(false);
            }}
          />
        )}
      </React.Suspense>

    </div>
  );
}
