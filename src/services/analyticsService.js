/**
 * analyticsService.js
 * Dual-Tracking Analytics Engine: Google Analytics 4 (GA4) + Supabase Realtime Telemetry.
 * Enables granular section-by-section tracking, virtual pageviews, custom exam events,
 * and real-time product telemetry for the Admin Analytics Dashboard.
 */

import { supabase } from './supabaseClient.js';
import { safeSetRaw } from '../utils/storageService.js';

export const GA_MEASUREMENT_ID =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) || 'G-H2Z67KN0ZX';

export const DEFAULT_SITE_TITLE = 'IELTS Studio — Cambridge AI Practice Platform';

export const SKILL_TITLES = {
  writing: 'IELTS Writing Workspace (Examiner AI) | IELTS Studio',
  reading: 'IELTS Reading Workspace (14 Question Types) | IELTS Studio',
  listening: 'IELTS Listening Workspace (Acoustic Evidence) | IELTS Studio',
  speaking: 'IELTS Speaking Studio (1-on-1 AI Examiner) | IELTS Studio',
  about: 'About & VNEconomics Ecosystem | IELTS Studio',
  founder: 'Tran Thanh Tung, MBA — Admin & Founder | IELTS Studio',
  admin: 'Admin Analytics & Telemetry Dashboard | IELTS Studio'
};

/**
 * Canonical catalog of tracked platform features for consistent labeling,
 * grouping, and underused-feature detection in the Admin Dashboard.
 */
export const FEATURE_CATALOG = {
  writing: { labelEn: 'Writing Workspace', labelVi: 'Phòng luyện Writing', category: 'skill' },
  reading: { labelEn: 'Reading Workspace', labelVi: 'Phòng luyện Reading', category: 'skill' },
  listening: { labelEn: 'Listening Workspace', labelVi: 'Phòng luyện Listening', category: 'skill' },
  speaking: { labelEn: 'Speaking Studio', labelVi: 'Phòng luyện Speaking', category: 'skill' },
  mockTest: { labelEn: '60-Min Mock Test', labelVi: 'Thi thử 60 phút (CDI)', category: 'studio' },
  atlasArena: { labelEn: 'Atlas English Arena', labelVi: 'Đấu trường Atlas Arena', category: 'studio' },
  drills: { labelEn: 'Micro-Drills Studio', labelVi: 'Luyện phản xạ Micro-Drills', category: 'studio' },
  vocabGrammar: { labelEn: 'Vocab & Spelling Studio', labelVi: 'Phòng Từ vựng & Chính tả', category: 'studio' },
  grammarStudio: { labelEn: 'Grammar Architecture Studio', labelVi: 'Phòng Ngữ pháp chuyên sâu', category: 'studio' },
  pronunciation: { labelEn: 'Pronunciation Studio', labelVi: 'Phòng luyện Phát âm', category: 'studio' },
  conversation: { labelEn: 'Conversation & Shadowing', labelVi: 'Hội thoại & Shadowing', category: 'studio' },
  musicListening: { labelEn: 'Music & Lyrics Dictation', labelVi: 'Nghe chép qua Âm nhạc', category: 'studio' },
  speechOratory: { labelEn: 'Speech & Oratory Studio', labelVi: 'Diễn thuyết & Teleprompter', category: 'studio' },
  dictation: { labelEn: 'IELTS Dictation Studio', labelVi: 'Nghe chép chính tả IELTS', category: 'studio' },
  bookReview: { labelEn: 'Book Review Studio', labelVi: 'Review Sách học thuật', category: 'studio' },
  movieReview: { labelEn: 'Movie Review Studio', labelVi: 'Review Phim học thuật', category: 'studio' },
  diagnostic: { labelEn: 'Diagnostic & 30-Day Plan', labelVi: 'Kiểm tra đầu vào & Lộ trình 30 ngày', category: 'studio' },
  adaptiveSprint: { labelEn: 'Adaptive 30-Min Sprint', labelVi: 'Huấn luyện viên Sprint 30 phút', category: 'studio' },
  theory: { labelEn: 'Cambridge Theory Handbook', labelVi: 'Cẩm nang Lý thuyết & Bẫy', category: 'studio' },
  library: { labelEn: 'Cambridge Task Library', labelVi: 'Thư viện Đề Cambridge', category: 'studio' },
  feedback: { labelEn: 'AI Examiner Feedback', labelVi: 'Chấm bài & Nhận xét AI', category: 'submission' },
  mistakeLog: { labelEn: 'Mistake Notebook', labelVi: 'Sổ tay Lỗi sai', category: 'studio' },
  growthAnalytics: { labelEn: 'Personal Growth Analytics', labelVi: 'Biểu đồ Tiến bộ Cá nhân', category: 'studio' },
  ideaMatrix: { labelEn: 'PESTLE Idea Matrix', labelVi: 'Ma trận Ý tưởng PESTLE', category: 'studio' },
  generator: { labelEn: 'AI Prompt Generator', labelVi: 'Tạo đề Writing bằng AI', category: 'studio' },
  notebook: { labelEn: 'Vocabulary Vault', labelVi: 'Sổ tay Từ vựng C1-C2', category: 'studio' },
  trfSimulator: { labelEn: 'Cambridge TRF Simulator', labelVi: 'Mô phỏng Phiếu điểm TRF', category: 'studio' },
  history: { labelEn: 'Submission History', labelVi: 'Lịch sử Bài làm', category: 'studio' },
  settings: { labelEn: 'Settings & AI Config', labelVi: 'Cài đặt & Cấu hình AI', category: 'system' },
  auth: { labelEn: 'Authentication & Cloud Sync', labelVi: 'Đăng nhập & Đồng bộ Cloud', category: 'system' },
  featuresGuide: { labelEn: 'Platform Feature Guide', labelVi: 'Hướng dẫn Tính năng', category: 'navigation' },
  about: { labelEn: 'About Page', labelVi: 'Trang Giới thiệu', category: 'navigation' },
  founder: { labelEn: 'Founder Profile', labelVi: 'Hồ sơ Tác giả', category: 'navigation' },
  submit_essay: { labelEn: 'Writing Essay Submission', labelVi: 'Nộp bài chấm Writing', category: 'submission' },
  ai_grade_writing: { labelEn: 'AI Writing Evaluation', labelVi: 'Chấm điểm AI Writing', category: 'submission' }
};

// --- Internal Telemetry State (Lightweight, Free-Tier Safe) ---
const VISITOR_ID_KEY = 'ielts_analytics_visitor_id_v1';
const FLUSH_INTERVAL_MS = 2500;
const MAX_BATCH_SIZE = 5;
const DEDUPE_WINDOW_MS = 1500;

let eventQueue = [];
let flushTimer = null;
let supabaseTelemetryDisabled = false;
let currentTelemetryUserId = null;
let lastEventMap = new Map();
let lifecycleBound = false;

function generateVisitorId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `v_${crypto.randomUUID()}`;
    }
  } catch (e) {}
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorSessionId() {
  if (typeof window === 'undefined') return 'ssr_session';
  try {
    let id = window.localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = generateVisitorId();
      safeSetRaw(VISITOR_ID_KEY, id);
    }
    return id;
  } catch (e) {
    return generateVisitorId();
  }
}

function detectDeviceType() {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth || 1280;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function detectCurrentLanguage() {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem('ielts_language_preference');
    if (saved === 'vi' || saved === 'en') return saved;
  } catch (e) {}
  return typeof document !== 'undefined' && document?.documentElement?.lang === 'vi' ? 'vi' : 'en';
}

function isAdminRoute() {
  if (typeof window === 'undefined') return false;
  const p = String(window.location?.pathname || '').toLowerCase().replace(/\/+$/, '');
  return p === '/admin' || p.endsWith('/admin');
}

export function setAnalyticsUser(user) {
  currentTelemetryUserId = user?.id || null;
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('set', 'user_properties', {
      user_authenticated: Boolean(user?.id) ? 'true' : 'false'
    });
    if (user?.id) {
      window.gtag('config', GA_MEASUREMENT_ID, { user_id: user.id });
    }
  }
}

export function getGA4Status() {
  const hasGtag = typeof window !== 'undefined' && typeof window.gtag === 'function';
  const hasDataLayer = typeof window !== 'undefined' && Array.isArray(window.dataLayer);
  return {
    measurementId: GA_MEASUREMENT_ID,
    gtagLoaded: hasGtag,
    dataLayerEvents: hasDataLayer ? window.dataLayer.length : 0,
    supabaseTelemetryActive: !supabaseTelemetryDisabled
  };
}

function bindLifecycleFlush() {
  if (lifecycleBound || typeof window === 'undefined') return;
  lifecycleBound = true;
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    const flushOnHide = () => {
      if (document.visibilityState === 'hidden') {
        flushTelemetryQueue();
      }
    };
    document.addEventListener('visibilitychange', flushOnHide);
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', () => flushTelemetryQueue());
  }
}

export async function flushTelemetryQueue() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (supabaseTelemetryDisabled || eventQueue.length === 0) return;

  const batch = eventQueue.splice(0, 20);
  try {
    const { error } = await supabase.from('analytics_events').insert(batch);
    if (error) {
      // If table hasn't been created yet (42P01 / PGRST205 / 404), pause telemetry for this session
      const code = String(error.code || '');
      const msg = String(error.message || '').toLowerCase();
      if (code === '42P01' || code === 'PGRST205' || msg.includes('analytics_events')) {
        supabaseTelemetryDisabled = true;
      }
    }
  } catch (e) {
    // Never interrupt user experience for analytics errors
  }
}

function enqueueSupabaseEvent({ eventName, featureKey, category = 'interaction', pagePath, metadata = {} }) {
  if (typeof window === 'undefined' || supabaseTelemetryDisabled) return;
  if (isAdminRoute() || featureKey === 'admin') return;

  const dedupeKey = `${eventName}:${featureKey}`;
  const now = Date.now();
  const prevTs = lastEventMap.get(dedupeKey) || 0;
  if (now - prevTs < DEDUPE_WINDOW_MS) return;
  lastEventMap.set(dedupeKey, now);

  // Keep metadata compact (< 1KB)
  let safeMeta = {};
  try {
    const str = JSON.stringify(metadata || {});
    if (str.length <= 1024) {
      safeMeta = metadata || {};
    }
  } catch (e) {
    safeMeta = {};
  }

  bindLifecycleFlush();

  eventQueue.push({
    event_name: String(eventName).slice(0, 64),
    feature_key: String(featureKey).slice(0, 64),
    category: String(category).slice(0, 32),
    user_id: currentTelemetryUserId || null,
    session_id: getVisitorSessionId().slice(0, 80),
    page_path: String(pagePath || window.location.pathname || '/').slice(0, 200),
    language: detectCurrentLanguage(),
    device_type: detectDeviceType(),
    metadata: safeMeta
  });

  if (eventQueue.length >= MAX_BATCH_SIZE) {
    flushTelemetryQueue();
  } else if (!flushTimer) {
    flushTimer = setTimeout(flushTelemetryQueue, FLUSH_INTERVAL_MS);
  }
}

/**
 * Records a session_start event once per browser tab session.
 */
export function trackSessionStart() {
  if (typeof window === 'undefined' || isAdminRoute()) return;
  const sessionFlag = 'ielts_analytics_session_started';
  try {
    if (window.sessionStorage.getItem(sessionFlag)) return;
    window.sessionStorage.setItem(sessionFlag, '1');
  } catch (e) {}

  trackEvent('session_start', {
    device_type: detectDeviceType(),
    language: detectCurrentLanguage()
  });

  enqueueSupabaseEvent({
    eventName: 'session_start',
    featureKey: 'app_session',
    category: 'system',
    pagePath: window.location.pathname || '/',
    metadata: { referrer: (document?.referrer || '').slice(0, 120) }
  });
}

/**
 * Safely updates the browser tab title so GA4 Enhanced Measurement & manual page_views
 * always capture an accurate, route-specific page_title.
 * @param {string} title
 */
export function setDocumentTitle(title) {
  if (typeof document !== 'undefined' && title) {
    document.title = title;
  }
}

/**
 * Sends a Virtual Pageview to GA4 so SPA section switches appear as distinct pages.
 * @param {string} path - Virtual path (e.g., '/writing', '/about', '/founder')
 * @param {string} title - Human-readable screen title
 */
export function trackPageView(path, title) {
  if (typeof window === 'undefined') return;

  const fullPath = path.startsWith('/') ? path : `/${path}`;
  const origin = window.location ? window.location.origin : 'https://ielts-practice.local';
  const resolvedTitle = title || DEFAULT_SITE_TITLE;

  setDocumentTitle(resolvedTitle);

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: fullPath,
      page_title: resolvedTitle,
      page_location: `${origin}${fullPath}`
    });
  }
}

/**
 * Sends a custom conversion / engagement event to GA4.
 * @param {string} eventName - GA4 event name (e.g. 'submit_essay', 'start_speaking_exam')
 * @param {object} params - Key-value event parameters
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

/**
 * Dual-tracks a high-value product action (e.g. essay submission, AI grading, test completion)
 * to both GA4 and Supabase telemetry.
 */
export function trackFeatureAction(featureKey, eventName = 'feature_action', metadata = {}) {
  if (!featureKey) return;
  const catalogEntry = FEATURE_CATALOG[featureKey];
  const category = catalogEntry?.category || 'interaction';

  trackEvent(eventName, {
    feature_key: featureKey,
    category,
    ...metadata
  });

  enqueueSupabaseEvent({
    eventName,
    featureKey,
    category,
    metadata
  });
}

/**
 * Tracks when user switches between IELTS Skills (Writing, Reading, Listening, Speaking).
 * @param {string} skill - 'writing' | 'reading' | 'listening' | 'speaking'
 */
export function trackSkillView(skill) {
  const currentTitle = SKILL_TITLES[skill] || `IELTS ${String(skill).toUpperCase()} Workspace | IELTS Studio`;
  const path = `/${skill}`;

  trackPageView(path, currentTitle);
  trackEvent('skill_switch', {
    skill,
    skill_title: currentTitle
  });

  if (skill !== 'admin') {
    const category = ['writing', 'reading', 'listening', 'speaking'].includes(skill) ? 'skill' : 'navigation';
    enqueueSupabaseEvent({
      eventName: 'skill_switch',
      featureKey: skill,
      category,
      pagePath: path
    });
  }
}

/**
 * Tracks when any modal or tool is opened, virtualizing it as an interactive screen.
 * @param {string} modalName - Modal identifier from modalStore
 * @param {string} [customPath] - Optional dedicated URL path (e.g., '/vocab-studio')
 * @param {string} [customTitle] - Optional custom page title
 */
export function trackModalView(modalName, customPath, customTitle) {
  if (!modalName) return;

  const modalTitles = {
    mockTest: '60-Minute High-Pressure Mock Test | IELTS Studio',
    drills: 'Targeted Micro-Drills Studio | IELTS Studio',
    theory: 'Cambridge Theory & Distractor Traps Handbook | IELTS Studio',
    vocabGrammar: 'Vocab & 100 Spelling Demons Studio | IELTS Studio',
    grammarStudio: 'IELTS Grammar Architecture Studio | IELTS Studio',
    pronunciation: 'Pronunciation & Intonation Studio | IELTS Studio',
    conversation: 'Conversation Roleplay Studio | IELTS Studio',
    musicListening: 'Music & Lyrics Dictation Studio | IELTS Studio',
    speechOratory: 'Speech & Oratory Teleprompter Studio | IELTS Studio',
    dictation: 'IELTS Dictation Studio | IELTS Studio',
    bookReview: 'Book Review Studio | IELTS Studio',
    movieReview: 'Movie Review Studio | IELTS Studio',
    diagnostic: 'Diagnostic Placement Test & 30-Day Plan | IELTS Studio',
    adaptiveSprint: 'Adaptive 30-Minute Sprint Coach | IELTS Studio',
    atlasArena: 'Atlas English Arena (High-Speed eSports Reflex Battle) | IELTS Studio',
    library: 'Cambridge Authentic Task Library | IELTS Studio',
    feedback: 'AI Assessment & Examiner Feedback | IELTS Studio',
    mistakeLog: 'Academic Mistake Notebook & Spaced Repetition | IELTS Studio',
    growthAnalytics: 'Growth Analytics & Band Progress | IELTS Studio',
    ideaMatrix: 'PESTLE Idea Matrix & Brainstorming | IELTS Studio',
    generator: 'AI Writing Prompt Generator | IELTS Studio',
    featuresGuide: 'Interactive Platform Feature Guide | IELTS Studio',
    history: 'Submission & Practice History | IELTS Studio',
    notebook: 'Personal Vocabulary Vault | IELTS Studio',
    trfSimulator: 'Official Cambridge TRF Simulator | IELTS Studio',
    settings: 'Platform Settings & AI Configuration | IELTS Studio',
    auth: 'User Authentication & Cloud Sync | IELTS Studio'
  };

  const title = customTitle || modalTitles[modalName] || `${modalName} | IELTS Studio`;
  const path = customPath || `/modals/${modalName}`;

  trackPageView(path, title);
  trackEvent('modal_open', {
    modal_name: modalName,
    modal_title: title
  });

  const catalogEntry = FEATURE_CATALOG[modalName];
  enqueueSupabaseEvent({
    eventName: 'modal_open',
    featureKey: modalName,
    category: catalogEntry?.category || 'studio',
    pagePath: path
  });
}
