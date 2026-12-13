/**
 * analyticsService.js
 * Google Analytics 4 (GA4) Integration & Virtual Routing Engine for Single-Page Application (SPA).
 * Enables granular section-by-section tracking, virtual pageviews, and custom exam event analytics.
 */

export const GA_MEASUREMENT_ID = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) || 'G-H2Z67KN0ZX';

export const DEFAULT_SITE_TITLE = 'IELTS Studio — Cambridge AI Practice Platform';

export const SKILL_TITLES = {
  writing: 'IELTS Writing Workspace (Examiner AI) | IELTS Studio',
  reading: 'IELTS Reading Workspace (14 Question Types) | IELTS Studio',
  listening: 'IELTS Listening Workspace (Acoustic Evidence) | IELTS Studio',
  speaking: 'IELTS Speaking Studio (1-on-1 AI Examiner) | IELTS Studio',
  about: 'About & VNEconomics Ecosystem | IELTS Studio',
  founder: 'Tran Thanh Tung, MBA — Admin & Founder | IELTS Studio'
};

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
    vocabGrammar: 'Vocab, Grammar & 100 Spelling Demons | IELTS Studio',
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
}
