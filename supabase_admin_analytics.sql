-- ==============================================================================
-- IELTS STUDIO — ADMIN ANALYTICS & TELEMETRY SCHEMA (SUPABASE + GA4 DUAL-TRACK)
-- Phiên bản: 1.0
-- Hướng dẫn: Copy toàn bộ nội dung file này và dán vào Supabase -> SQL Editor -> Run.
-- ==============================================================================

-- 1. BẢNG DANH SÁCH EMAIL ADMIN ĐƯỢC PHÉP TRUY CẬP DASHBOARD
CREATE TABLE IF NOT EXISTS public.admin_users (
    email TEXT PRIMARY KEY,
    role TEXT NOT NULL DEFAULT 'admin',
    note TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Nạp sẵn email Founder / Super Admin mặc định (có thể thêm email khác bất cứ lúc nào)
INSERT INTO public.admin_users (email, role, note)
VALUES
  ('tranthanhtung37@gmail.com', 'super_admin', 'Primary Super Admin'),
  ('tran.tung@ntt.edu.vn', 'admin', 'Founder Academic Email')
ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, note = EXCLUDED.note;

-- Hàm kiểm tra quyền Admin dựa trên JWT email của Supabase Auth
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );
$$;

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (public.is_admin_user());

-- 2. BẢNG SỰ KIỆN TƯƠNG TÁC NGƯỜI DÙNG (LIGHTWEIGHT TELEMETRY)
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id BIGSERIAL PRIMARY KEY,
    event_name TEXT NOT NULL,
    feature_key TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'interaction',
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id TEXT NOT NULL,
    page_path TEXT DEFAULT '/',
    language TEXT DEFAULT 'vi',
    device_type TEXT DEFAULT 'desktop',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bảo vệ hạn mức Supabase Free Tier: giới hạn kích thước từng bản ghi telemetry
ALTER TABLE public.analytics_events
    DROP CONSTRAINT IF EXISTS chk_analytics_events_size;

ALTER TABLE public.analytics_events
    ADD CONSTRAINT chk_analytics_events_size
    CHECK (
        char_length(event_name) <= 64
        AND char_length(feature_key) <= 64
        AND char_length(category) <= 32
        AND char_length(session_id) <= 80
        AND char_length(COALESCE(page_path, '')) <= 200
        AND octet_length(COALESCE(metadata, '{}'::jsonb)::text) <= 2048
    );

-- Indexes tối ưu tốc độ tổng hợp cho Dashboard
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at
    ON public.analytics_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_feature_created
    ON public.analytics_events (feature_key, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_session_created
    ON public.analytics_events (session_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_category_created
    ON public.analytics_events (category, created_at DESC);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Ai cũng có thể ghi nhận sự kiện tương tác ẩn danh / đã đăng nhập (INSERT-only)
DROP POLICY IF EXISTS "Anyone can insert analytics events" ON public.analytics_events;
CREATE POLICY "Anyone can insert analytics events"
    ON public.analytics_events FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        (user_id IS NULL OR auth.uid() = user_id)
        AND char_length(event_name) > 0
        AND char_length(feature_key) > 0
        AND char_length(session_id) > 0
    );

-- Chỉ Admin mới có quyền đọc dữ liệu sự kiện thô
DROP POLICY IF EXISTS "Only admins can read analytics events" ON public.analytics_events;
CREATE POLICY "Only admins can read analytics events"
    ON public.analytics_events FOR SELECT
    TO authenticated
    USING (public.is_admin_user());

-- Chỉ Admin mới có quyền xóa dữ liệu cũ khi dọn dẹp
DROP POLICY IF EXISTS "Only admins can delete analytics events" ON public.analytics_events;
CREATE POLICY "Only admins can delete analytics events"
    ON public.analytics_events FOR DELETE
    TO authenticated
    USING (public.is_admin_user());

-- 3. RPC TỔNG HỢP DỮ LIỆU ADMIN DASHBOARD (CHẠY TRÊN SERVER, TIẾT KIỆM 99% EGRESS)
CREATE OR REPLACE FUNCTION public.get_admin_analytics_summary(p_days INTEGER DEFAULT 30)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_days INTEGER := GREATEST(1, LEAST(COALESCE(p_days, 30), 365));
    v_cutoff TIMESTAMPTZ := timezone('utc'::text, now()) - make_interval(days => v_days);
    v_result JSONB;
BEGIN
    IF NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Forbidden: Admin privileges required' USING ERRCODE = '42501';
    END IF;

    WITH
    period_events AS (
        SELECT *
        FROM public.analytics_events
        WHERE created_at >= v_cutoff
    ),
    kpi_stats AS (
        SELECT jsonb_build_object(
            'total_registered_users', (SELECT COUNT(*) FROM auth.users),
            'new_users_period', (SELECT COUNT(*) FROM auth.users WHERE created_at >= v_cutoff),
            'unique_visitors_period', (SELECT COUNT(DISTINCT session_id) FROM period_events),
            'logged_in_active_users', (SELECT COUNT(DISTINCT user_id) FROM period_events WHERE user_id IS NOT NULL),
            'dau_today', (
                SELECT COUNT(DISTINCT session_id)
                FROM public.analytics_events
                WHERE created_at >= timezone('utc'::text, now()) - INTERVAL '24 hours'
            ),
            'wau_7d', (
                SELECT COUNT(DISTINCT session_id)
                FROM public.analytics_events
                WHERE created_at >= timezone('utc'::text, now()) - INTERVAL '7 days'
            ),
            'mau_30d', (
                SELECT COUNT(DISTINCT session_id)
                FROM public.analytics_events
                WHERE created_at >= timezone('utc'::text, now()) - INTERVAL '30 days'
            ),
            'total_events_period', (SELECT COUNT(*) FROM period_events),
            'total_submissions', (SELECT COUNT(*) FROM public.user_submissions),
            'submissions_period', (SELECT COUNT(*) FROM public.user_submissions WHERE created_at >= v_cutoff),
            'total_vocab_saved', (SELECT COUNT(*) FROM public.user_vocab),
            'total_custom_tasks', (SELECT COUNT(*) FROM public.user_custom_tasks)
        ) AS data
    ),
    date_series AS (
        SELECT generate_series(
            date_trunc('day', v_cutoff),
            date_trunc('day', timezone('utc'::text, now())),
            INTERVAL '1 day'
        )::date AS day
    ),
    daily_ev AS (
        SELECT
            (created_at AT TIME ZONE 'UTC')::date AS day,
            COUNT(DISTINCT session_id) AS unique_visitors,
            COUNT(DISTINCT user_id) AS logged_in_users,
            COUNT(*) AS total_events
        FROM period_events
        GROUP BY 1
    ),
    daily_sub AS (
        SELECT
            (created_at AT TIME ZONE 'UTC')::date AS day,
            COUNT(*) AS submissions
        FROM public.user_submissions
        WHERE created_at >= v_cutoff
        GROUP BY 1
    ),
    daily_trend AS (
        SELECT COALESCE(jsonb_agg(
            jsonb_build_object(
                'date', to_char(ds.day, 'YYYY-MM-DD'),
                'unique_visitors', COALESCE(de.unique_visitors, 0),
                'logged_in_users', COALESCE(de.logged_in_users, 0),
                'total_events', COALESCE(de.total_events, 0),
                'submissions', COALESCE(dsub.submissions, 0)
            ) ORDER BY ds.day ASC
        ), '[]'::jsonb) AS data
        FROM date_series ds
        LEFT JOIN daily_ev de ON de.day = ds.day
        LEFT JOIN daily_sub dsub ON dsub.day = ds.day
    ),
    top_features AS (
        SELECT COALESCE(jsonb_agg(row_data), '[]'::jsonb) AS data
        FROM (
            SELECT jsonb_build_object(
                'feature_key', feature_key,
                'category', MIN(category),
                'interactions', COUNT(*),
                'unique_users', COUNT(DISTINCT session_id),
                'logged_in_users', COUNT(DISTINCT user_id),
                'last_used_at', MAX(created_at)
            ) AS row_data
            FROM period_events
            WHERE event_name <> 'session_start'
            GROUP BY feature_key
            ORDER BY COUNT(*) DESC
            LIMIT 30
        ) t
    ),
    skill_breakdown AS (
        SELECT COALESCE(jsonb_agg(row_data), '[]'::jsonb) AS data
        FROM (
            SELECT jsonb_build_object(
                'skill', feature_key,
                'interactions', COUNT(*),
                'unique_users', COUNT(DISTINCT session_id)
            ) AS row_data
            FROM period_events
            WHERE feature_key IN ('writing', 'reading', 'listening', 'speaking')
            GROUP BY feature_key
            ORDER BY COUNT(*) DESC
        ) s
    ),
    device_breakdown AS (
        SELECT COALESCE(jsonb_agg(row_data), '[]'::jsonb) AS data
        FROM (
            SELECT jsonb_build_object(
                'device', COALESCE(device_type, 'desktop'),
                'sessions', COUNT(DISTINCT session_id),
                'events', COUNT(*)
            ) AS row_data
            FROM period_events
            GROUP BY COALESCE(device_type, 'desktop')
            ORDER BY COUNT(DISTINCT session_id) DESC
        ) d
    ),
    language_breakdown AS (
        SELECT COALESCE(jsonb_agg(row_data), '[]'::jsonb) AS data
        FROM (
            SELECT jsonb_build_object(
                'language', COALESCE(language, 'vi'),
                'sessions', COUNT(DISTINCT session_id),
                'events', COUNT(*)
            ) AS row_data
            FROM period_events
            GROUP BY COALESCE(language, 'vi')
            ORDER BY COUNT(DISTINCT session_id) DESC
        ) l
    ),
    hourly_distribution AS (
        SELECT COALESCE(jsonb_agg(
            jsonb_build_object(
                'hour', h.hr,
                'events', COALESCE(cnt.total, 0)
            ) ORDER BY h.hr ASC
        ), '[]'::jsonb) AS data
        FROM generate_series(0, 23) AS h(hr)
        LEFT JOIN (
            SELECT EXTRACT(HOUR FROM (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh'))::int AS hr, COUNT(*) AS total
            FROM period_events
            GROUP BY 1
        ) cnt ON cnt.hr = h.hr
    ),
    recent_events AS (
        SELECT COALESCE(jsonb_agg(row_data), '[]'::jsonb) AS data
        FROM (
            SELECT jsonb_build_object(
                'id', id,
                'event_name', event_name,
                'feature_key', feature_key,
                'category', category,
                'page_path', page_path,
                'language', language,
                'device_type', device_type,
                'is_logged_in', (user_id IS NOT NULL),
                'created_at', created_at
            ) AS row_data
            FROM public.analytics_events
            ORDER BY created_at DESC
            LIMIT 25
        ) r
    )
    SELECT jsonb_build_object(
        'period_days', v_days,
        'generated_at', timezone('utc'::text, now()),
        'kpis', (SELECT data FROM kpi_stats),
        'daily_trend', (SELECT data FROM daily_trend),
        'top_features', (SELECT data FROM top_features),
        'skill_breakdown', (SELECT data FROM skill_breakdown),
        'device_breakdown', (SELECT data FROM device_breakdown),
        'language_breakdown', (SELECT data FROM language_breakdown),
        'hourly_distribution', (SELECT data FROM hourly_distribution),
        'recent_events', (SELECT data FROM recent_events)
    ) INTO v_result;

    RETURN v_result;
END;
$$;

-- 4. RPC DỌN DẸP SỰ KIỆN CŨ (GIỮ DUNG LƯỢNG FREE TIER GỌN NHẸ)
CREATE OR REPLACE FUNCTION public.cleanup_old_analytics_events(p_keep_days INTEGER DEFAULT 90)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_deleted INTEGER;
    v_keep INTEGER := GREATEST(7, LEAST(COALESCE(p_keep_days, 90), 365));
BEGIN
    IF NOT public.is_admin_user() THEN
        RAISE EXCEPTION 'Forbidden: Admin privileges required' USING ERRCODE = '42501';
    END IF;

    DELETE FROM public.analytics_events
    WHERE created_at < timezone('utc'::text, now()) - make_interval(days => v_keep);

    GET DIAGNOSTICS v_deleted = ROW_COUNT;
    RETURN v_deleted;
END;
$$;

-- Cấp quyền gọi hàm RPC cho người dùng đã đăng nhập (kiểm tra quyền Admin nằm bên trong hàm)
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_analytics_summary(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_old_analytics_events(INTEGER) TO authenticated;
