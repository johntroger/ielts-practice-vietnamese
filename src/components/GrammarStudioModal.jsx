import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Landmark,
  RefreshCw,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Menu,
  Flame,
  CheckCircle2,
  Share2,
  Check,
  ArrowUpRight,
  Stethoscope,
  Zap,
  BookOpen
} from 'lucide-react';
import { recordAttempt, applySmartFilterAndSort } from '../services/ratingPopularityService';
import { IELTS_GRAMMAR_PACK } from '../data/vocabGrammarSpellingData';
import { GRAMMAR_CLINIC_CASES } from '../data/grammarClinicData';
import { fetchPublicVocabGrammarItems } from '../services/dataSyncService';
import { useTranslation } from '../i18n';
import { getLocalizedGrammarItem } from '../utils/vocabLocalization';
import { safeSetRaw } from '../utils/storageService.js';

import GrammarStudioSidebar from './grammarStudio/GrammarStudioSidebar';
import GrammarArchitectureStage from './vocabStudio/GrammarArchitectureStage';
import GrammarErrorClinicView from './grammarStudio/GrammarErrorClinicView';
import GrammarDiagnosticView from './grammarStudio/GrammarDiagnosticView';
import GrammarHandbookView from './grammarStudio/GrammarHandbookView';
import HeadingInfoTip from './common/HeadingInfoTip';

const VALID_VIEWS = ['curriculum', 'clinic', 'diagnostic', 'handbook'];

function resolveInitialView(initialOptions) {
  if (initialOptions?.view && VALID_VIEWS.includes(initialOptions.view)) {
    return initialOptions.view;
  }
  if (typeof window !== 'undefined') {
    const viewParam = new URLSearchParams(window.location.search).get('view');
    if (viewParam && VALID_VIEWS.includes(viewParam)) {
      return viewParam;
    }
  }
  return 'curriculum';
}

export default function GrammarStudioModal({
  isOpen,
  onClose,
  onSaveToNotebook,
  currentUser,
  masteredIds = [],
  onToggleMastered,
  onOpenAuth,
  onOpenVocabStudio,
  initialOptions
}) {
  const { isEn } = useTranslation();

  // 4-Pillar Active View: 'curriculum' | 'clinic' | 'diagnostic' | 'handbook'
  const [activeView, setActiveView] = useState(() => resolveInitialView(initialOptions));

  // Sync activeView when external deep-link initialOptions change
  useEffect(() => {
    if (initialOptions?.view && VALID_VIEWS.includes(initialOptions.view)) {
      setActiveView(initialOptions.view);
    }
  }, [initialOptions?.view]);

  // Focus Mode (Alt+Z): Collapses left sidebar on desktop for distraction-free full-width study
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('ielts_grammar_sidebar_collapsed') === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        safeSetRaw('ielts_grammar_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        toggleSidebarCollapsed();
      } else if (e.key === 'Escape') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          onClose?.();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Mobile Sidebar Slide-over State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Curriculum Filters
  const [selectedBandTier, setSelectedBandTier] = useState(() => {
    const band = initialOptions?.band;
    if (['all', 'band-5.5', 'band-6', 'band-7'].includes(band)) return band;
    return 'all';
  });

  const [selectedSource, setSelectedSource] = useState(() => {
    const src = initialOptions?.source;
    if (['all', 'core', 'collins', 'expansion'].includes(src)) return src;
    return 'all';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyWeak, setOnlyWeak] = useState(false);

  // Persistent Weak Queue: tracks recently missed grammar units/cases until answered correctly
  const [weakIds, setWeakIds] = useState(() => {
    try {
      const saved = localStorage.getItem('ielts_grammar_weak_queue_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  // Mastered Items Visibility Toggle
  const [hideMastered, setHideMastered] = useState(() => {
    try {
      const saved = localStorage.getItem('ielts_hide_mastered_grammar');
      return saved !== null ? JSON.parse(saved) : false;
    } catch (e) {
      return false;
    }
  });

  const handleToggleHideMastered = (val) => {
    setHideMastered(val);
    try {
      safeSetRaw('ielts_hide_mastered_grammar', JSON.stringify(val));
    } catch (e) {}
  };

  // Gamification Streak & Sync State
  const [streak, setStreak] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCopiedUrl, setIsCopiedUrl] = useState(false);

  // Grammar Bank State (Built-in + Collins 20 Units + Custom/Cloud)
  const [rawGrammarList, setRawGrammarList] = useState(() => {
    try {
      const saved = localStorage.getItem('ielts_custom_grammar_drills_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const builtInIds = new Set(IELTS_GRAMMAR_PACK.map(g => g.id));
          const customItems = parsed.filter(g => !builtInIds.has(g.id));
          return [...IELTS_GRAMMAR_PACK, ...customItems];
        }
      }
    } catch (e) {}
    return IELTS_GRAMMAR_PACK;
  });

  // Self-healing: ensure all built-in grammar units are present
  useEffect(() => {
    if (rawGrammarList.length < IELTS_GRAMMAR_PACK.length) {
      const existingIds = new Set(rawGrammarList.map(g => g.id));
      const missing = IELTS_GRAMMAR_PACK.filter(g => !existingIds.has(g.id));
      if (missing.length > 0) {
        setRawGrammarList(prev => [...prev, ...missing]);
      }
    }
  }, [rawGrammarList.length]);

  const filteredGrammarList = useMemo(() => {
    let list = rawGrammarList;

    if (selectedSource === 'collins') {
      list = list.filter(item => item.id?.startsWith('gr-col-'));
    } else if (selectedSource === 'expansion') {
      list = list.filter(item => item.id?.startsWith('gr-exp-'));
    } else if (selectedSource === 'core') {
      list = list.filter(item => !item.id?.startsWith('gr-col-') && !item.id?.startsWith('gr-exp-'));
    }

    if (selectedBandTier === 'band-5.5') {
      list = list.filter(item => item.bandLevel === '5.5' || item.bandLevel === '6.0' || item.bandTarget?.includes('5.5'));
    } else if (selectedBandTier === 'band-6') {
      list = list.filter(item => item.bandLevel === '6.0' || item.bandLevel === '6.5' || item.bandTarget?.includes('6.'));
    } else if (selectedBandTier === 'band-7') {
      list = list.filter(item => item.bandLevel === '7.0' || item.bandLevel === '7.5' || item.bandTarget?.includes('7.'));
    }

    if (onlyWeak) {
      const weakSet = new Set(weakIds);
      list = list.filter(item => weakSet.has(item.id));
    }

    return applySmartFilterAndSort(list, {
      searchQuery,
      masteredIds,
      hideMastered: hideMastered && currentUser && !onlyWeak
    });
  }, [rawGrammarList, selectedSource, selectedBandTier, onlyWeak, weakIds, searchQuery, hideMastered, currentUser, masteredIds]);

  const localizedGrammarList = useMemo(() => {
    if (!isEn) return filteredGrammarList;
    return filteredGrammarList.map(item => getLocalizedGrammarItem(item, true));
  }, [filteredGrammarList, isEn]);

  const [currentGrammarIdx, setCurrentGrammarIdx] = useState(0);
  const [pendingJumpUnitId, setPendingJumpUnitId] = useState(null);

  // Sync deep-link initial rule ID (?rule=gr-col-u1)
  useEffect(() => {
    if (!initialOptions?.rule || localizedGrammarList.length === 0) return;
    const foundIdx = localizedGrammarList.findIndex(item => item.id === initialOptions.rule);
    if (foundIdx >= 0) {
      setCurrentGrammarIdx(foundIdx);
    }
  }, [initialOptions?.rule, localizedGrammarList.length]);

  // Execute pending jump after resetting filters
  useEffect(() => {
    if (!pendingJumpUnitId) return;
    const idx = localizedGrammarList.findIndex(item => item.id === pendingJumpUnitId);
    if (idx >= 0) {
      setCurrentGrammarIdx(idx);
      setPendingJumpUnitId(null);
    }
  }, [pendingJumpUnitId, localizedGrammarList]);

  useEffect(() => {
    if (!pendingJumpUnitId) {
      setCurrentGrammarIdx(0);
    }
  }, [selectedBandTier, selectedSource, onlyWeak, searchQuery]);

  const currentGrammarItem = localizedGrammarList[currentGrammarIdx] || localizedGrammarList[0];

  // Two-way URL query param sync (keep /grammar clean and shareable)
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams();
      if (activeView && activeView !== 'curriculum') {
        params.set('view', activeView);
      } else if (currentGrammarItem?.id) {
        params.set('rule', currentGrammarItem.id);
      }
      const query = params.toString();
      const targetUrl = query ? `/grammar?${query}` : '/grammar';
      window.history.replaceState(window.history.state, '', targetUrl);
    } catch (e) {}
  }, [isOpen, activeView, currentGrammarItem?.id]);

  // Cloud Sync
  const reloadFromCloud = useCallback(async () => {
    try {
      const cloudItems = await fetchPublicVocabGrammarItems();
      if (cloudItems && cloudItems.length > 0) {
        const cloudGrammar = cloudItems.filter(item => item.id?.startsWith('ai-gr-'));
        if (cloudGrammar.length > 0) {
          setRawGrammarList(prev => {
            const map = new Map();
            prev.forEach(item => map.set(item.id, item));
            cloudGrammar.forEach(item => map.set(item.id, { ...item, isPublic: true, isCommunity: true }));
            return Array.from(map.values());
          });
        }
      }
    } catch (err) {
      console.warn('Grammar cloud reload notice:', err);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      reloadFromCloud();
    }
  }, [isOpen, reloadFromCloud]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      await reloadFromCloud();
      alert(isEn ? 'Grammar bank synced successfully!' : 'Đồng bộ kho ngữ pháp thành công!');
    } catch (e) {
      alert(isEn ? 'Sync completed.' : 'Đồng bộ hoàn tất.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleMasteredItem = (itemId) => {
    if (!currentUser) {
      alert(isEn
        ? 'The "Mastered" feature tracks your grammar mastery progress. Please log in to save your progress!'
        : 'Tính năng "Đã thuộc" giúp lưu tiến trình ngữ pháp đã thuần thục. Vui lòng đăng nhập để lưu tiến trình!');
      onOpenAuth?.();
      return;
    }
    onToggleMastered?.(itemId);
  };

  const handleRecordAttempt = (itemId, isCorrect) => {
    if (itemId) {
      recordAttempt(itemId);
      setWeakIds(prev => {
        const next = isCorrect
          ? prev.filter(id => id !== itemId)
          : (prev.includes(itemId) ? prev : [itemId, ...prev]);
        try {
          safeSetRaw('ielts_grammar_weak_queue_v1', JSON.stringify(next));
        } catch (e) {}
        return next;
      });
    }
    if (isCorrect) setStreak(prev => prev + 1);
    else setStreak(0);
  };

  const handleJumpToUnit = (unitId) => {
    if (!unitId) return;
    setActiveView('curriculum');
    setSelectedBandTier('all');
    setSelectedSource('all');
    setOnlyWeak(false);
    setSearchQuery('');
    setPendingJumpUnitId(unitId);
  };

  const handleNextItem = () => {
    setCurrentGrammarIdx(prev => (prev < localizedGrammarList.length - 1 ? prev + 1 : 0));
  };

  const handlePrevItem = () => {
    setCurrentGrammarIdx(prev => Math.max(0, prev - 1));
  };

  const allTrackableCount = rawGrammarList.length + GRAMMAR_CLINIC_CASES.length;
  const grammarMasteredCount = useMemo(() => {
    if (!Array.isArray(masteredIds)) return 0;
    const idSet = new Set([
      ...rawGrammarList.map(g => g.id),
      ...GRAMMAR_CLINIC_CASES.map(c => c.id)
    ]);
    return masteredIds.filter(id => idSet.has(id)).length;
  }, [masteredIds, rawGrammarList]);

  const masteryPercentage = allTrackableCount > 0
    ? Math.round((grammarMasteredCount / allTrackableCount) * 100)
    : 0;

  const handleCopyShareUrl = () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ielts-practice-vietnamese.vercel.app';
      const params = new URLSearchParams();
      if (activeView !== 'curriculum') {
        params.set('view', activeView);
      } else if (currentGrammarItem?.id) {
        params.set('rule', currentGrammarItem.id);
      }
      const query = params.toString();
      const shareUrl = `${origin}/grammar${query ? `?${query}` : ''}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setIsCopiedUrl(true);
      setTimeout(() => setIsCopiedUrl(false), 2200);
    } catch (e) {
      console.error('Failed to copy grammar studio URL:', e);
    }
  };

  const pillarTabs = [
    {
      id: 'curriculum',
      icon: Landmark,
      label: isEn ? 'Curriculum' : 'Giáo trình',
      shortLabel: isEn ? 'Units' : 'Bài học',
      badge: String(rawGrammarList.length)
    },
    {
      id: 'clinic',
      icon: Stethoscope,
      label: isEn ? 'Error Clinic' : 'Phòng khám lỗi',
      shortLabel: isEn ? 'Clinic' : 'Lỗi sai',
      badge: String(GRAMMAR_CLINIC_CASES.length)
    },
    {
      id: 'diagnostic',
      icon: Zap,
      label: isEn ? 'Diagnostic' : 'Kiểm tra GRA',
      shortLabel: isEn ? 'Test' : 'Test'
    },
    {
      id: 'handbook',
      icon: BookOpen,
      label: isEn ? 'Handbook' : 'Cẩm nang',
      shortLabel: isEn ? 'Guide' : 'Sổ tay',
      badge: 'A1–A7'
    }
  ];

  if (!isOpen) return null;

  return (
    /* TRUE FULL-SCREEN EDGE-TO-EDGE WORKSPACE (100vw × 100dvh) */
    <div className="fixed inset-0 z-50 w-full h-[100dvh] bg-[#f7f5ef] text-[#0f172a] flex flex-col overflow-hidden overscroll-contain">
      {/* FULL-SCREEN STICKY HEADER */}
      <header className="px-3 sm:px-5 py-2 sm:py-2.5 border-b border-[#e5e9ea] bg-[#fffdfa] flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-30">
        {/* Left: Brand & Mobile Sidebar Trigger */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0">
          {activeView === 'curriculum' && (
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(prev => !prev)}
              className="lg:hidden p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer border border-[#d9e3e4] shrink-0"
              title={isEn ? 'Toggle Curriculum' : 'Mở danh mục'}
              aria-label={isEn ? 'Toggle Curriculum' : 'Mở danh mục'}
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#004646] flex items-center justify-center text-[#27c4b5] shadow-xs shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div className="min-w-0 hidden sm:block">
              <div className="flex items-center space-x-1.5">
                <span className="text-sm sm:text-base font-black tracking-tight text-[#004646] truncate">
                  Grammar Studio<span className="text-[#27c4b5]">.</span>
                </span>
                <span className="hidden xl:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                  /grammar
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: 4-Pillar Workspace Switcher (Desktop/Tablet) */}
        <nav
          aria-label={isEn ? 'Grammar Studio Modules' : 'Các phân hệ Ngữ pháp'}
          className="hidden md:flex items-center bg-[#f7f5ef] p-1 rounded-2xl border border-[#d9e3e4] gap-0.5 shrink-0"
        >
          {pillarTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#004646] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-[#004646]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#27c4b5]' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-white/15 text-[#27c4b5]' : 'bg-slate-200/80 text-slate-600'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions & Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {streak > 1 && (
            <div className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black">
              <Flame className="w-3.5 h-3.5 fill-current text-amber-500 animate-pulse" />
              <span>{streak}</span>
            </div>
          )}

          <div className="hidden xl:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-[#f7f5ef] border border-[#d9e3e4] text-xs text-slate-600">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#27c4b5]" />
            <span className="font-bold text-[#004646]">{grammarMasteredCount}/{allTrackableCount}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#e6f5f3] text-[#004646] font-black">
              {masteryPercentage}%
            </span>
          </div>

          {onOpenVocabStudio && (
            <button
              type="button"
              onClick={onOpenVocabStudio}
              className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#e6f5f3] text-[#004646] font-bold text-xs border border-[#d9e3e4] hover:border-[#27c4b5] transition-all cursor-pointer"
              title={isEn ? 'Switch to Vocab & Spelling Studio (/vocab-studio)' : 'Chuyển sang Phòng Từ vựng (/vocab-studio)'}
            >
              <span>{isEn ? 'Vocab' : 'Từ vựng'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#27c4b5]" />
            </button>
          )}

          {activeView === 'curriculum' && (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              className="hidden lg:flex p-2 min-w-[36px] min-h-[36px] items-center justify-center rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-[#d9e3e4] transition-all cursor-pointer"
              title={isSidebarCollapsed ? (isEn ? 'Show Sidebar (Alt + Z)' : 'Hiện danh mục (Alt + Z)') : (isEn ? 'Focus Mode: Hide Sidebar (Alt + Z)' : 'Chế độ tập trung: Ẩn danh mục (Alt + Z)')}
              aria-label={isSidebarCollapsed ? (isEn ? 'Show Sidebar' : 'Hiện danh mục') : (isEn ? 'Hide Sidebar' : 'Ẩn danh mục')}
            >
              {isSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="hidden sm:flex p-2 min-w-[36px] min-h-[36px] items-center justify-center rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-[#d9e3e4] transition-all cursor-pointer disabled:opacity-50"
            title={isEn ? 'Sync Grammar Bank' : 'Đồng bộ kho ngữ pháp'}
            aria-label={isEn ? 'Sync' : 'Đồng bộ'}
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#27c4b5]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopyShareUrl}
            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl font-bold text-xs border transition-all cursor-pointer min-h-[36px] ${
              isCopiedUrl
                ? 'bg-[#004646] text-[#27c4b5] border-[#004646]'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-[#d9e3e4]'
            }`}
            title={isCopiedUrl ? (isEn ? 'URL copied!' : 'Đã sao chép link!') : (isEn ? 'Copy direct link' : 'Sao chép liên kết trực tiếp')}
            aria-label={isEn ? 'Copy Direct URL' : 'Sao chép liên kết'}
          >
            {isCopiedUrl ? <Check className="w-3.5 h-3.5 text-[#27c4b5]" /> : <Share2 className="w-3.5 h-3.5 text-slate-500" />}
            <span className="hidden lg:inline">
              {isCopiedUrl ? (isEn ? 'Copied!' : 'Đã chép') : (isEn ? 'Share' : 'Chia sẻ')}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer border border-transparent hover:border-rose-200"
            title={isEn ? 'Close Grammar Studio (Esc)' : 'Đóng Phòng Ngữ Pháp (Esc)'}
            aria-label={isEn ? 'Close' : 'Đóng'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile 4-Pillar Tab Bar */}
      <nav
        aria-label={isEn ? 'Grammar Studio Modules' : 'Các phân hệ Ngữ pháp'}
        className="md:hidden grid grid-cols-4 gap-1 px-2.5 py-1.5 bg-[#f7f5ef] border-b border-[#e5e9ea] shrink-0"
      >
        {pillarTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition cursor-pointer ${
                isActive ? 'bg-[#004646] text-white shadow-xs' : 'bg-white text-slate-600 border border-[#e5e9ea]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 mb-0.5 ${isActive ? 'text-[#27c4b5]' : 'text-slate-500'}`} />
              <span className="truncate w-full text-center">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* PILLAR 1: CURRICULUM & 3-PHASE ARCHITECTURE */}
      {activeView === 'curriculum' && (
        <div className="flex-1 flex overflow-hidden relative">
          {!isSidebarCollapsed && (
            <GrammarStudioSidebar
              isEn={isEn}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedBandTier={selectedBandTier}
              onSelectBandTier={setSelectedBandTier}
              selectedSource={selectedSource}
              onSelectSource={setSelectedSource}
              items={localizedGrammarList}
              allGrammarItems={rawGrammarList}
              currentIndex={currentGrammarIdx}
              onSelectIndex={setCurrentGrammarIdx}
              masteredIds={masteredIds}
              weakIds={weakIds}
              onlyWeak={onlyWeak}
              onToggleOnlyWeak={setOnlyWeak}
              hideMastered={hideMastered}
              onToggleHideMastered={handleToggleHideMastered}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          )}

          {/* Render mobile drawer even when desktop sidebar collapsed */}
          {isSidebarCollapsed && isMobileSidebarOpen && (
            <GrammarStudioSidebar
              isEn={isEn}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedBandTier={selectedBandTier}
              onSelectBandTier={setSelectedBandTier}
              selectedSource={selectedSource}
              onSelectSource={setSelectedSource}
              items={localizedGrammarList}
              allGrammarItems={rawGrammarList}
              currentIndex={currentGrammarIdx}
              onSelectIndex={setCurrentGrammarIdx}
              masteredIds={masteredIds}
              weakIds={weakIds}
              onlyWeak={onlyWeak}
              onToggleOnlyWeak={setOnlyWeak}
              hideMastered={hideMastered}
              onToggleHideMastered={handleToggleHideMastered}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          )}

          <main className="flex-1 flex flex-col overflow-hidden min-w-0 bg-[#f7f5ef]">
            {/* Hero Strip */}
            <div className="px-4 sm:px-8 pt-3 sm:pt-4 pb-2.5 sm:pb-3 bg-[#f7f5ef] border-b border-[#e5e9ea] flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#27c4b5] shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#004646] truncate">
                    {isEn ? '• 3-PHASE GRAMMAR ARCHITECTURE & UPGRADE LAB' : '• LỘ TRÌNH NGỮ PHÁP 3 GIAI ĐOẠN & LAB VIẾT NÂNG BAND'}
                  </span>
                </div>
                <h1 className="text-base sm:text-xl font-black text-[#004646] tracking-tight mt-0.5 leading-snug flex items-center">
                  <span>{isEn ? 'IELTS Grammar Architecture' : 'Ngữ Pháp Điểm Tựa Band 5.5 – 8.0+'}</span>
                  <HeadingInfoTip
                    content={
                      isEn
                        ? 'Study the mathematical formula (01), test yourself with examiner MCQs (02), and actively rewrite sentences with instant scoring (03).'
                        : 'Nắm công thức toán học (01), kiểm tra bằng bài tập trắc nghiệm giám khảo (02), và tự viết nâng Band chấm điểm tức thì (03).'
                    }
                    title={isEn ? 'IELTS Grammar Architecture' : 'Ngữ Pháp Điểm Tựa'}
                    isEn={isEn}
                  />
                </h1>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveView('diagnostic')}
                  className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold cursor-pointer transition"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-600 fill-current" />
                  <span>{isEn ? 'Quick GRA Test' : 'Test Band GRA'}</span>
                </button>
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-white border border-[#d9e3e4] text-[#004646]">
                  {localizedGrammarList.length} {isEn ? 'Units' : 'Bài'}
                </span>
              </div>
            </div>

            {currentGrammarItem ? (
              <GrammarArchitectureStage
                isEn={isEn}
                grammarItem={currentGrammarItem}
                currentIndex={currentGrammarIdx}
                totalItems={localizedGrammarList.length}
                allItems={localizedGrammarList}
                onSelectIndex={setCurrentGrammarIdx}
                masteredIds={masteredIds}
                onPrev={handlePrevItem}
                onNext={handleNextItem}
                isMastered={masteredIds.includes(currentGrammarItem.id)}
                onToggleMastered={handleToggleMasteredItem}
                onSaveToNotebook={onSaveToNotebook}
                onRecordAttempt={handleRecordAttempt}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-3">
                <p className="text-sm font-bold text-slate-700">
                  {isEn ? 'No grammar rules match your current filter.' : 'Không tìm thấy chuyên đề ngữ pháp phù hợp với bộ lọc.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedBandTier('all');
                    setSelectedSource('all');
                    setOnlyWeak(false);
                    handleToggleHideMastered(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#004646] text-white text-xs font-bold cursor-pointer hover:bg-[#003838] transition-colors"
                >
                  {isEn ? 'Reset Filters' : 'Đặt lại bộ lọc'}
                </button>
              </div>
            )}
          </main>
        </div>
      )}

      {/* PILLAR 2: ERROR CLINIC */}
      {activeView === 'clinic' && (
        <GrammarErrorClinicView
          isEn={isEn}
          masteredIds={masteredIds}
          onToggleMastered={handleToggleMasteredItem}
          onSaveToNotebook={onSaveToNotebook}
          onRecordAttempt={handleRecordAttempt}
          onJumpToUnit={handleJumpToUnit}
        />
      )}

      {/* PILLAR 3: GRA BAND DIAGNOSTIC */}
      {activeView === 'diagnostic' && (
        <GrammarDiagnosticView
          isEn={isEn}
          onJumpToUnit={handleJumpToUnit}
          onOpenClinic={() => setActiveView('clinic')}
          onRecordAttempt={handleRecordAttempt}
        />
      )}

      {/* PILLAR 4: CAMBRIDGE GRA HANDBOOK (A1–A7) */}
      {activeView === 'handbook' && (
        <GrammarHandbookView
          isEn={isEn}
          onJumpToUnit={handleJumpToUnit}
          onOpenClinic={() => setActiveView('clinic')}
        />
      )}
    </div>
  );
}
