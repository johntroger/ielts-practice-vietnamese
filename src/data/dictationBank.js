/**
 * src/data/dictationBank.js
 *
 * Unified Multi-Channel Dictation Resource Adapter for /dictation (IELTS Dictation Studio).
 * Dynamically aggregates ALL existing audio & transcript resources across the platform
 * with ZERO data duplication:
 *
 * 1. 'ielts_listening'  — 49 IELTS Listening Tracks (46 Cloudflare R2 Studio MP3 + 3 Cambridge Full Tests)
 * 2. 'reflex_spelling'  — 52 Curated Dictation & Spelling/Numbers Micro-Drills (R2 Audio + TTS + Phonetic Tips)
 * 3. 'speeches'         — Curated TED Talks, Commencements & Keynotes (YouTube Embeds + Timestamped Transcripts + Sharded Expansion)
 * 4. 'music'            — Multi-Genre Music & US-UK Pop Hits (R2 MP3 / YouTube + Synced Lyrics + Sharded Expansion)
 * 5. 'speaking_dialog'  — IELTS Speaking Part 1/2/3 Shadowing & Real-Life Dialogues (Multi-Accent UK/US/AU TTS)
 *
 * Strictly complies with Global English UI Rule (100% English when isEn === true).
 */

import { INITIAL_LISTENING_TESTS } from './listeningTasks.js';
import { LISTENING_MICRO_DRILLS } from './listeningMicroDrills.js';
import { CURATED_SPEECH_BANK } from './speechOratoryData.js';
import { CANONICAL_MUSIC_BANK } from './musicBank/index.js';
import { SHADOWING_STARTER_TASKS } from './shadowingData.js';
import { CONVERSATION_SCENARIOS } from './conversationData.js';
import { parseTranscriptStringToKaraoke, formatSecondsToTimestamp } from '../utils/transcriptParser.js';

export const DICTATION_CHANNELS = [
  {
    id: 'all',
    labelEn: 'All Channels',
    labelVi: 'Tất Cả Nguồn',
    shortEn: 'All',
    shortVi: 'Tất Cả',
    descEn: 'Unified library across IELTS Listening, Reflex Drills, TED Speeches, Music & Speaking.',
    descVi: 'Kho chép chính tả hợp nhất từ IELTS Listening, Phản xạ số/tên, TED Talks, Âm nhạc & Speaking.',
    accentColor: 'indigo'
  },
  {
    id: 'ielts_listening',
    labelEn: 'IELTS Listening (R2 & Cambridge)',
    labelVi: 'IELTS Listening (MP3 Gốc)',
    shortEn: 'IELTS Tracks',
    shortVi: 'IELTS Audio',
    descEn: '49 authentic IELTS Listening tracks (Cloudflare R2 MP3 & Cambridge Tests) split into replayable sentence clips.',
    descVi: '49 bài nghe IELTS chuẩn (MP3 gốc R2 & Cambridge) được tách tự động từng câu kèm mốc thời gian.',
    accentColor: 'cyan'
  },
  {
    id: 'reflex_spelling',
    labelEn: 'Reflex Dictation & Spelling',
    labelVi: 'Phản Xạ & Đánh Vần Số/Tên',
    shortEn: 'Reflex & Numbers',
    shortVi: 'Phản Xạ & Số',
    descEn: '52 targeted IELTS Band 5.0–8.5 sentence dictation & Part 1 spelling/numbers/dates drills with phonetic tips.',
    descVi: '52 bài chép chính tả 3 cấp độ & phản xạ đánh vần tên riêng, số điện thoại, ngày tháng Part 1.',
    accentColor: 'amber'
  },
  {
    id: 'speeches',
    labelEn: 'TED Talks & Speeches',
    labelVi: 'Diễn Thuyết & TED Talks',
    shortEn: 'Speeches',
    shortVi: 'Diễn Thuyết',
    descEn: 'World-class speeches & TED Talks synced to official YouTube video for natural cadence & C1/C2 dictation.',
    descVi: 'Bài diễn văn & TED Talks kinh điển đồng bộ video YouTube luyện nghe tốc độ tự nhiên C1/C2.',
    accentColor: 'rose'
  },
  {
    id: 'music',
    labelEn: 'Music & US-UK Lyrics',
    labelVi: 'Nghe Nhạc Chép Lời',
    shortEn: 'Music Lyrics',
    shortVi: 'Nhạc US-UK',
    descEn: 'R2 acoustic/indie/jazz tracks & official US-UK hits for relaxed connected-speech & vowel-linking practice.',
    descVi: 'Nhạc tiếng Anh đa thể loại & Hit US-UK luyện bắt nối âm, nuốt âm và ngữ điệu tự nhiên.',
    accentColor: 'violet'
  },
  {
    id: 'speaking_dialog',
    labelEn: 'Speaking & Dialogues (TTS)',
    labelVi: 'Hội Thoại & Speaking (TTS)',
    shortEn: 'Dialogues',
    shortVi: 'Hội Thoại',
    descEn: 'IELTS Speaking Part 1/2/3 & real-life dialogues with selectable British (UK), American (US) & Australian (AU) voices.',
    descVi: 'Hội thoại đời sống & mẫu Speaking Part 1-3 với giọng đọc tùy chọn Anh-Anh, Anh-Mỹ, Anh-Úc.',
    accentColor: 'emerald'
  }
];

/**
 * Splits a long transcript block into crisp dictation sentences (6-28 words)
 * with proportionally interpolated start/end timestamps so every clip is comfortable to transcribe.
 */
function splitBlockIntoDictationSegments(block, baseId) {
  const rawText = String(block.text || '').replace(/\s+/g, ' ').trim();
  if (!rawText) return [];

  // Skip pure narrator track headers like "Track 2." or "One."
  const words = rawText.split(/\s+/).filter(Boolean);
  if (words.length <= 2 && /^(track\s+\d+|one|two|three|four|five|part\s+\d+|section\s+\d+)\.?$/i.test(rawText)) {
    return [];
  }

  const start = Number(block.start) || 0;
  const end = Math.max(start + 2, Number(block.end) || start + Math.max(3, Math.ceil(words.length / 2.4)));
  const totalDuration = end - start;

  // If short enough (<= 26 words), keep as a single clean segment
  if (words.length <= 26) {
    return [{
      id: `${baseId}-0`,
      speaker: block.speaker || 'Speaker',
      text: rawText,
      start,
      end,
      timestampLabel: formatSecondsToTimestamp(start),
      wordCount: words.length
    }];
  }

  // Split by sentence boundaries (. ? !)
  const rawSentences = rawText.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [rawText];
  const merged = [];
  for (const s of rawSentences) {
    const clean = s.trim();
    if (!clean) continue;
    const wCount = clean.split(/\s+/).filter(Boolean).length;
    if (merged.length > 0 && wCount < 5 && (merged[merged.length - 1].split(/\s+/).length + wCount) <= 26) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${clean}`;
    } else {
      merged.push(clean);
    }
  }

  const totalChars = merged.reduce((sum, s) => sum + s.length, 0) || 1;
  let cursor = start;

  return merged.map((sentence, idx) => {
    const segDuration = Math.max(2, (sentence.length / totalChars) * totalDuration);
    const segStart = Number(cursor.toFixed(1));
    const segEnd = idx === merged.length - 1 ? end : Number(Math.min(end, cursor + segDuration).toFixed(1));
    cursor = segEnd;
    const wCount = sentence.split(/\s+/).filter(Boolean).length;
    return {
      id: `${baseId}-${idx}`,
      speaker: block.speaker || 'Speaker',
      text: sentence,
      start: segStart,
      end: Math.max(segStart + 1.5, segEnd),
      timestampLabel: formatSecondsToTimestamp(segStart),
      wordCount: wCount
    };
  });
}

/**
 * 1. Build IELTS Listening Tracks lessons from INITIAL_LISTENING_TESTS
 */
function buildIeltsListeningLessons() {
  const lessons = [];

  for (const test of INITIAL_LISTENING_TESTS || []) {
    if (!test || !Array.isArray(test.parts) || test.parts.length === 0) continue;

    // For multi-part Cambridge full tests, create 1 focused lesson per part so each lesson is bite-sized
    const isMultiPart = test.parts.length > 1;

    test.parts.forEach((part, pIdx) => {
      if (!part?.transcript || typeof part.transcript !== 'string') return;
      const blocks = parseTranscriptStringToKaraoke(
        part.transcript,
        part.audioTimestampEnd || null,
        part.speakers?.[0]?.name || 'Speaker'
      );

      const segments = [];
      blocks.forEach((blk, bIdx) => {
        const subSegs = splitBlockIntoDictationSegments(blk, `${test.id}-p${pIdx}-b${bIdx}`);
        segments.push(...subSegs);
      });

      if (segments.length === 0) return;

      const totalWords = segments.reduce((sum, s) => sum + s.wordCount, 0);
      const isR2 = String(test.audioUrl || '').includes('r2.dev');
      const bandTarget = test.isCambridge
        ? (part.partNumber >= 3 ? '7.0 - 8.5' : '5.5 - 7.0')
        : '6.0 - 7.5';
      const level = bandTarget.startsWith('7.') ? 'advanced' : (bandTarget.startsWith('5.') ? 'basic' : 'intermediate');

      const cleanTitleEn = isMultiPart
        ? `${test.title} — ${part.title || `Part ${part.partNumber || pIdx + 1}`}`
        : (test.titleEn || test.title);

      lessons.push({
        id: isMultiPart ? `dict-ielts-${test.id}-p${part.partNumber || pIdx + 1}` : `dict-ielts-${test.id}`,
        channelId: 'ielts_listening',
        engineType: 'audio', // HTML5 Audio via useAudioEngine
        audioUrl: test.audioUrl || '',
        fallbackAudioUrl: test.fallbackAudioUrl || '',
        titleEn: cleanTitleEn,
        titleVi: cleanTitleEn,
        subtitleEn: part.context || `${segments.length} sentences • ${isR2 ? 'Cloudflare R2 Studio Audio' : 'Cambridge Authentic Audio'}`,
        subtitleVi: part.context || `${segments.length} câu nghe chép • ${isR2 ? 'Audio MP3 Gốc R2' : 'Audio Đề Cambridge'}`,
        badgeEn: isR2 ? 'R2 MP3' : 'Cambridge MP3',
        badgeVi: isR2 ? 'R2 MP3' : 'Cambridge MP3',
        bandTarget,
        level,
        accentEn: part.speakers?.[0]?.accent || 'British / International',
        accentVi: part.speakers?.[0]?.accent || 'Anh - Anh / Quốc tế',
        totalWords,
        segments
      });
    });
  }

  return lessons;
}

/**
 * 2. Build Reflex Dictation & Spelling Packs from LISTENING_MICRO_DRILLS
 * Groups the 34 dictation drills & 18 spelling drills into structured progressive packs.
 */
function buildReflexDrillLessons() {
  const dictationItems = (LISTENING_MICRO_DRILLS || []).filter((d) => d.type === 'listening-dictation');
  const spellingItems = (LISTENING_MICRO_DRILLS || []).filter((d) => d.type === 'listening-spelling');

  const lessons = [];

  const packConfigs = [
    {
      id: 'dict-reflex-basic',
      level: 'basic',
      bandTarget: '5.0 - 6.0',
      titleEn: 'IELTS Reflex Dictation — Level 1 (Foundation & Daily Life)',
      titleVi: 'Chép Chính Tả Phản Xạ — Cấp 1 (Nền Tảng & Đời Sống)',
      subtitleEn: 'Clear everyday & campus sentences with linking and plural-ending phonetic tips.',
      subtitleVi: 'Các câu giao tiếp & học đường rõ ràng kèm mẹo bắt nối âm và âm đuôi số nhiều.',
      items: dictationItems.filter((d) => d.level === 'basic')
    },
    {
      id: 'dict-reflex-intermediate',
      level: 'intermediate',
      bandTarget: '6.5 - 7.5',
      titleEn: 'IELTS Reflex Dictation — Level 2 (Exam Combat & Tutorials)',
      titleVi: 'Chép Chính Tả Phản Xạ — Cấp 2 (Thực Chiến & Thảo Luận)',
      subtitleEn: 'Mid-length IELTS Part 2 & Part 3 sentences testing elision, reductions & academic collocations.',
      subtitleVi: 'Câu chuẩn IELTS Part 2 & 3 rèn khả năng bắt nuốt âm, nối âm và cụm từ học thuật.',
      items: dictationItems.filter((d) => d.level === 'intermediate')
    },
    {
      id: 'dict-reflex-advanced',
      level: 'advanced',
      bandTarget: '7.5 - 9.0',
      titleEn: 'IELTS Reflex Dictation — Level 3 (Academic Lectures Part 4)',
      titleVi: 'Chép Chính Tả Phản Xạ — Cấp 3 (Bài Giảng Học Thuật Part 4)',
      subtitleEn: 'Dense university lecture sentences with C1/C2 terminology and complex subordinate clauses.',
      subtitleVi: 'Câu bài giảng đại học chuyên sâu chứa thuật ngữ C1/C2 và mệnh đề phức.',
      items: dictationItems.filter((d) => d.level === 'advanced' || (!['basic', 'intermediate'].includes(d.level)))
    }
  ];

  for (const pack of packConfigs) {
    if (!pack.items.length) continue;
    const segments = pack.items.map((item, idx) => {
      const text = String(item.targetTranscript || item.audioText || item.ttsText || '').trim();
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      return {
        id: item.id || `${pack.id}-${idx}`,
        speaker: item.categoryEn || item.category || 'Examiner',
        text,
        audioUrl: item.audioUrl || '',
        start: Number(item.clipStart) || 0,
        end: Number(item.clipEnd) || 0,
        tipEn: item.audioClipTipEn || item.audioClipTip || '',
        tipVi: item.audioClipTip || item.audioClipTipEn || '',
        titleEn: item.titleEn || item.title || '',
        titleVi: item.title || item.titleEn || '',
        wordCount
      };
    });

    lessons.push({
      id: pack.id,
      channelId: 'reflex_spelling',
      engineType: 'hybrid', // Uses segment.audioUrl if present, otherwise Web Speech TTS
      titleEn: pack.titleEn,
      titleVi: pack.titleVi,
      subtitleEn: pack.subtitleEn,
      subtitleVi: pack.subtitleVi,
      badgeEn: `${segments.length} Drills`,
      badgeVi: `${segments.length} Câu`,
      bandTarget: pack.bandTarget,
      level: pack.level,
      accentEn: 'British / Multi-Accent',
      accentVi: 'Anh - Anh / Đa giọng',
      totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
      segments
    });
  }

  // Spelling & Numbers Blitz Pack (Part 1 IELTS Form Completion)
  if (spellingItems.length > 0) {
    const segments = spellingItems.map((item, idx) => {
      const target = String(item.correctAnswer || item.targetTranscript || '').trim();
      const spoken = String(item.audioText || item.ttsText || target).trim();
      return {
        id: item.id || `spell-${idx}`,
        speaker: item.categoryEn || item.category || 'Part 1 Form',
        text: target,
        spokenText: spoken,
        audioUrl: item.audioUrl || '',
        start: Number(item.clipStart) || 0,
        end: Number(item.clipEnd) || 0,
        tipEn: item.explanationEn || item.hintEn || item.explanation || '',
        tipVi: item.explanation || item.hint || '',
        titleEn: item.titleEn || item.title || '',
        titleVi: item.title || item.titleEn || '',
        wordCount: target.split(/\s+/).filter(Boolean).length,
        isSpellingTarget: true
      };
    });

    lessons.push({
      id: 'dict-reflex-spelling-blitz',
      channelId: 'reflex_spelling',
      engineType: 'hybrid',
      titleEn: 'IELTS Part 1 Blitz: Names, Postcodes, Phone Numbers & Dates',
      titleVi: 'Phản Xạ Part 1: Đánh Vần Tên Riêng, Mã Bưu Điện, Số & Ngày',
      subtitleEn: 'Listen to the full spoken sentence and type the exact target name, code, price, or date.',
      subtitleVi: 'Nghe câu thoại hoàn chỉnh và gõ chính xác tên riêng, mã số, giá tiền hoặc ngày tháng mục tiêu.',
      badgeEn: 'Part 1 Blitz',
      badgeVi: 'Phản Xạ Part 1',
      bandTarget: '5.5 - 7.5',
      level: 'basic',
      accentEn: 'British (en-GB)',
      accentVi: 'Anh - Anh (en-GB)',
      totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
      segments
    });
  }

  return lessons;
}

/**
 * 3. Build TED Talks & Speeches lessons from CURATED_SPEECH_BANK (or hydrated shard speeches)
 */
export function adaptSpeechToDictationLesson(speech) {
  if (!speech || !speech.youtubeId) return null;
  const rawLines = Array.isArray(speech.lines) ? speech.lines : [];
  const segments = rawLines
    .filter((l) => l && String(l.text || '').trim().length > 0)
    .map((line, idx) => {
      const text = String(line.text || '').replace(/\s+/g, ' ').trim();
      const start = Number(line.start) || 0;
      const end = Math.max(start + 2, Number(line.end) || start + 6);
      return {
        id: line.id || `${speech.id}-l${idx}`,
        speaker: speech.speaker || 'Speaker',
        text,
        start,
        end,
        timestampLabel: formatSecondsToTimestamp(start),
        wordCount: text.split(/\s+/).filter(Boolean).length,
        tipEn: line.deliveryNoteEn || '',
        tipVi: line.deliveryNoteVi || ''
      };
    });

  return {
    id: `dict-speech-${speech.id}`,
    rawId: speech.id,
    channelId: 'speeches',
    engineType: 'youtube',
    youtubeId: speech.youtubeId,
    titleEn: `${speech.speaker ? `${speech.speaker}: ` : ''}${speech.titleEn || speech.title}`,
    titleVi: `${speech.speaker ? `${speech.speaker}: ` : ''}${speech.titleVi || speech.titleEn || speech.title}`,
    subtitleEn: speech.eventEn || speech.pedagogicalFocusEn || 'Official YouTube Speech',
    subtitleVi: speech.eventVi || speech.pedagogicalFocusVi || 'Diễn thuyết YouTube chính thức',
    badgeEn: 'YouTube Video',
    badgeVi: 'Video YouTube',
    bandTarget: speech.bandTarget || '7.5 - 9.0',
    level: 'advanced',
    accentEn: speech.accentEn || 'Natural Oratory',
    accentVi: speech.accentVi || 'Hùng biện tự nhiên',
    totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
    segments,
    _isShardPlaceholder: Boolean(speech._isShardPlaceholder),
    _shardIndex: speech._shardIndex
  };
}

/**
 * 4. Build Music & Lyrics lessons from CANONICAL_MUSIC_BANK (or hydrated shard songs)
 */
export function adaptMusicToDictationLesson(track) {
  if (!track) return null;
  const isYouTube = Boolean(track.youtubeId && !track.audioUrl);
  const rawLines = Array.isArray(track.lines) ? track.lines : [];
  const segments = rawLines
    .filter((l) => l && !l.isInstrumental && String(l.text || '').trim().length > 0)
    .map((line, idx) => {
      const text = String(line.text || '').replace(/\s+/g, ' ').trim();
      const start = Number(line.start) || 0;
      const end = Math.max(start + 2, Number(line.end) || start + 5);
      return {
        id: line.id || `${track.id}-m${idx}`,
        speaker: track.artist || 'Vocals',
        text,
        start,
        end,
        timestampLabel: formatSecondsToTimestamp(start),
        wordCount: text.split(/\s+/).filter(Boolean).length,
        tipEn: line.phoneticNoteEn || '',
        tipVi: line.phoneticNoteVi || ''
      };
    });

  return {
    id: `dict-music-${track.id}`,
    rawId: track.id,
    channelId: 'music',
    engineType: isYouTube ? 'youtube' : 'audio',
    audioUrl: track.audioUrl || '',
    fallbackAudioUrl: track.fallbackAudioUrl || '',
    youtubeId: track.youtubeId || '',
    titleEn: `${track.titleEn || track.title}${track.artist ? ` — ${track.artist}` : ''}`,
    titleVi: `${track.titleVi || track.titleEn || track.title}${track.artist ? ` — ${track.artist}` : ''}`,
    subtitleEn: track.subtitleEn || track.pedagogicalFocusEn || `${track.bpm || 95} BPM • Connected Speech`,
    subtitleVi: track.subtitleVi || track.pedagogicalFocusVi || `${track.bpm || 95} BPM • Luyện nối âm qua nhạc`,
    badgeEn: isYouTube ? 'US-UK YouTube' : 'R2 Music MP3',
    badgeVi: isYouTube ? 'Hit YouTube' : 'Nhạc MP3 R2',
    bandTarget: track.bandTarget || '5.5 - 7.5',
    level: 'intermediate',
    accentEn: track.accentEn || 'Natural Vocals',
    accentVi: track.accentVi || 'Giọng hát tự nhiên',
    totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
    segments,
    _isShardPlaceholder: Boolean(track._isShardPlaceholder),
    _shardIndex: track._shardIndex
  };
}

/**
 * 5. Build Speaking & Real-Life Dialogue lessons from SHADOWING_STARTER_TASKS & CONVERSATION_SCENARIOS
 */
function buildSpeakingDialogLessons() {
  const lessons = [];

  for (const scenario of CONVERSATION_SCENARIOS || []) {
    if (!scenario || !Array.isArray(scenario.turns) || scenario.turns.length === 0) continue;
    const segments = scenario.turns.map((turn, idx) => {
      const roleObj = scenario.roles?.[turn.speaker];
      const text = String(turn.text || '').trim();
      return {
        id: `${scenario.id}-${turn.id || idx}`,
        speaker: roleObj?.nameEn || `Speaker ${turn.speaker}`,
        text,
        tipEn: turn.mouthTipEn || turn.meaningEn || '',
        tipVi: turn.mouthTipVi || turn.meaningVi || '',
        wordCount: text.split(/\s+/).filter(Boolean).length
      };
    });

    const bandNum = parseFloat(scenario.bandLevel) || 6.0;
    lessons.push({
      id: `dict-conv-${scenario.id}`,
      channelId: 'speaking_dialog',
      engineType: 'tts',
      titleEn: `Dialogue: ${scenario.titleEn}`,
      titleVi: `Hội Thoại: ${scenario.titleVi || scenario.titleEn}`,
      subtitleEn: scenario.contextEn || 'Real-life conversational turns with multi-accent TTS.',
      subtitleVi: scenario.contextVi || 'Hội thoại giao tiếp thực tế với giọng đọc UK/US/AU.',
      badgeEn: 'Multi-Accent TTS',
      badgeVi: 'Giọng UK/US/AU',
      bandTarget: `Band ${scenario.bandLevel || '6.0'}`,
      level: bandNum >= 7.0 ? 'advanced' : (bandNum <= 5.5 ? 'basic' : 'intermediate'),
      accentEn: 'UK / US / AU Selectable',
      accentVi: 'Tùy chọn Anh / Mỹ / Úc',
      totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
      segments
    });
  }

  for (const task of SHADOWING_STARTER_TASKS || []) {
    if (!task || !Array.isArray(task.segments) || task.segments.length === 0) continue;
    const segments = [];
    task.segments.forEach((seg, sIdx) => {
      const rawText = String(seg.text || '').trim();
      if (!rawText) return;
      // Split paragraphs into crisp dictation sentences
      const sentences = rawText.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [rawText];
      sentences.forEach((sent, jIdx) => {
        const clean = sent.trim();
        if (!clean || clean.split(/\s+/).length < 3) return;
        segments.push({
          id: `${task.id}-${sIdx}-${jIdx}`,
          speaker: seg.phaseLabelEn || 'Candidate Sample',
          text: clean,
          tipEn: seg.focusTipEn || '',
          tipVi: seg.focusTipVi || '',
          wordCount: clean.split(/\s+/).filter(Boolean).length
        });
      });
    });

    if (segments.length === 0) continue;
    const bandNum = parseFloat(task.bandLevel) || 7.0;
    lessons.push({
      id: `dict-shad-${task.id}`,
      channelId: 'speaking_dialog',
      engineType: 'tts',
      titleEn: `Speaking Sample: ${task.titleEn}`,
      titleVi: `Mẫu Speaking: ${task.titleVi || task.titleEn}`,
      subtitleEn: task.promptEn || 'High-band IELTS Speaking model answer split into sentences.',
      subtitleVi: task.promptVi || 'Bài mẫu IELTS Speaking band cao tách từng câu để nghe chép.',
      badgeEn: 'Speaking TTS',
      badgeVi: 'Mẫu Speaking',
      bandTarget: `Band ${task.bandLevel || '7.0'}`,
      level: bandNum >= 7.5 ? 'advanced' : 'intermediate',
      accentEn: 'UK / US / AU Selectable',
      accentVi: 'Tùy chọn Anh / Mỹ / Úc',
      totalWords: segments.reduce((s, x) => s + x.wordCount, 0),
      segments
    });
  }

  return lessons;
}

let cachedCoreBank = null;

/**
 * Returns the complete initial dictation bank (~100+ instant lessons) synchronously.
 * Additional sharded TED speeches & US-UK songs can be merged lazily when the studio opens.
 */
export function getCoreDictationBank() {
  if (cachedCoreBank) return cachedCoreBank;

  const ieltsLessons = buildIeltsListeningLessons();
  const reflexLessons = buildReflexDrillLessons();
  const speechLessons = (CURATED_SPEECH_BANK || []).map(adaptSpeechToDictationLesson).filter(Boolean);
  const musicLessons = (CANONICAL_MUSIC_BANK || []).map(adaptMusicToDictationLesson).filter(Boolean);
  const speakingLessons = buildSpeakingDialogLessons();

  cachedCoreBank = [
    ...reflexLessons,
    ...ieltsLessons,
    ...speechLessons,
    ...musicLessons,
    ...speakingLessons
  ];
  return cachedCoreBank;
}
