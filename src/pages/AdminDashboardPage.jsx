import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  Flame,
  Globe,
  Layers,
  Lightbulb,
  Lock,
  LogIn,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  TrendingUp,
  Users,
  BookOpen,
  FileText
} from 'lucide-react';
import { useTranslation } from '../i18n/index.js';
import { getTheme, toggleTheme, subscribeTheme } from '../utils/themeService';
import { GA_MEASUREMENT_ID, getGA4Status } from '../services/analyticsService';
import {
  verifyAdminAccess,
  fetchAdminAnalyticsSummary,
  cleanupOldAnalyticsEvents,
  getSavedLookerEmbedUrl,
  saveLookerEmbedUrl,
  getFeatureDisplayName,
  buildProductInsights,
  exportAnalyticsCsv
} from '../services/adminAnalyticsService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const RANGE_OPTIONS = [
  { days: 7, labelEn: '7 Days', labelVi: '7 ngày' },
  { days: 14, labelEn: '14 Days', labelVi: '14 ngày' },
  { days: 30, labelEn: '30 Days', labelVi: '30 ngày' },
  { days: 90, labelEn: '90 Days', labelVi: '90 ngày' }
];

function formatNumber(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function formatRelativeTime(isoString, isEn) {
  if (!isoString) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return isEn ? `${diffSec}s ago` : `${diffSec} giây trước`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isEn ? `${diffMin}m ago` : `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isEn ? `${diffHr}h ago` : `${diffHr} giờ trước`;
  const diffDay = Math.floor(diffHr / 24);
  return isEn ? `${diffDay}d ago` : `${diffDay} ngày trước`;
}

export default function AdminDashboardPage({
  currentUser,
  onOpenAuth,
  onBackToApp
}) {
  const { language, setLanguage } = useTranslation();
  const isEn = language === 'en';
  const [currentTheme, setCurrentTheme] = useState(() => getTheme());
  const isDark = currentTheme === 'dark';

  const [authState, setAuthState] = useState({
    checking: true,
    isAdmin: false,
    schemaReady: true,
    reason: ''
  });

  const [days, setDays] = useState(30);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'features' | 'ga4' | 'setup'
  const [summary, setSummary] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [featureSearch, setFeatureSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [lookerInput, setLookerInput] = useState(() => getSavedLookerEmbedUrl());
  const [savedLookerUrl, setSavedLookerUrl] = useState(() => getSavedLookerEmbedUrl());
  const [copiedId, setCopiedId] = useState('');
  const [cleanupStatus, setCleanupStatus] = useState('');
  const [isCleaning, setIsCleaning] = useState(false);

  const gaStatus = useMemo(() => getGA4Status(), [summary, activeTab]);

  useEffect(() => {
    const unsubscribe = subscribeTheme((newTheme) => setCurrentTheme(newTheme));
    return unsubscribe;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadSummary = useCallback(async (lookbackDays) => {
    setLoadingData(true);
    setFetchError(null);
    const { data, error } = await fetchAdminAnalyticsSummary(lookbackDays);
    if (error) {
      setFetchError(error);
      setSummary(null);
    } else {
      setSummary(data);
    }
    setLoadingData(false);
  }, []);

  const checkAccessAndLoad = useCallback(async () => {
    setAuthState((prev) => ({ ...prev, checking: true }));
    const res = await verifyAdminAccess(currentUser);
    setAuthState({
      checking: false,
      isAdmin: res.isAdmin,
      schemaReady: res.schemaReady,
      reason: res.reason
    });

    if (res.isAdmin && res.schemaReady) {
      await loadSummary(days);
    } else if (res.isAdmin && !res.schemaReady) {
      setFetchError('SCHEMA_NOT_DEPLOYED');
    }
  }, [currentUser, days, loadSummary]);

  useEffect(() => {
    checkAccessAndLoad();
  }, [checkAccessAndLoad]);

  const handleRangeChange = (nextDays) => {
    setDays(nextDays);
    if (authState.isAdmin && authState.schemaReady) {
      loadSummary(nextDays);
    }
  };

  const handleCopyText = (text, id) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch (e) {}
  };

  const handleSaveLooker = (e) => {
    e.preventDefault();
    saveLookerEmbedUrl(lookerInput);
    setSavedLookerUrl(lookerInput.trim());
  };

  const handleCleanup = async () => {
    const confirmMsg = isEn
      ? 'Delete raw telemetry events older than 90 days? Aggregated recent metrics will remain intact.'
      : 'Xóa các bản ghi sự kiện thô cũ hơn 90 ngày? Dữ liệu trong 90 ngày gần nhất sẽ được giữ nguyên.';
    if (!window.confirm(confirmMsg)) return;
    setIsCleaning(true);
    setCleanupStatus('');
    const { deletedCount, error } = await cleanupOldAnalyticsEvents(90);
    setIsCleaning(false);
    if (error) {
      setCleanupStatus(isEn ? `Cleanup failed: ${error}` : `Dọn dẹp thất bại: ${error}`);
    } else {
      setCleanupStatus(
        isEn
          ? `Cleaned up ${deletedCount} old event rows.`
          : `Đã dọn dẹp ${deletedCount} dòng sự kiện cũ.`
      );
      loadSummary(days);
    }
  };

  const insights = useMemo(() => buildProductInsights(summary, isEn), [summary, isEn]);

  const filteredFeatures = useMemo(() => {
    const list = summary?.top_features || [];
    return list.filter((row) => {
      if (categoryFilter !== 'all' && row.category !== categoryFilter) return false;
      if (featureSearch.trim()) {
        const q = featureSearch.trim().toLowerCase();
        const label = getFeatureDisplayName(row.feature_key, isEn).toLowerCase();
        return row.feature_key.toLowerCase().includes(q) || label.includes(q);
      }
      return true;
    });
  }, [summary, categoryFilter, featureSearch, isEn]);

  // --- Chart.js Configurations ---
  const chartTextColor = isDark ? '#cbd5e1' : '#475569';
  const chartGridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.2)';

  const trendChartData = useMemo(() => {
    const rows = summary?.daily_trend || [];
    return {
      labels: rows.map((r) => r.date.slice(5)),
      datasets: [
        {
          label: isEn ? 'Unique Visitors' : 'Người dùng duy nhất',
          data: rows.map((r) => Number(r.unique_visitors || 0)),
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.14)',
          fill: true,
          tension: 0.35,
          pointRadius: 3
        },
        {
          label: isEn ? 'Total Interactions' : 'Tổng lượt tương tác',
          data: rows.map((r) => Number(r.total_events || 0)),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          fill: false,
          tension: 0.35,
          pointRadius: 2.5
        },
        {
          label: isEn ? 'Submissions' : 'Bài nộp Writing',
          data: rows.map((r) => Number(r.submissions || 0)),
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.12)',
          fill: false,
          tension: 0.35,
          pointRadius: 2.5
        }
      ]
    };
  }, [summary, isEn]);

  const topFeaturesChartData = useMemo(() => {
    const top12 = (summary?.top_features || []).slice(0, 12);
    return {
      labels: top12.map((f) => getFeatureDisplayName(f.feature_key, isEn)),
      datasets: [
        {
          label: isEn ? 'Interactions' : 'Lượt tương tác',
          data: top12.map((f) => Number(f.interactions || 0)),
          backgroundColor: 'rgba(79, 70, 229, 0.85)',
          borderRadius: 6
        },
        {
          label: isEn ? 'Unique Users' : 'Người dùng duy nhất',
          data: top12.map((f) => Number(f.unique_users || 0)),
          backgroundColor: 'rgba(16, 185, 129, 0.85)',
          borderRadius: 6
        }
      ]
    };
  }, [summary, isEn]);

  const skillChartData = useMemo(() => {
    const skills = summary?.skill_breakdown || [];
    const colorMap = {
      writing: '#4f46e5',
      reading: '#0ea5e9',
      listening: '#10b981',
      speaking: '#f59e0b'
    };
    return {
      labels: skills.map((s) => getFeatureDisplayName(s.skill, isEn)),
      datasets: [
        {
          data: skills.map((s) => Number(s.interactions || 0)),
          backgroundColor: skills.map((s) => colorMap[s.skill] || '#64748b'),
          borderWidth: 0
        }
      ]
    };
  }, [summary, isEn]);

  const hourlyChartData = useMemo(() => {
    const hours = summary?.hourly_distribution || [];
    return {
      labels: hours.map((h) => `${String(h.hour).padStart(2, '0')}h`),
      datasets: [
        {
          label: isEn ? 'Events (GMT+7)' : 'Lượt tương tác (GMT+7)',
          data: hours.map((h) => Number(h.events || 0)),
          backgroundColor: 'rgba(99, 102, 241, 0.78)',
          borderRadius: 4
        }
      ]
    };
  }, [summary, isEn]);

  const commonAxisOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: chartTextColor, font: { size: 11, weight: '600' } }
      }
    },
    scales: {
      x: { ticks: { color: chartTextColor, font: { size: 11 } }, grid: { color: chartGridColor } },
      y: { beginAtZero: true, ticks: { color: chartTextColor, font: { size: 11 } }, grid: { color: chartGridColor } }
    }
  };

  // --- Shared Top Header ---
  const renderHeader = () => (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Back to Studio' : 'Về trang luyện tập'}</span>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                {isEn ? 'Admin Analytics Dashboard' : 'Bảng điều khiển Admin Analytics'}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                {isEn
                  ? `Supabase Realtime Telemetry + GA4 (${GA_MEASUREMENT_ID})`
                  : `Đo lường Thời gian thực Supabase + GA4 (${GA_MEASUREMENT_ID})`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {authState.isAdmin && summary && (
            <button
              onClick={() => exportAnalyticsCsv(summary, isEn)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
              title={isEn ? 'Export CSV report' : 'Xuất báo cáo CSV'}
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          )}
          <a
            href="https://analytics.google.com/analytics/web/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 hover:bg-amber-100 transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>GA4</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
          <button
            onClick={() => setLanguage(isEn ? 'vi' : 'en')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={isEn ? 'Switch language' : 'Đổi ngôn ngữ'}
          >
            {isEn ? 'EN' : 'VI'}
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={isEn ? 'Toggle theme' : 'Đổi giao diện Sáng/Tối'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );

  // --- Gate 1: Checking Auth ---
  if (authState.checking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {renderHeader()}
        <div className="max-w-md mx-auto mt-24 p-8 text-center">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            {isEn ? 'Verifying administrator permissions...' : 'Đang xác thực quyền Quản trị viên...'}
          </p>
        </div>
      </div>
    );
  }

  // --- Gate 2: Not Signed In ---
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {renderHeader()}
        <div className="max-w-lg mx-auto mt-20 px-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm text-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
              {isEn ? 'Administrator Sign-In Required' : 'Yêu cầu Đăng nhập Quản trị viên'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              {isEn
                ? 'This dashboard is protected by Supabase Row-Level Security (RLS). Please sign in with an authorized administrator email to view user analytics and feature telemetry.'
                : 'Trang thống kê này được bảo vệ bởi Supabase Row-Level Security (RLS). Vui lòng đăng nhập bằng tài khoản email Admin được cấp quyền để xem dữ liệu người dùng.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onOpenAuth}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{isEn ? 'Sign In with Supabase' : 'Đăng nhập Tài khoản Admin'}</span>
              </button>
              <button
                onClick={onBackToApp}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isEn ? 'Return to App' : 'Quay lại ứng dụng'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Gate 3: Signed In, But Not Admin ---
  if (!authState.isAdmin) {
    const grantSql = `INSERT INTO public.admin_users (email, role, note)\nVALUES ('${currentUser.email}', 'admin', 'Authorized Admin')\nON CONFLICT (email) DO NOTHING;`;
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {renderHeader()}
        <div className="max-w-xl mx-auto mt-16 px-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Access Denied (403 Forbidden)' : 'Không có quyền truy cập (403)'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn ? 'Signed in as:' : 'Đang đăng nhập với:'}{' '}
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{currentUser.email}</span>
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
              {isEn
                ? 'Your account is not listed in the authorized admin_users table. If you are the project owner, run the SQL snippet below in Supabase SQL Editor to grant admin access:'
                : 'Tài khoản của bạn chưa có trong bảng danh sách admin_users. Nếu bạn là chủ sở hữu dự án, hãy chạy đoạn SQL dưới đây trong Supabase SQL Editor để cấp quyền Admin:'}
            </p>
            <div className="relative bg-slate-900 text-emerald-300 font-mono text-xs p-4 rounded-xl overflow-x-auto mb-5">
              <pre>{grantSql}</pre>
              <button
                onClick={() => handleCopyText(grantSql, 'grant')}
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-sans font-semibold cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedId === 'grant' ? (isEn ? 'Copied' : 'Đã sao chép') : (isEn ? 'Copy' : 'Sao chép')}</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={checkAccessAndLoad}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Re-check Permission' : 'Kiểm tra lại quyền'}</span>
              </button>
              <button
                onClick={onBackToApp}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isEn ? 'Back to Studio' : 'Về trang luyện tập'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const kpis = summary?.kpis || {};
  const addAdminSql = `INSERT INTO public.admin_users (email, role, note)\nVALUES ('your-admin-email@example.com', 'admin', 'Co-Admin')\nON CONFLICT (email) DO NOTHING;`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {renderHeader()}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top Control Bar: Admin Badge, Tabs, Date Range */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'overview', icon: TrendingUp, en: 'Overview & Users', vi: 'Tổng quan & Người dùng' },
              { id: 'features', icon: Layers, en: 'Features & Insights', vi: 'Tính năng & Cải thiện' },
              { id: 'ga4', icon: Activity, en: 'GA4 & Live Feed', vi: 'GA4 & Luồng trực tiếp' },
              { id: 'setup', icon: Database, en: 'Data & Setup', vi: 'Dữ liệu & Cài đặt' }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isEn ? tab.en : tab.vi}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="truncate max-w-[160px]">{currentUser.email}</span>
            </span>

            <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  onClick={() => handleRangeChange(opt.days)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    days === opt.days
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {isEn ? opt.labelEn : opt.labelVi}
                </button>
              ))}
            </div>

            <button
              onClick={() => loadSummary(days)}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
            </button>
          </div>
        </div>

        {/* Schema Missing Banner */}
        {fetchError === 'SCHEMA_NOT_DEPLOYED' && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <Database className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <h3 className="text-base font-extrabold text-amber-900 dark:text-amber-200">
                  {isEn
                    ? 'One-Time Supabase SQL Setup Needed'
                    : 'Cần chạy file SQL khởi tạo 1 lần trên Supabase'}
                </h3>
                <p className="text-sm text-amber-800 dark:text-amber-300/90 leading-relaxed">
                  {isEn
                    ? 'Your frontend dual-tracking and GA4 are already active! To store and aggregate real-time metrics inside this Admin Dashboard, copy and run the file supabase_admin_analytics.sql inside Supabase Dashboard → SQL Editor → Run, then click Refresh.'
                    : 'Hệ thống đo lường song song (GA4 + Frontend) đã sẵn sàng! Để lưu trữ và tổng hợp biểu đồ thời gian thực ngay trong trang Admin này, hãy mở file supabase_admin_analytics.sql trong thư mục gốc dự án, dán vào Supabase Dashboard → SQL Editor → Run, sau đó bấm Làm mới.'}
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={checkAccessAndLoad}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'I ran the SQL — Verify Now' : 'Tôi đã chạy SQL — Kiểm tra ngay'}</span>
                  </button>
                  <a
                    href="https://supabase.com/dashboard/project/cgbqodjgkswcpoawzejl/sql/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-bold"
                  >
                    <span>{isEn ? 'Open Supabase SQL Editor' : 'Mở Supabase SQL Editor'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Generic Error Banner */}
        {fetchError && fetchError !== 'SCHEMA_NOT_DEPLOYED' && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl p-4 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {isEn ? `Failed to load analytics: ${fetchError}` : `Không thể tải dữ liệu thống kê: ${fetchError}`}
          </div>
        )}

        {/* TAB 1: OVERVIEW & USERS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 6 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                {
                  icon: Users,
                  color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/70 dark:text-indigo-400',
                  label: isEn ? 'Registered Users' : 'Tài khoản đăng ký',
                  value: formatNumber(kpis.total_registered_users),
                  sub: isEn
                    ? `+${formatNumber(kpis.new_users_period)} in ${days}d`
                    : `+${formatNumber(kpis.new_users_period)} trong ${days} ngày`
                },
                {
                  icon: Globe,
                  color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/70 dark:text-sky-400',
                  label: isEn ? `Unique Visitors (${days}d)` : `Người dùng (${days} ngày)`,
                  value: formatNumber(kpis.unique_visitors_period),
                  sub: isEn
                    ? `${formatNumber(kpis.logged_in_active_users)} signed-in`
                    : `${formatNumber(kpis.logged_in_active_users)} đã đăng nhập`
                },
                {
                  icon: Flame,
                  color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/70 dark:text-amber-400',
                  label: 'DAU / WAU / MAU',
                  value: `${formatNumber(kpis.dau_today)} / ${formatNumber(kpis.wau_7d)}`,
                  sub: `MAU (30d): ${formatNumber(kpis.mau_30d)}`
                },
                {
                  icon: Activity,
                  color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 dark:text-emerald-400',
                  label: isEn ? `Interactions (${days}d)` : `Tương tác (${days} ngày)`,
                  value: formatNumber(kpis.total_events_period),
                  sub: isEn ? 'Clicks, studios & actions' : 'Lượt mở tính năng & hành động'
                },
                {
                  icon: FileText,
                  color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/70 dark:text-violet-400',
                  label: isEn ? 'Writing Submissions' : 'Bài luận đã nộp',
                  value: formatNumber(kpis.total_submissions),
                  sub: isEn
                    ? `+${formatNumber(kpis.submissions_period)} in ${days}d`
                    : `+${formatNumber(kpis.submissions_period)} trong ${days} ngày`
                },
                {
                  icon: BookOpen,
                  color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/70 dark:text-rose-400',
                  label: isEn ? 'Vocab & Custom Tasks' : 'Từ vựng & Đề tự tạo',
                  value: formatNumber(kpis.total_vocab_saved),
                  sub: isEn
                    ? `${formatNumber(kpis.total_custom_tasks)} custom tasks`
                    : `${formatNumber(kpis.total_custom_tasks)} đề cộng đồng/cá nhân`
                }
              ].map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{card.label}</span>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {card.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">{card.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Daily Activity Trend + 4-Skill Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isEn ? `Daily User & Engagement Trend (${days} Days)` : `Xu hướng Người dùng & Tương tác (${days} ngày)`}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? 'Unique visitors, total feature events, and writing submissions per day' : 'Số người dùng duy nhất, tổng lượt tương tác và bài nộp theo ngày'}
                    </p>
                  </div>
                </div>
                <div className="h-72">
                  <Line data={trendChartData} options={commonAxisOptions} />
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                  {isEn ? '4-Skill Usage Share' : 'Tỷ trọng 4 Kỹ năng IELTS'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  {isEn ? 'Writing, Reading, Listening & Speaking' : 'Phân bổ lượt truy cập 4 phòng luyện chính'}
                </p>
                <div className="h-56 flex items-center justify-center">
                  {(summary?.skill_breakdown || []).length > 0 ? (
                    <Doughnut
                      data={skillChartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '62%',
                        plugins: {
                          legend: {
                            position: 'bottom',
                            labels: { color: chartTextColor, font: { size: 11, weight: '600' }, boxWidth: 12 }
                          }
                        }
                      }}
                    />
                  ) : (
                    <p className="text-xs text-slate-400">{isEn ? 'No skill events yet' : 'Chưa có dữ liệu kỹ năng'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Peak Study Hours + Device & Language Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                  {isEn ? 'Peak Study Hours (GMT+7)' : 'Khung giờ học tập cao điểm (GMT+7)'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  {isEn ? 'Best time windows for releasing new content or scheduling maintenance' : 'Giúp chọn thời điểm đăng nội dung mới hoặc bảo trì ít ảnh hưởng nhất'}
                </p>
                <div className="h-56">
                  <Bar data={hourlyChartData} options={commonAxisOptions} />
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
                    {isEn ? 'Device Breakdown' : 'Phân bổ Thiết bị'}
                  </h3>
                  <div className="space-y-2.5">
                    {(summary?.device_breakdown || []).map((d) => {
                      const total = (summary?.device_breakdown || []).reduce((a, b) => a + Number(b.sessions || 0), 0) || 1;
                      const pct = Math.round((Number(d.sessions || 0) / total) * 100);
                      const DevIcon = d.device === 'mobile' ? Smartphone : d.device === 'tablet' ? Tablet : Monitor;
                      return (
                        <div key={d.device} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="inline-flex items-center gap-1.5 capitalize text-slate-700 dark:text-slate-300">
                              <DevIcon className="w-3.5 h-3.5 text-indigo-500" />
                              {d.device}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {formatNumber(d.sessions)} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                    {(summary?.device_breakdown || []).length === 0 && (
                      <p className="text-xs text-slate-400">{isEn ? 'No device data yet' : 'Chưa có dữ liệu thiết bị'}</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
                    {isEn ? 'UI Language Preference' : 'Ngôn ngữ Giao diện'}
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(summary?.language_breakdown || []).map((l) => (
                      <div
                        key={l.language}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-800/50"
                      >
                        <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                          {l.language === 'en' ? 'English (EN)' : 'Tiếng Việt (VI)'}
                        </div>
                        <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {formatNumber(l.sessions)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatNumber(l.events)} {isEn ? 'events' : 'lượt'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FEATURES & PRODUCT IMPROVEMENT INSIGHTS */}
        {activeTab === 'features' && (
          <div className="space-y-6">
            {/* Automated Product Insights */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {isEn ? 'Actionable Product & Upgrade Insights' : 'Gợi ý Cải thiện & Nâng cấp Sản phẩm'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'Automatically synthesized from real user interaction patterns' : 'Tự động phân tích từ hành vi tương tác thực tế của người học'}
                  </p>
                </div>
              </div>
              {insights.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {insights.map((ins, i) => {
                    const badgeStyle =
                      ins.type === 'star'
                        ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : ins.type === 'opportunity'
                        ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30'
                        : ins.type === 'warning'
                        ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30'
                        : 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/30';
                    return (
                      <div key={i} className={`rounded-xl border p-4 ${badgeStyle}`}>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span>{ins.title}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ins.description}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {isEn ? 'Collect more user events to generate automated product insights.' : 'Cần thêm dữ liệu tương tác để hệ thống tự động tổng hợp gợi ý cải thiện.'}
                </p>
              )}
            </div>

            {/* Top 12 Features Horizontal Bar Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                {isEn ? 'Top 12 Most-Interacted Features' : 'Top 12 Tính năng được tương tác nhiều nhất'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                {isEn ? 'Comparison of total interactions vs. unique visitors per feature' : 'So sánh tổng lượt tương tác và số người dùng duy nhất trên từng tính năng'}
              </p>
              <div className="h-96">
                <Bar
                  data={topFeaturesChartData}
                  options={{
                    ...commonAxisOptions,
                    indexAxis: 'y'
                  }}
                />
              </div>
            </div>

            {/* Full Feature Engagement Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Feature Engagement Leaderboard' : 'Bảng xếp hạng Chi tiết Tính năng'}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={featureSearch}
                      onChange={(e) => setFeatureSearch(e.target.value)}
                      placeholder={isEn ? 'Search features...' : 'Tìm tính năng...'}
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold focus:outline-none"
                  >
                    <option value="all">{isEn ? 'All Categories' : 'Tất cả nhóm'}</option>
                    <option value="skill">{isEn ? '4 IELTS Skills' : '4 Kỹ năng IELTS'}</option>
                    <option value="studio">{isEn ? 'Practice Studios' : 'Phòng luyện Studio'}</option>
                    <option value="submission">{isEn ? 'Submissions & AI' : 'Nộp bài & Chấm AI'}</option>
                    <option value="navigation">{isEn ? 'Navigation / Pages' : 'Trang & Điều hướng'}</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">{isEn ? 'Feature' : 'Tính năng'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Category' : 'Phân loại'}</th>
                      <th className="py-2.5 px-3 text-right">{isEn ? 'Interactions' : 'Lượt tương tác'}</th>
                      <th className="py-2.5 px-3 text-right">{isEn ? 'Unique Users' : 'Người dùng'}</th>
                      <th className="py-2.5 px-3 text-right">{isEn ? 'Avg / User' : 'TB / Người'}</th>
                      <th className="py-2.5 px-3 text-right">{isEn ? 'Last Used' : 'Gần nhất'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {filteredFeatures.map((row, idx) => {
                      const avgPerUser = row.unique_users ? (row.interactions / row.unique_users).toFixed(1) : '0.0';
                      return (
                        <tr key={row.feature_key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {getFeatureDisplayName(row.feature_key, isEn)}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">{row.feature_key}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {row.category}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                            {formatNumber(row.interactions)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-semibold text-slate-700 dark:text-slate-300">
                            {formatNumber(row.unique_users)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-500 dark:text-slate-400">
                            {avgPerUser}x
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatRelativeTime(row.last_used_at, isEn)}
                          </td>
                        </tr>
                      );
                    })}
                    {filteredFeatures.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          {isEn ? 'No matching feature interactions recorded in this period.' : 'Chưa có lượt tương tác nào khớp bộ lọc trong giai đoạn này.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GA4 INTEGRATION & LIVE FEED */}
        {activeTab === 'ga4' && (
          <div className="space-y-6">
            {/* GA4 Live Verification & Quick Links */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-amber-500" />
                    <span>{isEn ? 'Google Analytics 4 (GA4) Dual-Tracking Hub' : 'Trung tâm Kết nối Google Analytics 4 (GA4)'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Every skill switch, studio modal open, and essay submission fires simultaneously to GA4 and Supabase.'
                      : 'Mọi thao tác chuyển kỹ năng, mở phòng luyện và nộp bài đều được gửi song song lên cả GA4 và Supabase.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    gaStatus.gtagLoaded
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{gaStatus.measurementId}</span>
                  </span>
                  <a
                    href="https://analytics.google.com/analytics/web/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    <span>{isEn ? 'Open GA4 Console' : 'Mở Google Analytics'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-800/40">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">
                    {isEn ? 'Tracked GA4 Events' : 'Các sự kiện gửi lên GA4'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 font-mono text-[11px] leading-relaxed">
                    page_view, session_start, skill_switch, modal_open, submit_essay, ai_grade_writing, feature_action
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-800/40">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">
                    {isEn ? 'gtag.js Browser Status' : 'Trạng thái gtag.js trên trình duyệt'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    {gaStatus.gtagLoaded
                      ? (isEn ? `Active (${gaStatus.dataLayerEvents} dataLayer entries)` : `Đang hoạt động (${gaStatus.dataLayerEvents} bản ghi dataLayer)`)
                      : (isEn ? 'Blocked by AdBlocker or offline' : 'Đang bị chặn bởi AdBlocker hoặc ngoại tuyến')}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50 dark:bg-slate-800/40">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">
                    {isEn ? 'Why Dual-Track?' : 'Lợi ích khi kết hợp cả hai'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    {isEn
                      ? 'GA4 handles SEO, geography & acquisition; Supabase gives instant 0-delay product metrics & bypasses ad-blockers.'
                      : 'GA4 mạnh về nguồn traffic, SEO & địa lý; Supabase cho số liệu tức thì (0 độ trễ) và không bị AdBlocker chặn.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Looker Studio (GA4) Optional Embed */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Embed Google Looker Studio (GA4 Report)' : 'Nhúng Báo cáo Google Looker Studio (Từ GA4)'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn
                    ? 'Optional: Connect your GA4 property to Looker Studio, enable Embed URL, and paste it below to view full GA4 acquisition & geo charts right here.'
                    : 'Tùy chọn: Kết nối GA4 với Google Looker Studio, bật Embed URL rồi dán vào đây để xem trực tiếp biểu đồ nguồn truy cập & quốc gia từ GA4 ngay trên trang Admin.'}
                </p>
              </div>
              <form onSubmit={handleSaveLooker} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={lookerInput}
                  onChange={(e) => setLookerInput(e.target.value)}
                  placeholder="https://lookerstudio.google.com/embed/reporting/..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isEn ? 'Save Embed URL' : 'Lưu link nhúng'}
                </button>
              </form>
              {savedLookerUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 h-[520px]">
                  <iframe
                    src={savedLookerUrl}
                    title="GA4 Looker Studio Report"
                    className="w-full h-full border-0"
                    allowFullScreen
                    sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                  />
                </div>
              )}
            </div>

            {/* Live Recent Events Stream */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  <span>{isEn ? 'Live Recent Interactions (Latest 25)' : 'Luồng Tương tác Gần nhất (25 sự kiện)'}</span>
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3">{isEn ? 'Time' : 'Thời gian'}</th>
                      <th className="py-2 px-3">{isEn ? 'Event' : 'Sự kiện'}</th>
                      <th className="py-2 px-3">{isEn ? 'Feature' : 'Tính năng'}</th>
                      <th className="py-2 px-3">{isEn ? 'Path' : 'Đường dẫn'}</th>
                      <th className="py-2 px-3">{isEn ? 'User' : 'Người dùng'}</th>
                      <th className="py-2 px-3">{isEn ? 'Device / Lang' : 'Thiết bị / Ngôn ngữ'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {(summary?.recent_events || []).map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{formatRelativeTime(ev.created_at, isEn)}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{ev.event_name}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">
                          {getFeatureDisplayName(ev.feature_key, isEn)}
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{ev.page_path}</td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ev.is_logged_in
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}>
                            {ev.is_logged_in ? (isEn ? 'Member' : 'Thành viên') : (isEn ? 'Guest' : 'Khách')}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-500 uppercase text-[11px]">
                          {ev.device_type} · {ev.language}
                        </td>
                      </tr>
                    ))}
                    {(summary?.recent_events || []).length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          {isEn ? 'No events recorded yet.' : 'Chưa có sự kiện nào được ghi nhận.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DATA HYGIENE & ADMIN SETUP */}
        {activeTab === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Supabase Free Tier Storage Guard' : 'Bảo vệ Dung lượng Supabase Free Tier'}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'Telemetry events are compact (< 2 KB) and aggregated server-side via Postgres RPC to minimize bandwidth. Periodically prune raw events older than 90 days to keep your database ultra-fast.'
                  : 'Mỗi sự kiện telemetry được giới hạn nhỏ gọn (< 2 KB) và tổng hợp trực tiếp trên máy chủ Postgres qua RPC để tiết kiệm 99% băng thông. Bạn có thể dọn dẹp dữ liệu thô cũ hơn 90 ngày định kỳ.'}
              </p>
              <button
                onClick={handleCleanup}
                disabled={isCleaning}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {isCleaning
                    ? (isEn ? 'Cleaning...' : 'Đang dọn dẹp...')
                    : (isEn ? 'Prune Events Older Than 90 Days' : 'Dọn dẹp sự kiện cũ hơn 90 ngày')}
                </span>
              </button>
              {cleanupStatus && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{cleanupStatus}</p>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Add Another Admin Email' : 'Thêm Email Quản trị viên mới'}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'Run this SQL command in Supabase SQL Editor to authorize an additional team member to view /admin:'
                  : 'Chạy câu lệnh SQL sau trong Supabase SQL Editor để cấp quyền xem trang /admin cho thành viên khác:'}
              </p>
              <div className="relative bg-slate-900 text-emerald-300 font-mono text-xs p-4 rounded-xl overflow-x-auto">
                <pre>{addAdminSql}</pre>
                <button
                  onClick={() => handleCopyText(addAdminSql, 'addAdmin')}
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-sans font-semibold cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedId === 'addAdmin' ? (isEn ? 'Copied' : 'Đã sao chép') : (isEn ? 'Copy' : 'Sao chép')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
