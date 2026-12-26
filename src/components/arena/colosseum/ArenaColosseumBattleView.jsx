/**
 * src/components/arena/colosseum/ArenaColosseumBattleView.jsx
 *
 * Full-Screen Live 1v1 Simultaneous PvP Battle View for Atlas Colosseum.
 * - 7 synchronized rounds (15s each), Round 7 = Final Double (x2 Points)
 * - Anti-cheat Lock-Before-Reveal protocol over Supabase Realtime Broadcast
 * - Smart Shadow Challenger pacing fallback
 * - Tug-of-War Score Bar, Disconnect Forfeit protection & Atli Quick Emotes
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  X,
  Lock,
  CheckCircle2,
  XCircle,
  Flame,
  Swords,
  Clock
} from 'lucide-react';
import { useTranslation } from '../../../i18n';
import { getLocalizedArenaQuestion } from '../../../data/arenaQuestionTranslations.js';
import { triggerHaptic } from '../../../utils/hapticHelper.js';
import {
  COLOSSEUM_ROUNDS,
  COLOSSEUM_ROUND_SECONDS,
  COLOSSEUM_EMOTES,
  calculateRoundPoints
} from '../../../services/gamification/colosseumEngine.js';

const REVEAL_DURATION_MS = 2600;
const ROUND_TIME_MS = COLOSSEUM_ROUND_SECONDS * 1000;

export default function ArenaColosseumBattleView({
  matchConfig,
  currentPlayer,
  onFinishMatch,
  onExitMatch,
  playSfx,
  speak,
  stopAudio,
  isMuted = false,
  onToggleMute
}) {
  const { isEn } = useTranslation();
  const questions = matchConfig?.questions || [];
  const totalRounds = questions.length || COLOSSEUM_ROUNDS;
  const opponent = matchConfig?.opponent || { displayName: 'Gladiator', elo: 1200, isShadow: true };
  const isShadow = Boolean(matchConfig?.isShadow || opponent?.isShadow);
  const channel = matchConfig?.channel || null;

  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(COLOSSEUM_ROUND_SECONDS);
  const [phase, setPhase] = useState('playing'); // 'playing' | 'reveal'
  const [mySelectedOpt, setMySelectedOpt] = useState(null);
  const [myLocked, setMyLocked] = useState(false);
  const [oppLocked, setOppLocked] = useState(false);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [myCombo, setMyCombo] = useState(0);
  const [oppCombo, setOppCombo] = useState(0);
  const [lastRoundSummary, setLastRoundSummary] = useState(null);
  const [roundHistory, setRoundHistory] = useState([]);

  // Emote & disconnect states
  const [emoteCooldown, setEmoteCooldown] = useState(false);
  const [floatingEmote, setFloatingEmote] = useState(null); // { from: 'me' | 'opp', emote }
  const [oppDisconnected, setOppDisconnected] = useState(false);

  const roundStartRef = useRef(Date.now());
  const myLockInfoRef = useRef(null);
  const oppLockInfoRef = useRef(null);
  const finishedRef = useRef(false);
  const advanceTimerRef = useRef(null);
  const shadowTimerRef = useRef(null);
  const myScoreRef = useRef(0);
  const oppScoreRef = useRef(0);
  const myComboRef = useRef(0);
  const oppComboRef = useRef(0);
  const roundHistoryRef = useRef([]);

  const rawQ = questions[roundIdx];
  const localizedQ = rawQ ? getLocalizedArenaQuestion(rawQ, isEn) : null;
  const isFinalDouble = roundIdx === totalRounds - 1 || Boolean(rawQ?.isFinalDouble);
  const isListening = Boolean(
    rawQ && (rawQ.skillCategory === 'listening' || rawQ.type === 'listening_trap' || rawQ.audioText)
  );

  const finishMatchOnce = useCallback((forfeitWin = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stopAudio?.();
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
    if (channel) {
      channel.disconnect();
    }
    onFinishMatch?.({
      myScore: myScoreRef.current,
      opponentScore: oppScoreRef.current,
      roundHistory: roundHistoryRef.current,
      forfeitWin
    });
  }, [channel, onFinishMatch, stopAudio]);

  const showEmoteBubble = useCallback((from, emoteId) => {
    const emote = COLOSSEUM_EMOTES.find(e => e.id === emoteId);
    if (!emote) return;
    setFloatingEmote({ from, emote, id: Date.now() });
    setTimeout(() => {
      setFloatingEmote(prev => (prev && prev.emote.id === emoteId ? null : prev));
    }, 2100);
  }, []);

  const revealCurrentRound = useCallback(() => {
    if (phase === 'reveal' || finishedRef.current) return;
    setPhase('reveal');
    stopAudio?.();

    const curQ = questions[roundIdx];
    const myInfo = myLockInfoRef.current;
    const isMyCorrect = Boolean(myInfo && myInfo.optionIdx === curQ?.correctIndex);
    const nextMyCombo = isMyCorrect ? myComboRef.current + 1 : 0;
    const myDelta = calculateRoundPoints({
      isCorrect: isMyCorrect,
      timeTakenMs: myInfo?.timeTakenMs ?? ROUND_TIME_MS,
      roundTimeMs: ROUND_TIME_MS,
      combo: nextMyCombo,
      isFinalDouble: roundIdx === totalRounds - 1
    });

    myComboRef.current = nextMyCombo;
    myScoreRef.current += myDelta;
    setMyCombo(nextMyCombo);
    setMyScore(myScoreRef.current);

    let oppDelta = 0;
    let isOppCorrect = false;

    if (isShadow) {
      const plan = opponent?.roundPlan?.[roundIdx];
      isOppCorrect = Boolean(plan?.isCorrect);
      oppDelta = plan?.points || 0;
      oppComboRef.current = plan?.combo || 0;
      oppScoreRef.current += oppDelta;
      setOppCombo(oppComboRef.current);
      setOppScore(oppScoreRef.current);
    } else if (oppLockInfoRef.current?.revealed) {
      isOppCorrect = Boolean(oppLockInfoRef.current.isCorrect);
      oppDelta = oppLockInfoRef.current.points || 0;
      oppScoreRef.current = oppLockInfoRef.current.totalScore ?? (oppScoreRef.current + oppDelta);
      oppComboRef.current = oppLockInfoRef.current.combo ?? oppComboRef.current;
      setOppCombo(oppComboRef.current);
      setOppScore(oppScoreRef.current);
    } else {
      // Broadcast our reveal so live opponent gets exact score
      channel?.sendAnswerReveal({
        roundIndex: roundIdx,
        isCorrect: isMyCorrect,
        points: myDelta,
        totalScore: myScoreRef.current,
        combo: nextMyCombo,
        timeTakenMs: myInfo?.timeTakenMs ?? ROUND_TIME_MS
      });
    }

    if (isMyCorrect) {
      playSfx?.('correct');
      triggerHaptic('correct');
    } else {
      playSfx?.('wrong');
      triggerHaptic('wrong');
    }

    const histEntry = {
      round: roundIdx + 1,
      myCorrect: isMyCorrect,
      myPoints: myDelta,
      oppCorrect: isOppCorrect,
      oppPoints: oppDelta,
      isFinalDouble: roundIdx === totalRounds - 1
    };
    roundHistoryRef.current = [...roundHistoryRef.current, histEntry];
    setRoundHistory(roundHistoryRef.current);
    setLastRoundSummary(histEntry);

    advanceTimerRef.current = setTimeout(() => {
      if (finishedRef.current) return;
      if (roundIdx + 1 >= totalRounds) {
        finishMatchOnce(false);
      } else {
        setRoundIdx(prev => prev + 1);
      }
    }, REVEAL_DURATION_MS);
  }, [channel, finishMatchOnce, isShadow, opponent?.roundPlan, phase, playSfx, questions, roundIdx, stopAudio, totalRounds]);

  // Reset per-round state & schedule shadow rival / auto-play audio
  useEffect(() => {
    if (finishedRef.current) return;
    setPhase('playing');
    setTimeLeft(COLOSSEUM_ROUND_SECONDS);
    setMySelectedOpt(null);
    setMyLocked(false);
    setOppLocked(false);
    setLastRoundSummary(null);
    myLockInfoRef.current = null;
    oppLockInfoRef.current = null;
    roundStartRef.current = Date.now();

    const curQ = questions[roundIdx];
    if (curQ && (curQ.skillCategory === 'listening' || curQ.type === 'listening_trap' || curQ.audioText)) {
      speak?.(curQ.audioText || 'audio', curQ);
    }

    if (isShadow) {
      const plan = opponent?.roundPlan?.[roundIdx];
      const delay = plan?.timeTakenMs || 6500;
      shadowTimerRef.current = setTimeout(() => {
        if (!finishedRef.current) {
          oppLockInfoRef.current = { locked: true, timeTakenMs: delay };
          setOppLocked(true);
        }
      }, delay);
    }

    return () => {
      if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
    };
  }, [roundIdx, isShadow, opponent?.roundPlan, questions, speak]);

  // Live Realtime listeners
  useEffect(() => {
    if (!channel || isShadow) return undefined;
    // Note: channel handlers were bound on room creation; we also provide a lightweight custom listener bridge
    // by overriding send/callbacks isn't needed if we attach cleanly via event callbacks in matchConfig
    if (typeof matchConfig?.bindLiveCallbacks === 'function') {
      matchConfig.bindLiveCallbacks({
        onOpponentLocked: ({ roundIndex, timeTakenMs }) => {
          if (roundIndex === roundIdx) {
            oppLockInfoRef.current = { ...(oppLockInfoRef.current || {}), locked: true, timeTakenMs };
            setOppLocked(true);
          }
        },
        onOpponentReveal: ({ roundIndex, isCorrect, points, totalScore, combo }) => {
          if (roundIndex === roundIdx) {
            oppLockInfoRef.current = { revealed: true, isCorrect, points, totalScore, combo };
            oppScoreRef.current = totalScore;
            setOppScore(totalScore);
            setOppCombo(combo || 0);
          }
        },
        onEmote: ({ emoteId }) => {
          showEmoteBubble('opp', emoteId);
        },
        onOpponentLeft: () => {
          setOppDisconnected(true);
          setTimeout(() => {
            finishMatchOnce(true);
          }, 4000);
        }
      });
    }
    return undefined;
  }, [channel, finishMatchOnce, isShadow, matchConfig, roundIdx, showEmoteBubble]);

  // 15-second round countdown
  useEffect(() => {
    if (phase !== 'playing' || finishedRef.current) return undefined;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          revealCurrentRound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, roundIdx, revealCurrentRound]);

  // Early reveal once both players have locked in
  useEffect(() => {
    if (phase === 'playing' && myLocked && oppLocked) {
      const quickTimer = setTimeout(() => revealCurrentRound(), 350);
      return () => clearTimeout(quickTimer);
    }
    return undefined;
  }, [phase, myLocked, oppLocked, revealCurrentRound]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
      stopAudio?.();
    };
  }, [stopAudio]);

  const handlePickOption = (idx) => {
    if (phase !== 'playing' || myLocked) return;
    const timeTakenMs = Math.max(200, Date.now() - roundStartRef.current);
    setMySelectedOpt(idx);
    setMyLocked(true);
    myLockInfoRef.current = { optionIdx: idx, timeTakenMs };
    triggerHaptic('chipTap');
    channel?.sendAnswerLocked(roundIdx, timeTakenMs);
  };

  const handleSendEmote = (emoteId) => {
    if (emoteCooldown) return;
    setEmoteCooldown(true);
    showEmoteBubble('me', emoteId);
    channel?.sendEmote(emoteId);
    triggerHaptic('chipTap');
    setTimeout(() => setEmoteCooldown(false), 3000);
  };

  const totalScoreSum = Math.max(1, myScore + oppScore);
  const myBarPercent = Math.round((myScore / totalScoreSum) * 100);
  const timerPercent = Math.max(0, Math.min(100, (timeLeft / COLOSSEUM_ROUND_SECONDS) * 100));

  return (
    <div className="w-full h-full flex flex-col overflow-hidden arena-obsidian-bg text-white select-none">
      {/* Live VS Header HUD */}
      <header className="w-full bg-[#0b101c]/95 backdrop-blur-xl border-b border-rose-500/25 px-2.5 sm:px-6 lg:px-10 py-2 sm:py-2.5 shrink-0">
        <div className="w-full flex items-center justify-between gap-2 sm:gap-4">
          {/* Player (You) */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <img
              src={currentPlayer?.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=You'}
              alt="You"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-amber-400 bg-slate-900 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black text-amber-200 truncate">
                  {currentPlayer?.displayName || (isEn ? 'You' : 'Bạn')}
                </span>
                {myCombo >= 2 && (
                  <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-black text-amber-300 bg-amber-500/20 px-1.5 rounded-full">
                    <Flame className="w-2.5 h-2.5 fill-amber-400" /> {myCombo}x
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className="font-black text-white">{myScore}</span>
                {myLocked && phase === 'playing' && (
                  <span className="text-[9px] text-emerald-300 font-bold flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" /> {isEn ? 'Locked' : 'Đã chốt'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Center: Round & Timer */}
          <div className="flex flex-col items-center shrink-0 min-w-[92px] sm:min-w-[160px]">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-300">
                {isEn ? `Round ${roundIdx + 1}/${totalRounds}` : `Vòng ${roundIdx + 1}/${totalRounds}`}
              </span>
              {isFinalDouble && (
                <span className="px-1.5 py-0.2 rounded bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[9px] font-black animate-pulse">
                  x2
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Clock className={`w-3 h-3 ${timeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-amber-300'}`} />
              <span className={`font-mono font-black text-sm sm:text-lg leading-none ${
                timeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-white'
              }`}>
                {timeLeft}s
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className={`h-full transition-all duration-300 ${
                  timeLeft <= 5 ? 'bg-rose-500' : isFinalDouble ? 'bg-gradient-to-r from-amber-400 to-rose-500' : 'bg-amber-400'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>

          {/* Opponent + Controls */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 min-w-0 flex-1">
            <div className="min-w-0 text-right">
              <div className="flex items-center justify-end gap-1">
                <span className="text-xs sm:text-sm font-black text-rose-200 truncate">
                  {opponent.displayName}
                </span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-[11px] font-mono">
                {phase === 'playing' && (
                  <span className={`text-[9px] font-bold flex items-center gap-0.5 ${
                    oppDisconnected ? 'text-rose-400' : oppLocked ? 'text-emerald-300' : 'text-slate-400'
                  }`}>
                    {oppDisconnected
                      ? (isEn ? 'Left' : 'Rời trận')
                      : oppLocked
                        ? (<><Lock className="w-2.5 h-2.5" /> {isEn ? 'Locked' : 'Đã chốt'}</>)
                        : (isEn ? 'Thinking...' : 'Đang nghĩ...')}
                  </span>
                )}
                <span className="font-black text-white">{oppScore}</span>
              </div>
            </div>
            <div className="relative shrink-0">
              <img
                src={opponent.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=Rival'}
                alt={opponent.displayName}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-rose-500 bg-slate-900"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 ${
                  isShadow ? 'bg-violet-400' : 'bg-emerald-400 animate-pulse'
                }`}
                title={isShadow ? (isEn ? 'Shadow Challenger' : 'Đối Thủ Bóng') : (isEn ? 'Live Opponent' : 'Đối Thủ Trực Tuyến')}
              />
            </div>

            <div className="flex items-center gap-0.5 shrink-0 ml-1">
              <button
                type="button"
                onClick={onToggleMute}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  channel?.disconnect();
                  stopAudio?.();
                  onExitMatch?.();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                aria-label={isEn ? 'Leave Duel' : 'Rời trận'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Tug-of-War Score Bar */}
        <div className="w-full h-1.5 rounded-full bg-rose-500/40 overflow-hidden mt-2 flex">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${myScore === 0 && oppScore === 0 ? 50 : myBarPercent}%` }}
          />
        </div>
      </header>

      {/* Main Question Stage */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-10 xl:px-14 py-3 sm:py-4 flex flex-col gap-3">
        {floatingEmote && (
          <div
            key={floatingEmote.id}
            className={`fixed top-24 z-40 px-3 py-1.5 rounded-full bg-slate-900/95 border border-amber-400/60 shadow-xl flex items-center gap-1.5 text-xs font-black animate-bounce ${
              floatingEmote.from === 'me' ? 'left-6 text-amber-200' : 'right-6 text-rose-200'
            }`}
          >
            <span className="text-base">{floatingEmote.emote.icon}</span>
            <span>{isEn ? floatingEmote.emote.labelEn : floatingEmote.emote.labelVi}</span>
          </div>
        )}

        {localizedQ && (
          <div className="w-full flex flex-col gap-3 animate-arena-q-enter">
            {/* Round Meta Badges */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/35">
                  {localizedQ.skillCategory?.toUpperCase() || 'IELTS'}
                </span>
                {isFinalDouble && (
                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] sm:text-xs font-black uppercase bg-gradient-to-r from-rose-500/30 to-amber-500/30 text-amber-200 border border-amber-400/60 flex items-center gap-1">
                    <Swords className="w-3 h-3" />
                    {isEn ? 'FINAL ROUND • DOUBLE POINTS!' : 'VÒNG CUỐI • NHÂN ĐÔI ĐIỂM!'}
                  </span>
                )}
              </div>

              {isListening && (
                <button
                  type="button"
                  onClick={() => speak?.(rawQ.audioText || 'audio', rawQ)}
                  className="arena-btn-emerald px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Replay Audio' : 'Nghe Lại'}</span>
                </button>
              )}
            </div>

            {/* Question Card */}
            <div className="arena-surface rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              {localizedQ.context && !isListening && (
                <p className="text-xs sm:text-sm text-slate-300 bg-slate-950/60 border border-slate-800 rounded-xl p-3 leading-relaxed">
                  {localizedQ.context}
                </p>
              )}

              {rawQ?.media?.svg && (
                <div
                  className="w-full max-w-lg mx-auto rounded-xl overflow-hidden border border-slate-800"
                  dangerouslySetInnerHTML={{ __html: rawQ.media.svg }}
                />
              )}

              <h2 className="text-base sm:text-lg lg:text-xl font-black text-white leading-snug">
                {localizedQ.prompt}
              </h2>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              {(localizedQ.options || rawQ.options || []).map((optText, idx) => {
                const isSelected = mySelectedOpt === idx;
                const isCorrectOpt = idx === rawQ.correctIndex;
                let style = 'bg-[#111827]/90 hover:bg-slate-800 border-slate-700/80 text-slate-100 hover:border-amber-400/60 cursor-pointer shadow-[0_3px_0_0_#020617] active:translate-y-[2px]';
                if (phase === 'playing' && isSelected) {
                  style = 'bg-amber-500/20 border-amber-400 text-amber-50 ring-1 ring-amber-400/50 shadow-[0_3px_0_0_#b45309]';
                } else if (phase === 'reveal') {
                  if (isCorrectOpt) {
                    style = 'bg-emerald-500/25 border-emerald-400 text-emerald-50 ring-1 ring-emerald-400/50 font-black';
                  } else if (isSelected && !isCorrectOpt) {
                    style = 'bg-rose-500/25 border-rose-400 text-rose-50 ring-1 ring-rose-400/50';
                  } else {
                    style = 'bg-slate-900/45 border-slate-800/70 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase !== 'playing' || myLocked}
                    onClick={() => handlePickOption(idx)}
                    className={`flex items-center justify-between gap-3 p-3 sm:p-4 min-h-[52px] rounded-xl border text-left transition-all ${style}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-800 flex items-center justify-center font-mono font-black text-xs sm:text-sm shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm sm:text-base font-bold leading-snug break-words">
                        {optText}
                      </span>
                    </div>
                    {phase === 'reveal' && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {phase === 'reveal' && isSelected && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Round Reveal Banner */}
            {phase === 'reveal' && lastRoundSummary && (
              <div className="arena-surface-gold rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-amber-400/40">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-black text-xs sm:text-sm">
                    <span className={lastRoundSummary.myCorrect ? 'text-emerald-300' : 'text-rose-300'}>
                      {isEn ? `You: +${lastRoundSummary.myPoints}` : `Bạn: +${lastRoundSummary.myPoints}`}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className={lastRoundSummary.oppCorrect ? 'text-amber-300' : 'text-slate-400'}>
                      {opponent.displayName}: +{lastRoundSummary.oppPoints}
                    </span>
                  </div>
                  {(localizedQ.explanation || rawQ.explanation) && (
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed line-clamp-2">
                      {localizedQ.explanation || rawQ.explanation}
                    </p>
                  )}
                </div>
                <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0">
                  {roundIdx + 1 >= totalRounds
                    ? (isEn ? 'Finalizing...' : 'Đang tổng kết...')
                    : (isEn ? 'Next round...' : 'Qua vòng tiếp...')}
                </span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Emote & Round Pip Bar */}
      <footer className="shrink-0 bg-[#0b101c]/95 border-t border-slate-800/80 px-3 sm:px-6 lg:px-10 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {COLOSSEUM_EMOTES.map((em) => (
            <button
              key={em.id}
              type="button"
              disabled={emoteCooldown}
              onClick={() => handleSendEmote(em.id)}
              title={isEn ? em.labelEn : em.labelVi}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/50 flex items-center justify-center text-base sm:text-lg cursor-pointer transition-all disabled:opacity-45 active:scale-90"
            >
              {em.icon}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalRounds }).map((_, i) => {
            const hist = roundHistory[i];
            let dotCls = 'bg-slate-800';
            if (hist) {
              dotCls = hist.myCorrect ? 'bg-emerald-400' : 'bg-rose-500';
            } else if (i === roundIdx) {
              dotCls = 'bg-amber-400 animate-pulse';
            }
            return (
              <span
                key={i}
                className={`h-2 w-4 sm:w-6 rounded-full transition-all ${dotCls} ${i === totalRounds - 1 ? 'ring-1 ring-amber-400/60' : ''}`}
              />
            );
          })}
        </div>
      </footer>
    </div>
  );
}
