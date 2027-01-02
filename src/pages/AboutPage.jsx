import React, { useState, useEffect, useMemo } from 'react';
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
  Layers,
  Check,
  Compass,
  ArrowUpRight,
  TrendingUp,
  GraduationCap,
  ShoppingBag,
  Sprout,
  Cpu,
  Clock,
  Target,
  Flame,
  Trophy,
  SlidersHorizontal,
  UserCheck,
  Radio,
  FileCheck2,
  Keyboard,
  BarChart3,
  BookMarked,
  Coffee
} from 'lucide-react';
import { useTranslation } from '../i18n/index.js';
import { getTheme, toggleTheme, subscribeTheme } from '../utils/themeService';
import { GITBOOK_FEATURES_BASE_URL } from '../core/gitbookConfig';
import { getWhitepaperData } from '../core/projectWhitepaperData';
import { FEATURE_REGISTRY, getLocalizedFeatures } from '../core/featureRegistry';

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
  const [activeFeatureCat, setActiveFeatureCat] = useState('all');
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const [showUpgradedSentence, setShowUpgradedSentence] = useState(true);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState(0);
  const [showFeatureCatalog, setShowFeatureCatalog] = useState(false);
  const [showWhitepaperDeepDive, setShowWhitepaperDeepDive] = useState(false);

  useEffect(() => {
    const unsub = subscribeTheme((theme) => {
      setCurrentTheme(theme);
    });
    return unsub;
  }, []);

  const isEn = language === 'en';
  const localizedFeatures = useMemo(
    () => getLocalizedFeatures(FEATURE_REGISTRY, language),
    [language]
  );
  const totalFeatures = localizedFeatures.length;
  const wpData = useMemo(() => getWhitepaperData(isEn), [isEn]);

  const handleToggleLang = () => {
    const nextLang = language === 'vi' ? 'en' : 'vi';
    setLanguage(nextLang);
  };

  const handleToggleTheme = () => {
    toggleTheme();
    setCurrentTheme(getTheme());
  };

  const scrollToSection = (id) => {
    if (id === 'features-explorer') setShowFeatureCatalog(true);
    if (id === 'whitepaper') setShowWhitepaperDeepDive(true);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const handleQuizAnswer = (optionKey) => {
    if (quizAnswered) return;
    setQuizSelectedOption(optionKey);
    setQuizAnswered(true);
  };

  const handleResetQuiz = () => {
    setQuizSelectedOption(null);
    setQuizAnswered(false);
  };

  const currentJourneyStep =
    wpData.closedLoopSteps.find((s) => s.id === activeJourneyStepId) || wpData.closedLoopSteps[0];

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

  // 4-Skill Workspace Data
  const skillsData = [
    {
      id: 'writing',
      name: t('about.writingTitle', 'Writing Workspace'),
      subtitle: t('about.writingSubtitle', 'Task 1 & Task 2 với AI chấm 4 tiêu chí giám khảo'),
      icon: PenTool,
      accentBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      features: [
        t('about.writingFeat1', 'Chấm điểm Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy'),
        t('about.writingFeat2', 'Bộ kiểm tra lập luận PEEL & Phát hiện luận điểm thiếu logic'),
        t('about.writingFeat3', 'Bộ nâng cấp từ vựng tại chỗ (Lexical Upgrader) từ Band 5.5 lên 7.5+')
      ],
      previewBadge: 'Task 2 • Discussion Essay',
      previewQuestion:
        'Some people believe that unpaid community service should be a compulsory part of high school programmes. To what extent do you agree or disagree?',
      previewMetrics: [
        { label: 'TR', score: '7.5' },
        { label: 'CC', score: '7.0' },
        { label: 'LR', score: '8.0' },
        { label: 'GRA', score: '7.5' }
      ],
      previewFootnote: isEn
        ? 'GRA Sentence Heatmap + PEEL Coherence Check Active'
        : 'Bản đồ nhiệt câu GRA + Kiểm định lập luận PEEL đang bật'
    },
    {
      id: 'reading',
      name: t('about.readingTitle', 'Reading Workspace'),
      subtitle: t('about.readingSubtitle', 'Mô phỏng thi máy chia đôi màn hình & Giải mã bẫy câu hỏi'),
      icon: BookOpen,
      accentBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      features: [
        t('about.readingFeat1', 'Chia đôi màn hình linh hoạt: Bài đọc bên trái, câu hỏi bên phải kèm highlight màu'),
        t('about.readingFeat2', 'Giải mã bẫy câu hỏi Distractor Trap Decoder (Paraphrase lừa, Half-Truth, Not Given)'),
        t('about.readingFeat3', 'Bộ tra từ điển nổi tức thì & lưu vào Sổ tay từ vựng 1-click')
      ],
      previewBadge: 'Passage 3 • Authentic Academic',
      previewQuestion:
        'Do the following statements agree with the claims of the writer in Reading Passage 3? (YES / NO / NOT GIVEN)',
      previewMetrics: [
        { label: isEn ? 'Score' : 'Điểm', score: '38/40' },
        { label: 'Band', score: '8.5' },
        { label: isEn ? 'Traps' : 'Bẫy', score: '6/6' },
        { label: 'Mode', score: 'CDI 1:1' }
      ],
      previewFootnote: isEn
        ? 'Split-Pane Highlighting + Evidence Locator Enabled'
        : 'Tô sáng chia đôi màn hình + Định vị dẫn chứng bài đọc'
    },
    {
      id: 'listening',
      name: t('about.listeningTitle', 'Listening Workspace'),
      subtitle: t('about.listeningSubtitle', 'Trình phát audio thông minh & Phân tích bẫy âm học'),
      icon: Headphones,
      accentBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      features: [
        t('about.listeningFeat1', 'Phần thi chia đôi màn hình gọn gàng, khu vực câu hỏi rộng rãi không che lấp'),
        t('about.listeningFeat2', 'Bộ lọc bẫy âm học: Nối âm, bẫy tự sửa (Self-correction), đồng âm dị nghĩa'),
        t('about.listeningFeat3', 'Tra cứu audioscript đồng bộ với mốc thời gian bài nghe')
      ],
      previewBadge: 'Section 4 • Academic Lecture',
      previewQuestion:
        'Complete the notes below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
      previewMetrics: [
        { label: isEn ? 'Score' : 'Điểm', score: '37/40' },
        { label: 'Band', score: '8.5' },
        { label: isEn ? 'Speed' : 'Tốc độ', score: '1.0x' },
        { label: 'Script', score: isEn ? 'Synced' : 'Đồng bộ' }
      ],
      previewFootnote: isEn
        ? 'Self-Correction Trap Alerts + Timestamped Transcript'
        : 'Cảnh báo bẫy tự sửa + Transcript đồng bộ từng mốc giây'
    },
    {
      id: 'speaking',
      name: t('about.speakingTitle', 'Speaking Workspace'),
      subtitle: t('about.speakingSubtitle', 'Phòng thi ảo với AI Examiner & Thanh căn nhịp độ Part 2'),
      icon: Mic,
      accentBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      features: [
        t('about.speakingFeat1', 'Mô phỏng phòng thi thật Part 1, 2, 3 với giọng đọc giám khảo bản xứ'),
        t('about.speakingFeat2', 'Thanh căn nhịp độ 2 phút (Part 2 Pacing Bar) giúp phân bổ ý hoàn hảo'),
        t('about.speakingFeat3', 'Báo cáo chi tiết phát âm, độ trôi chảy (Fluency) và đề xuất từ vựng Collocations')
      ],
      previewBadge: 'Part 2 Cue Card • Examiner AI',
      previewQuestion:
        'Describe a memorable journey you made by public transport. You should say: where you went, what happened, and why it was memorable.',
      previewMetrics: [
        { label: 'Fluency', score: '7.5' },
        { label: 'Lexical', score: '8.0' },
        { label: 'Pronun', score: '7.5' },
        { label: 'WPM', score: '142' }
      ],
      previewFootnote: isEn
        ? '60 FPS Audio Waveform + Filler-Word Tracker Active'
        : 'Sóng âm 60 FPS + Tự động bắt từ đệm (uh, um, like)'
    }
  ];

  const currentSkill = skillsData.find((s) => s.id === activeSkillTab) || skillsData[0];

  // Learner Personas
  const personas = [
    {
      id: 'beginner',
      badge: isEn ? 'Band 3.5 – 4.5' : 'Mất gốc • Band 3.5 – 4.5',
      title: isEn ? 'Complete Beginners' : 'Người Mới Bắt Đầu',
      desc: isEn
        ? 'Gentle 4-step onboarding with 90s vocabulary warm-ups, plain-language IELTS jargon decoder, and stress-free sentence building.'
        : 'Lộ trình 4 bước nhẹ nhàng: nạp từ qua game 90 giây, giải mã thuật ngữ IELTS dễ hiểu và tập viết câu đơn không áp lực.',
      cta: isEn ? 'Open Beginner Hub' : 'Mở Trung Tâm Người Mới',
      icon: Sprout,
      color: 'emerald',
      action: () => (onOpenModal ? onOpenModal('beginnerGuide') : onStartPractice && onStartPractice())
    },
    {
      id: 'student',
      badge: isEn ? 'Band 5.5 – 6.5' : 'Sinh viên • Band 5.5 – 6.5',
      title: isEn ? 'University & Graduation Target' : 'Sinh Viên Cần Bằng Gấp',
      desc: isEn
        ? 'Take a 10-minute Diagnostic Placement Test to unlock a 30-Day Personalized Roadmap targeting your exact score bottlenecks.'
        : 'Làm bài chẩn đoán 10 phút để nhận ngay Lộ trình 30 ngày cá nhân hóa, đánh thẳng vào đúng kỹ năng còn hổng.',
      cta: isEn ? 'Take Diagnostic Test' : 'Kiểm Tra Trình Độ Ngay',
      icon: GraduationCap,
      color: 'indigo',
      action: () => (onOpenModal ? onOpenModal('diagnostic') : onStartPractice && onStartPractice())
    },
    {
      id: 'professional',
      badge: isEn ? '30 Mins / Day' : 'Bận rộn • 30 Phút / Ngày',
      title: isEn ? 'Busy Professionals' : 'Người Đi Làm Bận Rộn',
      desc: isEn
        ? 'Let the Adaptive 30-Min Sprint Coach structure your daily study into 3 focused micro-stages with automatic SRS error prescriptions.'
        : 'Huấn luyện viên nước rút 30 phút chia sẵn 3 chặng tối ưu não bộ kèm Đơn thuốc sửa lỗi SRS 3 phút mỗi ngày.',
      cta: isEn ? 'Launch 30-Min Coach' : 'Mở HLV Nước Rút 30P',
      icon: Clock,
      color: 'amber',
      action: () => (onOpenModal ? onOpenModal('adaptiveSprint') : onStartPractice && onStartPractice())
    },
    {
      id: 'highband',
      badge: isEn ? 'Band 7.5 – 8.5+' : 'Chuyên sâu • Band 7.5 – 8.5+',
      title: isEn ? 'High-Band Achievers' : 'Sĩ Tử Săn Band Cao',
      desc: isEn
        ? 'Stress-test under full 3-Skill Marathon CDI conditions, decode C2 distractor traps, and export official-style PDF Test Report Forms.'
        : 'Thử lửa phòng thi liên hoàn Marathon 3 kỹ năng chuẩn CDI, giải mã bẫy C2 và xuất Phiếu điểm TRF PDF có mã QR.',
      cta: isEn ? 'Enter Marathon Mock' : 'Vào Phòng Thi Marathon',
      icon: Trophy,
      color: 'rose',
      action: () => (onOpenModal ? onOpenModal('mockTest') : onStartPractice && onStartPractice())
    }
  ];

  // Feature Ecosystem Explorer (SSOT from FEATURE_REGISTRY)
  const featureCategoryMeta = [
    { key: 'all', label: isEn ? `All (${totalFeatures})` : `Tất cả (${totalFeatures})`, icon: Layers },
    {
      key: 'practice_tools',
      label: isEn ? 'Practice Tools' : 'Công cụ luyện tập',
      icon: SlidersHorizontal
    },
    {
      key: 'exam_simulation',
      label: isEn ? 'CDI Exam Sim' : 'Mô phỏng thi CDI',
      icon: FileCheck2
    },
    {
      key: 'ai_evaluation',
      label: isEn ? 'AI & Scoring' : 'Chấm điểm & AI',
      icon: Cpu
    },
    {
      key: 'analytics_profile',
      label: isEn ? 'Analytics & Roadmap' : 'Phân tích & Lộ trình',
      icon: BarChart3
    },
    {
      key: 'theory_vocab',
      label: isEn ? 'Theory & Vocab' : 'Lý thuyết & Từ vựng',
      icon: BookMarked
    },
    {
      key: 'shortcuts_ux',
      label: isEn ? 'UX & Shortcuts' : 'UX & Phím tắt',
      icon: Keyboard
    }
  ];

  const filteredFeatures = useMemo(() => {
    if (activeFeatureCat === 'all') return localizedFeatures;
    return localizedFeatures.filter((f) => f.category === activeFeatureCat);
  }, [activeFeatureCat, localizedFeatures]);

  const displayedFeatures = showAllFeatures ? filteredFeatures : filteredFeatures.slice(0, 9);

  // Expanded 6 FAQs (keeping first 4 i18n keys intact for test compatibility)
  const faqs = [
    {
      q: t('about.faq1Q', 'Trang web có hoàn toàn miễn phí không?'),
      a: t(
        'about.faq1A',
        'Có, toàn bộ bài tập, đề thi Cambridge, ngân hàng câu hỏi và công cụ chấm điểm bằng thuật toán chuyên sâu đều miễn phí trọn đời.'
      )
    },
    {
      q: t('about.faq2Q', 'Dữ liệu bài làm của tôi được lưu trữ như thế nào?'),
      a: t(
        'about.faq2A',
        'Hệ thống áp dụng kiến trúc Local-First: dữ liệu lưu trực tiếp trong IndexedDB trên máy tính/điện thoại của bạn. Bạn cũng có thể đăng nhập để sao lưu đồng bộ đám mây qua Supabase.'
      )
    },
    {
      q: t('about.faq3Q', 'Tôi có cần API Key của Gemini không?'),
      a: t(
        'about.faq3A',
        'Không bắt buộc. Website có sẵn công cụ chấm điểm thuật toán offline chuyên sâu (0.02ms). Nếu bạn muốn nhận phản hồi AI phân tích ngữ nghĩa sâu hơn, bạn có thể nhập Gemini API Key miễn phí của mình vào mục Cài đặt.'
      )
    },
    {
      q: t('about.faq4Q', 'Người mất gốc tiếng Anh có học được trên trang không?'),
      a: t(
        'about.faq4A',
        'Hoàn toàn phù hợp. Trang web có chế độ Luyện tập (Practice Mode) không giới hạn thời gian, Trung tâm Người mới 4 bước, thẻ lộ trình 30 ngày và bài kiểm tra chẩn đoán trình độ.'
      )
    },
    {
      q: isEn
        ? 'How closely does the scoring align with official IDP / British Council rubrics?'
        : 'Độ chuẩn xác của hệ thống chấm điểm so với kỳ thi thật IDP / British Council như thế nào?',
      a: isEn
        ? 'Reading and Listening use exact official Cambridge 40-question conversion tables (Academic & General Training). Writing and Speaking strictly enforce all 4 official band descriptors (TR/TA, CC, LR, GRA / FC, LR, GRA, P) including hard band caps for under-length essays or off-topic responses.'
        : 'Reading và Listening sử dụng chính xác bảng quy đổi 40 câu chuẩn Cambridge (Academic & General Training). Writing và Speaking áp dụng nghiêm ngặt 4 tiêu chí khảo thí quốc tế kèm quy tắc chặn trần Band (Hard Band Caps) nếu bài thiếu số từ hoặc lạc đề.'
    },
    {
      q: isEn
        ? 'Can I practice on my phone, tablet, or when my internet drops?'
        : 'Tôi có thể luyện thi trên điện thoại, máy tính bảng hoặc khi mạng chập chờn không?',
      a: isEn
        ? 'Yes. All 4 skill workspaces, Atlas English Arena, and Micro-Drills are responsive across desktop, tablet, and mobile. Thanks to our Local-First IndexedDB engine, drafts and voice recordings are auto-saved locally so an unstable connection never wipes your exam progress.'
        : 'Có. Cả 4 phòng luyện kỹ năng, Atlas Arena và Micro-Drills đều được tối ưu hóa cho máy tính, máy tính bảng và điện thoại. Nhờ kiến trúc Local-First lưu vào IndexedDB, bài viết và bản ghi âm được lưu tức thì ngay trên máy nên rớt mạng cũng không làm mất bài.'
    }
  ];

  // VNEconomics Ecosystem
  const ecosystemSites = [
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
      name: isEn ? 'Yeu Trong Cay' : 'Yêu Trồng Cây',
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
  ];

  const arenaModes = [
    {
      title: isEn ? '100 Titan Levels & Leagues' : '100 Cấp Độ Titans & Giải Đấu',
      desc: isEn
        ? 'Climb competitive divisions with real-user leaderboards and combo XP multipliers.'
        : 'Leo hạng cùng cộng đồng người học thật với chuỗi Combo nhân điểm XP.',
      icon: Trophy
    },
    {
      title: isEn ? 'Tower of Babel & Boss Raids' : 'Tháp Babel & Đấu Boss',
      desc: isEn
        ? 'High-pressure vocabulary survival climbs and timed academic boss encounters.'
        : 'Thử thách sinh tồn leo tháp từ vựng C1/C2 và săn Boss học thuật tính giờ.',
      icon: Flame
    },
    {
      title: isEn ? 'Ghost Duels & Streak Shields' : 'Đấu Ma & Khiên Chuỗi Ngày',
      desc: isEn
        ? 'Race against past top-performer ghosts and protect streaks with Atlas Treasury shields.'
        : 'Đua tốc độ với bản ghi cao thủ (Ghost Duel) và bảo vệ Streak bằng Ví Atlas.',
      icon: Swords
    },
    {
      title: isEn ? 'Music & Speech Dictation' : 'Chép Chính Tả Nhạc & Diễn Thuyết',
      desc: isEn
        ? 'Sharpen real-world listening reflex with curated iconic speeches and song lyrics.'
        : 'Rèn phản xạ nghe thực chiến qua các bài diễn thuyết kinh điển và giai điệu.',
      icon: Radio
    }
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* 1. STICKY GLASS NAVIGATION BAR */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/85 dark:bg-slate-950/85 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Logo & Platform Name */}
          <div
            onClick={() => onStartPractice && onStartPractice()}
            className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer group min-w-0 shrink"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm p-0.5 group-hover:scale-105 transition-transform shrink-0">
              <img
                src="/logo.png"
                alt="IELTS Studio Logo"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 truncate">
                <span className="font-extrabold text-sm sm:text-base md:text-lg tracking-tight text-slate-900 dark:text-white truncate">
                  IELTS Studio
                </span>
                <span className="hidden sm:inline-block text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700/60 uppercase shrink-0">
                  Local-First
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-none truncate mt-0.5">
                {isEn ? 'Cambridge AI Assessment Engine' : 'Hệ thống luyện thi chuẩn Cambridge'}
              </p>
            </div>
          </div>

          {/* Anchor Navigation (Desktop) */}
          <nav className="hidden xl:flex items-center space-x-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button
              onClick={() => scrollToSection('workspaces')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {t('about.navWorkspaces', '4 Kỹ năng')}
            </button>
            <button
              onClick={() => scrollToSection('features-explorer')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {isEn ? `${totalFeatures}+ Features` : `${totalFeatures}+ Tính năng`}
            </button>
            <button
              onClick={() => scrollToSection('academic')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {t('about.navAcademic', 'Chuẩn Cambridge')}
            </button>
            <button
              onClick={() => scrollToSection('whitepaper')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center space-x-1 text-indigo-600 dark:text-indigo-400 font-bold cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isEn ? 'Whitepaper' : 'Hồ sơ & Vận hành'}</span>
            </button>
            <button
              onClick={() => scrollToSection('arena')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center space-x-1 cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('about.navArena', 'Đấu trường')}</span>
            </button>
            <button
              onClick={() => scrollToSection('founder')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {isEn ? 'Founder' : 'Nhà sáng lập'}
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {t('about.navFaq', 'FAQ')}
            </button>
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            <button
              onClick={handleToggleLang}
              className="flex items-center space-x-1 px-2 py-1.5 sm:px-2.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
              title={isEn ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'}
              aria-label={isEn ? 'Switch language' : 'Đổi ngôn ngữ'}
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>{language === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            <button
              onClick={handleToggleTheme}
              className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
              title={
                currentTheme === 'dark'
                  ? isEn
                    ? 'Switch to Light Mode'
                    : 'Chuyển sang giao diện sáng'
                  : isEn
                  ? 'Switch to Dark Mode'
                  : 'Chuyển sang giao diện tối'
              }
              aria-label={isEn ? 'Toggle theme' : 'Chuyển chế độ sáng tối'}
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenArena && onOpenArena()}
              className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold rounded-xl border border-purple-200 dark:border-purple-800/80 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              title={isEn ? 'Open Atlas English Arena' : 'Mở Đấu Trường Atlas Arena'}
            >
              <Swords className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Arena</span>
            </button>

            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="inline-flex items-center space-x-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/25 hover:shadow-indigo-600/40 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">{t('about.ctaStart', 'Vào Phòng Luyện Thi')}</span>
              <span className="sm:hidden">{isEn ? 'Practice' : 'Luyện thi'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. EXECUTIVE HERO SECTION (2-COLUMN EDITORIAL + INTERACTIVE SNAPSHOT) */}
      <section
        id="overview"
        className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        {/* Subtle Architectural Grid & Radial Glow */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.35) 1px, transparent 0)',
            backgroundSize: '28px 28px'
          }}
        />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-r from-indigo-500/15 via-emerald-400/10 to-sky-500/15 blur-3xl rounded-full pointer-events-none" />

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7 text-left space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 border border-indigo-200/90 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-[11px] sm:text-xs font-bold shadow-xs max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">
                  {t('about.badge', 'NỀN TẢNG LUYỆN THI IELTS 4 KỸ NĂNG • 100% LOCAL-FIRST & MIỄN PHÍ')}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                {isEn ? (
                  <>
                    Master IELTS with{' '}
                    <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 bg-clip-text text-transparent">
                      Cambridge Precision
                    </span>{' '}
                    &amp; Local-First AI
                  </>
                ) : (
                  <>
                    Luyện Thi IELTS Chuẩn{' '}
                    <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 bg-clip-text text-transparent">
                      Khảo Thí Cambridge
                    </span>{' '}
                    Với AI &amp; Local-First
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t(
                  'about.heroSubtitle',
                  'Hệ thống tự học toàn diện 4 kỹ năng Writing, Reading, Listening, Speaking. Tích hợp AI chấm thi chuyên sâu, giải mã bẫy đề thi, đấu trường tương tác 100 cấp độ và bảo mật dữ liệu tuyệt đối trên thiết bị của bạn.'
                )}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  onClick={() => onStartPractice && onStartPractice()}
                  className="px-6 sm:px-7 py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 text-sm sm:text-base cursor-pointer"
                >
                  <span>{t('about.ctaStart', 'Vào Phòng Luyện Thi Ngay')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    onOpenModal ? onOpenModal('diagnostic') : scrollToSection('personas')
                  }
                  className="px-5 sm:px-6 py-3.5 rounded-xl font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-all flex items-center justify-center space-x-2 text-sm sm:text-base cursor-pointer"
                >
                  <Target className="w-4 h-4 text-emerald-500" />
                  <span>{isEn ? '10-Min Diagnostic Test' : 'Kiểm Tra Trình Độ 10P'}</span>
                </button>
              </div>

              {/* Inline Trust Signals */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{isEn ? '100% Free Forever' : 'Miễn phí trọn đời'}</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{isEn ? 'Zero Ads & Paywalls' : 'Không quảng cáo & khóa tính năng'}</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{isEn ? 'No Sign-Up Required to Start' : 'Học ngay không cần đăng ký'}</span>
                </span>
              </div>
            </div>

            {/* Hero Right: Live Platform Command Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-indigo-950/5 dark:shadow-black/40 p-5 sm:p-6 space-y-5">
                {/* Card Header with Mascot */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-3">
                    <img
                      src="/mascot/atli_hero.webp"
                      alt="Atli Mascot"
                      className="w-12 h-12 rounded-2xl object-cover border-2 border-indigo-200 dark:border-indigo-800 shadow-sm"
                    />
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {isEn ? 'Dual-Engine Platform' : 'Động Cơ Chấm Điểm Kép'}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                        {wpData.meta.version}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{isEn ? 'Live' : 'Đang hoạt động'}</span>
                  </span>
                </div>

                {/* 4 Skill Quick Launch Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'writing',
                      label: 'Writing',
                      sub: isEn ? 'PEEL + GRA Map' : 'PEEL + Bản đồ GRA',
                      icon: PenTool,
                      cls: 'hover:border-emerald-400 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30'
                    },
                    {
                      id: 'reading',
                      label: 'Reading',
                      sub: isEn ? 'CDI + Trap Decoder' : 'CDI + Giải mã bẫy',
                      icon: BookOpen,
                      cls: 'hover:border-indigo-400 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30'
                    },
                    {
                      id: 'listening',
                      label: 'Listening',
                      sub: isEn ? 'Synced Script' : 'Audio + Transcript',
                      icon: Headphones,
                      cls: 'hover:border-amber-400 text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/30'
                    },
                    {
                      id: 'speaking',
                      label: 'Speaking',
                      sub: isEn ? 'AI Examiner + WPM' : 'AI Giám khảo + WPM',
                      icon: Mic,
                      cls: 'hover:border-rose-400 text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/30'
                    }
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectSkill && onSelectSkill(item.id)}
                        className={`p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-left transition-all hover:shadow-md cursor-pointer group ${item.cls}`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <Icon className="w-4 h-4" />
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                          {item.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Engine Telemetry Footer */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-sm sm:text-base font-black text-indigo-600 dark:text-indigo-400">
                      0.02ms
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Local Scorer' : 'Chấm thuật toán'}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
                      {totalFeatures}+
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Pro Features' : 'Tính năng'}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-400">
                      100 Lv
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      Atlas Arena
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Proof Metric Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-12 sm:mt-16">
            <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Layers className="w-4 h-4" />
              </div>
              <div className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricSkills', '4 Kỹ Năng Chuẩn CDI')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t('about.metricSkillsSub', 'Writing, Reading, Listening, Speaking mô phỏng thi máy 1:1')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricTests', '100+ Đề Cambridge')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t('about.metricTestsSub', 'Ngân hàng đề thi thật cập nhật liên tục kèm giải mã bẫy')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-amber-400 dark:hover:border-amber-600 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Swords className="w-4 h-4" />
              </div>
              <div className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricLevels', '100 Cấp Độ Titans')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t('about.metricLevelsSub', 'Đấu trường phản xạ, Tháp Babel, Đấu Ma & BXH thật')}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-cyan-400 dark:hover:border-cyan-600 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 dark:bg-cyan-950/80 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                {t('about.metricLocalFirst', '100% Local-First')}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t('about.metricLocalFirstSub', 'Dữ liệu lưu an toàn trên máy, không quảng cáo & rớt mạng không mất bài')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHO IS THIS FOR? (4 PERSONALIZED LEARNER TRACKS) */}
      <section
        id="personas"
        className="py-16 md:py-20 bg-white dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isEn ? 'Tailored To Your Starting Point' : 'Thiết Kế Cho Từng Mục Tiêu'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
              {isEn ? 'Choose Your Ideal Starting Path' : 'Chọn Đúng Lộ Trình Cho Trình Độ Của Bạn'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {isEn
                ? 'Whether you are starting from zero or polishing essays for Band 8.0+, jump straight into the exact workspace built for you.'
                : 'Dù bạn mới bắt đầu từ con số 0 hay đang tối ưu từng câu chữ cho Band 8.0+, hãy chọn đúng cánh cửa dành riêng cho mình.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {personas.map((p) => {
              const PIcon = p.icon;
              const colorMap = {
                emerald:
                  'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
                indigo:
                  'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60',
                amber:
                  'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
                rose:
                  'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
              };
              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900/95 hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${colorMap[p.color]}`}>
                        <PIcon className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${colorMap[p.color]}`}>
                        {p.badge}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                      {p.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={p.action}
                    className="mt-5 w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-slate-900 dark:text-white hover:text-white border border-slate-200 dark:border-slate-700 hover:border-indigo-600 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <span>{p.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 4-SKILL CDI WORKSPACE SHOWCASE */}
      <section id="workspaces" className="py-16 md:py-24 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {isEn ? '1:1 Computer-Delivered IELTS Simulation' : 'Mô Phỏng 1:1 Phòng Thi Máy Quốc Tế'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            {t('about.workspacesTitle', 'Bộ Tứ Không Gian Luyện Thi Chuyên Sâu')}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
            {t(
              'about.workspacesDesc',
              'Được thiết kế dựa trên giao diện thi máy tính chính thức (Computer-delivered IELTS), tối ưu không gian làm bài và loại bỏ tối đa xao nhãng.'
            )}
          </p>

          {/* Skill Selector Tabs */}
          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-800">
            {skillsData.map((skill) => {
              const Icon = skill.icon;
              const isActive = activeSkillTab === skill.id;
              return (
                <button
                  key={skill.id}
                  onClick={() => setActiveSkillTab(skill.id)}
                  className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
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

        {/* Active Skill Showcase Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-xl">
          {/* Left Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span
                className={`inline-flex items-center space-x-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border ${currentSkill.accentBg}`}
              >
                <currentSkill.icon className="w-3.5 h-3.5" />
                <span>{isEn ? 'CDI Workspace' : 'Phòng Luyện Chuyên Sâu'}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3">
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
                  <span className="leading-relaxed">{feat}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <button
                onClick={() => onSelectSkill && onSelectSkill(currentSkill.id)}
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-indigo-400 dark:hover:text-slate-950 font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <span>
                  {isEn
                    ? `Launch ${currentSkill.id.toUpperCase()} Workspace`
                    : `Vào Phòng Luyện ${currentSkill.id.toUpperCase()}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Simulated CDI Window */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-100 dark:bg-slate-950 p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-inner">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-mono text-slate-400 ml-2">
                  ielts-studio://cdi/{currentSkill.id}
                </span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                {currentSkill.previewBadge}
              </span>
            </div>

            <div className="mt-4 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                {isEn ? 'Authentic Cambridge Task Prompt' : 'Đề Bài Mô Phỏng Chuẩn Cambridge'}
              </span>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed italic">
                &ldquo;{currentSkill.previewQuestion}&rdquo;
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {currentSkill.previewMetrics.map((met, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center"
                >
                  <div className="text-[10px] uppercase font-bold text-slate-400">{met.label}</div>
                  <div className="text-base sm:text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {met.score}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="flex items-center space-x-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{currentSkill.previewFootnote}</span>
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
                0.02ms • Offline Ready
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE FEATURE ECOSYSTEM EXPLORER (50+ FEATURES FROM SSOT - COLLAPSIBLE) */}
      <section
        id="features-explorer"
        className="py-12 md:py-16 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-3xl">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {isEn ? 'Single Source of Truth • Live Registry' : 'Danh Mục Tính Năng Toàn Diện (Đồng Bộ Trực Tiếp)'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                {isEn
                  ? `Explore All ${totalFeatures}+ Specialized IELTS Tools`
                  : `Khám Phá Hệ Sinh Thái ${totalFeatures}+ Công Cụ Chuyên Sâu`}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {isEn
                  ? 'Every tool is built directly into the platform and synced with GitBook. Expand below when you want to browse the full catalog.'
                  : 'Mọi công cụ đều được tích hợp sẵn và đồng bộ tự động với GitBook. Bấm nút bên phải khi bạn muốn mở xem danh mục chi tiết.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowFeatureCatalog((v) => !v)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
              >
                <span>
                  {showFeatureCatalog
                    ? (isEn ? 'Collapse Feature Catalog' : 'Thu gọn danh mục tính năng')
                    : (isEn ? `Expand All ${totalFeatures}+ Tools` : `Mở danh mục ${totalFeatures}+ công cụ`)}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showFeatureCatalog ? 'rotate-180' : ''}`} />
              </button>
              <a
                href={GITBOOK_FEATURES_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <span>{isEn ? 'GitBook Docs' : 'Tài liệu GitBook'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {showFeatureCatalog && (
            <div className="mt-8 pt-8 border-t border-slate-200/80 dark:border-slate-800 animate-in fade-in duration-200">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2 mb-8">
            {featureCategoryMeta.map((cat) => {
              const CIcon = cat.icon;
              const isSelected = activeFeatureCat === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setActiveFeatureCat(cat.key);
                    setShowAllFeatures(false);
                  }}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  <CIcon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedFeatures.map((feat) => (
              <div
                key={feat.id}
                className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                      {feat.title}
                    </h3>
                    {feat.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/70 shrink-0 whitespace-nowrap">
                        {feat.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {feat.shortDesc}
                  </p>
                </div>
                <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(feat.targetSkills || []).slice(0, 4).map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                  {feat.shortcut && (
                    <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                      {feat.shortcut}
                    </kbd>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredFeatures.length > 9 && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowAllFeatures((v) => !v)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 shadow-xs transition-all cursor-pointer"
              >
                <span>
                  {showAllFeatures
                    ? isEn
                      ? 'Show Fewer Features'
                      : 'Thu gọn danh sách'
                    : isEn
                    ? `Show All ${filteredFeatures.length} Features in This Category`
                    : `Xem toàn bộ ${filteredFeatures.length} tính năng trong nhóm này`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showAllFeatures ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
            </div>
          )}
        </div>
      </section>

      {/* 6. ACADEMIC RIGOR & CAMBRIDGE ALIGNMENT (BEFORE & AFTER) */}
      <section id="academic" className="py-16 md:py-24 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {isEn ? 'Rigorous Evaluation Standard' : 'Chuẩn Mực Khảo Thí Nghiêm Ngặt'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            {t('about.academicTitle', 'Tính Chuẩn Xác Học Thuật & Khung Chấm Điểm Cambridge')}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
            {t(
              'about.academicSubtitle',
              'Không chấm điểm ảo, không nhận xét chung chung. Mọi phản hồi đều đối chiếu với rubric khảo thí quốc tế.'
            )}
          </p>
        </div>

        {/* Interactive Before & After Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xl">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <h4 className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                {isEn ? 'In-Situ Lexical Upgrader Case Study' : 'Minh Họa Nâng Cấp Từ Vựng Tại Chỗ'}
              </h4>
            </div>
            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
              <button
                onClick={() => setShowUpgradedSentence(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !showUpgradedSentence
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('about.beforeLabel', 'Trước Khi Nâng Cấp (5.5)')}
              </button>
              <button
                onClick={() => setShowUpgradedSentence(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  showUpgradedSentence
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('about.afterLabel', 'Sau Khi AI Nâng Cấp (7.5+)')}
              </button>
            </div>
          </div>

          <div className="py-7">
            {!showUpgradedSentence ? (
              <div className="p-5 sm:p-6 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block mb-2">
                  {t('about.beforeLabel', 'Band 5.5 - Nguyên bản người học')}
                </span>
                <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 italic font-serif leading-relaxed">
                  &ldquo;
                  {t(
                    'about.beforeSample',
                    'Many people think that traffic jam is a very big problem in big cities because there are too many cars on the road.'
                  )}
                  &rdquo;
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-3 font-medium">
                  ⚠️{' '}
                  {t(
                    'about.beforeIssue',
                    'Lỗi lặp từ (big, big), cấu trúc câu đơn điệu, từ vựng thông tục thiếu tính học thuật.'
                  )}
                </p>
              </div>
            ) : (
              <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-2">
                  {t('about.afterLabel', 'Band 7.5+ - AI Lexical Upgrade')}
                </span>
                <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 italic font-serif leading-relaxed font-medium">
                  &ldquo;
                  {t(
                    'about.afterSample',
                    'It is widely contended that severe traffic congestion poses a formidable challenge to modern metropolises, primarily exacerbated by the escalating volume of private vehicular transport.'
                  )}
                  &rdquo;
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-3 font-medium">
                  ✨{' '}
                  {t(
                    'about.afterHighlight',
                    'Sử dụng cấu trúc bị động khách quan, cụm collocations học thuật (severe traffic congestion, formidable challenge, metropolises).'
                  )}
                </p>
              </div>
            )}
          </div>

          {/* 4 Cambridge Criteria Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="font-extrabold text-xs text-indigo-600 dark:text-indigo-400">
                1. Task Response
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isEn ? 'Direct thesis & complete PEEL argumentation' : 'Trả lời trực diện, lập luận PEEL trọn vẹn'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="font-extrabold text-xs text-emerald-600 dark:text-emerald-400">
                2. Coherence &amp; Cohesion
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isEn ? 'Natural flow & organic sentence progression' : 'Mạch lạc tự nhiên, liên kết câu chặt chẽ'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="font-extrabold text-xs text-amber-600 dark:text-amber-400">
                3. Lexical Resource
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isEn ? 'C1/C2 vocabulary & precise collocations' : 'Từ vựng C1/C2, collocations chính xác'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="font-extrabold text-xs text-rose-600 dark:text-rose-400">
                4. Grammatical Range
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isEn ? 'Diverse complex clauses & error-free syntax' : 'Đa dạng mệnh đề phụ, chính xác cấu trúc'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LIVING PROJECT WHITEPAPER: HOW IT WORKS, ARCHITECTURE, COMPARISON & ROADMAP (COLLAPSIBLE) */}
      <section
        id="whitepaper"
        className="py-12 md:py-16 bg-white dark:bg-slate-900/60 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          {/* Header + Collapse Button */}
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{wpData.meta.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {wpData.meta.title}
            </h2>
            <p className="mt-2.5 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {wpData.meta.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowWhitepaperDeepDive((v) => !v)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
              >
                <span>
                  {showWhitepaperDeepDive
                    ? (isEn ? 'Collapse Architecture & Whitepaper' : 'Thu gọn Hồ sơ kỹ thuật & Lộ trình')
                    : (isEn ? 'Read Technical Whitepaper, Architecture & Roadmap' : 'Mở xem Hồ sơ kỹ thuật, Kiến trúc & Lộ trình')}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showWhitepaperDeepDive ? 'rotate-180' : ''}`} />
              </button>
              <a
                href={GITBOOK_FEATURES_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <span>{isEn ? 'Full Whitepaper on GitBook' : 'Đọc bản đầy đủ trên GitBook'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {showWhitepaperDeepDive && (
            <div className="mt-10 pt-8 border-t border-slate-200/80 dark:border-slate-800 animate-in fade-in duration-200">
              {/* Elevator Pitch Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-xl mb-14">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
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
                <span>{isEn ? 'Read Full Whitepaper' : 'Đọc Hồ Sơ Trên GitBook'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive 5-Step Closed-Loop User Journey */}
          <div className="mb-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {isEn ? 'Closed-Loop Pedagogical Engine' : 'Vòng Lặp Sư Phạm Khép Kín'}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {isEn
                    ? '5-Step End-to-End User Journey (From Day 1 to Official Exam)'
                    : 'Hành Trình Người Dùng 5 Bước Khép Kín (Từ Ngày Đầu Đến Phòng Thi Thật)'}
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isEn
                  ? 'Click any step below to inspect & launch:'
                  : 'Bấm vào từng bước để xem cơ chế vận hành & trải nghiệm:'}
              </span>
            </div>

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
                      <span
                        className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                        }`}
                      >
                        {isEn ? `STEP ${st.stepNumber}` : `BƯỚC ${st.stepNumber}`}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          isSelected ? 'text-indigo-100' : 'text-slate-400'
                        }`}
                      >
                        {st.badge}
                      </span>
                    </div>
                    <div className="font-extrabold text-xs sm:text-sm leading-snug">{st.shortTitle}</div>
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <div className="inline-flex items-center space-x-2 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <span>
                      {isEn ? `Step ${currentJourneyStep.stepNumber}` : `Bước ${currentJourneyStep.stepNumber}`}
                    </span>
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

          {/* Hybrid Technical Architecture */}
          <div className="mb-16">
            <div className="mb-6">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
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
                  className="p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <span
                      className={`inline-block text-[11px] font-black px-2.5 py-1 rounded-lg mb-3 ${
                        idx === 0
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                      }`}
                    >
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
                        <li
                          key={i}
                          className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex items-start space-x-2.5"
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              idx === 0 ? 'text-emerald-500' : 'text-indigo-500'
                            }`}
                          />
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
          <div className="mb-16">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
              {wpData.comparisonTable.caption}
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white font-bold border-b border-slate-200 dark:border-slate-700">
                    {wpData.comparisonTable.headers.map((h, i) => (
                      <th
                        key={i}
                        className={`p-3.5 sm:p-4 ${
                          i === 3 ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40' : ''
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {wpData.comparisonTable.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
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

          {/* Living Development Roadmap */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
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
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rp.status === 'live'
                            ? 'bg-emerald-600 text-white'
                            : rp.status === 'active'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {rp.statusLabel}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{rp.phase}</div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base mt-1 mb-3 leading-snug">
                      {rp.title}
                    </h4>
                    <ul className="space-y-2">
                      {rp.items.map((it, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start space-x-1.5"
                        >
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
          )}
        </div>
      </section>

      {/* 8. GAMIFICATION HIGHLIGHT: ATLAS ENGLISH ARENA + MASCOT ATLI */}
      <section id="arena" className="py-16 md:py-24 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white p-6 sm:p-12 border border-indigo-700/50 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-80 h-80 bg-amber-500/15 blur-3xl rounded-full pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start relative z-10">
            {/* Left: Arena Intro & 4 Game Modes */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center space-x-4">
                <img
                  src="/mascot/atli_hero.webp"
                  alt="Atli Arena Mascot"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400/60 shadow-lg shrink-0"
                />
                <div>
                  <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold mb-2">
                    <Swords className="w-3.5 h-3.5 text-amber-400" />
                    <span>LEVEL 100 ATLAS TITANS ARENA</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                    {t('about.arenaTitle', 'Đấu Trường Tri Thức: Atlas English Arena')}
                  </h2>
                </div>
              </div>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {t(
                  'about.arenaSubtitle',
                  'Học tập gây nghiện thông qua cơ chế Gamification đỉnh cao: 100 Cấp độ Titans, chuỗi Combo và Đua Top BXH người dùng thật.'
                )}
              </p>

              {/* 4 Modes Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {arenaModes.map((mode, idx) => {
                  const MIcon = mode.icon;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/40 transition-colors"
                    >
                      <MIcon className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="font-bold text-sm text-white">{mode.title}</div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{mode.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <button
                  onClick={() => onOpenArena && onOpenArena()}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center space-x-2 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Swords className="w-4 h-4" />
                  <span>{t('about.ctaArena', 'Khám Phá Đấu Trường Arena')}</span>
                </button>
              </div>
            </div>

            {/* Right: Interactive 10-Second Reflex Challenge */}
            <div className="lg:col-span-6 bg-white/10 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-white/15">
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Zap className="w-4 h-4" />
                  <span>{t('about.miniQuizTitle', 'Thử Thách Phản Xạ 10 Giây Ngay Tại Đây')}</span>
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/20 text-white font-bold">
                  +50 XP
                </span>
              </div>

              <p className="text-sm sm:text-base font-semibold text-white mb-4 leading-relaxed">
                {t(
                  'about.miniQuizQuestion',
                  'Chọn từ đồng nghĩa chuẩn học thuật (C1/C2) cho cụm từ "A big difference":'
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: 'A', text: t('about.miniQuizOptA', 'A massive gap'), isCorrect: false },
                  { key: 'B', text: t('about.miniQuizOptB', 'A stark disparity'), isCorrect: true },
                  { key: 'C', text: t('about.miniQuizOptC', 'A lot of unlike'), isCorrect: false },
                  { key: 'D', text: t('about.miniQuizOptD', 'A great contrast'), isCorrect: false }
                ].map((opt) => {
                  const isSelected = quizSelectedOption === opt.key;
                  let btnStyle = 'bg-white/10 hover:bg-white/20 border-white/15 text-white cursor-pointer';
                  if (quizAnswered) {
                    if (opt.isCorrect) {
                      btnStyle =
                        'bg-emerald-600 border-emerald-400 text-white font-bold ring-2 ring-emerald-300';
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
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm text-left flex items-center space-x-2.5 transition-all ${btnStyle}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-black/30 flex items-center justify-center font-bold text-xs shrink-0">
                        {opt.key}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {quizAnswered && (
                <div className="mt-4 p-4 rounded-xl bg-white/15 border border-white/20 space-y-3">
                  <div className="flex items-start space-x-2 text-xs sm:text-sm font-medium">
                    {quizSelectedOption === 'B' ? (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span className="text-emerald-300">
                          {t('about.miniQuizCorrect', 'Chính xác! "A stark disparity" là collocation C2 xuất sắc.')}
                        </span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        <span className="text-rose-200">
                          {t('about.miniQuizWrong', 'Chưa chính xác. Đáp án chuẩn C2 là "A stark disparity"!')}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="text-xs text-slate-300 hover:text-white underline cursor-pointer"
                    >
                      {isEn ? 'Try again' : 'Thử lại'}
                    </button>
                    <button
                      onClick={() => onOpenArena && onOpenArena()}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-1 shadow-md cursor-pointer"
                    >
                      <span>{isEn ? 'Enter Full Arena' : 'Vào Đấu Trường Ngay'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CORE PHILOSOPHY (3 PILLARS) + FOUNDER & ACADEMIC CREDIBILITY */}
      <section
        id="philosophy"
        className="py-16 md:py-24 bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isEn ? 'Core Philosophy' : 'Cam Kết Cốt Lõi'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
              {t('about.philoTitle', 'Triết Lý 3 KHÔNG Của Chúng Tôi')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                {t('about.philo1Title', '1. KHÔNG Thu Phí Ẩn')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'about.philo1Desc',
                  'Nền tảng được xây dựng phi lợi nhuận vì cộng đồng học sinh, sinh viên Việt Nam. Không khóa tính năng, không đòi gói Premium.'
                )}
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                {t('about.philo2Title', '2. KHÔNG Xâm Phạm Dữ Liệu (Local-First)')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'about.philo2Desc',
                  'Bài viết, đoạn ghi âm và ghi chú được lưu an toàn trong IndexedDB của trình duyệt. Không ai xem được bài của bạn nếu bạn không chia sẻ.'
                )}
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                {t('about.philo3Title', '3. KHÔNG Quảng Cáo & Không Rối Mắt')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'about.philo3Desc',
                  'Không gian tinh gọn tuyệt đối, tái hiện áp lực phòng thi thật để bạn hoàn toàn tập trung vào việc nâng cao band điểm.'
                )}
              </p>
            </div>
          </div>

          {/* FOUNDER & ACADEMIC CREDIBILITY CARD */}
          <div
            id="founder"
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center">
                <img
                  src="/founder-tung.jpg"
                  alt={isEn ? 'Tran Thanh Tung, MBA' : 'ThS. Trần Thanh Tùng'}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-4 border-indigo-100 dark:border-indigo-900/80 shadow-lg"
                />
                <div className="mt-4">
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold border border-indigo-200 dark:border-indigo-800">
                    <UserCheck className="w-3 h-3" />
                    <span>{isEn ? 'Founder & Lead Architect' : 'Nhà Sáng Lập & Kiến Trúc Sư'}</span>
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">
                    {isEn ? 'Tran Thanh Tung, MBA' : 'ThS. Trần Thanh Tùng'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    {isEn
                      ? 'Deputy Head of Digital Economics Dept., NTTU'
                      : 'Phó Trưởng Bộ môn Kinh tế Số, ĐH Nguyễn Tất Thành'}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {isEn ? 'Academic Mission & Stewardship' : 'Sứ Mệnh Học Thuật & Bảo Chứng Chuyên Môn'}
                </div>
                <blockquote className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed italic border-l-4 border-indigo-500 pl-4">
                  {isEn
                    ? '“Every student deserves access to examiner-grade IELTS simulation, transparent rubric diagnostics, and privacy-respecting AI tools — regardless of financial background. IELTS Studio was built to bridge that gap with academic rigor and open-access engineering.”'
                    : '“Mọi học sinh, sinh viên đều xứng đáng được tiếp cận phòng thi mô phỏng chuẩn khảo thí quốc tế, phân tích lỗi sai minh bạch và công cụ AI tôn trọng quyền riêng tư — bất kể điều kiện tài chính. IELTS Studio ra đời để thu hẹp khoảng cách đó bằng tinh thần học thuật nghiêm túc.”'}
                </blockquote>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="https://orcid.org/0009-0003-9206-916X"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                  >
                    <span>ORCID: 0009-0003-9206-916X</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
                  >
                    <span>Google Scholar</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/tranthanhtung37/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/70 text-sky-700 dark:text-sky-300 text-xs font-bold hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="pt-2">
                  <a
                    href="/founder"
                    onClick={(e) => {
                      if (onOpenFounder) {
                        e.preventDefault();
                        onOpenFounder();
                      }
                    }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-indigo-400 dark:hover:text-slate-950 font-bold text-xs sm:text-sm transition-all cursor-pointer"
                  >
                    <span>
                      {isEn
                        ? 'View Full Founder Academic Profile'
                        : 'Xem Hồ Sơ Học Thuật Đầy Đủ Của Nhà Sáng Lập'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. VNECONOMICS ECOSYSTEM SHOWCASE */}
      <section
        id="ecosystem"
        className="py-16 md:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="text-center max-w-3xl mx-auto mb-12">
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
            {ecosystemSites.map((site) => {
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
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${site.iconBg}`}
                      >
                        <SiteIcon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${site.tagColor}`}
                        >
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

      {/* 11. FREQUENTLY ASKED QUESTIONS (6 QUESTIONS) */}
      <section id="faq" className="py-16 md:py-24 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
        <div className="text-center mb-12">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {isEn ? 'Got Questions?' : 'Giải Đáp Thắc Mắc'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            {t('about.faqTitle', 'Câu Hỏi Thường Gặp (FAQ)')}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs"
              >
                <button
                  onClick={() => setExpandedFaqIndex(isExpanded ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-indigo-500' : ''
                    }`}
                  />
                </button>
                {isExpanded && (
                  <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3.5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 12. FINAL CONVERSION BANNER */}
      <section className="py-16 md:py-20 bg-gradient-to-tr from-indigo-700 via-indigo-600 to-emerald-600 text-white text-center relative overflow-hidden">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 relative z-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            {t('about.finalTitle', 'Sẵn Sàng Chinh Phục Mục Tiêu IELTS Của Bạn?')}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            {t('about.finalSubtitle', 'Bắt đầu ngay hôm nay mà không tốn một đồng chi phí.')}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-base flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>{t('about.finalCta', 'Bắt Đầu Làm Bài Ngay')}</span>
              <ArrowRight className="w-4 h-4 text-indigo-950" />
            </button>
            <a
              href={GITBOOK_FEATURES_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (onOpenGitBook) {
                  e.preventDefault();
                  onOpenGitBook();
                }
              }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-900/50 hover:bg-indigo-900/80 border border-white/25 transition-all flex items-center justify-center space-x-2 text-sm"
            >
              <span>{t('about.docsLink', 'Xem Cẩm Nang GitBook')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 13. MULTI-COLUMN PROFESSIONAL FOOTER */}
      <footer className="py-12 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-200/80 dark:border-slate-800/80">
            {/* Brand */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 font-extrabold text-sm text-slate-900 dark:text-white">
                <img src="/logo.png" alt="VNEconomics" className="w-6 h-6 object-contain rounded" />
                <span>IELTS Studio Master</span>
              </div>
              <p className="leading-relaxed">
                {isEn
                  ? 'Free, local-first 4-skill IELTS Computer-Delivered simulation & AI examiner platform built for learners everywhere.'
                  : 'Nền tảng luyện thi IELTS 4 kỹ năng chuẩn CDI, chấm điểm kép 0.02ms + AI, miễn phí và bảo mật dữ liệu Local-First.'}
              </p>
              <a
                href="/founder"
                onClick={(e) => {
                  if (onOpenFounder) {
                    e.preventDefault();
                    onOpenFounder();
                  }
                }}
                className="inline-flex items-center space-x-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <span>
                  {isEn ? 'Admin & Founder: Tran Thanh Tung, MBA' : 'Admin & Nhà sáng lập: ThS. Trần Thanh Tùng'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <div className="pt-1">
                <a
                  href="https://ko-fi.com/N0X82CP8UB"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={isEn ? 'Buy Me a Coffee at ko-fi.com' : 'Mời tôi cà phê qua Ko-fi'}
                  title={isEn ? 'Buy Me a Coffee at ko-fi.com' : 'Mời tôi cà phê qua Ko-fi'}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#FF5E5B] hover:bg-[#f04f4c] active:scale-[0.98] text-white font-bold text-xs shadow-sm hover:shadow-md transition-all"
                >
                  <Coffee className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Buy Me a Coffee' : 'Mời tôi cà phê'}</span>
                </a>
              </div>
            </div>

            {/* 4 Skills */}
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                {isEn ? '4 Skill Workspaces' : '4 Phòng Luyện Kỹ Năng'}
              </h4>
              <ul className="space-y-2">
                {['writing', 'reading', 'listening', 'speaking'].map((sk) => (
                  <li key={sk}>
                    <button
                      type="button"
                      onClick={() => onSelectSkill && onSelectSkill(sk)}
                      className="capitalize hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                    >
                      IELTS {sk} Workspace
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Smart Modules */}
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                {isEn ? 'Smart Learning Modules' : 'Tính Năng Thông Minh'}
              </h4>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArena && onOpenArena()}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    Atlas English Arena (100 Lv)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal && onOpenModal('adaptiveSprint')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {isEn ? 'Adaptive 30-Min Sprint Coach' : 'Huấn Luyện Viên Nước Rút 30P'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal && onOpenModal('diagnostic')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {isEn ? 'Diagnostic Placement Test' : 'Kiểm Tra Chẩn Đoán Trình Độ'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal && onOpenModal('mockTest')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {isEn ? '3-Skill Marathon & PDF TRF' : 'Thi Thử Marathon & Phiếu TRF'}
                  </button>
                </li>
              </ul>
            </div>

            {/* Documentation & Links */}
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                {isEn ? 'Resources & Docs' : 'Tài Liệu & Liên Kết'}
              </h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href={GITBOOK_FEATURES_BASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors inline-flex items-center space-x-1"
                  >
                    <span>{isEn ? 'GitBook Documentation' : 'Cẩm Nang GitBook'}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('whitepaper')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {isEn ? 'Project Whitepaper' : 'Hồ Sơ Toàn Cảnh Dự Án'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ecosystem')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {isEn ? 'VNEconomics Ecosystem' : 'Hệ Sinh Thái VNEconomics'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onStartPractice && onStartPractice()}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold cursor-pointer"
                  >
                    {t('about.backToPractice', 'Quay lại phòng luyện')}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                {t('about.authorCredit', 'Được phát triển với tâm huyết vì cộng đồng IELTS Việt Nam')}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                {wpData.meta.version} • Local-First Learning Architecture
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-bold text-[10px] tracking-wide text-slate-700 dark:text-slate-200">
                  CC BY 4.0
                </span>
                <span>
                  {isEn ? (
                    <>
                      Content on this website is licensed under{' '}
                      <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        target="_blank"
                        rel="license noopener noreferrer"
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>Creative Commons Attribution 4.0 International (CC BY 4.0)</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0" />
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      Nội dung trên website này được phát hành theo giấy phép{' '}
                      <a
                        href="https://creativecommons.org/licenses/by/4.0/deed.vi"
                        target="_blank"
                        rel="license noopener noreferrer"
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>Creative Commons Ghi công 4.0 Quốc tế (CC BY 4.0)</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0" />
                      </a>
                      .
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
