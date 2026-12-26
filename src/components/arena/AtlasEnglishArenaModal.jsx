import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Swords, Flame, Trophy, Play, RotateCcw, X, ShieldAlert, Maximize2, Minimize2, Share2, Check, Target, Zap, Compass, Castle, Headphones, Coins, Sparkles } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { 
  useArenaSprintEngine, 
  ARENA_SPRINT_PHASES,
  computeSprintDiagnostics,
  getCambridgeTheoryPrescription
} from '../../hooks/useArenaSprintEngine.js';
import { useArenaAudio } from '../../hooks/useArenaAudio.js';
import { openModal } from '../../core/modalStore.js';
import { setupKeyboardNavigation } from '../../utils/keyboardNavigator.js';
import { getIsoWeekKey } from '../../utils/dateHelper.js';
import { 
  getUnifiedStreakCount,
  evaluateWeeklyLeagueTransition
} from '../../services/gamification/leagueEngine.js';
import { 
  fetchRealLeaderboard, 
  reconcileRealLeaderboard, 
  submitRealSprintScore 
} from '../../services/gamification/realLeaderboardService.js';
import { calculateLevelFromXp, getLevelTierInfo } from '../../services/gamification/levelEngine.js';
import { calculateSprintXp } from '../../services/gamification/xpCalculator.js';
import ArenaHeaderBar from './ArenaHeaderBar.jsx';
import ArenaQuestionCard from './ArenaQuestionCard.jsx';
import ArenaRelativeLeaderboard from './ArenaRelativeLeaderboard.jsx';
import ArenaSprintSummaryModal from './ArenaSprintSummaryModal.jsx';
import ArenaLeaguePromotionModal from './ArenaLeaguePromotionModal.jsx';
import PublicLearnerProfileModal from './PublicLearnerProfileModal.jsx';
import HeadingInfoTip from '../common/HeadingInfoTip.jsx';
import LevelUpCelebrationModal from './LevelUpCelebrationModal.jsx';
import ArenaDifficultySelector from './ArenaDifficultySelector.jsx';
import { isAnswerAcceptable, isNearMissAnswer } from '../../services/gamification/cambridgeAnswerValidator.js';
import { 
  ARENA_STORAGE_KEYS, 
  ARENA_DIFFICULTY_LEVELS, 
  ARENA_DIFFICULTY_CONFIG, 
  ARENA_IELTS_TOPICS 
} from '../../utils/arenaStorageKeys.js';
import { safeGet, safeSet, safeSetRaw } from '../../utils/storageService.js';
import { 
  getUnresolvedMistakeCount, 
  generateRevengeSprintQuestions 
} from '../../services/gamification/mistakeVaultService.js';
import { generateR2ListeningSprintQuestions } from '../../adapters/sprintQuestionAdapter.js';
import { ARENA_PERK_LIST, getPerkById } from '../../services/gamification/tacticalPerksService.js';
import { triggerHaptic } from '../../utils/hapticHelper.js';
import ArenaGhostDuelBar from './ArenaGhostDuelBar.jsx';
import ArenaWorldBossCard from './ArenaWorldBossCard.jsx';
import AtlasDailySprintCard from './AtlasDailySprintCard.jsx';
import AtlasTreasuryModal from './AtlasTreasuryModal.jsx';
import { 
  getWallet, 
  addGold, 
  addDiamonds, 
  spendCurrency,
  getInventoryItemQuantity,
  consumeInventoryItem,
  checkAndApplyRetroactiveBackfill 
} from '../../services/gamification/atlasWalletService.js';
import { getStreakShieldData, evaluateStreakProtection } from '../../services/gamification/atlasStreakShieldService.js';
import { recordDailyQuestProgress, QUEST_TYPES, getDailySprintsData, isDailySprintsAllCompleted } from '../../services/gamification/atlasDailyQuestService.js';
import { isSurgeActive, getSurgeRemainingSeconds, formatSurgeTimer } from '../../services/gamification/atlasSurgeService.js';
import { createGhostDuel } from '../../services/gamification/ghostDuelService.js';
import { initOfflineQueueAutoSync } from '../../services/gamification/offlineQueueService.js';
import ArenaTowerMapView from './tower/ArenaTowerMapView.jsx';
import ArenaTowerRelicPickerModal from './tower/ArenaTowerRelicPickerModal.jsx';
import ArenaTowerShopModal from './tower/ArenaTowerShopModal.jsx';
import ArenaTowerCampfireModal from './tower/ArenaTowerCampfireModal.jsx';
import ArenaTowerBossFightCard from './tower/ArenaTowerBossFightCard.jsx';
import ArenaSkillRealmsHub from './realms/ArenaSkillRealmsHub.jsx';
import ArenaGateSummaryModal from './realms/ArenaGateSummaryModal.jsx';
import ArenaColosseumHub from './colosseum/ArenaColosseumHub.jsx';
import ArenaColosseumBattleView from './colosseum/ArenaColosseumBattleView.jsx';
import ArenaColosseumSummaryModal from './colosseum/ArenaColosseumSummaryModal.jsx';
import {
  COLOSSEUM_WAGER_TIERS,
  recordColosseumMatchResult,
  getColosseumProfile
} from '../../services/gamification/colosseumEngine.js';
import { syncColosseumMatchToSupabase } from '../../services/gamification/colosseumRealtimeService.js';
import {
  SKILL_REALMS,
  SKILL_REALM_IDS,
  getSkillRealmsProgress,
  saveSkillRealmsProgress,
  evaluateGateResult,
  getQuestionsForGate,
  getRealmStats,
  getAllRealmsOverallStats
} from '../../services/gamification/skillRealmsEngine.js';
import {
  startNewTowerRun,
  getActiveTowerRun,
  saveActiveTowerRun,
  generateThreeRandomRelics,
  calculateBossDamage,
  TOWER_STORAGE_KEYS,
  TOWER_NODE_TYPES,
  TOWER_RELICS_CATALOG
} from '../../services/gamification/towerOfBabelEngine.js';
import { getQuestionsByTierAndTopic } from '../../data/arenaQuestionBank.js';

/**
 * src/components/arena/AtlasEnglishArenaModal.jsx
 * 
 * Standalone Fast-Paced eSports Sprint Modal for Atlas English Arena.
 * Delivers an immersive full-screen eSports experience with HTML5 Fullscreen support.
 * 100% Real-User Leaderboard: completely eliminates fake bot rivals and highlights real users (e.g. tranthanhtung37).
 */
export default function AtlasEnglishArenaModal({
  isOpen = false,
  onClose,
  currentUser = null,
  onOpenTheory = null
}) {
  const { t, isEn } = useTranslation();
  const { isMuted, isSpeaking, toggleMute, playChime, playSfx, speak, stopAudio, unlockAudio } = useArenaAudio();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const [floatingXpPop, setFloatingXpPop] = useState(null);
  const xpPopTimerRef = useRef(null);

  // State for real-user leaderboard data
  const [leaderboardData, setLeaderboardData] = useState(() => 
    reconcileRealLeaderboard([], currentUser)
  );
  const [selectedLearner, setSelectedLearner] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [weeklyTransition, setWeeklyTransition] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShareArena = useCallback(() => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/atlas-arena`;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }).catch(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      });
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  }, []);

  // Difficulty & Topic States
  const [selectedDifficulty, setSelectedDifficulty] = useState(() => 
    safeGet(ARENA_STORAGE_KEYS.LAST_DIFFICULTY, ARENA_DIFFICULTY_LEVELS.MEDIUM)
  );

  const [currentTopic, setCurrentTopic] = useState(() => {
    const idx = Math.floor(Math.random() * ARENA_IELTS_TOPICS.length);
    return ARENA_IELTS_TOPICS[idx] || ARENA_IELTS_TOPICS[0];
  });

  // Atlas Treasury Wallet & Modal State
  const [isTreasuryOpen, setIsTreasuryOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState(() => getWallet());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleFocus = () => setWalletBalance(getWallet());
      window.addEventListener('focus', handleFocus);
      return () => window.removeEventListener('focus', handleFocus);
    }
  }, []);

  const [selectedPerks, setSelectedPerks] = useState(() => {
    const primary = safeGet(ARENA_STORAGE_KEYS.EQUIPPED_PERK, 'none');
    const secondary = safeGet('ielts_arena_secondary_perk', 'none');
    const list = [];
    if (primary && primary !== 'none') list.push(primary);
    if (secondary && secondary !== 'none' && secondary !== primary) list.push(secondary);
    return list;
  });

  const selectedPerk = selectedPerks[0] || 'none';

  const hasDualPerkSlot = useMemo(() => {
    return getInventoryItemQuantity('item_dual_perk_slot') > 0;
  }, [walletBalance, isOpen]);

  const handleTogglePerk = useCallback((perkId) => {
    triggerHaptic('chipTap');
    const hasDual = getInventoryItemQuantity('item_dual_perk_slot') > 0;
    if (!hasDual) {
      if (selectedPerks.includes(perkId)) {
        setSelectedPerks([]);
        safeSet(ARENA_STORAGE_KEYS.EQUIPPED_PERK, 'none');
        safeSet('ielts_arena_secondary_perk', 'none');
      } else {
        setSelectedPerks([perkId]);
        safeSet(ARENA_STORAGE_KEYS.EQUIPPED_PERK, perkId);
        safeSet('ielts_arena_secondary_perk', 'none');
      }
    } else {
      if (selectedPerks.includes(perkId)) {
        const next = selectedPerks.filter(p => p !== perkId);
        setSelectedPerks(next);
        safeSet(ARENA_STORAGE_KEYS.EQUIPPED_PERK, next[0] || 'none');
        safeSet('ielts_arena_secondary_perk', next[1] || 'none');
      } else {
        let next;
        if (selectedPerks.length < 2) {
          next = [...selectedPerks, perkId];
        } else {
          next = [selectedPerks[1], perkId];
        }
        setSelectedPerks(next);
        safeSet(ARENA_STORAGE_KEYS.EQUIPPED_PERK, next[0] || 'none');
        safeSet('ielts_arena_secondary_perk', next[1] || 'none');
      }
    }
  }, [selectedPerks]);

  // Mobile Tab Navigation State: 'match' | 'leaderboard'
  const [activeMobileTab, setActiveMobileTab] = useState('match');
  // Right Column Tab: 'leaderboard' | 'sprints' | 'boss'
  const [rightPanelTab, setRightPanelTab] = useState('leaderboard');

  const handleDifficultyChange = useCallback((diff) => {
    setSelectedDifficulty(diff);
    safeSet(ARENA_STORAGE_KEYS.LAST_DIFFICULTY, diff);
  }, []);

  const streak = useMemo(() => getUnifiedStreakCount(), []);
  const [streakShieldState, setStreakShieldState] = useState(() => getStreakShieldData());
  const [surgeSeconds, setSurgeSeconds] = useState(() => getSurgeRemainingSeconds());

  // Real-time ticking for Atlas Sprint Surge (x2 XP)
  useEffect(() => {
    if (!isOpen) return;
    const syncSurge = () => setSurgeSeconds(getSurgeRemainingSeconds());
    syncSurge();
    const timer = setInterval(syncSurge, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  // Evaluate streak shield protection upon opening modal
  useEffect(() => {
    if (!isOpen) return;
    const lastActiveDate = safeGet(ARENA_STORAGE_KEYS.LAST_ACTIVE_DATE, null);
    if (lastActiveDate) {
      const result = evaluateStreakProtection({ lastActiveDate });
      if (result.wasProtected) {
        setStreakShieldState(getStreakShieldData());
      }
    }
  }, [isOpen]);

  // Fetch real users from Supabase / cache whenever modal opens or user auth changes
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    fetchRealLeaderboard(currentUser).then(res => {
      if (isMounted && res) {
        setLeaderboardData(res);
      }
    });
    return () => { isMounted = false; };
  }, [isOpen, currentUser]);

  // Resilient offline queue auto-sync upon network reconnection
  useEffect(() => {
    if (!isOpen) return;
    const cleanup = initOfflineQueueAutoSync(currentUser);
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [isOpen, currentUser]);

  // Evaluate weekly league rollover upon opening modal
  useEffect(() => {
    if (!isOpen) return;

    // Trigger one-time retroactive backfill for veteran learners
    if (leaderboardData?.userWeeklyXp !== undefined) {
      const currentLevel = calculateLevelFromXp(leaderboardData.userWeeklyXp || 0);
      const realmsProg = getSkillRealmsProgress();
      const masteredOrPassed = Object.values(realmsProg?.gates || {}).filter(g => (g.stars || 0) >= 1).length;
      checkAndApplyRetroactiveBackfill(currentLevel, masteredOrPassed);
    }

    if (!leaderboardData?.leaderboard?.length) return;
    const currentWeekKey = getIsoWeekKey();
    const lastEvaluatedWeek = safeGet(ARENA_STORAGE_KEYS.LAST_EVALUATED_WEEK, '');

    if (lastEvaluatedWeek && lastEvaluatedWeek !== currentWeekKey) {
      const result = evaluateWeeklyLeagueTransition({
        currentWeekKey,
        lastEvaluatedWeek,
        currentTier: leaderboardData.leagueTier,
        userRank: leaderboardData.currentRank,
        totalPlayers: leaderboardData.leaderboard.length,
        weeklyXp: leaderboardData.userWeeklyXp || 0
      });

      if (result.isNewWeek && result.action === 'promoted') {
        setWeeklyTransition(result);
        playChime();
        submitRealSprintScore({
          currentUser,
          deltaXp: result.bonusXp,
          streakCount: streak
        }).catch(() => {});
      }
      safeSet(ARENA_STORAGE_KEYS.LAST_EVALUATED_WEEK, currentWeekKey);
    } else if (!lastEvaluatedWeek) {
      safeSet(ARENA_STORAGE_KEYS.LAST_EVALUATED_WEEK, currentWeekKey);
    }
  }, [isOpen, currentUser, leaderboardData, playChime, streak]);

  const sprint = useArenaSprintEngine({
    user: currentUser,
    isPaused: isExitConfirmOpen,
    onSprintEnd: async (summary) => {
      if (summary && summary.finalXp > 0) {
        // Calculate old and new level to detect Level-Up
        const currentTotalXp = leaderboardData.userWeeklyXp || 0;
        const oldLevel = calculateLevelFromXp(currentTotalXp);
        const newLevel = calculateLevelFromXp(currentTotalXp + summary.finalXp);

        await submitRealSprintScore({
          currentUser,
          deltaXp: summary.finalXp,
          streakCount: streak + 1
        });

        // Record Daily Quest progress
        recordDailyQuestProgress(QUEST_TYPES.COMPLETE_SPRINT, 1);
        if (summary.isAudioSprint && summary.score > 0) {
          recordDailyQuestProgress(QUEST_TYPES.AUDIO_BLITZ_ACCURACY, summary.score);
        }
        if (summary.worldBossDamage?.damageDealt > 0) {
          recordDailyQuestProgress(QUEST_TYPES.DEAL_BOSS_DAMAGE, summary.worldBossDamage.damageDealt);
        }

        const updated = await fetchRealLeaderboard(currentUser);
        setLeaderboardData(updated);

        // Award Blitz Gold (Subject to 500 Daily Soft Cap)
        const earnedGold = (summary.score || 0) * 8 + (summary.longestStreak || 0) * 2;
        if (earnedGold > 0) {
          addGold(earnedGold, `Completed Blitz Sprint (${summary.score} correct)`, true);
        }

        // Award 1 Diamond if 100% perfect accuracy (minimum 5 questions)
        if (summary.score >= 5 && summary.totalQuestions >= 5 && summary.score === summary.totalQuestions) {
          addDiamonds(1, 'Perfect Blitz Accuracy (100%)');
        }

        if (newLevel > oldLevel) {
          playChime();
          // Award Level Up Diamonds: 15 per level + 50 tier bonus if crossing tiers
          const levelsGained = newLevel - oldLevel;
          const tierInfo = getLevelTierInfo(newLevel);
          const isTierMilestone = [11, 26, 46, 71, 91].includes(newLevel);
          const diamondReward = levelsGained * 15 + (isTierMilestone ? 50 : 0);
          addDiamonds(diamondReward, `Level Up to Lv.${newLevel}`);

          setLevelUpData({
            oldLevel,
            newLevel,
            tier: tierInfo
          });
        }
      }
    }
  });

  const handleConsumeAegisElixir = useCallback(() => {
    const qty = getInventoryItemQuantity('item_aegis_elixir');
    if (qty > 0 && (sprint.shieldState?.shields || 0) <= 1) {
      const consumed = consumeInventoryItem('item_aegis_elixir', 1);
      if (consumed) {
        sprint.consumeAegisElixir?.();
        setWalletBalance(getWallet());
        playArenaSfx('victory');
        triggerHaptic('loot');
      }
    }
  }, [sprint]);

  // Game Mode State: 'blitz' (3-Min Quick Run) | 'tower' (Roguelite Expedition) | 'realms' (4 Skill Realms)
  const [gameMode, setGameMode] = useState(() => safeGet('ielts_arena_game_mode', 'blitz'));
  const [towerRun, setTowerRun] = useState(() => getActiveTowerRun());
  const [activeTowerFloor, setActiveTowerFloor] = useState(null);
  const [isTowerRelicModalOpen, setIsTowerRelicModalOpen] = useState(false);
  const [towerRewardRelics, setTowerRewardRelics] = useState([]);
  const [isTowerShopModalOpen, setIsTowerShopModalOpen] = useState(false);
  const [isTowerCampfireModalOpen, setIsTowerCampfireModalOpen] = useState(false);
  const [towerBossState, setTowerBossState] = useState(null);
  const [towerLastDamage, setTowerLastDamage] = useState(0);
  const [towerIsCrit, setTowerIsCrit] = useState(false);

  // 4 Skill Realms State
  const [realmsProgress, setRealmsProgress] = useState(() => getSkillRealmsProgress());
  const [activeRealmId, setActiveRealmId] = useState(SKILL_REALM_IDS.LISTENING);
  const [activeGate, setActiveGate] = useState(null);
  const [gateSummaryResult, setGateSummaryResult] = useState(null);

  // Colosseum 1v1 PvP State
  const [activeColosseumMatch, setActiveColosseumMatch] = useState(null);
  const [colosseumSummary, setColosseumSummary] = useState(null);
  const [initialColosseumCode, setInitialColosseumCode] = useState('');
  const colosseumChannelRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('colosseum');
      if (code && code.trim().length >= 4) {
        setInitialColosseumCode(code.trim().toUpperCase());
        setGameMode('colosseum');
        safeSet('ielts_arena_game_mode', 'colosseum');
      }
    } catch {
      // ignore invalid URL params
    }
  }, []);

  useEffect(() => {
    return () => {
      if (colosseumChannelRef.current) {
        colosseumChannelRef.current.disconnect();
        colosseumChannelRef.current = null;
      }
    };
  }, []);

  const handleStartColosseumMatch = useCallback((matchConfig) => {
    if (!matchConfig) return;
    const wagerTier = COLOSSEUM_WAGER_TIERS[matchConfig.wagerId] || COLOSSEUM_WAGER_TIERS.friendly;
    if (wagerTier.stake > 0) {
      spendCurrency('gold', wagerTier.stake, `colosseum_stake_${matchConfig.wagerId}`, `Colosseum ${wagerTier.labelEn} Stake`, 1);
      setWalletBalance(getWallet());
    }
    colosseumChannelRef.current = matchConfig.channel || null;
    setColosseumSummary(null);
    setActiveColosseumMatch(matchConfig);
    playSfx('battleStart');
  }, [playSfx]);

  const handleFinishColosseumMatch = useCallback(({
    mode = '1v1',
    myScore,
    opponentScore,
    roundHistory,
    forfeitWin,
    standings = [],
    titanHpRemaining = null,
    titanMaxHp = null,
    isUserTitan = true,
    challengerCount = 1,
    multiOutcome = null
  }) => {
    const match = activeColosseumMatch;
    if (colosseumChannelRef.current) {
      colosseumChannelRef.current.disconnect();
      colosseumChannelRef.current = null;
    }
    setActiveColosseumMatch(null);
    if (!match) return;

    const wagerTier = COLOSSEUM_WAGER_TIERS[match.wagerId] || COLOSSEUM_WAGER_TIERS.friendly;
    const isMulti = mode === '1vN' || mode === 'royale';
    const opponentLabel = mode === '1vN'
      ? (isEn ? `Titan Squad (1v${challengerCount})` : `Đội Thách Đấu (1v${challengerCount})`)
      : mode === 'royale'
        ? (isEn ? `Royale (${standings.length}P)` : `Sinh Tồn (${standings.length}P)`)
        : (match.opponent?.displayName || 'Gladiator');

    const effectiveForfeit = Boolean(forfeitWin) || (isMulti && multiOutcome?.outcome === 'win');
    const effectiveMyScore = isMulti && multiOutcome?.outcome === 'loss' ? Math.min(myScore, Math.max(0, opponentScore - 1)) : myScore;
    const effectiveOppScore = isMulti && multiOutcome?.outcome === 'draw' ? effectiveMyScore : opponentScore;

    const result = recordColosseumMatchResult({
      opponentName: opponentLabel,
      opponentElo: match.opponent?.elo || 1200,
      myScore: effectiveMyScore,
      opponentScore: effectiveOppScore,
      difficulty: match.difficulty || selectedDifficulty,
      wagerId: match.wagerId || 'friendly',
      isShadow: Boolean(match.isShadow),
      forfeitWin: effectiveForfeit
    });

    const rewardMultiplier = isMulti ? (multiOutcome?.rewardMultiplier ?? 1) : 1;
    let payout = 0;
    if (result.outcome === 'win') {
      payout = Math.round(wagerTier.winGold * Math.max(1, rewardMultiplier));
      addGold(payout, `Colosseum ${mode.toUpperCase()} Victory (${wagerTier.labelEn})`, false);
      playSfx('victory');
    } else if (result.outcome === 'draw' && wagerTier.drawGold > 0) {
      payout = Math.round(wagerTier.drawGold * Math.max(0.6, rewardMultiplier));
      addGold(payout, `Colosseum ${mode.toUpperCase()} Podium/Draw (${wagerTier.labelEn})`, false);
      playChime();
    } else {
      playSfx('wrong');
    }

    setWalletBalance(getWallet());

    // Background Phase 2 Postgres sync (graceful circuit-breaker fallback)
    const syncUserId = currentUser?.id;
    if (syncUserId) {
      syncColosseumMatchToSupabase({
        userId: syncUserId,
        displayName:
          currentUser?.user_metadata?.full_name ||
          currentUser?.user_metadata?.display_name ||
          currentUser?.email?.split('@')[0] ||
          'Gladiator',
        avatarUrl: currentUser?.user_metadata?.avatar_url || null,
        opponentName: opponentLabel,
        opponentElo: match.opponent?.elo || 1200,
        myScore,
        opponentScore,
        outcome: result.outcome,
        eloAfter: result.eloAfter,
        eloDelta: result.eloDelta,
        difficulty: match.difficulty || selectedDifficulty,
        wagerId: match.wagerId || 'friendly',
        roomCode: match.roomCode || null,
        isShadow: Boolean(match.isShadow)
      }).catch(() => {});
    }

    setColosseumSummary({
      mode,
      outcome: result.outcome,
      forfeitWin: Boolean(forfeitWin),
      myScore,
      opponentScore,
      opponentName: opponentLabel,
      eloBefore: result.eloBefore,
      eloAfter: result.eloAfter,
      eloDelta: result.eloDelta,
      stake: wagerTier.stake,
      goldNet: payout - wagerTier.stake,
      rewardMultiplier,
      standings,
      myRank: multiOutcome?.myRank || null,
      titanHpRemaining,
      titanMaxHp,
      isUserTitan,
      roundHistory: roundHistory || []
    });
  }, [activeColosseumMatch, currentUser, isEn, playChime, playSfx, selectedDifficulty]);

  const handleExitColosseumMatch = useCallback(() => {
    if (colosseumChannelRef.current) {
      colosseumChannelRef.current.disconnect();
      colosseumChannelRef.current = null;
    }
    stopAudio();
    setActiveColosseumMatch(null);
  }, [stopAudio]);

  // Tower Actions (Declared after sprint is initialized)
  const handleStartNewTowerExpedition = useCallback(() => {
    const newRun = startNewTowerRun(selectedDifficulty);
    setTowerRun(newRun);
    setActiveTowerFloor(null);
    playChime();
  }, [selectedDifficulty, playChime]);

  const handleAbandonTowerRun = useCallback(() => {
    if (towerRun && (towerRun.gold || 0) > 0) {
      // Convert 25% of Tower Expedition Gold into Global Scholastic Gold
      const convertedGold = Math.max(10, Math.floor((towerRun.gold || 0) * 0.25));
      addGold(convertedGold, 'Tower of Babel Expedition Bounty (25% Conversion)', false);
    }
    saveActiveTowerRun(null);
    setTowerRun(null);
    setActiveTowerFloor(null);
    setTowerBossState(null);
  }, [towerRun]);

  const handleEnterTowerFloor = useCallback((floor, isReplay = false) => {
    if (!floor) return;
    setActiveTowerFloor({ ...floor, isReplay });

    if (floor.type === TOWER_NODE_TYPES.CAMPFIRE) {
      setIsTowerCampfireModalOpen(true);
      return;
    }
    if (floor.type === TOWER_NODE_TYPES.SHOP) {
      setIsTowerShopModalOpen(true);
      return;
    }
    if (floor.type === TOWER_NODE_TYPES.TREASURE) {
      const owned = (towerRun?.relics || []).map(r => r.id);
      const picks = generateThreeRandomRelics(owned);
      setTowerRewardRelics(picks);
      setIsTowerRelicModalOpen(true);
      return;
    }

    // Battle, Elite, or Boss
    const questions = getQuestionsByTierAndTopic(floor.difficulty || 'medium');
    const shuffled = questions.toSorted(() => 0.5 - Math.random()).slice(0, floor.type === TOWER_NODE_TYPES.BOSS ? 5 : 3);
    if (floor.type === TOWER_NODE_TYPES.BOSS) {
      setTowerBossState(floor.boss);
    }
    sprint.startSprint(shuffled, floor.difficulty || 'medium', { isTowerFloor: true });
  }, [towerRun, sprint]);

  // Skill Realms Actions
  const handleEnterGate = useCallback((gate) => {
    if (!gate) return;
    setActiveGate(gate);
    setGateSummaryResult(null);
    const questions = getQuestionsForGate(gate.realmId, gate.id, gate.questionCount || 5);
    sprint.startSprint(questions, gate.difficulty || 'medium', {
      isGateSprint: true,
      gateId: gate.id,
      realmId: gate.realmId,
      duration: gate.timeLimit || 75
    });
    playChime();
  }, [sprint, playChime]);

  const handleChallengeGuardian = useCallback((realm) => {
    if (!realm) return;
    const lastGate = realm.gates[realm.gates.length - 1];
    setActiveGate({
      id: `guardian_${realm.id}`,
      realmId: realm.id,
      gateNumber: realm.gates.length + 1,
      partLabel: 'GUARDIAN TRIAL',
      titleVi: `Khiêu Chiến: ${realm.guardian.nameVi}`,
      titleEn: `Climax: ${realm.guardian.nameEn}`,
      difficulty: 'nightmare',
      baseXp: 75,
      rewardGold: 150,
      questionCount: 5,
      timeLimit: 90
    });
    setGateSummaryResult(null);
    const questions = getQuestionsForGate(realm.id, lastGate?.id || 'gate_lis_4', 5);
    sprint.startSprint(questions, 'nightmare', {
      isGuardianSprint: true,
      realmId: realm.id,
      duration: 90
    });
    playChime();
  }, [sprint, playChime]);

  const handleReplayActiveGate = useCallback(() => {
    if (!activeGate) return;
    setGateSummaryResult(null);
    handleEnterGate(activeGate);
  }, [activeGate, handleEnterGate]);

  const handleEnterNextGate = useCallback(() => {
    if (!activeGate) return;
    const realm = SKILL_REALMS.find(r => r.id === activeGate.realmId);
    const curIdx = realm?.gates?.findIndex(g => g.id === activeGate.id);
    if (curIdx !== -1 && curIdx < (realm?.gates?.length - 1)) {
      const nextG = realm.gates[curIdx + 1];
      setGateSummaryResult(null);
      handleEnterGate(nextG);
    }
  }, [activeGate, handleEnterGate]);

  const handleSelectTowerRelic = useCallback((relic) => {
    if (!relic || !towerRun) return;
    const nextRelics = [...(towerRun.relics || []), relic];
    const nextFloorIdx = Math.min((towerRun.floors?.length || 10) - 1, (towerRun.currentFloorIndex || 0) + 1);
    const updatedRun = {
      ...towerRun,
      relics: nextRelics,
      currentFloorIndex: nextFloorIdx
    };
    saveActiveTowerRun(updatedRun);
    setTowerRun(updatedRun);
    setIsTowerRelicModalOpen(false);
    playChime();
  }, [towerRun, playChime]);

  const handleTowerBuyItem = useCallback((item, isRelic = false) => {
    if (!item || !towerRun) return;
    const cost = item.cost || item.price || 0;
    if (towerRun.gold < cost) return;

    let updatedRun = {
      ...towerRun,
      gold: towerRun.gold - cost
    };

    if (isRelic) {
      updatedRun.relics = [...(updatedRun.relics || []), item];
    } else if (item.effectType === 'heal_shield') {
      updatedRun.shields = Math.min(updatedRun.maxShields || 5, (updatedRun.shields || 0) + (item.effectValue || 2));
    } else if (item.effectType === 'add_time') {
      updatedRun.timeRemaining = (updatedRun.timeRemaining || 0) + (item.effectValue || 20);
    }

    saveActiveTowerRun(updatedRun);
    setTowerRun(updatedRun);
    playSfx('correct');
  }, [towerRun, playSfx]);

  const handleTowerChooseRest = useCallback(() => {
    if (!towerRun) return;
    const nextFloorIdx = Math.min((towerRun.floors?.length || 10) - 1, (towerRun.currentFloorIndex || 0) + 1);
    const updatedRun = {
      ...towerRun,
      shields: Math.min(towerRun.maxShields || 5, (towerRun.shields || 0) + 2),
      currentFloorIndex: nextFloorIdx
    };
    saveActiveTowerRun(updatedRun);
    setTowerRun(updatedRun);
    setIsTowerCampfireModalOpen(false);
    playChime();
  }, [towerRun, playChime]);

  const handleTowerChoosePurge = useCallback(() => {
    if (!towerRun) return;
    const nextFloorIdx = Math.min((towerRun.floors?.length || 10) - 1, (towerRun.currentFloorIndex || 0) + 1);
    const updatedRun = {
      ...towerRun,
      currentFloorIndex: nextFloorIdx
    };
    saveActiveTowerRun(updatedRun);
    setTowerRun(updatedRun);
    setIsTowerCampfireModalOpen(false);
    playSfx('correct');
  }, [towerRun, playSfx]);

  // Fullscreen toggle support
  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  const handleClose = useCallback(() => {
    stopAudio();
    if (colosseumChannelRef.current) {
      colosseumChannelRef.current.disconnect();
      colosseumChannelRef.current = null;
    }
    setActiveColosseumMatch(null);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose?.();
  }, [onClose, stopAudio]);

  const handleReturnToLobby = useCallback(async () => {
    setIsExitConfirmOpen(false);
    stopAudio();
    if (activeGate) {
      setActiveGate(null);
      setGateSummaryResult(null);
      sprint.resetSprint();
      return;
    }
    if (activeTowerFloor) {
      if (towerRun) {
        const floorIdx = (activeTowerFloor.floorNumber || 1) - 1;
        const nextFloorIdx = Math.max(
          towerRun.currentFloorIndex || 0,
          Math.min((towerRun.floors?.length || 10) - 1, floorIdx + 1)
        );
        const rewardGold = activeTowerFloor.rewardGold || 50;
        const earnedGold = activeTowerFloor.isReplay ? Math.floor(rewardGold / 2) : rewardGold;
        const updated = {
          ...towerRun,
          gold: (towerRun.gold || 0) + earnedGold,
          currentFloorIndex: nextFloorIdx,
          isCompleted: activeTowerFloor.type === TOWER_NODE_TYPES.BOSS && (towerBossState?.currentHp || 0) <= 0
        };
        saveActiveTowerRun(updated);
        setTowerRun(updated);
        if (updated.isCompleted) {
          // Tower of Babel Conquered (Floor 10 Boss Defeated)!
          addDiamonds(10, 'Defeated Tower of Babel Grand Boss');
          const convertedExpeditionGold = Math.max(50, Math.floor((updated.gold || 0) * 0.5));
          addGold(convertedExpeditionGold, 'Tower of Babel Ascension Victory (50% Conversion)', false);
        }

        if (activeTowerFloor.dropsRelic && !activeTowerFloor.isReplay) {
          const owned = (updated.relics || []).map(r => r.id);
          const picks = generateThreeRandomRelics(owned);
          setTowerRewardRelics(picks);
          setIsTowerRelicModalOpen(true);
        }
      }
      setActiveTowerFloor(null);
      setTowerBossState(null);
      sprint.resetSprint();
      return;
    }
    if (sprint.phase === ARENA_SPRINT_PHASES.DEFEATED && sprint.score > 0) {
      const partialXp = calculateSprintXp({
        correctAnswers: sprint.score,
        streakCount: streak,
        totalSeconds: (sprint.duration || 180) - Math.max(0, sprint.timeRemaining),
        difficulty: selectedDifficulty,
        timeRemaining: 0,
        isBossCleared: false
      });
      if (partialXp.finalXp > 0) {
        await submitRealSprintScore({
          currentUser,
          deltaXp: partialXp.finalXp,
          streakCount: streak
        }).catch(() => {});
      }
    }
    sprint.resetSprint();
    setSurgeSeconds(getSurgeRemainingSeconds());
    setStreakShieldState(getStreakShieldData());
    const updated = await fetchRealLeaderboard(currentUser);
    if (updated) setLeaderboardData(updated);
  }, [sprint, currentUser, streak, selectedDifficulty, stopAudio, activeTowerFloor, towerRun, towerBossState]);

  const handleDefeatedRestart = useCallback(async () => {
    stopAudio();
    if (activeGate) {
      handleEnterGate(activeGate);
      return;
    }
    if (activeTowerFloor) {
      handleEnterTowerFloor(activeTowerFloor, true);
      return;
    }
    if (sprint.score > 0) {
      const partialXp = calculateSprintXp({
        correctAnswers: sprint.score,
        streakCount: streak,
        totalSeconds: (sprint.duration || 180) - Math.max(0, sprint.timeRemaining),
        difficulty: selectedDifficulty,
        timeRemaining: 0,
        isBossCleared: false
      });
      if (partialXp.finalXp > 0) {
        await submitRealSprintScore({
          currentUser,
          deltaXp: partialXp.finalXp,
          streakCount: streak
        }).catch(() => {});
      }
    }
    sprint.startSprint(null, selectedDifficulty);
  }, [sprint, currentUser, streak, selectedDifficulty, stopAudio, activeTowerFloor, handleEnterTowerFloor, activeGate, handleEnterGate]);

  // Automatic Gate Completion Evaluation
  useEffect(() => {
    if (sprint.phase === ARENA_SPRINT_PHASES.COMPLETED && activeGate && !gateSummaryResult) {
      const outcome = evaluateGateResult({
        realmId: activeGate.realmId,
        gateId: activeGate.id,
        score: sprint.score || 0,
        totalQuestions: activeGate.questionCount || 5,
        timeRemainingSeconds: Math.max(0, sprint.timeRemaining || 0),
        isSurgeActive: isSurgeActive()
      });
      setGateSummaryResult(outcome);
      setRealmsProgress(getSkillRealmsProgress());

      // Award Gate Completion Gold & Diamonds
      if (outcome.rewardGold > 0) {
        addGold(outcome.rewardGold, `Gate Passed: ${activeGate.titleEn || activeGate.id}`, false);
      }
      if (outcome.starsAwarded === 3 && outcome.isNewlyMastered) {
        addDiamonds(3, `3-Star Mastery: ${activeGate.titleEn || activeGate.id}`);
      }

      if (outcome.finalXp > 0) {
        submitRealSprintScore({
          currentUser,
          deltaXp: outcome.finalXp,
          streakCount: streak + 1
        }).catch(() => {});
      }
    }
  }, [sprint.phase, sprint.score, sprint.timeRemaining, activeGate, gateSummaryResult, currentUser, streak]);

  // Ensure all audio is immediately killed if modal is closed or unmounted
  useEffect(() => {
    if (!isOpen) {
      stopAudio();
    }
    return () => {
      stopAudio();
    };
  }, [isOpen, stopAudio]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Pre-fetch audio assets in active sprint to eliminate in-match latency
  useEffect(() => {
    if (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE && Array.isArray(sprint.questions)) {
      sprint.questions.forEach(q => {
        if (q.audioUrl) {
          try {
            const audio = new Audio();
            audio.preload = 'auto';
            audio.src = q.audioUrl;
          } catch (e) {
            // Silently ignore prefetch errors
          }
        }
      });
    }
  }, [sprint.phase, sprint.questions]);

  // Speedrun Mode state (Auto-advances immediately on correct answer)
  const [isSpeedrunMode, setIsSpeedrunMode] = useState(() => {
    try {
      return localStorage.getItem('ielts_arena_speedrun_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSpeedrun = useCallback(() => {
    setIsSpeedrunMode(prev => {
      const next = !prev;
      try {
        safeSetRaw('ielts_arena_speedrun_mode', String(next));
      } catch {}
      return next;
    });
  }, []);

  // Screen shake & damage juice effect state
  const [isScreenShaking, setIsScreenShaking] = useState(false);
  const triggerShake = useCallback(() => {
    setIsScreenShaking(true);
    setTimeout(() => setIsScreenShaking(false), 380);
  }, []);

  // Auto-advance timer ref for speedrun mode
  const autoAdvanceTimerRef = useRef(null);

  const triggerFloatingXp = useCallback((comboBefore = 0) => {
    const baseXp = ARENA_DIFFICULTY_CONFIG[selectedDifficulty]?.baseXpPerQuestion || 20;
    const nextCombo = (comboBefore || 0) + 1;
    if (xpPopTimerRef.current) clearTimeout(xpPopTimerRef.current);
    setFloatingXpPop({ id: Date.now(), xp: baseXp, combo: nextCombo });
    xpPopTimerRef.current = setTimeout(() => setFloatingXpPop(null), 950);
  }, [selectedDifficulty]);

  const hasUnclaimedDailyVault = useMemo(() => {
    try {
      const dailyData = getDailySprintsData();
      return isDailySprintsAllCompleted(dailyData) && !dailyData.isVaultClaimed;
    } catch {
      return false;
    }
  }, [isOpen, sprint.phase, leaderboardData, rightPanelTab]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      if (xpPopTimerRef.current) {
        clearTimeout(xpPopTimerRef.current);
      }
    };
  }, []);

  const handleOpenTheoryPrescription = useCallback((prescription) => {
    if (prescription) {
      openModal('theory', {
        skill: prescription.handbookSkill || 'grammar-vocab',
        searchQuery: prescription.searchQuery || ''
      });
      if (onOpenTheory) {
        onOpenTheory(prescription);
      }
    }
  }, [onOpenTheory]);

  const defeatedDiagnostics = useMemo(() => {
    if (sprint.phase !== ARENA_SPRINT_PHASES.DEFEATED) return null;
    return computeSprintDiagnostics(sprint.questionHistory, sprint.questions);
  }, [sprint.phase, sprint.questionHistory, sprint.questions]);

  const defeatedPrescription = useMemo(() => {
    if (!defeatedDiagnostics) return null;
    return getCambridgeTheoryPrescription(defeatedDiagnostics.weakestSkill);
  }, [defeatedDiagnostics]);

  const handleCheckAnswer = useCallback(() => {
    if (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE) {
      const curQ = sprint.questions[sprint.currentIndex];
      const isTextInput = curQ?.interactionType === 'text_input';

      if (isTextInput) {
        if (!sprint.userInputText || !sprint.userInputText.trim()) return;
        const acceptable = curQ.acceptableAnswers || [curQ.correctAnswer || (curQ.options && curQ.options[curQ.correctIndex])];
        const isCorrect = isAnswerAcceptable(sprint.userInputText, acceptable, {
          strictSpelling: curQ.strictSpelling ?? true,
          ignoreAccents: true
        });
        if (isCorrect) {
          playSfx('correct', sprint.combo || 0);
          triggerFloatingXp(sprint.combo || 0);
          sprint.checkAnswer();
          if (isSpeedrunMode) {
            if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
            autoAdvanceTimerRef.current = setTimeout(() => {
              sprint.nextQuestion();
            }, 550);
          }
        } else {
          const nearMissCheck = isNearMissAnswer(sprint.userInputText, acceptable);
          if (nearMissCheck.isNearMiss && !sprint.hasUsedNearMiss) {
            playSfx('click');
          } else {
            playSfx('wrong');
            triggerShake();
          }
          sprint.checkAnswer();
        }
      } else if (sprint.selectedOption !== null) {
        const isCorrect = curQ && sprint.selectedOption === curQ.correctIndex;
        if (isCorrect) {
          playSfx('correct');
          triggerFloatingXp(sprint.combo || 0);
          sprint.checkAnswer();
          if (isSpeedrunMode) {
            if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
            autoAdvanceTimerRef.current = setTimeout(() => {
              sprint.nextQuestion();
            }, 420);
          }
        } else {
          playSfx('wrong');
          triggerShake();
          sprint.checkAnswer();
        }
      }
    }
  }, [sprint, playSfx, isSpeedrunMode, triggerShake, triggerFloatingXp]);

  const handleSelectOption = useCallback((idx) => {
    if (sprint.phase !== ARENA_SPRINT_PHASES.ACTIVE || sprint.isAnswerChecked) return;
    sprint.selectOption(idx);

    if (isSpeedrunMode) {
      const curQ = sprint.questions[sprint.currentIndex];
      const isCorrect = curQ && idx === curQ.correctIndex;
      if (isCorrect) {
        playSfx('correct');
        sprint.checkAnswer();
        if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = setTimeout(() => {
          sprint.nextQuestion();
        }, 420);
      } else {
        playSfx('wrong');
        triggerShake();
        sprint.checkAnswer();
      }
    }
  }, [sprint, isSpeedrunMode, playSfx, triggerShake]);

  // Tower of Babel Boss Damage Trigger
  useEffect(() => {
    if (activeTowerFloor?.type === TOWER_NODE_TYPES.BOSS && towerBossState && sprint.score > 0) {
      const dmg = calculateBossDamage({
        isCorrect: true,
        secondsTaken: 4,
        relics: towerRun?.relics || []
      });
      setTowerLastDamage(dmg.damage);
      setTowerIsCrit(dmg.isCrit);
      setTowerBossState(prev => {
        if (!prev) return null;
        const nextHp = Math.max(0, prev.currentHp - dmg.damage);
        return { ...prev, currentHp: nextHp, isEnraged: nextHp <= prev.maxHp * 0.4 };
      });
    }
  }, [sprint.score]);

  const handleSkipQuestion = useCallback(() => {
    if (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE) {
      playSfx('wrong');
      triggerShake();
      sprint.skipQuestion();
    } else if (sprint.phase === ARENA_SPRINT_PHASES.REVIEWING_ANSWER) {
      sprint.nextQuestion();
    }
  }, [sprint, playSfx, triggerShake]);

  // Keyboard navigation wiring
  useEffect(() => {
    if (!isOpen) return;

    return setupKeyboardNavigation({
      isActive: isOpen,
      onSelectOption: (idx) => {
        if (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE) {
          handleSelectOption(idx);
        }
      },
      onSubmit: () => {
        if (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE) {
          const curQ = sprint.questions[sprint.currentIndex];
          const isTextInput = curQ?.interactionType === 'text_input';
          if (isTextInput) {
            if (sprint.userInputText && sprint.userInputText.trim()) {
              handleCheckAnswer();
            }
          } else if (sprint.selectedOption !== null) {
            handleCheckAnswer();
          }
        } else if (sprint.phase === ARENA_SPRINT_PHASES.REVIEWING_ANSWER) {
          sprint.nextQuestion();
        }
      },
      onSkip: () => {
        handleSkipQuestion();
      },
      onSpaceAudio: () => {
        const curQ = sprint.questions[sprint.currentIndex];
        if (curQ?.audioText || curQ?.audioUrl) {
          speak(curQ.audioText || 'audio', curQ);
        }
      }
    });
  }, [isOpen, sprint, speak, handleCheckAnswer, handleSelectOption, handleSkipQuestion]);

  // Auto-play audio when an active Listening question loads
  useEffect(() => {
    if (!isOpen || sprint.phase !== ARENA_SPRINT_PHASES.ACTIVE) {
      stopAudio();
      return;
    }
    const curQ = sprint.questions[sprint.currentIndex];
    if (curQ && (curQ.skillCategory === 'listening' || curQ.type === 'listening_trap' || curQ.type === 'listening_spelling' || curQ.isR2Audio)) {
      speak(curQ.audioText || 'audio', curQ);
    }
    return () => {
      stopAudio();
    };
  }, [isOpen, sprint.phase, sprint.currentIndex, sprint.questions, speak, stopAudio]);

  if (!isOpen) return null;

  const currentQ = sprint.questions[sprint.currentIndex];

  const battleAtmosphereClass =
    sprint.phase === ARENA_SPRINT_PHASES.ACTIVE || sprint.phase === ARENA_SPRINT_PHASES.REVIEWING_ANSWER
      ? sprint.timeRemaining <= 30
        ? 'arena-battle-bg-danger'
        : sprint.combo >= 3
          ? 'arena-battle-bg-combo'
          : 'arena-obsidian-bg'
      : 'arena-obsidian-bg';

  return (
    <div 
      className={`fixed inset-0 z-50 text-white flex flex-col w-full h-[100dvh] overflow-hidden select-none animate-fade-in transition-colors duration-500 ${battleAtmosphereClass}`}
      onClick={unlockAudio}
    >
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* State 0: Active Colosseum 1v1 Live PvP Duel */}
        {activeColosseumMatch ? (
          <ArenaColosseumBattleView
            matchConfig={activeColosseumMatch}
            currentPlayer={{
              id: currentUser?.id || 'local_player',
              displayName:
                currentUser?.user_metadata?.full_name ||
                currentUser?.user_metadata?.display_name ||
                (currentUser?.email ? currentUser.email.split('@')[0] : (isEn ? 'You' : 'Bạn')),
              avatarUrl:
                currentUser?.user_metadata?.avatar_url ||
                `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(currentUser?.email || 'AtlasPlayer')}`,
              elo: getColosseumProfile().elo
            }}
            onFinishMatch={handleFinishColosseumMatch}
            onExitMatch={handleExitColosseumMatch}
            playSfx={playSfx}
            speak={speak}
            stopAudio={stopAudio}
            isMuted={isMuted}
            onToggleMute={toggleMute}
          />
        ) : sprint.phase === ARENA_SPRINT_PHASES.IDLE && (
          <div className="flex flex-col flex-1 h-full min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
            {/* Unified Sticky Header (Obsidian Glass HUD) */}
            <div className="sticky top-0 z-30 w-full shrink-0 shadow-[0_6px_24px_rgba(2,6,23,0.65)]">
              <header className="w-full bg-[#0b101c]/90 backdrop-blur-xl border-b border-amber-500/15 px-3 sm:px-6 lg:px-8 xl:px-10 py-2 sm:py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-amber-400/80 shadow-md shadow-amber-500/20 shrink-0 ring-1 ring-amber-400/30">
                    <img 
                      src="/mascot/atli_hero.webp" 
                      alt="Atli" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-sm sm:text-base font-black tracking-tight bg-gradient-to-r from-amber-100 via-amber-200 to-amber-400 bg-clip-text text-transparent leading-snug truncate">
                      <span className="sm:hidden">Atlas Arena</span>
                      <span className="hidden sm:inline">{t('arena.title')}</span>
                    </h1>
                    <p className="text-[11px] text-slate-400 hidden sm:block leading-none">
                      {t('arena.subtitle')}
                    </p>
                  </div>
                </div>

                {/* Header Right Actions */}
                <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                  {/* Streak Badge with Atlas Streak Shield Indicator */}
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    {streak > 0 && (
                      <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2 py-1 rounded-xl text-amber-300 text-[11px] sm:text-xs font-bold font-tabular">
                        <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                        <span>{streak}{isEn ? 'd' : 'n'}</span>
                      </div>
                    )}
                    {streakShieldState?.shieldsRemaining > 0 && (
                      <div 
                        className="hidden sm:flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-xl text-emerald-300 text-[11px] sm:text-xs font-bold"
                        title={t('arena.streakShieldTooltip')}
                      >
                        <span className="text-xs">🛡️</span>
                        <span className="font-mono font-tabular">{streakShieldState.shieldsRemaining}/2</span>
                      </div>
                    )}
                    {surgeSeconds > 0 && (
                      <div 
                        className="flex items-center gap-1 bg-amber-500/20 border border-amber-400/60 px-2 py-1 rounded-xl text-amber-200 text-[11px] sm:text-xs font-black shadow-[0_0_12px_rgba(245,158,11,0.3)] animate-pulse"
                        title={t('arena.sprintSurgeTooltip')}
                      >
                        <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
                        <span className="font-mono font-tabular hidden sm:inline">{formatSurgeTimer(surgeSeconds)}</span>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-950 bg-amber-400 px-1 rounded">2x</span>
                      </div>
                    )}
                  </div>

                  {/* Interactive Treasury Currency Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      setWalletBalance(getWallet());
                      setIsTreasuryOpen(true);
                      triggerHaptic('chipTap');
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 min-h-[34px] bg-slate-900/90 hover:bg-slate-800/90 hover:border-amber-400/60 border border-amber-500/25 rounded-xl text-xs font-mono font-black font-tabular transition-all cursor-pointer shadow-inner active:scale-95"
                    title={isEn ? "Open Atlas Treasury & Store" : "Mở Kho Báu & Cửa Hàng Atlas"}
                  >
                    <span className="flex items-center gap-1 text-amber-300">
                      <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{walletBalance.gold || 0}</span>
                    </span>
                    <span className="text-slate-700 font-sans">|</span>
                    <span className="flex items-center gap-1 text-emerald-300">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{walletBalance.diamonds || 0}</span>
                    </span>
                  </button>

                  {/* 1-Click Share Direct /atlas-arena URL */}
                  <button
                    type="button"
                    onClick={handleShareArena}
                    className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/40 text-slate-300 hover:text-amber-200 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
                    title={isEn ? "Copy direct link to Atlas Arena (/atlas-arena)" : "Sao chép liên kết trực tiếp Đấu Trường (/atlas-arena)"}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-amber-400" />}
                    <span className="font-bold">
                      {copiedLink ? t('arena.linkCopied') : t('arena.shareArena')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="hidden sm:flex p-1.5 text-slate-400 hover:text-amber-200 hover:bg-slate-800/80 rounded-xl transition-colors cursor-pointer"
                    title={isFullscreen ? t('arena.minimizeWindow') : t('arena.fullscreenWindow')}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl transition-colors cursor-pointer"
                    title={t('arena.exitArena')}
                    aria-label={t('arena.exitArena')}
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </header>
            </div>

            {/* Main Fullscreen Lobby Body */}
            <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-2.5 sm:pt-3 pb-4 sm:pb-6 flex flex-col justify-start min-h-0">
              {/* Desktop Game Mode Switcher Tab Bar (Mobile uses Bottom Tab Bar) */}
              <div className="hidden lg:flex w-full items-center justify-center gap-2 mt-0.5 mb-3 shrink-0">
                <div className="flex items-center p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90 shadow-inner max-w-3xl w-full">
                  <button
                    type="button"
                    onClick={() => {
                      setGameMode('blitz');
                      safeSet('ielts_arena_game_mode', 'blitz');
                      triggerHaptic('chipTap');
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      gameMode === 'blitz'
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    <span>{t('arena.modeBlitz')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGameMode('realms');
                      safeSet('ielts_arena_game_mode', 'realms');
                      triggerHaptic('chipTap');
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      gameMode === 'realms'
                        ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    <span>{t('arena.modeRealms')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGameMode('tower');
                      safeSet('ielts_arena_game_mode', 'tower');
                      triggerHaptic('chipTap');
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      gameMode === 'tower'
                        ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md shadow-rose-500/25'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Castle className="w-4 h-4" />
                    <span>{t('arena.modeTower')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGameMode('colosseum');
                      safeSet('ielts_arena_game_mode', 'colosseum');
                      triggerHaptic('chipTap');
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      gameMode === 'colosseum'
                        ? 'bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 text-white shadow-md shadow-rose-600/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>{t('arena.modeColosseum')}</span>
                  </button>
                </div>
              </div>

              {gameMode === 'colosseum' ? (
                <ArenaColosseumHub
                  currentUser={currentUser}
                  walletBalance={walletBalance}
                  selectedDifficulty={selectedDifficulty}
                  onSelectDifficulty={handleDifficultyChange}
                  initialRoomCode={initialColosseumCode}
                  onStartMatch={handleStartColosseumMatch}
                />
              ) : gameMode === 'tower' ? (
                towerRun && !towerRun.isCompleted && !towerRun.isDefeated ? (
                  <ArenaTowerMapView
                    runState={towerRun}
                    onEnterFloor={handleEnterTowerFloor}
                    onAbandonRun={handleAbandonTowerRun}
                    onRestartRun={handleStartNewTowerExpedition}
                  />
                ) : (
                  <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center p-5 sm:p-8 lg:p-10 arena-surface-gold rounded-3xl gap-4 animate-fade-in my-auto">
                    <div className="p-3.5 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-400/40 text-3xl shadow-inner">
                      🏰
                    </div>
                    <div className="flex flex-col gap-1 max-w-lg">
                      <h2 className="text-lg sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-rose-300 flex items-center justify-center">
                        <span>{isEn ? 'Tower of Babel' : 'Tháp Babel'}</span>
                        <HeadingInfoTip
                          content={isEn
                            ? '10-floor roguelite ascension. Collect relics, survive chambers, and defeat Floor 10 Boss.'
                            : 'Chiến dịch leo 10 tầng tháp cổ: tích lũy cổ vật, sinh tồn và diệt Trùm Tầng 10.'}
                          title={isEn ? 'Tower of Babel' : 'Tháp Babel'}
                          dark={true}
                          isEn={isEn}
                        />
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-md my-1 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/90 flex flex-col items-center gap-1">
                        <span className="text-lg">⚔️</span>
                        <span className="font-bold text-slate-200">{isEn ? '10 Floors' : '10 Tầng'}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/90 flex flex-col items-center gap-1">
                        <span className="text-lg">💎</span>
                        <span className="font-bold text-slate-200">{isEn ? '16+ Relics' : '16 Cổ Vật'}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/90 flex flex-col items-center gap-1">
                        <span className="text-lg">🏪</span>
                        <span className="font-bold text-slate-200">{isEn ? 'Merchant' : 'Nhà Buôn'}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/90 flex flex-col items-center gap-1">
                        <span className="text-lg">👑</span>
                        <span className="font-bold text-slate-200">{isEn ? 'Boss Fight' : 'Trùm Tầng 10'}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartNewTowerExpedition}
                      className="arena-btn-gold w-full sm:w-auto px-8 py-3 rounded-2xl font-black text-sm cursor-pointer tracking-wide"
                    >
                      {isEn ? 'Begin Run →' : 'Bắt Đầu Leo Tháp →'}
                    </button>
                  </div>
                )
              ) : gameMode === 'realms' ? (
                <ArenaSkillRealmsHub
                  progress={realmsProgress}
                  activeRealmId={activeRealmId}
                  onSelectRealm={(realmId) => setActiveRealmId(realmId)}
                  onEnterGate={handleEnterGate}
                  onChallengeGuardian={handleChallengeGuardian}
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-6 xl:gap-8 items-start lg:items-stretch pb-1 sm:pb-2">
                {/* Left: Hero Banner, Difficulty & Action Controls */}
                <div className={`lg:col-span-6 xl:col-span-7 flex flex-col gap-2.5 sm:gap-3 arena-surface rounded-2xl p-3 sm:p-5 backdrop-blur-md ${
                  activeMobileTab === 'match' ? 'flex' : 'hidden lg:flex'
                }`}>
                  {/* Atli Mascot Companion Hero Stage (Obsidian & Burnished Gold) */}
                  <div className="flex items-center gap-3 p-2.5 sm:p-3 arena-surface-gold rounded-2xl relative overflow-hidden group">
                    <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shrink-0 border-2 border-amber-400/90 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/20 group-hover:scale-105 transition-transform duration-300">
                      <img 
                        src={streakShieldState?.shieldsRemaining === 0 ? "/mascot/atli_comfort.webp" : (streak >= 3 ? "/mascot/atli_victory.webp" : "/mascot/atli_hero.webp")} 
                        alt="Atli" 
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-950 shadow-xs" title="Atli Companion Online" />
                    </div>

                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-black tracking-tight text-amber-300 truncate">
                          Atli • {isEn ? 'Little Titan' : 'Tiểu Titan'}
                        </span>
                        <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-slate-300 shrink-0">
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-slate-700/70">180s</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-emerald-500/30 text-emerald-300">{t('arena.shieldsUnit')}🛡️</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300">~{ARENA_DIFFICULTY_CONFIG[selectedDifficulty]?.maxSprintXp || 200}</span>
                        </div>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5 line-clamp-2">
                        {streakShieldState?.shieldsRemaining === 0
                          ? (isEn ? "Shields depleted! Grab an Aegis Elixir in Treasury or clear Revenge to recover." : "Khiên đã cạn! Ghé Kho Báu lấy Bình Khiên Aegis hoặc phục thù lỗi cũ nhé.")
                          : streak >= 3
                          ? (isEn ? `${streak}-day streak! Keep up the momentum, Scholar.` : `Chuỗi ${streak} ngày rực lửa! Cùng Atli giữ vững phong độ nhé.`)
                          : (isEn ? "Ready for a 3-minute blitz? Every right answer sharpens your IELTS reflex." : "Sẵn sàng cho 3 phút tốc chiến chưa? Mỗi câu đúng sẽ tăng tốc phản xạ IELTS!")
                        }
                      </p>
                    </div>
                  </div>

                  {/* Section Title with Info Tip */}
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h2 className="text-sm sm:text-lg font-black text-slate-100 leading-tight tracking-tight flex items-center">
                      <span>{t('arena.heroTitle')}</span>
                      <HeadingInfoTip
                        title={t('arena.heroTitle')}
                        content={isEn 
                          ? '• Rules: 7 questions • 180s timer • 5 shields max\n• Scoring: Speed bonus + streak multiplier + difficulty scale\n• Cambridge Traps: Beware paraphrasing and auditory distractors!'
                          : '• Quy tắc: 7 câu hỏi • Giới hạn 180s • Tối đa 5 khiên\n• Điểm số: Thưởng tốc độ + hệ số chuỗi + cấp độ câu hỏi\n• Bẫy Cambridge: Cẩn thận các bẫy đảo ngữ, bẫy nghe và paraphrase!'}
                        dark={true}
                        isEn={isEn}
                      />
                    </h2>
                    <span className="text-[10px] font-mono font-bold text-amber-400/90 uppercase tracking-wider">
                      {isEn ? '7 Questions' : '7 Câu Hỏi'}
                    </span>
                  </div>

                  {/* 4-Tier Difficulty Selector & Topic Preview */}
                  <ArenaDifficultySelector
                    selectedDifficulty={selectedDifficulty}
                    onSelectDifficulty={handleDifficultyChange}
                    currentTopic={currentTopic}
                  />

                  {/* Compact Tactical Perk Selector (Select 1 of 4, or up to 2 if Dual-Perk Slot owned) */}
                  <div className="flex flex-col gap-1.5 pt-0.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span className="flex items-center gap-1 tracking-wide text-amber-300/90">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isEn ? 'Tactical Perks' : 'Kỹ Năng Bổ Trợ'}</span>
                        <HeadingInfoTip
                          title={isEn ? 'Tactical Perks' : 'Kỹ Năng Bổ Trợ Chiến Thuật'}
                          content={isEn
                            ? '• Pure Reflex: Raw skill mastery, zero assistance\n• Titan Armor: Start sprint with +1 Shield (6 total)\n• Chronos Freeze: Adds +15s emergency time freeze\n• Oracle Trap: Eliminates 1 deceptive distractor option\n*Equip 2 perks simultaneously by unlocking Dual-Slot in Treasury!'
                            : '• Phản xạ thuần: Thi đấu thuần kỹ năng, không trợ giúp\n• Giáp Titan: Khởi đầu trận đấu với +1 Khiên (tổng 6 khiên)\n• Đóng băng Chronos: Kích hoạt đóng băng thêm +15s thời gian\n• Triệt tiêu Oracle: Loại bỏ 1 phương án bẫy gây nhiễu\n*Trang bị cùng lúc 2 kỹ năng khi mở khóa Ô Kỹ Năng Đôi tại Kho Báu!'}
                          dark={true}
                          isEn={isEn}
                        />
                      </span>
                      {hasDualPerkSlot && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/35 text-[9px] font-black uppercase tracking-wider">
                          {isEn ? 'Dual-Slot Active' : '2 Ô Bổ Trợ'}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {ARENA_PERK_LIST.map((perk) => {
                        const perkIdx = selectedPerks.indexOf(perk.id);
                        const isSelected = perkIdx !== -1;
                        return (
                          <button
                            key={perk.id}
                            type="button"
                            onClick={() => handleTogglePerk(perk.id)}
                            className={`flex items-center justify-between py-2 px-2.5 min-h-[42px] rounded-xl border text-left transition-all cursor-pointer select-none text-[11px] font-bold active:scale-[0.98] ${
                              isSelected
                                ? 'bg-amber-500/15 border-amber-400/80 text-amber-100 ring-1 ring-amber-400/40 shadow-sm shadow-amber-500/10'
                                : 'bg-slate-900/70 border-slate-800/90 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }`}
                            title={isEn ? perk.descEn : perk.descVi}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-sm shrink-0">{perk.icon}</span>
                              <span className="truncate">{isEn ? perk.nameEn : perk.nameVi}</span>
                            </div>
                            {isSelected && hasDualPerkSlot && (
                              <span className="ml-1 text-[9px] px-1 py-0.2 rounded bg-amber-400 text-slate-950 font-mono font-black shrink-0">
                                #{perkIdx + 1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Primary 3D Tactile Play Dock */}
                  <div className="mt-1 sm:mt-2 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nextTopic = ARENA_IELTS_TOPICS[Math.floor(Math.random() * ARENA_IELTS_TOPICS.length)];
                        setCurrentTopic(nextTopic);
                        sprint.startSprint(null, selectedDifficulty);
                      }}
                      className="arena-btn-gold w-full flex items-center justify-center gap-2.5 font-black text-sm sm:text-base py-3 sm:py-3.5 px-6 rounded-2xl cursor-pointer tracking-wide"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 text-slate-950 shrink-0" />
                      <span>{t('arena.startSprint')}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => {
                          const r2SprintQuestions = generateR2ListeningSprintQuestions({
                            count: 7,
                            difficulty: selectedDifficulty
                          });
                          if (r2SprintQuestions.length > 0) {
                            sprint.startSprint(r2SprintQuestions, selectedDifficulty, { isAudioSprint: true });
                          } else {
                            sprint.startSprint(null, selectedDifficulty, { isAudioSprint: true });
                          }
                        }}
                        className="arena-btn-emerald flex items-center justify-center gap-1.5 sm:gap-2 font-black text-xs sm:text-sm py-2.5 px-2.5 sm:px-3 rounded-xl cursor-pointer min-w-0 min-h-[44px]"
                        title={t('arena.audioBlitzDesc')}
                      >
                        <Headphones className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isEn ? 'Audio Blitz' : 'Luyện Nghe'}</span>
                        <span className="hidden sm:inline text-[10px] font-mono bg-slate-950/20 px-1.5 py-0.5 rounded-md">+25%</span>
                      </button>

                      {getUnresolvedMistakeCount() > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            const revengeQuestions = generateRevengeSprintQuestions({ count: 10 });
                            if (revengeQuestions.length > 0) {
                              sprint.startSprint(revengeQuestions, selectedDifficulty);
                            }
                          }}
                          className="arena-btn-crimson flex items-center justify-center gap-1.5 sm:gap-2 font-black text-xs sm:text-sm py-2.5 px-2.5 sm:px-3 rounded-xl cursor-pointer min-w-0 min-h-[44px]"
                          title={t('arena.revengeSprintTitle')}
                        >
                          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {isEn ? `Revenge (${getUnresolvedMistakeCount()})` : `Phục Thù (${getUnresolvedMistakeCount()})`}
                          </span>
                          {streakShieldState?.shieldsRemaining < 2 && (
                            <span 
                              className="hidden sm:inline px-1.5 py-0.2 rounded-md bg-white/20 text-white text-[9px] font-black shrink-0"
                              title={t('arena.recoverShieldHint')}
                            >
                              🛡️+1
                            </span>
                          )}
                        </button>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] rounded-xl bg-slate-900/60 border border-slate-800/80 text-emerald-400/80 text-xs font-bold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{isEn ? 'No Mistakes' : 'Sạch Lỗi'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Real Learner Leaderboard, Atlas Daily Sprints & Daily World Boss Raid */}
                <div className={`lg:col-span-6 xl:col-span-5 w-full flex flex-col gap-2.5 min-w-0 ${
                  activeMobileTab === 'leaderboard' ? 'flex' : 'hidden lg:flex'
                }`}>
                  {/* Right Pane Segmented Tabs */}
                  <div className="flex items-center p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90 shadow-inner w-full shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRightPanelTab('leaderboard');
                        triggerHaptic('chipTap');
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        rightPanelTab === 'leaderboard'
                          ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Trophy className={`w-3.5 h-3.5 shrink-0 ${rightPanelTab === 'leaderboard' ? 'text-slate-950' : 'text-amber-400'}`} />
                      <span className="truncate">{isEn ? 'League' : 'Bảng Đấu'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRightPanelTab('sprints');
                        triggerHaptic('chipTap');
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        rightPanelTab === 'sprints'
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Target className={`w-3.5 h-3.5 shrink-0 ${rightPanelTab === 'sprints' ? 'text-slate-950' : 'text-emerald-400'}`} />
                      <span className="truncate">{isEn ? 'Daily Sprints' : 'Mục Tiêu'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRightPanelTab('boss');
                        triggerHaptic('chipTap');
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        rightPanelTab === 'boss'
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-md shadow-rose-500/25'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Flame className={`w-3.5 h-3.5 shrink-0 ${rightPanelTab === 'boss' ? 'text-white' : 'text-rose-400'}`} />
                      <span className="truncate">{isEn ? 'World Boss' : 'Săn Boss'}</span>
                    </button>
                  </div>

                  {/* Tab 1: 30-Learner Leaderboard */}
                  <div className={rightPanelTab === 'leaderboard' ? 'block' : 'hidden'}>
                    <ArenaRelativeLeaderboard
                      rivals={leaderboardData.leaderboard}
                      currentUserId={currentUser?.id}
                      currentUserEmail={currentUser?.email}
                      userWeeklyXp={leaderboardData.userWeeklyXp}
                      leagueTier={leaderboardData.leagueTier}
                      onSelectLearner={setSelectedLearner}
                    />
                  </div>

                  {/* Tab 2: Atlas Daily Sprints & Knowledge Vault Card */}
                  <div className={rightPanelTab === 'sprints' ? 'block' : 'hidden'}>
                    <AtlasDailySprintCard 
                      onClaimVault={(reward) => {
                        if (reward?.bonusXp) {
                          playChime();
                          submitRealSprintScore({
                            currentUser,
                            deltaXp: reward.bonusXp,
                            streakCount: streak
                          }).catch(() => {});
                          fetchRealLeaderboard(currentUser).then(updated => {
                            if (updated) setLeaderboardData(updated);
                          });
                          if (reward?.hasSurge) {
                            setSurgeSeconds(getSurgeRemainingSeconds());
                          }
                          setStreakShieldState(getStreakShieldData());
                        }
                      }}
                      onStartSprint={() => sprint.startSprint(null, selectedDifficulty)}
                    />
                  </div>

                  {/* Tab 3: Daily World Boss Raid */}
                  <div className={rightPanelTab === 'boss' ? 'block' : 'hidden'}>
                    <ArenaWorldBossCard 
                      isEn={isEn} 
                      onStartSprint={() => sprint.startSprint(null, selectedDifficulty)}
                    />
                  </div>

                </div>
              </div>
            )}
          </main>
            </div>

            {/* Mobile Bottom Navigation Bar (Obsidian Glassmorphic 4-Tab Bar with Vector Icons) */}
            <nav
              className="lg:hidden shrink-0 w-full bg-[#0b101c]/95 backdrop-blur-xl border-t border-amber-500/15 px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] z-30 shadow-[0_-8px_28px_rgba(2,6,23,0.75)]"
              aria-label={isEn ? 'Arena Navigation' : 'Điều hướng Đấu Trường'}
            >
              <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setGameMode('blitz');
                    safeSet('ielts_arena_game_mode', 'blitz');
                    setActiveMobileTab('match');
                    triggerHaptic('chipTap');
                  }}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                    gameMode === 'blitz' && activeMobileTab === 'match'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-400/40 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {gameMode === 'blitz' && activeMobileTab === 'match' && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                  )}
                  <Zap className={`w-4 h-4 mb-0.5 ${gameMode === 'blitz' && activeMobileTab === 'match' ? 'text-amber-400 fill-amber-400/30' : ''}`} />
                  <span className="truncate w-full text-center">{isEn ? 'Blitz' : 'Tốc Chiến'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGameMode('realms');
                    safeSet('ielts_arena_game_mode', 'realms');
                    triggerHaptic('chipTap');
                  }}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                    gameMode === 'realms'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/40 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {gameMode === 'realms' && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                  )}
                  <Compass className={`w-4 h-4 mb-0.5 ${gameMode === 'realms' ? 'text-emerald-400' : ''}`} />
                  <span className="truncate w-full text-center">{isEn ? 'Realms' : '4 Kỹ Năng'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGameMode('tower');
                    safeSet('ielts_arena_game_mode', 'tower');
                    triggerHaptic('chipTap');
                  }}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                    gameMode === 'tower'
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-400/40 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {gameMode === 'tower' && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]" />
                  )}
                  <Castle className={`w-4 h-4 mb-0.5 ${gameMode === 'tower' ? 'text-rose-400' : ''}`} />
                  {towerRun && !towerRun.isCompleted && !towerRun.isDefeated && (
                    <span className="absolute top-0.5 right-1 px-1 py-px rounded bg-amber-400 text-slate-950 text-[8px] font-mono font-black leading-none shadow-sm">
                      {isEn ? `F${(towerRun.currentFloorIndex || 0) + 1}` : `T${(towerRun.currentFloorIndex || 0) + 1}`}
                    </span>
                  )}
                  <span className="truncate w-full text-center">{isEn ? 'Babel' : 'Tháp Babel'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGameMode('colosseum');
                    safeSet('ielts_arena_game_mode', 'colosseum');
                    triggerHaptic('chipTap');
                  }}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                    gameMode === 'colosseum'
                      ? 'bg-rose-600/20 text-rose-200 border border-rose-400/50 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {gameMode === 'colosseum' && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]" />
                  )}
                  <Swords className={`w-4 h-4 mb-0.5 ${gameMode === 'colosseum' ? 'text-rose-400' : ''}`} />
                  <span className="truncate w-full text-center">{isEn ? '1v1' : '1v1 PvP'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGameMode('blitz');
                    safeSet('ielts_arena_game_mode', 'blitz');
                    setActiveMobileTab('leaderboard');
                    triggerHaptic('chipTap');
                  }}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                    gameMode === 'blitz' && activeMobileTab === 'leaderboard'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-400/40 shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {gameMode === 'blitz' && activeMobileTab === 'leaderboard' && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                  )}
                  <Trophy className={`w-4 h-4 mb-0.5 ${gameMode === 'blitz' && activeMobileTab === 'leaderboard' ? 'text-amber-400' : ''}`} />
                  {hasUnclaimedDailyVault && (
                    <span
                      className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#0b101c] animate-pulse"
                      title={isEn ? 'Daily Vault ready to claim' : 'Rương Mục Tiêu Ngày sẵn sàng nhận'}
                    />
                  )}
                  <span className="truncate w-full text-center">{isEn ? 'Ranks' : 'Xếp Hạng'}</span>
                </button>
              </div>
            </nav>
          </div>
        )}

        {/* State 2 & 3: ACTIVE & REVIEWING_ANSWER Screens */}
        {!activeColosseumMatch && (sprint.phase === ARENA_SPRINT_PHASES.ACTIVE || sprint.phase === ARENA_SPRINT_PHASES.REVIEWING_ANSWER) && (
          <div className="flex flex-col flex-1 h-full min-h-0 overflow-hidden">
            <ArenaHeaderBar
              timeRemaining={sprint.timeRemaining}
              remainingShields={sprint.shieldState.remainingShields}
              combo={sprint.combo}
              currentIndex={sprint.currentIndex}
              totalQuestions={sprint.questions.length}
              isMuted={isMuted}
              isFullscreen={isFullscreen}
              isSpeedrunMode={isSpeedrunMode}
              isSurgeActive={surgeSeconds > 0}
              onToggleSpeedrun={toggleSpeedrun}
              onToggleMute={toggleMute}
              onToggleFullscreen={toggleFullscreen}
              questionHistory={sprint.questionHistory}
              questions={sprint.questions}
              onClose={() => {
                stopAudio();
                setIsExitConfirmOpen(true);
              }}
            />
            <div className="relative px-3 sm:px-6 lg:px-10 xl:px-14 py-1.5 sm:py-2.5 flex-1 min-h-0 flex flex-col items-center justify-start overflow-y-auto">
              {/* Floating +XP / Combo Popup */}
              {floatingXpPop && (
                <div
                  key={floatingXpPop.id}
                  className="pointer-events-none fixed top-20 left-1/2 z-40 animate-arena-xp-float flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/70 backdrop-blur-md shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                >
                  <span className="font-mono font-black text-sm sm:text-base text-emerald-300">
                    +{floatingXpPop.xp} XP
                  </span>
                  {floatingXpPop.combo >= 2 && (
                    <span className="text-xs font-black text-amber-300">
                      🔥 {floatingXpPop.combo}x
                    </span>
                  )}
                </div>
              )}
              <div className={`w-full max-w-none pb-2 sm:pb-3 transition-all duration-300 ${
                isScreenShaking ? 'animate-arena-shake ring-2 ring-rose-500/50 rounded-2xl' : ''
              }`}>
                {sprint.activeGhostDuel && (
                  <ArenaGhostDuelBar
                    duel={sprint.activeGhostDuel}
                    elapsedSeconds={(sprint.duration || 180) - Math.max(0, sprint.timeRemaining)}
                    userScore={sprint.score}
                    userQuestionIndex={sprint.currentIndex}
                    totalQuestions={sprint.questions.length}
                    isEn={isEn}
                  />
                )}
                {activeTowerFloor?.type === TOWER_NODE_TYPES.BOSS && towerBossState && (
                  <ArenaTowerBossFightCard
                    boss={towerBossState}
                    lastDamageDealt={towerLastDamage}
                    isCriticalHit={towerIsCrit}
                  />
                )}
                {currentQ && (
                  <ArenaQuestionCard
                    key={currentQ.id}
                    question={currentQ}
                    isAudioPlaying={isSpeaking}
                    selectedOption={sprint.selectedOption}
                    userInputText={sprint.userInputText}
                    onUserInputChange={sprint.setUserInputText}
                    validationResult={sprint.validationResult}
                    isAnswerChecked={sprint.isAnswerChecked}
                    isCorrect={sprint.isCorrect}
                    isSkipped={sprint.isSkipped}
                    nearMissState={sprint.nearMissState}
                    equippedPerk={sprint.equippedPerk}
                    equippedPerks={sprint.equippedPerks || selectedPerks}
                    usedPerks={sprint.usedPerks || []}
                    shieldState={sprint.shieldState}
                    isPerkUsed={sprint.isPerkUsed}
                    eliminatedOptions={sprint.eliminatedOptions}
                    onActivatePerk={sprint.activatePerk}
                    onConsumeAegisElixir={handleConsumeAegisElixir}
                    onSelectOption={handleSelectOption}
                    onCheckAnswer={handleCheckAnswer}
                    onSubmitAnswer={handleCheckAnswer}
                    onSkipQuestion={handleSkipQuestion}
                    onSkip={handleSkipQuestion}
                    onNextQuestion={sprint.nextQuestion}
                    onPlayAudio={(text, qObj) => speak(text, qObj || currentQ)}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* State 4: DEFEATED Screen */}
        {sprint.phase === ARENA_SPRINT_PHASES.DEFEATED && (
          <div className="flex flex-col flex-1 h-full overflow-y-auto">
            <header className="w-full bg-slate-900/90 border-b border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span>{t('arena.shieldsExhausted')}</span>
              </div>
              <button
                type="button"
                onClick={handleReturnToLobby}
                className="p-2 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
                title={t('arena.backToLeaderboard')}
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center max-w-lg mx-auto">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 mb-4">
                <div className="absolute inset-0 rounded-2xl blur-lg bg-rose-500/40 animate-pulse" />
                <div className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-rose-400/80 shadow-xl ring-2 ring-amber-400/40">
                  <img 
                    src="/mascot/atli_comfort.webp" 
                    alt="Atli Comfort" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">{t('arena.arenaPaused')}</h2>
              <p className="text-sm text-slate-400 mb-5 leading-relaxed">
                {t('arena.defeatedDescription')}
              </p>

              {/* 1-Click Cambridge Theory Prescription for Defeated State */}
              {defeatedPrescription && (
                <div className="w-full bg-slate-900/90 border border-amber-500/40 rounded-2xl p-3.5 mb-5 text-left flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span className="text-2xl shrink-0">🩺</span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                        {t('arena.prescriptionTitle')}
                      </span>
                      <span className="text-xs font-bold text-white truncate mt-0.5">
                        {isEn ? defeatedPrescription.titleEn : defeatedPrescription.titleVi}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenTheoryPrescription(defeatedPrescription)}
                    className="w-full sm:w-auto px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer shrink-0 shadow-sm"
                  >
                    {t('arena.reviewInHandbook')}
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  type="button"
                  onClick={sprint.retrySprint}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 px-6 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-600/30"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('arena.reviveShields')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDefeatedRestart}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3.5 px-6 rounded-xl transition-colors cursor-pointer border border-slate-700"
                >
                  {t('arena.restartFromBeginning')}
                </button>
              </div>
            </main>
          </div>
        )}

        {/* State 5: COMPLETED Screen / Summary Modal */}
        {sprint.phase === ARENA_SPRINT_PHASES.COMPLETED && (
          activeGate && gateSummaryResult ? (
            <div className="flex flex-col flex-1 min-h-full items-center justify-center p-4">
              <ArenaGateSummaryModal
                result={gateSummaryResult}
                gate={activeGate}
                realm={SKILL_REALMS.find(r => r.id === activeGate.realmId)}
                nextGate={(() => {
                  const realm = SKILL_REALMS.find(r => r.id === activeGate.realmId);
                  const curIdx = realm?.gates?.findIndex(g => g.id === activeGate.id);
                  return (curIdx !== -1 && curIdx < (realm?.gates?.length - 1)) ? realm.gates[curIdx + 1] : null;
                })()}
                onReplay={handleReplayActiveGate}
                onNextGate={handleEnterNextGate}
                onClose={handleReturnToLobby}
              />
            </div>
          ) : sprint.summary ? (
            <div className="flex flex-col flex-1 min-h-full items-center justify-center p-4">
              <ArenaSprintSummaryModal
                summary={sprint.summary}
                onPlayAgain={() => {
                  if (activeTowerFloor) {
                    handleEnterTowerFloor(activeTowerFloor, true);
                  } else {
                    sprint.startSprint(null, selectedDifficulty);
                  }
                }}
                onClose={handleReturnToLobby}
                onOpenTheory={handleOpenTheoryPrescription}
              />
            </div>
          ) : null
        )}

        {/* Accidental Exit Guard Confirmation Sheet (Pauses Timer) */}
        {isExitConfirmOpen && (
          <div
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-3 pb-[max(1rem,env(safe-area-inset-bottom))] bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setIsExitConfirmOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm arena-surface-gold rounded-3xl p-5 text-white shadow-2xl flex flex-col items-center text-center gap-3.5 animate-arena-dock-pop"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-lg ring-2 ring-amber-400/20">
                <img
                  src="/mascot/atli_thinking.webp"
                  alt="Atli"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-base sm:text-lg font-black text-amber-200">
                  {isEn ? 'Leave Current Match?' : 'Thoát Trận Đang Đấu?'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {isEn
                    ? `Timer paused. Progress (Q${sprint.currentIndex + 1}/${sprint.questions.length}) won't be saved if you exit now.`
                    : `Đồng hồ đã tạm dừng. Tiến trình (Câu ${sprint.currentIndex + 1}/${sprint.questions.length}) sẽ không được lưu nếu bạn thoát ngay.`}
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full pt-1">
                <button
                  type="button"
                  onClick={() => setIsExitConfirmOpen(false)}
                  className="arena-btn-gold w-full py-3 rounded-xl font-black text-sm cursor-pointer"
                >
                  {isEn ? 'Resume Match' : 'Tiếp Tục Thi Đấu'}
                </button>
                <button
                  type="button"
                  onClick={handleReturnToLobby}
                  className="arena-btn-obsidian w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm text-slate-300 cursor-pointer"
                >
                  {isEn ? 'Exit to Lobby' : 'Thoát Ra Sảnh'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Public Learner Profile Modal (Peer Profile Viewer) */}
        {selectedLearner && (
          <PublicLearnerProfileModal
            isOpen={Boolean(selectedLearner)}
            learner={selectedLearner}
            onClose={() => setSelectedLearner(null)}
            onChallengeSprint={() => {
              createGhostDuel(selectedLearner);
              setSelectedLearner(null);
              sprint.startSprint();
            }}
          />
        )}

        {/* Level-Up Celebration Modal (High-Octane Fanfare) */}
        {levelUpData && (
          <LevelUpCelebrationModal
            isOpen={Boolean(levelUpData)}
            oldLevel={levelUpData.oldLevel}
            newLevel={levelUpData.newLevel}
            tier={levelUpData.tier}
            onClose={() => setLevelUpData(null)}
            onContinue={() => {
              setLevelUpData(null);
              sprint.startSprint();
            }}
          />
        )}

        {/* Weekly League Promotion Celebration Modal */}
        {weeklyTransition && (
          <ArenaLeaguePromotionModal
            isOpen={Boolean(weeklyTransition)}
            transition={weeklyTransition}
            onClose={() => setWeeklyTransition(null)}
          />
        )}

        {/* Atlas Treasury Modal (Gold & Diamonds Store) */}
        {isTreasuryOpen && (
          <AtlasTreasuryModal
            isOpen={isTreasuryOpen}
            onClose={() => {
              setIsTreasuryOpen(false);
              setWalletBalance(getWallet());
            }}
          />
        )}

        {/* Tower of Babel Modals: Relic Picker, Merchant Shop, Campfire Sanctuary */}
        <ArenaTowerRelicPickerModal
          isOpen={isTowerRelicModalOpen}
          relics={towerRewardRelics}
          onSelectRelic={handleSelectTowerRelic}
        />

        <ArenaTowerShopModal
          isOpen={isTowerShopModalOpen}
          gold={towerRun?.gold || 0}
          currentRelics={towerRun?.relics || []}
          onBuyItem={handleTowerBuyItem}
          onLeaveShop={() => {
            setIsTowerShopModalOpen(false);
            if (towerRun) {
              const nextFloorIdx = Math.min((towerRun.floors?.length || 10) - 1, (towerRun.currentFloorIndex || 0) + 1);
              const updated = { ...towerRun, currentFloorIndex: nextFloorIdx };
              saveActiveTowerRun(updated);
              setTowerRun(updated);
            }
          }}
        />

        <ArenaTowerCampfireModal
          isOpen={isTowerCampfireModalOpen}
          currentShields={towerRun?.shields || 5}
          maxShields={towerRun?.maxShields || 5}
          unresolvedMistakeCount={getUnresolvedMistakeCount()}
          onChooseRest={handleTowerChooseRest}
          onChoosePurge={handleTowerChoosePurge}
        />

        {/* Colosseum 1v1 PvP Summary Modal */}
        <ArenaColosseumSummaryModal
          summary={colosseumSummary}
          onPlayAgain={() => {
            setColosseumSummary(null);
            setGameMode('colosseum');
            safeSet('ielts_arena_game_mode', 'colosseum');
          }}
          onBackToHub={() => {
            setColosseumSummary(null);
          }}
        />
      </div>
    </div>
  );
}
