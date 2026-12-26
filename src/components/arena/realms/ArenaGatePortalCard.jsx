/**
 * src/components/arena/realms/ArenaGatePortalCard.jsx
 * 
 * Interactive Portal Card representing an individual IELTS Part/Task Gate.
 * Compact horizontal row on mobile; vertical game-card showcase on desktop (md+).
 */

import React from 'react';
import { Star, Lock, Zap, ChevronRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '../../../i18n';
import { triggerHaptic } from '../../../utils/hapticHelper.js';

export default function ArenaGatePortalCard({
  gate,
  stars = 0,
  isUnlocked = false,
  bestScore = 0,
  accentClass = 'from-cyan-500/15 via-slate-900/90 to-slate-950/90',
  partBadgeClass = 'bg-indigo-500/20 text-indigo-300 border-indigo-500/35',
  onEnterGate
}) {
  const { isEn } = useTranslation();

  const isMastered = stars >= 3;
  const isPassed = stars >= 1;

  const handleCardClick = () => {
    if (!isUnlocked) {
      triggerHaptic('boundaryAlert');
      return;
    }
    triggerHaptic('chipTap');
    onEnterGate?.(gate);
  };

  return (
    <div
      onClick={handleCardClick}
      title={isEn ? `${gate.titleEn}: ${gate.descEn}` : `${gate.titleVi}: ${gate.descVi}`}
      className={`group relative flex flex-col justify-between p-2.5 sm:p-3.5 md:p-4 md:min-h-[205px] rounded-2xl border transition-all duration-200 select-none overflow-hidden ${
        !isUnlocked
          ? 'bg-slate-950/65 border-slate-800/75 opacity-70 cursor-not-allowed'
          : isMastered
            ? 'arena-surface-gold hover:border-amber-400 hover:shadow-[0_10px_28px_rgba(245,158,11,0.18)] cursor-pointer ring-1 ring-amber-400/35 md:hover:-translate-y-0.5'
            : isPassed
              ? `bg-gradient-to-br ${accentClass} border-emerald-500/40 hover:border-emerald-400/80 hover:shadow-lg cursor-pointer md:hover:-translate-y-0.5`
              : `bg-gradient-to-br ${accentClass} border-amber-500/45 hover:border-amber-400 hover:shadow-[0_10px_26px_rgba(245,158,11,0.14)] cursor-pointer md:hover:-translate-y-0.5`
      }`}
    >
      {/* Top Row: Part Label, Band Badge & 3-Star Mastery */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${
            isUnlocked ? partBadgeClass : 'bg-slate-800/80 text-slate-400 border-slate-700/70'
          }`}>
            {gate.partLabel}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900/90 text-slate-300 border border-slate-700/80 truncate">
            {gate.targetBand}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {[1, 2, 3].map(starNum => {
            const hasStar = stars >= starNum;
            return (
              <Star
                key={starNum}
                className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-transform duration-200 ${
                  hasStar
                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.55)]'
                    : 'text-slate-700 fill-slate-800/80'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Middle Body: Title + Description + Mobile Inline CTA */}
      <div className="flex md:flex-col items-center md:items-stretch justify-between gap-2.5 md:gap-2 flex-1">
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className={`text-xs sm:text-sm md:text-[15px] font-black leading-snug truncate md:whitespace-normal md:line-clamp-2 ${
              isUnlocked ? 'text-slate-100 group-hover:text-white' : 'text-slate-400'
            }`}>
              {isEn ? gate.titleEn : gate.titleVi}
            </h3>
            {isMastered && <CheckCircle2 className="hidden md:inline w-4 h-4 text-amber-400 shrink-0" />}
          </div>
          <p className="hidden sm:block text-[11px] md:text-xs text-slate-400 line-clamp-1 md:line-clamp-2 leading-relaxed mt-1">
            {isEn ? gate.descEn : gate.descVi}
          </p>
        </div>

        {/* Mobile-only compact inline button */}
        <div className="md:hidden shrink-0">
          {isUnlocked ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              className={`flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-xl font-black text-xs cursor-pointer ${
                isMastered
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                  : isPassed
                    ? 'arena-btn-obsidian'
                    : 'arena-btn-gold'
              }`}
            >
              {isPassed ? (
                <>
                  <RotateCcw className="w-3 h-3 text-amber-300" />
                  <span>{isEn ? 'Replay' : 'Chơi lại'}</span>
                </>
              ) : (
                <>
                  <span>{isEn ? 'Enter' : 'Vào'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          ) : (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[10px] text-slate-500 font-bold">
              <Lock className="w-3 h-3 text-slate-500" />
              <span>{isEn ? `Gate ${gate.gateNumber - 1}` : `Ải ${gate.gateNumber - 1}`}</span>
            </span>
          )}
        </div>
      </div>

      {/* Desktop Footer: Reward Meta + Full-Width Action Button */}
      <div className="hidden md:flex flex-col gap-2.5 pt-3 mt-3 border-t border-slate-800/80">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="flex items-center gap-1 font-black text-amber-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>+{gate.baseXp * 5} XP</span>
          </span>
          {bestScore > 0 ? (
            <span className="text-emerald-300 font-bold">
              {isEn ? `Best: ${bestScore}%` : `Cao nhất: ${bestScore}%`}
            </span>
          ) : (
            <span className="text-slate-500 font-semibold">
              {isUnlocked
                ? (isEn ? 'Ready' : 'Sẵn sàng')
                : (isEn ? `Requires Gate ${gate.gateNumber - 1}` : `Cần qua Ải ${gate.gateNumber - 1}`)}
            </span>
          )}
        </div>

        {isUnlocked ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
            className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-black text-xs cursor-pointer transition-all ${
              isMastered
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/50 active:scale-[0.99]'
                : isPassed
                  ? 'arena-btn-obsidian'
                  : 'arena-btn-gold'
            }`}
          >
            {isPassed ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>{isEn ? 'Replay Gate' : 'Chơi Lại Ải'}</span>
              </>
            ) : (
              <>
                <span>{isEn ? 'Enter Gate' : 'Chinh Phục Ải'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        ) : (
          <div className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-500 font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>{isEn ? `Pass Gate ${gate.gateNumber - 1} to Unlock` : `Vượt Ải ${gate.gateNumber - 1} để Mở`}</span>
          </div>
        )}
      </div>
    </div>
  );
}
