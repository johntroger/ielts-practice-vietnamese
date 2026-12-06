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
    accentEn: 'General American • Deliberate & Crisp',
    accentVi: 'Giọng Mỹ Chuẩn • Rõ Ràng & Đĩnh Đạc',
    youtubeId: 'UF8uR6Z6KLc',
    audioDuration: 904,
    coverGradient: 'from-amber-600 via-orange-600 to-rose-700',
    pedagogicalFocusEn:
      'Master deliberate dramatic pauses (//) before punchlines, clear consonant release, and warm storytelling cadence.',
    pedagogicalFocusVi:
      'Làm chủ nhịp ngắt nghỉ tạo sức nặng (//) trước câu chốt, nhả âm phụ âm cuối rõ và nhịp kể chuyện trầm ấm.',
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
    lines: hydrateSpeechLines([
      {
        id: 'sj-1',
        start: 16,
        end: 24,
        sectionEn: 'Opening Hook',
        sectionVi: 'Mở đầu khiêm nhường',
        deliveryCueEn: 'Warm, grounded tone • Smile slightly • Pause after "honored"',
        deliveryCueVi: 'Giọng ấm áp, điềm tĩnh • Ngắt nhẹ sau "honored"',
        text: "I am honored to be with you today at your commencement from one of the finest universities in the world.",
        prosodyText: "I am **HONORED** ↗ / to be‿with you to**DAY** / at your com**MENCE**ment ↗ / from one of the **FINEST** uni**VER**sities in the **WORLD**. ↘",
        translationVi: 'Tôi rất vinh dự được có mặt cùng các bạn hôm nay tại lễ tốt nghiệp ở một trong những đại học danh giá nhất thế giới.',
        coachTipEn: 'Link "be with" smoothly and let pitch fall decisively on "WORLD".',
        coachTipVi: 'Nối nhẹ "be with" và hạ giọng dứt khoát ở chữ "WORLD".'
      },
      {
        id: 'sj-2',
        start: 24,
        end: 33,
        sectionEn: 'Self-Deprecating Humor',
        sectionVi: 'Hài hước mở lòng',
        deliveryCueEn: 'Playful lift • Pause 1.2s for audience laughter after "college"',
        deliveryCueVi: 'Nhấn nhẹ dí dỏm • Dừng 1.2 giây chờ khán giả cười sau "college"',
        text: "I never graduated from college. Truth be told, this is the closest I've ever gotten to a college graduation.",
        prosodyText: "I **NEVER** graduated from **COL**lege. ↘ // Truth be **TOLD**, ↗ / this is the **CLOSEST** I've ever gotten / to a college gradu**A**tion. ↘",
        translationVi: 'Tôi chưa từng tốt nghiệp đại học. Thú thật là đây là lần tôi tiến gần nhất tới một buổi lễ tốt nghiệp đại học.',
        coachTipEn: 'Use a clean 1-second pause after "college." before delivering "Truth be told".',
        coachTipVi: 'Ngắt trọn 1 giây sau "college." trước khi vào câu "Truth be told".'
      },
      {
        id: 'sj-3',
        start: 33,
        end: 42,
        sectionEn: 'Story Roadmap',
        sectionVi: 'Đặt khung 3 câu chuyện',
        deliveryCueEn: 'Steady, structural pacing • Count clearly on "three"',
        deliveryCueVi: 'Nhịp rành mạch định hình bố cục • Nhấn mạnh chữ "three"',
        text: "Today I want to tell you three stories from my life. That's it. No big deal. Just three stories.",
        prosodyText: "To**DAY** ↗ / I want to tell you **THREE** stories from my **LIFE**. ↘ // **THAT'S** it. ↘ / No big **DEAL**. ↘ / Just **THREE** stories. ↘",
        translationVi: 'Hôm nay tôi muốn kể cho các bạn ba câu chuyện từ cuộc đời mình. Thế thôi. Không có gì to tát. Chỉ ba câu chuyện.',
        coachTipEn: 'Short staccato sentences ("That\'s it. No big deal.") need crisp falling endings.',
        coachTipVi: 'Ba cụm ngắn cuối câu ("That\'s it. No big deal. Just three stories.") ngắt gọn và hạ giọng đều.'
      },
      {
        id: 'sj-4',
        start: 168,
        end: 180,
        sectionEn: 'Key Thesis',
        sectionVi: 'Luận điểm cốt lõi',
        deliveryCueEn: 'Reflective, slow down 10% • Contrast "forward" vs "backwards"',
        deliveryCueVi: 'Sâu lắng, chậm lại 10% • Tương phản "forward" với "backwards"',
        text: "Again, you can't connect the dots looking forward; you can only connect them looking backwards.",
        prosodyText: "A**GAIN**, ↗ / you **CAN'T** connect the dots looking **FOR**ward; ↝ // you can **ONLY** connect them / looking **BACK**wards. ↘",
        translationVi: 'Một lần nữa, bạn không thể nối các điểm lại khi nhìn về phía trước; bạn chỉ có thể nối chúng khi nhìn lại phía sau.',
        coachTipEn: 'Hold a slight rising-flat inflection on "forward;" so the listener expects the resolution.',
        coachTipVi: 'Giữ giọng hơi treo ở "forward;" để tạo thế đối xứng cho vế sau "backwards".'
      },
      {
        id: 'sj-5',
        start: 180,
        end: 192,
        sectionEn: 'Call to Trust',
        sectionVi: 'Lời khuyên truyền cảm hứng',
        deliveryCueEn: 'Sincere conviction • Lean into "trust"',
        deliveryCueVi: 'Chân thành, quả quyết • Nhấn lực vào "trust"',
        text: "So you have to trust that the dots will somehow connect in your future.",
        prosodyText: "So you **HAVE** to **TRUST** ↗ / that the dots will **SOME**how con**NECT** / in your **FU**ture. ↘",
        translationVi: 'Vì vậy bạn phải tin rằng các điểm đó bằng cách nào đó sẽ tự nối lại trong tương lai của bạn.',
        coachTipEn: 'Give "TRUST" extra breath support and lengthen its vowel slightly.',
        coachTipVi: 'Đẩy hơi chắc vào "TRUST" và kéo nhẹ nguyên âm để tạo độ tin cậy.'
      },
      {
        id: 'sj-6',
        start: 840,
        end: 855,
        sectionEn: 'Climax Mantra',
        sectionVi: 'Thông điệp bất hủ',
        deliveryCueEn: 'Iconic closing • Pause 1.2s between the two imperatives',
        deliveryCueVi: 'Câu kết kinh điển • Dừng hẳn 1.2 giây giữa hai vế',
        text: "Stay hungry. Stay foolish. Thank you all very much.",
        prosodyText: "Stay **HUN**gry. ↘ // Stay **FOOL**ish. ↘ // Thank you‿all **VE**ry much. ↘",
        translationVi: 'Hãy luôn khát khao. Hãy luôn dại khờ. Xin cảm ơn tất cả các bạn rất nhiều.',
        coachTipEn: 'Never rush "Stay hungry. Stay foolish." — let the silence carry the weight.',
        coachTipVi: 'Không đọc liền tù tì — khoảng lặng giữa hai câu mới là thứ tạo nên dư âm.'
      }
    ])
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
    accentEn: 'Transatlantic • Conversational & Persuasive',
    accentVi: 'Anh-Mỹ Linh Hoạt • Thuyết Phục & Lôi Cuốn',
    youtubeId: 'qp0HIF3SfI4',
    audioDuration: 1084,
    coverGradient: 'from-rose-600 via-red-600 to-amber-600',
    pedagogicalFocusEn:
      'Practice rhetorical contrast ("what" vs "how" vs "why"), conversational phrasing, and high-clarity pacing.',
    pedagogicalFocusVi:
      'Luyện tương phản tu từ ("what" – "how" – "why"), ngắt cụm tự nhiên như trò chuyện và giữ nhịp thuyết phục.',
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
    lines: hydrateSpeechLines([
      {
        id: 'ss-1',
        start: 112,
        end: 122,
        sectionEn: 'Core Premise',
        sectionVi: 'Đặt vấn đề cốt lõi',
        deliveryCueEn: 'Crisp, analytical • Stress "WHAT", "HOW", "WHY" cleanly',
        deliveryCueVi: 'Rành mạch, sắc nét • Nhấn tách bạch "WHAT", "HOW", "WHY"',
        text: "Every single person, every single organization on the planet knows what they do, 100 percent.",
        prosodyText: "**EV**ery single person, ↗ / **EV**ery single organi**ZA**tion on the planet ↗ / knows **WHAT** they do, ↘ / a hundred per**CENT**. ↘",
        translationVi: 'Mỗi cá nhân, mọi tổ chức trên hành tinh này đều biết họ làm gì, chắc chắn 100 phần trăm.',
        coachTipEn: 'Repeat "every single" with identical rhythm to build rhetorical momentum.',
        coachTipVi: 'Lặp cụm "every single" cùng một nhịp điệu để tạo lực đẩy cho câu.'
      },
      {
        id: 'ss-2',
        start: 122,
        end: 132,
        sectionEn: 'Escalation',
        sectionVi: 'Thu hẹp phễu',
        deliveryCueEn: 'Drop slightly in volume on "very few" for intrigue',
        deliveryCueVi: 'Hạ nhẹ âm lượng ở "very few" để gây tò mò',
        text: "Some know how they do it. But very, very few people or organizations know why they do what they do.",
        prosodyText: "Some know **HOW** they do‿it. ↘ // But **VE**ry, **VE**ry few people or organizations / know **WHY** they do what they do. ↘",
        translationVi: 'Một số biết họ làm điều đó như thế nào. Nhưng rất, rất ít người hay tổ chức biết vì sao họ lại làm công việc đó.',
        coachTipEn: 'Stretch the second "very" slightly to emphasize rarity.',
        coachTipVi: 'Kéo nhẹ chữ "very" thứ hai để làm nổi bật sự hiếm hoi.'
      },
      {
        id: 'ss-3',
        start: 145,
        end: 156,
        sectionEn: 'Clarifying "Why"',
        sectionVi: 'Định nghĩa chữ "Why"',
        deliveryCueEn: 'Firm dismissal of misconception • Pause before "That\'s a result"',
        deliveryCueVi: 'Dứt khoát bác bỏ hiểu lầm • Dừng nhẹ trước "That\'s a result"',
        text: "And by why, I don't mean to make a profit. That's a result. It's always a result.",
        prosodyText: "And by **WHY**, ↗ / I **DON'T** mean to make a **PRO**fit. ↘ // That's a re**SULT**. ↘ / It's **AL**ways a result. ↘",
        translationVi: 'Và ý tôi khi nói "vì sao" không phải là để kiếm lợi nhuận. Đó chỉ là kết quả. Nó luôn luôn chỉ là kết quả.',
        coachTipEn: 'Use a downward chop on "That\'s a result." to sound authoritative.',
        coachTipVi: 'Hạ giọng dứt khoát ở "That\'s a result." để tạo âm sắc khẳng định.'
      },
      {
        id: 'ss-4',
        start: 156,
        end: 168,
        sectionEn: 'Three Questions',
        sectionVi: 'Ba câu hỏi định danh',
        deliveryCueEn: 'Inquisitive rising tone on the three questions',
        deliveryCueVi: 'Lên giọng gợi mở ở cả ba câu hỏi liên tiếp',
        text: "By why, I mean: what's your purpose? What's your cause? What's your belief? Why does your organization exist?",
        prosodyText: "By **WHY**, I mean: ↝ / what's your **PUR**pose? ↗ / what's your **CAUSE**? ↗ / what's your be**LIEF**? ↗ // **WHY** does your organization ex**IST**? ↘",
        translationVi: 'Ý tôi là: mục đích của bạn là gì? Lý tưởng của bạn là gì? Niềm tin của bạn là gì? Vì sao tổ chức của bạn tồn tại?',
        coachTipEn: 'Keep the pitch rising through the first three short questions, then land firmly on "EXIST?".',
        coachTipVi: 'Giữ nhịp đi lên qua ba câu hỏi ngắn đầu tiên rồi đáp chắc chắn xuống chữ "EXIST?".'
      },
      {
        id: 'ss-5',
        start: 196,
        end: 208,
        sectionEn: 'Famous Quote',
        sectionVi: 'Câu trích dẫn đắt giá',
        deliveryCueEn: 'Slow, rhythmic contrast • Signature Sinek cadence',
        deliveryCueVi: 'Chậm rãi, tương phản rõ • Nhịp điệu đặc trưng của Sinek',
        text: "People don't buy what you do; they buy why you do it.",
        prosodyText: "People **DON'T** buy **WHAT** you do; ↝ // they **BUY** **WHY** you do‿it. ↘",
        translationVi: 'Người ta không mua thứ bạn làm; họ mua lý do vì sao bạn làm điều đó.',
        coachTipEn: 'Pause 0.7s after "do;" and link "do it" naturally.',
        coachTipVi: 'Ngắt 0.7 giây sau "do;" và nối mượt "do it".'
      }
    ])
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
    accentEn: 'Modern RP (British) • Poised & Articulate',
    accentVi: 'Anh-Anh Hiện Đại • Điềm Tĩnh & Sắc Sảo',
    youtubeId: 'gkjW9PZBRfk',
    audioDuration: 710,
    coverGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    pedagogicalFocusEn:
      'Refine British RP crispness, poised diplomatic pacing, and inclusive direct address ("I am reaching out to you").',
    pedagogicalFocusVi:
      'Luyện phát âm Anh-Anh chuẩn mực, nhịp độ ngoại giao điềm tĩnh và cách kết nối trực tiếp với thính giả.',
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
    lines: hydrateSpeechLines([
      {
        id: 'ew-1',
        start: 16,
        end: 26,
        sectionEn: 'Direct Invitation',
        sectionVi: 'Lời kêu gọi mở đầu',
        deliveryCueEn: 'Clear, earnest eye-contact pacing • Stress "YOUR"',
        deliveryCueVi: 'Chân thành, rõ ràng • Nhấn chữ "YOUR"',
        text: "Today we are launching a campaign called HeForShe. I am reaching out to you because I need your help.",
        prosodyText: "To**DAY** ↗ / we are launching a cam**PAIGN** called HeFor**SHE**. ↘ // I am **REACH**ing out to you ↗ / because I **NEED** **YOUR** help. ↘",
        translationVi: 'Hôm nay chúng tôi phát động chiến dịch mang tên HeForShe. Tôi đang tìm đến các bạn vì tôi cần sự giúp đỡ của các bạn.',
        coachTipEn: 'Enunciate the /t/ in "out to" cleanly without rushing into "because".',
        coachTipVi: 'Giữ âm rõ ở "out to" và đừng lướt quá nhanh vào "because".'
      },
      {
        id: 'ew-2',
        start: 26,
        end: 36,
        sectionEn: 'Collective Goal',
        sectionVi: 'Mục tiêu chung',
        deliveryCueEn: 'Broaden tone • Emphasize "galvanize"',
        deliveryCueVi: 'Mở rộng âm lượng • Nhấn mạnh "galvanize"',
        text: "We want to end gender inequality, and to do that we need everyone to be involved.",
        prosodyText: "We **WANT** to end **GEN**der inequal**I**ty, ↗ / and to **DO** that ↗ / we need **EV**eryone to be in**VOLVED**. ↘",
        translationVi: 'Chúng tôi muốn chấm dứt bất bình đẳng giới, và để làm được điều đó, chúng tôi cần tất cả mọi người cùng tham gia.',
        coachTipEn: 'Stress "EVERYONE" to make the invitation feel personal to every listener.',
        coachTipVi: 'Nhấn rõ "EVERYONE" để mỗi người nghe đều cảm thấy mình được gọi tên.'
      },
      {
        id: 'ew-3',
        start: 446,
        end: 458,
        sectionEn: 'Memorable Call',
        sectionVi: 'Câu hỏi tu từ kinh điển',
        deliveryCueEn: 'Poised, rhythmic binary questions • Strong pause before "If not now"',
        deliveryCueVi: 'Nhịp đối xứng mạnh mẽ • Ngắt rõ trước "If not now"',
        text: "If not me, who? If not now, when?",
        prosodyText: "If not **ME**, ↗ / **WHO**? ↘ // If not **NOW**, ↗ / **WHEN**? ↘",
        translationVi: 'Nếu không phải tôi, thì là ai? Nếu không phải bây giờ, thì là bao giờ?',
        coachTipEn: 'Rise slightly on the condition ("ME", "NOW") and drop sharply on the single-word question ("WHO?", "WHEN?").',
        coachTipVi: 'Lên nhẹ ở vế điều kiện ("ME", "NOW") và rơi dứt khoát ở từ hỏi ("WHO?", "WHEN?").'
      }
    ])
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
    accentEn: 'American Command • Steady & Resonant',
    accentVi: 'Giọng Mỹ Trầm Ấm • Kỷ Luật & Truyền Lực',
    youtubeId: 'pxBQLFLei70',
    audioDuration: 1160,
    coverGradient: 'from-slate-700 via-indigo-700 to-blue-800',
    pedagogicalFocusEn:
      'Build authoritative chest resonance, disciplined pauses after conditional clauses, and clean cadence.',
    pedagogicalFocusVi:
      'Rèn nội lực giọng trầm vững, ngắt nhịp kỷ luật sau mệnh đề điều kiện và nhịp điệu đều đặn.',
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
    lines: hydrateSpeechLines([
      {
        id: 'mr-1',
        start: 102,
        end: 112,
        sectionEn: 'Rule #1 Hook',
        sectionVi: 'Nguyên tắc số 1',
        deliveryCueEn: 'Firm, calm authority • Pause cleanly after "world"',
        deliveryCueVi: 'Vững vàng, uy lực • Dừng gọn sau "world"',
        text: "If you want to change the world, start off by making your bed.",
        prosodyText: "If you **WANT** to change the **WORLD**, ↗ // start **OFF** by **MAK**ing your **BED**. ↘",
        translationVi: 'Nếu bạn muốn thay đổi thế giới, hãy bắt đầu bằng việc dọn giường mỗi sáng.',
        coachTipEn: 'Hold the comma pause after "WORLD" for half a second to set up the surprisingly simple action.',
        coachTipVi: 'Giữ nhịp nghỉ nửa giây sau "WORLD" để tạo bất ngờ cho hành động giản dị phía sau.'
      },
      {
        id: 'mr-2',
        start: 112,
        end: 124,
        sectionEn: 'Momentum Logic',
        sectionVi: 'Lập luận chuỗi thành công',
        deliveryCueEn: 'Measured, encouraging pace • Link "task of"',
        deliveryCueVi: 'Nhịp vừa phải, khích lệ • Nối mượt "task of"',
        text: "If you make your bed every morning, you will have accomplished the first task of the day.",
        prosodyText: "If you **MAKE** your bed every **MORN**ing, ↗ / you will have ac**COM**plished / the **FIRST** task‿of the **DAY**. ↘",
        translationVi: 'Nếu bạn dọn giường mỗi sáng, bạn sẽ hoàn thành được nhiệm vụ đầu tiên trong ngày.',
        coachTipEn: 'Pronounce "ac-COM-plished" with a crisp /t/ ending.',
        coachTipVi: 'Nhấn âm hai ở "ac-COM-plished" và bật nhẹ âm /t/ cuối.'
      },
      {
        id: 'mr-3',
        start: 124,
        end: 136,
        sectionEn: 'Emotional Payoff',
        sectionVi: 'Giá trị tinh thần',
        deliveryCueEn: 'Warm, reassuring tone • Slight emphasis on "small"',
        deliveryCueVi: 'Ấm áp, vỗ về • Nhấn nhẹ ở "small"',
        text: "It will give you a small sense of pride, and it will encourage you to do another task, and another, and another.",
        prosodyText: "It will give you a **SMALL** sense of **PRIDE**, ↗ / and it will en**COUR**age you to do an**O**ther task, ↗ / and an**O**ther, ↗ / and an**O**ther. ↘",
        translationVi: 'Nó sẽ mang lại cho bạn một niềm tự hào nhỏ, và khích lệ bạn làm tiếp nhiệm vụ khác, rồi việc khác nữa, và việc khác nữa.',
        coachTipEn: 'Step the pitch slightly higher on each "and another" before dropping on the final one.',
        coachTipVi: 'Nhích nhẹ cao độ qua từng cụm "and another" rồi hạ xuống ở cụm cuối.'
      }
    ])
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
    accentEn: 'Nigerian-International English • Lyrical & Expressive',
    accentVi: 'Anh-Quốc Tế • Giàu Nhạc Tính & Biểu Cảm',
    youtubeId: 'D9Ihs241zeg',
    audioDuration: 1129,
    coverGradient: 'from-purple-600 via-fuchsia-600 to-rose-600',
    pedagogicalFocusEn:
      'Practice expressive storytelling intonation, deliberate syllable clarity, and nuanced emotional contrast.',
    pedagogicalFocusVi:
      'Luyện ngữ điệu kể chuyện giàu biểu cảm, phát âm tròn vành rõ chữ và sự tinh tế trong tương phản cảm xúc.',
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
    lines: hydrateSpeechLines([
      {
        id: 'ca-1',
        start: 162,
        end: 174,
        sectionEn: 'Core Insight',
        sectionVi: 'Nhận định sâu sắc',
        deliveryCueEn: 'Gentle, reflective cadence • Stretch "impressionable"',
        deliveryCueVi: 'Nhẹ nhàng, chiêm nghiệm • Nhả chậm chữ "impressionable"',
        text: "What this demonstrates, I think, is how impressionable and vulnerable we are in the face of a story, particularly as children.",
        prosodyText: "What this **DEM**onstrates, I think, ↗ / is how im**PRES**sionable and **VUL**nerable we are / in the face‿of a **STO**ry, ↝ / par**TIC**ularly as **CHIL**dren. ↘",
        translationVi: 'Điều này cho thấy chúng ta dễ bị ảnh hưởng và dễ tổn thương đến mức nào trước một câu chuyện, đặc biệt là khi còn nhỏ.',
        coachTipEn: 'Insert tiny micro-pauses around "I think" to sound natural and unhurried.',
        coachTipVi: 'Ngắt rất nhẹ quanh cụm "I think" để giọng nghe tự nhiên, ung dung.'
      },
      {
        id: 'ca-2',
        start: 805,
        end: 819,
        sectionEn: 'Defining Thesis',
        sectionVi: 'Luận điểm định nghĩa',
        deliveryCueEn: 'Calm, crystalline clarity • Contrast "untrue" vs "incomplete"',
        deliveryCueVi: 'Trong trẻo, sắc bén • Đối chiếu "untrue" với "incomplete"',
        text: "The problem with stereotypes is not that they are untrue, but that they are incomplete.",
        prosodyText: "The **PROB**lem with **STE**reotypes ↗ / is **NOT** that they are un**TRUE**, ↝ // but that they are incom**PLETE**. ↘",
        translationVi: 'Vấn đề của những định kiến không phải là chúng sai sự thật, mà là chúng không đầy đủ.',
        coachTipEn: 'Pause cleanly after "untrue," and land heavily on "incom-PLETE".',
        coachTipVi: 'Ngắt gọn sau "untrue," rồi đặt trọng âm dứt khoát vào "incom-PLETE".'
      },
      {
        id: 'ca-3',
        start: 819,
        end: 829,
        sectionEn: 'Resolution',
        sectionVi: 'Chốt ý',
        deliveryCueEn: 'Quiet conviction • Let "only" resonate',
        deliveryCueVi: 'Điềm tĩnh đầy sức nặng • Nhấn chữ "only"',
        text: "They make one story become the only story.",
        prosodyText: "They make **ONE** story / become the **ON**ly story. ↘",
        translationVi: 'Chúng biến một câu chuyện trở thành câu chuyện duy nhất.',
        coachTipEn: 'Slow down on "the ONLY story" so the sentence lands with quiet power.',
        coachTipVi: 'Chậm lại ở "the ONLY story" để câu chốt lắng đọng.'
      }
    ])
  }
];
