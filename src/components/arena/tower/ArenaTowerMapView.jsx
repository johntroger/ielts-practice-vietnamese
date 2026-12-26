/**
 * src/components/arena/tower/ArenaTowerMapView.jsx
 * 
 * Interactive Procedural Map for the Tower of Babel Roguelite Expedition.
 * Features a Split-Command Desktop Layout (Ascension Path + Tactical Briefing & RPG Relic Vault)
 * and a compact single-column vertical ladder on Mobile.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '../../../i18n';
import { 
  TOWER_NODE_TYPES,
  TOWER_BOSS_ROSTER
} from '../../../services/gamification/towerOfBabelEngine.js';
import { 
  Shield, 
  Coins, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  RotateCcw,
  Lock,
  CheckCircle2,
  Skull,
  Swords,
  Compass
} from 'lucide-react';
import { triggerHaptic } from '../../../utils/hapticHelper.js';

const DIFFICULTY_META = {
  easy: { labelEn: 'Easy • Band 4.0–5.0', labelVi: 'Dễ • Band 4.0–5.0', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' },
  medium: { labelEn: 'Medium • Band 5.5–6.5', labelVi: 'Trung Bình • Band 5.5–6.5', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/35' },
  hard: { labelEn: 'Hard • Band 7.0–8.0', labelVi: 'Khó • Band 7.0–8.0', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/35' },
  nightmare: { labelEn: 'Master • Band 8.5–9.0', labelVi: 'Siêu Khó • Band 8.5–9.0', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35' }
};

function getNodeTheme(type) {
  switch (type) {
    case TOWER_NODE_TYPES.BOSS:
      return {
        badge: 'bg-gradient-to-br from-amber-500/30 to-rose-600/35 border-rose-500/60 text-amber-200 ring-1 ring-amber-400/30',
        pill: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        glow: 'from-rose-600/20 via-amber-500/10 to-transparent',
        tagEn: 'FINAL BOSS',
        tagVi: 'TRÙM CUỐI',
        atliImg: '/mascot/atli_thinking.webp',
        briefEn: 'Face the Floor 10 Guardian in a multi-turn HP clash. Fast, accurate answers deal critical damage; wrong traps drain shields.',
        briefVi: 'Đối đầu Hộ Thần Tầng 10 trong trận chiến thanh máu. Trả lời nhanh & chuẩn để gây Chí Mạng; dính bẫy sẽ mất Khiên.',
        tipEn: 'Stay calm on C1 distractors — every combo hit breaks the Guardian faster!',
        tipVi: 'Giữ bình tĩnh trước bẫy C1 — chuỗi trả lời đúng liên tiếp sẽ phá giáp Trùm cực nhanh!'
      };
    case TOWER_NODE_TYPES.ELITE:
      return {
        badge: 'bg-purple-950/70 border-purple-500/60 text-purple-200',
        pill: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        glow: 'from-purple-600/20 via-indigo-500/10 to-transparent',
        tagEn: 'ELITE',
        tagVi: 'TINH ANH',
        atliImg: '/mascot/atli_thinking.webp',
        briefEn: 'High-stakes Cambridge examiner encounter. Conquer tougher traps to claim a guaranteed Relic and heavy Gold.',
        briefVi: 'Chạm trán Giám khảo Tinh Anh với bẫy nâng cao. Chiến thắng để nhận chắc chắn 1 Cổ Vật và nhiều Vàng.',
        tipEn: 'Watch out for paraphrased qualifiers — clear this floor to unlock a Relic!',
        tipVi: 'Cẩn thận bẫy từ đồng nghĩa — vượt qua tầng này bạn sẽ mở khóa 1 Cổ Vật mới!'
      };
    case TOWER_NODE_TYPES.TREASURE:
      return {
        badge: 'bg-amber-950/60 border-amber-500/60 text-amber-300',
        pill: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        glow: 'from-amber-500/20 via-yellow-500/10 to-transparent',
        tagEn: 'TREASURE',
        tagVi: 'KHO BÁU',
        atliImg: '/mascot/atli_treasure.webp',
        briefEn: 'An unguarded Ancient Vault awaits! Choose 1 of 3 synergistic Relics to power up the rest of your ascent.',
        briefVi: 'Hầm Kho Báu cổ đại không có kẻ địch! Chọn 1 trong 3 Cổ Vật để cộng hưởng sức mạnh cho các tầng tiếp theo.',
        tipEn: 'Pick a Relic that covers your weak spot — shields, timer, or bonus damage!',
        tipVi: 'Hãy chọn Cổ Vật bù vào điểm yếu hiện tại: hồi Khiên, thêm Giờ hay tăng sát thương!'
      };
    case TOWER_NODE_TYPES.CAMPFIRE:
      return {
        badge: 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300',
        pill: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        glow: 'from-emerald-500/20 via-teal-500/10 to-transparent',
        tagEn: 'CAMPFIRE',
        tagVi: 'TRẠI NGHỈ',
        atliImg: '/mascot/atli_comfort.webp',
        briefEn: 'A safe sanctuary along the ascent. Rest to restore +2 Shields or sharpen your focus by purging a past mistake.',
        briefVi: 'Trạm dừng chân an toàn giữa tháp. Chọn hồi ngay +2 Khiên hoặc thanh tẩy lỗi sai cũ để lấy lại phong độ.',
        tipEn: 'Catch your breath here before the harder upper floors begin.',
        tipVi: 'Nghỉ ngơi hồi Khiên tại đây trước khi bước lên các tầng thử thách phía trên nhé!'
      };
    case TOWER_NODE_TYPES.SHOP:
      return {
        badge: 'bg-cyan-950/60 border-cyan-500/60 text-cyan-300',
        pill: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        glow: 'from-cyan-500/20 via-sky-500/10 to-transparent',
        tagEn: 'MERCHANT',
        tagVi: 'CỬA HÀNG',
        atliImg: '/mascot/atli_treasure.webp',
        briefEn: 'Spend your Expedition Gold with the Mystic Scholar on powerful Relics, Shield Elixirs, and 50/50 Trap Bombs.',
        briefVi: 'Dùng Vàng leo tháp mua Cổ Vật quý, Đan Dược hồi Khiên hoặc Bom Triệt Tiêu Bẫy 50/50 từ Học Giả Thần Bí.',
        tipEn: 'Stock up on a Shield Elixir or Trap Bomb if you are gearing up for the Boss.',
        tipVi: 'Nên tích trữ ít nhất 1 Đan Dược hoặc Bom 50/50 nếu sắp đụng độ Trùm cuối!'
      };
    default:
      return {
        badge: 'bg-slate-800/80 border-slate-600/70 text-slate-200',
        pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
        glow: 'from-amber-500/15 via-indigo-500/10 to-transparent',
        tagEn: 'BATTLE',
        tagVi: 'CHIẾN ĐẤU',
        atliImg: '/mascot/atli_hero.webp',
        briefEn: 'Standard Cambridge reflex skirmish. Clear the chamber to earn Expedition Gold and unlock the next floor.',
        briefVi: 'Trận chiến phản xạ Cambridge tiêu chuẩn. Vượt qua để nhận Vàng leo tháp và mở đường lên tầng tiếp theo.',
        tipEn: 'Answer cleanly to keep all your Shields intact for the Elite and Boss floors!',
        tipVi: 'Giữ trọn Khiên ở các tầng mở màn để tích lợi thế cho tầng Tinh Anh và Trùm!'
      };
  }
}

export default function ArenaTowerMapView({
  runState,
  onEnterFloor,
  onAbandonRun,
  onRestartRun
}) {
  const { isEn } = useTranslation();

  const currentFloorIdx = runState?.currentFloorIndex || 0;
  const floors = runState?.floors || [];
  const [inspectedIdx, setInspectedIdx] = useState(currentFloorIdx);

  useEffect(() => {
    setInspectedIdx(currentFloorIdx);
  }, [currentFloorIdx]);

  const inspectedFloor = floors[inspectedIdx] || floors[currentFloorIdx];
  const bossInfo = TOWER_BOSS_ROSTER?.[0] || {
    nameEn: 'The Lexical Inquisitor',
    nameVi: 'Đại Pháp Quan Cổ Ngữ',
    maxHp: 600,
    avatar: '🧙‍♂️'
  };

  const totalFloors = floors.length || 10;
  const clearedCount = Math.min(currentFloorIdx, totalFloors);
  const progressPercent = Math.round(((currentFloorIdx + 1) / totalFloors) * 100);
  const floorsToBoss = Math.max(0, totalFloors - 1 - currentFloorIdx);

  const inspectedTheme = useMemo(
    () => getNodeTheme(inspectedFloor?.type),
    [inspectedFloor?.type]
  );

  if (!runState) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const relics = runState.relics || [];
  const relicSlotCount = Math.max(6, relics.length);
  const inspectedIsCurrent = inspectedIdx === currentFloorIdx;
  const inspectedIsPast = inspectedIdx < currentFloorIdx;
  const diffMeta = inspectedFloor?.difficulty ? DIFFICULTY_META[inspectedFloor.difficulty] : null;

  return (
    <div className="w-full flex-1 flex flex-col p-1 sm:p-2 lg:p-0 min-h-0 lg:overflow-hidden gap-2.5 sm:gap-3 animate-fade-in select-none">
      {/* Unified 3-Zone Expedition Command HUD */}
      <div className="w-full arena-surface rounded-2xl px-2.5 sm:px-4 lg:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        {/* Left: Core Vitality & Currency Pills */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono font-black text-xs sm:text-sm shrink-0"
            title={isEn ? 'Expedition Gold' : 'Vàng leo tháp'}
          >
            <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{runState.gold || 0}</span>
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 font-mono font-black text-xs sm:text-sm shrink-0"
            title={isEn ? 'Remaining Shields' : 'Khiên còn lại'}
          >
            <Shield className="w-3.5 h-3.5 text-rose-400 fill-rose-500/30 shrink-0" />
            <span>{runState.shields}/{runState.maxShields || 5}</span>
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 font-mono font-black text-xs sm:text-sm shrink-0"
            title={isEn ? 'Expedition Timer' : 'Thời gian còn lại'}
          >
            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>{formatTime(runState.timeRemaining || 0)}</span>
          </div>
        </div>

        {/* Center: Desktop Ascension Progress Track */}
        <div className="hidden md:flex items-center gap-3 flex-1 max-w-md px-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 shrink-0">
            {isEn ? `Floor ${Math.min(currentFloorIdx + 1, totalFloors)}/${totalFloors}` : `Tầng ${Math.min(currentFloorIdx + 1, totalFloors)}/${totalFloors}`}
          </span>
          <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(251,191,36,0.5)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-400 shrink-0">
            {bossInfo.avatar} {isEn ? 'Boss' : 'Trùm'}
          </span>
        </div>

        {/* Right: Expedition Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onRestartRun && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('chipTap');
                onRestartRun();
              }}
              className="flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 font-bold px-2.5 py-1.5 min-h-[32px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 transition-all cursor-pointer active:scale-95"
              title={isEn ? 'Start a fresh expedition from Floor 1' : 'Bắt đầu lại chuyến leo tháp từ Tầng 1'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Restart' : 'Làm Lại'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic('chipTap');
              onAbandonRun?.();
            }}
            className="text-xs text-slate-400 hover:text-rose-400 font-semibold px-2.5 py-1.5 min-h-[32px] rounded-xl border border-transparent hover:border-rose-500/30 hover:bg-rose-950/30 transition-all cursor-pointer"
          >
            {isEn ? 'Abandon' : 'Rút Lui'}
          </button>
        </div>
      </div>

      {/* Mobile-Only Compact Relics Strip */}
      {relics.length > 0 && (
        <div className="lg:hidden w-full bg-slate-900/70 border border-slate-800/80 rounded-xl px-2.5 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEn ? 'Relics:' : 'Cổ Vật:'}</span>
          </span>
          {relics.map((relic, idx) => (
            <div
              key={relic.id || idx}
              className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 font-bold shrink-0"
              title={isEn ? `${relic.nameEn}: ${relic.descEn}` : `${relic.nameVi}: ${relic.descVi}`}
            >
              <span className="text-sm">{relic.icon}</span>
              <span className="truncate max-w-[120px]">{isEn ? relic.nameEn : relic.nameVi}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main Split-Command Layout: Left Ascension Map (7 cols) + Right Tactical Briefing & Loadout (5 cols) */}
      <div className="w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 lg:overflow-hidden">
        {/* LEFT COLUMN: Vertical Ascension Tower Path */}
        <div className="lg:col-span-7 flex flex-col min-h-0 arena-surface rounded-2xl overflow-hidden">
          <div className="px-3.5 sm:px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2 bg-slate-950/40 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs sm:text-sm font-black tracking-tight text-slate-100 truncate">
                {isEn ? 'Ascension Path' : 'Bản Đồ Leo Tháp'}
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/70">
                {clearedCount}/{totalFloors} {isEn ? 'Cleared' : 'Đã Qua'}
              </span>
            </div>
            <span className="hidden sm:inline text-[11px] text-slate-400">
              {isEn ? 'Click any floor to scout' : 'Chọn tầng để xem trước'}
            </span>
          </div>

          <div className="w-full lg:flex-1 p-2.5 sm:p-4 lg:overflow-y-auto overflow-x-hidden flex flex-col-reverse gap-2 relative pl-7 sm:pl-9 custom-scrollbar">
            {/* Vertical Glowing Ascension Spine */}
            <div className="absolute left-[15px] sm:left-[19px] top-5 bottom-5 w-0.5 bg-gradient-to-t from-emerald-500/70 via-amber-400/60 to-rose-500/80 rounded-full pointer-events-none" />

            {floors.map((floor, idx) => {
              const isCurrent = idx === currentFloorIdx;
              const isPast = idx < currentFloorIdx;
              const isInspected = idx === inspectedIdx;
              const theme = getNodeTheme(floor.type);

              const ladderDot = isCurrent
                ? 'bg-amber-400 border-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.95)] scale-110'
                : isPast
                  ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_6px_rgba(52,211,153,0.6)]'
                  : floor.type === TOWER_NODE_TYPES.BOSS
                    ? 'bg-rose-500 border-rose-200 shadow-[0_0_8px_rgba(244,63,94,0.7)]'
                    : 'bg-slate-800 border-slate-600';

              return (
                <div
                  key={floor.floorNumber}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    triggerHaptic('chipTap');
                    setInspectedIdx(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectedIdx(idx);
                    }
                  }}
                  className={`group relative w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl border gap-2.5 transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? 'arena-surface-gold text-white ring-1 ring-amber-400/60 shadow-[0_6px_22px_rgba(245,158,11,0.16)]'
                      : isPast
                        ? 'bg-slate-900/75 hover:bg-slate-900 border-emerald-500/25 hover:border-emerald-400/45 text-slate-200'
                        : floor.type === TOWER_NODE_TYPES.BOSS
                          ? 'bg-gradient-to-r from-rose-950/35 via-slate-900/70 to-amber-950/25 hover:from-rose-950/50 border-rose-500/35 hover:border-rose-400/60 text-slate-200'
                          : 'bg-slate-900/55 hover:bg-slate-900/85 border-slate-800/90 hover:border-slate-700 text-slate-300'
                  } ${isInspected && !isCurrent ? 'ring-1 ring-amber-400/50 bg-slate-900/90' : ''}`}
                >
                  {/* Timeline Node Dot */}
                  <span className={`absolute -left-[18px] sm:-left-[22px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 z-10 transition-transform ${ladderDot}`} />

                  {/* Left: Icon + Title + Type Pill */}
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <div className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-black text-base sm:text-lg border shrink-0 shadow-inner ${theme.badge}`}>
                      <span>{floor.icon}</span>
                      {isCurrent && (
                        <img
                          src="/mascot/atli_hero.webp"
                          alt="Atli"
                          className="w-5 h-5 rounded-full object-cover border border-amber-300 absolute -bottom-1 -right-1 shadow-md"
                        />
                      )}
                    </div>

                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className={`font-extrabold text-xs sm:text-sm leading-snug truncate ${
                          isCurrent ? 'text-amber-100' : isPast ? 'text-slate-200' : 'text-slate-300'
                        }`}>
                          {isEn ? floor.titleEn : floor.titleVi}
                        </span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-wider shrink-0">
                            {isEn ? 'NOW' : 'HIỆN TẠI'}
                          </span>
                        )}
                        {isPast && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className={`text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border ${theme.pill}`}>
                          {isEn ? theme.tagEn : theme.tagVi}
                        </span>
                        {floor.rewardGold > 0 && (
                          <span className="text-[10px] sm:text-[11px] font-mono font-bold text-amber-300/90">
                            +{floor.rewardGold}🪙
                          </span>
                        )}
                        {floor.dropsRelic && (
                          <span className="text-[10px] sm:text-[11px] font-bold text-cyan-300">
                            • 💎 {isEn ? 'Relic' : 'Cổ Vật'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Action or Status */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCurrent ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic('chipTap');
                          onEnterFloor?.(floor, false);
                        }}
                        className="arena-btn-gold shrink-0 flex items-center justify-center gap-1 px-3 sm:px-4 py-1.5 min-h-[36px] rounded-xl font-black text-xs cursor-pointer"
                      >
                        <span>{isEn ? 'Enter' : 'Tiến Vào'}</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    ) : isPast ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic('chipTap');
                          onEnterFloor?.(floor, true);
                        }}
                        className="arena-btn-obsidian shrink-0 flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-xl font-bold text-[11px] cursor-pointer"
                        title={isEn ? `Replay Floor ${floor.floorNumber}` : `Chơi lại Tầng ${floor.floorNumber}`}
                      >
                        <RotateCcw className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{isEn ? 'Replay' : 'Chơi Lại'}</span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/80">
                        <Lock className="w-3 h-3" />
                        <span className="hidden sm:inline">{isEn ? 'Locked' : 'Khóa'}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (Desktop): Tactical Floor Briefing + Boss Tracker + RPG Relic Vault */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-3.5 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
          {/* 1. Selected Floor Tactical Briefing Hero Card */}
          {inspectedFloor && (
            <div className="relative arena-surface-gold rounded-2xl p-5 flex flex-col gap-4 overflow-hidden shrink-0">
              {/* Ambient Room Glow */}
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${inspectedTheme.glow} opacity-90`} />

              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border-2 shrink-0 shadow-lg ${inspectedTheme.badge}`}>
                    {inspectedFloor.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${inspectedTheme.pill}`}>
                        {isEn ? inspectedTheme.tagEn : inspectedTheme.tagVi}
                      </span>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        inspectedIsCurrent
                          ? 'bg-amber-400 text-slate-950'
                          : inspectedIsPast
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {inspectedIsCurrent
                          ? (isEn ? 'Active Chamber' : 'Tầng Hiện Tại')
                          : inspectedIsPast
                            ? (isEn ? 'Cleared' : 'Đã Vượt Qua')
                            : (isEn ? 'Scouting Ahead' : 'Xem Trước')}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white leading-snug tracking-tight">
                      {isEn ? inspectedFloor.titleEn : inspectedFloor.titleVi}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Room Briefing Text */}
              <p className="relative text-xs xl:text-sm text-slate-300 leading-relaxed">
                {isEn ? inspectedTheme.briefEn : inspectedTheme.briefVi}
              </p>

              {/* Chamber Stats & Rewards Chips */}
              <div className="relative grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-950/65 border border-slate-800/90 flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isEn ? 'Rewards' : 'Phần Thưởng'}
                  </span>
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    {inspectedFloor.rewardGold > 0 ? `+${inspectedFloor.rewardGold} 🪙` : null}
                    {inspectedFloor.dropsRelic ? (isEn ? '💎 Relic Drop' : '💎 Cổ Vật') : null}
                    {!inspectedFloor.rewardGold && !inspectedFloor.dropsRelic && (
                      <span className="text-emerald-300">
                        {inspectedFloor.type === TOWER_NODE_TYPES.CAMPFIRE
                          ? (isEn ? '🛡️ +2 Shields / Purge' : '🛡️ +2 Khiên / Xóa Lỗi')
                          : (isEn ? '🧪 Relics & Potions' : '🧪 Cổ Vật & Đan Dược')}
                      </span>
                    )}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/65 border border-slate-800/90 flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isEn ? 'Challenge Tier' : 'Độ Khó'}
                  </span>
                  {diffMeta ? (
                    <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md border w-fit mt-0.5 ${diffMeta.cls}`}>
                      {isEn ? diffMeta.labelEn : diffMeta.labelVi}
                    </span>
                  ) : (
                    <span className="text-xs font-black text-cyan-300">
                      {isEn ? 'Safe Tactical Floor' : 'Tầng Chiến Thuật An Toàn'}
                    </span>
                  )}
                </div>
              </div>

              {/* Atli Tactical Tip */}
              <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-950/75 border border-amber-500/25">
                <img
                  src={inspectedTheme.atliImg}
                  alt="Atli"
                  className="w-10 h-10 rounded-xl object-cover border border-amber-400/70 shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                    {isEn ? 'Atli Tactical Tip' : 'Mẹo Chiến Thuật Từ Atli'}
                  </span>
                  <p className="text-xs text-slate-300 leading-snug">
                    {isEn ? inspectedTheme.tipEn : inspectedTheme.tipVi}
                  </p>
                </div>
              </div>

              {/* Primary CTA */}
              <div className="relative pt-0.5">
                {inspectedIsCurrent ? (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('chipTap');
                      onEnterFloor?.(inspectedFloor, false);
                    }}
                    className="arena-btn-gold w-full py-3 px-5 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer tracking-wide"
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      {isEn
                        ? `Enter Floor ${inspectedFloor.floorNumber}`
                        : `Tiến Vào Tầng ${inspectedFloor.floorNumber}`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : inspectedIsPast ? (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('chipTap');
                      onEnterFloor?.(inspectedFloor, true);
                    }}
                    className="arena-btn-obsidian w-full py-2.5 px-5 rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isEn
                        ? `Replay Floor ${inspectedFloor.floorNumber}`
                        : `Chơi Lại Tầng ${inspectedFloor.floorNumber}`}
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-400 font-semibold">
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {isEn
                          ? `Clear Floor ${currentFloorIdx + 1} first`
                          : `Vượt qua Tầng ${currentFloorIdx + 1} trước`}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectedIdx(currentFloorIdx)}
                      className="text-amber-300 hover:text-amber-200 font-black underline underline-offset-2 cursor-pointer shrink-0"
                    >
                      {isEn ? `Go to Floor ${currentFloorIdx + 1}` : `Về Tầng ${currentFloorIdx + 1}`}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. Floor 10 Boss Countdown Tracker */}
          <div className="arena-surface rounded-2xl p-4 flex items-center justify-between gap-3 border-rose-500/25 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600/30 to-amber-500/20 border border-rose-500/45 flex items-center justify-center text-2xl shrink-0">
                {bossInfo.avatar}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-300">
                    {isEn ? 'Floor 10 Guardian' : 'Hộ Thần Tầng 10'}
                  </span>
                </div>
                <p className="text-sm font-black text-slate-100 truncate">
                  {isEn ? bossInfo.nameEn : bossInfo.nameVi}
                </p>
                <p className="text-[11px] text-slate-400">
                  {floorsToBoss === 0
                    ? (isEn ? 'Final battle ready!' : 'Sẵn sàng quyết chiến!')
                    : (isEn ? `${floorsToBoss} floors away • ${bossInfo.maxHp} HP` : `Còn ${floorsToBoss} tầng nữa • ${bossInfo.maxHp} HP`)}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 font-mono font-black text-xs shrink-0">
              {progressPercent}%
            </span>
          </div>

          {/* 3. RPG Relic Loadout Vault */}
          <div className="arena-surface rounded-2xl p-4 flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEn ? 'Relic Vault' : 'Khay Cổ Vật'}</span>
              </span>
              <span className="text-[11px] font-mono font-bold text-slate-400">
                {relics.length}/{relicSlotCount} {isEn ? 'Equipped' : 'Đang Mang'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: relicSlotCount }).map((_, idx) => {
                const relic = relics[idx];
                if (relic) {
                  const rarityBorder =
                    relic.rarity === 'legendary'
                      ? 'border-amber-400/70 bg-amber-950/35 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                      : relic.rarity === 'rare'
                        ? 'border-purple-400/60 bg-purple-950/35'
                        : 'border-cyan-500/45 bg-slate-900/80';
                  return (
                    <div
                      key={relic.id || idx}
                      className={`p-2 rounded-xl border flex flex-col items-center text-center gap-1 transition-transform hover:scale-[1.02] cursor-help ${rarityBorder}`}
                      title={isEn ? `${relic.nameEn}: ${relic.descEn}` : `${relic.nameVi}: ${relic.descVi}`}
                    >
                      <span className="text-xl leading-none">{relic.icon}</span>
                      <span className="text-[10px] font-bold text-slate-200 leading-tight line-clamp-1 w-full">
                        {isEn ? relic.nameEn : relic.nameVi}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={`empty-${idx}`}
                    className="p-2 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center gap-1 min-h-[54px] text-slate-600"
                    title={isEn ? 'Clear Elite, Treasure, or Shop floors to collect Relics' : 'Vượt tầng Tinh Anh, Kho Báu hoặc Cửa Hàng để nhận Cổ Vật'}
                  >
                    <Sparkles className="w-3.5 h-3.5 opacity-30" />
                    <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60">
                      {isEn ? 'Empty' : 'Trống'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
