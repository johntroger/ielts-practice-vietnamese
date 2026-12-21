/**
 * Curated Idioms & Proverbs dataset for the Vocab Vault's Idioms tab (/idiom).
 * Two distinct types:
 *  1. 'en-to-vi': Authentic English idioms translated & explained in Vietnamese
 *  2. 'vi-to-en': Vietnamese idioms & proverbs rendered into natural English (+ literal context)
 */

import { EXTENDED_ENGLISH_IDIOMS, EXTENDED_VIETNAMESE_PROVERBS_EN } from './idiomsExtendedData.js';
import { EN_IDIOMS_BATCH_1 } from './idioms/enIdiomsBatch1.js';
import { EN_IDIOMS_BATCH_2 } from './idioms/enIdiomsBatch2.js';
import { EN_IDIOMS_BATCH_3 } from './idioms/enIdiomsBatch3.js';
import { VI_PROVERBS_BATCH_1 } from './idioms/viProverbsBatch1.js';
import { VI_PROVERBS_BATCH_2 } from './idioms/viProverbsBatch2.js';

const defaultEnNoteVi = (ielts) =>
  ielts
    ? 'Thành ngữ phổ biến, dùng tự nhiên trong IELTS Speaking và giao tiếp hằng ngày; tránh lạm dụng trong Writing học thuật.'
    : 'Thành ngữ thân mật (informal) thường gặp trong hội thoại bản xứ và phim ảnh.';

const defaultEnNoteEn = (ielts) =>
  ielts
    ? 'Popular native idiom; natural for IELTS Speaking and everyday conversation. Avoid overusing in formal Writing Task 2.'
    : 'Informal spoken idiom commonly heard in native conversation and media.';

const defaultViNoteVi =
  'Tục ngữ / thành ngữ Việt Nam chuyển ngữ sang tiếng Anh tự nhiên kèm nghĩa gốc để chia sẻ văn hóa trong IELTS Speaking.';

const defaultViNoteEn =
  'Vietnamese proverb/idiom rendered into natural English alongside its literal imagery for cultural storytelling in Speaking.';

function expandEnTuples(tuples, prefix) {
  return tuples.map((t, i) => {
    const [idiomEn, meaningVi, meaningEn, example, category, ielts, noteVi, noteEn] = t;
    const isIelts = Boolean(ielts);
    return {
      id: `${prefix}-${i + 1}`,
      type: 'en-to-vi',
      category,
      ielts: isIelts,
      idiomEn,
      meaningVi,
      meaningEn,
      noteVi: noteVi || defaultEnNoteVi(isIelts),
      noteEn: noteEn || defaultEnNoteEn(isIelts),
      example
    };
  });
}

function expandViTuples(tuples, prefix) {
  return tuples.map((t, i) => {
    const [proverbVi, englishTranslation, literalEn, meaningVi, meaningEn, example, category, ielts, noteVi, noteEn] = t;
    const isIelts = Boolean(ielts);
    return {
      id: `${prefix}-${i + 1}`,
      type: 'vi-to-en',
      category,
      ielts: isIelts,
      proverbVi,
      englishTranslation,
      literalEn,
      meaningVi,
      meaningEn,
      noteVi: noteVi || defaultViNoteVi,
      noteEn: noteEn || defaultViNoteEn,
      example
    };
  });
}

export const IDIOM_CATEGORIES = [
  { id: 'all', en: 'All topics', vi: 'Tất cả chủ đề' },
  { id: 'work', en: 'Work & Study', vi: 'Học tập & Công việc' },
  { id: 'life', en: 'Life & Wisdom', vi: 'Cuộc sống & Triết lý' },
  { id: 'people', en: 'People & Social', vi: 'Giao tiếp & Con người' },
  { id: 'emotion', en: 'Emotions & Mindset', vi: 'Cảm xúc & Tâm lý' }
];

const CORE_ENGLISH_IDIOMS = [
  {
    id: 'en-1',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'A blessing in disguise',
    meaningVi: 'Trong cái rủi có cái may',
    meaningEn: 'A misfortune that unexpectedly results in something good',
    noteVi: 'Thành ngữ Anh–Mỹ chuẩn, rất tự nhiên khi kể trải nghiệm IELTS Speaking Part 2.',
    noteEn: 'Natural native idiom; great for IELTS Speaking Part 2 storytelling.',
    example: 'Missing that flight turned out to be a blessing in disguise because I met my future co-founder at the gate.'
  },
  {
    id: 'en-2',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Break the ice',
    meaningVi: 'Phá vỡ bầu không khí ngượng ngùng ban đầu',
    meaningEn: 'To do or say something to relieve tension and start conversation',
    noteVi: 'Dùng nhiều trong giao tiếp, hội thảo và Speaking về kết bạn/làm việc nhóm.',
    noteEn: 'Widely used in social and workplace contexts; safe for IELTS Speaking.',
    example: 'The host told a quick joke to break the ice before the workshop began.'
  },
  {
    id: 'en-3',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Once in a blue moon',
    meaningVi: 'Hiếm khi, năm thì mười họa',
    meaningEn: 'Very rarely; almost never',
    noteVi: 'Thay thế ấn tượng cho "very rarely" trong IELTS Speaking Part 1.',
    noteEn: 'Strong Band 7+ alternative to "very rarely" in IELTS Speaking Part 1.',
    example: 'I only eat fast food once in a blue moon since I started cooking at home.'
  },
  {
    id: 'en-4',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Burn the midnight oil',
    meaningVi: 'Thức khuya học tập hoặc làm việc cật lực',
    meaningEn: 'To work or study late into the night',
    noteVi: 'Rất hợp chủ đề thi cử, deadline và thói quen học tập.',
    noteEn: 'Ideal for topics about exams, deadlines, and study habits.',
    example: 'She had to burn the midnight oil for a week to finish her dissertation.'
  },
  {
    id: 'en-5',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Hit the nail on the head',
    meaningVi: 'Nói trúng phóc, đánh trúng trọng tâm vấn đề',
    meaningEn: 'To describe or identify a problem or situation with exact accuracy',
    noteVi: 'Hợp khi đồng tình với một nhận định trong Speaking Part 3.',
    noteEn: 'Great for agreeing with an idea in IELTS Speaking Part 3.',
    example: 'You hit the nail on the head—poor public transit is the real cause of traffic congestion.'
  },
  {
    id: 'en-6',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Bite the bullet',
    meaningVi: 'Cắn răng chịu đựng, dũng cảm làm việc khó khăn',
    meaningEn: 'To force yourself to do something difficult or unpleasant',
    noteVi: 'Nghĩa gốc từ thời chiến; dùng tự nhiên trong văn nói khi nói về quyết định khó.',
    noteEn: 'Natural conversational idiom for making a tough, unavoidable decision.',
    example: 'I finally bit the bullet and enrolled in a public speaking course.'
  },
  {
    id: 'en-7',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Cost an arm and a leg',
    meaningVi: 'Đắt cắt cổ, tốn cực kỳ nhiều tiền',
    meaningEn: 'To be extremely expensive',
    noteVi: 'Thân mật (informal) — chỉ dùng trong Speaking, không dùng trong Writing Task 2.',
    noteEn: 'Informal—use in IELTS Speaking, avoid in Academic Writing Task 2.',
    example: 'Renting an apartment in the city center costs an arm and a leg nowadays.'
  },
  {
    id: 'en-8',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Go the extra mile',
    meaningVi: 'Nỗ lực vượt mong đợi, cố gắng hơn mức yêu cầu',
    meaningEn: 'To make a special extra effort beyond what is expected',
    noteVi: 'Khá trung tính, có thể dùng tốt trong cả Speaking và phỏng vấn việc làm.',
    noteEn: 'Semi-formal; works well in Speaking and professional interviews.',
    example: 'Good teachers always go the extra mile to help struggling students.'
  },
  {
    id: 'en-9',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Cut corners',
    meaningVi: 'Làm ẩu, bớt xén quy trình để tiết kiệm thời gian/chi phí',
    meaningEn: 'To do something cheaply or hurriedly by skipping essential steps',
    noteVi: 'Thường mang sắc thái phê phán trong chủ đề xây dựng, sản xuất, kinh doanh.',
    noteEn: 'Carries a critical tone; useful for quality, safety, and business topics.',
    example: 'When contractors cut corners on materials, buildings deteriorate much faster.'
  },
  {
    id: 'en-10',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'See eye to eye',
    meaningVi: 'Đồng quan điểm, ăn ý với nhau',
    meaningEn: 'To agree completely with someone',
    noteVi: 'Thường dùng ở dạng phủ định (don’t always see eye to eye) khi nói về gia đình/đồng nghiệp.',
    noteEn: 'Often used negatively ("don’t always see eye to eye") for family or colleagues.',
    example: 'My brother and I do not always see eye to eye on politics, but we still respect each other.'
  },
  {
    id: 'en-11',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'On the same page',
    meaningVi: 'Cùng chung cách hiểu, thống nhất hướng đi',
    meaningEn: 'Having the same understanding or agreement about a plan',
    noteVi: 'Rất phổ biến trong môi trường công sở và làm việc nhóm.',
    noteEn: 'Very common in teamwork and workplace communication.',
    example: 'We held a brief meeting so everyone would be on the same page before the launch.'
  },
  {
    id: 'en-12',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Under the weather',
    meaningVi: 'Không được khỏe, hơi mệt/cảm nhẹ',
    meaningEn: 'Feeling slightly ill or unwell',
    noteVi: 'Cách nói lịch sự, tự nhiên hơn "sick" cho các cơn cảm nhẹ.',
    noteEn: 'Polite, natural expression for mild illness.',
    example: 'I felt a bit under the weather yesterday, so I stayed in and drank ginger tea.'
  },
  {
    id: 'en-13',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'On cloud nine',
    meaningVi: 'Vui sướng như trên chín tầng mây',
    meaningEn: 'Extremely happy and elated',
    noteVi: 'Dùng rất hay khi mô tả khoảnh khắc đạt thành tích trong Speaking Part 2.',
    noteEn: 'Expressive idiom for describing proud achievements in Speaking Part 2.',
    example: 'She was on cloud nine after receiving her scholarship offer.'
  },
  {
    id: 'en-14',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Get out of hand',
    meaningVi: 'Vượt ngoài tầm kiểm soát',
    meaningEn: 'To become chaotic or impossible to control',
    noteVi: 'Hữu ích cho chủ đề mạng xã hội, chi tiêu, biến đổi khí hậu trong Speaking.',
    noteEn: 'Useful for social media, spending, or social issues in Speaking.',
    example: 'Online misinformation can quickly get out of hand if platforms fail to moderate it.'
  },
  {
    id: 'en-15',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Back to the drawing board',
    meaningVi: 'Làm lại từ đầu (vì kế hoạch cũ thất bại)',
    meaningEn: 'To start planning again from scratch after an attempt fails',
    noteVi: 'Gợi hình ảnh bảng vẽ kỹ thuật; rất tự nhiên khi nói về thử nghiệm/dự án.',
    noteEn: 'Natural expression for redesigning after a failed attempt.',
    example: 'The prototype failed the heat test, so the engineers went back to the drawing board.'
  },
  {
    id: 'en-16',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Best of both worlds',
    meaningVi: 'Vẹn cả đôi đường, hưởng lợi từ hai lựa chọn cùng lúc',
    meaningEn: 'A situation where you enjoy the advantages of two different things at once',
    noteVi: 'Cực kỳ hữu ích cho câu hỏi so sánh (làm việc hybrid, sống ngoại ô gần trung tâm).',
    noteEn: 'Excellent for comparison questions (hybrid work, living in suburbs near the city).',
    example: 'Hybrid work gives employees the best of both worlds: flexibility at home and collaboration in the office.'
  },
  {
    id: 'en-17',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Every cloud has a silver lining',
    meaningVi: 'Trong cái rủi luôn có tia hy vọng / điểm tích cực',
    meaningEn: 'Every difficult situation has a hopeful or positive aspect',
    noteVi: 'Mang sắc thái lạc quan; gần nghĩa với "A blessing in disguise".',
    noteEn: 'Optimistic proverb; similar in spirit to "a blessing in disguise".',
    example: 'Losing that summer job was tough, but every cloud has a silver lining—it gave me time to prepare for IELTS.'
  },
  {
    id: 'en-18',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Kill two birds with one stone',
    meaningVi: 'Một công đôi việc, nhất cử lưỡng tiện',
    meaningEn: 'To achieve two goals with a single action',
    noteVi: 'Rất quen thuộc và dễ áp dụng trong mọi chủ đề Speaking.',
    noteEn: 'Classic, versatile idiom for efficiency in everyday life.',
    example: 'Cycling to work kills two birds with one stone: it saves money and keeps me fit.'
  },
  {
    id: 'en-19',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Beat around the bush',
    meaningVi: 'Nói vòng vo tam quốc, tránh đi thẳng vào vấn đề',
    meaningEn: 'To avoid talking directly about the main point',
    noteVi: 'Thường dùng với "stop beating around the bush" hoặc "without beating around the bush".',
    noteEn: 'Commonly used as "stop beating around the bush".',
    example: 'Let’s not beat around the bush—our budget simply cannot cover that expense.'
  },
  {
    id: 'en-20',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Sit on the fence',
    meaningVi: 'Ngồi trên hàng rào, lưỡng lự không đứng về phe nào',
    meaningEn: 'To delay making a decision or avoid taking a side',
    noteVi: 'Rất hay dùng trong Speaking Part 3 khi nói về vấn đề gây tranh cãi.',
    noteEn: 'Great for IELTS Speaking Part 3 when discussing controversial topics.',
    example: 'I used to sit on the fence about AI in schools, but now I see its clear benefits.'
  },
  {
    id: 'en-21',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Take it with a grain of salt',
    meaningVi: 'Nghe nhưng giữ thái độ hoài nghi, không tin hoàn toàn',
    meaningEn: 'To view information skeptically rather than accepting it as complete truth',
    noteVi: 'Anh–Anh hay nói "a pinch of salt", Anh–Mỹ nói "a grain of salt".',
    noteEn: 'UK: "a pinch of salt"; US: "a grain of salt". Ideal for media/news topics.',
    example: 'You should take anonymous online reviews with a grain of salt.'
  },
  {
    id: 'en-22',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Call it a day',
    meaningVi: 'Nghỉ tay, kết thúc công việc trong ngày',
    meaningEn: 'To stop working on something for the rest of the day',
    noteVi: 'Dùng tự nhiên trong hội thoại hằng ngày và Speaking Part 1/2.',
    noteEn: 'Natural conversational phrase for wrapping up work or study.',
    example: 'We have practiced for three hours straight—let’s call it a day.'
  },
  {
    id: 'en-23',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Get cold feet',
    meaningVi: 'Chùn bước, đột nhiên lo sợ trước giờ G',
    meaningEn: 'To suddenly become nervous and hesitant about a planned action',
    noteVi: 'Thường dùng trước sự kiện lớn (phỏng vấn, biểu diễn, kết hôn, khởi nghiệp).',
    noteEn: 'Used before big commitments such as interviews, speeches, or startups.',
    example: 'He almost got cold feet right before stepping onto the debate stage.'
  },
  {
    id: 'en-24',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Out of the blue',
    meaningVi: 'Bất ngờ, từ trên trời rơi xuống',
    meaningEn: 'Completely unexpectedly; without warning',
    noteVi: 'Thay thế rất hay cho "suddenly" hoặc "unexpectedly" khi kể chuyện.',
    noteEn: 'Vivid alternative to "suddenly" in storytelling.',
    example: 'Out of the blue, my old high school friend called me from Melbourne.'
  },
  {
    id: 'en-25',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Up in the air',
    meaningVi: 'Còn bỏ ngỏ, chưa chắc chắn',
    meaningEn: 'Still undecided or uncertain',
    noteVi: 'Rất hợp khi nói về kế hoạch tương lai chưa chốt trong Speaking Part 1.',
    noteEn: 'Very natural for describing undecided future plans.',
    example: 'Our summer travel plans are still up in the air until exam results come out.'
  },
  {
    id: 'en-26',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Weather the storm',
    meaningVi: 'Vượt qua giai đoạn sóng gió, trụ vững trước khó khăn',
    meaningEn: 'To survive a difficult period without being defeated',
    noteVi: 'Trang trọng vừa phải; dùng được trong Speaking Part 3 về kinh tế/doanh nghiệp.',
    noteEn: 'Semi-formal; works well for economic or personal resilience topics.',
    example: 'Small local cafés had to adapt quickly to weather the economic storm.'
  },
  {
    id: 'en-27',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Turn a blind eye',
    meaningVi: 'Nhắm mắt làm ngơ, giả vờ không thấy sai phạm',
    meaningEn: 'To deliberately ignore something wrong or illegal',
    noteVi: 'Dùng kèm giới từ "to" (turn a blind eye to something).',
    noteEn: 'Always followed by "to" (turn a blind eye to something).',
    example: 'Regulators cannot afford to turn a blind eye to industrial water pollution.'
  },
  {
    id: 'en-28',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Wrap one’s head around',
    meaningVi: 'Hiểu thấu, nắm bắt được điều phức tạp/khó tin',
    meaningEn: 'To understand something complicated or surprising',
    noteVi: 'Thường đi với "can’t / hard to" (hard to wrap my head around).',
    noteEn: 'Often used with "hard to" or "can’t" for complex ideas.',
    example: 'It took me a while to wrap my head around how quantum computing works.'
  },
  {
    id: 'en-29',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Miss the boat',
    meaningVi: 'Lỡ mất cơ hội tốt',
    meaningEn: 'To miss an opportunity by acting too slowly',
    noteVi: 'Ngắn gọn, dễ nhớ, hợp chủ đề đầu tư, nghề nghiệp, học tập.',
    noteEn: 'Concise idiom for missed opportunities in career or timing.',
    example: 'If you wait too long to apply for the scholarship, you might miss the boat.'
  },
  {
    id: 'en-30',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'A dime a dozen',
    meaningVi: 'Nhiều nhan nhản, không có gì đặc biệt',
    meaningEn: 'Very common and easy to find; not special',
    noteVi: 'Thành ngữ gốc Mỹ (10 xu một tá); lưu ý không dùng với nghĩa tích cực.',
    noteEn: 'American English origin; implies something is overly common and ordinary.',
    example: 'Generic coffee shops are a dime a dozen in this neighborhood.'
  },
  {
    id: 'en-31',
    type: 'en-to-vi',
    category: 'people',
    ielts: false,
    idiomEn: 'Spill the beans',
    meaningVi: 'Tiết lộ bí mật (thường là lỡ miệng)',
    meaningEn: 'To reveal secret information prematurely',
    noteVi: 'Thân mật (informal); tương đương với "let the cat out of the bag".',
    noteEn: 'Informal; closely synonymous with "let the cat out of the bag".',
    example: 'Don’t spill the beans about the surprise farewell party!'
  },
  {
    id: 'en-32',
    type: 'en-to-vi',
    category: 'people',
    ielts: false,
    idiomEn: 'Pull someone’s leg',
    meaningVi: 'Trêu đùa, nói đùa ai đó',
    meaningEn: 'To joke with or playfully deceive someone',
    noteVi: 'Rất hay gặp trong hội thoại bản xứ và phim ảnh.',
    noteEn: 'Frequent in everyday native conversation.',
    example: 'Relax, I’m just pulling your leg—I didn’t actually delete your slides.'
  },
  {
    id: 'en-33',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'The ball is in your court',
    meaningVi: 'Quyền quyết định / bước tiếp theo nằm ở bạn',
    meaningEn: 'It is now your responsibility to make the next move or decision',
    noteVi: 'Bắt nguồn từ môn quần vợt; rất tự nhiên trong đàm phán và giao tiếp.',
    noteEn: 'Originates from tennis; natural in negotiations and discussions.',
    example: 'I have sent over my revised proposal, so now the ball is in their court.'
  },
  {
    id: 'en-34',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Give someone the benefit of the doubt',
    meaningVi: 'Tạm tin tưởng ai đó khi chưa có bằng chứng rõ ràng',
    meaningEn: 'To trust someone’s explanation despite uncertainty',
    noteVi: 'Rất hay dùng trong Speaking Part 3 về lòng tin và đánh giá con người.',
    noteEn: 'Sophisticated expression for fairness and trust in Speaking Part 3.',
    example: 'He had never been late before, so I gave him the benefit of the doubt.'
  },
  {
    id: 'en-35',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Play devil’s advocate',
    meaningVi: 'Đóng vai người phản biện để kiểm tra lập luận',
    meaningEn: 'To argue the opposite viewpoint just to test an idea thoroughly',
    noteVi: 'Rất đắt giá khi thảo luận hai mặt của vấn đề trong IELTS Speaking Part 3.',
    noteEn: 'Excellent discourse marker for exploring counterarguments.',
    example: 'Just to play devil’s advocate, what if remote work actually weakens team mentorship?'
  },
  {
    id: 'en-36',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Add fuel to the fire',
    meaningVi: 'Đổ thêm dầu vào lửa (làm tình hình tệ hơn)',
    meaningEn: 'To make an already bad situation or conflict worse',
    noteVi: 'Có nghĩa tương đồng trực tiếp với thành ngữ tiếng Việt.',
    noteEn: 'Has a direct equivalent in Vietnamese; widely understood.',
    example: 'Posting angry comments online only adds fuel to the fire.'
  },
  {
    id: 'en-37',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Bark up the wrong tree',
    meaningVi: 'Tìm sai hướng, đổ lỗi nhầm chỗ',
    meaningEn: 'To pursue a mistaken course of action or accuse the wrong person',
    noteVi: 'Dùng khi phân tích nguyên nhân sai lầm của một vấn đề.',
    noteEn: 'Useful when explaining a misguided approach or wrong assumption.',
    example: 'If you think higher fines alone will fix littering, you’re barking up the wrong tree.'
  },
  {
    id: 'en-38',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Burn bridges',
    meaningVi: 'Đốt cầu, cắt đứt hoàn toàn mối quan hệ không thể quay lại',
    meaningEn: 'To destroy a relationship so badly that reconciliation is impossible',
    noteVi: 'Thường dùng trong bối cảnh nghỉ việc hoặc quan hệ xã hội.',
    noteEn: 'Common in career advice and interpersonal contexts.',
    example: 'Even when leaving a stressful job, it is wise not to burn bridges with former managers.'
  },
  {
    id: 'en-39',
    type: 'en-to-vi',
    category: 'life',
    ielts: false,
    idiomEn: 'Piece of cake',
    meaningVi: 'Dễ như ăn bánh, cực kỳ dễ dàng',
    meaningEn: 'Something very easy to do',
    noteVi: 'Khá quen thuộc, mang sắc thái thân mật; tránh lạm dụng quá nhiều trong bài thi.',
    noteEn: 'Very informal and common; use sparingly so it sounds natural.',
    example: 'After months of daily drills, the listening section felt like a piece of cake.'
  },
  {
    id: 'en-40',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Time flies',
    meaningVi: 'Thời gian trôi nhanh như chớp',
    meaningEn: 'Time passes very quickly',
    noteVi: 'Thường nói đầy đủ: "Time flies when you’re having fun".',
    noteEn: 'Often expanded to "Time flies when you’re having fun".',
    example: 'Time flies—it feels like only yesterday that I started university.'
  },
  {
    id: 'en-41',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: true,
    idiomEn: 'Cry over spilled milk',
    meaningVi: 'Tiếc nuối chuyện đã lỡ không thể thay đổi',
    meaningEn: 'To waste time regretting a past mistake that cannot be undone',
    noteVi: 'Thường dùng ở dạng phủ định: "There’s no use crying over spilled milk".',
    noteEn: 'Usually used negatively: "There’s no use crying over spilled milk."',
    example: 'We lost the contract, but there’s no point crying over spilled milk—let’s learn from it.'
  },
  {
    id: 'en-42',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'Once bitten, twice shy',
    meaningVi: 'Chim sợ cành cong (một lần vấp ngã, lần sau cảnh giác)',
    meaningEn: 'An unpleasant experience makes you much more cautious next time',
    noteVi: 'Tương đương rất sát với câu "Một lần bị rắn cắn, mười năm sợ dây thừng".',
    noteEn: 'Closely parallels the Vietnamese proverb about caution after a setback.',
    example: 'After being scammed by an unverified seller, I’m once bitten, twice shy about online deals.'
  },
  {
    id: 'en-43',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'In hot water',
    meaningVi: 'Rơi vào rắc rối lớn, gặp chuyện phiền phức',
    meaningEn: 'In serious trouble or facing criticism',
    noteVi: 'Dùng tốt cho Speaking khi nói về vi phạm quy định hoặc sự cố truyền thông.',
    noteEn: 'Natural idiom for describing trouble or public criticism.',
    example: 'The company landed in hot water after failing to disclose a data leak.'
  },
  {
    id: 'en-44',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Learn the ropes',
    meaningVi: 'Học cách nắm bắt quy trình, làm quen công việc mới',
    meaningEn: 'To learn the basic procedures of a new job or activity',
    noteVi: 'Rất tự nhiên khi kể về công việc đầu tiên trong Speaking Part 1/2.',
    noteEn: 'Great for describing starting a first job or new hobby.',
    example: 'It took about a month to learn the ropes at my new internship.'
  },
  {
    id: 'en-45',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'A double-edged sword',
    meaningVi: 'Con dao hai lưỡi (vừa có lợi vừa có hại)',
    meaningEn: 'Something that has both favorable and unfavorable consequences',
    noteVi: 'Khá trang trọng — dùng tốt trong cả Speaking Part 3 lẫn bài thảo luận.',
    noteEn: 'Formal enough for high-level discussions on technology, globalization, or media.',
    example: 'Social media is a double-edged sword: it connects people globally yet can fuel anxiety.'
  },
  {
    id: 'en-46',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Actions speak louder than words',
    meaningVi: 'Hành động có giá trị hơn lời nói',
    meaningEn: 'What someone does matters more than what they promise to do',
    noteVi: 'Câu châm ngôn kinh điển, hợp với chủ đề môi trường và cam kết chính sách.',
    noteEn: 'Classic saying; fits environmental and leadership topics well.',
    example: 'Governments must remember that actions speak louder than words on climate pledges.'
  },
  {
    id: 'en-47',
    type: 'en-to-vi',
    category: 'life',
    ielts: true,
    idiomEn: 'At the drop of a hat',
    meaningVi: 'Ngay lập tức, không chút do dự',
    meaningEn: 'Immediately and without hesitation',
    noteVi: 'Dùng khi mô tả sự sẵn sàng giúp đỡ hoặc quyết định tức thì.',
    noteEn: 'Describes willingness to act immediately without hesitation.',
    example: 'My grandfather would travel across town at the drop of a hat to help a friend.'
  },
  {
    id: 'en-48',
    type: 'en-to-vi',
    category: 'emotion',
    ielts: false,
    idiomEn: 'Hit the sack',
    meaningVi: 'Đi ngủ (vì đã mệt)',
    meaningEn: 'To go to bed',
    noteVi: 'Thân mật (informal); dùng trong Speaking Part 1 về thói quen buổi tối.',
    noteEn: 'Casual spoken idiom; great for daily routine questions.',
    example: 'I usually hit the sack around 11 p.m. on weekdays.'
  },
  {
    id: 'en-49',
    type: 'en-to-vi',
    category: 'people',
    ielts: true,
    idiomEn: 'Make a long story short',
    meaningVi: 'Nói ngắn gọn lại, tóm lại là',
    meaningEn: 'To summarize a story briefly without unnecessary details',
    noteVi: 'Rất hữu ích để chốt nhanh câu chuyện trong IELTS Speaking Part 2 khi sắp hết giờ.',
    noteEn: 'Handy Speaking Part 2 phrase to wrap up a story smoothly.',
    example: 'To make a long story short, we missed the last ferry and had to stay on the island.'
  },
  {
    id: 'en-50',
    type: 'en-to-vi',
    category: 'work',
    ielts: true,
    idiomEn: 'Think outside the box',
    meaningVi: 'Tư duy sáng tạo, vượt ra ngoài lối mòn',
    meaningEn: 'To think creatively and unconventionally',
    noteVi: 'Rất hợp chủ đề giáo dục, sáng tạo, giải quyết vấn đề.',
    noteEn: 'Fits education, innovation, and problem-solving topics.',
    example: 'Schools should encourage students to think outside the box rather than memorize formulas.'
  }
];

const seenEn = new Set();
export const ENGLISH_IDIOMS = [
  ...CORE_ENGLISH_IDIOMS,
  ...EXTENDED_ENGLISH_IDIOMS,
  ...expandEnTuples(EN_IDIOMS_BATCH_1, 'en-b1'),
  ...expandEnTuples(EN_IDIOMS_BATCH_2, 'en-b2'),
  ...expandEnTuples(EN_IDIOMS_BATCH_3, 'en-b3')
].filter(item => {
  const k = item.idiomEn.trim().toLowerCase();
  if (seenEn.has(k)) return false;
  seenEn.add(k);
  return true;
});

const CORE_VIETNAMESE_PROVERBS_EN = [
  {
    id: 'vi-1',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Có công mài sắt, có ngày nên kim',
    englishTranslation: 'Perseverance pays off / Practice makes perfect',
    literalEn: 'If you grind iron long enough, one day it will become a needle',
    meaningVi: 'Kiên trì nỗ lực bền bỉ thì việc khó đến mấy cũng sẽ thành công',
    meaningEn: 'With patience and persistent effort, even the hardest goal can be achieved',
    noteVi: 'Tục ngữ Việt dịch sang tiếng Anh: dùng "As a Vietnamese proverb goes, if you grind iron..." để giải thích văn hóa, hoặc dùng câu tương đương "Perseverance pays off".',
    noteEn: 'Vietnamese proverb: use the literal imagery with "As a Vietnamese proverb goes..." or the natural equivalent "Perseverance pays off."',
    example: 'Learning a language takes years, but as we say in Vietnam, perseverance pays off—grind iron long enough and it becomes a needle.'
  },
  {
    id: 'vi-2',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Uống nước nhớ nguồn',
    englishTranslation: 'When drinking water, remember its source',
    literalEn: 'When drinking water, remember the source',
    meaningVi: 'Biết ơn cội nguồn, tổ tiên và những người đã giúp đỡ mình',
    meaningEn: 'Always remain grateful to your roots, ancestors, and those who paved the way',
    noteVi: 'Dịch sát nghĩa nhưng người bản xứ hiểu ngay và rất ấn tượng trong chủ đề truyền thống/lễ hội.',
    noteEn: 'Direct translation that sounds poetic and immediately clear to English speakers in culture topics.',
    example: 'During Tet, families honor their ancestors, reflecting the Vietnamese saying: when drinking water, remember its source.'
  },
  {
    id: 'vi-3',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Ăn quả nhớ kẻ trồng cây',
    englishTranslation: 'When eating the fruit, remember the one who planted the tree',
    literalEn: 'When eating fruit, remember the person who planted the tree',
    meaningVi: 'Hưởng thành quả phải biết ơn người đã tạo dựng nên nó',
    meaningEn: 'Be grateful to those whose hard work created the benefits you enjoy today',
    noteVi: 'Cùng nhóm với "Uống nước nhớ nguồn"; rất hợp khi nói về thầy cô, cha mẹ hoặc thế hệ đi trước.',
    noteEn: 'Great for IELTS Speaking topics about teachers, parents, or historical figures.',
    example: 'My mentor taught me everything about research—as the Vietnamese proverb goes, when eating the fruit, remember who planted the tree.'
  },
  {
    id: 'vi-4',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Gần mực thì đen, gần đèn thì rạng',
    englishTranslation: 'You are the company you keep',
    literalEn: 'Near ink you turn black; near light you shine',
    meaningVi: 'Môi trường sống và bạn bè ảnh hưởng mạnh mẽ đến nhân cách của mỗi người',
    meaningEn: 'The people you surround yourself with strongly shape your character and habits',
    noteVi: 'Tương đương tự nhiên trong tiếng Anh: "You are the company you keep" hoặc "Birds of a feather flock together".',
    noteEn: 'Natural English equivalent: "You are the company you keep." The literal contrast (ink vs. light) is also vivid.',
    example: 'Choosing supportive friends matters because, as the saying goes, you are the company you keep.'
  },
  {
    id: 'vi-5',
    type: 'vi-to-en',
    category: 'emotion',
    ielts: true,
    proverbVi: 'Đứng núi này trông núi nọ',
    englishTranslation: 'The grass is always greener on the other side',
    literalEn: 'Standing on this mountain, longing for another mountain',
    meaningVi: 'Không hài lòng với hiện tại, cứ nhìn chỗ khác mà nghĩ rằng ở đó tốt hơn',
    meaningEn: 'Being dissatisfied with what you have and thinking other options are always better',
    noteVi: 'Câu tương đương tiếng Anh "The grass is always greener on the other side" khớp hoàn toàn về ý nghĩa.',
    noteEn: 'Exact semantic match with the native English idiom "The grass is always greener on the other side."',
    example: 'Many young professionals switch jobs constantly because they feel the grass is always greener on the other side.'
  },
  {
    id: 'vi-6',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Nước đến chân mới nhảy',
    englishTranslation: 'Leave things until the last minute',
    literalEn: 'Only jump when the water reaches your feet',
    meaningVi: 'Trì hoãn công việc, đợi đến sát hạn chót mới vội vàng làm',
    meaningEn: 'To procrastinate until an urgent deadline forces action',
    noteVi: 'Trong tiếng Anh tự nhiên dùng "leave things until the last minute" hoặc "wait until the eleventh hour".',
    noteEn: 'Natural equivalents: "leave things until the last minute" or "wait until the eleventh hour."',
    example: 'I used to leave essays until the last minute, which caused unnecessary stress before deadlines.'
  },
  {
    id: 'vi-7',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao',
    englishTranslation: 'Unity is strength / Together we can move mountains',
    literalEn: 'One tree cannot make a hill, but three trees together make a high mountain',
    meaningVi: 'Đoàn kết tập thể tạo nên sức mạnh to lớn mà cá nhân không làm nổi',
    meaningEn: 'Collective teamwork achieves far more than isolated individual effort',
    noteVi: 'Rất đắt giá khi nói về tinh thần cộng đồng và làm việc nhóm trong Speaking Part 3.',
    noteEn: 'Powerful cultural reference for teamwork and community resilience topics.',
    example: 'Community clean-ups prove that unity is strength—one tree cannot make a hill, but many together form a mountain.'
  },
  {
    id: 'vi-8',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Đi một ngày đàng, học một sàng khôn',
    englishTranslation: 'Travel broadens the mind',
    literalEn: 'Travel for one day and learn a basketful of wisdom',
    meaningVi: 'Đi nhiều, trải nghiệm thực tế sẽ mở mang kiến thức và sự hiểu biết',
    meaningEn: 'Traveling and experiencing new places expands your knowledge and perspective',
    noteVi: 'Câu tương đương chuẩn IELTS cho chủ đề du lịch: "Travel broadens the mind".',
    noteEn: 'Classic IELTS Speaking phrase for travel topics: "Travel broadens the mind."',
    example: 'Solo travel really broadens the mind; in Vietnam we say a single day’s journey brings a basketful of wisdom.'
  },
  {
    id: 'vi-9',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Thất bại là mẹ thành công',
    englishTranslation: 'Failure is the mother of success',
    literalEn: 'Failure is the mother of success',
    meaningVi: 'Những lần thất bại là bài học quý giá dẫn đường tới thành công',
    meaningEn: 'Mistakes and setbacks provide the lessons needed for eventual success',
    noteVi: 'Dịch trực tiếp sang tiếng Anh hoàn toàn tự nhiên và được dùng phổ biến toàn cầu.',
    noteEn: 'Works directly in English without awkwardness.',
    example: 'Entrepreneurs rarely succeed on their first try; after all, failure is the mother of success.'
  },
  {
    id: 'vi-10',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Nhập gia tùy tục',
    englishTranslation: 'When in Rome, do as the Romans do',
    literalEn: 'When entering a house, follow its customs',
    meaningVi: 'Đến nơi nào thì tôn trọng và thích nghi với phong tục tập quán ở nơi đó',
    meaningEn: 'Adapt to and respect the local customs of the place you are visiting',
    noteVi: 'Tương đương hoàn hảo với thành ngữ tiếng Anh "When in Rome, do as the Romans do".',
    noteEn: 'Direct cultural equivalent of "When in Rome, do as the Romans do."',
    example: 'Whenever I visit another country, I try local etiquette—when in Rome, do as the Romans do.'
  },
  {
    id: 'vi-11',
    type: 'vi-to-en',
    category: 'emotion',
    ielts: true,
    proverbVi: 'Lửa thử vàng, gian nan thử sức',
    englishTranslation: 'Adversity reveals true strength',
    literalEn: 'Fire tests gold; hardship tests strength',
    meaningVi: 'Khó khăn thử thách giúp bộc lộ bản lĩnh và năng lực thực sự của con người',
    meaningEn: 'Difficult times reveal a person’s true resilience and character',
    noteVi: 'Tương đương tiếng Anh: "Adversity reveals true character" hoặc "Smooth seas never made a skilled sailor".',
    noteEn: 'Pairs well with "Smooth seas never made a skilled sailor."',
    example: 'Facing a tough semester taught me resilience—just as fire tests gold, hardship tests our strength.'
  },
  {
    id: 'vi-12',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Chậm mà chắc',
    englishTranslation: 'Slow and steady wins the race',
    literalEn: 'Slow yet sure',
    meaningVi: 'Làm việc cẩn thận, từng bước vững chắc sẽ đạt kết quả bền vững hơn vội vàng',
    meaningEn: 'Consistent, careful progress beats rushed, careless effort',
    noteVi: 'Câu tương đương tiếng Anh kinh điển: "Slow and steady wins the race".',
    noteEn: 'Matches the well-known English proverb "Slow and steady wins the race."',
    example: 'Don’t cram 100 words in one night—slow and steady wins the race when building vocabulary.'
  },
  {
    id: 'vi-13',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Tốt gỗ hơn tốt nước sơn',
    englishTranslation: 'Substance matters more than appearance / Don’t judge a book by its cover',
    literalEn: 'Good wood is better than good paint',
    meaningVi: 'Phẩm chất bên trong quan trọng hơn vẻ hào nhoáng bên ngoài',
    meaningEn: 'Inner quality and character are more valuable than outward appearance',
    noteVi: 'Giải thích rất hay trong chủ đề thời trang, mạng xã hội và tuyển dụng.',
    noteEn: 'Great for discussions on social media, fashion, or hiring.',
    example: 'Quality matters more than flashy packaging—in Vietnam we say good wood is better than good paint.'
  },
  {
    id: 'vi-14',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Một nụ cười bằng mười thang thuốc bổ',
    englishTranslation: 'Laughter is the best medicine',
    literalEn: 'One smile equals ten doses of tonic',
    meaningVi: 'Tinh thần vui vẻ, lạc quan giúp tăng cường sức khỏe tốt hơn cả thuốc thang',
    meaningEn: 'Staying cheerful and laughing regularly is wonderful for physical and mental health',
    noteVi: 'Tương đương chuẩn tiếng Anh: "Laughter is the best medicine".',
    noteEn: 'Direct equivalent of "Laughter is the best medicine."',
    example: 'Spending time with funny friends relieves stress—laughter truly is the best medicine.'
  },
  {
    id: 'vi-15',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Phòng bệnh hơn chữa bệnh',
    englishTranslation: 'Prevention is better than cure',
    literalEn: 'Preventing illness is better than curing it',
    meaningVi: 'Chủ động ngăn ngừa rủi ro từ sớm tốt hơn là để xảy ra rồi mới khắc phục',
    meaningEn: 'It is wiser and cheaper to stop a problem early than to fix it later',
    noteVi: 'Câu này dùng rất tốt cho cả IELTS Speaking lẫn Writing về y tế và môi trường.',
    noteEn: 'Semi-formal; works well in healthcare and environmental policy discussions.',
    example: 'Governments should invest in public fitness parks because prevention is better than cure.'
  },
  {
    id: 'vi-16',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Cái khó ló cái khôn',
    englishTranslation: 'Necessity is the mother of invention',
    literalEn: 'Hardship sparks cleverness',
    meaningVi: 'Chính trong hoàn cảnh khó khăn, con người lại nghĩ ra những sáng kiến thông minh',
    meaningEn: 'Difficult constraints often inspire creative solutions and innovation',
    noteVi: 'Tương đương hoàn hảo với câu nổi tiếng "Necessity is the mother of invention".',
    noteEn: 'Exact match with the classic English proverb "Necessity is the mother of invention."',
    example: 'Water shortages pushed local farmers to design clever drip irrigation—necessity is truly the mother of invention.'
  },
  {
    id: 'vi-17',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Đừng bỏ hết trứng vào một giỏ',
    englishTranslation: 'Don’t put all your eggs in one basket',
    literalEn: 'Do not put all eggs in a single basket',
    meaningVi: 'Không nên dồn toàn bộ nguồn lực/rủi ro vào duy nhất một lựa chọn',
    meaningEn: 'Do not risk everything on a single plan or investment',
    noteVi: 'Dùng nhiều khi nói về tài chính, nghề nghiệp và kế hoạch dự phòng.',
    noteEn: 'Commonly used for finance, career planning, and risk management.',
    example: 'Students should develop multiple skills rather than putting all their eggs in one basket.'
  },
  {
    id: 'vi-18',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Mất bò mới lo làm chuồng',
    englishTranslation: 'Lock the stable door after the horse has bolted',
    literalEn: 'Only build the barn after losing the cow',
    meaningVi: 'Để sự cố xảy ra gây thiệt hại rồi mới cuống cuồng tìm cách phòng tránh',
    meaningEn: 'To take precautions only after the damage has already happened',
    noteVi: 'Câu tương đương tiếng Anh rất hình tượng: "Lock the stable door after the horse has bolted".',
    noteEn: 'Vivid native equivalent: "Lock the stable door after the horse has bolted."',
    example: 'Upgrading cybersecurity only after a major data breach is like locking the stable door after the horse has bolted.'
  },
  {
    id: 'vi-19',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Đầu xuôi đuôi lọt',
    englishTranslation: 'Well begun is half done',
    literalEn: 'If the head passes through smoothly, the tail will follow',
    meaningVi: 'Khởi đầu thuận lợi thì toàn bộ công việc về sau sẽ suôn sẻ',
    meaningEn: 'A strong, smooth start makes completing the rest of the task much easier',
    noteVi: 'Tương đương tiếng Anh: "Well begun is half done" hoặc "A good start is half the battle".',
    noteEn: 'Natural equivalents: "Well begun is half done" or "A good start is half the battle."',
    example: 'Planning your essay outline carefully pays off because well begun is half done.'
  },
  {
    id: 'vi-20',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Trăm nghe không bằng một thấy',
    englishTranslation: 'Seeing is believing',
    literalEn: 'Hearing a hundred times is not equal to seeing once',
    meaningVi: 'Tận mắt chứng kiến đáng tin cậy hơn nghe người khác kể lại nhiều lần',
    meaningEn: 'Direct personal observation is far more convincing than hearsay',
    noteVi: 'Tương đương tiếng Anh ngắn gọn: "Seeing is believing" hoặc "A picture is worth a thousand words".',
    noteEn: 'Matches "Seeing is believing" or "A picture is worth a thousand words."',
    example: 'I didn’t realize how vast Ha Long Bay was until I visited—seeing is truly believing.'
  },
  {
    id: 'vi-21',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Lá lành đùm lá rách',
    englishTranslation: 'The fortunate should shelter the less fortunate',
    literalEn: 'Intact leaves wrap around torn leaves',
    meaningVi: 'Người có điều kiện nên đùm bọc, sẻ chia giúp đỡ người gặp hoàn cảnh khó khăn',
    meaningEn: 'Those who are doing well should support and care for those in hardship',
    noteVi: 'Hình ảnh rất đẹp của văn hóa Việt; khi nói tiếng Anh nên giải thích thêm hình ảnh "intact leaves wrap torn leaves".',
    noteEn: 'Iconic Vietnamese expression of solidarity; explaining the leaf metaphor makes it memorable.',
    example: 'After storms, Vietnamese communities quickly donate supplies, living by the proverb that intact leaves wrap around torn ones.'
  },
  {
    id: 'vi-22',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Cần cù bù thông minh',
    englishTranslation: 'Hard work beats talent when talent doesn’t work hard',
    literalEn: 'Diligence makes up for intelligence',
    meaningVi: 'Sự chăm chỉ bền bỉ có thể bù đắp và vượt qua lợi thế thông minh bẩm sinh',
    meaningEn: 'Consistent diligence can compensate for and outperform raw talent',
    noteVi: 'Rất hay dùng cho chủ đề giáo dục và thành công trong IELTS Speaking Part 3.',
    noteEn: 'Strong argument for effort vs. innate talent in education topics.',
    example: 'I firmly believe diligence makes up for raw talent—hard work beats talent when talent doesn’t work hard.'
  },
  {
    id: 'vi-23',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Vạn sự khởi đầu nan',
    englishTranslation: 'Every beginning is hard / The first step is always the hardest',
    literalEn: 'Every undertaking is difficult at the start',
    meaningVi: 'Bất cứ việc gì lúc mới bắt đầu cũng đều gặp nhiều bỡ ngỡ và khó khăn',
    meaningEn: 'Starting any new endeavor is always the most challenging phase',
    noteVi: 'Rất tự nhiên khi kể trải nghiệm bắt đầu học kỹ năng mới trong Speaking Part 2.',
    noteEn: 'Natural when describing the early stages of learning a new skill.',
    example: 'The first month of learning guitar hurt my fingers, but as we say, the first step is always the hardest.'
  },
  {
    id: 'vi-24',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Tích tiểu thành đại',
    englishTranslation: 'Small steps add up / Many a little makes a mickle',
    literalEn: 'Accumulate the small to form the great',
    meaningVi: 'Góp nhặt từng chút nhỏ mỗi ngày sẽ tạo nên kết quả lớn lao',
    meaningEn: 'Small, consistent contributions gradually accumulate into major results',
    noteVi: 'Trong tiếng Anh hiện đại, "Small steps add up" hoặc "Little drops make the mighty ocean" dễ hiểu hơn.',
    noteEn: 'Modern English prefers "Small steps add up" or "Little by little, a little becomes a lot."',
    example: 'Saving even a small amount every week works because small steps add up over time.'
  },
  {
    id: 'vi-25',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Bán anh em xa, mua láng giềng gần',
    englishTranslation: 'A near neighbor is better than a distant relative',
    literalEn: 'Trade a distant relative for a close neighbor',
    meaningVi: 'Hàng xóm ở gần có thể giúp đỡ kịp thời khi tối lửa tắt đèn hơn họ hàng ở xa',
    meaningEn: 'Good neighbors nearby can help immediately in emergencies more than distant family',
    noteVi: 'Cực kỳ đắt giá cho chủ đề Neighbors & Community trong IELTS Speaking Part 1 & 3.',
    noteEn: 'Gold-standard proverb for IELTS Speaking questions about neighbors and community.',
    example: 'Knowing your neighbors is vital—in Vietnam we say a near neighbor is better than a distant relative.'
  },
  {
    id: 'vi-26',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Học thầy không tày học bạn',
    englishTranslation: 'You often learn just as much from peers as from teachers',
    literalEn: 'Learning from a teacher is no match for learning from friends',
    meaningVi: 'Học hỏi từ bạn bè cùng trang lứa đôi khi dễ tiếp thu và thực tế không kém học từ thầy',
    meaningEn: 'Peer learning offers practical insights that complement formal instruction',
    noteVi: 'Lưu ý sắc thái: không có nghĩa xem nhẹ thầy cô, mà nhấn mạnh vai trò học nhóm/học từ bạn.',
    noteEn: 'Note: does not demean teachers; emphasizes the value of collaborative peer learning.',
    example: 'Study groups helped me improve my speaking quickly—as Vietnamese students say, you learn hugely from your peers.'
  },
  {
    id: 'vi-27',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau',
    englishTranslation: 'Kind words cost nothing',
    literalEn: 'Words cost no money to buy, so choose them carefully to please one another',
    meaningVi: 'Nên ăn nói lịch sự, tử tế và khéo léo vì điều đó không tốn kém mà tạo thiện cảm',
    meaningEn: 'Politeness and thoughtful speech cost nothing yet build lasting harmony',
    noteVi: 'Câu tương đương ngắn gọn tiếng Anh: "Kind words cost nothing" hoặc "Politeness costs nothing".',
    noteEn: 'Matches "Kind words cost nothing" / "Politeness costs nothing."',
    example: 'Even in heated debates, kind words cost nothing and make people far more willing to listen.'
  },
  {
    id: 'vi-28',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Ở hiền gặp lành',
    englishTranslation: 'What goes around comes around / Kindness is rewarded',
    literalEn: 'Live kindly and good fortune will find you',
    meaningVi: 'Sống lương thiện, đối xử tốt với người khác rồi sẽ gặp nhiều điều may mắn',
    meaningEn: 'Treating others with kindness brings positive outcomes back to you',
    noteVi: 'Tương đương tiếng Anh: "What goes around comes around" (mang sắc thái nhân quả).',
    noteEn: 'Often rendered as "What goes around comes around" or "Good deeds never go unrewarded."',
    example: 'My grandmother always helps strangers, believing that kindness is eventually rewarded.'
  },
  {
    id: 'vi-29',
    type: 'vi-to-en',
    category: 'emotion',
    ielts: true,
    proverbVi: 'Nói trước bước không qua',
    englishTranslation: 'Don’t count your chickens before they hatch',
    literalEn: 'Speak too soon and you may stumble',
    meaningVi: 'Đừng vội khoe khoang hay chắc chắn kết quả khi việc chưa thực sự hoàn thành',
    meaningEn: 'Do not assume success before the outcome is actually secured',
    noteVi: 'Tương đương hoàn hảo với thành ngữ tiếng Anh "Don’t count your chickens before they hatch".',
    noteEn: 'Exact equivalent of "Don’t count your chickens before they hatch."',
    example: 'The interview went well, but I won’t count my chickens before they hatch until I sign the contract.'
  },
  {
    id: 'vi-30',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Đánh trống bỏ dùi',
    englishTranslation: 'Start strong and quit halfway',
    literalEn: 'Beat the drum loudly, then drop the drumsticks',
    meaningVi: 'Khởi đầu rất hào hứng, rầm rộ nhưng thiếu kiên trì nên bỏ dở giữa chừng',
    meaningEn: 'To begin a project with great fanfare and then abandon it unfinished',
    noteVi: 'Có thể dùng kết hợp với "lose steam" hoặc "fail to follow through" trong tiếng Anh.',
    noteEn: 'Natural English verbs: "lose steam", "fizzle out", or "fail to follow through."',
    example: 'Many New Year’s resolutions fail because people start strong and quit halfway.'
  },
  {
    id: 'vi-31',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Của bền tại người',
    englishTranslation: 'Things last when you take good care of them',
    literalEn: 'The durability of a possession depends on its owner',
    meaningVi: 'Đồ vật dùng được lâu bền hay không phần lớn do cách giữ gìn của người sử dụng',
    meaningEn: 'How long possessions last depends largely on how carefully the owner maintains them',
    noteVi: 'Rất tự nhiên cho chủ đề mua sắm bền vững và thói quen tiêu dùng.',
    noteEn: 'Fits IELTS Speaking topics on consumerism, repair culture, and sustainability.',
    example: 'My laptop is six years old and still runs smoothly—as we say in Vietnam, things last when you take good care of them.'
  },
  {
    id: 'vi-32',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Khéo ăn thì no, khéo co thì ấm',
    englishTranslation: 'Cut your coat according to your cloth / Live within your means',
    literalEn: 'Eat wisely to be full; tuck in wisely to stay warm',
    meaningVi: 'Biết tính toán chi tiêu hợp lý theo khả năng của mình thì cuộc sống vẫn đủ đầy',
    meaningEn: 'Manage your resources wisely and live comfortably within your budget',
    noteVi: 'Tương đương tiếng Anh: "Live within your means" (hiện đại) hoặc "Cut your coat according to your cloth".',
    noteEn: 'Modern equivalent: "Live within your means."',
    example: 'Students on a tight budget learn to live within their means by cooking at home.'
  },
  {
    id: 'vi-33',
    type: 'vi-to-en',
    category: 'emotion',
    ielts: true,
    proverbVi: 'Chớ thấy sóng cả mà ngã tay chèo',
    englishTranslation: 'Don’t drop the oars just because the waves grow high',
    literalEn: 'Do not drop the oars upon seeing big waves',
    meaningVi: 'Gặp khó khăn lớn cũng không được nản lòng bỏ cuộc',
    meaningEn: 'Never give up or lose courage when facing major obstacles',
    noteVi: 'Dịch giữ nguyên hình ảnh con thuyền và sóng lớn nghe rất hào hùng và dễ hiểu.',
    noteEn: 'Keeping the boat-and-waves metaphor sounds vivid and inspiring in English.',
    example: 'Launching a startup is daunting, but as the Vietnamese proverb warns, don’t drop the oars just because the waves grow high.'
  },
  {
    id: 'vi-34',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Biết người biết ta, trăm trận trăm thắng',
    englishTranslation: 'Know yourself and know your opponent, and you will win every battle',
    literalEn: 'Know others and know yourself; in a hundred battles, a hundred victories',
    meaningVi: 'Hiểu rõ điểm mạnh yếu của bản thân và hoàn cảnh/đối thủ thì làm gì cũng chủ động thắng lợi',
    meaningEn: 'Understanding both your own strengths and the challenges ahead guarantees strategic success',
    noteVi: 'Bắt nguồn từ Binh pháp Tôn Tử, rất quen thuộc với người phương Tây.',
    noteEn: 'Originates from Sun Tzu’s Art of War; widely recognized by English speakers.',
    example: 'Good exam prep means knowing your weak skills—know yourself and the test format, and you will succeed.'
  },
  {
    id: 'vi-35',
    type: 'vi-to-en',
    category: 'work',
    ielts: true,
    proverbVi: 'Nhất nghệ tinh, nhất thân vinh',
    englishTranslation: 'Master one craft and you will prosper',
    literalEn: 'Master one trade, and your whole life will flourish',
    meaningVi: 'Giỏi sâu sắc một nghề chuyên môn sẽ mang lại sự nghiệp vững vàng và thành công',
    meaningEn: 'Deep mastery of a single skill brings lasting respect and prosperity',
    noteVi: 'Rất hay để đối chiếu với "Jack of all trades, master of none" trong chủ đề nghề nghiệp.',
    noteEn: 'Great contrast with "Jack of all trades, master of none" in career discussions.',
    example: 'In a competitive job market, mastering one craft deeply often leads to lasting success.'
  },
  {
    id: 'vi-36',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Giấy rách phải giữ lấy lề',
    englishTranslation: 'Keep your integrity even in hardship',
    literalEn: 'Even torn paper must keep its margin',
    meaningVi: 'Dù nghèo khó hay gặp nghịch cảnh vẫn phải giữ phẩm giá, đạo đức và nguyên tắc sống',
    meaningEn: 'Even in poverty or difficult times, preserve your dignity and moral principles',
    noteVi: 'Hình ảnh "torn paper must keep its margin" rất đặc sắc để chia sẻ giá trị văn hóa Việt.',
    noteEn: 'Distinctive Vietnamese metaphor for dignity and ethical standards.',
    example: 'My parents taught us to keep our integrity even in hardship—just as torn paper must still keep its margin.'
  },
  {
    id: 'vi-37',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Ăn trông nồi, ngồi trông hướng',
    englishTranslation: 'Mind your manners and read the room',
    literalEn: 'Watch the rice pot when eating; check your direction when sitting',
    meaningVi: 'Cư xử tinh tế, biết quan sát hoàn cảnh và để ý đến người xung quanh',
    meaningEn: 'Be observant, polite, and socially aware of those around you',
    noteVi: 'Tương đương hiện đại tiếng Anh: "Read the room" / "Mind your manners".',
    noteEn: 'Modern English equivalent: "Read the room" and "Mind your manners."',
    example: 'Growing up in a big family teaches you to read the room and be considerate of others.'
  },
  {
    id: 'vi-38',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Ăn chắc mặc bền',
    englishTranslation: 'Value durability and practicality over flashiness',
    literalEn: 'Eat solidly and wear what lasts',
    meaningVi: 'Đề cao tính thiết thực, chắc chắn và lâu bền hơn là hình thức hào nhoáng',
    meaningEn: 'Prioritize practicality, quality, and longevity over passing trends',
    noteVi: 'Rất hợp chủ đề tiêu dùng thông minh và thời trang bền vững (slow fashion).',
    noteEn: 'Ideal for IELTS topics on smart shopping and slow fashion.',
    example: 'Older generations tend to value durability and practicality over fast-fashion trends.'
  },
  {
    id: 'vi-39',
    type: 'vi-to-en',
    category: 'life',
    ielts: true,
    proverbVi: 'Có thực mới vực được đạo',
    englishTranslation: 'Basic needs come first / An army marches on its stomach',
    literalEn: 'Only with food can one uphold ideals',
    meaningVi: 'Phải đảm bảo đời sống vật chất cơ bản trước thì mới có sức theo đuổi lý tưởng cao đẹp',
    meaningEn: 'Practical survival and basic needs must be met before pursuing lofty ideals',
    noteVi: 'Hữu ích khi thảo luận về kinh tế và phúc lợi xã hội trong Speaking Part 3.',
    noteEn: 'Useful for economic development and social welfare discussions.',
    example: 'Before expecting citizens to focus on arts or leisure, basic needs must come first.'
  },
  {
    id: 'vi-40',
    type: 'vi-to-en',
    category: 'people',
    ielts: true,
    proverbVi: 'Một con ngựa đau, cả tàu bỏ cỏ',
    englishTranslation: 'When one suffers, the whole community feels it',
    literalEn: 'When one horse is in pain, the entire stable stops eating grass',
    meaningVi: 'Tinh thần đồng cảm sâu sắc, gắn bó sẻ chia nỗi đau chung trong gia đình/cộng đồng',
    meaningEn: 'Deep empathy and solidarity where the whole group shares one member’s hardship',
    noteVi: 'Hình ảnh giàu cảm xúc về sự đoàn kết; rất ấn tượng khi kể về gia đình hoặc cộng đồng.',
    noteEn: 'Poetic Vietnamese proverb expressing deep empathy and family solidarity.',
    example: 'We are a close-knit family—when one member goes through a tough time, everyone feels it and steps in to help.'
  }
];

const seenVi = new Set();
export const VIETNAMESE_PROVERBS_EN = [
  ...CORE_VIETNAMESE_PROVERBS_EN,
  ...EXTENDED_VIETNAMESE_PROVERBS_EN,
  ...expandViTuples(VI_PROVERBS_BATCH_1, 'vi-b1'),
  ...expandViTuples(VI_PROVERBS_BATCH_2, 'vi-b2')
].filter(item => {
  const k = item.proverbVi.trim().toLowerCase();
  if (seenVi.has(k)) return false;
  seenVi.add(k);
  return true;
});

export const ALL_IDIOMS = [...ENGLISH_IDIOMS, ...VIETNAMESE_PROVERBS_EN];
