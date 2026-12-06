import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  PenTool, 
  BookOpen, 
  Headphones, 
  Mic, 
  ShieldCheck, 
  Swords, 
  Award, 
  Zap, 
  Lock, 
  HelpCircle, 
  ChevronDown, 
  ExternalLink, 
  Sun, 
  Moon, 
  Globe, 
  Flame, 
  Layers, 
  Check, 
  Compass,
  ArrowUpRight,
  TrendingUp,
  GraduationCap,
  ShoppingBag,
  Sprout
} from 'lucide-react';
import { useTranslation } from '../i18n/index.js';
import { getTheme, toggleTheme, subscribeTheme } from '../utils/themeService';
import { GITBOOK_FEATURES_BASE_URL } from '../core/gitbookConfig';
import { getWhitepaperData } from '../core/projectWhitepaperData';

export default function AboutPage({
  onStartPractice,
  onSelectSkill,
  onOpenArena,
  onOpenGitBook,
  onOpenModal,
  onOpenFounder
}) {
  const { t, language, setLanguage } = useTranslation();
  const [currentTheme, setCurrentTheme] = useState(() => getTheme());
  const [activeSkillTab, setActiveSkillTab] = useState('writing');
  const [activeJourneyStepId, setActiveJourneyStepId] = useState('step-onboarding');
  const [showUpgradedSentence, setShowUpgradedSentence] = useState(true);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState(0);

  useEffect(() => {
    const unsub = subscribeTheme((theme) => {
      setCurrentTheme(theme);
    });
    return unsub;
  }, []);

  const handleToggleLang = () => {
    const nextLang = language === 'vi' ? 'en' : 'vi';
    setLanguage(nextLang);
  };

  const handleToggleTheme = () => {
    toggleTheme();
    setCurrentTheme(getTheme());
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const skillsData = [
    {
      id: 'writing',
      name: t('about.writingTitle', 'Writing Workspace'),
      subtitle: t('about.writingSubtitle', 'Task 1 & Task 2 với AI chấm 4 tiêu chí giám khảo'),
      icon: PenTool,
      accent: 'emerald',
      features: [
        t('about.writingFeat1', 'Chấm điểm Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy'),
        t('about.writingFeat2', 'Bộ kiểm tra lập luận PEEL & Phát hiện luận điểm thiếu logic'),
        t('about.writingFeat3', 'Bộ nâng cấp từ vựng tại chỗ (Lexical Upgrader) từ Band 5.5 lên 7.5+')
      ],
      previewBadge: 'Task 2 • Discussion Essay',
      previewQuestion: 'Some people believe that unpaid community service should be a compulsory part of high school programmes. To what extent do you agree or disagree?',
      previewMetrics: [
        { label: 'TR', score: '7.5' },
        { label: 'CC', score: '7.0' },
        { label: 'LR', score: '8.0' },
        { label: 'GRA', score: '7.5' }
      ]
    },
    {
      id: 'reading',
      name: t('about.readingTitle', 'Reading Workspace'),
      subtitle: t('about.readingSubtitle', 'Mô phỏng thi máy chia đôi màn hình & Giải mã bẫy câu hỏi'),
      icon: BookOpen,
      accent: 'indigo',
      features: [
        t('about.readingFeat1', 'Chia đôi màn hình linh hoạt: Bài đọc bên trái, câu hỏi bên phải kèm highlight màu'),
        t('about.readingFeat2', 'Giải mã bẫy câu hỏi Distractor Trap Decoder (Paraphrase lừa, Half-Truth, Not Given)'),
        t('about.readingFeat3', 'Bộ tra từ điển nổi tức thì & lưu vào Sổ tay từ vựng 1-click')
      ],
      previewBadge: 'Passage 3 • Authentic Academic',
      previewQuestion: 'Do the following statements agree with the claims of the writer in Reading Passage 3? (True / False / Not Given)',
      previewMetrics: [
        { label: 'Score', score: '38/40' },
        { label: 'Band', score: '8.5' },
        { label: 'Trap', score: '100% Solved' }
      ]
    },
    {
      id: 'listening',
      name: t('about.listeningTitle', 'Listening Workspace'),
      subtitle: t('about.listeningSubtitle', 'Trình phát audio thông minh & Phân tích bẫy âm học'),
      icon: Headphones,
      accent: 'amber',
      features: [
        t('about.listeningFeat1', 'Phần thi chia đôi màn hình gọn gàng, khu vực câu hỏi rộng rãi không che lấp'),
        t('about.listeningFeat2', 'Bộ lọc bẫy âm học: Nối âm, bẫy tự sửa (Self-correction), đồng âm dị nghĩa'),
        t('about.listeningFeat3', 'Tra cứu audioscript đồng bộ với mốc thời gian bài nghe')
      ],
      previewBadge: 'Section 4 • Lecture Monologue',
      previewQuestion: 'Complete the notes below. Write NO MORE THAN TWO WORDS for each answer.',
      previewMetrics: [
        { label: 'Score', score: '37/40' },
        { label: 'Band', score: '8.5' },
        { label: 'Pacing', score: 'Standard' }
      ]
    },
    {
      id: 'speaking',
      name: t('about.speakingTitle', 'Speaking Workspace'),
      subtitle: t('about.speakingSubtitle', 'Phòng thi ảo với AI Examiner & Thanh căn nhịp độ Part 2'),
      icon: Mic,
      accent: 'rose',
      features: [
        t('about.speakingFeat1', 'Mô phỏng phòng thi thật Part 1, 2, 3 với giọng đọc giám khảo bản xứ'),
        t('about.speakingFeat2', 'Thanh căn nhịp độ 2 phút (Part 2 Pacing Bar) giúp phân bổ ý hoàn hảo'),
        t('about.speakingFeat3', 'Báo cáo chi tiết phát âm, độ trôi chảy (Fluency) và đề xuất từ vựng Collocations')
      ],
      previewBadge: 'Part 2 Cue Card • Examiner AI',
      previewQuestion: 'Describe a memorable journey you made by public transport. You should say: where you went, what happened, and why it was memorable.',
      previewMetrics: [
        { label: 'Fluency', score: '7.5' },
        { label: 'Lexical', score: '8.0' },
        { label: 'Pronun', score: '7.5' }
      ]
    }
  ];

  const currentSkill = skillsData.find(s => s.id === activeSkillTab) || skillsData[0];

  const faqs = [
    {
      q: t('about.faq1Q', 'Trang web có hoàn toàn miễn phí không?'),
      a: t('about.faq1A', 'Có, toàn bộ bài tập, đề thi Cambridge, ngân hàng câu hỏi và công cụ chấm điểm bằng thuật toán chuyên sâu đều miễn phí trọn đời.')
    },
    {
      q: t('about.faq2Q', 'Dữ liệu bài làm của tôi được lưu trữ như thế nào?'),
      a: t('about.faq2A', 'Hệ thống áp dụng kiến trúc Local-First: dữ liệu lưu trực tiếp trong IndexedDB trên máy tính/điện thoại của bạn. Bạn cũng có thể đăng nhập để sao lưu đồng bộ đám mây qua Supabase.')
    },
    {
      q: t('about.faq3Q', 'Tôi có cần API Key của Gemini không?'),
      a: t('about.faq3A', 'Không bắt buộc. Website có sẵn công cụ chấm điểm thuật toán offline chuyên sâu. Nếu bạn muốn nhận phản hồi AI phân tích sâu hơn, bạn có thể nhập Gemini API Key miễn phí của mình vào mục Cài đặt.')
    },
    {
      q: t('about.faq4Q', 'Người mất gốc tiếng Anh có học được trên trang không?'),
      a: t('about.faq4A', 'Hoàn toàn phù hợp. Trang web có chế độ Luyện tập (Practice Mode) không giới hạn thời gian, có gợi ý dàn ý, thẻ lộ trình 30 ngày cho người mới và bài kiểm tra chẩn đoán trình độ.')
    }
  ];

  const handleQuizAnswer = (optionKey) => {
    if (quizAnswered) return;
    setQuizSelectedOption(optionKey);
    setQuizAnswered(true);
  };

  const isEn = language === 'en';
  const wpData = getWhitepaperData(isEn);
  const currentJourneyStep =
    wpData.closedLoopSteps.find(s => s.id === activeJourneyStepId) || wpData.closedLoopSteps[0];

  const handleLaunchJourneyAction = (step) => {
    if (!step) return;
    if (step.actionType === 'modal' && onOpenModal) {
      onOpenModal(step.actionTarget);
    } else if (step.actionType === 'skill' && onSelectSkill) {
      onSelectSkill(step.actionTarget);
    } else if (onStartPractice) {
      onStartPractice();
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      
      {/* 1. STICKY TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 transition-colors shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          
          {/* Logo & Platform Name */}
          <div 
            onClick={() => onStartPractice && onStartPractice()}
            className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group min-w-0 shrink"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-md p-0.5 group-hover:scale-105 transition-transform shrink-0">
              <img
                src="/logo.png"
                alt="vneconomics logo"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 truncate">
                <span className="font-extrabold text-sm sm:text-base md:text-lg tracking-tight bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-white dark:to-indigo-200 bg-clip-text text-transparent truncate">
                  IELTS Studio
                </span>
                <span className="hidden sm:inline-block text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60 uppercase shrink-0">
                  Local-First
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-none truncate mt-0.5">
                {isEn ? 'Cambridge AI Assessment Engine' : 'Hệ thống luyện thi chuẩn Cambridge'}
              </p>
            </div>
          </div>

          {/* Quick Nav Anchor Links (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button 
              onClick={() => scrollToSection('whitepaper')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center space-x-1 font-bold text-indigo-600 dark:text-indigo-400"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isEn ? 'How It Works & Whitepaper' : 'Cách vận hành & Hồ sơ'}</span>
            </button>
            <button 
              onClick={() => scrollToSection('workspaces')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {t('about.navWorkspaces', '4 Kỹ năng')}
            </button>
            <button 
              onClick={() => scrollToSection('academic')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {t('about.navAcademic', 'Chuẩn Cambridge')}
            </button>
            <button 
              onClick={() => scrollToSection('arena')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center space-x-1"
            >
              <Swords className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('about.navArena', 'Đấu trường Titans')}</span>
            </button>
            <button 
              onClick={() => scrollToSection('philosophy')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {t('about.navPhilosophy', 'Triết lý 3 KHÔNG')}
            </button>
            <button 
              onClick={() => scrollToSection('ecosystem')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-semibold text-blue-600 dark:text-blue-400"
            >
              {isEn ? 'Ecosystem' : 'Hệ sinh thái'}
            </button>
            <button 
              onClick={() => scrollToSection('faq')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {t('about.navFaq', 'FAQ')}
            </button>
          </nav>

          {/* Utility Actions (Lang, Theme, CTA) */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            {/* Language Switcher */}
            <button
              onClick={handleToggleLang}
              className="flex items-center space-x-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              title={isEn ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'}
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="font-bold text-[11px] sm:text-xs">{language === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={handleToggleTheme}
              className="p-1.5 sm:p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              title={currentTheme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
              aria-label="Toggle dark mode"
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />
              )}
            </button>

            {/* Direct Atlas Arena Entry */}
            <button
              type="button"
              onClick={() => onOpenArena && onOpenArena()}
              className="inline-flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              title={isEn ? "Open Atlas English Arena" : "Mở Đấu Trường Atlas Arena"}
            >
              <Swords className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 fill-current shrink-0" />
              <span className="font-extrabold text-[11px] sm:text-xs">Arena</span>
            </button>

            {/* Return to Practice Button - Clean, Non-wrapping, Space-saving */}
            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="inline-flex items-center space-x-1 sm:space-x-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">{t('about.ctaStart', 'Vào Phòng Luyện Thi')}</span>
              <span className="sm:hidden">{isEn ? 'Practice' : 'Luyện thi'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section id="overview" className="relative overflow-hidden pt-8 pb-12 sm:pt-16 sm:pb-20 md:pt-20 md:pb-24 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(0,0,0,0))] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          {/* Badge */}
          <div className="inline-flex items-center space-x-1.5 sm:space-x-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-[11px] sm:text-xs md:text-sm font-semibold mb-4 sm:mb-6 shadow-sm max-w-[95vw]">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-500 animate-pulse shrink-0" />
            <span className="truncate">{t('about.badge', 'NỀN TẢNG LUYỆN THI IELTS 4 KỸ NĂNG • 100% LOCAL-FIRST & MIỄN PHÍ')}</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.2] mb-4 sm:mb-6">
            {isEn ? (
              <>
                Master IELTS with <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 bg-clip-text text-transparent">Precision AI</span> & Authentic Cambridge Standards
              </>
            ) : (
              <>
                Luyện Thi IELTS Chuẩn <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 bg-clip-text text-transparent">Khảo Thí Cambridge</span> Với AI & Local-First
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed mb-6 sm:mb-10 px-1">
            {t('about.heroSubtitle', 'Hệ thống tự học toàn diện 4 kỹ năng Writing, Reading, Listening, Speaking. Tích hợp AI chấm thi chuyên sâu, giải mã bẫy đề thi, đấu trường tương tác 100 cấp độ và bảo mật dữ liệu tuyệt đối trên thiết bị của bạn.')}
          </p>

          {/* Dual Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 mb-10 sm:mb-16">
            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center space-x-2 text-sm sm:text-base"
            >
              <span>{t('about.ctaStart', 'Vào Phòng Luyện Thi Ngay')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (onOpenArena) onOpenArena();
                else scrollToSection('arena');
              }}
              className="w-full sm:w-auto px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center space-x-2 text-sm sm:text-base"
            >
              <Swords className="w-4 h-4 text-amber-500" />
              <span>{t('about.ctaArena', 'Khám Phá Đấu Trường Arena')}</span>
            </button>
          </div>

          {/* 4 Proof Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-left">
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Layers className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricSkills', '4 Kỹ Năng')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('about.metricSkillsSub', 'Writing, Reading, Listening, Speaking chuẩn CDI')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 shadow-sm hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricTests', '100+ Đề Cambridge')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('about.metricTestsSub', 'Ngân hàng đề thi thật cập nhật liên tục')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 shadow-sm hover:border-amber-400 dark:hover:border-amber-600 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Swords className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricLevels', '100 Cấp Độ Titans')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('about.metricLevelsSub', 'Đấu trường phản xạ, đua rank người dùng thật')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 shadow-sm hover:border-cyan-400 dark:hover:border-cyan-600 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-cyan-100 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricLocalFirst', '100% Local-First')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('about.metricLocalFirstSub', 'Dữ liệu lưu an toàn trên máy, không quảng cáo')}
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 2.5. LIVING PROJECT WHITEPAPER: HOW IT WORKS (5-STEP CLOSED LOOP, HYBRID ARCHITECTURE & ROADMAP) */}
      <section id="whitepaper" className="py-16 md:py-24 bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-4xl mx-auto mb-12">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{wpData.meta.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {wpData.meta.title}
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {wpData.meta.subtitle}
            </p>
          </div>

          {/* Elevator Pitch Banner */}
          <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white border border-indigo-500/30 shadow-xl mb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2 max-w-4xl">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>{wpData.elevatorPitch.title}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
                  {wpData.elevatorPitch.content}
                </p>
              </div>
              <a
                href={GITBOOK_FEATURES_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-bold text-white shrink-0 transition-all"
              >
                <span>{isEn ? 'Read Full Whitepaper on GitBook' : 'Đọc Hồ Sơ Đầy Đủ Trên GitBook'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive 5-Step Closed-Loop User Journey */}
          <div className="mb-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {isEn ? 'Closed-Loop Pedagogical Engine' : 'Vòng Lặp Sư Phạm Khép Kín'}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {isEn
                    ? '5-Step End-to-End User Journey (From Day 1 to Official Exam)'
                    : 'Hành Trình Người Dùng 5 Bước Khép Kín (Từ Ngày Đầu Đến Phòng Thi Thật)'}
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isEn ? 'Click any step below to inspect & launch:' : 'Bấm vào từng bước để xem cơ chế vận hành & trải nghiệm:'}
              </span>
            </div>

            {/* 5 Step Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
              {wpData.closedLoopSteps.map((st) => {
                const isSelected = currentJourneyStep.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveJourneyStepId(st.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/25 scale-[1.01]'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      }`}>
                        {isEn ? `STEP ${st.stepNumber}` : `BƯỚC ${st.stepNumber}`}
                      </span>
                      <span className={`text-[10px] font-semibold ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                        {st.badge}
                      </span>
                    </div>
                    <div className="font-extrabold text-xs sm:text-sm leading-snug">
                      {st.shortTitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Detail Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <div className="inline-flex items-center space-x-2 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <span>{isEn ? `Step ${currentJourneyStep.stepNumber}` : `Bước ${currentJourneyStep.stepNumber}`}</span>
                    <span>•</span>
                    <span>{currentJourneyStep.badge}</span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {currentJourneyStep.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleLaunchJourneyAction(currentJourneyStep)}
                  className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer shrink-0"
                >
                  <span>{currentJourneyStep.actionLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                    {isEn ? '1. What the User Does' : '1. Thao Tác Của Người Dùng'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentJourneyStep.userAction}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                    {isEn ? '2. Under-the-Hood System Engine' : '2. Hệ Thống Tự Động Xử Lý Gì?'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentJourneyStep.systemEngine}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
                    {isEn ? '3. Real Value Delivered' : '3. Giá Trị Thực Tế Nhận Được'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentJourneyStep.learnerValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hybrid Technical Architecture: Local-First 90% vs Cloud 10% */}
          <div className="mb-14">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {isEn ? 'Under-the-Hood Engineering Moat' : 'Kiến Trúc Kỹ Thuật & Lợi Thế Vận Hành'}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {isEn
                  ? 'Hybrid Local-First (90%) + Cloud & AI Examiner (10%) Architecture'
                  : 'Kiến Trúc Lai: Xử Lý Cục Bộ Local-First (90%) + Đám Mây & AI (10%)'}
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {wpData.architectureLayers.map((layer, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className={`inline-block text-[11px] font-black px-2.5 py-1 rounded-lg mb-3 ${
                      idx === 0
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                    }`}>
                      {layer.layerBadge}
                    </span>
                    <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                      {layer.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4 font-medium">
                      {layer.subtitle}
                    </p>
                    <ul className="space-y-3">
                      {layer.highlights.map((item, i) => (
                        <li key={i} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex items-start space-x-2.5">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${idx === 0 ? 'text-emerald-500' : 'text-indigo-500'}`} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Market Comparison Matrix */}
          <div className="mb-14">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
              {wpData.comparisonTable.caption}
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white font-bold border-b border-slate-200 dark:border-slate-700">
                    {wpData.comparisonTable.headers.map((h, i) => (
                      <th key={i} className={`p-3.5 sm:p-4 ${i === 3 ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40' : ''}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {wpData.comparisonTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 sm:p-4 font-bold text-slate-900 dark:text-white">{row[0]}</td>
                      <td className="p-3.5 sm:p-4 text-slate-600 dark:text-slate-400">{row[1]}</td>
                      <td className="p-3.5 sm:p-4 text-slate-600 dark:text-slate-400">{row[2]}</td>
                      <td className="p-3.5 sm:p-4 font-semibold text-indigo-950 dark:text-indigo-200 bg-indigo-50/30 dark:bg-indigo-950/20">
                        {row[3]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Living Development Roadmap (Updated Over Time) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {isEn ? 'Continuous Evolution' : 'Cập Nhật Liên Tục Theo Thời Gian'}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {isEn
                    ? 'Living Product & Development Roadmap'
                    : 'Lộ Trình Phát Triển Dự Án (Cập Nhật Theo Từng Giai Đoạn)'}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {wpData.meta.version} • {wpData.meta.lastUpdated}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {wpData.roadmapPhases.map((rp, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border flex flex-col justify-between ${
                    rp.status === 'live'
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/70'
                      : rp.status === 'active'
                      ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-800/70'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {rp.period}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rp.status === 'live'
                          ? 'bg-emerald-600 text-white'
                          : rp.status === 'active'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {rp.statusLabel}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {rp.phase}
                    </div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base mt-1 mb-3 leading-snug">
                      {rp.title}
                    </h4>
                    <ul className="space-y-2">
                      {rp.items.map((it, i) => (
                        <li key={i} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start space-x-1.5">
                          <span className="text-indigo-500 font-bold">•</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 3. INTERACTIVE 4-SKILL WORKSPACE SHOWCASE */}
      <section id="workspaces" className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('about.workspacesTitle', 'Bộ Tứ Không Gian Luyện Thi Chuyên Sâu')}
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
            {t('about.workspacesDesc', 'Được thiết kế dựa trên giao diện thi máy tính chính thức (Computer-delivered IELTS), tối ưu không gian làm bài và loại bỏ tối đa xao nhãng.')}
          </p>

          {/* Skill Selector Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-800 max-w-md mx-auto">
            {skillsData.map((skill) => {
              const Icon = skill.icon;
              const isActive = activeSkillTab === skill.id;
              return (
                <button
                  key={skill.id}
                  onClick={() => setActiveSkillTab(skill.id)}
                  className={`flex-1 min-w-[90px] py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="capitalize">{skill.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Skill Content Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-xl">
          
          {/* Left Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Workspace Experience
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {currentSkill.name}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {currentSkill.subtitle}
              </p>
            </div>

            <ul className="space-y-3.5">
              {currentSkill.features.map((feat, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-sm text-slate-700 dark:text-slate-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <button
                onClick={() => onSelectSkill && onSelectSkill(currentSkill.id)}
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
              >
                <span>{isEn ? `Practice ${currentSkill.id.toUpperCase()} Now` : `Luyện Ngay ${currentSkill.id.toUpperCase()}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Interactive Mockup Simulation */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-100 dark:bg-slate-950 p-5 sm:p-6 border border-slate-200 dark:border-slate-800/80 shadow-inner">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono text-slate-400 ml-2">cdi-workspace-preview.app</span>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                {currentSkill.previewBadge}
              </span>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Authentic Task Prompt
              </span>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed italic">
                "{currentSkill.previewQuestion}"
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {currentSkill.previewMetrics.map((met, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                  <div className="text-[10px] uppercase font-bold text-slate-400">{met.label}</div>
                  <div className="text-base sm:text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {met.score}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Cambridge Assessment Rubric Calibrated</span>
              </span>
              <span className="font-mono">Lat: 0ms • Offline Ready</span>
            </div>
          </div>

        </div>
      </section>

      {/* 4. ACADEMIC RIGOR & CAMBRIDGE ALIGNMENT (BEFORE & AFTER) */}
      <section id="academic" className="py-16 md:py-24 bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Rigorous Evaluation Standard
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {t('about.academicTitle', 'Tính Chuẩn Xác Học Thuật & Khung Chấm Điểm Cambridge')}
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              {t('about.academicSubtitle', 'Không chấm điểm ảo, không nhận xét chung chung. Mọi phản hồi đều đối chiếu với rubric khảo thí quốc tế.')}
            </p>
          </div>

          {/* Interactive Before & After Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <h4 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                  {isEn ? 'In-situ Lexical Upgrader Case Study' : 'Minh Họa Nâng Cấp Từ Vựng Tại Chỗ'}
                </h4>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowUpgradedSentence(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    !showUpgradedSentence
                      ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('about.beforeLabel', 'Trước Khi Nâng Cấp (5.5)')}
                </button>
                <button
                  onClick={() => setShowUpgradedSentence(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    showUpgradedSentence
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('about.afterLabel', 'Sau Khi AI Nâng Cấp (7.5+)')}
                </button>
              </div>
            </div>

            {/* Display Sentence */}
            <div className="py-8">
              {!showUpgradedSentence ? (
                <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block mb-2">
                    {t('about.beforeLabel', 'Band 5.5 - Nguyên bản người học')}
                  </span>
                  <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 italic font-serif leading-relaxed">
                    "{t('about.beforeSample', 'Many people think that traffic jam is a very big problem in big cities because there are too many cars on the road.')}"
                  </p>
                  <p className="text-xs text-rose-600 dark:text-rose-400 mt-3 font-medium">
                    ⚠️ {t('about.beforeIssue', 'Lỗi lặp từ (big, big), cấu trúc câu đơn điệu, từ vựng thông tục thiếu tính học thuật.')}
                  </p>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-2">
                    {t('about.afterLabel', 'Band 7.5+ - AI Lexical Upgrade')}
                  </span>
                  <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 italic font-serif leading-relaxed font-medium">
                    "{t('about.afterSample', 'It is widely contended that severe traffic congestion poses a formidable challenge to modern metropolises, primarily exacerbated by the escalating volume of private vehicular transport.')}"
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-3 font-medium">
                    ✨ {t('about.afterHighlight', 'Sử dụng cấu trúc bị động khách quan, cụm collocations học thuật (severe traffic congestion, formidable challenge, metropolises).')}
                  </p>
                </div>
              )}
            </div>

            {/* 4 Cambridge Criteria Badges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
                <div className="font-bold text-xs text-indigo-600 dark:text-indigo-400">1. Task Response</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'Direct thesis & complete PEEL argumentation' : 'Trả lời trực diện, lập luận PEEL trọn vẹn'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
                <div className="font-bold text-xs text-emerald-600 dark:text-emerald-400">2. Coherence & Cohesion</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'Natural flow & organic sentence progression' : 'Mạch lạc tự nhiên, liên kết câu chặt chẽ'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
                <div className="font-bold text-xs text-amber-600 dark:text-amber-400">3. Lexical Resource</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'C1/C2 vocabulary & precise collocations' : 'Từ vựng C1/C2, collocations chính xác'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
                <div className="font-bold text-xs text-rose-600 dark:text-rose-400">4. Grammatical Range</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'Diverse complex clauses & error-free syntax' : 'Đa dạng mệnh đề phụ, chính xác cấu trúc'}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 5. GAMIFICATION HIGHLIGHT: ATLAS ENGLISH ARENA */}
      <section id="arena" className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white p-8 sm:p-12 border border-indigo-700/50 shadow-2xl relative overflow-hidden">
          
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold mb-4">
              <Swords className="w-3.5 h-3.5 text-amber-400" />
              <span>LEVEL 100 ATLAS TITANS ARENA</span>
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {t('about.arenaTitle', 'Đấu Trường Tri Thức: Atlas English Arena')}
            </h2>
            
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              {t('about.arenaSubtitle', 'Học tập gây nghiện thông qua cơ chế Gamification đỉnh cao: 100 Cấp độ Titans, chuỗi Combo và Đua Top BXH người dùng thật.')}
            </p>
          </div>

          {/* Mini Interactive 10-Second Reflex Quiz */}
          <div className="relative z-10 mt-8 max-w-2xl bg-white/10 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-white/15">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                <Zap className="w-4 h-4" />
                <span>{t('about.miniQuizTitle', 'Thử Thách Phản Xạ 10 Giây Ngay Tại Đây')}</span>
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/20 text-white">
                +50 XP
              </span>
            </div>

            <p className="text-sm sm:text-base font-semibold text-white mb-4">
              {t('about.miniQuizQuestion', 'Chọn từ đồng nghĩa chuẩn học thuật (C1/C2) cho cụm từ "A big difference":')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { key: 'A', text: t('about.miniQuizOptA', 'A massive gap'), isCorrect: false },
                { key: 'B', text: t('about.miniQuizOptB', 'A stark disparity'), isCorrect: true },
                { key: 'C', text: t('about.miniQuizOptC', 'A lot of unlike'), isCorrect: false },
                { key: 'D', text: t('about.miniQuizOptD', 'A great contrast'), isCorrect: false }
              ].map((opt) => {
                const isSelected = quizSelectedOption === opt.key;
                let btnStyle = 'bg-white/10 hover:bg-white/20 border-white/15 text-white';
                if (quizAnswered) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-emerald-600 border-emerald-400 text-white font-bold ring-2 ring-emerald-300';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'bg-rose-600/80 border-rose-400 text-white';
                  } else {
                    btnStyle = 'bg-white/5 opacity-50 border-white/5 text-slate-300';
                  }
                }

                return (
                  <button
                    key={opt.key}
                    onClick={() => handleQuizAnswer(opt.key)}
                    disabled={quizAnswered}
                    className={`p-3 rounded-xl border text-xs sm:text-sm text-left flex items-center space-x-2.5 transition-all ${btnStyle}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-black/30 flex items-center justify-center font-bold text-xs shrink-0">
                      {opt.key}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Answer Result Banner */}
            {quizAnswered && (
              <div className="mt-4 p-3.5 rounded-xl bg-white/15 border border-white/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn">
                <div className="flex items-center space-x-2 text-xs sm:text-sm font-medium">
                  {quizSelectedOption === 'B' ? (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span className="text-emerald-300">{t('about.miniQuizCorrect', 'Chính xác! "A stark disparity" là collocation C2 xuất sắc.')}</span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-4 h-4 text-rose-300" />
                      <span className="text-rose-200">{t('about.miniQuizWrong', 'Chưa chính xác. Đáp án chuẩn C2 là "A stark disparity"!')}</span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => onOpenArena && onOpenArena()}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-1 shrink-0 shadow-md"
                >
                  <span>{isEn ? 'Enter Full Arena' : 'Vào Đấu Trường Ngay'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <button
              onClick={() => onOpenArena && onOpenArena()}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center space-x-2 shadow-lg hover:scale-105 transition-all"
            >
              <Swords className="w-4 h-4" />
              <span>{t('about.ctaArena', 'Khám Phá Đấu Trường Arena')}</span>
            </button>
          </div>

        </div>
      </section>

      {/* 6. OUR PHILOSOPHY: 3 PILLARS OF COMMITMENT */}
      <section id="philosophy" className="py-16 md:py-24 bg-slate-100/70 dark:bg-slate-900/40 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Core Philosophy
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {t('about.philoTitle', 'Triết Lý 3 KHÔNG Của Chúng Tôi')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1 */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {t('about.philo1Title', '1. KHÔNG Thu Phí Ẩn')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('about.philo1Desc', 'Nền tảng được xây dựng phi lợi nhuận vì cộng đồng học sinh, sinh viên Việt Nam. Không khóa tính năng, không đòi gói Premium.')}
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {t('about.philo2Title', '2. KHÔNG Xâm Phạm Dữ Liệu (Local-First)')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('about.philo2Desc', 'Bài viết, đoạn ghi âm và ghi chú được lưu an toàn trong IndexedDB của trình duyệt. Không ai xem được bài của bạn nếu bạn không chia sẻ.')}
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {t('about.philo3Title', '3. KHÔNG Quảng Cáo & Không Rối Mắt')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('about.philo3Desc', 'Không gian tinh gọn tuyệt đối, tái hiện áp lực phòng thi thật để bạn hoàn toàn tập trung vào việc nâng cao band điểm.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5 VNECONOMICS ECOSYSTEM SHOWCASE */}
      <section id="ecosystem" className="py-16 md:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-3">
              <img src="/logo.png" alt="VNEconomics" className="w-4 h-4 object-contain rounded-sm" />
              <span>{isEn ? 'VNEconomics Ecosystem' : 'Hệ Sinh Thái VNEconomics'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isEn ? 'Explore Our Connected Platforms' : 'Khám Phá Các Nền Tảng Trong Hệ Sinh Thái'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'Beyond IELTS preparation, VNEconomics builds specialized knowledge portals, academic dictionaries, digital toolkits, and community spaces.'
                : 'Bên cạnh luyện thi IELTS, VNEconomics phát triển hệ sinh thái cổng tri thức kinh tế, từ điển nghiên cứu, kho tài nguyên số và cộng đồng chia sẻ thực tiễn.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                name: 'VNEconomics',
                url: 'https://vneconomics.com/',
                domain: 'vneconomics.com',
                tag: isEn ? 'Core Portal' : 'Cổng Thông Tin Chính',
                desc: isEn
                  ? 'Economics, finance, data analysis, and academic research knowledge hub.'
                  : 'Cổng tri thức kinh tế học, tài chính, phân tích dữ liệu và nghiên cứu khoa học.',
                icon: TrendingUp,
                iconBg: 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border-blue-200/80 dark:border-blue-800/60',
                tagColor: 'bg-blue-100/80 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
              },
              {
                name: 'Marketing2Student',
                url: 'https://marketing2student.com/',
                domain: 'marketing2student.com',
                tag: isEn ? 'Marketing & Business' : 'Marketing & Kinh Doanh',
                desc: isEn
                  ? 'Practical marketing frameworks, case studies, and academic guides for students.'
                  : 'Kiến thức marketing thực chiến, case study và tài liệu học thuật dành cho sinh viên.',
                icon: GraduationCap,
                iconBg: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border-indigo-200/80 dark:border-indigo-800/60',
                tagColor: 'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
              },
              {
                name: 'VNResearch Dictionary',
                url: 'https://vnresearch-dictionary.vercel.app/',
                domain: 'vnresearch-dictionary.vercel.app',
                tag: isEn ? 'Research Lexicon' : 'Từ Điển Nghiên Cứu',
                desc: isEn
                  ? 'Bilingual dictionary of scientific research terminology and methodology.'
                  : 'Từ điển song ngữ chuyên ngành thuật ngữ nghiên cứu khoa học và phương pháp luận.',
                icon: BookOpen,
                iconBg: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60',
                tagColor: 'bg-emerald-100/80 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              },
              {
                name: 'VNEconomics Store',
                url: 'https://store.vneconomics.com/',
                domain: 'store.vneconomics.com',
                tag: isEn ? 'Digital Resources' : 'Kho Tài Nguyên Số',
                desc: isEn
                  ? 'Curated digital toolkits, templates, ebooks, and productivity resources.'
                  : 'Kho tài nguyên số, template, ebook và công cụ hỗ trợ học tập, nghiên cứu.',
                icon: ShoppingBag,
                iconBg: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/60',
                tagColor: 'bg-amber-100/80 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
              },
              {
                name: 'Staging Store',
                url: 'https://staging-store.vneconomics.com/',
                domain: 'staging-store.vneconomics.com',
                tag: isEn ? 'Preview & Beta' : 'Thử Nghiệm & Beta',
                desc: isEn
                  ? 'Early-access storefront for previewing upcoming digital products and releases.'
                  : 'Không gian thử nghiệm và trải nghiệm sớm các sản phẩm số, tính năng sắp ra mắt.',
                icon: Layers,
                iconBg: 'bg-cyan-50 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400 border-cyan-200/80 dark:border-cyan-800/60',
                tagColor: 'bg-cyan-100/80 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300'
              },
              {
                name: 'Yêu Trồng Cây',
                url: 'https://yeutrongcay.com/',
                domain: 'yeutrongcay.com',
                tag: isEn ? 'Green Living' : 'Cộng Đồng Cây Xanh',
                desc: isEn
                  ? 'Practical guides on urban gardening, plant care, and sustainable green living.'
                  : 'Chia sẻ kinh nghiệm trồng trọt, chăm sóc cây xanh và lối sống xanh bền vững.',
                icon: Sprout,
                iconBg: 'bg-teal-50 dark:bg-teal-950/70 text-teal-600 dark:text-teal-400 border-teal-200/80 dark:border-teal-800/60',
                tagColor: 'bg-teal-100/80 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
              }
            ].map((site) => {
              const SiteIcon = site.icon;
              return (
                <a
                  key={site.url}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${site.iconBg}`}>
                        <SiteIcon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${site.tagColor}`}>
                          {site.tag}
                        </span>
                        <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:border-blue-200 dark:group-hover:border-blue-700 transition-colors">
                          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {site.name}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {site.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="truncate font-mono text-[11px]">{site.domain}</span>
                    <span className="text-blue-600 dark:text-blue-400 opacity-80 group-hover:opacity-100 shrink-0 ml-2">
                      {isEn ? 'Visit site' : 'Truy cập'}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section id="faq" className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Got Questions?
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
            {t('about.faqTitle', 'Câu Hỏi Thường Gặp (FAQ)')}
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setExpandedFaqIndex(isExpanded ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                {isExpanded && (
                  <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. FINAL CALL TO ACTION BANNER */}
      <section className="py-16 md:py-20 bg-gradient-to-tr from-indigo-700 via-indigo-600 to-emerald-600 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            {t('about.finalTitle', 'Sẵn Sàng Chinh Phục Mục Tiêu IELTS Của Bạn?')}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            {t('about.finalSubtitle', 'Bắt đầu ngay hôm nay mà không tốn một đồng chi phí.')}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-indigo-900 bg-white hover:bg-slate-100 shadow-xl hover:scale-105 active:scale-95 transition-all text-base flex items-center justify-center space-x-2"
            >
              <span>{t('about.finalCta', 'Bắt Đầu Làm Bài Ngay')}</span>
              <ArrowRight className="w-4 h-4 text-indigo-900" />
            </button>
            <a
              href={GITBOOK_FEATURES_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-800/60 hover:bg-indigo-800 border border-white/20 transition-all flex items-center justify-center space-x-2 text-sm"
            >
              <span>{t('about.docsLink', 'Xem Cẩm Nang GitBook')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start space-y-1.5">
            <div className="flex items-center space-x-2 font-semibold text-slate-700 dark:text-slate-300">
              <img src="/logo.png" alt="VNEconomics" className="w-5 h-5 object-contain rounded" />
              <span>IELTS Studio Master • Local-First Learning</span>
            </div>
            <a
              href="/founder"
              onClick={(e) => {
                if (onOpenFounder) {
                  e.preventDefault();
                  onOpenFounder();
                }
              }}
              className="inline-flex items-center space-x-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>{isEn ? 'Admin & Founder: Tran Thanh Tung, MBA' : 'Admin & Nhà sáng lập: ThS. Trần Thanh Tùng'}</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
          <div>
            {t('about.authorCredit', 'Được phát triển với tâm huyết vì cộng đồng IELTS Việt Nam')}
          </div>
          <button
            onClick={() => onStartPractice && onStartPractice()}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
          >
            {t('about.backToPractice', 'Quay lại phòng luyện')}
          </button>
        </div>
      </footer>

    </div>
  );
}
