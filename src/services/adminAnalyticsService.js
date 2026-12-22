/**
 * adminAnalyticsService.js
 * Admin Dashboard Data Service:
 * - Verifies Admin privileges against Supabase RPC `is_admin_user()` + client email allowlist
 * - Fetches server-side aggregated telemetry via `get_admin_analytics_summary(p_days)`
 * - Manages GA4 Looker Studio embed URL configuration
 * - Generates actionable Product Improvement Insights from feature engagement data
 */

import { supabase } from './supabaseClient';
import { FEATURE_CATALOG, GA_MEASUREMENT_ID } from './analyticsService';
import { safeSetRaw } from '../utils/storageService.js';

const LOOKER_EMBED_STORAGE_KEY = 'ielts_admin_looker_embed_url_v1';

const DEFAULT_ADMIN_EMAILS = ['tranthanhtung37@gmail.com', 'tran.tung@ntt.edu.vn'];

export function getConfiguredAdminEmails() {
  const envRaw =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_EMAILS) || '';
  const envEmails = envRaw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...envEmails]));
}

export function isClientWhitelistedAdmin(user) {
  const email = (user?.email || '').trim().toLowerCase();
  if (!email) return false;
  return getConfiguredAdminEmails().includes(email);
}

/**
 * Checks whether the currently signed-in Supabase user is an authorized Admin.
 * Returns { isAdmin, schemaReady, reason }
 */
export async function verifyAdminAccess(user) {
  if (!user?.email) {
    return { isAdmin: false, schemaReady: true, reason: 'unauthenticated' };
  }

  try {
    const { data, error } = await supabase.rpc('is_admin_user');
    if (error) {
      const code = String(error.code || '');
      const msg = String(error.message || '').toLowerCase();
      if (code === '42883' || code === 'PGRST202' || msg.includes('is_admin_user')) {
        // SQL schema not deployed yet — fall back to client whitelist so admin can see setup instructions
        return {
          isAdmin: isClientWhitelistedAdmin(user),
          schemaReady: false,
          reason: 'schema_missing'
        };
      }
      return {
        isAdmin: isClientWhitelistedAdmin(user),
        schemaReady: false,
        reason: error.message || 'rpc_error'
      };
    }

    return {
      isAdmin: Boolean(data),
      schemaReady: true,
      reason: data ? 'authorized' : 'forbidden'
    };
  } catch (err) {
    return {
      isAdmin: isClientWhitelistedAdmin(user),
      schemaReady: false,
      reason: err?.message || 'network_error'
    };
  }
}

/**
 * Fetches aggregated analytics summary for the Admin Dashboard.
 * @param {number} days - Lookback window (7, 14, 30, 90)
 */
export async function fetchAdminAnalyticsSummary(days = 30) {
  const { data, error } = await supabase.rpc('get_admin_analytics_summary', {
    p_days: days
  });

  if (error) {
    const code = String(error.code || '');
    const msg = String(error.message || '').toLowerCase();
    if (code === '42883' || code === 'PGRST202' || msg.includes('get_admin_analytics_summary')) {
      return { data: null, error: 'SCHEMA_NOT_DEPLOYED', rawError: error.message };
    }
    if (code === '42501' || msg.includes('forbidden')) {
      return { data: null, error: 'FORBIDDEN', rawError: error.message };
    }
    return { data: null, error: error.message || 'UNKNOWN_ERROR', rawError: error.message };
  }

  return { data, error: null };
}

/**
 * Cleans up old analytics events beyond `keepDays` to preserve Supabase Free Tier storage.
 */
export async function cleanupOldAnalyticsEvents(keepDays = 90) {
  const { data, error } = await supabase.rpc('cleanup_old_analytics_events', {
    p_keep_days: keepDays
  });
  if (error) {
    return { deletedCount: 0, error: error.message };
  }
  return { deletedCount: Number(data || 0), error: null };
}

/**
 * Looker Studio / GA4 Embed URL persistence
 */
export function getSavedLookerEmbedUrl() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(LOOKER_EMBED_STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
}

export function saveLookerEmbedUrl(url) {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = (url || '').trim();
    if (!trimmed) {
      window.localStorage.removeItem(LOOKER_EMBED_STORAGE_KEY);
    } else {
      safeSetRaw(LOOKER_EMBED_STORAGE_KEY, trimmed);
    }
  } catch (e) {}
}

export function getFeatureDisplayName(featureKey, isEn = false) {
  const entry = FEATURE_CATALOG[featureKey];
  if (entry) {
    return isEn ? entry.labelEn : entry.labelVi;
  }
  return featureKey;
}

/**
 * Builds actionable product improvement recommendations based on live engagement data.
 */
export function buildProductInsights(summary, isEn = false) {
  if (!summary) return [];

  const insights = [];
  const kpis = summary.kpis || {};
  const topFeatures = summary.top_features || [];
  const skillBreakdown = summary.skill_breakdown || [];
  const deviceBreakdown = summary.device_breakdown || [];
  const languageBreakdown = summary.language_breakdown || [];

  const usedKeys = new Set(topFeatures.map((f) => f.feature_key));

  // 1. Top performing feature
  if (topFeatures.length > 0) {
    const star = topFeatures[0];
    const starName = getFeatureDisplayName(star.feature_key, isEn);
    insights.push({
      type: 'star',
      title: isEn ? `Top Engaged Feature: ${starName}` : `Tính năng thu hút nhất: ${starName}`,
      description: isEn
        ? `${star.interactions} interactions from ${star.unique_users} unique visitors. Prioritize UX polish, speed, and deeper content here.`
        : `${star.interactions} lượt tương tác từ ${star.unique_users} người dùng. Đây là mũi nhọn nên ưu tiên tối ưu trải nghiệm và bổ sung nội dung.`
    });
  }

  // 2. Underused / Zero-interaction studio features
  const coreStudios = [
    'mockTest',
    'atlasArena',
    'drills',
    'vocabGrammar',
    'grammarStudio',
    'pronunciation',
    'conversation',
    'musicListening',
    'dictation',
    'diagnostic',
    'adaptiveSprint',
    'theory',
    'bookReview',
    'movieReview'
  ];
  const underused = coreStudios
    .filter((k) => !usedKeys.has(k))
    .slice(0, 4)
    .map((k) => getFeatureDisplayName(k, isEn));

  if (underused.length > 0) {
    insights.push({
      type: 'opportunity',
      title: isEn ? 'Low-Discovery Features (Need Promotion)' : 'Tính năng ít được khám phá (Cần đẩy nổi bật)',
      description: isEn
        ? `No interactions recorded in this period for: ${underused.join(', ')}. Consider adding onboarding prompts or clearer navbar entry points.`
        : `Chưa ghi nhận tương tác trong kỳ cho: ${underused.join(', ')}. Nên cân nhắc đưa lên thanh điều hướng hoặc gợi ý trong Onboarding.`
    });
  }

  // 3. Mobile vs Desktop insight
  const totalDevSessions = deviceBreakdown.reduce((acc, d) => acc + Number(d.sessions || 0), 0);
  const mobileRow = deviceBreakdown.find((d) => d.device === 'mobile');
  if (totalDevSessions > 0 && mobileRow) {
    const mobilePct = Math.round((Number(mobileRow.sessions || 0) / totalDevSessions) * 100);
    if (mobilePct >= 35) {
      insights.push({
        type: 'ux',
        title: isEn ? `High Mobile Traffic (${mobilePct}%)` : `Tỷ lệ người dùng Mobile cao (${mobilePct}%)`,
        description: isEn
          ? 'Over one-third of visitors study on phones. Prioritize compact mobile layouts, touch targets, and fast audio loading.'
          : 'Hơn 1/3 người học dùng điện thoại. Nên ưu tiên tối ưu giao diện mobile, nút bấm chạm và tốc độ tải audio.'
      });
    }
  }

  // 4. Guest-to-Registered conversion
  const uniqueVisitors = Number(kpis.unique_visitors_period || 0);
  const loggedInActive = Number(kpis.logged_in_active_users || 0);
  if (uniqueVisitors >= 5) {
    const authRate = Math.round((loggedInActive / uniqueVisitors) * 100);
    insights.push({
      type: authRate < 25 ? 'warning' : 'star',
      title: isEn ? `Account Sign-in Rate: ${authRate}%` : `Tỷ lệ người dùng đăng nhập: ${authRate}%`,
      description:
        authRate < 25
          ? isEn
            ? 'Most visitors practice as guests. Highlight cloud sync, Band progress tracking, and saved vocabulary to improve retention.'
            : 'Đa số người dùng đang học ở chế độ khách. Có thể nhắc nhẹ lợi ích đồng bộ đám mây & lưu lịch sử điểm để tăng tỷ lệ đăng ký.'
          : isEn
          ? 'Strong authenticated engagement! Users value cloud sync and progress history.'
          : 'Tỷ lệ đăng nhập tốt! Người dùng đánh giá cao tính năng đồng bộ đám mây và lưu tiến trình.'
    });
  }

  // 5. Skill balance
  if (skillBreakdown.length >= 2) {
    const lowest = skillBreakdown[skillBreakdown.length - 1];
    const highest = skillBreakdown[0];
    if (highest.interactions > lowest.interactions * 2.5) {
      insights.push({
        type: 'opportunity',
        title: isEn
          ? `Skill Imbalance: ${getFeatureDisplayName(lowest.skill, true)} trails behind`
          : `Chênh lệch kỹ năng: ${getFeatureDisplayName(lowest.skill, false)} còn thấp`,
        description: isEn
          ? `${getFeatureDisplayName(highest.skill, true)} (${highest.interactions}) gets significantly more traffic than ${getFeatureDisplayName(lowest.skill, true)} (${lowest.interactions}). Consider cross-linking them.`
          : `${getFeatureDisplayName(highest.skill, false)} (${highest.interactions} lượt) vượt trội so với ${getFeatureDisplayName(lowest.skill, false)} (${lowest.interactions} lượt). Có thể gợi ý luyện chéo kỹ năng sau khi hoàn thành bài.`
      });
    }
  }

  // 6. Language split
  const totalLang = languageBreakdown.reduce((acc, l) => acc + Number(l.sessions || 0), 0);
  const enRow = languageBreakdown.find((l) => l.language === 'en');
  if (totalLang > 0 && enRow) {
    const enPct = Math.round((Number(enRow.sessions || 0) / totalLang) * 100);
    insights.push({
      type: 'info',
      title: isEn ? `UI Language Split: ${enPct}% EN / ${100 - enPct}% VI` : `Tỷ lệ giao diện: ${enPct}% Tiếng Anh / ${100 - enPct}% Tiếng Việt`,
      description: isEn
        ? 'Keep bilingual parity across all new studios and question banks to serve both domestic and international learners.'
        : 'Duy trì chuẩn song ngữ EN/VI đồng bộ cho các phòng luyện mới để phục vụ cả học viên Việt Nam và quốc tế.'
    });
  }

  return insights;
}

/**
 * Exports Top Features + Daily Trend as a clean CSV file for Excel / Google Sheets reporting.
 */
export function exportAnalyticsCsv(summary, isEn = false) {
  if (!summary) return;
  const lines = [];
  lines.push(`# IELTS Studio Admin Analytics Report (${summary.period_days} days) - GA4: ${GA_MEASUREMENT_ID}`);
  lines.push('');
  lines.push('--- TOP FEATURES ---');
  lines.push('Feature Key,Feature Name,Category,Total Interactions,Unique Visitors,Logged-in Users,Last Used');
  for (const row of summary.top_features || []) {
    const name = getFeatureDisplayName(row.feature_key, isEn).replace(/,/g, ' ');
    lines.push(
      `${row.feature_key},"${name}",${row.category},${row.interactions},${row.unique_users},${row.logged_in_users},${row.last_used_at || ''}`
    );
  }
  lines.push('');
  lines.push('--- DAILY TREND ---');
  lines.push('Date,Unique Visitors,Logged-in Users,Total Events,Submissions');
  for (const row of summary.daily_trend || []) {
    lines.push(`${row.date},${row.unique_visitors},${row.logged_in_users},${row.total_events},${row.submissions}`);
  }

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `IELTS_Studio_Admin_Analytics_${summary.period_days}d_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
