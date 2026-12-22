import React, { useState, useEffect, useRef } from 'react';
import { isClientWhitelistedAdmin } from '../services/adminAnalyticsService';
import { BarChart3 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { 
  Sparkles, 
  BookOpen, 
  History, 
  Bookmark, 
  Settings, 
  ChevronDown, 
  ChevronRight,
  PenTool, 
  Headphones, 
  BookMarked, 
  Mic, 
  FileText, 
  Clock, 
  Puzzle, 
  TrendingUp, 
  Flame, 
  ShieldAlert, 
  FileUp, 
  SpellCheck2, 
  FolderKanban, 
  GraduationCap, 
  User, 
  Menu, 
  X, 
  Compass, 
  Mail,
  Target,
  Award,
  SlidersHorizontal,
  HelpCircle,
  QrCode,
  Moon,
  Sun,
  Zap,
  Swords,
  Globe,
  Home,
  MessageSquare,
  Music,
  PenLine,
  Landmark,
  Film,
  Coffee
} from 'lucide-react';
import { openModal } from '../core/modalStore';
import { useAppStore } from '../core/appStore';
import { GITBOOK_FEATURES_BASE_URL } from '../core/gitbookConfig';
import WebsiteQRCodeModal from './WebsiteQRCodeModal';
import { getTheme, toggleTheme, subscribeTheme } from '../utils/themeService';
import { useTranslation } from '../i18n/index.js';

function Navbar({
  currentTask,
  allTasks,
  onSelectTask,
  mode,
  setMode,
  streakCount = 3,
  targetBand = '6.5',
  onOpenOnboarding,
  onOpenDiagnostic,
  onOpenVocabGrammar,
  onOpenPronunciation,
  onOpenConversation,
  onOpenMusicListening,
  onOpenDrills,
  onOpenWeeklyReport,
  onOpenMockTest,
  onOpenIngest,
  onOpenGenerator,
  onOpenLibrary,
  onOpenNotebook,
  onOpenHistory,
  onOpenSettings,
  onOpenTheory,
  onOpenMistakeLog,
  onOpenFeaturesGuide,
  onOpenProfile,
  onOpenContact,
  activeSkill: activeSkillProp,
  onSelectSkill: onSelectSkillProp,
  mistakesCount = 0,
  apiKey,
  user,
  onOpenAuth,
  onOpenCDIDisplay,
  onOpenAbout,
  onOpenAdmin
}) {
  const appStore = useAppStore();
  const activeSkill = activeSkillProp || appStore.activeSkill || 'writing';
  const onSelectSkill = onSelectSkillProp || appStore.setActiveSkill;
  const doOpenOnboarding = onOpenOnboarding || (() => openModal('onboarding'));
  const doOpenDiagnostic = onOpenDiagnostic || (() => openModal('diagnostic'));
  const doOpenVocabGrammar = onOpenVocabGrammar || (() => openModal('vocabGrammar'));
  const doOpenGrammarStudio = () => openModal('grammarStudio');
  const doOpenPronunciation = onOpenPronunciation || (() => openModal('pronunciation'));
  const doOpenConversation = onOpenConversation || (() => openModal('conversation'));
  const doOpenMusicListening = onOpenMusicListening || (() => openModal('musicListening'));
  const doOpenSpeechOratory = () => openModal('speechOratory');
  const doOpenDictation = () => openModal('dictation');
  const doOpenBookReview = () => openModal('bookReview');
  const doOpenMovieReview = () => openModal('movieReview');
  const doOpenDrills = onOpenDrills || (() => openModal('drills'));
  const doOpenWeeklyReport = onOpenWeeklyReport || (() => openModal('weeklyReport'));
  const doOpenMockTest = onOpenMockTest || (() => openModal('mockTest'));
  const doOpenIngest = onOpenIngest || (() => openModal('ingest'));
  const doOpenGenerator = onOpenGenerator || (() => openModal('generator'));
  const doOpenLibrary = onOpenLibrary || (() => openModal('library'));
  const doOpenNotebook = onOpenNotebook || (() => openModal('notebook'));
  const doOpenHistory = onOpenHistory || (() => openModal('history'));
  const doOpenSettings = onOpenSettings || (() => openModal('settings'));
  const doOpenTheory = onOpenTheory || (() => openModal('theory'));
  const doOpenMistakeLog = onOpenMistakeLog || (() => openModal('mistakeLog'));
  const doOpenFeaturesGuide = onOpenFeaturesGuide || (() => openModal('featuresGuide'));
  const doOpenProfile = onOpenProfile || (() => openModal('profile'));
  const doOpenContact = onOpenContact || (() => openModal('contact'));
  const doOpenAuth = onOpenAuth || (() => openModal('auth'));
  const doOpenCDIDisplay = onOpenCDIDisplay || (() => openModal('cdiDisplay'));
  const doOpenAbout = onOpenAbout || (() => {
    if (typeof window !== 'undefined') {
      try {
        window.history.pushState({ page: 'about' }, '', '/about');
        window.dispatchEvent(new PopStateEvent('popstate'));
      } catch (e) {
        window.location.hash = 'about';
      }
    }
  });

  // Tạm thời ẩn tất cả các nút sinh đề bằng AI trên giao diện để tinh gọn theo yêu cầu
  const SHOW_AI_GENERATOR_BUTTONS = false;

  const [isSkillMenuOpen, setIsSkillMenuOpen] = useState(false);
  const [isReviewMenuOpen, setIsReviewMenuOpen] = useState(false);
  const [isShadowingMenuOpen, setIsShadowingMenuOpen] = useState(false);
  const [isPracticeMenuOpen, setIsPracticeMenuOpen] = useState(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const [isProgressMenuOpen, setIsProgressMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [mobileDrawerCategory, setMobileDrawerCategory] = useState('all');
  const [mobileSkillMenuOpen, setMobileSkillMenuOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(() => getTheme());
  const { t, lang, toggleLanguage, isEn } = useTranslation();

  useEffect(() => {
    return subscribeTheme((theme) => {
      setCurrentTheme(theme);
    });
  }, []);

  const desktopSkillRef = useRef(null);
  const reviewMenuRef = useRef(null);
  const desktopMenuRef = useRef(null);
  const accountMenuRef = useRef(null);
  const mobileSkillRef = useRef(null);

  // Close menus on outside click without blocking adjacent menu switching
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (desktopSkillRef.current && !desktopSkillRef.current.contains(e.target)) {
        setIsSkillMenuOpen(false);
      }
      if (reviewMenuRef.current && !reviewMenuRef.current.contains(e.target)) {
        setIsReviewMenuOpen(false);
      }
      if (desktopMenuRef.current && !desktopMenuRef.current.contains(e.target)) {
        setIsShadowingMenuOpen(false);
        setIsPracticeMenuOpen(false);
        setIsToolsMenuOpen(false);
        setIsProgressMenuOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setIsAccountMenuOpen(false);
      }
      if (mobileSkillRef.current && !mobileSkillRef.current.contains(e.target)) {
        setMobileSkillMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSkillMenuOpen(false);
        setIsReviewMenuOpen(false);
        setIsShadowingMenuOpen(false);
        setIsPracticeMenuOpen(false);
        setIsToolsMenuOpen(false);
        setIsProgressMenuOpen(false);
        setIsAccountMenuOpen(false);
        setMobileSkillMenuOpen(false);
        setIsMobileDrawerOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const skills = [
    { id: 'writing', label: 'IELTS Writing', desc: isEn ? 'Examiner Grading & Error Correction' : 'Chấm điểm 4 tiêu chí & sửa lỗi', icon: PenTool, active: true },
    { id: 'reading', label: 'IELTS Reading', desc: isEn ? '14 Question Types & Evidence Decoding' : 'Luyện đề 14 dạng & giải thích bằng chứng', icon: BookMarked, active: true },
    { id: 'listening', label: 'IELTS Listening', desc: isEn ? 'Acoustic Reflex & Distractor Traps' : 'Luyện đề 8 dạng, audio evidence & dictation', icon: Headphones, active: true },
    { id: 'speaking', label: 'IELTS Speaking', desc: isEn ? '1-on-1 AI Examiner & Pacing Bar' : 'Luyện nói 1-on-1 với AI Audio', icon: Mic, active: true },
  ];

  const currentSkillObj = skills.find(s => s.id === activeSkill) || skills[0];
  const CurrentSkillIcon = currentSkillObj.icon;

  const skillColorConfig = {
    writing: {
      btn: 'border-red-200 bg-red-50/80 hover:bg-red-100 text-red-700',
      icon: 'text-red-600',
      chevron: 'text-red-500',
      activeItem: 'bg-red-50 text-red-700',
      activeItemIcon: 'bg-red-100 text-red-700'
    },
    reading: {
      btn: 'border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-blue-700',
      icon: 'text-blue-600',
      chevron: 'text-blue-500',
      activeItem: 'bg-blue-50 text-blue-700',
      activeItemIcon: 'bg-blue-100 text-blue-700'
    },
    listening: {
      btn: 'border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-700',
      icon: 'text-emerald-600',
      chevron: 'text-emerald-500',
      activeItem: 'bg-emerald-50 text-emerald-700',
      activeItemIcon: 'bg-emerald-100 text-emerald-700'
    },
    speaking: {
      btn: 'border-purple-200 bg-purple-50/80 hover:bg-purple-100 text-purple-700',
      icon: 'text-purple-600',
      chevron: 'text-purple-500',
      activeItem: 'bg-purple-50 text-purple-700',
      activeItemIcon: 'bg-purple-100 text-purple-700'
    }
  };
  const activeColor = skillColorConfig[activeSkill] || skillColorConfig.writing;

  const renderPortal = (children) => {
    if (typeof document !== 'undefined' && document.body) {
      return createPortal(children, document.body);
    }
    return children;
  };

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-xs shrink-0 overflow-x-clip">
      <div className="w-full max-w-full px-2 sm:px-4 2xl:px-6">
        {/* ROW 1: Brand (Left) + Tools/Settings/Menu (Right) */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3 xl:gap-4">
          
          {/* 1. LEFT ZONE: Brand & Skills Switcher */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 2xl:space-x-3.5 shrink-0">
            {/* Logo with QR Code Popup Trigger */}
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="flex items-center space-x-2 shrink-0 group cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-red-500/40 rounded-xl p-0.5 transition-transform active:scale-95"
              title={isEn ? "Scan QR code to access website on phone" : "Quét mã QR truy cập nhanh website trên điện thoại"}
              aria-label={isEn ? "Open IELTS Studio website QR code" : "Mở mã QR website IELTS Studio"}
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center shadow-xs p-0.5 group-hover:shadow-md group-hover:border-blue-300 transition-all">
                <img
                  src="/logo.png"
                  alt="vneconomics logo"
                  className="w-full h-full object-contain rounded-lg"
                />
                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-white rounded-full shadow-xs flex items-center justify-center border border-blue-100 group-hover:scale-110 group-hover:bg-blue-50 transition-transform">
                  <QrCode className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-blue-600" />
                </span>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-slate-900 text-sm leading-none block group-hover:text-red-600 transition-colors">STUDIO</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black bg-rose-50 text-red-600 border border-red-200 group-hover:bg-red-600 group-hover:text-white transition-colors">
                    QR
                  </span>
                </div>
                <span className="hidden xl:block text-[10px] text-slate-400 font-semibold tracking-wider mt-0.5">ACADEMIC AI</span>
              </div>
            </button>

            {/* Mobile Skill Selector Pill (< 640px) */}
            <div className="relative sm:hidden" ref={mobileSkillRef}>
              <button
                onClick={() => setMobileSkillMenuOpen(!mobileSkillMenuOpen)}
                className={`flex items-center space-x-1.5 px-2.5 h-9 rounded-xl border text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer ${
                  activeSkill === 'writing'
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : activeSkill === 'reading'
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : activeSkill === 'listening'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-purple-200 bg-purple-50 text-purple-700'
                }`}
                aria-label={isEn ? "Select IELTS skill" : "Chọn kỹ năng IELTS"}
              >
                <CurrentSkillIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-extrabold">{currentSkillObj.label.replace('IELTS ', '')}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${mobileSkillMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {mobileSkillMenuOpen && (
                <div className="absolute left-0 mt-2 w-60 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {isEn ? 'Switch Practice Skill' : 'Chuyển Kỹ Năng Luyện Thi'}
                  </div>
                  {skills.map(s => {
                    const Icon = s.icon;
                    const isCurrent = activeSkill === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          onSelectSkill?.(s.id);
                          setMobileSkillMenuOpen(false);
                        }}
                        className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? s.id === 'writing'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : s.id === 'reading'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : s.id === 'listening'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          s.id === 'writing' ? 'bg-red-100 text-red-700' :
                          s.id === 'reading' ? 'bg-blue-100 text-blue-700' :
                          s.id === 'listening' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold truncate">{s.label}</div>
                          <div className="text-[10px] text-slate-400 font-normal truncate">{s.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                  <div className="pt-1 mt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        openModal('beginnerGuide');
                        setMobileSkillMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 p-1.5 rounded-xl text-xs font-bold text-emerald-900 bg-emerald-50/80 hover:bg-emerald-100 transition-colors text-left border border-emerald-200/60 cursor-pointer"
                    >
                      <span className="text-sm shrink-0">🌱</span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-[11px] truncate">{isEn ? 'Beginner Guide (Start Here)' : 'Hướng Dẫn Người Mới (Bắt Đầu)'}</div>
                        <div className="text-[10px] text-emerald-700 font-normal truncate">{isEn ? 'Zero-overwhelm 4-step path' : 'Lộ trình 4 bước không áp lực'}</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop 4-Skill Consolidated Dropdown (Writing / Reading / Listening / Speaking) */}
            <div className="relative hidden sm:block" ref={desktopSkillRef}>
              <button
                type="button"
                onClick={() => {
                  setIsSkillMenuOpen(prev => !prev);
                  setIsShadowingMenuOpen(false);
                  setIsPracticeMenuOpen(false);
                  setIsToolsMenuOpen(false);
                  setIsProgressMenuOpen(false);
                }}
                className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 ${
                  activeSkill === 'writing'
                    ? 'border-red-200 bg-red-50/90 text-red-700 hover:bg-red-100'
                    : activeSkill === 'reading'
                    ? 'border-blue-200 bg-blue-50/90 text-blue-700 hover:bg-blue-100'
                    : activeSkill === 'listening'
                    ? 'border-emerald-200 bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100'
                    : 'border-purple-200 bg-purple-50/90 text-purple-700 hover:bg-purple-100'
                }`}
                title={isEn ? "Select IELTS Skill (Writing, Reading, Listening, Speaking)" : "Chọn kỹ năng IELTS (Writing, Reading, Listening, Speaking)"}
                aria-label={isEn ? "Select IELTS skill" : "Chọn kỹ năng IELTS"}
              >
                <CurrentSkillIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-extrabold">{currentSkillObj.label.replace('IELTS ', '')}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isSkillMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSkillMenuOpen && (
                <div className="absolute left-0 mt-2 w-64 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {isEn ? 'Switch Practice Skill' : 'Chuyển Kỹ Năng Luyện Thi'}
                  </div>
                  {skills.map(s => {
                    const Icon = s.icon;
                    const isCurrent = activeSkill === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          onSelectSkill?.(s.id);
                          setIsSkillMenuOpen(false);
                        }}
                        className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? s.id === 'writing'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : s.id === 'reading'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : s.id === 'listening'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          s.id === 'writing' ? 'bg-red-100 text-red-700' :
                          s.id === 'reading' ? 'bg-blue-100 text-blue-700' :
                          s.id === 'listening' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold truncate">{s.label}</div>
                          <div className="text-[10px] text-slate-400 font-normal truncate">{s.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                  <div className="pt-1.5 mt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        openModal('beginnerGuide');
                        setIsSkillMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl text-xs font-bold text-emerald-900 bg-emerald-50/80 hover:bg-emerald-100 transition-colors text-left border border-emerald-200/60 cursor-pointer"
                    >
                      <span className="text-base shrink-0">🌱</span>
                      <div className="min-w-0">
                        <div className="font-extrabold truncate">{isEn ? 'Beginner Guide (Start Here)' : 'Hướng Dẫn Cho Người Mới'}</div>
                        <div className="text-[10px] text-emerald-700 font-normal truncate">{isEn ? 'Zero-overwhelm 4-step path' : 'Lộ trình 4 bước không áp lực'}</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Review Hub Dropdown (/book-review & upcoming review hubs) — Replaces Dictation on main bar */}
            <div className="relative hidden md:block shrink-0" ref={reviewMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setIsReviewMenuOpen(prev => !prev);
                  setIsSkillMenuOpen(false);
                  setIsShadowingMenuOpen(false);
                  setIsPracticeMenuOpen(false);
                  setIsToolsMenuOpen(false);
                  setIsProgressMenuOpen(false);
                }}
                className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-2.5 2xl:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer ${
                  isReviewMenuOpen
                    ? 'border-violet-300 bg-violet-100 text-violet-950'
                    : 'border-violet-200 bg-violet-50/90 hover:bg-violet-100 text-violet-800 hover:text-violet-950'
                }`}
                title={isEn ? "Review Studios (/book-review, /movie-review)" : "Chuyên mục Review (/book-review, /movie-review)"}
                aria-label={isEn ? "Open Review menu" : "Mở menu Review"}
                aria-expanded={isReviewMenuOpen}
              >
                <BookOpen className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                <span className="font-extrabold">Review</span>
                <ChevronDown className={`w-3 h-3 text-violet-500 transition-transform duration-200 ${isReviewMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isReviewMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1.5">
                  <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {isEn ? 'Review Studios' : 'Chuyên Mục Review'}
                  </div>

                  {[
                    {
                      id: 'book-review',
                      path: '/book-review',
                      title: isEn ? 'Book Review Studio' : 'Review & Tóm Tắt Sách',
                      desc: isEn ? '12-min iconic books, synced AI audio, MCQ & essay' : 'Sách kinh điển, chữ chạy theo giọng AI, trắc nghiệm & tự luận',
                      icon: BookOpen,
                      cardClass: 'bg-violet-50/70 hover:bg-violet-100/90 text-violet-950 border-violet-200/70',
                      iconWrapClass: 'bg-gradient-to-tr from-violet-600 to-indigo-600',
                      pathClass: 'text-violet-700 border-violet-200',
                      descClass: 'text-violet-700/80',
                      onClick: () => {
                        doOpenBookReview();
                        setIsReviewMenuOpen(false);
                      }
                    },
                    {
                      id: 'movie-review',
                      path: '/movie-review',
                      title: isEn ? 'Movie Review Studio' : 'Review Phim Đạt Giải Quốc Tế',
                      desc: isEn ? 'Oscar, Cannes, Venice & Berlinale films, C1–C2 quiz' : 'Phim đạt giải Oscar, Cannes, Venice & Berlin, trắc nghiệm & tự luận',
                      icon: Film,
                      cardClass: 'bg-rose-50/70 hover:bg-rose-100/90 text-rose-950 border-rose-200/70',
                      iconWrapClass: 'bg-gradient-to-tr from-rose-600 to-amber-500',
                      pathClass: 'text-rose-700 border-rose-200',
                      descClass: 'text-rose-700/80',
                      onClick: () => {
                        doOpenMovieReview();
                        setIsReviewMenuOpen(false);
                      }
                    }
                  ].map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onClick}
                        className={`w-full flex items-center space-x-2.5 p-2.5 rounded-xl text-left text-xs font-bold transition-colors cursor-pointer border ${item.cardClass}`}
                      >
                        <div className={`p-1.5 rounded-lg text-white shadow-2xs shrink-0 ${item.iconWrapClass}`}>
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold truncate">{item.title}</span>
                            <span className={`text-[9px] font-black bg-white border px-1.5 py-0.2 rounded-full shrink-0 ${item.pathClass}`}>
                              {item.path}
                            </span>
                          </div>
                          <div className={`text-[10px] font-normal truncate mt-0.5 ${item.descClass}`}>
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <div className="px-2.5 py-1.5 text-[10px] text-slate-400 border-t border-slate-100 mt-1 flex items-center justify-between">
                    <span>{isEn ? 'More review sections coming soon...' : 'Các mục review khác sẽ sớm bổ sung...'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. RIGHT ZONE: Actions & Mobile Hamburger */}
          <div className="flex items-center gap-1 sm:gap-1.5 2xl:gap-2 shrink-0 pr-0.5 sm:pr-1">
            
            {/* Sinh Đề Bằng AI (Hiển thị khi activeSkill === 'writing' trên màn hình siêu rộng >= 1720px - Tạm thời ẩn theo yêu cầu) */}
            {SHOW_AI_GENERATOR_BUTTONS && activeSkill === 'writing' && (
              <button
                onClick={doOpenGenerator}
                className="hidden min-[1720px]:flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/90 hover:bg-red-100 text-red-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0 group"
                title={isEn ? "Generate New Writing Prompt with AI (Task 1 & Task 2 IELTS)" : "Sinh Đề Thi Writing Mới Bằng AI (Task 1 & Task 2 chuẩn IELTS)"}
              >
                <Sparkles className="w-3.5 h-3.5 text-red-600 group-hover:scale-110 transition-transform shrink-0" />
                <span>{isEn ? 'AI Prompt Gen' : 'Sinh Đề (AI)'}</span>
              </button>
            )}

            {/* Desktop Menus Group (1-Click Fast Switching & Zero Duplicates) */}
            <div ref={desktopMenuRef} className="flex items-center gap-1 sm:gap-1.5">
              {/* 0. Shadowing Dropdown (Pronunciation, Conversation & Music Listening) — Replaces Mock Test Hero CTA */}
              <div className="relative hidden xl:block">
                <button
                  type="button"
                  onClick={() => {
                    setIsShadowingMenuOpen(prev => !prev);
                    setIsSkillMenuOpen(false);
                    setIsPracticeMenuOpen(false);
                    setIsToolsMenuOpen(false);
                    setIsProgressMenuOpen(false);
                  }}
                  className="flex items-center space-x-1.5 px-2.5 2xl:px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-700 hover:via-purple-700 hover:to-rose-700 text-white text-xs font-black shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
                  title={isEn ? "Shadowing Hub: Pronunciation, Conversation & Music Listening" : "Phòng Luyện Shadowing: Phát Âm, Hội Thoại & Nghe Nhạc"}
                >
                  <Headphones className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  <span>Shadowing</span>
                  <ChevronDown className={`w-3 h-3 text-white/85 transition-transform duration-200 ${isShadowingMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isShadowingMenuOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1.5">
                    <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEn ? 'Shadowing & Audio Studios' : 'Phòng Luyện Shadowing & Âm Thanh'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        doOpenPronunciation();
                        setIsShadowingMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/90 text-left text-xs font-bold text-indigo-950 transition-colors cursor-pointer border border-indigo-200/70"
                    >
                      <div className="p-1.5 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-2xs shrink-0">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold truncate">{isEn ? 'Pronunciation' : 'Pronunciation (Phát Âm)'}</span>
                          <span className="text-[9px] font-black text-indigo-600 bg-white border border-indigo-200 px-1.5 py-0.2 rounded-full shrink-0">/pronunciation</span>
                        </div>
                        <div className="text-[10px] text-indigo-700/80 font-normal truncate">
                          {isEn ? 'Word stress, IPA, linking & AI audio check' : 'Trọng âm, IPA, nối âm & chấm sóng âm AI'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        doOpenConversation();
                        setIsShadowingMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2.5 rounded-xl bg-cyan-50/70 hover:bg-cyan-100/90 text-left text-xs font-bold text-cyan-950 transition-colors cursor-pointer border border-cyan-200/70"
                    >
                      <div className="p-1.5 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white shadow-2xs shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold truncate">{isEn ? 'Conversation' : 'Conversation (Hội Thoại)'}</span>
                          <span className="text-[9px] font-black text-cyan-700 bg-white border border-cyan-200 px-1.5 py-0.2 rounded-full shrink-0">/conversation</span>
                        </div>
                        <div className="text-[10px] text-cyan-800/80 font-normal truncate">
                          {isEn ? 'Roleplay dialogues & Speech Shadowing' : 'Hội thoại đối đáp & Speech Shadowing'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        doOpenMusicListening();
                        setIsShadowingMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2.5 rounded-xl bg-rose-50/70 hover:bg-rose-100/90 text-left text-xs font-bold text-rose-950 transition-colors cursor-pointer border border-rose-200/70"
                    >
                      <div className="p-1.5 rounded-lg bg-gradient-to-tr from-rose-600 to-pink-600 text-white shadow-2xs shrink-0">
                        <Music className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold truncate">{isEn ? 'Music Listening' : 'Music Listening (Nghe Nhạc)'}</span>
                          <span className="text-[9px] font-black text-rose-600 bg-white border border-rose-200 px-1.5 py-0.2 rounded-full shrink-0">/music-listening</span>
                        </div>
                        <div className="text-[10px] text-rose-700/80 font-normal truncate">
                          {isEn ? 'Songs, lyrics dictation & gap-fill studio' : 'Nghe nhạc, chép lời & điền khuyết theo câu'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        doOpenSpeechOratory();
                        setIsShadowingMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-2.5 p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/90 text-left text-xs font-bold text-amber-950 transition-colors cursor-pointer border border-amber-200/70"
                    >
                      <div className="p-1.5 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-2xs shrink-0">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold truncate">{isEn ? 'Speech Oratory' : 'Speech (Diễn Thuyết)'}</span>
                          <span className="text-[9px] font-black text-amber-700 bg-white border border-amber-200 px-1.5 py-0.2 rounded-full shrink-0">/speech</span>
                        </div>
                        <div className="text-[10px] text-amber-800/80 font-normal truncate">
                          {isEn ? 'YouTube teleprompter with pauses & pitch cues' : 'Luyện diễn thuyết YouTube với ngắt nghỉ & lên xuống giọng'}
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* 1. Luyện Tập Dropdown (Desktop >= 1280px) */}
              <div className="relative hidden xl:block">
                <button
                  onClick={() => {
                    setIsPracticeMenuOpen(prev => !prev);
                    setIsShadowingMenuOpen(false);
                    setIsSkillMenuOpen(false);
                    setIsToolsMenuOpen(false);
                    setIsProgressMenuOpen(false);
                  }}
                  className={`flex items-center space-x-1 2xl:space-x-1.5 px-2 2xl:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                    isPracticeMenuOpen ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                  title={isEn ? "Practice & Test Bank" : "Luyện tập & Đề thi"}
                >
                  <GraduationCap className="w-4 h-4 text-red-600" />
                  <span>{isEn ? 'Practice' : 'Luyện Tập'}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isPracticeMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isPracticeMenuOpen && (
                  <div className="fixed inset-x-0 mx-auto top-[58px] sm:top-[66px] w-[min(780px,calc(100vw-24px))] max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Column 1: Exams & Guided Programs */}
                      <div className="space-y-1.5">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isEn ? 'Exams & Guided Programs' : 'Phòng Thi & Lộ Trình'}
                        </div>
                        {/* 60m Mock Test in Practice Menu */}
                        <button
                          onClick={() => { doOpenMockTest(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-gradient-to-r from-red-50 to-rose-50 hover:from-red-100 hover:to-rose-100 text-left text-xs font-bold text-red-950 transition-colors cursor-pointer border border-red-200/70"
                        >
                          <div className="p-1.5 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-2xs shrink-0">
                            <ShieldAlert className="w-4 h-4 text-amber-300" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="truncate">{isEn ? '60-Min Mock Exam' : 'Thi Thử 60 Phút (Full Room)'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-red-600 text-[9px] text-white font-black shrink-0">{isEn ? 'EXAM' : 'THI THỬ'}</span>
                            </div>
                            <div className="text-[10px] text-red-700/80 font-normal truncate whitespace-nowrap">{isEn ? 'Official CDI timed exam simulation' : 'Mô phỏng áp lực phòng thi máy chuẩn IDP/BC'}</div>
                          </div>
                        </button>

                        {/* Beginner Foundation Hub */}
                        <button
                          onClick={() => { openModal('beginnerGuide'); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/80 text-left text-xs font-bold text-emerald-950 transition-colors cursor-pointer border border-emerald-200/60"
                        >
                          <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-2xs shrink-0">
                            <span className="text-sm leading-none">🌱</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="truncate">{isEn ? 'Beginner Foundation Hub' : 'Hướng Dẫn Cho Người Mới'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-emerald-600 text-[9px] text-white font-black shrink-0">{isEn ? 'START' : 'KHỞI ĐỘNG'}</span>
                            </div>
                            <div className="text-[10px] text-emerald-800 font-normal truncate whitespace-nowrap">{isEn ? 'Zero-overwhelm 4-step path & jargon decoder' : 'Lộ trình 4 bước không áp lực cho người mất gốc'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenDiagnostic(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/80 text-left text-xs font-bold text-indigo-900 transition-colors cursor-pointer border border-indigo-200/60"
                        >
                          <div className="p-1.5 rounded-lg bg-indigo-600 text-white shadow-2xs shrink-0">
                            <Award className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="truncate">{isEn ? 'Band Diagnostic & Roadmap' : 'Định Vị Band & Lộ Trình'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-indigo-600 text-[9px] text-white font-black shrink-0">{isEn ? '15m' : '15p'}</span>
                            </div>
                            <div className="text-[10px] text-indigo-700/80 font-normal truncate whitespace-nowrap">{isEn ? '16-question placement test & 30-day plan' : 'Test 16 câu định vị Band & tạo kế hoạch 30 ngày'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { openModal('adaptiveSprint'); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-amber-50/70 hover:bg-amber-100/80 text-left text-xs font-bold text-amber-900 transition-colors cursor-pointer border border-amber-200/60"
                        >
                          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-2xs shrink-0">
                            <Zap className="w-4 h-4 fill-current" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="truncate">{isEn ? '30-Min Sprint Coach' : 'Huấn Luyện Viên 30P'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-amber-500 text-[9px] text-white font-black shrink-0">{isEn ? 'NEW' : 'MỚI'}</span>
                            </div>
                            <div className="text-[10px] text-amber-700/80 font-normal truncate whitespace-nowrap">{isEn ? 'Adaptive 3-stage sprint targeting weak spots' : 'Sprint 3 chặng nước rút cá nhân hóa theo điểm yếu'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { openModal('atlasArena'); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-purple-50/70 hover:bg-purple-100/80 text-left text-xs font-bold text-purple-900 transition-colors cursor-pointer border border-purple-200/60"
                        >
                          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-2xs shrink-0">
                            <Swords className="w-4 h-4 fill-current" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="truncate">{isEn ? 'Atlas English Arena' : 'Đấu Trường Atlas'}</span>
                              <span className="px-1.5 py-0.2 rounded bg-purple-600 text-[9px] text-white font-black shrink-0">{isEn ? 'eSPORTS' : 'ĐẤU TRƯỜNG'}</span>
                            </div>
                            <div className="text-[10px] text-purple-700/80 font-normal truncate whitespace-nowrap">{isEn ? '90s fast-paced micro-sprint & relative leagues' : 'Đấu trường phản xạ 90s nhịp độ cao & BXH tuần'}</div>
                          </div>
                        </button>
                      </div>

                      {/* Column 2: Practice Labs & Resources */}
                      <div className="space-y-1.5 md:border-l md:border-slate-100 md:pl-3">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isEn ? 'Practice Labs & Library' : 'Kho Đề & Phòng Luyện'}
                        </div>
                        <button
                          onClick={() => { doOpenLibrary(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold truncate whitespace-nowrap">{isEn ? 'Test Library' : 'Thư Viện Đề Thi'}</div>
                            <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? 'Writing, Reading, Listening IELTS tests' : 'Đề Writing, Reading, Listening chuẩn IELTS'}</div>
                          </div>
                        </button>
                        {SHOW_AI_GENERATOR_BUTTONS && (
                          <button
                            onClick={() => { doOpenGenerator(); setIsPracticeMenuOpen(false); }}
                            className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-red-100 text-red-700 shrink-0">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold truncate whitespace-nowrap">{isEn ? 'AI Prompt Generator' : 'Sinh Đề Mới Bằng AI'}</div>
                              <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? 'Create new prompts following real exam trends' : 'Tạo đề thi mới bám sát xu hướng đề thật'}</div>
                            </div>
                          </button>
                        )}
                        <button
                          onClick={() => { doOpenDictation(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-indigo-50/70 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                            <PenLine className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold truncate whitespace-nowrap">{isEn ? 'IELTS Dictation Studio' : 'Chép Chính Tả (Dictation)'}</span>
                              <span className="text-[10px] text-indigo-700 font-extrabold bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 rounded-full shrink-0">/dictation</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? 'IELTS R2 audio, Part 1 spelling, TED talks & music' : 'Audio IELTS gốc, phản xạ số/tên, TED Talks & nhạc'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenDrills(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                            <Puzzle className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold truncate whitespace-nowrap">{isEn ? 'Micro-Drills Studio' : 'Micro-Drills (Luyện Vi Mô)'}</span>
                              <span className="text-[10px] text-amber-700 font-extrabold bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded-full shrink-0">/micro-drills</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? 'Sentence structures, dictation, scanning & idea linking' : 'Luyện câu đơn, ghép ý, dictation, scanning'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenIngest(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700 shrink-0">
                            <FileUp className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold truncate whitespace-nowrap">{isEn ? 'Import Prompts & Raw Samples' : 'Nạp Đề & Bài Mẫu Thô'}</div>
                            <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? 'Import external prompts or custom sample essays' : 'Nhập văn bản đề bài hoặc bài mẫu bên ngoài'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenTheory(); setIsPracticeMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                            <BookMarked className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                              <span className="font-bold truncate">{isEn ? 'Strategy Handbook' : 'Cẩm Nang Chiến Thuật'}</span>
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-100 text-sky-700 shrink-0">{isEn ? 'Web Edition' : 'Bản Web'}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal truncate whitespace-nowrap">{isEn ? '4-skill strategies & interactive reading' : 'Chiến lược 4 kỹ năng & đọc trực tuyến'}</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Công Cụ Dropdown (Desktop >= 1280px) */}
              <div className="relative hidden xl:block">
                <button
                  onClick={() => {
                    setIsToolsMenuOpen(prev => !prev);
                    setIsShadowingMenuOpen(false);
                    setIsSkillMenuOpen(false);
                    setIsPracticeMenuOpen(false);
                    setIsProgressMenuOpen(false);
                  }}
                  className={`flex items-center space-x-1 2xl:space-x-1.5 px-2 2xl:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                    isToolsMenuOpen ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                  title={isEn ? "Vocabulary & error correction tools" : "Công cụ bổ trợ từ vựng & sửa lỗi"}
                >
                  <FolderKanban className="w-4 h-4 text-purple-600" />
                  <span>{isEn ? 'Tools' : 'Công Cụ'}</span>
                  {mistakesCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  )}
                  <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isToolsMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isToolsMenuOpen && (
                  <div className="fixed inset-x-0 mx-auto top-[58px] sm:top-[66px] w-[min(860px,calc(100vw-24px))] max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* Column 1: Vocabulary, Mistakes & Grammar */}
                      <div className="space-y-1">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isEn ? 'Vocab & Grammar' : 'Từ Vựng & Ngữ Pháp'}
                        </div>
                        <button
                          onClick={() => { doOpenNotebook(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                            <Bookmark className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold truncate">{isEn ? 'Vocabulary Notebook' : 'Sổ Tay Từ Vựng'}</div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Save C1-C2 vocabulary & collocations' : 'Lưu từ vựng C1-C2 & Collocations'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenMistakeLog(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700 shrink-0">
                              <ShieldAlert className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate">{isEn ? 'Common Mistake Log' : 'Sổ Tay Lỗi Sai'}</div>
                              <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Grammar traps & expression errors' : 'Bẫy ngữ pháp & lỗi diễn đạt'}</div>
                            </div>
                          </div>
                          {mistakesCount > 0 && (
                            <span className="text-[10px] bg-rose-100 text-rose-700 font-black px-1.5 py-0.5 rounded-full shrink-0 ml-1">
                              {mistakesCount}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => { doOpenVocabGrammar(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                            <SpellCheck2 className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold truncate">{isEn ? 'Vocab & Spelling Studio' : 'Từ Vựng & Chính Tả'}</div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Spelling traps, thematic vocab & paraphrase' : 'Bẫy chính tả, từ vựng & paraphrase'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenGrammarStudio(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-teal-50/70 text-left text-xs font-semibold text-slate-700 hover:text-teal-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-teal-100 text-teal-800 shrink-0">
                            <Landmark className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Grammar Studio' : 'Ngữ Pháp Chuyên Sâu'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-teal-100 text-teal-800 shrink-0">/grammar</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'GRA formulas & Collins 20 Units' : 'Công thức GRA & 20 bài Collins'}</div>
                          </div>
                        </button>
                      </div>

                      {/* Column 2: Audio & Speaking Studios */}
                      <div className="space-y-1 md:border-l md:border-slate-100 md:pl-3">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isEn ? 'Audio & Speaking' : 'Nghe & Nói'}
                        </div>
                        <button
                          onClick={() => { doOpenPronunciation(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-indigo-50/70 text-left text-xs font-semibold text-slate-700 hover:text-indigo-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                            <Mic className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Pronunciation Studio' : 'Phát Âm & Ngữ Điệu'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-indigo-100 text-indigo-700 shrink-0">+XP</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Words, linked phrases & sentences' : 'Từ đơn, nối âm & cả câu'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenConversation(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-cyan-50/70 text-left text-xs font-semibold text-slate-700 hover:text-cyan-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-700 shrink-0">
                            <MessageSquare className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Conversation Studio' : 'Hội Thoại Đối Đáp'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-cyan-100 text-cyan-700 shrink-0">NEW</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Turn-gated roleplay & AI check' : 'Hội thoại thay phiên & chấm phát âm'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenMusicListening(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-rose-50/70 text-left text-xs font-semibold text-slate-700 hover:text-rose-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700 shrink-0">
                            <Music className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Music & Lyrics Dictation' : 'Nghe Nhạc & Chép Lời'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-rose-100 text-rose-700 shrink-0">R2</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? '6 genres, full song & gap-fill' : '6 thể loại, chép nguyên bài & điền từ'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenSpeechOratory(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-amber-50/70 text-left text-xs font-semibold text-slate-700 hover:text-amber-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                            <Mic className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Speech Teleprompter' : 'Diễn Thuyết YouTube'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-100 text-amber-700 shrink-0">NEW</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Transcript teleprompter with pauses & pitch' : 'Teleprompter ngắt nghỉ & ngữ điệu'}</div>
                          </div>
                        </button>
                      </div>

                      {/* Column 3: Review Studios & Display */}
                      <div className="space-y-1 md:border-l md:border-slate-100 md:pl-3 flex flex-col">
                        <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isEn ? 'Review & Display' : 'Review & Hiển Thị'}
                        </div>
                        <button
                          onClick={() => { doOpenBookReview(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-violet-50/70 text-left text-xs font-semibold text-slate-700 hover:text-violet-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-violet-100 text-violet-700 shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Book Review Studio' : 'Tóm Tắt Sách AI'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-violet-100 text-violet-700 shrink-0">NEW</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Iconic books, synced AI audio & quiz' : 'Sách kinh điển, audio AI & trắc nghiệm'}</div>
                          </div>
                        </button>
                        <button
                          onClick={() => { doOpenMovieReview(); setIsToolsMenuOpen(false); }}
                          className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-rose-50/70 text-left text-xs font-semibold text-slate-700 hover:text-rose-900 transition-colors cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700 shrink-0">
                            <Film className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold flex items-center space-x-1.5">
                              <span className="truncate">{isEn ? 'Movie Review Studio' : 'Review Phim Quốc Tế'}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-rose-100 text-rose-700 shrink-0">NEW</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'Oscar, Cannes, Venice & Berlinale films' : 'Phim Oscar, Cannes, Venice & Berlin'}</div>
                          </div>
                        </button>
                        <div className="mt-auto pt-2 border-t border-slate-100">
                          <button
                            onClick={() => { doOpenCDIDisplay(); setIsToolsMenuOpen(false); }}
                            className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-blue-50 text-left text-xs font-semibold text-blue-900 transition-colors cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 shrink-0">
                              <SlidersHorizontal className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold truncate">{isEn ? 'CDI Display Accessibility' : 'Trợ Năng Hiển Thị CDI'}</div>
                              <div className="text-[10px] text-slate-400 font-normal leading-snug">{isEn ? 'IDP/BC font size & high contrast' : 'Cỡ chữ & tương phản IDP/BC'}</div>
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Tiến Độ Dropdown (Màn hình máy tính >= 1280px) */}
              <div className="relative hidden xl:block">
                <button
                  onClick={() => {
                    setIsProgressMenuOpen(prev => !prev);
                    setIsShadowingMenuOpen(false);
                    setIsSkillMenuOpen(false);
                    setIsPracticeMenuOpen(false);
                    setIsToolsMenuOpen(false);
                  }}
                  className={`flex items-center space-x-1 2xl:space-x-1.5 px-2 2xl:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                    isProgressMenuOpen ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                  title={isEn ? "Learning progress & guides" : "Tiến độ học tập & Hướng dẫn"}
                >
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span>{isEn ? 'Progress' : 'Tiến Độ'}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isProgressMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProgressMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                    <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEn ? 'Reports & History' : 'Báo Cáo & Lịch Sử'}
                    </div>
                    <button
                      onClick={() => { doOpenHistory(); setIsProgressMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                        <History className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Submission History & Scores' : 'Lịch Sử Nộp Bài & Điểm Số'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Review previous tests & detailed feedback' : 'Xem lại các bài thi & feedback chi tiết'}</div>
                      </div>
                    </button>
                    <button
                      onClick={() => { doOpenWeeklyReport(); setIsProgressMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Weekly Progress Report' : 'Báo Cáo Tiến Độ Tuần'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? '4-criteria radar & learning diagnostics' : 'Radar 4 tiêu chí & chẩn đoán học tập'}</div>
                      </div>
                    </button>
                    <button
                      onClick={() => { openModal('growthAnalytics'); setIsProgressMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold flex items-center space-x-1.5">
                          <span>{isEn ? 'Growth Forecast (ETA)' : 'Dự Báo Tăng Trưởng (ETA)'}</span>
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-purple-100 text-purple-700">{isEn ? 'New' : 'Mới'}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Forecast target band date based on IELTS standards' : 'Dự báo ngày đạt Target Band theo chuẩn IELTS'}</div>
                      </div>
                    </button>
                    <div className="pt-1 border-t border-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {isEn ? 'Support & Guides' : 'Hỗ Trợ & Hướng Dẫn'}
                    </div>
                    <button
                      onClick={() => { doOpenFeaturesGuide(); setIsProgressMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                        <Compass className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Explore Features' : 'Khám Phá Tính Năng Web'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Onboarding tour & learning optimization' : 'Hướng dẫn làm quen và tối ưu học tập'}</div>
                      </div>
                    </button>
                    {/* Link đến GitBook Docs: huong-dan-su-dung-and-tinh-nang-he-thong/features */}
                    <a
                      href={`${GITBOOK_FEATURES_BASE_URL}/features`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsProgressMenuOpen(false)}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-red-50/70 text-left text-xs font-semibold text-slate-700 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-red-100 text-red-700">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold">{isEn ? 'Live GitBook Docs' : 'Tài Liệu GitBook Live'}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-700">Live</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Detailed guides & 4-skill handbooks' : 'Đọc hướng dẫn chi tiết & cẩm nang 4 kỹ năng'}</div>
                      </div>
                    </a>
                    <button
                      onClick={() => { doOpenContact(); setIsProgressMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Send Feedback' : 'Gửi góp ý'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Technical support & feature feedback' : 'Hỗ trợ kỹ thuật và góp ý phát triển'}</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Navigation Hub: Atlas Arena, Buy Me a Coffee & Consolidated Account Menu */}
            <div className="hidden sm:flex items-center space-x-1 sm:space-x-1.5 shrink-0">
              {/* Atlas Arena (Compact 'Arena' label on mobile/xl, full on 2xl+) */}
              <button
                type="button"
                onClick={() => openModal('atlasArena')}
                className="flex items-center space-x-1 2xl:space-x-1.5 px-2 sm:px-2.5 2xl:px-3 h-9 rounded-xl border border-purple-200 bg-purple-50/90 hover:bg-purple-100 text-purple-700 hover:text-purple-900 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
                title={isEn ? "Atlas English Arena (fast-paced micro-sprint & relative leagues)" : "Đấu Trường Anh Ngữ Atlas (Phản xạ nhịp độ cao & BXH)"}
                aria-label={isEn ? "Open Atlas English Arena" : "Mở Đấu Trường Anh Ngữ Atlas"}
              >
                <Swords className="w-3.5 h-3.5 text-purple-600 fill-current shrink-0" />
                <span className="hidden 2xl:inline font-extrabold">{isEn ? 'Atlas Arena' : 'Atlas Arena'}</span>
                <span className="2xl:hidden font-extrabold text-[11px] sm:text-xs">{isEn ? 'Arena' : 'Arena'}</span>
              </button>

              {/* Buy Me a Coffee (Ko-fi) — Prominent bilingual button on main menu */}
              <a
                href="https://ko-fi.com/N0X82CP8UB"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={isEn ? 'Buy Me a Coffee at ko-fi.com' : 'Mời tôi cà phê qua Ko-fi'}
                title={isEn ? 'Buy Me a Coffee at ko-fi.com' : 'Mời tôi cà phê qua Ko-fi'}
                className="hidden md:flex items-center space-x-1.5 px-2.5 2xl:px-3 h-9 rounded-xl bg-[#FF5E5B] hover:bg-[#f04f4c] text-white text-xs font-extrabold transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden 2xl:inline">{isEn ? 'Buy Me a Coffee' : 'Mời tôi cà phê'}</span>
                <span className="2xl:hidden text-[11px]">{isEn ? 'Coffee' : 'Cà phê'}</span>
              </a>
              {/* About Page (/about) Link Button */}
              <button
                type="button"
                onClick={doOpenAbout}
                className="flex items-center justify-center space-x-1.5 px-2.5 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-indigo-600 text-xs font-bold transition-all shadow-2xs shrink-0 cursor-pointer active:scale-95 group whitespace-nowrap"
                title={isEn ? "About & Introduction (/about)" : "Giới thiệu & Trang chủ (/about)"}
                aria-label={isEn ? "About Page" : "Trang Giới Thiệu"}
              >
                <Home className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-600 transition-colors shrink-0" />
                <span className="hidden lg:inline text-[11px]">{isEn ? 'About' : 'Giới thiệu'}</span>
              </button>
            </div>

            {/* Language Toggle Switcher (VI / EN) — Visible on all screens */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center justify-center space-x-1 px-2 h-9 sm:px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-blue-600 transition-all shadow-2xs shrink-0 cursor-pointer active:scale-95 group font-bold text-xs"
              title={isEn ? "Switch to Vietnamese (Chuyển sang Tiếng Việt)" : "Switch to English (Chuyển sang Tiếng Anh)"}
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-600 group-hover:rotate-45 transition-all shrink-0" />
              <span className="text-[11px] tracking-wider flex items-center space-x-0.5">
                <span className={!isEn ? 'font-black text-blue-600' : 'font-semibold text-slate-400'}>VI</span>
                <span className="text-slate-300 font-normal">/</span>
                <span className={isEn ? 'font-black text-blue-600' : 'font-semibold text-slate-400'}>EN</span>
              </span>
            </button>

            {/* Desktop Only (>= 1280px): Consolidated Account, Settings & Support Dropdown */}
            <div className="relative hidden xl:block" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setIsAccountMenuOpen(prev => !prev);
                  setIsShadowingMenuOpen(false);
                  setIsSkillMenuOpen(false);
                  setIsReviewMenuOpen(false);
                  setIsPracticeMenuOpen(false);
                  setIsToolsMenuOpen(false);
                  setIsProgressMenuOpen(false);
                }}
                className={`relative flex items-center space-x-1.5 px-2.5 2xl:px-3 h-9 rounded-xl border text-xs font-bold transition-all shadow-2xs shrink-0 cursor-pointer ${
                  user
                    ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                    : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-800'
                }`}
                title={user ? `${user.email} — ${isEn ? 'Account & Settings' : 'Tài khoản & Cài đặt'}` : (isEn ? 'Account, Settings & Support' : 'Tài khoản, Cài đặt & Hỗ trợ')}
                aria-expanded={isAccountMenuOpen}
                aria-label={isEn ? 'Open account and settings menu' : 'Mở menu tài khoản và cài đặt'}
              >
                <User className={`w-3.5 h-3.5 shrink-0 ${user ? 'text-red-600' : 'text-slate-300'}`} />
                <span className="max-w-[76px] 2xl:max-w-[110px] truncate text-[11px]">
                  {user ? (user.email.split('@')[0]) : (isEn ? 'Account' : 'Tài Khoản')}
                </span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${apiKey ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
                <ChevronDown className={`w-3 h-3 shrink-0 transition-transform duration-200 ${isAccountMenuOpen ? 'rotate-180' : ''} ${user ? 'text-red-500' : 'text-slate-300'}`} />
              </button>

              {isAccountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                  {/* Profile / Sign In */}
                  <button
                    type="button"
                    onClick={() => {
                      if (user) doOpenProfile();
                      else doOpenAuth();
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    <div className={`p-1.5 rounded-lg ${user ? 'bg-red-100 text-red-700' : 'bg-slate-900 text-white'}`}>
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold truncate">
                        {user ? (user.email.split('@')[0]) : (isEn ? 'Sign In / Register' : 'Đăng Nhập / Đăng Ký')}
                      </div>
                      <div className="text-[10px] text-slate-400 font-normal truncate">
                        {user ? user.email : (isEn ? 'Sync progress across devices' : 'Đồng bộ tiến độ đa thiết bị')}
                      </div>
                    </div>
                  </button>

                  {/* Admin Dashboard (whitelisted admin only) */}
                  {isClientWhitelistedAdmin(user) && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => { onOpenAdmin(); setIsAccountMenuOpen(false); }}
                      className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/80 text-left text-xs font-bold text-indigo-800 transition-colors cursor-pointer border border-indigo-200/70"
                    >
                      <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                        <BarChart3 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Admin Analytics' : 'Quản Trị (Admin)'}</div>
                        <div className="text-[10px] text-indigo-600/80 font-normal">/admin</div>
                      </div>
                    </button>
                  )}

                  {/* Settings & API Key */}
                  <button
                    type="button"
                    onClick={() => { doOpenSettings(); setIsAccountMenuOpen(false); }}
                    className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`p-1.5 rounded-lg ${apiKey ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-700'}`}>
                        <Settings className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">{isEn ? 'Settings & API Key' : 'Cài Đặt & API Key'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Configure Gemini AI & system' : 'Cấu hình Gemini AI & hệ thống'}</div>
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black shrink-0 ${apiKey ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                      {apiKey ? 'OK' : (isEn ? 'Add' : 'Thiếu')}
                    </span>
                  </button>

                  {/* Theme Preference */}
                  <div className="py-1.5 border-y border-slate-100">
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-center space-x-1.5 py-2 px-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                      title={currentTheme === 'dark' ? (isEn ? 'Switch to Light Mode' : 'Chế độ Sáng') : (isEn ? 'Switch to Dark Mode' : 'Chế độ Tối')}
                    >
                      {currentTheme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
                      <span>{currentTheme === 'dark' ? (isEn ? 'Switch to Light Mode' : 'Chuyển sang Sáng') : (isEn ? 'Switch to Dark Mode' : 'Chuyển sang Tối')}</span>
                    </button>
                  </div>

                  {/* Support Links */}
                  <button
                    type="button"
                    onClick={() => { doOpenFeaturesGuide(); setIsAccountMenuOpen(false); }}
                    className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="p-1.5 rounded-lg bg-red-50 text-red-600">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <span className="font-bold">{isEn ? 'Help Center' : 'Trung Tâm Trợ Giúp'}</span>
                    </div>
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-mono text-[9px] font-bold">F1</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => { doOpenContact(); setIsAccountMenuOpen(false); }}
                    className="w-full flex items-center space-x-2.5 p-2 rounded-xl hover:bg-rose-50/70 text-left text-xs font-semibold text-slate-700 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <span className="font-bold">{isEn ? 'Send Feedback' : 'Gửi góp ý'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile & Tablet Hamburger Menu Button (Compact 38px on phone, 44px touch target on tablet, active up to 1280px) */}
            <button
              onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
              className="xl:hidden relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 min-w-[36px] sm:min-w-[44px] min-h-[36px] sm:min-h-[44px] rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 transition-all shadow-2xs shrink-0 cursor-pointer active:scale-95"
              aria-label={isEn ? "Open full menu" : "Mở menu đầy đủ"}
            >
              {isMobileDrawerOpen ? <X className="w-5 h-5 text-red-600" /> : <Menu className="w-4.5 h-4.5 text-slate-700" />}
              {!apiKey && (
                <span className="sm:hidden absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white animate-pulse" />
              )}
            </button>

          </div>

        </div>

      </div>
    </header>

    {/* MOBILE & TABLET DRAWER (Active for all screens < 1280px - Portaled to document.body to break out of containing blocks) */}
    {isMobileDrawerOpen && renderPortal(
      <div 
        className="xl:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 cursor-pointer"
          onClick={() => setIsMobileDrawerOpen(false)}
        >
          <div 
            className="w-4/5 max-w-sm bg-white h-full shadow-2xl p-5 overflow-y-auto overscroll-contain flex flex-col justify-between pb-[max(2rem,env(safe-area-inset-bottom))] animate-in slide-in-from-right duration-250 ease-out cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              
              {/* User Bar in Drawer */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <button 
                  onClick={() => {
                    if (user) {
                      doOpenProfile();
                    } else {
                      doOpenAuth();
                    }
                    setIsMobileDrawerOpen(false);
                  }}
                  className="flex items-center space-x-2.5 text-left truncate flex-1 mr-2 min-h-[44px]"
                >
                  <div className={`p-2 rounded-lg ${user ? 'bg-red-100 text-red-700' : 'bg-slate-800 text-white'}`}>
                    <User className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-800 truncate">
                      {user ? user.email : (isEn ? 'Sign in / Sign up' : 'Đăng nhập / Đăng ký tài khoản')}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {user ? (isEn ? '👤 View profile & stats' : '👤 Xem trang cá nhân & thống kê') : (isEn ? 'Sync essays & vocabulary across devices' : 'Lưu bài & từ vựng trên mọi thiết bị')}
                    </div>
                  </div>
                </button>
                <button 
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
                  aria-label={isEn ? "Close menu" : "Đóng menu"}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category Segmented Control Pills for Clean Mobile Organization */}
              <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1 border-b border-slate-100 shrink-0">
                {[
                  { id: 'all', label: isEn ? 'All' : 'Tất Cả', icon: Sparkles },
                  { id: 'practice', label: isEn ? 'Practice' : 'Luyện Thi', icon: GraduationCap },
                  { id: 'study', label: isEn ? 'Study' : 'Học Liệu', icon: BookOpen },
                  { id: 'progress', label: isEn ? 'Progress' : 'Tiến Độ', icon: TrendingUp },
                  { id: 'system', label: isEn ? 'Settings' : 'Cài Đặt', icon: Settings },
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isActive = mobileDrawerCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMobileDrawerCategory(cat.id)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 active:scale-95 ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 2. Skill Switcher in Mobile Drawer */}
              <div>
                <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                  {isEn ? 'Select Skill to Practice' : 'Chọn Kỹ Năng Luyện Thi'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {skills.map(s => {
                    const Icon = s.icon;
                    const isCurrent = activeSkill === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          if (s.active) {
                            onSelectSkill?.(s.id);
                            setIsMobileDrawerOpen(false);
                          } else {
                            alert(isEn ? `${s.label} module is coming soon in the next release!` : `Phân hệ ${s.label} đang được hoàn thiện và sẽ ra mắt trong bản cập nhật tới!`);
                          }
                        }}
                        className={`flex items-center space-x-2 p-2 rounded-xl border text-left text-xs font-bold transition-all min-h-[44px] cursor-pointer ${
                          isCurrent
                            ? s.id === 'speaking'
                              ? 'bg-purple-50 text-purple-700 border-purple-300 shadow-2xs'
                              : s.id === 'listening'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-2xs'
                              : s.id === 'reading'
                              ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-2xs'
                              : 'bg-red-50 text-red-700 border-red-300 shadow-2xs'
                            : s.active
                            ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            : 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          isCurrent
                            ? s.id === 'speaking'
                              ? 'bg-purple-100 text-purple-700'
                              : s.id === 'listening'
                              ? 'bg-emerald-100 text-emerald-700'
                              : s.id === 'reading'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          <Icon className="w-4 h-4 shrink-0" />
                        </div>
                        <span className="truncate">{s.label.replace('IELTS ', '')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CATEGORY 1: 🎯 LUYỆN TẬP & ĐỀ THI (PRACTICE) */}
              {(mobileDrawerCategory === 'all' || mobileDrawerCategory === 'practice') && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>{isEn ? 'Practice & Test Rooms' : 'Luyện Tập & Phòng Thi'}</span>
                    <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.2 rounded font-black">6 {isEn ? 'Rooms' : 'Phòng'}</span>
                  </div>
                  
                  {/* Mock Test Hero CTA */}
                  <button
                    onClick={() => { doOpenMockTest(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-black text-xs shadow-md active:scale-95 transition-all min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <ShieldAlert className="w-5 h-5 text-amber-300 animate-pulse" />
                      <div className="text-left">
                        <div className="text-sm font-black">{isEn ? 'IELTS Mock Test Room (60m)' : 'Phòng Thi Thử IELTS (60p)'}</div>
                        <div className="text-[10px] text-red-100 font-normal">{isEn ? 'Writing 60m, Reading 60m, Listening & Speaking' : 'Writing 60p, Reading 60p, Listening & Speaking'}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-wider">
                      {isEn ? 'Enter Test' : 'Vào Thi'}
                    </span>
                  </button>

                  {/* Atlas English Arena */}
                  <button
                    onClick={() => { openModal('atlasArena'); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-left text-xs font-bold text-purple-900 border border-purple-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Swords className="w-4 h-4 text-purple-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Atlas English Arena (180s)' : 'Đấu Trường Anh Ngữ Atlas (180s)'}</span>
                    </div>
                    <span className="text-[10px] text-purple-700 font-bold bg-purple-200 px-1.5 py-0.5 rounded shrink-0">{isEn ? 'eSPORTS' : 'ĐẤU TRƯỜNG'}</span>
                  </button>

                  {/* IELTS Dictation Studio (/dictation) */}
                  <button
                    onClick={() => { doOpenDictation(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-left text-xs font-bold text-indigo-900 border border-indigo-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <PenLine className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'IELTS Dictation Studio' : 'Phòng Chép Chính Tả (Dictation)'}</span>
                    </div>
                    <span className="text-[10px] text-indigo-700 font-extrabold bg-white border border-indigo-200 px-1.5 py-0.5 rounded-full shrink-0">/dictation</span>
                  </button>

                  {/* Micro-Drills */}
                  <button
                    onClick={() => { doOpenDrills(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Puzzle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Micro-Drills (Deliberate Practice)' : 'Micro-Drills (Luyện Kỹ Năng Vi Mô)'}</span>
                    </div>
                    <span className="text-[10px] text-amber-700 font-extrabold bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full shrink-0">/micro-drills</span>
                  </button>

                  {/* 30-Min Sprint Coach */}
                  <button
                    onClick={() => { openModal('adaptiveSprint'); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-left text-xs font-bold text-amber-900 border border-amber-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Zap className="w-4 h-4 text-amber-600 fill-current shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? '30-Min Coach (Adaptive Sprint)' : 'Huấn Luyện Viên 30P (Adaptive Sprint)'}</span>
                    </div>
                    <span className="text-[10px] text-amber-700 font-bold bg-amber-200 px-1.5 py-0.5 rounded shrink-0">{isEn ? 'NEW' : 'MỚI'}</span>
                  </button>

                  {/* IELTS Test Library */}
                  <button
                    onClick={() => { doOpenLibrary(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Standard Test Library' : 'Thư Viện Đề Thi Chuẩn'}</span>
                    </div>
                  </button>

                  {/* AI Prompt Generator (Tạm thời ẩn theo yêu cầu) */}
                  {SHOW_AI_GENERATOR_BUTTONS && (
                    <button
                      onClick={() => { doOpenGenerator(); setIsMobileDrawerOpen(false); }}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <Sparkles className="w-4 h-4 text-red-600 shrink-0" />
                        <span className="truncate whitespace-nowrap">{isEn ? 'Generate New Prompts with AI' : 'Sinh Đề Thi Mới Bằng AI'}</span>
                      </div>
                      <span className="text-[10px] text-red-600 font-bold bg-red-50 px-1.5 py-0.5 rounded shrink-0">AI</span>
                    </button>
                  )}
                </div>
              )}

              {/* CATEGORY 2: 📚 HỌC LIỆU & NỀN TẢNG (STUDY) */}
              {(mobileDrawerCategory === 'all' || mobileDrawerCategory === 'study') && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>{isEn ? 'Study Materials & Foundations' : 'Học Liệu & Nền Tảng'}</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded font-black">6 {isEn ? 'Tools' : 'Mục'}</span>
                  </div>

                  {/* Beginner Card in Mobile Drawer */}
                  <button
                    onClick={() => {
                      openModal('beginnerGuide');
                      setIsMobileDrawerOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-xs shadow-2xs active:scale-95 transition-all min-h-[44px] cursor-pointer text-left group"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <span className="text-base leading-none">🌱</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                          <span>{isEn ? 'New to IELTS? Start Here' : 'Chưa Có Nền Tảng? Bắt Đầu Từ Đây'}</span>
                          <span className="px-1.5 py-0.2 rounded-full bg-emerald-200 text-emerald-900 text-[9px] font-black">{isEn ? 'EASY' : 'DỄ'}</span>
                        </div>
                        <div className="text-[10px] text-emerald-800 font-normal truncate">
                          {isEn ? 'Zero-overwhelm 4-step roadmap & mini-games' : 'Lộ trình 4 bước không áp lực, vừa sức'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>

                  {/* Theory & Strategy Handbook */}
                  <button
                    onClick={() => { doOpenTheory(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-50/80 hover:bg-amber-100 text-left text-xs font-bold text-amber-900 border border-amber-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <BookMarked className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Theory & Strategy Handbook' : 'Cẩm Nang Lý Thuyết & Chiến Thuật'}</span>
                    </div>
                    <span className="text-[10px] text-sky-700 font-bold bg-sky-100 px-1.5 py-0.5 rounded shrink-0">{isEn ? 'Online Web' : 'Bản Web Online'}</span>
                  </button>

                  {/* Personal Vocabulary Notebook */}
                  <button
                    onClick={() => { doOpenNotebook(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Bookmark className="w-4 h-4 text-amber-600" />
                      <span>{isEn ? 'Personal Vocabulary Notebook' : 'Sổ Tay Từ Vựng Cá Nhân'}</span>
                    </div>
                  </button>

                  {/* Common Mistake Log */}
                  <button
                    onClick={() => { doOpenMistakeLog(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>{isEn ? 'Common Mistake Log' : 'Sổ Tay Lỗi Sai Thường Gặp'}</span>
                    </div>
                    {mistakesCount > 0 && (
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.5 rounded-full">
                        {mistakesCount}
                      </span>
                    )}
                  </button>

                  {/* Vocab & Spelling Studio (/vocab-studio) */}
                  <button
                    onClick={() => { doOpenVocabGrammar(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <SpellCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Vocab & Spelling Studio' : 'Phòng Từ Vựng & Chính Tả'}</span>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full shrink-0">/vocab-studio</span>
                  </button>

                  {/* Grammar Architecture Studio (/grammar) */}
                  <button
                    onClick={() => { doOpenGrammarStudio(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-teal-50/70 hover:bg-teal-100 text-left text-xs font-bold text-teal-900 border border-teal-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Landmark className="w-4 h-4 text-teal-700 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Grammar Studio' : 'Phòng Ngữ Pháp Chuyên Sâu'}</span>
                    </div>
                    <span className="text-[10px] text-teal-800 font-extrabold bg-white border border-teal-200 px-1.5 py-0.5 rounded-full shrink-0">/grammar</span>
                  </button>

                  {/* Pronunciation & Intonation Studio (/pronunciation) */}
                  <button
                    onClick={() => { doOpenPronunciation(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-left text-xs font-bold text-indigo-900 border border-indigo-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Mic className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Pronunciation Studio (+XP)' : 'Luyện Phát Âm & Ngữ Điệu (+XP)'}</span>
                    </div>
                    <span className="text-[10px] text-indigo-700 font-extrabold bg-white border border-indigo-200 px-1.5 py-0.5 rounded-full shrink-0">/pronunciation</span>
                  </button>

                  {/* Conversation Studio (/conversation) */}
                  <button
                    onClick={() => { doOpenConversation(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-cyan-50/70 hover:bg-cyan-100 text-left text-xs font-bold text-cyan-900 border border-cyan-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <MessageSquare className="w-4 h-4 text-cyan-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Conversation Studio (NEW)' : 'Luyện Hội Thoại Đối Đáp (MỚI)'}</span>
                    </div>
                    <span className="text-[10px] text-cyan-700 font-extrabold bg-white border border-cyan-200 px-1.5 py-0.5 rounded-full shrink-0">/conversation</span>
                  </button>

                  {/* Music & Lyrics Dictation Studio (/music-listening) */}
                  <button
                    onClick={() => { doOpenMusicListening(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-rose-50/70 hover:bg-rose-100 text-left text-xs font-bold text-rose-900 border border-rose-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Music className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Music & Lyrics Dictation' : 'Luyện Nghe Nhạc & Chép Lời'}</span>
                    </div>
                    <span className="text-[10px] text-rose-700 font-extrabold bg-white border border-rose-200 px-1.5 py-0.5 rounded-full shrink-0">/music-listening</span>
                  </button>

                  {/* Speech & Oratory Teleprompter Studio (/speech) */}
                  <button
                    onClick={() => { doOpenSpeechOratory(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100 text-left text-xs font-bold text-amber-900 border border-amber-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Mic className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Speech & Oratory Teleprompter' : 'Luyện Diễn Thuyết YouTube'}</span>
                    </div>
                    <span className="text-[10px] text-amber-700 font-extrabold bg-white border border-amber-200 px-1.5 py-0.5 rounded-full shrink-0">/speech</span>
                  </button>

                  {/* Book Review Studio (/book-review) */}
                  <button
                    onClick={() => { doOpenBookReview(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-violet-50/70 hover:bg-violet-100 text-left text-xs font-bold text-violet-900 border border-violet-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 text-violet-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Book Review Studio' : 'Tóm Tắt Sách & Giọng Đọc AI'}</span>
                    </div>
                    <span className="text-[10px] text-violet-700 font-extrabold bg-white border border-violet-200 px-1.5 py-0.5 rounded-full shrink-0">/book-review</span>
                  </button>

                  {/* Movie Review Studio (/movie-review) */}
                  <button
                    onClick={() => { doOpenMovieReview(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-rose-50/70 hover:bg-rose-100 text-left text-xs font-bold text-rose-900 border border-rose-200/70 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Film className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Movie Review Studio' : 'Review Phim Đạt Giải Quốc Tế'}</span>
                    </div>
                    <span className="text-[10px] text-rose-700 font-extrabold bg-white border border-rose-200 px-1.5 py-0.5 rounded-full shrink-0">/movie-review</span>
                  </button>

                  {/* Import Prompts & Samples */}
                  <button
                    onClick={() => { doOpenIngest(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <FileUp className="w-4 h-4 text-purple-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Import Prompts & Samples' : 'Nạp Đề & Bài Mẫu Thô'}</span>
                    </div>
                  </button>
                </div>
              )}

              {/* CATEGORY 3: 📊 TIẾN ĐỘ & CÁ NHÂN (PROGRESS) */}
              {(mobileDrawerCategory === 'all' || mobileDrawerCategory === 'progress') && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>{isEn ? 'Progress & Performance' : 'Tiến Độ & Kết Quả'}</span>
                    <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-black">5 {isEn ? 'Stats' : 'Mục'}</span>
                  </div>

                  {/* Target Band Goal Card */}
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-slate-50 via-red-50/30 to-amber-50/30 border border-slate-200 flex items-center justify-between min-h-[44px]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-red-600 text-white shadow-xs">
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">{isEn ? `Target: Band ${targetBand}` : `Mục Tiêu: Band ${targetBand}`}</div>
                        <div className="text-[10px] text-slate-500">{isEn ? 'Personalized difficulty & AI scoring' : 'Cá nhân hóa độ khó & chấm điểm AI'}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        doOpenOnboarding();
                        setIsMobileDrawerOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 shadow-2xs cursor-pointer"
                    >
                      {isEn ? 'Change' : 'Đổi'}
                    </button>
                  </div>

                  {/* Band Diagnostic & 30-Day Plan */}
                  <button
                    onClick={() => { doOpenDiagnostic(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-left text-xs font-bold text-indigo-900 border border-indigo-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="truncate whitespace-nowrap">{isEn ? 'Band Diagnostic & 30-Day Plan' : 'Định Vị Band & Lộ Trình 30 Ngày'}</span>
                    </div>
                    <span className="text-[10px] text-indigo-700 font-bold bg-indigo-100 px-1.5 py-0.5 rounded shrink-0">{isEn ? '15 Min' : '15 Phút'}</span>
                  </button>

                  {/* Submission History & Scores */}
                  <button
                    onClick={() => { doOpenHistory(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <History className="w-4 h-4 text-blue-600" />
                      <span>{isEn ? 'Submission History & Scores' : 'Lịch Sử Bài Viết & Điểm Chấm'}</span>
                    </div>
                  </button>

                  {/* Weekly Progress Report */}
                  <button
                    onClick={() => { doOpenWeeklyReport(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span>{isEn ? 'Weekly Progress Report' : 'Báo Cáo Tiến Độ Tuần'}</span>
                    </div>
                  </button>

                  {/* Growth Forecast (ETA) */}
                  <button
                    onClick={() => { openModal('growthAnalytics'); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-purple-50 text-left text-xs font-semibold text-purple-900 border border-purple-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Target className="w-4 h-4 text-purple-600" />
                      <span>{isEn ? 'Growth Forecast (ETA)' : 'Dự Báo Tăng Trưởng (ETA)'}</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-purple-100 text-purple-700">{isEn ? 'NEW' : 'MỚI'}</span>
                  </button>
                </div>
              )}

              {/* CATEGORY 4: ⚙️ HỆ THỐNG & CÀI ĐẶT (SETTINGS) */}
              {(mobileDrawerCategory === 'all' || mobileDrawerCategory === 'system') && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>{isEn ? 'Settings & Preferences' : 'Cài Đặt & Hệ Thống'}</span>
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded font-black">8 {isEn ? 'Items' : 'Mục'}</span>
                  </div>

                  {/* System & AI API Settings */}
                  <button
                    onClick={() => { doOpenSettings(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-100 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Settings className="w-4 h-4 text-slate-600" />
                      <span>{isEn ? 'System & AI API Settings' : 'Cài Đặt Hệ Thống & AI API Key'}</span>
                    </div>
                    <span className={`w-2 h-2 rounded-full ${apiKey ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  </button>

                  {/* CDI Accessibility Display */}
                  <button
                    onClick={() => { doOpenCDIDisplay(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 text-left text-xs font-bold text-blue-900 border border-blue-200/80 bg-blue-50/50 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                      <span>{isEn ? 'CDI Accessibility Display (Font & Colors)' : 'Trợ Năng Hiển Thị CDI (Cỡ Chữ & Màu)'}</span>
                    </div>
                    <span className="text-[10px] text-blue-600 font-bold bg-blue-100 px-1.5 py-0.5 rounded">IDP/BC</span>
                  </button>

                  {/* Language Toggle in Mobile Drawer */}
                  <button
                    onClick={() => {
                      toggleLanguage();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-bold text-slate-800 border border-slate-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                        <Globe className="w-4 h-4" />
                      </div>
                      <div>
                        <div>{isEn ? 'Language: English' : 'Ngôn Ngữ (Language): Tiếng Việt'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? 'Tap to switch to Tiếng Việt' : 'Chạm để đổi sang English'}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {isEn ? '🇬🇧 EN' : '🇻🇳 VI'}
                    </span>
                  </button>

                  {/* Dark Mode Toggle in Mobile Drawer */}
                  <button
                    onClick={() => {
                      toggleTheme();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-bold text-slate-800 border border-slate-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`p-1.5 rounded-lg ${currentTheme === 'dark' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'}`}>
                        {currentTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      </div>
                      <div>
                        <div>{currentTheme === 'dark' ? (isEn ? 'Dark Mode' : 'Giao Diện Ban Đêm (Dark Mode)') : (isEn ? 'Light Mode' : 'Giao Diện Ban Ngày (Light Mode)')}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{isEn ? `Tap to switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} mode` : `Chạm để đổi sang chế độ ${currentTheme === 'dark' ? 'Sáng' : 'Tối'}`}</div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      currentTheme === 'dark' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {currentTheme === 'dark' ? (isEn ? 'ON' : 'ĐANG BẬT') : (isEn ? 'OFF' : 'ĐANG TẮT')}
                    </span>
                  </button>

                  {/* About Platform (/about) */}
                  <button
                    onClick={() => { doOpenAbout(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 text-left text-xs font-bold text-indigo-700 border border-indigo-200 min-h-[44px] cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Home className="w-4 h-4 text-indigo-600" />
                      <span>{isEn ? 'About Platform (/about)' : 'Giới Thiệu Website (/about)'}</span>
                    </div>
                    <span className="text-[10px] text-indigo-700 font-extrabold bg-white border border-indigo-200 px-1.5 py-0.5 rounded-full">/about</span>
                  </button>

                  {/* Help Center & Guides */}
                  <button
                    onClick={() => { doOpenFeaturesGuide(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-red-50 to-rose-50 text-left text-xs font-bold text-red-700 border border-red-200 min-h-[44px] cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <HelpCircle className="w-4 h-4 text-red-600" />
                      <span>{isEn ? 'Help Center & Guides' : 'Trung Tâm Trợ Giúp & Hướng Dẫn'}</span>
                    </div>
                    <span className="text-[10px] text-red-600 font-extrabold bg-white border border-red-200 px-1.5 py-0.5 rounded-full">{isEn ? 'Public' : 'Công Khai'}</span>
                  </button>

                  {/* Website QR Code */}
                  <button
                    onClick={() => { setIsQrModalOpen(true); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-bold text-slate-800 border border-slate-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <QrCode className="w-4 h-4 text-red-600" />
                      <span>{isEn ? 'Website QR Code' : 'Mã QR Website (Quét Mở Nhanh)'}</span>
                    </div>
                    <span className="text-[10px] text-red-600 font-bold bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">Scan QR</span>
                  </button>

                  {/* Send Feedback */}
                  <button
                    onClick={() => { doOpenContact(); setIsMobileDrawerOpen(false); }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left text-xs font-semibold text-slate-700 border border-slate-200 min-h-[44px] cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Mail className="w-4 h-4 text-rose-600" />
                      <span>{isEn ? 'Send Feedback' : 'Gửi góp ý'}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">{isEn ? '24/7 Support' : 'Hỗ trợ 24/7'}</span>
                  </button>

                  {/* Buy Me a Coffee (Ko-fi) */}
                  <a
                    href="https://ko-fi.com/N0X82CP8UB"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-xl bg-[#FF5E5B] hover:bg-[#f04f4c] text-white text-xs font-extrabold min-h-[44px] shadow-xs transition-all"
                  >
                    <Coffee className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Buy Me a Coffee' : 'Mời tôi cà phê'}</span>
                  </a>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Website QR Code Modal */}
      {renderPortal(
        <WebsiteQRCodeModal 
          isOpen={isQrModalOpen} 
          onClose={() => setIsQrModalOpen(false)} 
        />
      )}

    </>
  );
}

export default React.memo(Navbar);
