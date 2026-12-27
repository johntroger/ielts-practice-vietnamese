import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Coffee,
  ExternalLink,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  UserCheck
} from 'lucide-react';
import { useTranslation } from '../i18n/index.js';
import { getTheme, toggleTheme, subscribeTheme } from '../utils/themeService';

export default function FounderPage({ onBackToAbout, onStartPractice }) {
  const { language, setLanguage } = useTranslation();
  const [currentTheme, setCurrentTheme] = useState(() => getTheme());
  const isEn = language === 'en';

  useEffect(() => {
    const unsubscribe = subscribeTheme((newTheme) => {
      setCurrentTheme(newTheme);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleLang = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  const handleToggleTheme = () => {
    toggleTheme();
  };

  const academicLinks = [
    {
      label: 'ORCID iD',
      value: '0009-0003-9206-916X',
      url: 'https://orcid.org/0009-0003-9206-916X',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70'
    },
    {
      label: 'Google Scholar',
      value: isEn ? 'Citations & Papers' : 'Hồ sơ Công trình',
      url: 'https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70'
    },
    {
      label: 'LinkedIn',
      value: 'in/tranthanhtung37',
      url: 'https://www.linkedin.com/in/tranthanhtung37/',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70'
    },
    {
      label: 'VNEconomics',
      value: 'vneconomics.com',
      url: 'https://vneconomics.com',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70'
    },
    {
      label: isEn ? 'NTTU Department' : 'Bộ môn Kinh tế Số (NTTU)',
      value: 'fba.ntt.edu.vn',
      url: 'https://fba.ntt.edu.vn/kinh-te-so/',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70'
    }
  ];

  const researchInterests = [
    'Digital Marketing',
    'Digital Economy',
    'E-Commerce',
    'Consumer Behavior',
    'Social Media Marketing',
    'Search Engine Optimization (SEO)',
    'Blockchain & Digital Assets',
    'AI & Marketing Automation',
    'Higher Education Accreditation'
  ];

  const employments = [
    {
      period: isEn ? '2025 – Present' : '2025 – Hiện tại',
      role: isEn ? 'Deputy Head of Department' : 'Phó Trưởng Bộ môn',
      department: isEn ? 'Digital Economics Department, Faculty of Business Administration' : 'Bộ môn Kinh tế Số, Khoa Quản trị Kinh doanh',
      organization: isEn ? 'Nguyen Tat Thanh University (NTTU)' : 'Trường Đại học Nguyễn Tất Thành (NTTU)',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam',
      highlight: true
    },
    {
      period: isEn ? '2022 – Present' : '2022 – Hiện tại',
      role: isEn ? 'Full-time Lecturer in Digital Marketing' : 'Giảng viên cơ hữu (Digital Marketing)',
      department: isEn ? 'Faculty of Business Administration' : 'Khoa Quản trị Kinh doanh',
      organization: isEn ? 'Nguyen Tat Thanh University (NTTU)' : 'Trường Đại học Nguyễn Tất Thành (NTTU)',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam',
      highlight: true
    },
    {
      period: isEn ? '2021 – Present' : '2021 – Hiện tại',
      role: isEn ? 'Founder & Editor' : 'Nhà sáng lập & Biên tập (Founder & Editor)',
      department: isEn ? 'Research & Educational Platform' : 'Nền tảng Giáo dục & Nghiên cứu Mở',
      organization: 'VNEconomics (vneconomics.com)',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam',
      highlight: true
    },
    {
      period: '2021 – 2022',
      role: 'Senior Digital Marketing Specialist',
      department: 'Marketing & Communications',
      organization: 'KPMG Vietnam',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam'
    },
    {
      period: '2020 – 2021',
      role: 'Digital Marketing & Association Specialist',
      department: 'Marketing Department (SaaS & Platform)',
      organization: 'VeXeRe Joint Stock Company',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam'
    },
    {
      period: '2017 – 2020',
      role: 'Senior Digital Planning Officer',
      department: 'Marketing & Planning Department',
      organization: 'Chailease International Leasing Co., Ltd.',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam'
    },
    {
      period: '2016 – 2017',
      role: 'Marketing Executive',
      department: 'Marketing Department',
      organization: 'Prime Group',
      location: isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam'
    }
  ];

  const educations = [
    {
      period: '2014 – 2017',
      degree: isEn
        ? 'Master of Business Administration (MBA) in Business Administration & Management'
        : 'Thạc sĩ Quản trị Kinh doanh (MBA)',
      school: isEn
        ? 'University of Economics Ho Chi Minh City (UEH) — School of Business Administration'
        : 'Đại học Kinh tế TP. Hồ Chí Minh (UEH) — Khoa Quản trị',
      type: isEn ? 'Degree' : 'Bằng cấp'
    },
    {
      period: '2010 – 2014',
      degree: isEn
        ? 'Bachelor of Business Administration & Management'
        : 'Cử nhân Quản trị Kinh doanh',
      school: isEn
        ? 'University of Economics Ho Chi Minh City (UEH) — School of Business Administration'
        : 'Đại học Kinh tế TP. Hồ Chí Minh (UEH) — Khoa Quản trị',
      type: isEn ? 'Degree' : 'Bằng cấp'
    },
    {
      period: isEn ? 'Qualification' : 'Chứng chỉ',
      degree: isEn
        ? 'Certificate of University Pedagogy'
        : 'Chứng chỉ Nghiệp vụ Sư phạm Giảng viên Đại học',
      school: isEn
        ? 'Ho Chi Minh City University of Education (Institute for Educational Research)'
        : 'Trường Đại học Sư phạm TP. Hồ Chí Minh (Viện Nghiên cứu Giáo dục)',
      type: isEn ? 'Pedagogy' : 'Sư phạm'
    },
    {
      period: isEn ? 'Qualification' : 'Chứng chỉ',
      degree: isEn
        ? 'Certificate in Website Design (HTML/CSS)'
        : 'Chứng chỉ Thiết kế Website (HTML/CSS)',
      school: isEn
        ? 'VNU-HCM University of Science (Center for Information Technology)'
        : 'Trường Đại học Khoa học Tự nhiên — ĐHQG TP.HCM (Trung tâm Tin học)',
      type: isEn ? 'Technology' : 'Công nghệ'
    }
  ];

  const publications = [
    {
      year: '2026',
      type: isEn ? 'Book' : 'Sách chuyên khảo',
      title: 'Thập kỷ Tài sản số Việt Nam: Pháp lý, Quản trị, Giáo dục, Marketing',
      venue: 'VNEconomics Publishing',
      url: 'https://vneconomics.com/product/thap-ky-tai-san-so-viet-nam-phap-ly-quan-tri-giao-duc-marketing/'
    },
    {
      year: '2023',
      type: isEn ? 'Book Chapter' : 'Chương sách giáo trình',
      title: 'Chapter 9: Digital Marketing',
      venue: 'Principles of Marketing (Giáo trình Nguyên lý Marketing)',
      url: null
    },
    {
      year: '2022',
      type: isEn ? 'Journal Article' : 'Bài báo khoa học',
      title: 'Ứng dụng mạng xã hội trong việc định hướng dư luận sinh viên tại các trường đại học ở Việt Nam',
      venue: 'Tạp chí Khoa học và Công nghệ - Trường Đại học Nguyễn Tất Thành',
      url: 'https://jst.ntt.edu.vn/index.php/jst/article/view/80'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans antialiased transition-colors duration-200 selection:bg-blue-500 selection:text-white">
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <button
              onClick={() => onBackToAbout && onBackToAbout()}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
              title={isEn ? 'Back to About page' : 'Quay lại trang Giới thiệu'}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'About' : 'Giới thiệu'}</span>
            </button>

            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-0.5 flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="VNEconomics Logo" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                  {isEn ? 'Admin & Founder Profile' : 'Hồ Sơ Admin & Nhà Sáng Lập'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-medium">
                  ORCID: 0009-0003-9206-916X
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            <button
              onClick={handleToggleLang}
              className="flex items-center space-x-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              title={isEn ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'}
            >
              <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="font-bold text-[11px] sm:text-xs">{language === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            <button
              onClick={handleToggleTheme}
              className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              title={currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {currentTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <button
              onClick={() => onStartPractice && onStartPractice()}
              className="flex items-center space-x-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span>{isEn ? 'Practice IELTS' : 'Vào Phòng Luyện'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-12">
        {/* 1. HERO PROFILE CARD */}
        <section className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm p-6 sm:p-10">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row items-center md:items-start gap-7 sm:gap-10">
            {/* Portrait */}
            <div className="shrink-0 flex flex-col items-center">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl ring-1 ring-slate-200 dark:ring-slate-700 bg-slate-100">
                <img
                  src="/founder-tung.jpg"
                  alt="Tran Thanh Tung, MBA"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <a
                href="https://orcid.org/0009-0003-9206-916X"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ORCID Verified</span>
              </a>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left min-w-0">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-3">
                <UserCheck className="w-3.5 h-3.5" />
                <span>{isEn ? 'Platform Founder & Academic Lead' : 'Admin & Nhà Sáng Lập Nền Tảng'}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isEn ? 'Tran Thanh Tung, MBA' : 'ThS. Trần Thanh Tùng'}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-blue-600 dark:text-blue-400 mt-1.5">
                {isEn
                  ? 'Deputy Head of Digital Economics Department • Lecturer in Digital Marketing (NTTU) • Founder of VNEconomics'
                  : 'Phó Trưởng Bộ môn Kinh tế Số • Giảng viên Digital Marketing (ĐH Nguyễn Tất Thành) • Founder VNEconomics'}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center space-x-1.5">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>{isEn ? 'Faculty of Business Administration, NTTU' : 'Khoa Quản trị Kinh doanh, ĐH Nguyễn Tất Thành'}</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{isEn ? 'Ho Chi Minh City, Vietnam' : 'TP. Hồ Chí Minh, Việt Nam'}</span>
                </span>
                <a
                  href="mailto:tran.tung@ntt.edu.vn"
                  className="inline-flex items-center space-x-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>tran.tung@ntt.edu.vn</span>
                </a>
              </div>

              {/* Verified External Links */}
              <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                {academicLinks.map((item) => (
                  <a
                    key={item.url}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${item.badgeClass}`}
                  >
                    <span>{item.label}:</span>
                    <span className="font-semibold opacity-90">{item.value}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. BIOGRAPHY & RESEARCH INTERESTS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Biography */}
          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Academic & Industry Biography' : 'Tiểu Sử Học Thuật & Kinh Nghiệm Thực Tiễn'}
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn ? (
                <>
                  <p>
                    <strong>Tran Thanh Tung, MBA</strong>, is the Deputy Head of the Digital Economics Department and a full-time Lecturer in the Faculty of Business Administration at <strong>Nguyen Tat Thanh University (NTTU)</strong>, Ho Chi Minh City, Vietnam. He holds a Master of Business Administration (MBA) and a Bachelor of Business Administration from the <strong>University of Economics Ho Chi Minh City (UEH)</strong>.
                  </p>
                  <p>
                    Prior to his academic career, he accumulated over a decade of industry leadership experience in digital marketing, marketing strategy, and CRM/analytics at leading multinational and technology enterprises, including <strong>KPMG Vietnam</strong>, <strong>Chailease International Leasing</strong>, <strong>VeXeRe</strong>, and <strong>Prime Group</strong>.
                  </p>
                  <p>
                    At NTTU, he leads curriculum design for the Digital Economy program and actively contributes to higher education quality assurance and program accreditations (MOET Circulars 04 &amp; 17, and UPM standards). He is also the Founder of <strong>VNEconomics</strong> (vneconomics.com), an open educational platform dedicated to digital economics, academic research support, and emerging technologies.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>ThS. Trần Thanh Tùng</strong> hiện là Phó Trưởng Bộ môn Kinh tế Số và Giảng viên cơ hữu tại Khoa Quản trị Kinh doanh, <strong>Trường Đại học Nguyễn Tất Thành (NTTU)</strong>, TP. Hồ Chí Minh. Thầy tốt nghiệp Thạc sĩ Quản trị Kinh doanh (MBA) và Cử nhân Quản trị Kinh doanh tại <strong>Đại học Kinh tế TP. Hồ Chí Minh (UEH)</strong>.
                  </p>
                  <p>
                    Trước khi gắn bó với sự nghiệp giảng dạy và nghiên cứu, thầy có hơn một thập kỷ kinh nghiệm thực chiến và quản lý trong lĩnh vực Digital Marketing, chiến lược tiếp thị và CRM/Analytics tại các tập đoàn đa quốc gia và doanh nghiệp công nghệ hàng đầu như <strong>KPMG Vietnam</strong>, <strong>Chailease International Leasing</strong>, <strong>VeXeRe</strong> và <strong>Prime Group</strong>.
                  </p>
                  <p>
                    Tại NTTU, thầy phụ trách thiết kế chương trình đào tạo ngành Kinh tế Số và tham gia tích cực vào công tác đảm bảo chất lượng, kiểm định chương trình đào tạo đại học (theo Thông tư 04, Thông tư 17 của Bộ GD&amp;ĐT và chuẩn đối sánh UPM). Đồng thời, thầy là Nhà sáng lập <strong>VNEconomics</strong> (vneconomics.com) — hệ sinh thái giáo dục mở về kinh tế số, công cụ hỗ trợ học thuật và công nghệ mới.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Research & Teaching Interests */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Research & Teaching Focus' : 'Hướng Nghiên Cứu & Giảng Dạy'}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {researchInterests.map((kw) => (
                  <span
                    key={kw}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isEn
                ? 'Source verified via ORCID Public Record (0009-0003-9206-916X).'
                : 'Thông tin được đối chiếu trực tiếp từ Hồ sơ Khoa học công khai ORCID (0009-0003-9206-916X).'}
            </div>
          </div>
        </section>

        {/* 3. EMPLOYMENT & EDUCATION */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Employment Timeline */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Academic & Industry Career' : 'Quá Trình Công Tác & Giảng Dạy'}
              </h2>
            </div>

            <div className="space-y-4">
              {employments.map((emp, idx) => (
                <div
                  key={idx}
                  className={`relative pl-5 border-l-2 ${
                    emp.highlight
                      ? 'border-blue-500 dark:border-blue-400'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span
                    className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ${
                      emp.highlight ? 'bg-blue-600 dark:bg-blue-400' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{emp.role}</h3>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {emp.period}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-0.5">{emp.organization}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{emp.department}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Qualifications */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Education & Qualifications' : 'Học Vấn & Chứng Chỉ Chuyên Môn'}
              </h2>
            </div>

            <div className="space-y-4">
              {educations.map((edu, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100/80 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                      {edu.type}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{edu.period}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">{edu.degree}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{edu.school}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SELECTED WORKS & PUBLICATIONS */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Selected Publications & Books' : 'Công Trình Khoa Học & Sách Tiêu Biểu'}
                </h2>
              </div>
            </div>
            <a
              href="https://scholar.google.com/citations?user=e-69HSYAAAAJ&hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>{isEn ? 'View full Google Scholar profile' : 'Xem đầy đủ trên Google Scholar'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {publications.map((pub, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100/80 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300">
                      <Award className="w-3 h-3" />
                      <span>{pub.type}</span>
                    </span>
                    <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">{pub.year}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{pub.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{pub.venue}</p>
                </div>

                {pub.url && (
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 inline-flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>{isEn ? 'Read publication' : 'Xem công trình'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-8 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col items-center sm:items-start gap-2">
              <div className="flex items-center space-x-2 font-semibold text-slate-700 dark:text-slate-300">
                <img src="/logo.png" alt="VNEconomics" className="w-5 h-5 object-contain rounded" />
                <span>Tran Thanh Tung, MBA • VNEconomics Ecosystem</span>
              </div>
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
            <div className="flex items-center space-x-4">
              <button
                onClick={() => onBackToAbout && onBackToAbout()}
                className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-semibold cursor-pointer"
              >
                {isEn ? 'About Platform' : 'Trang Giới Thiệu'}
              </button>
              <button
                onClick={() => onStartPractice && onStartPractice()}
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
              >
                {isEn ? 'Back to Practice' : 'Quay lại phòng luyện'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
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
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Creative Commons Attribution 4.0 International (CC BY 4.0)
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
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Creative Commons Ghi công 4.0 Quốc tế (CC BY 4.0)
                  </a>
                  .
                </>
              )}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
