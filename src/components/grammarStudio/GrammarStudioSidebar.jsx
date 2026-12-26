import React, { useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  Check,
  ChevronRight,
  X,
  BookOpen,
  AlertCircle
} from 'lucide-react';
import { getLocalizedGrammarTitle } from '../../utils/vocabLocalization';

export default function GrammarStudioSidebar({
  isEn,
  searchQuery,
  onSearchChange,
  selectedBandTier,
  onSelectBandTier,
  selectedSource,
  onSelectSource,
  items = [],
  allGrammarItems = [],
  currentIndex = 0,
  onSelectIndex,
  masteredIds = [],
  weakIds = [],
  onlyWeak = false,
  onToggleOnlyWeak,
  hideMastered,
  onToggleHideMastered,
  isMobileOpen = false,
  onCloseMobile
}) {
  const getIndexBadgeColor = (idx, isSelected, isMastered) => {
    if (isMastered) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (isSelected) return 'bg-[#27c4b5] text-[#003838] font-black shadow-xs';
    const cycle = idx % 4;
    if (cycle === 0) return 'bg-[#e6f5f3] text-[#004646] border-[#27c4b5]/40';
    if (cycle === 1) return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    if (cycle === 2) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-purple-50 text-purple-800 border-purple-200';
  };

  const masteredInList = useMemo(() => {
    return items.filter(item => masteredIds.includes(item.id)).length;
  }, [items, masteredIds]);

  const bandProgress = useMemo(() => {
    const base = allGrammarItems.length > 0 ? allGrammarItems : items;
    const tiers = [
      {
        id: 'band-5.5',
        label: '5.5–6.0',
        match: (g) => g.bandLevel === '5.5' || g.bandLevel === '6.0' || g.bandTarget?.includes('5.5')
      },
      {
        id: 'band-6',
        label: '6.0–6.5',
        match: (g) => g.bandLevel === '6.0' || g.bandLevel === '6.5' || g.bandTarget?.includes('6.')
      },
      {
        id: 'band-7',
        label: '7.0+',
        match: (g) => g.bandLevel === '7.0' || g.bandLevel === '7.5' || g.bandTarget?.includes('7.')
      }
    ];
    return tiers.map(t => {
      const list = base.filter(t.match);
      const done = list.filter(g => masteredIds.includes(g.id)).length;
      const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
      return { id: t.id, label: t.label, done, total: list.length, pct };
    });
  }, [allGrammarItems, items, masteredIds]);

  const weakUnitCount = useMemo(() => {
    const base = allGrammarItems.length > 0 ? allGrammarItems : items;
    const idSet = new Set(base.map(g => g.id));
    return weakIds.filter(id => idSet.has(id)).length;
  }, [allGrammarItems, items, weakIds]);

  const bandFilters = [
    { id: 'all', label: isEn ? 'All Bands' : 'Tất cả' },
    { id: 'band-5.5', label: '5.5–6.0' },
    { id: 'band-6', label: '6.0–6.5' },
    { id: 'band-7', label: '7.0+' }
  ];

  const sourceFilters = [
    { id: 'all', label: isEn ? `All (${allGrammarItems.length || items.length})` : 'Tất cả' },
    { id: 'core', label: isEn ? 'Core' : 'Cốt lõi' },
    { id: 'collins', label: 'Collins 20' },
    { id: 'expansion', label: isEn ? 'Cambridge +' : 'Mở rộng +' }
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 lg:z-auto w-[285px] sm:w-[325px] max-w-[85vw] shrink-0 bg-[#fffdfa] border-r border-[#e5e9ea] flex flex-col h-full transition-transform duration-200 ease-out shadow-2xl lg:shadow-none ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* GRAMMAR DIRECTORY HEADER */}
        <div className="p-3.5 sm:p-4 shrink-0">
          <div className="relative bg-[#004646] text-white p-4 rounded-2xl overflow-hidden shadow-xs">
            <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full border border-white/10 pointer-events-none" />
            <div className="absolute -top-3 -right-3 w-14 h-14 rounded-full border border-white/10 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-[#27c4b5] font-black flex items-center space-x-1.5">
                <BookOpen className="w-3 h-3" />
                <span>{isEn ? 'CAMBRIDGE GRA CURRICULUM' : 'LỘ TRÌNH NGỮ PHÁP GRA'}</span>
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="lg:hidden p-1 rounded-lg text-teal-200 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label={isEn ? 'Close menu' : 'Đóng menu'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="relative z-10 text-base font-black text-white mt-1">
              {isEn ? 'Grammar Architecture' : 'Ngữ Pháp Điểm Tựa'}
            </h3>
            <p className="relative z-10 text-[11px] text-teal-100/75 mt-0.5">
              {items.length} {isEn ? 'grammar units & drills' : 'chuyên đề & bài tập thực hành'}
            </p>

            {/* Band Tier Progress Mini Bars */}
            <div className="relative z-10 grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-white/10">
              {bandProgress.map(bp => {
                const isSelectedBand = selectedBandTier === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => onSelectBandTier(isSelectedBand ? 'all' : bp.id)}
                    className={`text-left p-1.5 rounded-lg transition cursor-pointer ${
                      isSelectedBand ? 'bg-white/20 ring-1 ring-[#27c4b5]' : 'bg-white/5 hover:bg-white/15'
                    }`}
                    title={isEn ? `Filter Band ${bp.label} (${bp.done}/${bp.total} mastered)` : `Lọc Band ${bp.label} (${bp.done}/${bp.total} đã thuộc)`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-black text-teal-100">
                      <span>{bp.label}</span>
                      <span className="text-[#27c4b5]">{bp.pct}%</span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-white/15 mt-1 overflow-hidden">
                      <div className="h-full bg-[#27c4b5]" style={{ width: `${bp.pct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="px-3.5 pb-2.5 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isEn ? 'Search grammar rule, tense, formula...' : 'Tìm chủ điểm, thì, công thức...'}
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-white rounded-xl border border-[#d9e3e4] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#27c4b5] shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={isEn ? 'Clear search' : 'Xóa tìm kiếm'}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Band Tier Filter */}
          <div className="grid grid-cols-4 gap-1">
            {bandFilters.map((bf) => (
              <button
                key={bf.id}
                type="button"
                onClick={() => onSelectBandTier(bf.id)}
                className={`px-1.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors truncate ${
                  selectedBandTier === bf.id
                    ? 'bg-[#004646] text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-[#d9e3e4]'
                }`}
              >
                {bf.label}
              </button>
            ))}
          </div>

          {/* Source / Track Filter */}
          <div className="grid grid-cols-4 gap-1">
            {sourceFilters.map((sf) => (
              <button
                key={sf.id}
                type="button"
                onClick={() => onSelectSource(sf.id)}
                className={`px-1.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors truncate ${
                  selectedSource === sf.id
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-[#d9e3e4]'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          {/* Weak Queue Review Toggle */}
          {(weakUnitCount > 0 || onlyWeak) && onToggleOnlyWeak && (
            <button
              type="button"
              onClick={() => onToggleOnlyWeak(!onlyWeak)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                onlyWeak
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
            >
              <span className="flex items-center space-x-1.5 truncate">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'Review Weak Queue' : 'Ôn lại bài làm sai'}</span>
              </span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                onlyWeak ? 'bg-white/20 text-white' : 'bg-white text-rose-700 border border-rose-200'
              }`}>
                {weakUnitCount}
              </span>
            </button>
          )}
        </div>

        {/* UNIT LIST */}
        <div className="flex-1 overflow-y-auto px-3.5 py-1 space-y-1.5 focus:outline-none scroll-smooth">
          {items.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              <p>{isEn ? 'No grammar units match your filter.' : 'Không có bài ngữ pháp phù hợp.'}</p>
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = currentIndex === idx;
              const isMastered = masteredIds.includes(item.id);
              const isWeak = weakIds.includes(item.id);
              const badgeColor = getIndexBadgeColor(idx, isSelected, isMastered);

              let itemTitle = isEn
                ? (item.titleEn || getLocalizedGrammarTitle(item.title, true))
                : (item.title || item.titleEn || `Unit ${idx + 1}`);

              if (typeof itemTitle === 'string') {
                itemTitle = itemTitle.replace(/^Unit\s+\d+:\s*/i, '').replace(/^Unit\s+\d+\s*[-–•]\s*/i, '');
                if (isEn) {
                  itemTitle = getLocalizedGrammarTitle(itemTitle, true)
                    .replace(/^Unit\s+\d+:\s*/i, '')
                    .replace(/^Unit\s+\d+\s*[-–•]\s*/i, '');
                }
              }

              const isCollins = item.id?.startsWith('gr-col-');
              const isExpansion = item.id?.startsWith('gr-exp-');
              const subText = item.bandTarget || (item.bandLevel ? `Band ${item.bandLevel}` : '');

              return (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => {
                    onSelectIndex(idx);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`w-full text-left rounded-xl p-2.5 transition-all duration-150 cursor-pointer flex items-center justify-between gap-2.5 border group ${
                    isSelected
                      ? 'bg-[#e6f5f3] border-[#27c4b5] shadow-xs translate-x-1'
                      : 'bg-white hover:bg-slate-50 border-[#e5e9ea] hover:border-[#27c4b5]/50'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 border ${badgeColor}`}>
                      {isMastered ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />
                      ) : (
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold truncate ${isSelected ? 'text-[#004646]' : 'text-slate-800'}`}>
                        {itemTitle}
                      </p>
                      <div className="flex items-center space-x-1.5 mt-0.5">
                        {subText && (
                          <span className="text-[10px] text-slate-500 truncate">
                            {subText}
                          </span>
                        )}
                        {isCollins && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                            Collins U{item.unit}
                          </span>
                        )}
                        {isExpansion && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
                            Pro U{item.unit}
                          </span>
                        )}
                        {isWeak && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                            {isEn ? 'Review' : 'Ôn lại'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {isSelected ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#27c4b5] animate-ping" />
                    ) : isMastered ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="p-3 bg-[#f7f5ef] border-t border-[#e5e9ea] shrink-0 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
            <span>{isEn ? 'Grammar Mastery' : 'Đã thuần thục'}</span>
            <span className="text-[#004646]">
              {masteredInList}/{items.length} ({items.length > 0 ? Math.round((masteredInList / items.length) * 100) : 0}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#27c4b5] transition-all duration-300"
              style={{
                width: `${items.length > 0 ? Math.round((masteredInList / items.length) * 100) : 0}%`
              }}
            />
          </div>

          <label className="flex items-center space-x-2 text-xs text-slate-500 font-semibold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={hideMastered}
              onChange={(e) => onToggleHideMastered(e.target.checked)}
              className="rounded text-[#004646] focus:ring-[#27c4b5] cursor-pointer"
            />
            <span className="text-[11px] select-none">
              {isEn ? 'Hide mastered units' : 'Ẩn chuyên đề đã thuộc'}
            </span>
          </label>
        </div>
      </aside>
    </>
  );
}
