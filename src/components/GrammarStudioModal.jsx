import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Landmark,
  RefreshCw,
  Maximize2,
  Minimize2,
  X,
  Menu,
  Flame,
  CheckCircle2,
  Share2,
  Check,
  ArrowUpRight
} from 'lucide-react';
import { recordAttempt, applySmartFilterAndSort } from '../services/ratingPopularityService';
import { IELTS_GRAMMAR_PACK } from '../data/vocabGrammarSpellingData';
import { fetchPublicVocabGrammarItems } from '../services/dataSyncService';
import { useTranslation } from '../i18n';
import { getLocalizedGrammarItem } from '../utils/vocabLocalization';
import { safeSetRaw } from '../utils/storageService.js';

import GrammarStudioSidebar from './grammarStudio/GrammarStudioSidebar';
import GrammarArchitectureStage from './vocabStudio/GrammarArchitectureStage';
import HeadingInfoTip from './common/HeadingInfoTip';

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

  // Fullscreen / Expanded Workspace Mode (Alt+Z)
  const [isExpanded, setIsExpanded] = useState(() => {
    try {
      return localStorage.getItem('ielts_grammar_studio_expanded') === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleExpanded = () => {
    setIsExpanded(prev => {
      const next = !prev;
      try {
        safeSetRaw('ielts_grammar_studio_expanded', String(next));
      } catch (e) {}
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        toggleExpanded();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Mobile Sidebar Slide-over State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Filters: Band Tier ('all' | 'band-5.5' | 'band-6' | 'band-7') & Source ('all' | 'core' | 'collins')
  const [selectedBandTier, setSelectedBandTier] = useState(() => {
    const band = initialOptions?.band;
    if (['all', 'band-5.5', 'band-6', 'band-7'].includes(band)) return band;
    return 'all';
  });

  const [selectedSource, setSelectedSource] = useState(() => {
    const src = initialOptions?.source;
    if (['all', 'core', 'collins'].includes(src)) return src;
    return 'all';
  });

  const [searchQuery, setSearchQuery] = useState('');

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
    } else if (selectedSource === 'core') {
      list = list.filter(item => !item.id?.startsWith('gr-col-'));
    }

    if (selectedBandTier === 'band-5.5') {
      list = list.filter(item => item.bandLevel === '5.5' || item.bandLevel === '6.0' || item.bandTarget?.includes('5.5'));
    } else if (selectedBandTier === 'band-6') {
      list = list.filter(item => item.bandLevel === '6.0' || item.bandLevel === '6.5' || item.bandTarget?.includes('6.'));
    } else if (selectedBandTier === 'band-7') {
      list = list.filter(item => item.bandLevel === '7.0' || item.bandLevel === '7.5' || item.bandTarget?.includes('7.'));
    }

    return applySmartFilterAndSort(list, {
      searchQuery,
      masteredIds,
      hideMastered: hideMastered && currentUser
    });
  }, [rawGrammarList, selectedSource, selectedBandTier, searchQuery, hideMastered, currentUser, masteredIds]);

  const localizedGrammarList = useMemo(() => {
    if (!isEn) return filteredGrammarList;
    return filteredGrammarList.map(item => getLocalizedGrammarItem(item, true));
  }, [filteredGrammarList, isEn]);

  const [currentGrammarIdx, setCurrentGrammarIdx] = useState(0);

  // Sync deep-link initial rule ID if provided (?rule=gr-col-u1)
  useEffect(() => {
    if (!initialOptions?.rule || localizedGrammarList.length === 0) return;
    const foundIdx = localizedGrammarList.findIndex(item => item.id === initialOptions.rule);
    if (foundIdx >= 0) {
      setCurrentGrammarIdx(foundIdx);
    }
  }, [initialOptions?.rule, localizedGrammarList.length]);

  useEffect(() => {
    setCurrentGrammarIdx(0);
  }, [selectedBandTier, selectedSource, searchQuery]);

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
    if (itemId) recordAttempt(itemId);
    if (isCorrect) setStreak(prev => prev + 1);
    else setStreak(0);
  };

  const handleNextItem = () => {
    setCurrentGrammarIdx(prev => (prev < localizedGrammarList.length - 1 ? prev + 1 : 0));
  };

  const handlePrevItem = () => {
    setCurrentGrammarIdx(prev => Math.max(0, prev - 1));
  };

  const currentGrammarItem = localizedGrammarList[currentGrammarIdx] || localizedGrammarList[0];

  const grammarMasteredCount = useMemo(() => {
    if (!Array.isArray(masteredIds)) return 0;
    const grammarIdSet = new Set(rawGrammarList.map(g => g.id));
    return masteredIds.filter(id => grammarIdSet.has(id)).length;
  }, [masteredIds, rawGrammarList]);

  const masteryPercentage = rawGrammarList.length > 0
    ? Math.round((grammarMasteredCount / rawGrammarList.length) * 100)
    : 0;

  const handleCopyShareUrl = () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ielts-practice-vietnamese.vercel.app';
      const ruleParam = currentGrammarItem?.id ? `?rule=${encodeURIComponent(currentGrammarItem.id)}` : '';
      const shareUrl = `${origin}/grammar${ruleParam}`;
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

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-all duration-200 ${
        isExpanded ? 'p-0 bg-slate-950' : 'p-0 sm:p-2 lg:p-4 bg-slate-900/60 backdrop-blur-xs'
      }`}
    >
      <div
        className={`bg-[#f7f5ef] shadow-2xl border-0 sm:border border-[#d9e3e4] flex flex-col overflow-hidden overscroll-contain transition-all duration-200 ${
          isExpanded
            ? 'w-full h-[100dvh] max-w-none max-h-none rounded-none'
            : 'rounded-none sm:rounded-3xl w-full max-w-[100vw] 2xl:max-w-[1550px] h-[100dvh] sm:h-[96dvh] max-h-[100dvh] sm:max-h-[96dvh]'
        }`}
      >
        {/* DEDICATED GRAMMAR STUDIO HEADER */}
        <header className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-[#e5e9ea] bg-[#f7f5ef] text-[#0f172a] flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-30">
          <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(prev => !prev)}
              className="lg:hidden p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer border border-[#d9e3e4] shrink-0"
              title={isEn ? 'Toggle Menu' : 'Danh mục'}
              aria-label={isEn ? 'Toggle Menu' : 'Mở menu'}
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2 sm:space-x-2.5 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#004646] flex items-center justify-center text-[#27c4b5] font-black shadow-xs shrink-0">
                <Landmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 sm:space-x-2">
                  <span className="text-sm sm:text-base font-black tracking-tight text-[#004646] truncate">
                    Grammar Studio<span className="text-[#27c4b5]">.</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                    /grammar
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 hidden md:block truncate">
                  {isEn
                    ? 'Cambridge Grammatical Range & Accuracy (GRA) Architecture'
                    : 'Kiến trúc Ngữ pháp Học thuật & Nâng cấp Band GRA'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            {streak > 1 && (
              <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black">
                <Flame className="w-3.5 h-3.5 fill-current text-amber-500 animate-pulse" />
                <span>{streak} {isEn ? 'Streak' : 'Chuỗi'}</span>
              </div>
            )}

            <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-xl bg-white border border-[#d9e3e4] text-xs text-slate-600 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#27c4b5]" />
              <span className="font-semibold">
                {isEn ? 'Mastered' : 'Đã thuộc'}: <b className="text-[#004646] font-extrabold">{grammarMasteredCount}</b>/{rawGrammarList.length}
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-[#e6f5f3] text-[#004646] font-black border border-[#27c4b5]/30">
                {masteryPercentage}%
              </span>
            </div>

            {onOpenVocabStudio && (
              <button
                type="button"
                onClick={onOpenVocabStudio}
                className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#e6f5f3] text-[#004646] font-bold text-xs border border-[#d9e3e4] hover:border-[#27c4b5] transition-all cursor-pointer shadow-2xs"
                title={isEn ? 'Switch to Vocab & Spelling Studio (/vocab-studio)' : 'Chuyển sang Phòng Từ vựng & Chính tả (/vocab-studio)'}
              >
                <span>{isEn ? 'Vocab Studio' : 'Phòng Từ vựng'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#27c4b5]" />
              </button>
            )}

            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="hidden sm:flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-[#d9e3e4] transition-all cursor-pointer disabled:opacity-50 shadow-2xs"
              title={isEn ? 'Sync with Cloud' : 'Đồng bộ đám mây'}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#27c4b5]' : 'text-slate-500'}`} />
              <span className="hidden lg:inline">
                {isSyncing ? (isEn ? 'Syncing...' : 'Đang sync...') : (isEn ? 'Sync' : 'Đồng bộ')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareUrl}
              className={`flex items-center space-x-1.5 px-2 sm:px-3 py-1.5 rounded-xl font-bold text-xs border transition-all cursor-pointer shadow-2xs min-h-[36px] ${
                isCopiedUrl
                  ? 'bg-[#004646] text-[#27c4b5] border-[#004646]'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-[#d9e3e4]'
              }`}
              title={
                isCopiedUrl
                  ? (isEn ? 'URL Copied to clipboard! (/grammar)' : 'Đã sao chép link! (/grammar)')
                  : (isEn ? 'Copy direct URL (/grammar)' : 'Sao chép link trực tiếp (/grammar)')
              }
              aria-label={isEn ? 'Copy Direct URL' : 'Sao chép liên kết'}
            >
              {isCopiedUrl ? (
                <Check className="w-3.5 h-3.5 text-[#27c4b5]" />
              ) : (
                <Share2 className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span className="hidden sm:inline">
                {isCopiedUrl
                  ? (isEn ? 'Copied!' : 'Đã chép link!')
                  : (isEn ? 'Share Link' : 'Chia sẻ link')}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleExpanded}
              className={`hidden sm:flex p-2 min-w-[36px] min-h-[36px] items-center justify-center rounded-xl transition-all cursor-pointer ${
                isExpanded
                  ? 'bg-[#004646] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white bg-white/70 border border-[#d9e3e4]'
              }`}
              title={isExpanded ? (isEn ? 'Collapse (Alt + Z)' : 'Thu gọn (Alt + Z)') : (isEn ? 'Expand (Alt + Z)' : 'Mở rộng (Alt + Z)')}
              aria-label={isExpanded ? (isEn ? 'Collapse' : 'Thu gọn') : (isEn ? 'Expand' : 'Mở rộng')}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-800 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer border border-transparent"
              aria-label={isEn ? 'Close' : 'Đóng'}
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </header>

        {/* 2-COLUMN BODY */}
        <div className="flex-1 flex overflow-hidden relative">
          <GrammarStudioSidebar
            isEn={isEn}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedBandTier={selectedBandTier}
            onSelectBandTier={setSelectedBandTier}
            selectedSource={selectedSource}
            onSelectSource={setSelectedSource}
            items={localizedGrammarList}
            currentIndex={currentGrammarIdx}
            onSelectIndex={setCurrentGrammarIdx}
            masteredIds={masteredIds}
            hideMastered={hideMastered}
            onToggleHideMastered={handleToggleHideMastered}
            isMobileOpen={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />

          <main className="flex-1 flex flex-col overflow-hidden min-w-0 bg-[#f7f5ef]">
            {/* HERO HEADER */}
            <div className="px-3.5 sm:px-8 pt-3 sm:pt-5 pb-2.5 sm:pb-3.5 bg-[#f7f5ef] border-b border-[#e5e9ea] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#27c4b5] shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#004646] truncate">
                    {isEn ? '• GRAMMAR ARCHITECTURE & SCAFFOLDING' : '• LỘ TRÌNH NGỮ PHÁP ĐIỂM TỰA CHUYÊN SÂU'}
                  </span>
                </div>
                <h1 className="text-lg sm:text-2xl font-black text-[#004646] tracking-tight mt-0.5 leading-snug flex items-center">
                  <span>{isEn ? 'IELTS Grammar Architecture' : 'Ngữ Pháp Điểm Tựa Band 5.5 – 8.0+'}</span>
                  <HeadingInfoTip
                    content={
                      isEn
                        ? 'Mathematical sentence formulas, Collins Grammar 20 Units, and sentence transformation drills to push Grammatical Range & Accuracy in IELTS Writing & Speaking.'
                        : 'Công thức câu phức, hệ thống 20 bài Collins Grammar và bài tập chuyển câu giúp bứt phá tiêu chí GRA trong IELTS Writing & Speaking.'
                    }
                    title={isEn ? 'IELTS Grammar Architecture' : 'Ngữ Pháp Điểm Tựa'}
                    isEn={isEn}
                  />
                </h1>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-white border border-[#d9e3e4] text-[#004646] shadow-2xs">
                  {localizedGrammarList.length} {isEn ? 'Rules' : 'Chuyên đề'}
                </span>
                {onOpenVocabStudio && (
                  <button
                    type="button"
                    onClick={onOpenVocabStudio}
                    className="sm:hidden flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-white text-[#004646] font-bold text-[11px] border border-[#d9e3e4]"
                  >
                    <span>{isEn ? 'Vocab Studio' : 'Từ vựng'}</span>
                    <ArrowUpRight className="w-3 h-3 text-[#27c4b5]" />
                  </button>
                )}
              </div>
            </div>

            {/* GRAMMAR STAGE */}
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
      </div>
    </div>
  );
}
