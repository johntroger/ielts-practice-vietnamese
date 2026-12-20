/**
 * Single Source of Truth for supported Google Gemini model identifiers.
 * Kept lightweight in src/core/ so App.jsx can validate saved model preferences
 * without eagerly pulling the full AI engine chunk on initial page load.
 */

export const DEFAULT_MODEL = 'gemini-3.6-flash';

export const DEPRECATED_GEMINI_MODELS = [
  'gemini-2.5-pro',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.0-pro',
  'gemini-1.0-pro-001',
  'gemini-pro',
  'gemini-pro-vision'
];

export const POPULAR_GEMINI_MODELS = [
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash (Khuyên dùng - Thế hệ mới nhất GA, phản hồi siêu tốc & tối ưu token)',
    nameEn: 'Gemini 3.6 Flash (Recommended - Latest GA generation, ultra-fast & token-optimized)'
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash (Tiêu chuẩn - Ổn định cao, chấm điểm Cambridge chuẩn xác)',
    nameEn: 'Gemini 2.5 Flash (Standard - High stability, accurate Cambridge band scoring)'
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite (Siêu nhẹ - Tiết kiệm tối đa hạn ngạch API 15 RPM)',
    nameEn: 'Gemini 2.5 Flash-Lite (Ultra-light - Maximizes 15 RPM free API quota)'
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro Preview (Chuyên sâu - Khảo thí nâng cao, lập luận Band 8.5+)',
    nameEn: 'Gemini 3.1 Pro Preview (Advanced - Deep examiner reasoning for Band 8.5+)'
  }
];

export const VALID_GEMINI_MODEL_IDS = POPULAR_GEMINI_MODELS.map((m) => m.id);
