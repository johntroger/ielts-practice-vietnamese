/**
 * src/services/gamification/colosseumEngine.js
 *
 * Core deterministic game logic, ELO rating system, wager tiers,
 * seeded question generation, and Smart Shadow Challenger fallback
 * for the Atlas Colosseum 1v1 PvP Arena.
 */

import { safeGet, safeSet } from '../../utils/storageService.js';
import { hashString, createMulberry32, seededInt } from '../../utils/seededRandom.js';
import { ARENA_QUESTION_BANK } from '../../data/arenaQuestionBank.js';

export const COLOSSEUM_ROUNDS = 7;
export const COLOSSEUM_ROUND_SECONDS = 15;
export const COLOSSEUM_QUEUE_FALLBACK_SECONDS = 9;
export const COLOSSEUM_PROFILE_STORAGE_KEY = 'ielts_arena_colosseum_profile_v1';

export const COLOSSEUM_MODES = {
  DUEL_1V1: '1v1',
  TITAN_1VN: '1vN',
  ROYALE_FFA: 'royale'
};

export const COLOSSEUM_WAGER_TIERS = {
  friendly: {
    id: 'friendly',
    stake: 0,
    winGold: 25,
    drawGold: 10,
    labelEn: 'Friendly',
    labelVi: 'Giao Hữu',
    descEn: 'Free entry • +25 Gold on win',
    descVi: 'Miễn phí • Thắng nhận +25 Vàng'
  },
  arena: {
    id: 'arena',
    stake: 50,
    winGold: 100,
    drawGold: 50,
    labelEn: 'Arena Stake',
    labelVi: 'Đấu Cược',
    descEn: '50 Gold stake • Win 100 Gold',
    descVi: 'Cược 50 Vàng • Thắng ăn 100 Vàng'
  },
  high_stakes: {
    id: 'high_stakes',
    stake: 150,
    winGold: 300,
    drawGold: 150,
    labelEn: 'High-Stakes',
    labelVi: 'Đỉnh Cao',
    descEn: '150 Gold stake • Win 300 Gold',
    descVi: 'Cược 150 Vàng • Thắng ăn 300 Vàng'
  }
};

export const COLOSSEUM_EMOTES = [
  { id: 'fire', icon: '🔥', labelEn: 'On Fire!', labelVi: 'Cháy quá!' },
  { id: 'bolt', icon: '⚡', labelEn: 'Lightning Fast!', labelVi: 'Siêu tốc!' },
  { id: 'clap', icon: '👏', labelEn: 'Well Played!', labelVi: 'Hay lắm!' },
  { id: 'sweat', icon: '😅', labelEn: 'Close Call!', labelVi: 'Hú vía!' }
];

const SHADOW_NAMES = [
  { name: 'Liam Chen (Band 8.0)', avatarSeed: 'LiamChen80' },
  { name: 'Minh Anh IELTS', avatarSeed: 'MinhAnh75' },
  { name: 'Sophia Patel', avatarSeed: 'SophiaPatel85' },
  { name: 'Khoa Nguyen 7.5', avatarSeed: 'KhoaNguyen75' },
  { name: 'Elena Rostova', avatarSeed: 'ElenaRostova80' },
  { name: 'Duc Anh Scholar', avatarSeed: 'DucAnh70' },
  { name: 'Haruki Sato', avatarSeed: 'HarukiSato80' },
  { name: 'Chloe Tran', avatarSeed: 'ChloeTran85' }
];

/**
 * Generates an unambiguous 6-character uppercase room code.
 */
export function generateRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

/**
 * Returns Gladiator rank metadata for a given ELO score.
 */
export function getColosseumTier(elo = 1200) {
  if (elo >= 1700) {
    return {
      id: 'titan',
      titleEn: 'Titan Emperor',
      titleVi: 'Hoàng Đế Titan',
      icon: '👑',
      badgeClass: 'bg-gradient-to-r from-amber-500/25 to-rose-500/25 text-amber-200 border-amber-400/60'
    };
  }
  if (elo >= 1500) {
    return {
      id: 'platinum',
      titleEn: 'Platinum Tribune',
      titleVi: 'Thống Soái Bạch Kim',
      icon: '💎',
      badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
    };
  }
  if (elo >= 1300) {
    return {
      id: 'gold',
      titleEn: 'Gold Praetorian',
      titleVi: 'Cận Vệ Vàng',
      icon: '🥇',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/50'
    };
  }
  if (elo >= 1150) {
    return {
      id: 'silver',
      titleEn: 'Silver Centurion',
      titleVi: 'Bách Phu Trưởng Bạc',
      icon: '🥈',
      badgeClass: 'bg-slate-400/20 text-slate-200 border-slate-400/50'
    };
  }
  return {
    id: 'bronze',
    titleEn: 'Bronze Gladiator',
    titleVi: 'Đấu Sĩ Đồng',
    icon: '🛡️',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/45'
  };
}

/**
 * Standard Chess.com-style Elo delta calculation (K = 32).
 * @param {number} myElo
 * @param {number} opponentElo
 * @param {number} outcome - 1 (win), 0.5 (draw), 0 (loss)
 * @returns {number}
 */
export function calculateEloDelta(myElo = 1200, opponentElo = 1200, outcome = 1) {
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - myElo) / 400));
  const rawDelta = Math.round(K * (outcome - expected));
  if (outcome === 1) return Math.max(8, rawDelta);
  if (outcome === 0) return Math.min(-6, rawDelta);
  return rawDelta;
}

/**
 * Calculates points earned in a single Colosseum round.
 * Base: 100, Speed Bonus: up to +50, Combo Bonus: up to +40, Final Round 7: x2!
 */
export function calculateRoundPoints({
  isCorrect = false,
  timeTakenMs = 15000,
  roundTimeMs = COLOSSEUM_ROUND_SECONDS * 1000,
  combo = 0,
  isFinalDouble = false
}) {
  if (!isCorrect) return 0;
  const parsedTime = timeTakenMs === null || timeTakenMs === undefined ? roundTimeMs : Number(timeTakenMs);
  const safeTime = Number.isFinite(parsedTime) ? parsedTime : roundTimeMs;
  const clampedTime = Math.max(0, Math.min(roundTimeMs, safeTime));
  const speedRatio = Math.max(0, (roundTimeMs - clampedTime) / roundTimeMs);
  const speedBonus = Math.round(speedRatio * 50);
  const comboBonus = Math.min(40, Math.max(0, combo - 1) * 10);
  const subtotal = 100 + speedBonus + comboBonus;
  return isFinalDouble ? subtotal * 2 : subtotal;
}

/**
 * Deterministically picks `count` MCQ questions from ARENA_QUESTION_BANK
 * using a shared match seed so both players receive the exact same 7 rounds.
 */
export function generateColosseumQuestions(seed, difficulty = 'medium', count = COLOSSEUM_ROUNDS) {
  const rng = createMulberry32(hashString(`colosseum_${seed}_${difficulty}`));

  // Only pick fast-paced MCQ questions with valid options array (fair for 15s live PvP)
  const mcqBank = ARENA_QUESTION_BANK.filter(
    q => q && q.interactionType !== 'text_input' && Array.isArray(q.options) && q.options.length >= 2 && typeof q.correctIndex === 'number'
  );

  let tierPool = mcqBank.filter(q => q.difficulty === difficulty);
  if (tierPool.length < count) {
    tierPool = mcqBank;
  }

  // Fisher-Yates deterministic shuffle on copy
  const shuffled = [...tierPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  return shuffled.slice(0, count).map((q, idx) => ({
    ...q,
    colosseumRound: idx + 1,
    isFinalDouble: idx === count - 1
  }));
}

/**
 * Creates a realistic Smart Shadow Challenger when no live opponent joins in time.
 * Generates deterministic per-round response timing (ms) and accuracy scaled to difficulty/ELO.
 */
export function createShadowOpponent(myElo = 1200, difficulty = 'medium', seed = Date.now()) {
  const rng = createMulberry32(hashString(`shadow_${seed}_${difficulty}`));
  const pick = SHADOW_NAMES[seededInt(rng, 0, SHADOW_NAMES.length - 1)];
  const eloOffset = seededInt(rng, -65, 75);
  const shadowElo = Math.max(950, myElo + eloOffset);

  const accuracyThreshold = {
    easy: 0.68,
    medium: 0.72,
    hard: 0.76,
    nightmare: 0.80
  }[difficulty] || 0.72;

  const roundPlan = [];
  let shadowCombo = 0;
  for (let i = 0; i < COLOSSEUM_ROUNDS; i++) {
    const isCorrect = rng() < accuracyThreshold;
    const timeTakenMs = seededInt(rng, 2800, 11200);
    shadowCombo = isCorrect ? shadowCombo + 1 : 0;
    const points = calculateRoundPoints({
      isCorrect,
      timeTakenMs,
      roundTimeMs: COLOSSEUM_ROUND_SECONDS * 1000,
      combo: shadowCombo,
      isFinalDouble: i === COLOSSEUM_ROUNDS - 1
    });
    roundPlan.push({
      roundIndex: i,
      isCorrect,
      timeTakenMs,
      points,
      combo: shadowCombo
    });
  }

  return {
    id: `shadow_${hashString(pick.name + seed)}`,
    displayName: pick.name,
    avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${pick.avatarSeed}`,
    elo: shadowElo,
    isShadow: true,
    roundPlan
  };
}

/**
 * Generates a squad of `count` distinct Smart Shadow Challengers for 1vMany or Battle Royale.
 */
export function createShadowSquad(myElo = 1200, difficulty = 'medium', count = 3, seed = Date.now()) {
  const safeCount = Math.max(1, Math.min(7, Number(count) || 3));
  const rng = createMulberry32(hashString(`squad_${seed}_${difficulty}`));
  const pool = [...SHADOW_NAMES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  const accuracyBase = {
    easy: 0.64,
    medium: 0.70,
    hard: 0.75,
    nightmare: 0.80
  }[difficulty] || 0.70;

  return pool.slice(0, safeCount).map((pick, idx) => {
    const memberRng = createMulberry32(hashString(`member_${seed}_${idx}_${pick.name}`));
    const eloOffset = seededInt(memberRng, -90, 90);
    const memberAcc = Math.max(0.45, Math.min(0.90, accuracyBase + (seededInt(memberRng, -8, 8) / 100)));
    const roundPlan = [];
    let combo = 0;

    for (let r = 0; r < COLOSSEUM_ROUNDS; r++) {
      const isCorrect = memberRng() < memberAcc;
      const timeTakenMs = seededInt(memberRng, 2600, 12200);
      combo = isCorrect ? combo + 1 : 0;
      const points = calculateRoundPoints({
        isCorrect,
        timeTakenMs,
        roundTimeMs: COLOSSEUM_ROUND_SECONDS * 1000,
        combo,
        isFinalDouble: r === COLOSSEUM_ROUNDS - 1
      });
      roundPlan.push({
        roundIndex: r,
        isCorrect,
        timeTakenMs,
        points,
        combo
      });
    }

    return {
      id: `shadow_${idx}_${hashString(pick.name + seed)}`,
      displayName: pick.name,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${pick.avatarSeed}`,
      elo: Math.max(900, myElo + eloOffset),
      isShadow: true,
      roundPlan
    };
  });
}

/**
 * Calculates Titan starting HP for 1 vs Many (Titan Stand).
 * Scales cleanly with challenger count so 1v3 and 1v5 feel tense and fair.
 */
export function calculateTitanMaxHp(challengerCount = 3) {
  const count = Math.max(2, Math.min(7, Number(challengerCount) || 3));
  return count * 320;
}

/**
 * Computes round damage dealt to the Titan by the Challenger Squad.
 * - If Titan answers correctly: Titan's Aegis blocks 65% of incoming squad damage.
 * - If Titan misses: Challengers deal 100% full burst damage to Titan HP!
 */
export function evaluateTitanRoundDamage({
  titanCorrect = false,
  challengerRoundPoints = []
}) {
  const rawSquadDamage = (challengerRoundPoints || []).reduce((sum, pts) => sum + Math.max(0, Number(pts) || 0), 0);
  const mitigationFactor = titanCorrect ? 0.35 : 1.0;
  const damageToTitan = Math.round(rawSquadDamage * mitigationFactor);
  return {
    rawSquadDamage,
    mitigated: Boolean(titanCorrect),
    damageToTitan
  };
}

/**
 * Evaluates final outcome & reward multiplier for 1vMany (Titan Stand) and Battle Royale (FFA).
 */
export function evaluateMultiPlayerOutcome({
  mode = COLOSSEUM_MODES.ROYALE_FFA,
  myId,
  standings = [],
  titanHpRemaining = 0,
  isUserTitan = true,
  challengerCount = 3
}) {
  const sorted = [...standings].sort((a, b) => (b.score || 0) - (a.score || 0));
  const myIndex = sorted.findIndex(p => p.id === myId);
  const myRank = myIndex >= 0 ? myIndex + 1 : sorted.length;

  if (mode === COLOSSEUM_MODES.TITAN_1VN) {
    const titanSurvived = titanHpRemaining > 0;
    const isWin = isUserTitan ? titanSurvived : !titanSurvived;
    const rewardMultiplier = isWin
      ? (isUserTitan ? (challengerCount >= 5 ? 2.0 : 1.5) : 1.4)
      : 0;
    return {
      outcome: isWin ? 'win' : 'loss',
      myRank,
      totalPlayers: sorted.length,
      rewardMultiplier,
      titanSurvived
    };
  }

  // Battle Royale (FFA): Rank #1 = Win (1.5x), Rank #2-3 (if >= 4 players) = Draw/Podium (0.8x), else Loss
  const outcome = myRank === 1 ? 'win' : (myRank <= 3 && sorted.length >= 4 ? 'draw' : 'loss');
  const rewardMultiplier = myRank === 1 ? 1.6 : myRank === 2 ? 0.9 : myRank === 3 ? 0.6 : 0;
  return {
    outcome,
    myRank,
    totalPlayers: sorted.length,
    rewardMultiplier,
    titanSurvived: null
  };
}

/**
 * Loads or initializes the local Colosseum Gladiator profile.
 */
export function getColosseumProfile() {
  const stored = safeGet(COLOSSEUM_PROFILE_STORAGE_KEY, null);
  if (stored && typeof stored.elo === 'number') {
    return {
      elo: Math.max(800, stored.elo),
      wins: stored.wins || 0,
      losses: stored.losses || 0,
      draws: stored.draws || 0,
      winStreak: stored.winStreak || 0,
      bestStreak: stored.bestStreak || 0,
      recentMatches: Array.isArray(stored.recentMatches) ? stored.recentMatches : []
    };
  }
  const initial = {
    elo: 1200,
    wins: 0,
    losses: 0,
    draws: 0,
    winStreak: 0,
    bestStreak: 0,
    recentMatches: []
  };
  safeSet(COLOSSEUM_PROFILE_STORAGE_KEY, initial);
  return initial;
}

/**
 * Updates local Colosseum profile after a completed match and returns the new profile + summary delta.
 */
export function recordColosseumMatchResult({
  opponentName,
  opponentElo = 1200,
  myScore = 0,
  opponentScore = 0,
  difficulty = 'medium',
  wagerId = 'friendly',
  isShadow = false,
  forfeitWin = false
}) {
  const profile = getColosseumProfile();
  const outcome = forfeitWin
    ? 1
    : myScore > opponentScore
      ? 1
      : myScore === opponentScore
        ? 0.5
        : 0;

  const eloDelta = calculateEloDelta(profile.elo, opponentElo, outcome);
  const nextElo = Math.max(800, profile.elo + eloDelta);
  const nextWinStreak = outcome === 1 ? profile.winStreak + 1 : 0;

  const matchRecord = {
    id: `cm_${Date.now()}`,
    opponentName: opponentName || 'Gladiator',
    opponentElo,
    myScore,
    opponentScore,
    outcome: outcome === 1 ? 'win' : outcome === 0.5 ? 'draw' : 'loss',
    eloDelta,
    eloAfter: nextElo,
    difficulty,
    wagerId,
    isShadow,
    playedAt: new Date().toISOString()
  };

  const updated = {
    elo: nextElo,
    wins: profile.wins + (outcome === 1 ? 1 : 0),
    losses: profile.losses + (outcome === 0 ? 1 : 0),
    draws: profile.draws + (outcome === 0.5 ? 1 : 0),
    winStreak: nextWinStreak,
    bestStreak: Math.max(profile.bestStreak || 0, nextWinStreak),
    recentMatches: [matchRecord, ...(profile.recentMatches || [])].slice(0, 10)
  };

  safeSet(COLOSSEUM_PROFILE_STORAGE_KEY, updated);

  return {
    profile: updated,
    eloBefore: profile.elo,
    eloAfter: nextElo,
    eloDelta,
    outcome: matchRecord.outcome,
    matchRecord
  };
}
