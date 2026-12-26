/**
 * src/components/arena/colosseum/ArenaColosseumSummaryModal.jsx
 *
 * Post-match Victory / Draw / Defeat Summary Modal for Atlas Colosseum 1v1 PvP.
 * Mobile-safe scrollable modal (`max-h-[92dvh] overflow-y-auto`).
 */

import React from 'react';
import { Trophy, Coins, RotateCcw, ArrowLeft, CheckCircle2, XCircle, Swords } from 'lucide-react';
import { useTranslation } from '../../../i18n';
import { getColosseumTier } from '../../../services/gamification/colosseumEngine.js';

export default function ArenaColosseumSummaryModal({
  summary,
  onPlayAgain,
  onBackToHub
}) {
  const { isEn } = useTranslation();
  if (!summary) return null;

  const isWin = summary.outcome === 'win';
  const isDraw = summary.outcome === 'draw';
  const tier = getColosseumTier(summary.eloAfter || 1200);
  const mascotSrc = isWin
    ? '/mascot/atli_victory.webp'
    : isDraw
      ? '/mascot/atli_thinking.webp'
      : '/mascot/atli_comfort.webp';

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto arena-surface-gold rounded-3xl p-5 sm:p-6 flex flex-col gap-4 border-2 border-amber-400/45 shadow-2xl custom-scrollbar">
        {/* Hero Result Banner */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shadow-xl ${
            isWin ? 'border-amber-400 ring-4 ring-amber-400/20' : isDraw ? 'border-sky-400' : 'border-rose-400'
          }`}>
            <img src={mascotSrc} alt="Atli Result" className="w-full h-full object-cover" />
          </div>

          <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${
            isWin ? 'text-amber-300' : isDraw ? 'text-sky-300' : 'text-rose-300'
          }`}>
            {summary.forfeitWin
              ? (isEn ? 'FORFEIT VICTORY!' : 'THẮNG KỸ THUẬT!')
              : isWin
                ? (isEn ? 'VICTORY!' : 'CHIẾN THẮNG!')
                : isDraw
                  ? (isEn ? 'HONORABLE DRAW' : 'HÒA ĐẲNG CẤP')
                  : (isEn ? 'DEFEAT' : 'THẤT BẠI')}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300">
            {isWin
              ? (isEn ? 'Brilliant Cambridge reflexes in the Colosseum!' : 'Phản xạ Cambridge xuất sắc trên Đấu Trường!')
              : isDraw
                ? (isEn ? 'Dead even! Rematch to break the tie.' : 'Ngang tài ngang sức! Tái đấu để phân thắng bại.')
                : (isEn ? 'Close battle! Review the traps and strike back.' : 'Trận đấu sát nút! Rút kinh nghiệm và phục thù nhé.')}
          </p>
        </div>

        {/* Head-to-Head Final Score */}
        <div className="grid grid-cols-3 items-center gap-2 p-3.5 rounded-2xl bg-slate-950/75 border border-slate-800">
          <div className="text-center">
            <div className="text-[11px] font-bold text-slate-400 truncate">
              {isEn ? 'You' : 'Bạn'}
            </div>
            <div className="text-2xl font-mono font-black text-amber-300">
              {summary.myScore}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <Swords className="w-5 h-5 text-rose-400" />
            <span className="text-[10px] font-black uppercase text-slate-500 mt-0.5">VS</span>
          </div>

          <div className="text-center">
            <div className="text-[11px] font-bold text-slate-400 truncate">
              {summary.opponentName}
            </div>
            <div className="text-2xl font-mono font-black text-rose-300">
              {summary.opponentScore}
            </div>
          </div>
        </div>

        {/* ELO & Gold Payout Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-0.5 items-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" />
              {isEn ? 'ELO Rating' : 'Điểm ELO'}
            </span>
            <div className="flex items-center gap-1.5 font-mono font-black text-base text-white">
              <span>{summary.eloAfter}</span>
              <span className={`text-xs ${summary.eloDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
                ({summary.eloDelta >= 0 ? `+${summary.eloDelta}` : summary.eloDelta})
              </span>
            </div>
            <span className="text-[10px] text-amber-300/90 font-bold">
              {tier.icon} {isEn ? tier.titleEn : tier.titleVi}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col gap-0.5 items-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Coins className="w-3 h-3 text-amber-400" />
              {isEn ? 'Gold Payout' : 'Thưởng Vàng'}
            </span>
            <div className={`font-mono font-black text-base ${summary.goldNet >= 0 ? 'text-amber-300' : 'text-rose-400'}`}>
              {summary.goldNet >= 0 ? `+${summary.goldNet}` : summary.goldNet} 🪙
            </div>
            <span className="text-[10px] text-slate-400">
              {isEn ? `Stake: ${summary.stake || 0} Gold` : `Cược: ${summary.stake || 0} Vàng`}
            </span>
          </div>
        </div>

        {/* Round-by-Round Breakdown */}
        {Array.isArray(summary.roundHistory) && summary.roundHistory.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              {isEn ? 'Round Breakdown' : 'Chi Tiết Từng Vòng'}
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {summary.roundHistory.map((r) => (
                <div
                  key={r.round}
                  className={`p-1.5 rounded-xl border flex flex-col items-center gap-0.5 text-[10px] font-mono ${
                    r.myCorrect
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <span className="font-bold text-slate-300">R{r.round}</span>
                  {r.myCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  <span className="font-black">+{r.myPoints}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="arena-btn-gold flex-1 py-3 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'Play Again' : 'Đấu Tiếp'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToHub}
            className="arena-btn-obsidian flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEn ? 'Back to Colosseum' : 'Về Đấu Trường'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
