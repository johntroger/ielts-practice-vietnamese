/**
 * src/components/arena/realms/ArenaSkillRealmsHub.jsx
 * 
 * Interactive Hub for the 4 Skill Realms (Listening, Reading, Writing, Speaking).
 * Features:
 * - 3-Zone Global Mastery Header with Star Progress Bar
 * - 4-Room Segmented Switcher with skill-themed ambient accents & mini progress
 * - Vertical Game-Card Grid for Gates on Desktop (Compact Progression Rail on Mobile)
 * - 2-Column Bottom Showcase: Realm Guardian Boss Stage + Atli Skill Coach
 */

import React, { useState, useMemo } from 'react';
import { Star, ChevronRight, Crown, Lock, CheckCircle2, Swords, Sparkles } from 'lucide-react';
import { useTranslation } from '../../../i18n';
import HeadingInfoTip from '../../common/HeadingInfoTip.jsx';
import { 
  SKILL_REALMS, 
  SKILL_REALM_IDS, 
  getRealmStats, 
  getAllRealmsOverallStats, 
  isGateUnlocked, 
  getGateStars 
} from '../../../services/gamification/skillRealmsEngine.js';
import ArenaGatePortalCard from './ArenaGatePortalCard.jsx';
import { triggerHaptic } from '../../../utils/hapticHelper.js';

const REALM_THEME_STYLES = {
  listening: {
    selected: 'bg-gradient-to-br from-cyan-950/60 via-slate-900 to-slate-950 border-cyan-400/70 ring-1 ring-cyan-400/40 shadow-[0_8px_24px_rgba(6,182,212,0.16)]',
    bar: 'from-cyan-400 to-sky-500',
    cardAccent: 'from-cyan-950/35 via-slate-900/95 to-slate-950',
    partBadge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    bossGlow: 'from-cyan-500/20 via-amber-500/10 to-transparent',
    coachEn: 'Listen for signposting pivots ("actually", "on second thought") — Cambridge loves last-second self-corrections!',
    coachVi: 'Chú ý các từ chuyển hướng ("actually", "wait a second") — đề Listening Cambridge rất hay bẫy sửa lại đáp án phút chót!'
  },
  reading: {
    selected: 'bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 border-emerald-400/70 ring-1 ring-emerald-400/40 shadow-[0_8px_24px_rgba(16,185,129,0.16)]',
    bar: 'from-emerald-400 to-teal-500',
    cardAccent: 'from-emerald-950/35 via-slate-900/95 to-slate-950',
    partBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    bossGlow: 'from-emerald-500/20 via-amber-500/10 to-transparent',
    coachEn: 'Never match surface keywords blindly. Verify quantifiers ("all", "most", "solely") before locking TFNG!',
    coachVi: 'Đừng chọn đáp án chỉ vì thấy từ giống nhau. Luôn kiểm tra lượng từ ("all", "only", "most") trước khi chốt TFNG!'
  },
  writing: {
    selected: 'bg-gradient-to-br from-purple-950/60 via-slate-900 to-slate-950 border-purple-400/70 ring-1 ring-purple-400/40 shadow-[0_8px_24px_rgba(168,85,247,0.16)]',
    bar: 'from-purple-400 to-fuchsia-500',
    cardAccent: 'from-purple-950/35 via-slate-900/95 to-slate-950',
    partBadge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    bossGlow: 'from-purple-500/20 via-amber-500/10 to-transparent',
    coachEn: 'Prioritize precise academic collocations and logical cohesion over memorized flashy idioms.',
    coachVi: 'Ưu tiên collocation học thuật chuẩn xác và mạch liên kết tự nhiên thay vì nhồi nhét thành ngữ sáo rỗng.'
  },
  speaking: {
    selected: 'bg-gradient-to-br from-amber-950/55 via-slate-900 to-slate-950 border-amber-400/70 ring-1 ring-amber-400/40 shadow-[0_8px_24px_rgba(245,158,11,0.16)]',
    bar: 'from-amber-400 to-orange-500',
    cardAccent: 'from-amber-950/30 via-slate-900/95 to-slate-950',
    partBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    bossGlow: 'from-amber-500/20 via-rose-500/10 to-transparent',
    coachEn: 'React naturally with nuanced hedging and idiomatic phrasing rather than robotic textbook templates.',
    coachVi: 'Phản xạ tự nhiên với cách diễn đạt uyển chuyển và cụm từ bản xứ thay vì trả lời rập khuôn.'
  }
};

export default function ArenaSkillRealmsHub({
  progress,
  activeRealmId,
  onSelectRealm,
  onEnterGate,
  onChallengeGuardian
}) {
  const { isEn } = useTranslation();
  const [selectedRealmId, setSelectedRealmId] = useState(activeRealmId || SKILL_REALM_IDS.LISTENING);

  const activeRealm = SKILL_REALMS.find(r => r.id === selectedRealmId) || SKILL_REALMS[0];
  const activeTheme = REALM_THEME_STYLES[activeRealm.id] || REALM_THEME_STYLES.listening;
  const realmStats = getRealmStats(progress, selectedRealmId);
  const overallStats = getAllRealmsOverallStats(progress);

  const globalPercent = overallStats.grandMaxStars > 0
    ? Math.round((overallStats.grandTotalStars / overallStats.grandMaxStars) * 100)
    : 0;

  // Next recommended unlocked gate in the current realm
  const nextPlayableGate = useMemo(() => {
    const firstUnpassed = activeRealm.gates.find(
      g => isGateUnlocked(progress, activeRealm.id, g.id) && getGateStars(progress, g.id) === 0
    );
    return firstUnpassed || activeRealm.gates[0];
  }, [activeRealm, progress]);

  const handleRealmTabClick = (realmId) => {
    triggerHaptic('chipTap');
    setSelectedRealmId(realmId);
    onSelectRealm?.(realmId);
  };

  return (
    <div className="w-full flex-1 flex flex-col p-1 sm:p-2 lg:p-0 min-h-0 lg:overflow-hidden gap-2.5 sm:gap-3 animate-fade-in select-none">
      {/* 3-Zone Global Mastery Header */}
      <div className="w-full arena-surface rounded-2xl px-2.5 sm:px-4 lg:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base sm:text-xl shrink-0">🏛️</span>
          <h2 className="text-xs sm:text-base font-black text-slate-100 tracking-tight truncate">
            {isEn ? 'Skill Realms' : 'Cung Điện Kỹ Năng'}
          </h2>
          <HeadingInfoTip
            title={isEn ? 'Skill Realms (16 Gates)' : 'Cung Điện Kỹ Năng (16 Ải)'}
            content={isEn 
              ? '• Conquer 16 official Cambridge Part & Task Gates across 4 skills\n• Earn 1-3 Stars per Gate based on accuracy\n• Clear all Gates in a Realm (1★+) to unlock its Realm Guardian Boss!'
              : '• Chinh phục 16 Ải chuẩn Part & Task Cambridge thuộc 4 kỹ năng\n• Đạt 1-3 Sao mỗi Ải theo độ chính xác\n• Vượt qua toàn bộ Ải (1★+) của một kỹ năng để mở khóa Thủ Lĩnh Cung Điện!'}
            dark={true}
            isEn={isEn}
          />
        </div>

        {/* Center: Desktop Global Mastery Progress Bar */}
        <div className="hidden md:flex items-center gap-3 flex-1 max-w-md px-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-300 shrink-0">
            {isEn ? 'Global Mastery' : 'Tiến Độ Tổng'}
          </span>
          <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(globalPercent, 2)}%` }}
            />
          </div>
          <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0">
            {globalPercent}%
          </span>
        </div>

        {/* Right: Grand Star Counter Pill */}
        <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-xs sm:text-sm shrink-0">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{overallStats.grandTotalStars}/{overallStats.grandMaxStars}</span>
        </div>
      </div>

      {/* 4-Room Segmented Switcher Tabs (Compact 1-row grid with mini mastery bar on sm+) */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2 lg:gap-3 shrink-0">
        {SKILL_REALMS.map(realm => {
          const isSelected = realm.id === selectedRealmId;
          const rStats = getRealmStats(progress, realm.id);
          const themeStyle = REALM_THEME_STYLES[realm.id] || REALM_THEME_STYLES.listening;
          const rPercent = rStats.maxStars > 0 ? Math.round((rStats.totalStars / rStats.maxStars) * 100) : 0;
          const shortName = {
            listening: isEn ? 'Listening' : 'Nghe',
            reading: isEn ? 'Reading' : 'Đọc',
            writing: isEn ? 'Writing' : 'Viết',
            speaking: isEn ? 'Speaking' : 'Nói'
          }[realm.id] || (isEn ? realm.nameEn : realm.nameVi);
          
          return (
            <button
              key={realm.id}
              type="button"
              onClick={() => handleRealmTabClick(realm.id)}
              className={`flex flex-col items-center sm:items-stretch py-1.5 px-1.5 sm:p-3 rounded-xl sm:rounded-2xl border text-center sm:text-left transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? themeStyle.selected
                  : 'bg-slate-900/65 hover:bg-slate-900/90 border-slate-800/90 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-center sm:justify-between gap-1 w-full">
                <span className="text-base sm:text-xl leading-none">{realm.icon}</span>
                <div className="flex items-center gap-0.5 font-mono text-[10px] sm:text-xs font-black text-amber-300">
                  <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-400 fill-amber-400" />
                  <span>{rStats.totalStars}/{rStats.maxStars}</span>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-between gap-1.5 w-full mt-1">
                <span className={`text-[11px] sm:text-sm font-black truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {shortName}
                </span>
                <span className="hidden sm:inline text-[10px] font-mono text-slate-400 shrink-0">
                  {rStats.passedGates || 0}/{rStats.totalGates || realm.gates.length}
                </span>
              </div>

              {/* Desktop Mini Progress Bar */}
              <div className="hidden sm:block w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden mt-2 border border-slate-800/70">
                <div
                  className={`h-full bg-gradient-to-r ${themeStyle.bar} rounded-full transition-all duration-500`}
                  style={{ width: `${rPercent}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Scrollable Content Area on Desktop (lg:overflow-y-auto), Flat Flow on Mobile */}
      <div className="w-full lg:flex-1 lg:overflow-y-auto lg:pr-1 flex flex-col gap-3 lg:gap-4 pb-2 custom-scrollbar">
        {/* Gates Showcase Grid (Mobile: Vertical Rail, Desktop: Spacious 3-4 Col Game Cards) */}
        <div className="relative flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 pl-5 md:pl-0">
          {/* Vertical Progression Rail (Mobile Journey Path) */}
          <div className="md:hidden absolute left-[9px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-amber-500/50 via-slate-700/70 to-amber-500/30 rounded-full pointer-events-none" />

          {activeRealm.gates.map(gate => {
            const gateStars = getGateStars(progress, gate.id);
            const unlocked = isGateUnlocked(progress, activeRealm.id, gate.id);
            const gateProg = progress?.gates?.[gate.id];
            const nodeDotClass = gateStars >= 3
              ? 'bg-amber-400 border-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
              : gateStars >= 1
                ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                : unlocked
                  ? 'bg-amber-500/90 border-amber-200 animate-pulse'
                  : 'bg-slate-800 border-slate-600';

            return (
              <div key={gate.id} className="relative h-full">
                <span className={`md:hidden absolute -left-[16px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 z-10 ${nodeDotClass}`} />
                <ArenaGatePortalCard
                  gate={gate}
                  stars={gateStars}
                  isUnlocked={unlocked}
                  bestScore={gateProg?.bestScore || 0}
                  accentClass={activeTheme.cardAccent}
                  partBadgeClass={activeTheme.partBadge}
                  onEnterGate={onEnterGate}
                />
              </div>
            );
          })}
        </div>

        {/* Bottom 2-Column Showcase: Realm Guardian Boss Stage (7 cols) + Atli Skill Coach (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch shrink-0">
          {/* LEFT: Realm Guardian Climax Boss Stage */}
          <div className={`relative lg:col-span-7 p-3.5 sm:p-5 rounded-2xl border flex flex-col justify-between gap-3.5 overflow-hidden shadow-lg ${
            realmStats.isGuardianDefeated
              ? 'arena-surface-gold ring-1 ring-amber-400/40'
              : realmStats.isGuardianUnlocked
                ? 'arena-surface-gold ring-1 ring-amber-400/60'
                : 'arena-surface'
          }`}>
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeTheme.bossGlow} opacity-80`} />

            <div className="relative flex items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-slate-900/90 border-2 border-amber-500/50 flex items-center justify-center text-2xl sm:text-3xl shrink-0 shadow-inner">
                  {activeRealm.guardian.icon}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 shrink-0">
                      {isEn ? 'Realm Guardian Boss' : 'Thủ Lĩnh Cung Điện'}
                    </span>
                    {realmStats.isGuardianDefeated && (
                      <span className="text-[10px] font-black text-emerald-300 uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35">
                        👑 {isEn ? 'Conquered' : 'Đã Hạ Gục'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-lg font-black text-white truncate mt-0.5">
                    {isEn ? activeRealm.guardian.nameEn : activeRealm.guardian.nameVi}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5">
                    {realmStats.isGuardianDefeated
                      ? (isEn ? 'Guardian defeated! Rematch anytime to sharpen mastery.' : 'Bạn đã hạ gục Thủ Lĩnh! Có thể tái đấu bất cứ lúc nào.')
                      : realmStats.isGuardianUnlocked
                        ? (isEn ? 'All Gate Seals broken! Challenge the Guardian now for maximum glory.' : 'Toàn bộ Ấn Phong đã mở! Khiêu chiến Thủ Lĩnh ngay để nhận vinh quang.')
                        : (isEn ? `Earn at least 1★ in all ${activeRealm.gates.length} Gates below to break the Guardian Seal.` : `Đạt tối thiểu 1★ ở cả ${activeRealm.gates.length} Ải để phá vỡ Ấn Phong Thủ Lĩnh.`)}
                  </p>
                </div>
              </div>

              {realmStats.isGuardianUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('chipTap');
                    onChallengeGuardian?.(activeRealm);
                  }}
                  className="arena-btn-gold flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl font-black text-xs sm:text-sm cursor-pointer shrink-0"
                >
                  <Crown className="w-4 h-4" />
                  <span>{realmStats.isGuardianDefeated ? (isEn ? 'Rematch' : 'Tái Đấu') : (isEn ? 'Challenge' : 'Khiêu Chiến')}</span>
                </button>
              ) : (
                <span className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/75 text-slate-400 text-xs font-mono font-bold border border-slate-800 shrink-0">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{rStatsSummary(realmStats)}</span>
                </span>
              )}
            </div>

            {/* Gate Seal Unlock Strip (Visual Gate 1..N Lock/Pass Indicators) */}
            <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2.5 border-t border-slate-800/80">
              {activeRealm.gates.map(gate => {
                const passed = getGateStars(progress, gate.id) >= 1;
                return (
                  <div
                    key={gate.id}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold ${
                      passed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-500'
                    }`}
                  >
                    {passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-slate-600 shrink-0" />
                    )}
                    <span className="truncate">{gate.partLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT (Desktop): Atli Realm Master Coach + Quick Continue CTA */}
          <div className="hidden lg:flex lg:col-span-5 arena-surface-gold rounded-2xl p-5 flex-col justify-between gap-3.5">
            <div className="flex items-start gap-3">
              <div className="relative w-12 h-12 rounded-2xl overflow-hidden border-2 border-amber-400/80 shrink-0 shadow-md">
                <img
                  src="/mascot/atli_hero.webp"
                  alt="Atli Coach"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-950" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    {isEn ? `Atli • ${activeRealm.nameEn} Coach` : `Atli • Cố Vấn ${activeRealm.nameVi}`}
                  </span>
                </div>
                <p className="text-xs xl:text-sm text-slate-200 leading-relaxed">
                  {isEn ? activeTheme.coachEn : activeTheme.coachVi}
                </p>
              </div>
            </div>

            {nextPlayableGate && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('chipTap');
                  onEnterGate?.(nextPlayableGate);
                }}
                className="arena-btn-gold w-full py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Swords className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isEn
                    ? `Continue: ${nextPlayableGate.partLabel} — ${nextPlayableGate.titleEn}`
                    : `Tiếp Tục: ${nextPlayableGate.partLabel} — ${nextPlayableGate.titleVi}`}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function rStatsSummary(realmStats) {
  return `${realmStats.passedGates || 0}/${realmStats.totalGates || 4}`;
}
