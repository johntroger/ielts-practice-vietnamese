/**
 * src/utils/speechOratoryParser.js
 *
 * Parses prosody-annotated speech lines into structured visual tokens
 * for the /speech Oratory Teleprompter Studio.
 *
 * Supported inline markup:
 *  - **WORD** : Nuclear stress / Power Word
 *  - /        : Short breath pause (Thought Group boundary)
 *  - //       : Dramatic pause (Emphasis / Transition)
 *  - ↗        : Rising intonation (open list, question, build-up)
 *  - ↘        : Falling intonation (decisive statement, conclusion)
 *  - ↝        : Sustained / contrastive pitch inflection
 *  - ‿        : Connected speech / consonant-vowel linking
 */

export function parseSpeechProsodyTokens(prosodyText = '', fallbackText = '') {
  const source = String(prosodyText || fallbackText || '').trim();
  if (!source) return [];

  // Split by whitespace while keeping **multi word** or **single** intact
  const rawParts = source.split(/\s+/).filter(Boolean);
  const tokens = [];

  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];

    if (part === '//') {
      tokens.push({ type: 'pause_long', value: '//' });
      continue;
    }
    if (part === '/') {
      tokens.push({ type: 'pause_short', value: '/' });
      continue;
    }
    if (part === '↗') {
      tokens.push({ type: 'pitch_up', value: '↗' });
      continue;
    }
    if (part === '↘') {
      tokens.push({ type: 'pitch_down', value: '↘' });
      continue;
    }
    if (part === '↝') {
      tokens.push({ type: 'pitch_wave', value: '↝' });
      continue;
    }

    // Check if token has trailing pitch arrow attached (e.g. "hungry.↘" or "now,↗")
    let working = part;
    let trailingPitch = null;
    if (working.endsWith('↗')) {
      trailingPitch = { type: 'pitch_up', value: '↗' };
      working = working.slice(0, -1);
    } else if (working.endsWith('↘')) {
      trailingPitch = { type: 'pitch_down', value: '↘' };
      working = working.slice(0, -1);
    } else if (working.endsWith('↝')) {
      trailingPitch = { type: 'pitch_wave', value: '↝' };
      working = working.slice(0, -1);
    }

    // Check for **POWER** word (may have trailing punctuation like **FOOLISH**.)
    const stressMatch = working.match(/^\*\*([^*]+)\*\*([.,!?;:]*)$/);
    if (stressMatch) {
      tokens.push({
        type: 'stress',
        value: stressMatch[1],
        punct: stressMatch[2] || ''
      });
    } else if (working.includes('‿')) {
      const subParts = working.split('‿');
      subParts.forEach((sub, subIdx) => {
        if (sub) {
          tokens.push({ type: 'word', value: sub });
        }
        if (subIdx < subParts.length - 1) {
          tokens.push({ type: 'link', value: '‿' });
        }
      });
    } else if (working) {
      tokens.push({ type: 'word', value: working });
    }

    if (trailingPitch) {
      tokens.push(trailingPitch);
    }
  }

  return tokens;
}

export function formatSpeechTimestamp(seconds = 0) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
