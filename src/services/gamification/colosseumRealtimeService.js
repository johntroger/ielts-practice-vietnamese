/**
 * src/services/gamification/colosseumRealtimeService.js
 *
 * Live 1v1 PvP Networking Layer for Atlas Colosseum using Supabase Realtime
 * (Presence for Live Lobby & Disconnect Detection, Broadcast for ultra-low-latency round sync)
 * plus Phase 2 Supabase Postgres sync with graceful Circuit Breaker fallback.
 */

import { supabase } from '../supabaseClient.js';
import { generateRoomCode } from './colosseumEngine.js';

let isColosseumDbAvailable = true;

export function resetColosseumDbCircuitBreaker() {
  isColosseumDbAvailable = true;
}

/**
 * Joins a live Colosseum Match Room (`colosseum:room:<roomCode>`).
 * Supports both Private Friend Duels and Quick Match rooms.
 */
export function createColosseumRoomChannel({
  roomCode,
  player,
  mode = '1v1',
  difficulty = 'medium',
  wagerId = 'friendly',
  isHost = false,
  autoStartOnJoin = true,
  onOpponentJoined,
  onParticipantsChange,
  onOpponentLeft,
  onMatchStart,
  onOpponentLocked,
  onOpponentReveal,
  onEmote,
  onStatusChange
}) {
  const normalizedCode = String(roomCode || '').trim().toUpperCase();
  const channelName = `colosseum:room:${normalizedCode}`;
  let isClosed = false;
  let hasStarted = false;
  let opponentRef = null;
  let latestParticipants = [];
  let dynamicHandlers = {};

  const channel = supabase.channel(channelName, {
    config: {
      broadcast: { self: false },
      presence: { key: player.id }
    }
  });

  channel
    .on('presence', { event: 'sync' }, () => {
      if (isClosed) return;
      const state = channel.presenceState();
      const allUsers = Object.values(state)
        .flat()
        .filter(Boolean)
        .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));

      // Deduplicate by id
      const uniqueMap = new Map();
      for (const u of allUsers) {
        if (u?.id && !uniqueMap.has(u.id)) uniqueMap.set(u.id, u);
      }
      latestParticipants = Array.from(uniqueMap.values());
      onParticipantsChange?.(latestParticipants);
      dynamicHandlers.onParticipantsChange?.(latestParticipants);

      const other = latestParticipants.find(u => u && u.id !== player.id);

      if (other && !opponentRef) {
        opponentRef = other;
        onOpponentJoined?.(other);

        // In 1v1 mode with autoStartOnJoin, Host starts automatically when Guest joins
        if (isHost && autoStartOnJoin && mode === '1v1' && !hasStarted) {
          hasStarted = true;
          const seed = `${normalizedCode}_${Date.now()}`;
          const payload = {
            seed,
            mode: '1v1',
            difficulty,
            wagerId,
            hostPlayer: player,
            guestPlayer: other,
            participants: latestParticipants,
            startedAt: Date.now()
          };
          channel.send({
            type: 'broadcast',
            event: 'match_start',
            payload
          });
          onMatchStart?.(payload);
        }
      } else if (!other && opponentRef && hasStarted && mode === '1v1') {
        onOpponentLeft?.(opponentRef);
        dynamicHandlers.onOpponentLeft?.(opponentRef);
      }
    })
    .on('presence', { event: 'leave' }, ({ leftPresences }) => {
      if (isClosed) return;
      const leftOther = (leftPresences || []).find(u => u && u.id !== player.id);
      if (leftOther && hasStarted) {
        onOpponentLeft?.(leftOther);
        dynamicHandlers.onOpponentLeft?.(leftOther);
      }
    })
    .on('broadcast', { event: 'match_start' }, ({ payload }) => {
      if (isClosed || hasStarted) return;
      hasStarted = true;
      if (payload?.hostPlayer && payload.hostPlayer.id !== player.id) {
        opponentRef = payload.hostPlayer;
      }
      onMatchStart?.(payload);
    })
    .on('broadcast', { event: 'answer_locked' }, ({ payload }) => {
      if (isClosed || !payload || payload.playerId === player.id) return;
      onOpponentLocked?.(payload);
      dynamicHandlers.onOpponentLocked?.(payload);
    })
    .on('broadcast', { event: 'answer_reveal' }, ({ payload }) => {
      if (isClosed || !payload || payload.playerId === player.id) return;
      onOpponentReveal?.(payload);
      dynamicHandlers.onOpponentReveal?.(payload);
    })
    .on('broadcast', { event: 'emote_ping' }, ({ payload }) => {
      if (isClosed || !payload || payload.playerId === player.id) return;
      onEmote?.(payload);
      dynamicHandlers.onEmote?.(payload);
    })
    .subscribe(async (status) => {
      if (isClosed) return;
      onStatusChange?.(status);
      if (status === 'SUBSCRIBED') {
        await channel.track({
          id: player.id,
          displayName: player.displayName,
          avatarUrl: player.avatarUrl,
          elo: player.elo,
          isHost,
          joinedAt: Date.now()
        });
      }
    });

  return {
    roomCode: normalizedCode,
    setLiveHandlers(handlers = {}) {
      dynamicHandlers = handlers || {};
    },
    startMultiPlayerMatch({ mode: overrideMode, difficulty: overrideDiff, wagerId: overrideWager, shadowSquad = [] } = {}) {
      if (isClosed || hasStarted) return null;
      hasStarted = true;
      const seed = `${normalizedCode}_${Date.now()}`;
      const participants = latestParticipants.length > 0 ? latestParticipants : [player];
      const payload = {
        seed,
        mode: overrideMode || mode,
        difficulty: overrideDiff || difficulty,
        wagerId: overrideWager || wagerId,
        hostPlayer: player,
        titanId: player.id,
        participants,
        shadowSquad,
        startedAt: Date.now()
      };
      channel.send({
        type: 'broadcast',
        event: 'match_start',
        payload
      });
      onMatchStart?.(payload);
      return payload;
    },
    sendAnswerLocked(roundIndex, timeTakenMs) {
      if (isClosed) return;
      channel.send({
        type: 'broadcast',
        event: 'answer_locked',
        payload: {
          playerId: player.id,
          roundIndex,
          timeTakenMs,
          lockedAt: Date.now()
        }
      });
    },
    sendAnswerReveal({ roundIndex, isCorrect, points, totalScore, combo, timeTakenMs }) {
      if (isClosed) return;
      channel.send({
        type: 'broadcast',
        event: 'answer_reveal',
        payload: {
          playerId: player.id,
          roundIndex,
          isCorrect,
          points,
          totalScore,
          combo,
          timeTakenMs
        }
      });
    },
    sendEmote(emoteId) {
      if (isClosed) return;
      channel.send({
        type: 'broadcast',
        event: 'emote_ping',
        payload: {
          playerId: player.id,
          emoteId,
          sentAt: Date.now()
        }
      });
    },
    disconnect() {
      if (isClosed) return;
      isClosed = true;
      try {
        supabase.removeChannel(channel);
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}

/**
 * Joins the Quick Match Presence Queue (`colosseum:queue:<difficulty>:<wagerId>`).
 * Pairs two real online users deterministically into a live Broadcast room.
 */
export function joinColosseumQuickQueue({
  player,
  difficulty = 'medium',
  wagerId = 'friendly',
  onMatched,
  onOnlineCountChange
}) {
  const channelName = `colosseum:queue:${difficulty}:${wagerId}`;
  let isClosed = false;
  let isPaired = false;
  const joinedAt = Date.now();

  const channel = supabase.channel(channelName, {
    config: {
      broadcast: { self: false },
      presence: { key: player.id }
    }
  });

  channel
    .on('presence', { event: 'sync' }, () => {
      if (isClosed || isPaired) return;
      const state = channel.presenceState();
      const fighters = Object.values(state)
        .flat()
        .filter(Boolean)
        .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0) || String(a.id).localeCompare(String(b.id)));

      onOnlineCountChange?.(fighters.length);

      const others = fighters.filter(f => f.id !== player.id);
      if (others.length === 0) return;

      // Deterministic host election: lexicographically smaller ID initiates the pair offer
      const target = others[0];
      if (String(player.id) < String(target.id)) {
        isPaired = true;
        const roomCode = generateRoomCode();
        channel.send({
          type: 'broadcast',
          event: 'pair_offer',
          payload: {
            roomCode,
            hostId: player.id,
            guestId: target.id,
            difficulty,
            wagerId,
            hostPlayer: player,
            guestPlayer: target
          }
        });
        onMatched?.({
          roomCode,
          isHost: true,
          opponent: target,
          difficulty,
          wagerId
        });
      }
    })
    .on('broadcast', { event: 'pair_offer' }, ({ payload }) => {
      if (isClosed || isPaired || !payload) return;
      if (payload.guestId === player.id) {
        isPaired = true;
        onMatched?.({
          roomCode: payload.roomCode,
          isHost: false,
          opponent: payload.hostPlayer,
          difficulty: payload.difficulty || difficulty,
          wagerId: payload.wagerId || wagerId
        });
      }
    })
    .subscribe(async (status) => {
      if (isClosed) return;
      if (status === 'SUBSCRIBED') {
        await channel.track({
          id: player.id,
          displayName: player.displayName,
          avatarUrl: player.avatarUrl,
          elo: player.elo,
          joinedAt
        });
      }
    });

  return {
    leave() {
      if (isClosed) return;
      isClosed = true;
      try {
        supabase.removeChannel(channel);
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}

/**
 * Phase 2: Syncs match result & updated ELO to Supabase Postgres (`rpc_record_colosseum_match`).
 * Silently trips Circuit Breaker if migration SQL has not yet been applied.
 */
export async function syncColosseumMatchToSupabase({
  userId,
  displayName,
  avatarUrl,
  opponentName,
  opponentElo,
  myScore,
  opponentScore,
  outcome,
  eloAfter,
  eloDelta,
  difficulty,
  wagerId,
  roomCode,
  isShadow = false
}) {
  if (!userId || !isColosseumDbAvailable) {
    return { synced: false, fallback: true };
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('COLOSSEUM_DB_TIMEOUT')), 3500)
    );

    const rpcPromise = supabase.rpc('rpc_record_colosseum_match', {
      p_user_id: userId,
      p_display_name: displayName || 'Gladiator',
      p_avatar_url: avatarUrl || null,
      p_opponent_name: opponentName || 'Gladiator',
      p_opponent_elo: Number(opponentElo) || 1200,
      p_my_score: Number(myScore) || 0,
      p_opponent_score: Number(opponentScore) || 0,
      p_outcome: outcome || 'draw',
      p_elo_after: Number(eloAfter) || 1200,
      p_elo_delta: Number(eloDelta) || 0,
      p_difficulty: difficulty || 'medium',
      p_wager_id: wagerId || 'friendly',
      p_room_code: roomCode || null,
      p_is_shadow: Boolean(isShadow)
    });

    const { error } = await Promise.race([rpcPromise, timeoutPromise]);
    if (error) {
      if (error.code === '42883' || error.code === 'PGRST202' || error.status === 404) {
        isColosseumDbAvailable = false;
      }
      return { synced: false, fallback: true };
    }
    return { synced: true, fallback: false };
  } catch {
    return { synced: false, fallback: true };
  }
}

/**
 * Phase 2: Fetches top Gladiators from Supabase `colosseum_ratings` with graceful fallback.
 */
export async function fetchColosseumLeaderboard(currentPlayer = null, limit = 12) {
  const fallbackGladiators = [
    { user_id: 'npc_1', display_name: 'Elena Rostova', elo: 1580, wins: 24, losses: 6, win_streak: 5, avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=ElenaRostova80' },
    { user_id: 'npc_2', display_name: 'Liam Chen (Band 8.0)', elo: 1465, wins: 19, losses: 7, win_streak: 3, avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=LiamChen80' },
    { user_id: 'npc_3', display_name: 'Sophia Patel', elo: 1380, wins: 15, losses: 8, win_streak: 2, avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=SophiaPatel85' },
    { user_id: 'npc_4', display_name: 'Minh Anh IELTS', elo: 1295, wins: 11, losses: 7, win_streak: 1, avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=MinhAnh75' },
    { user_id: 'npc_5', display_name: 'Khoa Nguyen 7.5', elo: 1220, wins: 8, losses: 6, win_streak: 0, avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=KhoaNguyen75' }
  ];

  const mergeCurrentPlayer = (rows) => {
    const list = [...rows];
    if (currentPlayer && !list.some(r => r.user_id === currentPlayer.id)) {
      list.push({
        user_id: currentPlayer.id,
        display_name: currentPlayer.displayName,
        elo: currentPlayer.elo || 1200,
        wins: currentPlayer.wins || 0,
        losses: currentPlayer.losses || 0,
        win_streak: currentPlayer.winStreak || 0,
        avatar_url: currentPlayer.avatarUrl,
        isCurrentUser: true
      });
    }
    return list
      .map(r => ({
        ...r,
        isCurrentUser: r.isCurrentUser || (currentPlayer && r.user_id === currentPlayer.id)
      }))
      .sort((a, b) => (b.elo || 0) - (a.elo || 0))
      .slice(0, limit);
  };

  if (!isColosseumDbAvailable) {
    return { rows: mergeCurrentPlayer(fallbackGladiators), isLiveDb: false };
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('COLOSSEUM_LB_TIMEOUT')), 3000)
    );
    const queryPromise = supabase
      .from('colosseum_ratings')
      .select('user_id, display_name, avatar_url, elo, wins, losses, draws, win_streak, best_streak')
      .order('elo', { ascending: false })
      .limit(limit);

    const { data, error } = await Promise.race([queryPromise, timeoutPromise]);
    if (error || !Array.isArray(data) || data.length === 0) {
      if (error && (error.code === '42P01' || error.status === 404)) {
        isColosseumDbAvailable = false;
      }
      return { rows: mergeCurrentPlayer(fallbackGladiators), isLiveDb: false };
    }

    return { rows: mergeCurrentPlayer(data), isLiveDb: true };
  } catch {
    return { rows: mergeCurrentPlayer(fallbackGladiators), isLiveDb: false };
  }
}
