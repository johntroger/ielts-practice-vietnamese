/**
 * src/utils/grammarFormulaChecker.js
 * Lightweight, 100% offline rule-aware grammar signal analyzer for Grammar Studio Phase 03 (Upgrade Lab).
 * Inspects learner rewrites for concrete IELTS GRA patterns and common traps.
 */

export function analyzeGrammarSignals(grammarItem, userSentence = '', isEn = false) {
  const text = (userSentence || '').trim();
  if (!text) return [];

  const lower = text.toLowerCase();
  const id = grammarItem?.id || '';
  const titleLower = `${grammarItem?.titleEn || ''} ${grammarItem?.title || ''}`.toLowerCase();
  const checks = [];

  // 1. Universal punctuation & sentence completeness checks
  const endsWithPunct = /[.!?]$/.test(text);
  checks.push({
    passed: endsWithPunct,
    label: endsWithPunct
      ? (isEn ? 'Ends with proper terminal punctuation' : 'Có dấu kết câu chuẩn xác')
      : (isEn ? 'Missing terminal punctuation (.)' : 'Thiếu dấu chấm kết câu (.)')
  });

  const startsCapital = /^[A-Z]/.test(text);
  checks.push({
    passed: startsCapital,
    label: startsCapital
      ? (isEn ? 'Starts with a capital letter' : 'Viết hoa đúng chữ cái đầu câu')
      : (isEn ? 'Capitalize the first letter' : 'Cần viết hoa chữ cái đầu câu')
  });

  // 2. Double-conjunction trap guard (Although... but / Because... so)
  if (/\b(although|even though|though)\b.*\bbut\b/i.test(lower)) {
    checks.push({
      passed: false,
      label: isEn ? 'Trap detected: "Although... but" double conjunction' : 'Phát hiện bẫy: lặp cặp "Although... but"'
    });
  }
  if (/\bbecause\b.*\b(so|therefore)\b/i.test(lower)) {
    checks.push({
      passed: false,
      label: isEn ? 'Trap detected: "Because... so" double conjunction' : 'Phát hiện bẫy: lặp cặp "Because... so"'
    });
  }

  // 3. Unit-specific formula signals
  if (id === 'gr-b7-3' || titleLower.includes('not only')) {
    const hasInversion = /\bnot only\s+(does|do|did|can|could|will|would|should|has|have|had|is|are|was|were)\b/i.test(lower);
    checks.push({
      passed: hasInversion,
      label: hasInversion
        ? (isEn ? 'Auxiliary inversion after "Not only" detected' : 'Đã áp dụng đúng đảo trợ động từ sau "Not only"')
        : (isEn ? 'Invert auxiliary right after "Not only" (e.g., Not only does...)' : 'Cần đảo trợ động từ ngay sau "Not only" (vd: Not only does...)')
    });
  } else if (id === 'gr-b7-2' || titleLower.includes('cleft')) {
    const hasCleft = /\b(it is|it was)\b.+\b(that|who)\b/i.test(lower) || /\bwhat\b.+\b(is|was)\b/i.test(lower);
    checks.push({
      passed: hasCleft,
      label: hasCleft
        ? (isEn ? 'Cleft emphasis frame detected' : 'Đã áp dụng đúng khung câu chẻ nhấn mạnh')
        : (isEn ? 'Use "It is ... that ..." or "What ... is ..."' : 'Hãy dùng khung "It is ... that ..." hoặc "What ... is ..."')
    });
  } else if (id === 'gr-b5-2' || id === 'gr-col-u6' || titleLower.includes('comma splice')) {
    const hasFix = /;\s*(however|therefore|moreover|consequently|nevertheless)\s*,/i.test(lower)
      || /,\s*(and|but|so|yet|or|nor)\b/i.test(lower)
      || /\b(although|while|whereas|because|since)\b/i.test(lower);
    checks.push({
      passed: hasFix,
      label: hasFix
        ? (isEn ? 'Valid clause linker / semicolon detected' : 'Đã dùng liên từ hoặc dấu chấm phẩy nối mệnh đề chuẩn')
        : (isEn ? 'Link clauses with ", but/and/so", "; however,", or "Although"' : 'Cần nối 2 mệnh đề bằng ", but/and/so", "; however," hoặc "Although"')
    });
  } else if (id === 'gr-b6-1' || titleLower.includes('concession')) {
    const hasConcession = /\b(although|even though|while|whereas|despite|in spite of)\b/i.test(lower);
    checks.push({
      passed: hasConcession,
      label: hasConcession
        ? (isEn ? 'Concession/contrast marker used' : 'Đã sử dụng liên từ nhượng bộ / tương phản')
        : (isEn ? 'Include "Although", "While", or "Whereas"' : 'Cần dùng "Although", "While" hoặc "Whereas"')
    });
  } else if (id === 'gr-b6-2' || id === 'gr-col-u19' || titleLower.includes('relative')) {
    const hasRelative = /\b(which|who|whose|whom|where|in which)\b/i.test(lower);
    const hasCommaThat = /,\s*that\b/i.test(lower);
    checks.push({
      passed: hasRelative && !hasCommaThat,
      label: hasCommaThat
        ? (isEn ? 'Avoid ", that" — use ", which" after a comma' : 'Không dùng ", that" sau dấu phẩy — hãy đổi thành ", which"')
        : hasRelative
          ? (isEn ? 'Relative pronoun structure detected' : 'Đã sử dụng đại từ quan hệ chuẩn xác')
          : (isEn ? 'Add a relative clause ("which", "who", "whose")' : 'Cần tích hợp mệnh đề quan hệ ("which", "who", "whose")')
    });
  } else if (id === 'gr-b6-3' || id === 'gr-col-u18' || titleLower.includes('passive')) {
    const hasPassive = /\b(is|are|was|were|be|been|being)\s+(\w+\s+)?\w+(ed|en|wn|ht|lt|pt|nt|id|un)\b/i.test(lower);
    checks.push({
      passed: hasPassive,
      label: hasPassive
        ? (isEn ? 'Passive voice pattern (be + V3/ed) detected' : 'Đã áp dụng cấu trúc bị động (be + V3/ed)')
        : (isEn ? 'Apply passive voice (e.g., "is widely argued that" or "should be + V3")' : 'Cần áp dụng bị động (vd: "is widely argued" hoặc "should be + V3")')
    });
  } else if (id === 'gr-b7-1' || id === 'gr-exp-5' || titleLower.includes('participle')) {
    const hasParticiple = /,\s*(thereby|thus)?\s*\w+ing\b/i.test(lower) || /^(having|faced|driven|built|constructed|given)\b/i.test(lower);
    checks.push({
      passed: hasParticiple,
      label: hasParticiple
        ? (isEn ? 'Participle clause structure detected' : 'Đã áp dụng mệnh đề phân từ gọn gàng')
        : (isEn ? 'Use a participle clause (", thereby V-ing" or "Faced with...")' : 'Hãy dùng mệnh đề phân từ (", thereby V-ing" hoặc "Faced with...")')
    });
  } else if (id === 'gr-exp-2') {
    const hasRedundantPrep = /\b(discuss|mention|emphasise|emphasize)\s+(about|on)\b/i.test(lower);
    checks.push({
      passed: !hasRedundantPrep,
      label: !hasRedundantPrep
        ? (isEn ? 'No redundant prepositions after transitive verbs' : 'Không bị thừa giới từ sau ngoại động từ')
        : (isEn ? 'Remove redundant preposition ("discuss about" → "discuss")' : 'Bỏ giới từ thừa ("discuss about" → "discuss")')
    });
  } else if (id === 'gr-exp-8' || titleLower.includes('substitution')) {
    const hasSub = /\b(that of|those of|do so|doing so)\b/i.test(lower);
    checks.push({
      passed: hasSub,
      label: hasSub
        ? (isEn ? 'Substitution ("that of / those of / do so") applied' : 'Đã áp dụng phép thay thế ("that of / those of / do so")')
        : (isEn ? 'Try using "that of", "those of", or "do so"' : 'Thử áp dụng "that of", "those of" hoặc "do so"')
    });
  } else if (id === 'gr-exp-6' || titleLower.includes('subjunctive')) {
    const hasSubj = /\b(imperative|crucial|essential|recommended|high time|wish|if only)\b/i.test(lower);
    checks.push({
      passed: hasSubj,
      label: hasSubj
        ? (isEn ? 'Subjunctive / hypothetical frame detected' : 'Đã áp dụng khung thức giả định / câu ước')
        : (isEn ? 'Use "It is imperative that..." or "It is high time..."' : 'Hãy dùng "It is imperative that..." hoặc "It is high time..."')
    });
  }

  return checks;
}
