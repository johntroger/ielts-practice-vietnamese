/**
 * src/components/arena/colosseum/ArenaColosseumHub.jsx
 *
 * Split-Command PvP Lobby for Atlas Colosseum supporting 3 formats:
 * 1. 1v1 Duel (Quick Match via Presence + 9s Shadow Fallback, or Private Room)
 * 2. 1 vs Many — Titan Stand (1 Titan vs 2–5 Challengers; real friends + optional Shadow fill)
 * 3. Battle Royale — FFA (4–8 Players live ranking ladder; real friends + optional Shadow fill)
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import {
  Swords,
  Users,
  Coins,
  Trophy,
  Flame,
  Copy,
  Check,
  QrCode,
  Sparkles,
  Loader2,
  X,
  ArrowRight,
  History,
  Shield,
  Crown,
  Play
} from 'lucide-react';
import { useTranslation } from '../../../i18n';
import HeadingInfoTip from '../../common/HeadingInfoTip.jsx';
import { triggerHaptic } from '../../../utils/hapticHelper.js';
import {
  COLOSSEUM_MODES,
  COLOSSEUM_WAGER_TIERS,
  COLOSSEUM_QUEUE_FALLBACK_SECONDS,
  generateRoomCode,
  getColosseumTier,
  getColosseumProfile,
  createShadowOpponent,
  createShadowSquad,
  generateColosseumQuestions
} from '../../../services/gamification/colosseumEngine.js';
import {
  joinColosseumQuickQueue,
  createColosseumRoomChannel,
  fetchColosseumLeaderboard
} from '../../../services/gamification/colosseumRealtimeService.js';

const DIFFICULTY_OPTIONS = [
  { id: 'easy', labelEn: 'Easy', labelVi: 'Dễ', band: '4.0–5.0' },
  { id: 'medium', labelEn: 'Medium', labelVi: 'Trung Bình', band: '5.5–6.5' },
  { id: 'hard', labelEn: 'Hard', labelVi: 'Khó', band: '7.0–8.0' },
  { id: 'nightmare', labelEn: 'Master', labelVi: 'Siêu Khó', band: '8.5–9.0' }
];

const MODE_OPTIONS = [
  {
    id: COLOSSEUM_MODES.DUEL_1V1,
    icon: Swords,
    labelEn: '1v1 Duel',
    labelVi: 'Đấu 1v1',
    subEn: 'Classic PvP',
    subVi: 'Đối kháng 1-1',
    activeCls: 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-md shadow-rose-600/25'
  },
  {
    id: COLOSSEUM_MODES.TITAN_1VN,
    icon: Crown,
    labelEn: '1 vs Many',
    labelVi: '1 Chấp Nhiều',
    subEn: 'Titan Stand • 2x',
    subVi: '1 Chọi 3–5 • x2',
    activeCls: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white shadow-md shadow-amber-500/25'
  },
  {
    id: COLOSSEUM_MODES.ROYALE_FFA,
    icon: Users,
    labelEn: 'Battle Royale',
    labelVi: 'Sinh Tồn FFA',
    subEn: '4–8 Players',
    subVi: '4–8 Người',
    activeCls: 'bg-gradient-to-r from-purple-600 to-rose-500 text-white shadow-md shadow-purple-600/25'
  }
];

export default function ArenaColosseumHub({
  currentUser = null,
  walletBalance = { gold: 0, diamonds: 0 },
  selectedDifficulty = 'medium',
  onSelectDifficulty,
  initialRoomCode = '',
  onStartMatch
}) {
  const { isEn } = useTranslation();
  const [profile, setProfile] = useState(() => getColosseumProfile());
  const [colosseumMode, setColosseumMode] = useState(COLOSSEUM_MODES.DUEL_1V1);
  const [titanChallengerCount, setTitanChallengerCount] = useState(3); // 3 or 5 challengers
  const [royaleTotalPlayers, setRoyaleTotalPlayers] = useState(4); // 4, 6, or 8 players
  const [fillEmptyWithShadows, setFillEmptyWithShadows] = useState(true);
  const [wagerId, setWagerId] = useState('friendly');
  const [rightTab, setRightTab] = useState('ranks'); // 'ranks' | 'history'
  const [leaderboard, setLeaderboard] = useState({ rows: [], isLiveDb: false });

  // Matchmaking / Queue state (1v1 Quick Match)
  const [queueState, setQueueState] = useState({
    active: false,
    secondsLeft: COLOSSEUM_QUEUE_FALLBACK_SECONDS,
    onlineCount: 1
  });
  const queueRef = useRef(null);
  const queueTimerRef = useRef(null);

  // Private / Multi-Player Room state
  const [joinCodeInput, setJoinCodeInput] = useState(initialRoomCode || '');
  const [privateRoom, setPrivateRoom] = useState(null); // { code, isHost, mode, status, qrDataUrl, participants: [] }
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [roomError, setRoomError] = useState('');
  const roomChannelRef = useRef(null);
  const handoffToBattleRef = useRef(false);
  const autoJoinedRef = useRef(false);

  const playerIdentity = useRef(null);
  const guestFallbackId = useRef(`guest_${Math.random().toString(36).slice(2, 9)}`);

  const currentPlayer = {
    id: currentUser?.id || guestFallbackId.current,
    displayName:
      currentUser?.user_metadata?.full_name ||
      currentUser?.user_metadata?.display_name ||
      (currentUser?.email ? currentUser.email.split('@')[0] : (isEn ? 'You (Guest)' : 'Bạn (Khách)')),
    avatarUrl:
      currentUser?.user_metadata?.avatar_url ||
      `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentUser?.email || guestFallbackId.current)}`,
    elo: profile.elo,
    wins: profile.wins,
    losses: profile.losses,
    winStreak: profile.winStreak
  };
  playerIdentity.current = currentPlayer;

  const tier = getColosseumTier(profile.elo);
  const totalGames = profile.wins + profile.losses + profile.draws;
  const winRate = totalGames > 0 ? Math.round((profile.wins / totalGames) * 100) : 0;

  useEffect(() => {
    const fresh = getColosseumProfile();
    setProfile(fresh);
    fetchColosseumLeaderboard({
      id: currentPlayer.id,
      displayName: currentPlayer.displayName,
      avatarUrl: currentPlayer.avatarUrl,
      elo: fresh.elo,
      wins: fresh.wins,
      losses: fresh.losses,
      winStreak: fresh.winStreak
    })
      .then((res) => {
        if (res) setLeaderboard(res);
      })
      .catch(() => {});
  }, [currentUser?.id]);

  useEffect(() => {
    return () => {
      if (queueTimerRef.current) clearInterval(queueTimerRef.current);
      if (queueRef.current) {
        queueRef.current.leave();
        queueRef.current = null;
      }
      if (roomChannelRef.current && !handoffToBattleRef.current) {
        roomChannelRef.current.disconnect();
        roomChannelRef.current = null;
      }
    };
  }, []);

  const launchLiveMatch = useCallback((payload, channelObj, roomCode, wagerKey, diffKey) => {
    const me = playerIdentity.current;
    const resolvedMode = payload?.mode || COLOSSEUM_MODES.DUEL_1V1;
    const resolvedDifficulty = payload?.difficulty || diffKey || selectedDifficulty;
    const resolvedWagerId = payload?.wagerId || wagerKey || wagerId;
    const questions = generateColosseumQuestions(payload.seed, resolvedDifficulty);

    const realParticipants = Array.isArray(payload?.participants) && payload.participants.length > 0
      ? payload.participants
      : [payload?.hostPlayer, payload?.guestPlayer].filter(Boolean);
    const shadowSquad = Array.isArray(payload?.shadowSquad) ? payload.shadowSquad : [];

    // Combine real players (other than me) + shadow squad as opponents
    const liveOthers = realParticipants
      .filter(p => p && p.id !== me.id)
      .map(p => ({ ...p, isShadow: false }));
    const opponents = [...liveOthers, ...shadowSquad];

    const primaryOpponent = opponents[0] || {
      id: 'opponent_live',
      displayName: isEn ? 'Live Challenger' : 'Đối Thủ Trực Tuyến',
      avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=LiveGladiator',
      elo: 1200,
      isShadow: false
    };

    handoffToBattleRef.current = true;
    if (queueTimerRef.current) clearInterval(queueTimerRef.current);
    if (queueRef.current) {
      queueRef.current.leave();
      queueRef.current = null;
    }
    setQueueState({ active: false, secondsLeft: COLOSSEUM_QUEUE_FALLBACK_SECONDS, onlineCount: 1 });
    setPrivateRoom(null);

    onStartMatch?.({
      mode: resolvedMode,
      roomCode,
      seed: payload.seed,
      difficulty: resolvedDifficulty,
      wagerId: resolvedWagerId,
      isShadow: liveOthers.length === 0,
      titanId: payload?.titanId || payload?.hostPlayer?.id || me.id,
      opponent: primaryOpponent,
      opponents,
      questions,
      channel: channelObj,
      bindLiveCallbacks: channelObj ? (handlers) => channelObj.setLiveHandlers?.(handlers) : null
    });
  }, [isEn, onStartMatch, selectedDifficulty, wagerId]);

  const launchSoloInstantMatch = useCallback((modeOverride = colosseumMode) => {
    const selectedWager = COLOSSEUM_WAGER_TIERS[wagerId] || COLOSSEUM_WAGER_TIERS.friendly;
    if (selectedWager.stake > (walletBalance?.gold || 0)) {
      triggerHaptic('boundaryAlert');
      setRoomError(isEn ? 'Not enough Gold for this stake tier.' : 'Bạn không đủ Vàng cho mức cược này.');
      return;
    }
    setRoomError('');
    triggerHaptic('chipTap');

    const me = playerIdentity.current;
    if (queueTimerRef.current) clearInterval(queueTimerRef.current);
    if (queueRef.current) {
      queueRef.current.leave();
      queueRef.current = null;
    }
    setQueueState({ active: false, secondsLeft: COLOSSEUM_QUEUE_FALLBACK_SECONDS, onlineCount: 1 });

    const seed = `${modeOverride}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const questions = generateColosseumQuestions(seed, selectedDifficulty);

    if (modeOverride === COLOSSEUM_MODES.DUEL_1V1) {
      const shadow = createShadowOpponent(me.elo, selectedDifficulty, seed);
      onStartMatch?.({
        mode: COLOSSEUM_MODES.DUEL_1V1,
        roomCode: null,
        seed,
        difficulty: selectedDifficulty,
        wagerId,
        isShadow: true,
        titanId: me.id,
        opponent: shadow,
        opponents: [shadow],
        questions,
        channel: null,
        bindLiveCallbacks: null
      });
      return;
    }

    const squadSize = modeOverride === COLOSSEUM_MODES.TITAN_1VN
      ? titanChallengerCount
      : Math.max(2, royaleTotalPlayers - 1);

    const squad = createShadowSquad(me.elo, selectedDifficulty, squadSize, seed);
    onStartMatch?.({
      mode: modeOverride,
      roomCode: null,
      seed,
      difficulty: selectedDifficulty,
      wagerId,
      isShadow: true,
      titanId: me.id,
      opponent: squad[0],
      opponents: squad,
      questions,
      channel: null,
      bindLiveCallbacks: null
    });
  }, [colosseumMode, isEn, onStartMatch, royaleTotalPlayers, selectedDifficulty, titanChallengerCount, wagerId, walletBalance?.gold]);

  const enterLiveRoom = useCallback((roomCode, isHost, modeKey, diffKey, wagerKey) => {
    if (roomChannelRef.current) {
      roomChannelRef.current.disconnect();
      roomChannelRef.current = null;
    }
    handoffToBattleRef.current = false;

    const channel = createColosseumRoomChannel({
      roomCode,
      player: playerIdentity.current,
      mode: modeKey,
      difficulty: diffKey,
      wagerId: wagerKey,
      isHost,
      autoStartOnJoin: modeKey === COLOSSEUM_MODES.DUEL_1V1,
      onOpponentJoined: () => {
        setPrivateRoom(prev => prev ? { ...prev, status: 'ready' } : prev);
      },
      onParticipantsChange: (participants) => {
        setPrivateRoom(prev => prev ? { ...prev, participants } : prev);
      },
      onMatchStart: (payload) => {
        launchLiveMatch(payload, channel, roomCode, wagerKey, diffKey);
      },
      onStatusChange: (status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRoomError(isEn ? 'Connection error. Please try again.' : 'Lỗi kết nối phòng. Vui lòng thử lại.');
        }
      }
    });
    roomChannelRef.current = channel;
    return channel;
  }, [isEn, launchLiveMatch]);

  const handleStartQuickMatch = () => {
    if (colosseumMode !== COLOSSEUM_MODES.DUEL_1V1) {
      launchSoloInstantMatch(colosseumMode);
      return;
    }
    const selectedWager = COLOSSEUM_WAGER_TIERS[wagerId] || COLOSSEUM_WAGER_TIERS.friendly;
    if (selectedWager.stake > (walletBalance?.gold || 0)) {
      triggerHaptic('boundaryAlert');
      setRoomError(isEn ? 'Not enough Gold for this stake tier.' : 'Bạn không đủ Vàng cho mức cược này.');
      return;
    }
    setRoomError('');
    triggerHaptic('chipTap');

    setQueueState({
      active: true,
      secondsLeft: COLOSSEUM_QUEUE_FALLBACK_SECONDS,
      onlineCount: 1
    });

    queueRef.current = joinColosseumQuickQueue({
      player: playerIdentity.current,
      difficulty: selectedDifficulty,
      wagerId,
      onOnlineCountChange: (count) => {
        setQueueState(prev => ({ ...prev, onlineCount: Math.max(1, count) }));
      },
      onMatched: ({ roomCode, isHost, difficulty: mDiff, wagerId: mWager }) => {
        if (queueTimerRef.current) clearInterval(queueTimerRef.current);
        if (queueRef.current) {
          queueRef.current.leave();
          queueRef.current = null;
        }
        enterLiveRoom(roomCode, isHost, COLOSSEUM_MODES.DUEL_1V1, mDiff || selectedDifficulty, mWager || wagerId);
      }
    });

    queueTimerRef.current = setInterval(() => {
      setQueueState(prev => {
        if (!prev.active) return prev;
        if (prev.secondsLeft <= 1) {
          clearInterval(queueTimerRef.current);
          queueTimerRef.current = null;
          setTimeout(() => launchSoloInstantMatch(COLOSSEUM_MODES.DUEL_1V1), 0);
          return { ...prev, secondsLeft: 0 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
  };

  const handleCancelQueue = () => {
    triggerHaptic('chipTap');
    if (queueTimerRef.current) {
      clearInterval(queueTimerRef.current);
      queueTimerRef.current = null;
    }
    if (queueRef.current) {
      queueRef.current.leave();
      queueRef.current = null;
    }
    setQueueState({ active: false, secondsLeft: COLOSSEUM_QUEUE_FALLBACK_SECONDS, onlineCount: 1 });
  };

  const handleCreatePrivateRoom = async () => {
    const selectedWager = COLOSSEUM_WAGER_TIERS[wagerId] || COLOSSEUM_WAGER_TIERS.friendly;
    if (selectedWager.stake > (walletBalance?.gold || 0)) {
      triggerHaptic('boundaryAlert');
      setRoomError(isEn ? 'Not enough Gold for this stake tier.' : 'Bạn không đủ Vàng cho mức cược này.');
      return;
    }
    setRoomError('');
    triggerHaptic('chipTap');

    const code = generateRoomCode();
    let qrDataUrl = '';
    try {
      const shareUrl = `${window.location.origin}/atlas-arena?colosseum=${code}`;
      qrDataUrl = await QRCode.toDataURL(shareUrl, {
        width: 170,
        margin: 1,
        color: { dark: '#0f172a', light: '#fef3c7' }
      });
    } catch {
      qrDataUrl = '';
    }

    setPrivateRoom({
      code,
      isHost: true,
      mode: colosseumMode,
      status: 'waiting',
      qrDataUrl,
      participants: [playerIdentity.current]
    });
    enterLiveRoom(code, true, colosseumMode, selectedDifficulty, wagerId);
  };

  const handleHostLaunchMultiRoom = () => {
    if (!roomChannelRef.current || !privateRoom) return;
    const realOthersCount = Math.max(0, (privateRoom.participants?.length || 1) - 1);
    const targetOpponents = privateRoom.mode === COLOSSEUM_MODES.TITAN_1VN
      ? titanChallengerCount
      : Math.max(2, royaleTotalPlayers - 1);

    let shadowSquad = [];
    if (fillEmptyWithShadows && realOthersCount < targetOpponents) {
      const needed = targetOpponents - realOthersCount;
      shadowSquad = createShadowSquad(
        playerIdentity.current.elo,
        selectedDifficulty,
        needed,
        `${privateRoom.code}_${Date.now()}`
      );
    }

    if (realOthersCount + shadowSquad.length < 1) {
      triggerHaptic('boundaryAlert');
      setRoomError(isEn ? 'Wait for at least 1 friend or enable Shadow Fill.' : 'Chờ ít nhất 1 bạn bè vào phòng hoặc bật Tự Điền Bóng.');
      return;
    }

    triggerHaptic('chipTap');
    roomChannelRef.current.startMultiPlayerMatch({
      mode: privateRoom.mode,
      difficulty: selectedDifficulty,
      wagerId,
      shadowSquad
    });
  };

  const handleJoinPrivateRoom = useCallback((overrideCode = '') => {
    const cleanCode = String(overrideCode || joinCodeInput || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4) {
      triggerHaptic('boundaryAlert');
      setRoomError(isEn ? 'Please enter a valid 6-character room code.' : 'Vui lòng nhập mã phòng hợp lệ (6 ký tự).');
      return;
    }
    setRoomError('');
    triggerHaptic('chipTap');
    setPrivateRoom({
      code: cleanCode,
      isHost: false,
      mode: colosseumMode,
      status: 'joining',
      qrDataUrl: '',
      participants: [playerIdentity.current]
    });
    enterLiveRoom(cleanCode, false, colosseumMode, selectedDifficulty, wagerId);
  }, [colosseumMode, enterLiveRoom, isEn, joinCodeInput, selectedDifficulty, wagerId]);

  const handleCancelPrivateRoom = () => {
    triggerHaptic('chipTap');
    if (roomChannelRef.current) {
      roomChannelRef.current.disconnect();
      roomChannelRef.current = null;
    }
    setPrivateRoom(null);
    setRoomError('');
  };

  useEffect(() => {
    if (initialRoomCode && !autoJoinedRef.current) {
      autoJoinedRef.current = true;
      setJoinCodeInput(initialRoomCode);
      handleJoinPrivateRoom(initialRoomCode);
    }
  }, [initialRoomCode, handleJoinPrivateRoom]);

  const copyText = (text, kind) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (kind === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
    triggerHaptic('chipTap');
  };

  const activeWager = COLOSSEUM_WAGER_TIERS[wagerId] || COLOSSEUM_WAGER_TIERS.friendly;

  return (
    <div className="w-full flex-1 flex flex-col p-1 sm:p-2 lg:p-0 min-h-0 lg:overflow-hidden gap-2.5 sm:gap-3 animate-fade-in select-none">
      {/* 3-Zone Gladiator Command Bar */}
      <div className="w-full arena-surface rounded-2xl px-3 sm:px-4 lg:px-5 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0 border-rose-500/20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600/35 to-amber-500/25 border border-rose-500/50 flex items-center justify-center shrink-0">
            <Swords className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <h2 className="text-xs sm:text-base font-black text-slate-100 tracking-tight truncate">
              {isEn ? 'Colosseum Arena' : 'Đấu Trường Colosseum'}
            </h2>
            <HeadingInfoTip
              title={isEn ? 'Colosseum Formats' : 'Các Thể Thức Colosseum'}
              content={isEn
                ? '• 1v1 Duel: 7 synchronized rounds (15s/round), Round 7 x2 Points\n• 1 vs Many (Titan Stand): 1 Titan defends their HP bar against 2–5 Challengers! Correct answers block 65% of squad damage; Titan wins earn up to 2x Gold!\n• Battle Royale (FFA): 4–8 players compete simultaneously for the Top-3 Podium!'
                : '• Đấu 1v1: 7 vòng đồng bộ (15s/vòng), Vòng 7 x2 Điểm\n• 1 Chấp Nhiều (Titan Stand): 1 Titan thủ thanh HP trước 2–5 đối thủ! Trả lời đúng chặn 65% sát thương cả đội; Titan thắng nhận tới x2 Vàng!\n• Battle Royale (FFA): 4–8 người cùng tranh Top 1–3 trực tiếp!'}
              dark={true}
              isEn={isEn}
            />
          </div>
        </div>

        {/* Center: Gladiator ELO & Record */}
        <div className="hidden md:flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 ${tier.badgeClass}`}>
            <span>{tier.icon}</span>
            <span>{isEn ? tier.titleEn : tier.titleVi}</span>
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-mono font-black text-amber-300">
            {profile.elo} ELO
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700/80 text-[11px] font-mono font-bold text-slate-300">
            {profile.wins}W • {profile.losses}L ({winRate}%)
          </span>
          {profile.winStreak > 0 && (
            <span className="px-2 py-1 rounded-xl bg-rose-500/15 border border-rose-500/40 text-[11px] font-mono font-black text-rose-300 flex items-center gap-1">
              <Flame className="w-3 h-3 fill-rose-400" />
              {profile.winStreak}
            </span>
          )}
        </div>

        {/* Right: Mobile ELO Pill / Desktop Live Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="md:hidden px-2 py-1 rounded-xl bg-slate-900/90 border border-amber-500/35 text-[11px] font-mono font-black text-amber-300">
            {tier.icon} {profile.elo}
          </span>
          <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{isEn ? 'Realtime Ready' : 'Sẵn Sàng PvP'}</span>
          </span>
        </div>
      </div>

      {/* Main Split-Command Grid */}
      <div className="w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 lg:overflow-hidden">
        {/* LEFT COLUMN (7/12): Format Switcher, Match Setup & Multi-Player Friend Room */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-h-0 lg:overflow-y-auto custom-scrollbar pr-0.5">
          {queueState.active ? (
            /* 1v1 Quick Match Radar Overlay */
            <div className="relative arena-surface-gold rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 border-rose-500/45 overflow-hidden">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-rose-500/40 animate-ping" />
                <span className="absolute inset-2 rounded-full border-2 border-amber-400/50 animate-pulse" />
                <img
                  src="/mascot/atli_hero.webp"
                  alt="Atli Matchmaking"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 relative z-10 shadow-lg"
                />
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {isEn ? 'Searching for a Challenger...' : 'Đang tìm đối thủ 1v1...'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  {isEn
                    ? `${queueState.onlineCount} fighter(s) in queue • Auto-matching Shadow Rival in ${queueState.secondsLeft}s`
                    : `${queueState.onlineCount} đấu sĩ trong hàng chờ • Tự ghép Đối Thủ Bóng sau ${queueState.secondsLeft}s`}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{selectedDifficulty.toUpperCase()} • {isEn ? activeWager.labelEn : activeWager.labelVi}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
                <button
                  type="button"
                  onClick={() => launchSoloInstantMatch(COLOSSEUM_MODES.DUEL_1V1)}
                  className="arena-btn-gold px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm cursor-pointer"
                >
                  {isEn ? 'Start Now vs Shadow' : 'Đấu Ngay Với Bóng'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelQueue}
                  className="arena-btn-obsidian px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Hủy Tìm'}
                </button>
              </div>
            </div>
          ) : privateRoom ? (
            /* Live Multi-Player / Private Room Lobby with Roster, QR Code & Start Control */
            <div className="arena-surface-gold rounded-2xl p-5 flex flex-col items-center text-center gap-4 border-amber-400/50">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {privateRoom.isHost
                      ? (privateRoom.mode === COLOSSEUM_MODES.TITAN_1VN
                        ? (isEn ? 'Host (The Titan)' : 'Chủ Phòng (Titan)')
                        : (isEn ? 'Room Host' : 'Chủ Phòng'))
                      : (isEn ? 'Joined Room' : 'Đã Vào Phòng')}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-300">
                    {privateRoom.mode === COLOSSEUM_MODES.TITAN_1VN
                      ? `1v${titanChallengerCount}`
                      : privateRoom.mode === COLOSSEUM_MODES.ROYALE_FFA
                        ? `${royaleTotalPlayers}P Royale`
                        : '1v1'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCancelPrivateRoom}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label={isEn ? 'Cancel room' : 'Hủy phòng'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {privateRoom.isHost ? (
                <>
                  <div className="flex flex-col sm:flex-row items-center gap-5 w-full justify-center">
                    {privateRoom.qrDataUrl && (
                      <div className="p-2 bg-amber-50 rounded-2xl shadow-lg border-2 border-amber-400 shrink-0">
                        <img src={privateRoom.qrDataUrl} alt="Room QR Code" className="w-32 h-32 rounded-lg" />
                      </div>
                    )}
                    <div className="flex flex-col items-center sm:items-start gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {isEn ? 'Invite Friends (Up to 8 Players)' : 'Mời Bạn Bè (Tối đa 8 Người)'}
                      </span>
                      <span className="text-3xl font-mono font-black tracking-[0.22em] text-amber-300 bg-slate-950/90 px-4 py-1.5 rounded-xl border border-amber-500/45 shadow-inner">
                        {privateRoom.code}
                      </span>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-0.5">
                        <button
                          type="button"
                          onClick={() => copyText(privateRoom.code, 'code')}
                          className="arena-btn-obsidian flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
                          <span>{copiedCode ? (isEn ? 'Copied!' : 'Đã chép!') : (isEn ? 'Copy Code' : 'Chép Mã')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(`${window.location.origin}/atlas-arena?colosseum=${privateRoom.code}`, 'url')}
                          className="arena-btn-gold flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer"
                        >
                          {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <QrCode className="w-3.5 h-3.5" />}
                          <span>{copiedUrl ? (isEn ? 'Link Copied!' : 'Đã chép link!') : (isEn ? 'Copy Link' : 'Chép Link Mời')}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Joined Roster */}
                  <div className="w-full p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-300">
                        {isEn
                          ? `Joined Fighters (${privateRoom.participants?.length || 1})`
                          : `Đấu Sĩ Trong Phòng (${privateRoom.participants?.length || 1})`}
                      </span>
                      {privateRoom.mode !== COLOSSEUM_MODES.DUEL_1V1 && (
                        <label className="flex items-center gap-1.5 text-amber-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={fillEmptyWithShadows}
                            onChange={(e) => setFillEmptyWithShadows(e.target.checked)}
                            className="accent-amber-400"
                          />
                          <span>{isEn ? 'Auto-fill Shadow Rivals' : 'Tự điền Đối Thủ Bóng'}</span>
                        </label>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(privateRoom.participants || []).map((p, idx) => (
                        <span
                          key={p.id || idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-100"
                        >
                          {idx === 0 && privateRoom.mode === COLOSSEUM_MODES.TITAN_1VN && (
                            <Crown className="w-3 h-3 text-amber-400" />
                          )}
                          <span>{p.displayName}</span>
                          <span className="text-[10px] font-mono text-amber-300">{p.elo || 1200}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Host Launch Button for Multi-Player Modes */}
                  {privateRoom.mode !== COLOSSEUM_MODES.DUEL_1V1 ? (
                    <button
                      type="button"
                      onClick={handleHostLaunchMultiRoom}
                      className="arena-btn-gold w-full py-3 px-6 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>
                        {isEn ? 'Start Multi-Player Battle Now' : 'Bắt Đầu Trận Đấu Ngay'}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950/70 px-4 py-2 rounded-xl border border-slate-800">
                      <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                      <span>
                        {isEn ? 'Auto-starts as soon as your friend joins...' : 'Tự động vào trận ngay khi bạn bè tham gia...'}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-6 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                  <p className="text-sm font-bold text-slate-200">
                    {isEn
                      ? `Connected to room ${privateRoom.code} (${privateRoom.participants?.length || 1} in lobby). Waiting for Host to start...`
                      : `Đã vào phòng ${privateRoom.code} (${privateRoom.participants?.length || 1} người). Đang chờ Chủ phòng bắt đầu...`}
                  </p>
                </div>
              )}

              {roomError && <p className="text-xs font-bold text-rose-400">{roomError}</p>}
            </div>
          ) : (
            /* Main Match Setup Stage */
            <>
              <div className="relative arena-surface-gold rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 overflow-hidden border-rose-500/35">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-rose-600/15 via-transparent to-amber-500/10" />

                {/* 3-Format Battle Mode Switcher */}
                <div className="relative grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-950/85 border border-slate-800">
                  {MODE_OPTIONS.map((m) => {
                    const Icon = m.icon;
                    const active = colosseumMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('chipTap');
                          setColosseumMode(m.id);
                          setRoomError('');
                        }}
                        className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
                          active ? m.activeCls : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-1 font-black text-[11px] sm:text-xs">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{isEn ? m.labelEn : m.labelVi}</span>
                        </div>
                        <span className={`text-[9px] sm:text-[10px] font-bold mt-0.5 ${active ? 'text-white/90' : 'text-slate-500'}`}>
                          {isEn ? m.subEn : m.subVi}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Format-Specific Squad Size Selector (1vN / Royale) */}
                {colosseumMode === COLOSSEUM_MODES.TITAN_1VN && (
                  <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/75 border border-amber-500/30">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Titan Stand: 1 vs Squad' : 'Chế Độ 1 Chấp Nhiều (Titan Stand)'}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {isEn
                          ? 'Defend your Titan HP against the entire squad. Right answers block 65% damage!'
                          : 'Thủ thanh máu Titan trước cả đội đối thủ. Trả lời đúng chặn 65% sát thương!'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {[3, 5].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            triggerHaptic('chipTap');
                            setTitanChallengerCount(cnt);
                          }}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer transition-all ${
                            titanChallengerCount === cnt
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          1v{cnt} <span className="text-[10px] text-emerald-300">({cnt === 5 ? '2x' : '1.5x'})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {colosseumMode === COLOSSEUM_MODES.ROYALE_FFA && (
                  <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/75 border border-purple-500/35">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-purple-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Battle Royale Free-for-All' : 'Sinh Tồn Tự Do (Battle Royale)'}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {isEn
                          ? 'Live ranking shifts every round. Claim #1 for 1.6x Gold & massive ELO!'
                          : 'BXH nhảy thứ hạng trực tiếp sau từng câu. Đứng Top 1 nhận 1.6x Vàng & ELO!'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {[4, 6, 8].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            triggerHaptic('chipTap');
                            setRoyaleTotalPlayers(sz);
                          }}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-black cursor-pointer transition-all ${
                            royaleTotalPlayers === sz
                              ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          {sz}P
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Difficulty Selector */}
                <div className="relative flex flex-col gap-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    {isEn ? 'Select Band Tier' : 'Chọn Cấp Độ Band'}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DIFFICULTY_OPTIONS.map((opt) => {
                      const active = selectedDifficulty === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('chipTap');
                            onSelectDifficulty?.(opt.id);
                          }}
                          className={`py-2 px-2.5 rounded-xl border text-center transition-all cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400/40'
                              : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-xs font-black">{isEn ? opt.labelEn : opt.labelVi}</div>
                          <div className="text-[10px] font-mono text-slate-400">{opt.band}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Wager Stake Selector */}
                <div className="relative flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-black uppercase tracking-wider text-slate-400">
                      {isEn ? 'Gold Wager Stake' : 'Mức Cược Vàng'}
                    </span>
                    <span className="font-mono font-bold text-amber-300 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {walletBalance?.gold || 0} {isEn ? 'Gold' : 'Vàng'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {Object.values(COLOSSEUM_WAGER_TIERS).map((tierOpt) => {
                      const affordable = (walletBalance?.gold || 0) >= tierOpt.stake;
                      const active = wagerId === tierOpt.id;
                      return (
                        <button
                          key={tierOpt.id}
                          type="button"
                          disabled={!affordable}
                          onClick={() => {
                            triggerHaptic('chipTap');
                            setWagerId(tierOpt.id);
                            setRoomError('');
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            !affordable
                              ? 'opacity-45 bg-slate-950/50 border-slate-800 cursor-not-allowed'
                              : active
                                ? 'bg-rose-500/20 border-rose-400 ring-1 ring-rose-400/40 cursor-pointer'
                                : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-black text-slate-100">
                              {isEn ? tierOpt.labelEn : tierOpt.labelVi}
                            </span>
                            <span className="text-[11px] font-mono font-black text-amber-300">
                              {tierOpt.stake === 0 ? 'FREE' : `${tierOpt.stake}🪙`}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {isEn ? tierOpt.descEn : tierOpt.descVi}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {roomError && (
                  <p className="relative text-xs font-bold text-rose-400 bg-rose-950/40 border border-rose-500/40 rounded-xl px-3 py-2">
                    {roomError}
                  </p>
                )}

                {/* Primary Format CTA */}
                <button
                  type="button"
                  onClick={handleStartQuickMatch}
                  className="relative w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_6px_0_0_#7f1d1d,0_12px_28px_rgba(244,63,94,0.3)] active:translate-y-[3px] active:shadow-[0_2px_0_0_#7f1d1d] transition-all cursor-pointer tracking-wide"
                >
                  {colosseumMode === COLOSSEUM_MODES.TITAN_1VN ? (
                    <>
                      <Crown className="w-5 h-5" />
                      <span>
                        {isEn
                          ? `Play Titan Stand (1 vs ${titanChallengerCount} Now)`
                          : `Chơi 1 Chấp ${titanChallengerCount} Ngay`}
                      </span>
                    </>
                  ) : colosseumMode === COLOSSEUM_MODES.ROYALE_FFA ? (
                    <>
                      <Users className="w-5 h-5" />
                      <span>
                        {isEn
                          ? `Enter ${royaleTotalPlayers}-Player Battle Royale`
                          : `Vào Sinh Tồn ${royaleTotalPlayers} Người Ngay`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Swords className="w-5 h-5" />
                      <span>{isEn ? 'Find Match 1v1 (Quick Match)' : 'Tìm Trận Ngay (Quick Match 1v1)'}</span>
                    </>
                  )}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Multi-Player Private Friend Room Panel */}
              <div className="arena-surface rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-400" />
                    <span className="text-xs sm:text-sm font-black text-slate-100">
                      {colosseumMode === COLOSSEUM_MODES.DUEL_1V1
                        ? (isEn ? 'Private 1v1 Friend Room' : 'Phòng Bạn Bè 1v1')
                        : (isEn ? 'Host Multi-Player Friend Room (2–8 Players)' : 'Mở Phòng Nhiều Người Với Bạn Bè (2–8 Người)')}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
                    {isEn ? 'Link + QR Invite' : 'Mời Link & QR'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleCreatePrivateRoom}
                    className="arena-btn-gold px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{isEn ? 'Create Room' : 'Tạo Phòng'}</span>
                  </button>

                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleJoinPrivateRoom();
                      }}
                      placeholder={isEn ? 'Enter 6-char code...' : 'Nhập mã phòng 6 ký tự...'}
                      className="flex-1 min-w-0 bg-slate-950/90 border border-slate-700/80 focus:border-amber-400 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-mono font-black tracking-widest text-white placeholder:text-slate-500 placeholder:tracking-normal placeholder:font-sans outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleJoinPrivateRoom()}
                      className="arena-btn-obsidian px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm cursor-pointer shrink-0"
                    >
                      {isEn ? 'Join' : 'Vào'}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN (5/12): ELO Leaderboard & Match History */}
        <div className="lg:col-span-5 arena-surface rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 min-h-0 lg:overflow-hidden">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setRightTab('ranks')}
              className={`py-1.5 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                rightTab === 'ranks'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{isEn ? 'ELO Ranks' : 'BXH ELO'}</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('history')}
              className={`py-1.5 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                rightTab === 'history'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{isEn ? 'Recent Duels' : 'Lịch Sử Đấu'}</span>
            </button>
          </div>

          {rightTab === 'ranks' ? (
            <div className="flex flex-col gap-1.5 lg:flex-1 lg:overflow-y-auto custom-scrollbar pr-0.5">
              {!leaderboard.isLiveDb && (
                <div className="text-[10px] text-slate-400 bg-slate-900/70 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>
                    {isEn
                      ? 'Season Showcase Ranks — play a match to appear on Global ELO!'
                      : 'BXH mùa giải — đấu 1 trận để ghi danh lên BXH ELO Toàn Cầu!'}
                  </span>
                </div>
              )}
              {leaderboard.rows.map((row, idx) => {
                const rTier = getColosseumTier(row.elo || 1200);
                return (
                  <div
                    key={row.user_id || idx}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${
                      row.isCurrentUser
                        ? 'arena-surface-gold ring-1 ring-amber-400/50'
                        : 'bg-slate-900/60 border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-6 text-center font-mono font-black text-xs shrink-0 ${
                        idx === 0 ? 'text-amber-300' : idx === 1 ? 'text-slate-200' : idx === 2 ? 'text-orange-300' : 'text-slate-500'
                      }`}>
                        {idx === 0 ? '👑' : `#${idx + 1}`}
                      </span>
                      <img
                        src={row.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${row.display_name}`}
                        alt={row.display_name}
                        className="w-8 h-8 rounded-full border border-slate-700 bg-slate-950 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-100 truncate">
                          {row.display_name} {row.isCurrentUser ? (isEn ? '(You)' : '(Bạn)') : ''}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <span>{rTier.icon} {isEn ? rTier.titleEn : rTier.titleVi}</span>
                          <span>• {row.wins || 0}W/{row.losses || 0}L</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-mono font-black text-xs sm:text-sm text-amber-300 shrink-0">
                      {row.elo || 1200}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 lg:flex-1 lg:overflow-y-auto custom-scrollbar pr-0.5">
              {(profile.recentMatches || []).length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Shield className="w-7 h-7 text-slate-600" />
                  <span>{isEn ? 'No duels played yet. Start your first match!' : 'Chưa có trận đấu nào. Hãy bắt đầu trận đầu tiên!'}</span>
                </div>
              ) : (
                profile.recentMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/65 border border-slate-800/80"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                          m.outcome === 'win'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : m.outcome === 'draw'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}>
                          {m.outcome === 'win' ? (isEn ? 'WIN' : 'THẮNG') : m.outcome === 'draw' ? (isEn ? 'DRAW' : 'HÒA') : (isEn ? 'LOSS' : 'THUA')}
                        </span>
                        <span className="text-xs font-bold text-slate-200 truncate">
                          vs {m.opponentName}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        {m.myScore} - {m.opponentScore} • {m.difficulty?.toUpperCase()}
                      </div>
                    </div>
                    <span className={`font-mono font-black text-xs shrink-0 ${
                      m.eloDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'
                    }`}>
                      {m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta} ELO
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
