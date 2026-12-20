import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RotateCcw, 
  ArrowRight, 
  ExternalLink, 
  X, 
  BarChart3, 
  Check, 
  AlertCircle,
  HelpCircle,
  Sparkles,
  BookOpen,
  Layers,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  BookMarked,
  Target,
  ChevronDown,
  Plus
} from 'lucide-react';
import { useTranslation } from '../../i18n';
import { safeSetRaw } from '../../utils/storageService.js';

export default function ReadingResultModal({
  isOpen,
  onClose,
  bandResult,
  testTitle = 'Cambridge Practice Test 01',
  onResetExam,
  onJumpToQuestion,
  onSelectPassage
}) {
  const { t, language } = useTranslation();
  const isEn = language === 'en';

  if (!isOpen || !bandResult) return null;

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'passages' | 'questions' | 'types' | 'distractors'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'correct' | 'wrong'

  const {
    correctCount,
    totalQuestions,
    band,
    moduleType = 'academic',
    bandComparison,
    accuracyPercent,
    timeSpentSeconds,
    passageStats = [],
    questionsBreakdown = [],
    errorBreakdown = {},
    distractorSummary = {}
  } = bandResult;

  // ----------------------------------------------------
  // DYNAMIC TABS & DROPBOX PICKER ARCHITECTURE
  // ----------------------------------------------------
  const readingResultTabsCatalog = useMemo(() => [
    {
      id: 'overview',
      icon: BarChart3,
      label: isEn ? 'Overview & Band Score' : 'Tổng Quan & Band Score',
      shortLabel: isEn ? 'Overview' : 'Tổng quan',
      activeTheme: 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold',
      iconColor: 'text-blue-500'
    },
    {
      id: 'passages',
      icon: Layers,
      label: isEn ? '3 Passages Performance' : 'Hiệu Suất 3 Passages',
      shortLabel: isEn ? '3 Passages' : '3 Passages',
      activeTheme: 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold',
      iconColor: 'text-blue-500'
    },
    {
      id: 'questions',
      icon: BookOpen,
      label: isEn ? `40 Questions Matrix (${correctCount}/${totalQuestions})` : `Ma Trận 40 Câu Hỏi (${correctCount}/${totalQuestions})`,
      shortLabel: isEn ? '40 Questions' : '40 Câu hỏi',
      count: totalQuestions,
      activeTheme: 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold',
      iconColor: 'text-blue-500'
    },
    {
      id: 'types',
      icon: Sparkles,
      label: isEn ? 'Question Type Breakdown' : 'Phân Tích Dạng Bài',
      shortLabel: isEn ? 'Question Types' : 'Dạng bài',
      activeTheme: 'bg-blue-600 text-white border-blue-600 shadow-2xs font-bold',
      iconColor: 'text-blue-500'
    },
    {
      id: 'distractors',
      icon: AlertTriangle,
      label: `${isEn ? 'Exam Traps & Distractors' : 'Bẫy Đề Thi & Distractors'}${distractorSummary?.totalTrapsIdentified > 0 ? ` (${distractorSummary.totalTrapsIdentified})` : ''}`,
      shortLabel: isEn ? 'Distractors' : 'Bẫy đề thi',
      count: distractorSummary?.totalTrapsIdentified || 0,
      activeTheme: 'bg-purple-600 text-white border-purple-600 shadow-2xs font-bold',
      iconColor: 'text-purple-600'
    },
    {
      id: 'paraphrase_matrix',
      icon: BookMarked,
      label: isEn ? 'Paraphrase Matrix & Vocabulary' : 'Bản Đồ Paraphrase & Từ Vựng',
      shortLabel: isEn ? 'Paraphrase' : 'Paraphrase',
      activeTheme: 'bg-emerald-600 text-white border-emerald-600 shadow-2xs font-bold',
      iconColor: 'text-emerald-600'
    }
  ], [isEn, correctCount, totalQuestions, distractorSummary?.totalTrapsIdentified]);

  const [openTabs, setOpenTabs] = useState(() => {
    try {
      const saved = localStorage.getItem('ielts_reading_result_open_tabs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (!parsed.includes('paraphrase_matrix')) {
            parsed.push('paraphrase_matrix');
          }
          return parsed;
        }
      }
    } catch (e) {}
    return ['overview', 'passages', 'questions', 'types', 'distractors', 'paraphrase_matrix'];
  });

  const [isTabDropdownOpen, setIsTabDropdownOpen] = useState(false);
  const tabDropdownRef = useRef(null);

  useEffect(() => {
    try {
      safeSetRaw('ielts_reading_result_open_tabs', JSON.stringify(openTabs));
    } catch (e) {}
  }, [openTabs]);

  // Click-outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tabDropdownRef.current && !tabDropdownRef.current.contains(event.target)) {
        setIsTabDropdownOpen(false);
      }
    };
    if (isTabDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isTabDropdownOpen]);

  // Ensure activeTab is always in openTabs
  useEffect(() => {
    if (activeTab && !openTabs.includes(activeTab)) {
      setOpenTabs(prev => [...prev, activeTab]);
    }
  }, [activeTab, openTabs]);

  const handleSelectFromDropdown = (tabId) => {
    if (!openTabs.includes(tabId)) {
      setOpenTabs(prev => [...prev, tabId]);
    }
    setActiveTab(tabId);
    setIsTabDropdownOpen(false);
  };

  const handleCloseTab = (tabId) => {
    const nextList = openTabs.filter(id => id !== tabId);
    setOpenTabs(nextList);
    if (activeTab === tabId) {
      if (nextList.length > 0) {
        const closedIdx = openTabs.indexOf(tabId);
        const nextActiveIdx = Math.min(closedIdx, nextList.length - 1);
        setActiveTab(nextList[nextActiveIdx] || nextList[0]);
      } else {
        const remaining = readingResultTabsCatalog.find(t => t.id !== tabId);
        if (remaining) {
          setActiveTab(remaining.id);
          setOpenTabs([remaining.id]);
        }
      }
    }
  };

  const handleOpenAllTabs = () => {
    setOpenTabs(readingResultTabsCatalog.map(t => t.id));
    setIsTabDropdownOpen(false);
  };

  const handleCloseOtherTabs = () => {
    setOpenTabs([activeTab]);
    setIsTabDropdownOpen(false);
  };

  const currentOpenTabs = openTabs.length > 0 ? openTabs : ['overview'];

  // Format time spent (MM:SS)
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainderSecs = secs % 60;
    return isEn 
      ? `${mins} mins ${remainderSecs < 10 ? '0' : ''}${remainderSecs} secs`
      : `${mins} phút ${remainderSecs < 10 ? '0' : ''}${remainderSecs} giây`;
  };

  // Group performance by question type
  const typeStats = useMemo(() => {
    const map = {};
    questionsBreakdown.forEach(q => {
      const type = q.questionType || (isEn ? 'Other' : 'Khác');
      if (!map[type]) {
        map[type] = { type, total: 0, correct: 0 };
      }
      map[type].total++;
      if (q.isCorrect) map[type].correct++;
    });
    return Object.values(map).map(item => ({
      ...item,
      accuracy: Math.round((item.correct / item.total) * 100)
    }));
  }, [questionsBreakdown, isEn]);

  // Filtered questions list
  const filteredQuestions = useMemo(() => {
    if (filterType === 'correct') return questionsBreakdown.filter(q => q.isCorrect);
    if (filterType === 'wrong') return questionsBreakdown.filter(q => !q.isCorrect);
    return questionsBreakdown;
  }, [questionsBreakdown, filterType]);

  // Band Score color & evaluation badge
  const getBandBadge = (score) => {
    if (score >= 8.0) return { bg: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-300', level: isEn ? 'Excellent (Expert User)' : 'Xuất sắc (Expert User)' };
    if (score >= 7.0) return { bg: 'bg-blue-600', text: 'text-blue-700', border: 'border-blue-300', level: isEn ? 'Good (Good User)' : 'Tốt (Good User)' };
    if (score >= 6.0) return { bg: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-300', level: isEn ? 'Competent (Competent User)' : 'Khá (Competent User)' };
    return { bg: 'bg-rose-500', text: 'text-rose-700', border: 'border-rose-300', level: isEn ? 'Needs Improvement (Modest)' : 'Cần nỗ lực hơn (Modest)' };
  };

  const badgeInfo = getBandBadge(band);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 md:p-6 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[94dvh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-3.5 sm:px-8 py-3.5 sm:py-5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center">
              <Award className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  {isEn ? 'Practice Test Result' : 'Kết Quả Bài Thi Thử'}
                </span>
                <span className="text-slate-400 text-xs">•</span>
                <span className="text-xs text-slate-300">{testTitle}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white mt-0.5">
                {isEn ? 'IELTS Reading Score Report' : 'Báo Cáo Tổng Kết Điểm IELTS Reading'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 sm:p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title={isEn ? "Close results" : "Đóng bảng kết quả"}
            aria-label={isEn ? "Close results" : "Đóng bảng kết quả"}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Tabs Bar with Dropbox */}
        <div className="px-3 sm:px-6 py-2 border-b border-slate-200 bg-slate-50/90 flex items-center gap-2 relative z-30 overflow-visible">
          {/* Left: Dropbox Category Selector */}
          <div className="relative shrink-0" ref={tabDropdownRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsTabDropdownOpen(prev => !prev);
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isTabDropdownOpen 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-2xs'
              }`}
              title={isEn ? "Open result views dropbox" : "Bấm để chọn mục phân tích kết quả"}
              aria-expanded={isTabDropdownOpen}
            >
              <Layers className={`w-3.5 h-3.5 ${isTabDropdownOpen ? 'text-white' : 'text-blue-600'}`} />
              <span className="font-bold">{isEn ? 'Views' : 'Góc nhìn'}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                isTabDropdownOpen ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {currentOpenTabs.length}/{readingResultTabsCatalog.length}
              </span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isTabDropdownOpen ? 'rotate-180 text-white' : 'text-slate-400'}`} />
            </button>

            {/* Dropbox Menu Floating Dropdown */}
            {isTabDropdownOpen && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-1.5 z-50 min-w-[260px] sm:min-w-[280px] max-w-[92vw] bg-white rounded-xl shadow-2xl border border-slate-200 p-2.5 text-xs animate-in fade-in slide-in-from-top-1 duration-150"
              >
                <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-slate-100">
                  <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider flex items-center gap-1">
                    <span>{isEn ? 'Analysis Views' : 'Phân tích kết quả'}</span>
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenAllTabs();
                      }}
                      className="text-blue-600 hover:text-blue-800 hover:underline font-semibold cursor-pointer"
                    >
                      {isEn ? 'Open all' : 'Mở tất cả'}
                    </button>
                    {currentOpenTabs.length > 1 && (
                      <>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCloseOtherTabs();
                          }}
                          className="text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                        >
                          {isEn ? 'Only active' : 'Chỉ tab này'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="max-h-[300px] overflow-y-auto space-y-1 pr-0.5">
                  {readingResultTabsCatalog.map(tab => {
                    const isOpen = currentOpenTabs.includes(tab.id);
                    const isActive = activeTab === tab.id;
                    const IconComponent = tab.icon;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFromDropdown(tab.id);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-colors text-left ${
                          isActive
                            ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200'
                            : isOpen
                              ? 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-transparent'
                              : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate pr-2">
                          <IconComponent className={`w-3.5 h-3.5 shrink-0 ${tab.iconColor || 'text-slate-500'}`} />
                          <span className="truncate">{tab.shortLabel}</span>
                          {tab.count !== undefined && (
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                              {tab.count}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          {isOpen ? (
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                            }`}>
                              <Check className="w-2.5 h-2.5 mr-0.5" />
                              {isActive ? (isEn ? 'Active' : 'Đang xem') : (isEn ? 'Open' : 'Đã mở')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100">
                              <Plus className="w-2.5 h-2.5 mr-0.5" />
                              {isEn ? 'Add' : 'Mở tab'}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Dynamic Opened Tabs List */}
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar touch-pan-x flex-1 min-w-0 py-0.5">
            {readingResultTabsCatalog
              .filter(tab => currentOpenTabs.includes(tab.id))
              .map(tab => {
                const isActive = activeTab === tab.id;
                const IconComponent = tab.icon;

                return (
                  <div
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer border select-none ${
                      isActive
                        ? `${tab.activeTheme} shadow-xs ring-2 ring-blue-500/20`
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCloseTab(tab.id);
                      }}
                      title={isEn ? `Close ${tab.shortLabel} tab` : `Tắt tab ${tab.shortLabel}`}
                      className={`p-0.5 rounded-full transition-colors cursor-pointer ml-0.5 ${
                        isActive
                          ? 'hover:bg-white/20 text-white/80 hover:text-white'
                          : 'hover:bg-slate-200 text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

            {currentOpenTabs.length === 0 && (
              <button
                type="button"
                onClick={() => setIsTabDropdownOpen(true)}
                className="text-xs text-blue-600 hover:text-blue-800 underline font-medium py-1 px-2 cursor-pointer flex items-center space-x-1 bg-blue-50 rounded-lg border border-dashed border-blue-300"
              >
                <Plus className="w-3 h-3" />
                <span>{isEn ? '+ Click to open view tab' : '+ Bấm để mở tab phân tích'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Score Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Band Score Card */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-200/80 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-xs">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">IELTS Reading Band</span>
                  <div className="flex items-baseline space-x-1 my-2">
                    <span className="text-5xl sm:text-6xl font-black text-slate-900">{band.toFixed(1)}</span>
                    <span className="text-sm font-bold text-slate-400">/ 9.0</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeInfo.bg} text-white`}>
                    {badgeInfo.level}
                  </span>
                </div>

                {/* Raw Score & Accuracy */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-center space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{isEn ? 'Correct answers:' : 'Số câu trả lời đúng:'}</span>
                    <span className="text-lg font-black text-slate-900">{correctCount} / {totalQuestions}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${accuracyPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{isEn ? 'Accuracy: ' : 'Độ chính xác: '}<strong className="text-slate-800 font-bold">{accuracyPercent}%</strong></span>
                    <span>{isEn ? 'Wrong / Skipped: ' : 'Số câu sai / bỏ: '}<strong className="text-rose-600 font-bold">{totalQuestions - correctCount}</strong></span>
                  </div>
                </div>

                {/* Time Spent */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-center space-y-2 shadow-xs">
                  <div className="flex items-center space-x-2 text-slate-500 text-xs font-semibold">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>{isEn ? 'Time spent:' : 'Thời gian làm bài:'}</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-slate-800">
                    {formatTime(timeSpentSeconds)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isEn ? 'Average pace: ' : 'Tốc độ trung bình: '}<strong className="text-slate-800 font-bold">{Math.round((timeSpentSeconds / 40))}{isEn ? 's / question' : 's / câu'}</strong>
                  </div>
                </div>
              </div>

              {/* Cambridge Module Scale Comparison Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
                    <BookMarked className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
                        {isEn ? 'Cambridge Assessment Scale' : 'Barem Khảo Thí Cambridge'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">
                        {moduleType === 'academic' ? 'Module: Academic' : 'Module: General Training'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      {isEn 
                        ? 'IELTS Reading applies separate conversion scales for Academic and General Training due to differences in passage length and linguistic complexity.'
                        : 'Thang điểm IELTS Reading có barem chuyển đổi riêng biệt giữa Academic và General Training do đặc thù độ dài & độ phức tạp bài đọc.'}
                    </p>
                  </div>
                </div>

                {bandComparison && (
                  <div className="flex items-center space-x-3 shrink-0 bg-white/10 px-4 py-2.5 rounded-xl border border-white/10">
                    <div className="text-center pr-3 border-r border-white/20">
                      <div className="text-[10px] uppercase font-bold text-slate-300">Academic</div>
                      <div className={`text-xl font-black ${moduleType === 'academic' ? 'text-amber-300' : 'text-white'}`}>
                        Band {bandComparison.academicBand?.toFixed(1)}
                      </div>
                    </div>
                    <div className="text-center pl-1">
                      <div className="text-[10px] uppercase font-bold text-slate-300">General Training</div>
                      <div className={`text-xl font-black ${moduleType !== 'academic' ? 'text-amber-300' : 'text-white'}`}>
                        Band {bandComparison.generalBand?.toFixed(1)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 6-Layer Diagnostic System Highlights */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>{isEn ? '6-Layer Exam Error Diagnostics' : 'Chẩn Đoán 6 Tầng Lỗi Khảo Thí (Diagnostic Breakdown)'}</span>
                  </h3>
                  <span className="text-xs text-slate-500 font-semibold">{isEn ? 'Cambridge Official Standard' : 'Chuẩn Cambridge Official'}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-emerald-100/70 border border-emerald-300 text-center">
                    <div className="text-lg font-black text-emerald-800">{errorBreakdown.CORRECT || 0}</div>
                    <div className="text-[11px] font-semibold text-emerald-700">{isEn ? 'Accurate' : 'Đúng Tuyệt Đối'}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-amber-100/70 border border-amber-300 text-center">
                    <div className="text-lg font-black text-amber-800">{errorBreakdown.WORD_LIMIT_ERROR || 0}</div>
                    <div className="text-[11px] font-semibold text-amber-700">{isEn ? 'Word Limit' : 'Lỗi Vượt Từ'}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-orange-100/70 border border-orange-300 text-center">
                    <div className="text-lg font-black text-orange-800">{errorBreakdown.PLURAL_ERROR || 0}</div>
                    <div className="text-[11px] font-semibold text-orange-700">{isEn ? 'Plural / -s' : 'Lỗi Âm Đuôi (-s)'}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-100/70 border border-rose-300 text-center">
                    <div className="text-lg font-black text-rose-800">{errorBreakdown.SPELLING_ERROR || 0}</div>
                    <div className="text-[11px] font-semibold text-rose-700">{isEn ? 'Spelling' : 'Sai Chính Tả'}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-red-100/70 border border-red-300 text-center">
                    <div className="text-lg font-black text-red-800">{errorBreakdown.WRONG_ANSWER || 0}</div>
                    <div className="text-[11px] font-semibold text-red-700">{isEn ? 'Wrong' : 'Trả Lời Sai'}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-200/80 border border-slate-300 text-center">
                    <div className="text-lg font-black text-slate-800">{errorBreakdown.UNANSWERED || 0}</div>
                    <div className="text-[11px] font-semibold text-slate-600">{isEn ? 'Unanswered' : 'Chưa Điền'}</div>
                  </div>
                </div>
              </div>

              {/* Passage Quick Breakdown Cards */}
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>{isEn ? 'Results by Passage' : 'Kết Quả Theo Từng Passage'}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {passageStats.map(stat => (
                    <div 
                      key={stat.passageNumber}
                      className="bg-slate-50 hover:bg-blue-50/40 border border-slate-200 rounded-xl p-4 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-blue-800 uppercase">Passage {stat.passageNumber}</span>
                        <span className="text-xs font-bold text-slate-600">{stat.correct}/{stat.total} {isEn ? 'questions' : 'câu'}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            stat.accuracy >= 75 ? 'bg-emerald-500' : stat.accuracy >= 50 ? 'bg-blue-600' : 'bg-rose-500'
                          }`}
                          style={{ width: `${stat.accuracy}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>{isEn ? 'Accuracy: ' : 'Chính xác: '}<strong>{stat.accuracy}%</strong></span>
                        <button
                          onClick={() => {
                            if (onSelectPassage) onSelectPassage(stat.passageNumber);
                            onClose();
                          }}
                          className="text-blue-600 hover:text-blue-800 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>{isEn ? 'Review' : 'Xem lại'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendation Callout */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-blue-950">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-blue-900">{isEn ? 'Band Improvement Strategy:' : 'Chiến Lược Nâng Band Sau Bài Thi:'}</p>
                  <p className="text-blue-800 leading-relaxed">
                    {isEn 
                      ? <>Click <strong>"Review Test & Explanations"</strong> below to inspect Evidence Locators, line references, and distractor analyses for every incorrect answer on a split-screen view.</>
                      : <>Bấm vào nút <strong>"Xem Lại Bài Thi & Giải Thích"</strong> bên dưới để xem chi tiết vị trí câu bằng chứng (Evidence Locator) và bản dịch phân tích bẫy đề thi cho từng câu sai. Bạn cũng có thể xem giải thích câu hỏi ngay trên màn hình chia đôi.</>}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PASSAGES BREAKDOWN */}
          {activeTab === 'passages' && (
            <div className="space-y-4">
              {passageStats.map(stat => {
                const passageQuestions = questionsBreakdown.filter(q => q.passageNumber === stat.passageNumber);
                return (
                  <div key={stat.passageNumber} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-base">Passage {stat.passageNumber}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{isEn ? `Quantity: ${stat.total} questions` : `Số lượng: ${stat.total} câu hỏi`}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                          {stat.correct}/{stat.total} {isEn ? 'correct' : 'đúng'} ({stat.accuracy}%)
                        </span>
                        <button
                          onClick={() => {
                            if (onSelectPassage) onSelectPassage(stat.passageNumber);
                            onClose();
                          }}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <span>{isEn ? 'Open passage' : 'Mở bài đọc'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Question Mini Grid for this passage */}
                    <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-13 gap-2">
                      {passageQuestions.map(q => (
                        <button
                          key={q.order}
                          onClick={() => {
                            if (onSelectPassage) onSelectPassage(stat.passageNumber);
                            if (onJumpToQuestion) onJumpToQuestion(q.order);
                            onClose();
                          }}
                          className={`p-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center border transition-all hover:scale-105 cursor-pointer ${
                            q.isCorrect
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                          }`}
                          title={isEn ? `Question ${q.order}: ${q.isCorrect ? 'Correct' : 'Incorrect'}. Click to review` : `Câu ${q.order}: ${q.isCorrect ? 'Đúng' : 'Sai'}. Nhấp để xem lại`}
                        >
                          <span>{q.order}</span>
                          <span className="text-[10px] mt-0.5">
                            {q.isCorrect ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-rose-600" />}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: 40 QUESTIONS MATRIX */}
          {activeTab === 'questions' && (
            <div className="space-y-4">
              {/* Filter Buttons */}
              <div className="flex items-center space-x-2 text-xs font-semibold">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 rounded-lg border transition-all ${
                    filterType === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                  }`}
                >
                  {isEn ? 'All' : 'Tất cả'} (40)
                </button>
                <button
                  onClick={() => setFilterType('correct')}
                  className={`px-3 py-1.5 rounded-lg border transition-all ${
                    filterType === 'correct' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                  }`}
                >
                  {isEn ? 'Correct' : 'Đúng'} ({correctCount})
                </button>
                <button
                  onClick={() => setFilterType('wrong')}
                  className={`px-3 py-1.5 rounded-lg border transition-all ${
                    filterType === 'wrong' ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-200'
                  }`}
                >
                  {isEn ? 'Wrong / Skipped' : 'Sai / Bỏ qua'} ({totalQuestions - correctCount})
                </button>
              </div>

              {/* Detailed Questions List */}
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {filteredQuestions.map(q => (
                  <div
                    key={q.order}
                    className={`p-3 sm:p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all ${
                      q.isCorrect ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-black ${
                        q.isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}>
                        {q.order}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 line-clamp-2">
                          {q.questionText}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="text-slate-500">{isEn ? 'Passage: ' : 'Đoạn văn: '}<strong>Passage {q.passageNumber} ({isEn ? 'Para ' : 'Đoạn '}{q.evidenceParagraph || 'N/A'})</strong></span>
                          <span className="text-slate-400">•</span>
                          <span>{isEn ? 'You answered: ' : 'Bạn chọn: '}<strong className={q.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>{q.userAnswer ? String(q.userAnswer) : (isEn ? '(Blank)' : '(Chưa điền)')}</strong></span>
                          <span className="text-slate-400">•</span>
                          <span>{isEn ? 'Correct answer: ' : 'Đáp án chuẩn: '}<strong className="text-emerald-700 font-bold">{String(q.correctAnswer)}</strong></span>
                        </div>

                        {/* Diagnostic badge and message */}
                        {q.status && q.status !== 'CORRECT' && (
                          <div className="mt-1.5 flex items-start space-x-1.5 text-[11px] font-medium text-slate-700 bg-white/80 p-2 rounded-lg border border-slate-200/80">
                            {q.status === 'WORD_LIMIT_ERROR' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold shrink-0 text-[10px]">
                                {isEn ? 'WORD LIMIT' : 'LỖI VƯỢT TỪ'}
                              </span>
                            )}
                            {q.status === 'PLURAL_ERROR' && (
                              <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-bold shrink-0 text-[10px]">
                                {isEn ? 'PLURAL -S' : 'LỖI SỐ NHIỀU -S'}
                              </span>
                            )}
                            {q.status === 'SPELLING_ERROR' && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold shrink-0 text-[10px]">
                                {isEn ? 'SPELLING' : 'SAI CHÍNH TẢ'}
                              </span>
                            )}
                            {q.status === 'UNANSWERED' && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-bold shrink-0 text-[10px]">
                                {isEn ? 'UNANSWERED' : 'CHƯA ĐIỀN'}
                              </span>
                            )}
                            <span className="text-slate-600 leading-snug">
                              {q.diagnosticMessage || (q.explanation || (isEn ? 'Incorrect' : 'Chưa chính xác'))}
                            </span>
                          </div>
                        )}
                        {q.distractorAnalysis && (
                          <div className="mt-1.5 p-2 rounded-lg bg-purple-50/90 border border-purple-200 text-[11px] text-purple-900 space-y-1">
                            <div className="flex items-center space-x-1.5 font-bold">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${q.distractorAnalysis.badgeColor}`}>
                                🎯 {q.distractorAnalysis.trapName}
                              </span>
                            </div>
                            <p className="text-purple-800 leading-snug">{q.distractorAnalysis.analysis}</p>
                            <p className="text-purple-700 italic">{isEn ? '💡 Cambridge Tip: ' : '💡 Mẹo Cambridge: '}{q.distractorAnalysis.tip}</p>
                          </div>
                        )}
                        {q.isCorrect && q.diagnosticMessage && q.diagnosticMessage.includes('Lưu ý') && (
                          <div className="mt-1.5 flex items-start space-x-1.5 text-[11px] font-medium text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span className="leading-snug">{q.diagnosticMessage}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (onSelectPassage) onSelectPassage(q.passageNumber);
                        if (onJumpToQuestion) onJumpToQuestion(q.order);
                        onClose();
                      }}
                      className="self-end sm:self-center shrink-0 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-800 font-bold border border-slate-200 shadow-2xs flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>{isEn ? 'View question' : 'Xem câu hỏi'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: QUESTION TYPES BREAKDOWN */}
          {activeTab === 'types' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                {isEn 
                  ? 'Accuracy rate per IELTS Reading question type to help identify areas of strength and areas needing reinforcement:'
                  : 'Thống kê tỷ lệ chính xác theo từng dạng bài IELTS Reading giúp nhận diện dạng bài bạn đang làm tốt hoặc cần rèn luyện thêm:'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {typeStats.map(item => (
                  <div key={item.type} className="border border-slate-200 rounded-xl p-4 bg-white shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-slate-800 text-xs capitalize">{item.type.replace(/_/g, ' ')}</span>
                      <span className="text-xs font-black text-slate-700">{item.correct} / {item.total} {isEn ? 'questions' : 'câu'}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.accuracy >= 80 ? 'bg-emerald-500' : item.accuracy >= 50 ? 'bg-blue-600' : 'bg-rose-500'
                        }`}
                        style={{ width: `${item.accuracy}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{isEn ? 'Accuracy rate:' : 'Tỷ lệ làm đúng:'}</span>
                      <strong className={item.accuracy >= 80 ? 'text-emerald-600' : item.accuracy >= 50 ? 'text-blue-600' : 'text-rose-600'}>
                        {item.accuracy}%
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: DISTRACTORS & EXAM TRAPS */}
          {activeTab === 'distractors' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-xs">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                    <Target className="w-5 h-5 text-purple-300" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      {isEn ? 'Exam Traps & Distractor Analysis' : 'Chẩn Đoán Bẫy Đề Thi & Phương Án Nhiễu (Distractor Analysis)'}
                    </h3>
                    <p className="text-xs text-purple-200 mt-0.5">
                      {isEn 
                        ? 'The system automatically detects 5 classic Cambridge trap categories: Implicit Negation, Temporal Shift, Absolute vs Qualified, Extrapolation (Not Given), and Surface Keyword Matching.'
                        : 'Hệ thống tự động phát hiện 5 nhóm bẫy kinh điển của đề thi Cambridge: Phủ định ngầm, Mốc thời gian, Tuyệt đối hóa, Suy diễn Not Given, và Trùng từ khóa bề mặt.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4 pt-4 border-t border-white/10 text-center">
                  <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                    <div className="text-lg font-black text-rose-300">{distractorSummary?.TRAP_IMPLICIT_NEGATION || 0}</div>
                    <div className="text-[10px] font-bold text-slate-300">{isEn ? 'Implicit Negation' : 'Phủ Định Ngầm'}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                    <div className="text-lg font-black text-amber-300">{distractorSummary?.TRAP_TEMPORAL_SHIFT || 0}</div>
                    <div className="text-[10px] font-bold text-slate-300">{isEn ? 'Temporal Shift' : 'Lệch Thì/Thời Gian'}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                    <div className="text-lg font-black text-purple-300">{distractorSummary?.TRAP_ABSOLUTE_VS_QUALIFIED || 0}</div>
                    <div className="text-[10px] font-bold text-slate-300">{isEn ? 'Absolute vs Qualified' : 'Tuyệt Đối Hóa'}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                    <div className="text-lg font-black text-blue-300">{distractorSummary?.TRAP_EXTRAPOLATION_NOT_GIVEN || 0}</div>
                    <div className="text-[10px] font-bold text-slate-300">{isEn ? 'Extrapolation Not Given' : 'Suy Diễn Not Given'}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                    <div className="text-lg font-black text-orange-300">{distractorSummary?.TRAP_SURFACE_KEYWORD_MATCH || 0}</div>
                    <div className="text-[10px] font-bold text-slate-300">{isEn ? 'Keyword Match' : 'Trùng Từ Khóa'}</div>
                  </div>
                </div>
              </div>

              {/* Trapped Questions List */}
              {questionsBreakdown.filter(q => q.distractorAnalysis).length === 0 ? (
                <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {isEn ? 'Great job! No exam traps triggered' : 'Tuyệt vời! Không phát hiện bẫy đề thi nào'}
                  </h4>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    {isEn 
                      ? 'You skillfully handled distractors and avoided all classic Cambridge trap patterns in this test.'
                      : 'Bạn đã kiểm soát xuất sắc các phương án gây nhiễu và không vướng phải bất kỳ bẫy kinh điển nào của Cambridge trong bài thi này.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    {isEn 
                      ? `Trapped questions list (${questionsBreakdown.filter(q => q.distractorAnalysis).length} questions):`
                      : `Danh sách các câu hỏi vướng bẫy (${questionsBreakdown.filter(q => q.distractorAnalysis).length} câu):`}
                  </div>

                  {questionsBreakdown
                    .filter(q => q.distractorAnalysis)
                    .map(q => (
                      <div
                        key={q.order}
                        className="p-4 rounded-2xl border border-purple-200 bg-purple-50/30 hover:bg-purple-50/60 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start space-x-3">
                            <div className="w-7 h-7 rounded-lg bg-purple-700 text-white font-black flex items-center justify-center shrink-0 text-xs">
                              {q.order}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-sm">
                                {q.questionText}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="text-slate-500">Passage {q.passageNumber} ({isEn ? 'Para ' : 'Đoạn '}{q.evidenceParagraph || 'N/A'})</span>
                                <span className="text-slate-400">•</span>
                                <span>{isEn ? 'You answered: ' : 'Bạn chọn: '}<strong className="text-rose-700">{q.userAnswer ? String(q.userAnswer) : (isEn ? '(Blank)' : '(Chưa điền)')}</strong></span>
                                <span className="text-slate-400">•</span>
                                <span>{isEn ? 'Correct answer: ' : 'Đáp án chuẩn: '}<strong className="text-emerald-700 font-bold">{String(q.correctAnswer)}</strong></span>
                              </div>
                            </div>
                          </div>

                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${q.distractorAnalysis.badgeColor}`}>
                            {q.distractorAnalysis.trapName}
                          </span>
                        </div>

                        {/* Analysis Box */}
                        <div className="p-3 rounded-xl bg-white border border-purple-200/80 text-xs space-y-2">
                          <div>
                            <div className="font-bold text-slate-800 flex items-center space-x-1 mb-1">
                              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                              <span>{isEn ? 'Examiner Assessment:' : 'Phân Tích Của Giám Khảo Khảo Thí:'}</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed pl-4">
                              {q.distractorAnalysis.analysis}
                            </p>
                          </div>

                          {q.evidenceQuote && (
                            <div className="text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-200 text-slate-700">
                              <strong className="text-slate-900">{isEn ? 'Evidence quote: ' : 'Bằng chứng trong bài (Evidence): '}</strong> "{q.evidenceQuote}"
                            </div>
                          )}

                          <div className="text-[11px] text-indigo-900 bg-indigo-50/80 p-2 rounded-lg border border-indigo-100 flex items-start space-x-1.5">
                            <span className="font-bold shrink-0">{isEn ? '💡 Mitigation strategy:' : '💡 Chiến thuật hóa giải:'}</span>
                            <span>{q.distractorAnalysis.tip}</span>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            onClick={() => {
                              if (onSelectPassage) onSelectPassage(q.passageNumber);
                              if (onJumpToQuestion) onJumpToQuestion(q.order);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-purple-100/60 text-purple-700 font-bold text-xs border border-purple-300 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          >
                            <span>{isEn ? 'Open question in passage' : 'Mở câu hỏi này trong bài đọc'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: PARAPHRASE MATRIX & VOCABULARY */}
          {activeTab === 'paraphrase_matrix' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                <BookMarked className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-bold text-emerald-950 text-sm sm:text-base">
                    {isEn ? 'IELTS Reading Paraphrase Matrix & Vocabulary Journal' : 'Bản Đồ Đối Chiếu Paraphrase & Từ Khóa Cốt Lõi'}
                  </h3>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {isEn 
                      ? 'Mastering Cambridge IELTS Reading hinges on identifying semantic paraphrases. Below is the direct mapping between question keywords and authentic passage evidence across all questions.'
                      : 'Bí quyết đạt điểm cao trong IELTS Reading là năng lực phát hiện các cặp từ đồng nghĩa biến đổi (Paraphrase). Dưới đây là bảng đối chiếu trực diện giữa từ khóa trong đề và dẫn chứng tương đương trong bài đọc.'}
                  </p>
                </div>
              </div>

              {/* Questions Paraphrase List */}
              <div className="space-y-3">
                {questionsBreakdown
                  .filter(q => q.evidenceQuote || q.evidenceParagraph || q.explanation)
                  .map(q => (
                    <div 
                      key={q.order}
                      className={`p-4 rounded-xl border transition-all ${
                        q.isCorrect 
                          ? 'bg-white border-slate-200 hover:border-emerald-300' 
                          : 'bg-rose-50/30 border-rose-200 hover:border-rose-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                            q.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {q.order}
                          </span>
                          <span className="font-bold text-slate-800 text-xs">
                            {isEn ? `Question ${q.order}` : `Câu hỏi ${q.order}`}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                            {isEn ? `Passage ${q.passageNumber}` : `Bài đọc ${q.passageNumber}`} {q.evidenceParagraph ? `• Para ${q.evidenceParagraph}` : ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            q.isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {q.isCorrect ? (isEn ? '✓ Correct' : '✓ Đúng') : (isEn ? '✗ Incorrect' : '✗ Chưa đúng')}
                          </span>
                          <span className="text-xs font-bold text-slate-700">
                            {isEn ? 'Target Key: ' : 'Đáp án chuẩn: '}
                            <span className="text-emerald-700 font-mono">{String(q.correctAnswer)}</span>
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
                        {/* Question Prompt */}
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-700 block mb-1">
                            {isEn ? '📌 Question Keyword / Statement:' : '📌 Từ khóa / Mệnh đề trong câu hỏi:'}
                          </span>
                          <p className="text-slate-800 italic">
                            "{q.questionText || `Question ${q.order}`}"
                          </p>
                        </div>

                        {/* Passage Evidence Quote */}
                        <div className="bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200">
                          <span className="font-bold text-emerald-900 block mb-1">
                            {isEn ? '🔍 Matching Evidence in Passage:' : '🔍 Dẫn chứng tương đương trong bài đọc:'}
                          </span>
                          <p className="text-emerald-950 font-medium">
                            "{q.evidenceQuote || (isEn ? 'Refer to paragraph context.' : 'Tham chiếu ngữ cảnh đoạn văn.')}"
                          </p>
                        </div>
                      </div>

                      {/* Explanation & Semantic Shift */}
                      {q.explanation && (
                        <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mb-3 leading-relaxed">
                          <strong className="text-slate-900">
                            {isEn ? '💡 Cambridge Paraphrase Takeaway: ' : '💡 Phân tích từ đồng nghĩa & logic khảo thí: '}
                          </strong>
                          {q.explanation}
                        </div>
                      )}

                      {/* Action: Jump to Evidence */}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectPassage) onSelectPassage(q.passageNumber);
                            if (onJumpToQuestion) onJumpToQuestion(q.order);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Jump to Evidence in Passage' : 'Xem vị trí dẫn chứng trong bài đọc'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => {
              if (onResetExam) onResetExam();
              onClose();
            }}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Retake test' : 'Làm lại đề thi'}</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all hover:scale-102 cursor-pointer"
            >
              <span>{isEn ? 'Review Test & Explanations' : 'Xem lại bài thi & Giải thích'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
