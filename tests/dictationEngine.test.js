import { describe, it, expect } from 'vitest';
import {
  evaluateDictationSentence,
  buildClozeTokens,
  evaluateClozeAttempt,
  buildSentenceHintSkeleton
} from '../src/utils/dictationEngine.js';
import { getCoreDictationBank, DICTATION_CHANNELS } from '../src/data/dictationBank.js';

describe('dictationEngine', () => {
  it('grades exact and UK/US or number equivalent sentences at 100%', () => {
    const res = evaluateDictationSentence(
      'The modernised centre has three colour options.',
      'The modernized center has 3 color options.'
    );
    expect(res.accuracy).toBe(100);
    expect(res.missedWords).toEqual([]);
  });

  it('detects missed words accurately', () => {
    const res = evaluateDictationSentence(
      'Undergraduate students may borrow up to eight books.',
      'Undergraduate students may borrow books.'
    );
    expect(res.accuracy).toBeLessThan(100);
    expect(res.missedWords.length).toBeGreaterThan(0);
    expect(res.missedWords).toContain('eight');
  });

  it('generates deterministic Smart Cloze blanks and evaluates them', () => {
    const sentence = 'The local community initiated a rainwater harvesting program to alleviate severe droughts.';
    const tokensA = buildClozeTokens(sentence, 'medium', 'seed-1');
    const tokensB = buildClozeTokens(sentence, 'medium', 'seed-1');
    expect(tokensA).toEqual(tokensB);

    const blanks = tokensA.filter((t) => t.isBlank);
    expect(blanks.length).toBeGreaterThan(0);

    const perfectInputs = {};
    blanks.forEach((b) => { perfectInputs[b.blankId] = b.core; });
    const evalRes = evaluateClozeAttempt(tokensA, perfectInputs);
    expect(evalRes.accuracy).toBe(100);
    expect(evalRes.correctCount).toBe(blanks.length);
  });

  it('builds progressive letter hint skeletons', () => {
    const skeleton = buildSentenceHintSkeleton('Confirm your email address', 1);
    expect(skeleton).toContain('C••••••');
    expect(skeleton).toContain('a••••••');
  });
});

describe('dictationBank', () => {
  it('aggregates all 5 core resource channels with non-empty segments', () => {
    const bank = getCoreDictationBank();
    expect(bank.length).toBeGreaterThan(70);

    const channelIds = DICTATION_CHANNELS.filter((c) => c.id !== 'all').map((c) => c.id);
    for (const chId of channelIds) {
      const items = bank.filter((l) => l.channelId === chId);
      expect(items.length).toBeGreaterThan(0);
      expect(items[0].segments.length).toBeGreaterThan(0);
    }
  });
});
