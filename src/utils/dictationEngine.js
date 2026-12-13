/**
 * src/utils/dictationEngine.js
 *
 * Pure-function Dictation Evaluation, Smart Word Cloze Generator & Progressive Hint Engine
 * for /dictation (IELTS Dictation Studio).
 *
 * Features:
 * - Full-Sentence Dictation grading via LCS alignment (computeDictationDiff) with
 *   smart contraction & British/American spelling tolerance.
 * - Smart Word Cloze (Gap-Fill) generator with deterministic seeding & difficulty ratios.
 * - Progressive Hint system (Letter Skeleton -> Reveal Next Word -> Full Answer).
 * - Tricky Word extraction for Vocab Notebook & Mistake Review.
 */

import { computeDictationDiff, normalizeWord } from './dictationDiff.js';
import { hashString, createMulberry32 } from './seededRandom.js';

export const DICTATION_MODES = [
  {
    id: 'sentence',
    labelEn: 'Full Sentence',
    labelVi: 'Chép Nguyên Câu',
    descEn: 'Listen to each audio segment and type the complete sentence word-for-word.',
    descVi: 'Nghe từng đoạn audio và chép lại trọn vẹn cả câu từng chữ một.'
  },
  {
    id: 'cloze',
    labelEn: 'Smart Cloze',
    labelVi: 'Điền Từ Khóa',
    descEn: 'Fill in key academic words, numbers, and linked phrases inline.',
    descVi: 'Điền nhanh các từ khóa học thuật, con số và cụm nối âm còn thiếu.'
  }
];

export const CLOZE_DIFFICULTIES = [
  { id: 'easy', labelEn: 'Easy (25%)', labelVi: 'Dễ (25%)', ratio: 0.25 },
  { id: 'medium', labelEn: 'Medium (45%)', labelVi: 'Vừa (45%)', ratio: 0.45 },
  { id: 'hard', labelEn: 'Hard (70%)', labelVi: 'Khó (70%)', ratio: 0.70 }
];

// Common UK/US spelling pairs & contractions treated as equivalent in dictation grading
const SPELLING_EQUIVALENTS = {
  colour: 'color',
  favour: 'favor',
  flavour: 'flavor',
  honour: 'honor',
  humour: 'humor',
  labour: 'labor',
  neighbour: 'neighbor',
  behaviour: 'behavior',
  centre: 'center',
  theatre: 'theater',
  metre: 'meter',
  kilometre: 'kilometer',
  litre: 'liter',
  organise: 'organize',
  organised: 'organized',
  organising: 'organizing',
  organisation: 'organization',
  realise: 'realize',
  realised: 'realized',
  recognise: 'recognize',
  modernise: 'modernize',
  modernised: 'modernized',
  modernisation: 'modernization',
  programme: 'program',
  travelling: 'traveling',
  travelled: 'traveled',
  cancelled: 'canceled',
  modelling: 'modeling',
  catalogue: 'catalog',
  dialogue: 'dialog',
  defence: 'defense',
  licence: 'license',
  practise: 'practice',
  analyse: 'analyze',
  analysed: 'analyzed',
  specialise: 'specialize',
  prioritise: 'prioritize',
  minimise: 'minimize',
  maximise: 'maximize',
  enrol: 'enroll',
  fulfil: 'fulfill',
  grey: 'gray',
  tyre: 'tire',
  cheque: 'check',
  apologise: 'apologize',
  criticise: 'criticize',
  emphasise: 'emphasize',
  summarise: 'summarize',
  utilised: 'utilized',
  utilise: 'utilize',
  // Common spoken number equivalents (0-20)
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20'
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'to', 'in', 'on', 'at', 'of', 'by', 'as', 'is', 'am',
  'are', 'was', 'were', 'be', 'been', 'do', 'so', 'or', 'if', 'it', 'me',
  'my', 'we', 'us', 'he', 'him', 'she', 'her', 'and', 'but', 'for', 'with',
  'that', 'this', 'from', 'they', 'them', 'you', 'your', 'i', 'oh', 'uh', 'um'
]);

/**
 * Canonicalizes a token for fair dictation comparison (UK/US spelling + small numbers + apostrophe strip).
 */
export function canonicalizeDictationWord(word) {
  const norm = normalizeWord(word);
  if (!norm) return '';
  return SPELLING_EQUIVALENTS[norm] || norm;
}

/**
 * Preprocesses a sentence so UK/US & number equivalents align cleanly in computeDictationDiff.
 */
function buildCanonicalSentence(sentence) {
  return String(sentence || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => canonicalizeDictationWord(tok) || tok)
    .join(' ');
}

/**
 * Evaluates a user's full-sentence dictation attempt against the target transcript.
 * Preserves original punctuation/casing in targetDiff while allowing UK/US & number tolerance.
 */
export function evaluateDictationSentence(targetSentence = '', userSentence = '') {
  const targetTokens = String(targetSentence || '').trim().split(/\s+/).filter(Boolean);
  const userTokens = String(userSentence || '').trim().split(/\s+/).filter(Boolean);

  if (targetTokens.length === 0) {
    return {
      targetDiff: [],
      userDiff: [],
      correctCount: 0,
      totalCount: 0,
      accuracy: 100,
      isExactMatch: true,
      missedWords: []
    };
  }

  // Run LCS on canonicalized forms so UK/US spelling & small numbers count as correct
  const canonTarget = buildCanonicalSentence(targetSentence);
  const canonUser = buildCanonicalSentence(userSentence);
  const rawDiff = computeDictationDiff(canonTarget, canonUser);

  // Restore original surface tokens for targetDiff
  const targetDiff = targetTokens.map((origToken, idx) => ({
    text: origToken,
    type: rawDiff.targetDiff[idx]?.type || 'missed'
  }));

  // Restore original surface tokens for userDiff
  let uPtr = 0;
  let tPtr = 0;
  const userDiff = rawDiff.userDiff.map((item) => {
    if (item.type === 'omission') {
      // Find matching target token around tPtr
      while (tPtr < targetTokens.length && targetDiff[tPtr].type === 'correct') {
        tPtr++;
      }
      const orig = targetTokens[tPtr] || item.text;
      tPtr++;
      return { text: orig, type: 'omission' };
    }
    const origUser = userTokens[uPtr] || item.text;
    uPtr++;
    return { text: origUser, type: item.type };
  });

  const missedWords = targetDiff
    .filter((t) => t.type === 'missed')
    .map((t) => t.text.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter((w) => w.length >= 2);

  return {
    targetDiff,
    userDiff,
    correctCount: rawDiff.correctCount,
    totalCount: targetTokens.length,
    accuracy: rawDiff.accuracy,
    isExactMatch: rawDiff.isExactMatch,
    missedWords: Array.from(new Set(missedWords))
  };
}

/**
 * Generates deterministic Smart Word Cloze tokens for a sentence.
 * Prefers content words (nouns, verbs, numbers, >= 4 chars) over stop words.
 * Returns array of { index, text, prefix, core, suffix, isBlank, blankId }
 */
export function buildClozeTokens(sentence = '', difficultyId = 'medium', seedKey = 'default') {
  const rawTokens = String(sentence || '').trim().split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return [];

  const diffObj = CLOZE_DIFFICULTIES.find((d) => d.id === difficultyId) || CLOZE_DIFFICULTIES[1];
  const parsed = rawTokens.map((raw, index) => {
    const match = raw.match(/^([^a-zA-Z0-9]*)([a-zA-Z0-9'’-]+)([^a-zA-Z0-9]*)$/);
    if (!match) {
      return { index, text: raw, prefix: '', core: raw, suffix: '', eligible: false, priority: 0 };
    }
    const [, prefix, core, suffix] = match;
    const norm = normalizeWord(core);
    const isNumber = /\d/.test(core);
    const isStop = STOP_WORDS.has(norm);
    const eligible = norm.length >= 2;
    const priority = isNumber ? 3 : (!isStop && norm.length >= 4 ? 2 : (!isStop ? 1 : 0));
    return { index, text: raw, prefix, core, suffix, eligible, priority };
  });

  const eligibleItems = parsed.filter((p) => p.eligible);
  const targetBlanks = Math.max(1, Math.min(eligibleItems.length, Math.round(rawTokens.length * diffObj.ratio)));

  const rng = createMulberry32(hashString(`${seedKey}:${difficultyId}:${rawTokens.length}`));
  const scored = eligibleItems
    .map((item) => ({
      index: item.index,
      score: item.priority * 10 + rng() * 6
    }))
    .sort((a, b) => b.score - a.score);

  const blankIndexSet = new Set(scored.slice(0, targetBlanks).map((s) => s.index));

  let blankOrder = 0;
  return parsed.map((item) => {
    const isBlank = blankIndexSet.has(item.index);
    return {
      ...item,
      isBlank,
      blankId: isBlank ? `b-${blankOrder++}` : null
    };
  });
}

/**
 * Evaluates a user's Cloze inputs against the generated Cloze tokens.
 */
export function evaluateClozeAttempt(clozeTokens = [], inputsMap = {}) {
  const blanks = clozeTokens.filter((t) => t.isBlank);
  if (blanks.length === 0) {
    return { results: {}, correctCount: 0, totalBlanks: 0, accuracy: 100, missedWords: [] };
  }

  const results = {};
  let correctCount = 0;
  const missedWords = [];

  for (const token of blanks) {
    const userVal = String(inputsMap[token.blankId] || '').trim();
    const isCorrect =
      Boolean(userVal) &&
      canonicalizeDictationWord(userVal) === canonicalizeDictationWord(token.core);
    results[token.blankId] = {
      isCorrect,
      expected: token.core,
      userValue: userVal
    };
    if (isCorrect) {
      correctCount++;
    } else {
      missedWords.push(token.core);
    }
  }

  return {
    results,
    correctCount,
    totalBlanks: blanks.length,
    accuracy: Math.round((correctCount / blanks.length) * 100),
    missedWords: Array.from(new Set(missedWords))
  };
}

/**
 * Builds a progressive letter skeleton hint for a sentence.
 * revealLevel 1: First letter + underscores ("U____________ s_______ m__ ...")
 * revealLevel 2: First 2 letters + underscores
 */
export function buildSentenceHintSkeleton(sentence = '', revealChars = 1) {
  return String(sentence || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const clean = word.replace(/[^a-zA-Z0-9]/g, '');
      if (clean.length <= revealChars) return word;
      return word.slice(0, revealChars) + '•'.repeat(Math.min(6, clean.length - revealChars));
    })
    .join('  ');
}
