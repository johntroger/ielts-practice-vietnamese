/**
 * src/data/grammarClinicData.js
 * Curated IELTS Grammar Error Clinic — 18 High-Frequency GRA & L1-Interference Cases
 * Bilingual (English / Vietnamese) with strict Cambridge examiner explanations.
 */

export const GRAMMAR_CLINIC_CATEGORIES = [
  { id: 'all', labelEn: 'All Traps', labelVi: 'Tất cả lỗi' },
  { id: 'comma-splice', labelEn: 'Comma Splices', labelVi: 'Phẩy ghép câu' },
  { id: 'sva', labelEn: 'Subject–Verb', labelVi: 'Hòa hợp C–V' },
  { id: 'tenses', labelEn: 'Tenses & Time', labelVi: 'Thì & Mốc thời gian' },
  { id: 'articles-nouns', labelEn: 'Articles & Plurals', labelVi: 'Mạo từ & Số nhiều' },
  { id: 'clauses-voice', labelEn: 'Clauses & Voice', labelVi: 'Mệnh đề & Bị động' },
  { id: 'l1-traps', labelEn: 'L1 Traps', labelVi: 'Bẫy dịch từ TV' }
];

export const GRAMMAR_CLINIC_CASES = [
  // 1. COMMA SPLICES & RUN-ONS
  {
    id: 'clinic-1',
    category: 'comma-splice',
    severity: 'critical',
    bandImpactEn: 'Caps GRA at Band 5.5',
    bandImpactVi: 'Giữ GRA ở mức Band 5.5',
    errorTagEn: 'Comma Splice',
    errorTagVi: 'Lỗi phẩy ghép câu (Comma Splice)',
    brokenSentence: 'Public transport is affordable, many commuters still prefer driving private cars.',
    errorSpan: 'affordable, many',
    correctedSentence: 'Public transport is affordable; however, many commuters still prefer driving private cars.',
    options: [
      'Public transport is affordable, however, many commuters still prefer driving private cars.',
      'Public transport is affordable; however, many commuters still prefer driving private cars.',
      'Public transport is affordable, many commuters still prefer to drive private cars.',
      'Although public transport is affordable, but many commuters still prefer driving private cars.'
    ],
    correctIndex: 1,
    explanationEn: 'Two independent clauses cannot be joined by a comma alone or with a bare conjunctive adverb like "however". Use a semicolon before "however," or a coordinating conjunction (e.g., ", but").',
    explanationVi: 'Không thể nối hai mệnh đề độc lập chỉ bằng dấu phẩy hoặc dấu phẩy kèm "however". Cần dùng dấu chấm phẩy trước "however," hoặc dùng liên từ kết hợp (", but").',
    goldenRuleEn: 'Clause 1; however, Clause 2   OR   Clause 1, but Clause 2',
    goldenRuleVi: 'Mệnh đề 1; however, Mệnh đề 2   HOẶC   Mệnh đề 1, but Mệnh đề 2',
    relatedUnitId: 'gr-b5-2'
  },
  {
    id: 'clinic-2',
    category: 'comma-splice',
    severity: 'critical',
    bandImpactEn: 'Caps GRA at Band 5.5',
    bandImpactVi: 'Giữ GRA ở mức Band 5.5',
    errorTagEn: 'Run-on Sentence',
    errorTagVi: 'Lỗi câu dính (Run-on Sentence)',
    brokenSentence: 'Technology saves workers considerable time it also increases stress levels.',
    errorSpan: 'time it',
    correctedSentence: 'Although technology saves workers considerable time, it also increases stress levels.',
    options: [
      'Technology saves workers considerable time, it also increases stress levels.',
      'Technology saves workers considerable time therefore it also increases stress levels.',
      'Although technology saves workers considerable time, it also increases stress levels.',
      'Technology saves workers considerable time because it also increases stress levels.'
    ],
    correctIndex: 2,
    explanationEn: 'Fusing two complete clauses without punctuation or a logical linker produces a run-on error. "Although" cleanly expresses the contrast while preserving a Band 7+ complex sentence.',
    explanationVi: 'Ghép hai mệnh đề hoàn chỉnh mà không có dấu câu hay liên từ gây ra lỗi câu dính (run-on). Dùng "Although" vừa sửa lỗi vừa tạo câu phức tương phản chuẩn Band 7+.',
    goldenRuleEn: 'Never fuse S + V with S + V without a connector or semicolon.',
    goldenRuleVi: 'Không bao giờ ghép trực tiếp S + V với S + V mà thiếu liên từ hoặc dấu chấm phẩy.',
    relatedUnitId: 'gr-col-u6'
  },
  {
    id: 'clinic-3',
    category: 'comma-splice',
    severity: 'high',
    bandImpactEn: 'Penalizes punctuation accuracy',
    bandImpactVi: 'Bị trừ điểm kiểm soát dấu câu',
    errorTagEn: 'Semicolon + Fanboys Misuse',
    errorTagVi: 'Dùng sai dấu câu với "Therefore"',
    brokenSentence: 'Air pollution is worsening rapidly, therefore governments must tighten emission standards.',
    errorSpan: 'rapidly, therefore',
    correctedSentence: 'Air pollution is worsening rapidly. Therefore, governments must tighten emission standards.',
    options: [
      'Air pollution is worsening rapidly, therefore governments must tighten emission standards.',
      'Air pollution is worsening rapidly; therefore, governments must tighten emission standards.',
      'Air pollution is worsening rapidly, so therefore governments must tighten emission standards.',
      'Air pollution is worsening rapidly therefore, governments must tighten emission standards.'
    ],
    correctIndex: 1,
    explanationEn: '"Therefore" is a conjunctive adverb, not a FANBOYS coordinating conjunction. When connecting two full sentences in one line, place a semicolon before it and a comma after it.',
    explanationVi: '"Therefore" là trạng từ liên kết, không phải liên từ FANBOYS. Khi nối hai câu đầy đủ trên cùng một dòng, bắt buộc đặt dấu chấm phẩy phía trước và dấu phẩy phía sau.',
    goldenRuleEn: 'Clause 1; therefore, Clause 2   OR   Clause 1. Therefore, Clause 2',
    goldenRuleVi: 'Mệnh đề 1; therefore, Mệnh đề 2   HOẶC   Mệnh đề 1. Therefore, Mệnh đề 2',
    relatedUnitId: 'gr-col-u10'
  },

  // 2. SUBJECT-VERB AGREEMENT
  {
    id: 'clinic-4',
    category: 'sva',
    severity: 'critical',
    bandImpactEn: 'Caps GRA at Band 5.5–6.0',
    bandImpactVi: 'Giữ GRA ở mức Band 5.5–6.0',
    errorTagEn: 'Intervening Plural Noun Trap',
    errorTagVi: 'Bẫy danh từ số nhiều xen giữa',
    brokenSentence: 'The rapid consumption of processed foods and sugary drinks contribute to childhood obesity.',
    errorSpan: 'contribute',
    correctedSentence: 'The rapid consumption of processed foods and sugary drinks contributes to childhood obesity.',
    options: [
      'The rapid consumption of processed foods and sugary drinks contribute to childhood obesity.',
      'The rapid consumption of processed foods and sugary drinks contributes to childhood obesity.',
      'The rapid consumption of processed foods and sugary drinks are contributing to childhood obesity.',
      'The rapid consumption of processed foods and sugary drinks have contributed to childhood obesity.'
    ],
    correctIndex: 1,
    explanationEn: 'The head noun is "consumption" (singular uncountable), not "foods and drinks" inside the prepositional phrase. Match the verb to the head subject: "contributes".',
    explanationVi: 'Danh từ chính của chủ ngữ là "consumption" (không đếm được, số ít), không phải "foods and drinks" trong cụm giới từ. Vì vậy động từ phải chia số ít: "contributes".',
    goldenRuleEn: 'Head Noun + [of + plural nouns] + SINGULAR Verb',
    goldenRuleVi: 'Danh từ chính + [of + danh từ số nhiều] + Động từ SỐ ÍT',
    relatedUnitId: 'gr-b5-1'
  },
  {
    id: 'clinic-5',
    category: 'sva',
    severity: 'high',
    bandImpactEn: 'Frequent Task 1 GRA error',
    bandImpactVi: 'Lỗi GRA cực hay gặp trong Task 1',
    errorTagEn: '"The number of" vs "A number of"',
    errorTagVi: 'Nhầm lẫn "The number of" và "A number of"',
    brokenSentence: 'The number of university graduates seeking overseas employment have tripled since 2015.',
    errorSpan: 'have tripled',
    correctedSentence: 'The number of university graduates seeking overseas employment has tripled since 2015.',
    options: [
      'The number of university graduates seeking overseas employment have tripled since 2015.',
      'The number of university graduates seeking overseas employment has tripled since 2015.',
      'The number of university graduates seeking overseas employment were tripled since 2015.',
      'A number of university graduates seeking overseas employment has tripled since 2015.'
    ],
    correctIndex: 1,
    explanationEn: '"The number of" refers to a single numerical figure, so it always takes a singular verb ("has tripled"). By contrast, "A number of" means "several" and takes a plural verb.',
    explanationVi: '"The number of" chỉ một con số duy nhất nên luôn đi với động từ số ít ("has tripled"). Ngược lại, "A number of" mang nghĩa "một vài/nhiều" và đi với động từ số nhiều.',
    goldenRuleEn: 'The number of + N(s) → IS / HAS   |   A number of + N(s) → ARE / HAVE',
    goldenRuleVi: 'The number of + N(s) → IS / HAS   |   A number of + N(s) → ARE / HAVE',
    relatedUnitId: 'gr-b5-1'
  },
  {
    id: 'clinic-6',
    category: 'sva',
    severity: 'high',
    bandImpactEn: 'Reduces error-free sentences ratio',
    bandImpactVi: 'Làm giảm tỷ lệ câu không lỗi',
    errorTagEn: 'Gerund Subject Agreement',
    errorTagVi: 'Chủ ngữ dạng V-ing chia sai số ít',
    brokenSentence: 'Investing heavily in public parks and cycling lanes improve overall urban liveability.',
    errorSpan: 'improve',
    correctedSentence: 'Investing heavily in public parks and cycling lanes improves overall urban liveability.',
    options: [
      'Investing heavily in public parks and cycling lanes improve overall urban liveability.',
      'Investing heavily in public parks and cycling lanes are improving overall urban liveability.',
      'Investing heavily in public parks and cycling lanes improves overall urban liveability.',
      'To invest heavily in public parks and cycling lanes have improved overall urban liveability.'
    ],
    correctIndex: 2,
    explanationEn: 'A single gerund phrase ("Investing heavily in...") acts as one singular activity, regardless of the plural nouns inside it. Therefore, use the singular verb "improves".',
    explanationVi: 'Một cụm danh động từ (V-ing) đứng làm chủ ngữ luôn được xem là một hành động số ít, bất kể bên trong có danh từ số nhiều. Động từ chính phải là "improves".',
    goldenRuleEn: 'Gerund Phrase (V-ing + ...) + SINGULAR Verb',
    goldenRuleVi: 'Cụm danh động từ (V-ing + ...) + Động từ SỐ ÍT',
    relatedUnitId: 'gr-col-u7'
  },

  // 3. TENSES & TIMEFRAMES
  {
    id: 'clinic-7',
    category: 'tenses',
    severity: 'critical',
    bandImpactEn: 'Caps Task 1 GRA at Band 5.5',
    bandImpactVi: 'Giữ điểm GRA Task 1 ở mức Band 5.5',
    errorTagEn: 'Present Perfect with Closed Past Date',
    errorTagVi: 'Dùng Hiện tại hoàn thành với năm quá khứ',
    brokenSentence: 'In 2010, the proportion of renewable energy usage has surged by nearly 25%.',
    errorSpan: 'has surged',
    correctedSentence: 'In 2010, the proportion of renewable energy usage surged by nearly 25%.',
    options: [
      'In 2010, the proportion of renewable energy usage has surged by nearly 25%.',
      'In 2010, the proportion of renewable energy usage surged by nearly 25%.',
      'In 2010, the proportion of renewable energy usage is surging by nearly 25%.',
      'In 2010, the proportion of renewable energy usage surges by nearly 25%.'
    ],
    correctIndex: 1,
    explanationEn: '"In 2010" is a finished, specific past timeframe. Present Perfect cannot be paired with closed past time markers; use Past Simple ("surged").',
    explanationVi: '"In 2010" là một mốc thời gian đã chấm dứt hoàn toàn trong quá khứ. Tuyệt đối không dùng Hiện tại hoàn thành; bắt buộc chia Quá khứ đơn ("surged").',
    goldenRuleEn: 'Closed past date (in 2010 / between 2000 and 2015) → Past Simple ONLY',
    goldenRuleVi: 'Mốc quá khứ đóng (in 2010 / between 2000 and 2015) → CHỈ dùng Quá khứ đơn',
    relatedUnitId: 'gr-col-u1'
  },
  {
    id: 'clinic-8',
    category: 'tenses',
    severity: 'high',
    bandImpactEn: 'Weakens Task 1 projection control',
    bandImpactVi: 'Giảm điểm ngữ pháp dự báo Task 1',
    errorTagEn: 'Missing Future Projection Frame',
    errorTagVi: 'Lỗi chia thì với mốc tương lai "By 2035"',
    brokenSentence: 'By 2035, electric vehicles will replace most petrol cars on major highways.',
    errorSpan: 'will replace',
    correctedSentence: 'By 2035, electric vehicles will have replaced most petrol cars on major highways.',
    options: [
      'By 2035, electric vehicles replaced most petrol cars on major highways.',
      'By 2035, electric vehicles have replaced most petrol cars on major highways.',
      'By 2035, electric vehicles will have replaced most petrol cars on major highways.',
      'By 2035, electric vehicles are replace most petrol cars on major highways.'
    ],
    correctIndex: 2,
    explanationEn: 'When describing an outcome completed prior to a future deadline ("By 2035"), the Future Perfect ("will have + V3") demonstrates strong Band 7.5+ temporal accuracy.',
    explanationVi: 'Khi diễn tả một sự việc hoàn tất trước một mốc thời gian tương lai ("By 2035"), thì Tương lai hoàn thành ("will have + V3") thể hiện độ chính xác Band 7.5+.',
    goldenRuleEn: 'By + Future Year → S + will have + V3/ed (or "is projected to...")',
    goldenRuleVi: 'By + Năm tương lai → S + will have + V3/ed (hoặc "is projected to...")',
    relatedUnitId: 'gr-col-u5'
  },
  {
    id: 'clinic-9',
    category: 'tenses',
    severity: 'high',
    bandImpactEn: 'Impacts Speaking Part 2 narrative score',
    bandImpactVi: 'Ảnh hưởng điểm kể chuyện Speaking Part 2',
    errorTagEn: '"Would" Used for Past State',
    errorTagVi: 'Dùng "would" cho trạng thái quá khứ',
    brokenSentence: 'When I was a child, I would live in a small coastal town near Da Nang.',
    errorSpan: 'would live',
    correctedSentence: 'When I was a child, I used to live in a small coastal town near Da Nang.',
    options: [
      'When I was a child, I would live in a small coastal town near Da Nang.',
      'When I was a child, I used to live in a small coastal town near Da Nang.',
      'When I was a child, I am used to living in a small coastal town near Da Nang.',
      'When I was a child, I use to live in a small coastal town near Da Nang.'
    ],
    correctIndex: 1,
    explanationEn: '"Would" can only describe repeated past actions (e.g., "we would swim"), never past states (live, be, know, have). Use "used to + infinitive" for past states.',
    explanationVi: '"Would" chỉ dùng cho hành động lặp đi lặp lại trong quá khứ (như "would swim"), không bao giờ dùng cho động từ chỉ trạng thái (live, be, know). Hãy dùng "used to + V".',
    goldenRuleEn: 'Past state (live/be/have) → used to + V   |   Repeated action → used to / would + V',
    goldenRuleVi: 'Trạng thái quá khứ → used to + V   |   Hành động lặp lại → used to / would + V',
    relatedUnitId: 'gr-col-u3'
  },

  // 4. ARTICLES, PLURALS & COUNTABILITY
  {
    id: 'clinic-10',
    category: 'articles-nouns',
    severity: 'high',
    bandImpactEn: 'Most persistent Band 6.0 ceiling',
    bandImpactVi: 'Lỗi dai dẳng kìm hãm mốc Band 6.0',
    errorTagEn: 'Uncountable Noun Pluralization',
    errorTagVi: 'Thêm "s" vào danh từ không đếm được',
    brokenSentence: 'Online courses provide students with valuable informations and practical advices.',
    errorSpan: 'informations and practical advices',
    correctedSentence: 'Online courses provide students with valuable information and practical advice.',
    options: [
      'Online courses provide students with valuable informations and practical advices.',
      'Online courses provide students with a valuable information and practical advice.',
      'Online courses provide students with valuable information and practical advice.',
      'Online courses provide students with many valuable informations and advices.'
    ],
    correctIndex: 2,
    explanationEn: '"Information", "advice", "equipment", "research", and "knowledge" are strictly uncountable in English. They never take a plural "-s" or "a/an".',
    explanationVi: '"Information", "advice", "equipment", "research", "knowledge" là các danh từ không đếm được trong tiếng Anh. Tuyệt đối không thêm "-s" hoặc mạo từ "a/an".',
    goldenRuleEn: 'Uncountable: information, advice, research, equipment → NO -s, NO a/an',
    goldenRuleVi: 'Không đếm được: information, advice, research, equipment → KHÔNG -s, KHÔNG a/an',
    relatedUnitId: 'gr-col-u8'
  },
  {
    id: 'clinic-11',
    category: 'articles-nouns',
    severity: 'high',
    bandImpactEn: 'Weakens academic noun control',
    bandImpactVi: 'Giảm độ chính xác cụm danh từ học thuật',
    errorTagEn: 'Unnecessary "The" on General Plurals',
    errorTagVi: 'Thừa mạo từ "The" trước danh từ số nhiều nói chung',
    brokenSentence: 'In modern society, the children spend far too much time playing video games.',
    errorSpan: 'the children',
    correctedSentence: 'In modern society, children spend far too much time playing video games.',
    options: [
      'In modern society, the children spend far too much time playing video games.',
      'In modern society, children spend far too much time playing video games.',
      'In modern society, a children spend far too much time playing video games.',
      'In modern society, the child spend far too much time playing video games.'
    ],
    correctIndex: 1,
    explanationEn: 'When referring to a group in general ("children everywhere", "governments globally"), use the zero article with plural nouns. Only use "the" when referring to a specific group.',
    explanationVi: 'Khi nói về một nhóm đối tượng nói chung (trẻ em nói chung, xã hội nói chung), dùng mạo từ rỗng (không có "the"). Chỉ dùng "the" khi đã xác định rõ nhóm nào.',
    goldenRuleEn: 'General plural/uncountable concept → ZERO article (Ø)',
    goldenRuleVi: 'Khái niệm số nhiều / không đếm được nói chung → KHÔNG dùng "the"',
    relatedUnitId: 'gr-col-u9'
  },
  {
    id: 'clinic-12',
    category: 'articles-nouns',
    severity: 'polish',
    bandImpactEn: 'Distinguishes Band 6.5 from Band 7.5',
    bandImpactVi: 'Phân biệt rõ Band 6.5 và Band 7.5',
    errorTagEn: '"Less" vs "Fewer" Confusion',
    errorTagVi: 'Nhầm "less" với "fewer"',
    brokenSentence: 'If public buses were more reliable, there would be less private cars on the roads.',
    errorSpan: 'less private cars',
    correctedSentence: 'If public buses were more reliable, there would be fewer private cars on the roads.',
    options: [
      'If public buses were more reliable, there would be less private cars on the roads.',
      'If public buses were more reliable, there would be fewer private cars on the roads.',
      'If public buses were more reliable, there would be lesser private cars on the roads.',
      'If public buses were more reliable, there would be little private cars on the roads.'
    ],
    correctIndex: 1,
    explanationEn: 'Use "fewer" with countable plural nouns ("fewer cars, fewer students"). Reserve "less" for uncountable nouns ("less traffic, less pollution, less money").',
    explanationVi: 'Dùng "fewer" với danh từ đếm được số nhiều ("fewer cars, fewer students"). Dùng "less" với danh từ không đếm được ("less traffic, less pollution").',
    goldenRuleEn: 'Fewer + Countable Plural   |   Less + Uncountable Noun',
    goldenRuleVi: 'Fewer + Đếm được số nhiều   |   Less + Không đếm được',
    relatedUnitId: 'gr-col-u11'
  },

  // 5. CLAUSES, PASSIVE & CONDITIONALS
  {
    id: 'clinic-13',
    category: 'clauses-voice',
    severity: 'high',
    bandImpactEn: 'Reduces Task 1 Process accuracy',
    bandImpactVi: 'Trừ điểm ngữ pháp bài Process Task 1',
    errorTagEn: 'Missing Passive with Intransitive Trap',
    errorTagVi: 'Chia bị động sai cho nội động từ',
    brokenSentence: 'Traffic accidents are often happened when drivers ignore urban speed limits.',
    errorSpan: 'are often happened',
    correctedSentence: 'Traffic accidents often happen when drivers ignore urban speed limits.',
    options: [
      'Traffic accidents are often happened when drivers ignore urban speed limits.',
      'Traffic accidents often happen when drivers ignore urban speed limits.',
      'Traffic accidents are often happening by drivers ignoring urban speed limits.',
      'Traffic accidents were often been happened when drivers ignore urban speed limits.'
    ],
    correctIndex: 1,
    explanationEn: 'Intransitive verbs like "happen", "occur", "arise", "appear", and "increase" cannot take passive voice because they have no direct object.',
    explanationVi: 'Các nội động từ như "happen", "occur", "arise", "appear", "increase" không có tân ngữ trực tiếp nên tuyệt đối KHÔNG thể chia thể bị động.',
    goldenRuleEn: 'Never passive: happen, occur, arise, consist of, appear, remain',
    goldenRuleVi: 'Không bao giờ bị động: happen, occur, arise, consist of, appear, remain',
    relatedUnitId: 'gr-col-u18'
  },
  {
    id: 'clinic-14',
    category: 'clauses-voice',
    severity: 'high',
    bandImpactEn: 'Penalizes complex sentence accuracy',
    bandImpactVi: 'Mất điểm độ chính xác câu phức',
    errorTagEn: 'Relative Clause "that" After Comma',
    errorTagVi: 'Dùng "that" trong mệnh đề quan hệ không xác định',
    brokenSentence: 'Solar energy, that is completely renewable, represents a sustainable long-term option.',
    errorSpan: ', that is',
    correctedSentence: 'Solar energy, which is completely renewable, represents a sustainable long-term option.',
    options: [
      'Solar energy, that is completely renewable, represents a sustainable long-term option.',
      'Solar energy, which is completely renewable, represents a sustainable long-term option.',
      'Solar energy, who is completely renewable, represents a sustainable long-term option.',
      'Solar energy, what is completely renewable, represents a sustainable long-term option.'
    ],
    correctIndex: 1,
    explanationEn: 'In non-defining relative clauses (enclosed by commas), "that" is strictly forbidden. Always use "which" for things/ideas and "who" for people.',
    explanationVi: 'Trong mệnh đề quan hệ không xác định (có dấu phẩy ngăn cách), tuyệt đối cấm dùng "that". Phải dùng "which" cho sự vật/ý tưởng và "who" cho người.',
    goldenRuleEn: 'Comma + that → FORBIDDEN! Use ", which ..." or ", who ..."',
    goldenRuleVi: 'Dấu phẩy + that → CẤM! Hãy dùng ", which ..." hoặc ", who ..."',
    relatedUnitId: 'gr-b6-2'
  },
  {
    id: 'clinic-15',
    category: 'clauses-voice',
    severity: 'polish',
    bandImpactEn: 'Prevents Band 7.5+ inversion credit',
    bandImpactVi: 'Mất điểm cộng đảo ngữ Band 7.5+',
    errorTagEn: 'Missing Inversion After "Not only"',
    errorTagVi: 'Quên đảo ngữ sau "Not only"',
    brokenSentence: 'Not only exercise improves physical health, but it also alleviates mental stress.',
    errorSpan: 'Not only exercise improves',
    correctedSentence: 'Not only does exercise improve physical health, but it also alleviates mental stress.',
    options: [
      'Not only exercise improves physical health, but it also alleviates mental stress.',
      'Not only does exercise improves physical health, but it also alleviates mental stress.',
      'Not only does exercise improve physical health, but it also alleviates mental stress.',
      'Not only improves exercise physical health, but it also alleviates mental stress.'
    ],
    correctIndex: 2,
    explanationEn: 'When "Not only" opens a sentence, invert the auxiliary verb before the subject and keep the main verb in base form: "Not only does exercise improve...".',
    explanationVi: 'Khi "Not only" đứng đầu câu, bắt buộc đảo trợ động từ lên trước chủ ngữ và đưa động từ chính về nguyên mẫu: "Not only does exercise improve...".',
    goldenRuleEn: 'Not only + aux (do/does/did/can/has) + S + bare V, but + S + also + V',
    goldenRuleVi: 'Not only + trợ động từ + S + V nguyên mẫu, but + S + also + V',
    relatedUnitId: 'gr-b7-3'
  },

  // 6. VIETNAMESE L1 INTERFERENCE TRAPS
  {
    id: 'clinic-16',
    category: 'l1-traps',
    severity: 'critical',
    bandImpactEn: 'Classic L1 error capping GRA at 5.5',
    bandImpactVi: 'Lỗi kinh điển tiếng Việt giữ GRA ở 5.5',
    errorTagEn: 'Double Conjunction (Although... but)',
    errorTagVi: 'Lỗi lặp cặp "Although... but" (Mặc dù... nhưng)',
    brokenSentence: 'Although studying abroad is very expensive, but it offers unparalleled career prospects.',
    errorSpan: 'but it offers',
    correctedSentence: 'Although studying abroad is very expensive, it offers unparalleled career prospects.',
    options: [
      'Although studying abroad is very expensive, but it offers unparalleled career prospects.',
      'Although studying abroad is very expensive, it offers unparalleled career prospects.',
      'Despite studying abroad is very expensive, it offers unparalleled career prospects.',
      'Although studying abroad is very expensive, however it offers unparalleled career prospects.'
    ],
    correctIndex: 1,
    explanationEn: 'Unlike Vietnamese ("Mặc dù... nhưng..."), English allows only ONE conjunction to link two clauses. Drop "but" when using "Although", or drop "Although" when using "but".',
    explanationVi: 'Khác với tiếng Việt ("Mặc dù... nhưng..."), tiếng Anh chỉ dùng MỘT liên từ nối hai mệnh đề. Bỏ "but" khi đã có "Although", hoặc bỏ "Although" khi dùng "but".',
    goldenRuleEn: 'Choose ONE: Although A, B   OR   A, but B   (NEVER both)',
    goldenRuleVi: 'Chỉ chọn MỘT: Although A, B   HOẶC   A, but B   (KHÔNG dùng cả hai)',
    relatedUnitId: 'gr-b6-1'
  },
  {
    id: 'clinic-17',
    category: 'l1-traps',
    severity: 'critical',
    bandImpactEn: 'Classic L1 error capping GRA at 5.5',
    bandImpactVi: 'Lỗi kinh điển tiếng Việt giữ GRA ở 5.5',
    errorTagEn: 'Double Conjunction (Because... so)',
    errorTagVi: 'Lỗi lặp cặp "Because... so" (Bởi vì... nên)',
    brokenSentence: 'Because housing costs have soared in cities, so many young adults live with their parents.',
    errorSpan: 'so many young adults',
    correctedSentence: 'Because housing costs have soared in cities, many young adults live with their parents.',
    options: [
      'Because housing costs have soared in cities, so many young adults live with their parents.',
      'Because of housing costs have soared in cities, many young adults live with their parents.',
      'Because housing costs have soared in cities, many young adults live with their parents.',
      'Because housing costs have soared in cities, therefore many young adults live with their parents.'
    ],
    correctIndex: 2,
    explanationEn: 'Never pair "Because" with "so" or "therefore" in the same sentence. Remove "so" to keep the subordinating complex sentence grammatically clean.',
    explanationVi: 'Không bao giờ dùng cả "Because" lẫn "so" hoặc "therefore" trong cùng một câu. Hãy bỏ "so" để tạo thành câu phức nhân quả hoàn chỉnh.',
    goldenRuleEn: 'Choose ONE: Because A, B   OR   A, so B   (NEVER both)',
    goldenRuleVi: 'Chỉ chọn MỘT: Because A, B   HOẶC   A, so B   (KHÔNG dùng cả hai)',
    relatedUnitId: 'gr-b5-3'
  },
  {
    id: 'clinic-18',
    category: 'l1-traps',
    severity: 'high',
    bandImpactEn: 'Reduces academic precision',
    bandImpactVi: 'Giảm độ chuẩn xác văn phong học thuật',
    errorTagEn: '"Despite" + Full Clause Error',
    errorTagVi: 'Dùng "Despite" + Mệnh đề (S + V)',
    brokenSentence: 'Despite electric cars emit zero tailpipe fumes, their battery production creates waste.',
    errorSpan: 'Despite electric cars emit',
    correctedSentence: 'Despite emitting zero tailpipe fumes, electric cars still create waste during battery production.',
    options: [
      'Despite electric cars emit zero tailpipe fumes, their battery production creates waste.',
      'In spite of electric cars emit zero tailpipe fumes, their battery production creates waste.',
      'Despite emitting zero tailpipe fumes, electric cars still create waste during battery production.',
      'Although emitting zero tailpipe fumes, their battery production creates waste.'
    ],
    correctIndex: 2,
    explanationEn: '"Despite" and "In spite of" are prepositions: they MUST be followed by a noun phrase, gerund (V-ing), or "the fact that + clause" — never directly by a full clause.',
    explanationVi: '"Despite" và "In spite of" là giới từ: bắt buộc theo sau là cụm danh từ, V-ing, hoặc "the fact that + mệnh đề", không đi trực tiếp với S + V.',
    goldenRuleEn: 'Despite + Noun / V-ing / the fact that S+V   |   Although + S+V',
    goldenRuleVi: 'Despite + Danh từ / V-ing / the fact that S+V   |   Although + S+V',
    relatedUnitId: 'gr-b6-1'
  }
];
