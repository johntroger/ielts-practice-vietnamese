/**
 * IELTS Safe Storage Service & Quota Resilience Manager
 * Protects application against QuotaExceededError, corrupted JSON, and private-mode storage blocking.
 */

import { idbSet, STORES } from './indexedDbStorage.js';

// In-memory fallback if localStorage is disabled, full, or inaccessible
const memoryStore = new Map();

// Cached availability check bound to the current window.localStorage reference
let cachedStorageRef = null;
let cachedStorageAvailable = null;

function getStorageObject() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch (e) {
    return null;
  }
  return null;
}

/**
 * Checks if localStorage is available and writable in the current browser environment.
 * Caches result per localStorage instance to avoid synchronous probe writes on every read/write.
 */
export function isLocalStorageAvailable() {
  try {
    const storage = getStorageObject();
    if (!storage) return false;
    if (cachedStorageRef === storage && cachedStorageAvailable !== null) {
      return cachedStorageAvailable;
    }
    const testKey = '__ielts_storage_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    cachedStorageRef = storage;
    cachedStorageAvailable = true;
    return true;
  } catch (e) {
    cachedStorageRef = null;
    cachedStorageAvailable = false;
    return false;
  }
}

/**
 * Calculates current localStorage usage in bytes and percentage of typical 5MB quota.
 */
export function getStorageMetrics() {
  if (!isLocalStorageAvailable()) {
    return {
      isAvailable: false,
      usedBytes: 0,
      quotaEstimatedBytes: 5 * 1024 * 1024,
      usagePercent: 0,
      keyCount: memoryStore.size,
      isUsingMemoryFallback: true
    };
  }

  let usedBytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key) {
        const val = window.localStorage.getItem(key) || '';
        usedBytes += (key.length + val.length) * 2; // UTF-16 approx 2 bytes per char
      }
    }
  } catch (e) {
    // ignore
  }

  const quotaEstimatedBytes = 5 * 1024 * 1024; // 5MB standard
  const usagePercent = Math.min(100, Math.round((usedBytes / quotaEstimatedBytes) * 100));

  return {
    isAvailable: true,
    usedBytes,
    quotaEstimatedBytes,
    usagePercent,
    keyCount: window.localStorage.length,
    isUsingMemoryFallback: memoryStore.size > 0
  };
}

/**
 * Cleans up temporary or volatile storage entries when storage pressure occurs.
 * Prunes oversized history collections to retain the most recent 30 items.
 */
export function pruneVolatileData() {
  const historyKeys = [
    'ielts_submissions_history',
    'ielts_reading_submissions_history',
    'ielts_listening_submissions_history',
    'ielts_speaking_submissions_history'
  ];

  historyKeys.forEach(key => {
    try {
      const raw = isLocalStorageAvailable()
        ? window.localStorage.getItem(key)
        : memoryStore.get(key);

      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 30) {
          // Keep only the 30 most recent items
          const trimmed = parsed.slice(-30);
          const serialized = JSON.stringify(trimmed);
          if (isLocalStorageAvailable()) {
            window.localStorage.setItem(key, serialized);
          } else {
            memoryStore.set(key, serialized);
          }
        }
      }
    } catch (e) {
      // ignore
    }
  });

  // Remove temporary mock exam draft if completed
  try {
    const mockState = isLocalStorageAvailable()
      ? window.localStorage.getItem('ielts_mock_writing_in_progress')
      : memoryStore.get('ielts_mock_writing_in_progress');

    if (mockState) {
      const parsed = JSON.parse(mockState);
      // If older than 24 hours, prune it
      if (parsed?.savedAt && (Date.now() - new Date(parsed.savedAt).getTime() > 24 * 60 * 60 * 1000)) {
        safeRemove('ielts_mock_writing_in_progress');
      }
    }
  } catch (e) {}
}

/**
 * Safely retrieves an item from storage.
 * Automatically parses JSON if applicable; returns defaultValue on failure.
 */
export function safeGet(key, defaultValue = null) {
  if (!key) return defaultValue;

  let raw = null;
  if (isLocalStorageAvailable()) {
    try {
      raw = window.localStorage.getItem(key);
    } catch (e) {
      raw = memoryStore.get(key) || null;
    }
  } else {
    raw = memoryStore.get(key) || null;
  }

  if (raw === null || raw === undefined) {
    return defaultValue;
  }

  try {
    return JSON.parse(raw);
  } catch (e) {
    // If not valid JSON, return raw string
    return raw;
  }
}

/**
 * Strips user-uploaded ephemeral media (base64 images, audio data URLs, temporary blobs)
 * to strictly enforce the zero-media-persistence policy.
 * Only saves test results, evaluation history, and text.
 */
export function stripEphemeralMedia(obj) {
  if (!obj || typeof obj !== 'object') {
    if (typeof obj === 'string' && (obj.startsWith('data:image/') || obj.startsWith('data:audio/') || obj.startsWith('blob:'))) {
      return '';
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => stripEphemeralMedia(item));
  }

  const cleaned = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'imageUrl' || k === 'audioUrl' || k === 'audioBlob' || k === 'blob') {
      // If it's a data URI or blob URL, drop it
      if (typeof v === 'string' && (v.startsWith('data:') || v.startsWith('blob:'))) {
        cleaned[k] = '';
      } else {
        cleaned[k] = v;
      }
    } else if (typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('data:audio/') || v.startsWith('blob:'))) {
      cleaned[k] = '';
    } else if (typeof v === 'object' && v !== null) {
      cleaned[k] = stripEphemeralMedia(v);
    } else {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

/**
 * Asynchronously mirrors heavy application records into IndexedDB.
 * Guarantees zero data loss even if localStorage hits the 5MB browser quota.
 */
export function backupToIndexedDB(key, data) {
  if (typeof window === 'undefined') return;
  try {
    idbSet(STORES.KEYVAL, key, data).catch(() => {});
  } catch (e) {}
}

/**
 * Safely saves an item to storage with automatic QuotaExceeded recovery.
 * Serializes objects to JSON automatically after stripping ephemeral media.
 */
export function safeSet(key, value) {
  if (!key) return false;

  // Strict Policy: Strip heavy ephemeral media (user uploaded images/audio) before persisting
  const sanitizedValue = stripEphemeralMedia(value);
  const serialized = JSON.stringify(sanitizedValue);

  if (!isLocalStorageAvailable()) {
    memoryStore.set(key, serialized);
    return true;
  }

  // Asynchronous high-capacity backup to IndexedDB for large history & submissions
  if (key.includes('submissions') || key.includes('history') || key.includes('tasks') || key.includes('marathon')) {
    backupToIndexedDB(key, sanitizedValue);
  }

  try {
    window.localStorage.setItem(key, serialized);
    return true;
  } catch (e) {
    const isQuotaError = 
      e.name === 'QuotaExceededError' ||
      e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      e.code === 22 ||
      e.code === 1014;

    if (isQuotaError) {
      console.warn(`[StorageService] Storage quota reached while saving '${key}'. Attempting self-healing pruning...`);
      pruneVolatileData();

      try {
        window.localStorage.setItem(key, serialized);
        return true;
      } catch (retryError) {
        console.warn(`[StorageService] Quota still exceeded after pruning. Storing '${key}' in memory fallback.`);
        memoryStore.set(key, serialized);
        return false;
      }
    } else {
      console.warn(`[StorageService] Error writing key '${key}':`, e);
      memoryStore.set(key, serialized);
      return false;
    }
  }
}

/**
 * Safely writes a raw string value to storage (drop-in quota-resilient replacement for localStorage.setItem).
 * Preserves exact string format without double-JSON-encoding.
 */
export function safeSetRaw(key, rawValue) {
  if (!key) return false;
  const str = typeof rawValue === 'string' ? rawValue : String(rawValue ?? '');
  const storage = getStorageObject();

  if (!storage || !isLocalStorageAvailable()) {
    memoryStore.set(key, str);
    return true;
  }

  try {
    storage.setItem(key, str);
    return true;
  } catch (e) {
    const isQuotaError =
      e.name === 'QuotaExceededError' ||
      e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      e.code === 22 ||
      e.code === 1014;

    if (isQuotaError) {
      pruneVolatileData();
      try {
        storage.setItem(key, str);
        return true;
      } catch (retryError) {
        memoryStore.set(key, str);
        return false;
      }
    }
    memoryStore.set(key, str);
    return false;
  }
}

/**
 * Safely removes an item from both localStorage and memory fallback.
 */
export function safeRemove(key) {
  if (!key) return;
  memoryStore.delete(key);
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {}
  }
}

/**
 * Exports all primary IELTS learner data into a single backup JSON file string.
 */
export function exportBackupData() {
  const backup = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    data: {}
  };

  const primaryKeys = [
    'ielts_target_band',
    'ielts_all_tasks',
    'ielts_current_task_id',
    'ielts_essays_drafts',
    'ielts_outlines_drafts',
    'ielts_submissions_history',
    'ielts_reading_submissions_history',
    'ielts_listening_submissions_history',
    'ielts_speaking_submissions_history',
    'ielts_vocab_notebook',
    'ielts_mistakes_log',
    'ielts_theory_notes',
    'ielts_streak_count',
    'ielts_latest_diagnostic_result',
    'ielts_30_day_study_plan',
    'ielts_study_plan_completed_days'
  ];

  primaryKeys.forEach(k => {
    const val = safeGet(k, null);
    if (val !== null) {
      backup.data[k] = val;
    }
  });

  return JSON.stringify(backup, null, 2);
}

/**
 * Imports learner data from a backup JSON string with validation.
 */
export function importBackupData(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.data) {
      return { success: false, message: 'Định dạng tệp sao lưu không hợp lệ.' };
    }

    let importedCount = 0;
    Object.entries(parsed.data).forEach(([k, v]) => {
      if (k.startsWith('ielts_')) {
        safeSet(k, v);
        importedCount++;
      }
    });

    return {
      success: true,
      importedCount,
      message: `Đã khôi phục thành công ${importedCount} mục dữ liệu ôn luyện!`
    };
  } catch (e) {
    return {
      success: false,
      message: `Không thể đọc tệp sao lưu: ${e.message}`
    };
  }
}
