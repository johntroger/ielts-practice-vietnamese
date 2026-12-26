-- =============================================================================
-- Atlas Colosseum 1v1 PvP Arena - Phase 2 Supabase Migration
-- Tables: colosseum_ratings, colosseum_matches
-- RPC:    rpc_record_colosseum_match (atomic match history + ELO upsert)
-- =============================================================================

-- 1. Global ELO Ratings Table
CREATE TABLE IF NOT EXISTS public.colosseum_ratings (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Gladiator',
  avatar_url TEXT,
  elo INTEGER NOT NULL DEFAULT 1200 CHECK (elo >= 800 AND elo <= 4000),
  wins INTEGER NOT NULL DEFAULT 0 CHECK (wins >= 0),
  losses INTEGER NOT NULL DEFAULT 0 CHECK (losses >= 0),
  draws INTEGER NOT NULL DEFAULT 0 CHECK (draws >= 0),
  win_streak INTEGER NOT NULL DEFAULT 0 CHECK (win_streak >= 0),
  best_streak INTEGER NOT NULL DEFAULT 0 CHECK (best_streak >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_colosseum_ratings_elo_desc
  ON public.colosseum_ratings (elo DESC);

-- 2. Match History Table
CREATE TABLE IF NOT EXISTS public.colosseum_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT,
  user_id TEXT NOT NULL,
  opponent_name TEXT NOT NULL DEFAULT 'Gladiator',
  opponent_elo INTEGER NOT NULL DEFAULT 1200,
  my_score INTEGER NOT NULL DEFAULT 0,
  opponent_score INTEGER NOT NULL DEFAULT 0,
  outcome TEXT NOT NULL CHECK (outcome IN ('win', 'loss', 'draw')),
  elo_after INTEGER NOT NULL DEFAULT 1200,
  elo_delta INTEGER NOT NULL DEFAULT 0,
  difficulty TEXT NOT NULL DEFAULT 'medium',
  wager_id TEXT NOT NULL DEFAULT 'friendly',
  is_shadow BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_colosseum_matches_user_created
  ON public.colosseum_matches (user_id, created_at DESC);

-- 3. Row Level Security (RLS)
ALTER TABLE public.colosseum_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colosseum_matches ENABLE ROW LEVEL SECURITY;

-- Public read access on global ELO leaderboard
DROP POLICY IF EXISTS "Public read colosseum ratings" ON public.colosseum_ratings;
CREATE POLICY "Public read colosseum ratings"
  ON public.colosseum_ratings
  FOR SELECT
  USING (true);

-- Authenticated users can insert/update their own rating row directly
DROP POLICY IF EXISTS "Users manage own colosseum rating" ON public.colosseum_ratings;
CREATE POLICY "Users manage own colosseum rating"
  ON public.colosseum_ratings
  FOR ALL
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- Authenticated users can read/insert their own match history
DROP POLICY IF EXISTS "Users read own colosseum matches" ON public.colosseum_matches;
CREATE POLICY "Users read own colosseum matches"
  ON public.colosseum_matches
  FOR SELECT
  USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users insert own colosseum matches" ON public.colosseum_matches;
CREATE POLICY "Users insert own colosseum matches"
  ON public.colosseum_matches
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- 4. Atomic RPC: Record Colosseum Match & Upsert ELO Rating
CREATE OR REPLACE FUNCTION public.rpc_record_colosseum_match(
  p_user_id TEXT,
  p_display_name TEXT DEFAULT 'Gladiator',
  p_avatar_url TEXT DEFAULT NULL,
  p_opponent_name TEXT DEFAULT 'Gladiator',
  p_opponent_elo INTEGER DEFAULT 1200,
  p_my_score INTEGER DEFAULT 0,
  p_opponent_score INTEGER DEFAULT 0,
  p_outcome TEXT DEFAULT 'draw',
  p_elo_after INTEGER DEFAULT 1200,
  p_elo_delta INTEGER DEFAULT 0,
  p_difficulty TEXT DEFAULT 'medium',
  p_wager_id TEXT DEFAULT 'friendly',
  p_room_code TEXT DEFAULT NULL,
  p_is_shadow BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_safe_outcome TEXT;
  v_safe_elo INTEGER;
  v_next_streak INTEGER;
  v_existing public.colosseum_ratings%ROWTYPE;
BEGIN
  IF p_user_id IS NULL OR length(trim(p_user_id)) = 0 THEN
    RAISE EXCEPTION 'Missing p_user_id';
  END IF;

  v_safe_outcome := CASE
    WHEN p_outcome IN ('win', 'loss', 'draw') THEN p_outcome
    ELSE 'draw'
  END;

  v_safe_elo := GREATEST(800, LEAST(4000, COALESCE(p_elo_after, 1200)));

  -- Insert match record
  INSERT INTO public.colosseum_matches (
    room_code,
    user_id,
    opponent_name,
    opponent_elo,
    my_score,
    opponent_score,
    outcome,
    elo_after,
    elo_delta,
    difficulty,
    wager_id,
    is_shadow
  ) VALUES (
    p_room_code,
    p_user_id,
    COALESCE(NULLIF(trim(p_opponent_name), ''), 'Gladiator'),
    COALESCE(p_opponent_elo, 1200),
    GREATEST(0, COALESCE(p_my_score, 0)),
    GREATEST(0, COALESCE(p_opponent_score, 0)),
    v_safe_outcome,
    v_safe_elo,
    GREATEST(-80, LEAST(80, COALESCE(p_elo_delta, 0))),
    COALESCE(p_difficulty, 'medium'),
    COALESCE(p_wager_id, 'friendly'),
    COALESCE(p_is_shadow, FALSE)
  );

  -- Read current rating row
  SELECT * INTO v_existing
  FROM public.colosseum_ratings
  WHERE user_id = p_user_id;

  v_next_streak := CASE
    WHEN v_safe_outcome = 'win' THEN COALESCE(v_existing.win_streak, 0) + 1
    ELSE 0
  END;

  INSERT INTO public.colosseum_ratings (
    user_id,
    display_name,
    avatar_url,
    elo,
    wins,
    losses,
    draws,
    win_streak,
    best_streak,
    updated_at
  ) VALUES (
    p_user_id,
    COALESCE(NULLIF(trim(p_display_name), ''), 'Gladiator'),
    p_avatar_url,
    v_safe_elo,
    CASE WHEN v_safe_outcome = 'win' THEN 1 ELSE 0 END,
    CASE WHEN v_safe_outcome = 'loss' THEN 1 ELSE 0 END,
    CASE WHEN v_safe_outcome = 'draw' THEN 1 ELSE 0 END,
    v_next_streak,
    v_next_streak,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    display_name = COALESCE(NULLIF(trim(EXCLUDED.display_name), ''), public.colosseum_ratings.display_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.colosseum_ratings.avatar_url),
    elo = v_safe_elo,
    wins = public.colosseum_ratings.wins + CASE WHEN v_safe_outcome = 'win' THEN 1 ELSE 0 END,
    losses = public.colosseum_ratings.losses + CASE WHEN v_safe_outcome = 'loss' THEN 1 ELSE 0 END,
    draws = public.colosseum_ratings.draws + CASE WHEN v_safe_outcome = 'draw' THEN 1 ELSE 0 END,
    win_streak = v_next_streak,
    best_streak = GREATEST(public.colosseum_ratings.best_streak, v_next_streak),
    updated_at = NOW();

  RETURN jsonb_build_object(
    'ok', TRUE,
    'user_id', p_user_id,
    'elo', v_safe_elo,
    'outcome', v_safe_outcome,
    'win_streak', v_next_streak
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.rpc_record_colosseum_match(
  TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, TEXT, TEXT, BOOLEAN
) TO anon, authenticated;
