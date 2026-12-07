/**
 * src/data/speechOratoryData.js
 *
 * Curated Public Speaking & Oratory Teleprompter Bank (/speech).
 * Every speech is paired with an Official YouTube Embed, full timestamped transcript,
 * prosody delivery markup (/ short pause, // dramatic pause, ↗↘↝ pitch, ‿ linking, **stress**),
 * target WPM, and C1/C2 rhetorical vocabulary.
 *
 * Strictly complies with Global English UI Rule (all En fields present & clean).
 */

import { formatSpeechTimestamp } from '../utils/speechOratoryParser.js';
import FULL_TRANSCRIPTS from './speechOratoryFullTranscripts.json';

export const SPEECH_CATEGORIES = [
  {
    id: 'all',
    labelEn: 'All Speeches',
    labelVi: 'Tất Cả Bài Diễn Thuyết',
    badgeColor: 'from-amber-500 to-orange-600'
  },
  {
    id: 'commencement',
    labelEn: 'Commencement',
    labelVi: 'Diễn Văn Tốt Nghiệp',
    badgeColor: 'from-violet-600 to-indigo-600'
  },
  {
    id: 'ted_talk',
    labelEn: 'TED & Ideas',
    labelVi: 'TED & Truyền Cảm Hứng',
    badgeColor: 'from-rose-600 to-red-600'
  },
  {
    id: 'keynote',
    labelEn: 'Leadership & Vision',
    labelVi: 'Lãnh Đạo & Tầm Nhìn',
    badgeColor: 'from-cyan-600 to-blue-600'
  },
  {
    id: 'civic',
    labelEn: 'Civic Oratory',
    labelVi: 'Hùng Biện & Xã Hội',
    badgeColor: 'from-emerald-600 to-teal-600'
  }
];

function hydrateSpeechLines(rawLines = []) {
  return rawLines.map((line, idx) => {
    const start = Number(line.start) || 0;
    const end = Number(line.end) || start + 6;
    const words = String(line.text || '').trim().split(/\s+/).filter(Boolean).length;
    const durationSec = Math.max(1, end - start);
    const computedWpm = line.targetWpm || Math.round((words / durationSec) * 60);
    return {
      ...line,
      id: line.id || `sp-line-${idx + 1}`,
      index: idx,
      start,
      end,
      timestampLabel: formatSpeechTimestamp(start),
      wordCount: words,
      targetWpm: Math.min(210, Math.max(75, computedWpm))
    };
  });
}

export const CURATED_SPEECH_BANK = [
  {
    id: 'speech-steve-jobs-stanford',
    categoryId: 'commencement',
    title: 'Stay Hungry, Stay Foolish — Stanford Commencement',
    titleEn: 'Stay Hungry, Stay Foolish — Stanford Commencement',
    titleVi: 'Stay Hungry, Stay Foolish — Diễn Văn Tại Stanford',
    speaker: 'Steve Jobs',
    eventEn: 'Stanford University Commencement (2005)',
    eventVi: 'Lễ Tốt Nghiệp Đại Học Stanford (2005)',
    bandTarget: '8.0 - 9.0',
    accentGroup: 'us',
    accentEn: 'General American • Deliberate & Crisp',
    accentVi: 'Giọng Mỹ Chuẩn • Rõ Ràng & Đĩnh Đạc',
    youtubeId: 'UF8uR6Z6KLc',
    audioDuration: 904,
    coverGradient: 'from-amber-600 via-orange-600 to-rose-700',
    pedagogicalFocusEn:
      'Master deliberate dramatic pauses (//) before punchlines, clear consonant release, and warm storytelling cadence.',
    pedagogicalFocusVi:
      'Làm chủ nhịp ngắt nghỉ tạo sức nặng (//) trước câu chốt, nhả âm phụ âm cuối rõ và nhịp kể chuyện trầm ấm.',
    chapters: [
      { lineIndex: 0, labelEn: 'Opening', labelVi: 'Mở đầu' },
      { lineIndex: 4, labelEn: '1. Connecting the Dots', labelVi: '1. Nối các điểm' },
      { lineIndex: 42, labelEn: '2. Love & Loss', labelVi: '2. Tình yêu & Mất mát' },
      { lineIndex: 80, labelEn: '3. Death', labelVi: '3. Cái chết' },
      { lineIndex: 122, labelEn: 'Stay Hungry, Stay Foolish', labelVi: 'Stay Hungry, Stay Foolish' }
    ],
    vocabHighlights: [
      {
        phrase: 'connect the dots',
        meaningEn: 'to understand how seemingly unrelated past experiences link together',
        meaningVi: 'xâu chuỗi các sự kiện tưởng chừng rời rạc trong quá khứ',
        example: 'You can only connect the dots looking backwards.'
      },
      {
        phrase: 'drop in on',
        meaningEn: 'to attend or visit casually without formal registration',
        meaningVi: 'dự thính / ghé thăm không chính thức',
        example: 'I decided to drop in on a calligraphy class.'
      },
      {
        phrase: 'follow your intuition',
        meaningEn: 'to trust your inner instinct even without logical proof yet',
        meaningVi: 'tin theo trực giác của bản thân',
        example: 'Have the courage to follow your heart and intuition.'
      }
    ],
    lines: hydrateSpeechLines(FULL_TRANSCRIPTS['speech-steve-jobs-stanford'] || [])
  },
  {
    id: 'speech-simon-sinek-why',
    categoryId: 'ted_talk',
    title: 'How Great Leaders Inspire Action — The Golden Circle',
    titleEn: 'How Great Leaders Inspire Action — The Golden Circle',
    titleVi: 'Cách Nhà Lãnh Đạo Truyền Cảm Hứng — Vòng Tròn Vàng',
    speaker: 'Simon Sinek',
    eventEn: 'TEDxPuget Sound',
    eventVi: 'Diễn đàn TEDxPuget Sound',
    bandTarget: '7.5 - 8.5',
    accentGroup: 'us',
    accentEn: 'Transatlantic • Conversational & Persuasive',
    accentVi: 'Anh-Mỹ Linh Hoạt • Thuyết Phục & Lôi Cuốn',
    youtubeId: 'qp0HIF3SfI4',
    audioDuration: 1084,
    coverGradient: 'from-rose-600 via-red-600 to-amber-600',
    pedagogicalFocusEn:
      'Practice rhetorical contrast ("what" vs "how" vs "why"), conversational phrasing, and high-clarity pacing.',
    pedagogicalFocusVi:
      'Luyện tương phản tu từ ("what" – "how" – "why"), ngắt cụm tự nhiên như trò chuyện và giữ nhịp thuyết phục.',
    chapters: [
      { lineIndex: 0, labelEn: 'The Big Question', labelVi: 'Câu hỏi lớn' },
      { lineIndex: 19, labelEn: 'The Golden Circle', labelVi: 'Vòng Tròn Vàng' },
      { lineIndex: 36, labelEn: 'How Apple Communicates', labelVi: 'Cách Apple truyền thông' },
      { lineIndex: 73, labelEn: 'Biology of Trust', labelVi: 'Sinh học niềm tin' },
      { lineIndex: 94, labelEn: 'The Wright Brothers', labelVi: 'Anh em nhà Wright' }
    ],
    vocabHighlights: [
      {
        phrase: 'the Golden Circle',
        meaningEn: 'a framework explaining why some leaders inspire while others do not',
        meaningVi: 'mô hình Vòng Tròn Vàng (Why - How - What)',
        example: 'Every single inspiring leader thinks from the inside out.'
      },
      {
        phrase: 'inside out',
        meaningEn: 'starting from core purpose before moving to external execution',
        meaningVi: 'từ cốt lõi bên trong ra bên ngoài',
        example: 'Inspired organizations all communicate from the inside out.'
      }
    ],
    lines: hydrateSpeechLines(FULL_TRANSCRIPTS['speech-simon-sinek-why'] || [])
  },
  {
    id: 'speech-emma-watson-un',
    categoryId: 'civic',
    title: 'Gender Equality Is Your Issue Too — HeForShe at the UN',
    titleEn: 'Gender Equality Is Your Issue Too — HeForShe at the UN',
    titleVi: 'Bình Đẳng Giới Cũng Là Vấn Đề Của Bạn — Bài Phát Biểu Tại LHQ',
    speaker: 'Emma Watson',
    eventEn: 'United Nations Headquarters (2014)',
    eventVi: 'Trụ Sở Liên Hợp Quốc (2014)',
    bandTarget: '7.5 - 9.0',
    accentGroup: 'uk',
    accentEn: 'Modern RP (British) • Poised & Articulate',
    accentVi: 'Anh-Anh Hiện Đại • Điềm Tĩnh & Sắc Sảo',
    youtubeId: 'gkjW9PZBRfk',
    audioDuration: 710,
    coverGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    pedagogicalFocusEn:
      'Refine British RP crispness, poised diplomatic pacing, and inclusive direct address ("I am reaching out to you").',
    pedagogicalFocusVi:
      'Luyện phát âm Anh-Anh chuẩn mực, nhịp độ ngoại giao điềm tĩnh và cách kết nối trực tiếp với thính giả.',
    chapters: [
      { lineIndex: 3, labelEn: 'HeForShe Launch', labelVi: 'Khởi động HeForShe' },
      { lineIndex: 25, labelEn: 'Men & Stereotypes', labelVi: 'Nam giới & Định kiến' },
      { lineIndex: 77, labelEn: 'If Not Me, Who?', labelVi: 'Nếu không phải tôi?' }
    ],
    vocabHighlights: [
      {
        phrase: 'reach out to',
        meaningEn: 'to make an effort to communicate and invite participation',
        meaningVi: 'chủ động kết nối, kêu gọi sự chung tay',
        example: 'I am reaching out to you because I need your help.'
      },
      {
        phrase: 'inadvertently',
        meaningEn: 'without intention; accidentally',
        meaningVi: 'một cách vô tình, không chủ ý',
        example: 'Men are also imprisoned by gender stereotypes inadvertently.'
      }
    ],
    lines: hydrateSpeechLines(FULL_TRANSCRIPTS['speech-emma-watson-un'] || [])
  },
  {
    id: 'speech-mcraven-make-bed',
    categoryId: 'commencement',
    title: 'If You Want to Change the World, Start by Making Your Bed',
    titleEn: 'If You Want to Change the World, Start by Making Your Bed',
    titleVi: 'Muốn Thay Đổi Thế Giới, Hãy Bắt Đầu Từ Việc Dọn Giường',
    speaker: 'Admiral William H. McRaven',
    eventEn: 'University of Texas at Austin Commencement (2014)',
    eventVi: 'Lễ Tốt Nghiệp Đại Học Texas (2014)',
    bandTarget: '7.0 - 8.5',
    accentGroup: 'us',
    accentEn: 'American Command • Steady & Resonant',
    accentVi: 'Giọng Mỹ Trầm Ấm • Kỷ Luật & Truyền Lực',
    youtubeId: 'pxBQLFLei70',
    audioDuration: 1160,
    coverGradient: 'from-slate-700 via-indigo-700 to-blue-800',
    pedagogicalFocusEn:
      'Build authoritative chest resonance, disciplined pauses after conditional clauses, and clean cadence.',
    pedagogicalFocusVi:
      'Rèn nội lực giọng trầm vững, ngắt nhịp kỷ luật sau mệnh đề điều kiện và nhịp điệu đều đặn.',
    chapters: [
      { lineIndex: 0, labelEn: 'Opening', labelVi: 'Mở đầu' },
      { lineIndex: 12, labelEn: 'Make Your Bed', labelVi: 'Dọn giường mỗi sáng' },
      { lineIndex: 45, labelEn: 'The Sugar Cookie', labelVi: 'Bài học Sugar Cookie' },
      { lineIndex: 78, labelEn: 'Never Ring the Bell', labelVi: 'Đừng bao giờ rung chuông' }
    ],
    vocabHighlights: [
      {
        phrase: 'accomplish a task',
        meaningEn: 'to successfully complete a duty or piece of work',
        meaningVi: 'hoàn thành một nhiệm vụ',
        example: 'You will have accomplished the first task of the day.'
      },
      {
        phrase: 'reinforce the fact',
        meaningEn: 'to strengthen and confirm an important truth',
        meaningVi: 'củng cố thêm sự thật rằng',
        example: 'Making your bed will also reinforce the fact that little things matter.'
      }
    ],
    lines: hydrateSpeechLines(FULL_TRANSCRIPTS['speech-mcraven-make-bed'] || [])
  },
  {
    id: 'speech-adichie-single-story',
    categoryId: 'ted_talk',
    title: 'The Danger of a Single Story',
    titleEn: 'The Danger of a Single Story',
    titleVi: 'Sự Nguy Hiểm Của Một Câu Chuyện Đơn Nhất',
    speaker: 'Chimamanda Ngozi Adichie',
    eventEn: 'TEDGlobal (2009)',
    eventVi: 'Diễn đàn TEDGlobal (2009)',
    bandTarget: '8.0 - 9.0',
    accentGroup: 'intl',
    accentEn: 'Nigerian-International English • Lyrical & Expressive',
    accentVi: 'Anh-Quốc Tế • Giàu Nhạc Tính & Biểu Cảm',
    youtubeId: 'D9Ihs241zeg',
    audioDuration: 1129,
    coverGradient: 'from-purple-600 via-fuchsia-600 to-rose-600',
    pedagogicalFocusEn:
      'Practice expressive storytelling intonation, deliberate syllable clarity, and nuanced emotional contrast.',
    pedagogicalFocusVi:
      'Luyện ngữ điệu kể chuyện giàu biểu cảm, phát âm tròn vành rõ chữ và sự tinh tế trong tương phản cảm xúc.',
    chapters: [
      { lineIndex: 0, labelEn: 'Childhood Books', labelVi: 'Sách tuổi thơ' },
      { lineIndex: 55, labelEn: 'Single Story of Africa', labelVi: 'Câu chuyện về châu Phi' },
      { lineIndex: 76, labelEn: 'Power & Nkali', labelVi: 'Quyền lực & Nkali' },
      { lineIndex: 135, labelEn: 'Regaining Paradise', labelVi: 'Tìm lại thiên đường' }
    ],
    vocabHighlights: [
      {
        phrase: 'impressionable',
        meaningEn: 'easily influenced because of being young or inexperienced',
        meaningVi: 'dễ bị ảnh hưởng, nhạy cảm',
        example: 'How impressionable and vulnerable we are in the face of a story.'
      },
      {
        phrase: 'stereotype',
        meaningEn: 'a fixed, oversimplified image or idea of a particular group',
        meaningVi: 'định kiến rập khuôn',
        example: 'The problem with stereotypes is not that they are untrue, but that they are incomplete.'
      }
    ],
    lines: hydrateSpeechLines(FULL_TRANSCRIPTS['speech-adichie-single-story'] || [])
  }
];
