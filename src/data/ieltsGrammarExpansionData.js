/**
 * src/data/ieltsGrammarExpansionData.js
 * 10 Essential IELTS Academic Grammar Units (Cambridge Grammar for IELTS Expansion)
 * Covers: Gerunds/Infinitives, Data & Academic Prepositions, Parallelism, Word Forms & Modifiers,
 * Reduced Relative & Past Participles, Subjunctive & Wish, Noun Clauses, Ellipsis & Substitution,
 * Causative & Control Verbs, and Academic Punctuation Mastery.
 */

export const IELTS_GRAMMAR_EXPANSION_PACK = [
  {
    id: 'gr-exp-1',
    unit: 21,
    title: 'Gerunds vs. Infinitives in Academic English (Danh động từ V-ing vs Động từ nguyên mẫu To-V)',
    titleEn: 'Gerunds vs. Infinitives in Academic English (V-ing vs To-V Patterns)',
    topic: 'Policy Proposals & Academic Actions',
    bandTarget: 'Band 6.0 - 6.5',
    bandLevel: '6.0',
    formula: 'Suggest / Avoid / Consider / Risk / Prevent sb from + V-ing   |   Enable / Allow / Encourage / Force sb + to V   |   Make / Let sb + bare V',
    formulaEn: 'Suggest / Avoid / Consider / Risk / Prevent sb from + V-ing   |   Enable / Allow / Encourage / Force sb + to V   |   Make / Let sb + bare V',
    rationale: 'Lỗi chia sai dạng động từ theo sau động từ chính (như "suggest to do", "avoid to use", "make students to study") là lỗi GRA phổ biến nhất ở Band 5.5–6.0. Ngoài ra, cần phân biệt cặp động từ đổi nghĩa: "stop smoking" (bỏ hút thuốc) khác hẳn "stop to smoke" (dừng lại để hút thuốc), và "be used to + V-ing" (quen với) khác "used to + V" (đã từng).',
    rationaleEn: 'Misusing verb patterns (e.g., "suggest to do", "avoid to use", "make students to study") is one of the most frequent GRA errors at Band 5.5–6.0. Candidates must also distinguish meaning shifts such as "stop smoking" (quit) vs "stop to smoke" (pause in order to smoke), and "be used to + V-ing" (accustomed to) vs "used to + V" (past habit).',
    basicSentence: 'Many experts suggest to invest more money in renewable energy to avoid to damage the planet.',
    band8Sentence: 'Many experts suggest investing substantial capital in renewable energy to avoid causing irreversible ecological damage.',
    prompt: 'Chọn câu áp dụng chính xác quy tắc Gerund (V-ing) và Infinitive (to V):',
    promptEn: 'Select the sentence that applies Gerund (V-ing) and Infinitive (to V) verb patterns accurately:',
    modelAnswer: 'Municipal authorities should consider expanding metro networks to encourage commuters to abandon private vehicles.',
    drills: [
      {
        question: 'Which sentence uses Gerund and Infinitive patterns with 100% grammatical accuracy?',
        questionVi: 'Câu nào sử dụng chính xác hoàn toàn cấu trúc Gerund (V-ing) và Infinitive (to V)?',
        options: [
          'Policy analysts suggest to subsidize electric buses to prevent commuters to drive alone.',
          'Policy analysts suggest subsidizing electric buses to prevent commuters from driving alone.',
          'Policy analysts suggest subsidize electric buses to prevent commuters driving alone.',
          'Policy analysts suggest to subsidizing electric buses for preventing commuters from drive alone.'
        ],
        correctIndex: 1,
        explanation: '"Suggest" bắt buộc đi với V-ing ("suggest subsidizing") và "prevent" đi theo công thức "prevent + sb + from + V-ing" ("prevent commuters from driving").',
        explanationEn: '"Suggest" strictly requires a gerund ("suggest subsidizing") and "prevent" takes the pattern "prevent + object + from + V-ing" ("prevent commuters from driving").'
      }
    ]
  },
  {
    id: 'gr-exp-2',
    unit: 22,
    title: 'Academic Prepositions for Task 1 Data, Maps & Task 2 Verbs (Giới từ số liệu, Bản đồ & Động từ học thuật)',
    titleEn: 'Academic Prepositions for Task 1 Data, Maps & Task 2 Verbs',
    topic: 'Charts, Maps & Academic Collocations',
    bandTarget: 'Band 6.5 - 7.0',
    bandLevel: '6.5',
    formula: 'Increase BY [mức chênh lệch] | Increase TO [mức đích] | An increase OF [lượng tăng] | Between A and B | From A to B | Discuss/Mention/Emphasise + Ø (NO "about/on")',
    formulaEn: 'Increase BY [margin] | Increase TO [final figure] | An increase OF [amount] | Between A and B | From A to B | Discuss/Mention/Emphasise + Ø (NO "about/on")',
    rationale: 'Trong Writing Task 1, nhầm lẫn "rose by 20%" (tăng thêm 20%) với "rose to 20%" (tăng lên mức 20%) làm sai lệch hoàn toàn số liệu. Ở dạng Map, "in the north of the city" (nằm bên trong phía bắc thành phố) khác "to the north of the city" (nằm bên ngoài về hướng bắc). Ở Task 2, tuyệt đối tránh thừa giới từ sau ngoại động từ như "discuss about" hay "emphasise on".',
    rationaleEn: 'In Writing Task 1, confusing "rose by 20%" (margin of change) with "rose to 20%" (endpoint) distorts data accuracy. In Maps, "in the north of the town" (inside) differs from "to the north of the town" (outside). In Task 2, avoid redundant prepositions after transitive verbs such as "discuss", "mention", "emphasise", and "affect".',
    basicSentence: 'In 2020, solar power increased to 15%, from 10% to 25%, and this essay will discuss about its benefits.',
    band8Sentence: 'Between 2015 and 2020, solar power generation rose by 15 percentage points to reach 25%, and this essay will discuss its long-term economic merits.',
    prompt: 'Chọn câu sử dụng chính xác giới từ mô tả số liệu Task 1 và động từ học thuật:',
    promptEn: 'Select the sentence using accurate Task 1 data prepositions and academic verb collocations:',
    modelAnswer: 'Between 2010 and 2020, annual rail ridership experienced an increase of 30%, rising from 40 million to 52 million passengers.',
    drills: [
      {
        question: 'If unemployment rose from 5% to 8%, which sentence reports the data with accurate prepositions?',
        questionVi: 'Nếu tỷ lệ thất nghiệp tăng từ 5% lên 8%, câu nào dùng đúng giới từ mô tả số liệu?',
        options: [
          'Unemployment increased to 3%, reaching a peak by 8% between 2018 to 2020.',
          'Unemployment increased by 3 percentage points, rising from 5% to 8% between 2018 and 2020.',
          'Unemployment increased of 3 percentage points, rising between 5% to 8% from 2018 and 2020.',
          'Unemployment rose at 3%, peaking to 8% during 2018 and 2020.'
        ],
        correctIndex: 1,
        explanation: 'Tăng thêm 3 điểm phần trăm dùng "increased by 3 percentage points"; mức từ 5% lên 8% dùng "from 5% to 8%"; cặp mốc thời gian dùng "between 2018 and 2020".',
        explanationEn: 'Use "increase by" for the margin of change (+3 percentage points), "from X to Y" for endpoints, and "between A and B" (never "between A to B") for time intervals.'
      }
    ]
  },
  {
    id: 'gr-exp-3',
    unit: 23,
    title: 'Parallelism & Balanced Academic Listing (Cấu trúc song song trong liệt kê & so sánh)',
    titleEn: 'Parallelism & Balanced Academic Listing',
    topic: 'Academic Style & Argument Balance',
    bandTarget: 'Band 6.5 - 7.5',
    bandLevel: '6.5',
    formula: 'A, B, and C (cùng từ loại: Noun/Noun/Noun hoặc V/V/V) | Not only + [X] but also + [X] | Both + [X] and + [X] | Rather than + [X]',
    formulaEn: 'A, B, and C (identical grammatical form: N/N/N or V/V/V) | Not only + [X] but also + [X] | Both + [X] and + [X] | Rather than + [X]',
    rationale: 'Cấu trúc song song (Parallelism) là dấu ấn của văn phong học thuật Band 7.0+. Khi liệt kê chuỗi lợi ích hoặc dùng cặp liên từ tương quan (both...and, either...or, not only...but also), mọi thành phần phải đồng nhất về dạng ngữ pháp. Trộn lẫn danh từ, V-ing và to-V trong cùng một chuỗi sẽ làm câu gãy nhịp và mất điểm GRA.',
    rationaleEn: 'Parallelism is a hallmark of Band 7.0+ academic prose. Whenever listing items or using correlative conjunctions (both...and, either...or, not only...but also, rather than), every element must share the same grammatical form. Mixing nouns, gerunds, and infinitives breaks syntactic symmetry.',
    basicSentence: 'Regular exercise helps workers to reduce stress, improving sleep quality, and higher productivity.',
    band8Sentence: 'Regular physical exercise helps workers reduce chronic stress, improve sleep quality, and sustain higher workplace productivity.',
    prompt: 'Chọn câu đảm bảo cấu trúc song song (Parallelism) chuẩn xác nhất:',
    promptEn: 'Choose the sentence that maintains strict grammatical parallelism:',
    modelAnswer: 'Effective urban planning requires investing in public transit, preserving green spaces, and regulating commercial zoning.',
    drills: [
      {
        question: 'Which sentence demonstrates flawless grammatical parallelism in an IELTS Task 2 argument?',
        questionVi: 'Câu nào thể hiện cấu trúc song song (Parallelism) hoàn hảo trong bài viết Task 2?',
        options: [
          'Remote work allows employees to save commuting time, lowering living costs, and better family balance.',
          'Remote work allows employees to save commuting time, lower living costs, and achieve better work-life balance.',
          'Remote work allows employees saving commuting time, to lower living costs, and achieving work-life balance.',
          'Remote work allows both saving commuting time and employees can lower living costs.'
        ],
        correctIndex: 1,
        explanation: 'Ba động từ theo sau "allows employees to..." đều ở dạng nguyên mẫu đồng nhất: "save..., lower..., and achieve...".',
        explanationEn: 'All three coordinated verbs after "allows employees to" share the exact same bare-infinitive form: "save..., lower..., and achieve...".'
      }
    ]
  },
  {
    id: 'gr-exp-4',
    unit: 24,
    title: 'Word Forms & Academic Modifiers (Tính từ vs Trạng từ, Tính từ -ed/-ing & Gradable Adjectives)',
    titleEn: 'Word Forms & Academic Modifiers (Adj vs Adv, -ed/-ing & Gradable Adjectives)',
    topic: 'Task 1 Trend Precision & Lexical Accuracy',
    bandTarget: 'Band 6.0 - 7.0',
    bandLevel: '6.5',
    formula: 'Verb + Adverb (rose sharply)   ↔   a/an + Adjective + Noun (a sharp rise)   |   Non-gradable Adj (enormous, essential, crucial) → absolutely / utterly (KHÔNG dùng "very")',
    formulaEn: 'Verb + Adverb (rose sharply)   ↔   a/an + Adjective + Noun (a sharp rise)   |   Non-gradable Adj (enormous, essential, crucial) → absolutely / utterly (NEVER "very")',
    rationale: 'Người học rất dễ nhầm loại từ khi paraphrase Task 1 (viết "rose dramatic" thay vì "rose dramatically", hoặc "a dramatically rise") và hay ghép "very" với tính từ cực đại ("very enormous", "very vital"). Ngoài ra, phân biệt "economic" (thuộc kinh tế) vs "economical" (tiết kiệm) và "-ed" (cảm xúc) vs "-ing" (bản chất gây cảm xúc) giúp tăng điểm cả LR lẫn GRA.',
    rationaleEn: 'Candidates frequently confuse word forms in Task 1 (writing "rose dramatic" instead of "rose dramatically") or pair "very" with extreme non-gradable adjectives ("very enormous"). Mastering Verb+Adv ↔ Adj+Noun transformations and -ed/-ing distinctions elevates both GRA and LR.',
    basicSentence: 'Between 2005 and 2015, online retail grew dramatic, creating a very enormous impact on local shops.',
    band8Sentence: 'Between 2005 and 2015, online retail expanded dramatically, exerting an utterly transformative impact on traditional brick-and-mortar stores.',
    prompt: 'Chọn câu sử dụng chuẩn xác loại từ (Word Forms) và trạng từ bổ nghĩa:',
    promptEn: 'Select the sentence with accurate word forms and academic modifiers:',
    modelAnswer: 'There was a moderate decline in coal consumption, whereas wind power output grew steadily throughout the decade.',
    drills: [
      {
        question: 'Which sentence uses word forms and modifiers accurately without gradability errors?',
        questionVi: 'Câu nào sử dụng chính xác loại từ và bổ nghĩa mà không mắc lỗi tính từ cực đại?',
        options: [
          'The city experienced a steadily growth in tourism, which had a very enormous benefit for local businesses.',
          'The city experienced steady growth in tourism, which proved enormously beneficial for local businesses.',
          'The city grew steady in tourism, creating an economical and interested environment for visitors.',
          'Tourism in the city rose significant, bringing very essential revenues to municipal budgets.'
        ],
        correctIndex: 1,
        explanation: '"Steady" (tính từ) bổ nghĩa cho danh từ "growth"; "enormously" (trạng từ) bổ nghĩa cho tính từ "beneficial". Các phương án khác sai loại từ ("steadily growth", "rose significant") hoặc sai "very + non-gradable".',
        explanationEn: '"Steady" (adjective) correctly modifies the noun "growth", and "enormously" (adverb) properly modifies the adjective "beneficial". The distractors contain word-form or gradability errors.'
      }
    ]
  },
  {
    id: 'gr-exp-5',
    unit: 25,
    title: 'Reduced Relative Clauses, Past Participles & Avoiding Dangling Participles (Rút gọn mệnh đề quan hệ V3/ed & Phân từ treo)',
    titleEn: 'Reduced Relative Clauses, Past Participles & Avoiding Dangling Participles',
    topic: 'Task 1 Processes, Maps & Task 2 Conciseness',
    bandTarget: 'Band 7.0 - 8.0',
    bandLevel: '7.0',
    formula: 'Passive Reduction: N + V3/ed (Products manufactured in Asia...) | Past Participle Clause: Faced with / Driven by + N, S + V | Having + V3, S + V (cùng chủ ngữ!)',
    formulaEn: 'Passive Reduction: N + V3/ed (Products manufactured in Asia...) | Past Participle Clause: Faced with / Driven by + N, S + V | Having + V3, S + V (Same subject mandatory!)',
    rationale: 'Rút gọn mệnh đề quan hệ bị động (V3/ed) và mệnh đề phân từ quá khứ giúp câu văn cô đọng, giàu thông tin ở Band 7.5–8.0. Tuy nhiên, bắt buộc chủ ngữ của mệnh đề chính phải là đối tượng thực hiện/chịu tác động của cụm phân từ đầu câu — nếu lệch chủ ngữ sẽ phạm lỗi Dangling Participle ("Walking to school, the rain started").',
    rationaleEn: 'Passive reduced relative clauses (V3/ed) and past participle openings ("Faced with...", "Having completed...") pack academic precision into Band 7.5–8.0 prose. Crucially, the subject of the main clause MUST match the implied subject of the participle to avoid dangling modifiers.',
    basicSentence: 'When they are faced with rising housing prices, many young couples delay marriage. The bridge which was built in 1990 was replaced.',
    band8Sentence: 'Faced with escalating housing costs, many young couples postpone marriage, while the bridge constructed in 1990 was subsequently replaced.',
    prompt: 'Chọn câu áp dụng chính xác phân từ quá khứ (Past Participle) mà không mắc lỗi phân từ treo:',
    promptEn: 'Select the sentence using a past/perfect participle clause cleanly without a dangling modifier:',
    modelAnswer: 'Having analyzed decades of meteorological data, climatologists concluded that coastal erosion is accelerating.',
    drills: [
      {
        question: 'Which sentence avoids a dangling participle and uses reduced clauses accurately?',
        questionVi: 'Câu nào tránh được lỗi phân từ treo (Dangling Participle) và rút gọn mệnh đề chính xác?',
        options: [
          'Walking through the historic district, the ancient temples amazed every tourist.',
          'Faced with mounting landfill waste, several European nations have introduced strict recycling mandates.',
          'Having completed the highway expansion, traffic congestion dropped by 30% immediately.',
          'Products producing in automated factories tend to have lower unit costs.'
        ],
        correctIndex: 1,
        explanation: '"Faced with mounting landfill waste" có chủ ngữ ngầm là "several European nations" — khớp hoàn toàn với chủ ngữ mệnh đề chính. Các câu A, C bị lỗi phân từ treo (temples không biết đi bộ; traffic congestion không tự xây cao tốc), còn D phải là "produced" (bị động).',
        explanationEn: 'In B, "several European nations" is logically the subject "faced with mounting landfill waste". A and C suffer from dangling participles, while D requires the passive participle "produced".'
      }
    ]
  },
  {
    id: 'gr-exp-6',
    unit: 26,
    title: 'Subjunctive Mood, Wish / If Only & High-Impact Recommendations (Thức giả định & Câu ước Band 7.5+)',
    titleEn: 'Subjunctive Mood, Wish / If Only & High-Impact Recommendations',
    topic: 'Task 2 Policy Recommendations & Speaking Reflection',
    bandTarget: 'Band 7.0 - 8.0',
    bandLevel: '7.5',
    formula: 'It is imperative / crucial / recommended that + S + (should) + V nguyên mẫu   |   It is high time + S + V2/ed   |   Wish / If only + Past Simple (hiện tại) / Past Perfect (quá khứ)',
    formulaEn: 'It is imperative / crucial / recommended that + S + bare V   |   It is high time + S + Past Simple   |   Wish / If only + Past Simple (present) / Past Perfect (past regret)',
    rationale: 'Trong đoạn giải pháp hoặc kết bài Writing Task 2, thức giả định ("It is imperative that the government regulate...") tạo sắc thái trang trọng, chuẩn học thuật Band 8.0. Trong Speaking Part 2–3, dùng linh hoạt "I wish I had + V3" (tiếc nuối quá khứ) và "It is high time authorities took action" giúp ghi điểm GRA vượt trội.',
    rationaleEn: 'The mandative subjunctive ("It is imperative that the government regulate...") delivers authoritative Band 8.0 register in Task 2 conclusions and policy arguments. In Speaking Parts 2–3, "wish + Past Perfect" and "It is high time + Past Simple" demonstrate sophisticated hypothetical control.',
    basicSentence: 'It is very important that the government invests in public hospitals, and it is time to take action now.',
    band8Sentence: 'It is imperative that the government invest in preventative healthcare, as it is high time policymakers addressed chronic hospital overcrowding.',
    prompt: 'Chọn câu áp dụng chuẩn xác thức giả định (Subjunctive) hoặc cấu trúc "It is high time":',
    promptEn: 'Choose the sentence applying the mandative subjunctive or "It is high time" accurately:',
    modelAnswer: 'It is essential that every municipality implement transparent air-quality monitoring before pollution levels worsen further.',
    drills: [
      {
        question: 'Which sentence correctly applies the academic subjunctive or "It is high time" structure?',
        questionVi: 'Câu nào áp dụng đúng cấu trúc thức giả định (Subjunctive) hoặc "It is high time"?',
        options: [
          'It is imperative that the central government regulates algorithmic advertising immediately.',
          'It is imperative that the central government regulate algorithmic advertising immediately.',
          'It is high time municipal authorities take decisive action against illegal logging.',
          'I wish I would have studied data analytics earlier in my university career.'
        ],
        correctIndex: 1,
        explanation: 'Sau "It is imperative that + S", động từ luôn ở dạng nguyên mẫu không chia "-s" ("regulate") bất kể chủ ngữ số ít. Ở C, "It is high time" phải đi với quá khứ đơn ("took"); ở D, "wish" không dùng "would have" mà dùng Past Perfect ("had studied").',
        explanationEn: 'The mandative subjunctive uses the bare infinitive ("regulate") even with a singular subject ("the central government"). "It is high time" requires Past Simple ("took"), and past regrets use "wish + had + V3".'
      }
    ]
  },
  {
    id: 'gr-exp-7',
    unit: 27,
    title: 'Noun Clauses as Academic Subjects & Objects (Mệnh đề danh từ: What / That / Whether)',
    titleEn: 'Noun Clauses as Academic Subjects & Objects (What / That / Whether)',
    topic: 'Task 2 Thesis Statements & Balanced Evaluation',
    bandTarget: 'Band 7.0 - 8.0',
    bandLevel: '7.5',
    formula: 'What + S + V + is/was + ...   |   Whether + S + V + (or not) + Singular Verb   |   The fact that + Clause + Singular Verb',
    formulaEn: 'What + S + V + is/was + ...   |   Whether + S + V + (or not) + Singular Verb   |   The fact that + Clause + Singular Verb',
    rationale: 'Mệnh đề danh từ giúp bạn đóng gói cả một mệnh đề thành chủ ngữ của câu — cực kỳ hữu ích khi viết câu luận điểm (Thesis) và câu chuyển ý Task 2. Quy tắc sống còn: cả mệnh đề danh từ làm chủ ngữ luôn chia ĐỘNG TỪ SỐ ÍT ("Whether automation creates more jobs than it destroys REMAINS uncertain").',
    rationaleEn: 'Noun clauses allow you to package an entire proposition as the grammatical subject of a sentence—ideal for Task 2 thesis statements and nuanced evaluations. Always pair a singular noun-clause subject with a SINGULAR main verb.',
    basicSentence: 'Many parents worry about screen time. It is a major issue. Does AI help students? Nobody knows for sure.',
    band8Sentence: 'What concerns many parents most is excessive screen exposure, while whether generative AI genuinely enhances critical thinking remains hotly debated.',
    prompt: 'Chọn câu sử dụng Mệnh đề danh từ (Noun Clause) làm chủ ngữ chính xác nhất:',
    promptEn: 'Select the sentence using a Noun Clause as a grammatical subject accurately:',
    modelAnswer: 'The fact that renewable energy costs have plummeted over the past decade has accelerated global decarbonization.',
    drills: [
      {
        question: 'Which sentence uses a Noun Clause as the subject with accurate subject–verb agreement?',
        questionVi: 'Câu nào sử dụng Mệnh đề danh từ làm chủ ngữ và chia động từ chính chuẩn xác?',
        options: [
          'Whether university tuition fees should be abolished completely remain a divisive issue.',
          'Whether university tuition fees should be abolished completely remains a divisive issue.',
          'That urban rents have skyrocketed in recent years are forcing graduates to relocate.',
          'What most employers value in fresh graduates are adaptability and problem-solving.'
        ],
        correctIndex: 1,
        explanation: 'Mệnh đề danh từ "Whether university tuition fees should be abolished completely" đóng vai trò một chủ ngữ số ít, nên động từ chính bắt buộc là "remains".',
        explanationEn: 'The entire "Whether..." clause functions as a single singular subject, requiring the singular main verb "remains".'
      }
    ]
  },
  {
    id: 'gr-exp-8',
    unit: 28,
    title: 'Ellipsis & Substitution (Phép tỉnh lược & Thay thế: That of / Those of, Do so)',
    titleEn: 'Ellipsis & Substitution (That of / Those of, Do so, One / Ones)',
    topic: 'Task 1 Clean Comparisons & Task 2 Cohesion',
    bandTarget: 'Band 7.0 - 7.5',
    bandLevel: '7.0',
    formula: 'Singular N → that of   |   Plural N → those of   |   Replace verb phrase → do so / doing so / failed to do so',
    formulaEn: 'Singular N → that of   |   Plural N → those of   |   Replace verb phrase → do so / doing so / failed to do so',
    rationale: 'Trong Task 1, viết "The population of Tokyo is larger than London" là lỗi so sánh khập khiễng (so dân số với thành phố). Phải dùng "that of" (số ít) hoặc "those of" (số nhiều) để thay thế danh từ đã nêu. Trong Task 2, dùng "do so" / "doing so" thay cho cả cụm động từ giúp tăng điểm Coherence & Cohesion vượt trội.',
    rationaleEn: 'In Task 1, comparing "the population of Tokyo" directly to "London" is a faulty comparison. Use "that of" (singular) or "those of" (plural) to maintain logical symmetry. In Task 2, replacing a repeated verb phrase with "do so" / "doing so" elevates Cohesion & Coherence effortlessly.',
    basicSentence: 'The average salary in Switzerland is higher than Germany, and workers want to move there, but moving there is hard.',
    band8Sentence: 'The average salary in Switzerland is considerably higher than that of Germany; however, those wishing to relocate often struggle to do so due to strict visa quotas.',
    prompt: 'Chọn câu áp dụng chính xác phép thay thế "that of / those of" hoặc "do so":',
    promptEn: 'Select the sentence that applies "that of / those of" or "do so" substitution accurately:',
    modelAnswer: 'Carbon emissions per capita in industrialized nations remain substantially higher than those of developing economies.',
    drills: [
      {
        question: 'Which sentence avoids faulty comparison by using "that of" or "those of" accurately?',
        questionVi: 'Câu nào tránh được lỗi so sánh khập khiễng nhờ dùng đúng "that of" hoặc "those of"?',
        options: [
          'The literacy rate in Finland is noticeably higher than many neighboring regions.',
          'The literacy rate in Finland is noticeably higher than those of many neighboring regions.',
          'The literacy rate in Finland is noticeably higher than that of many neighboring regions.',
          'Housing prices in Sydney are nearly double that of Adelaide.'
        ],
        correctIndex: 2,
        explanation: '"The literacy rate" là danh từ số ít nên phải thay bằng "that of". Ở câu D, "Housing prices" là số nhiều nên phải là "those of".',
        explanationEn: '"The literacy rate" is singular, requiring "that of" (not "those of"). In D, plural "housing prices" would require "those of".'
      }
    ]
  },
  {
    id: 'gr-exp-9',
    unit: 29,
    title: 'Causative & Control Verbs (Cấu trúc nhờ vả & tác động: Have/Get sth done, Enable/Force/Compel)',
    titleEn: 'Causative & Control Verbs (Have/Get Something Done, Enable/Compel/Prevent)',
    topic: 'Speaking Daily Life & Task 2 Policy Impact',
    bandTarget: 'Band 6.5 - 7.5',
    bandLevel: '6.5',
    formula: 'Have / Get + Object + V3/ed (nhờ/thuê ai làm)   |   Enable / Empower / Compel / Prompt + Object + to V   |   Make + Object + Adj / bare V',
    formulaEn: 'Have / Get + Object + V3/ed (service performed)   |   Enable / Empower / Compel / Prompt + Object + to V   |   Make + Object + Adj / bare V',
    rationale: 'Cấu trúc "have/get + sth + V3" giúp nói tự nhiên trong Speaking Part 1–2 ("I had my bike repaired" thay vì nói sai "I repaired my bike" khi bạn mang ra tiệm). Trong Task 2, thay thế động từ đơn giản "make/help" bằng nhóm động từ kiểm soát học thuật ("enable/empower/compel/prompt + O + to V") nâng cấp cả GRA lẫn LR.',
    rationaleEn: 'The causative "have/get + object + V3" sounds completely natural in Speaking ("I had my laptop repaired"). In Task 2, upgrading basic "make/help" to precise control verbs ("enable/empower/compel/prompt + O + to V") boosts both Grammatical Range and Lexical Resource.',
    basicSentence: 'Last week I fixed my car at a garage, and new apps help people to book mechanics easily.',
    band8Sentence: 'Last week I had my car serviced at a local garage, as modern booking platforms enable drivers to schedule maintenance effortlessly.',
    prompt: 'Chọn câu sử dụng chuẩn xác cấu trúc Causative (have/get sth done) hoặc động từ tác động:',
    promptEn: 'Select the sentence using causative or control verb structures accurately:',
    modelAnswer: 'Strict carbon pricing policies compel heavy industries to adopt cleaner manufacturing technologies.',
    drills: [
      {
        question: 'Which sentence correctly uses the causative "have/get something done" or a control verb?',
        questionVi: 'Câu nào sử dụng đúng cấu trúc nhờ vả "have/get sth done" hoặc động từ tác động?',
        options: [
          'Before submitting my thesis, I had my manuscript proofread by an academic editor.',
          'Before submitting my thesis, I had my manuscript proofreading by an academic editor.',
          'High fuel taxes compel commuters switching to electric public transit.',
          'Digital libraries make students to access peer-reviewed journals from anywhere.'
        ],
        correctIndex: 0,
        explanation: 'Công thức chuẩn là "have + Object + V3/ed" ("had my manuscript proofread" — V3 của proofread vẫn là proofread). "Compel" đi với "to V" ("compel commuters to switch"), còn "make" đi với bare V ("make students access").',
        explanationEn: 'Causative passive takes "have + object + V3" ("had my manuscript proofread"). "Compel" requires "to V", whereas "make" takes a bare infinitive without "to".'
      }
    ]
  },
  {
    id: 'gr-exp-10',
    unit: 30,
    title: 'Academic Punctuation Mastery (Làm chủ dấu câu học thuật: Dấu hai chấm, Chấm phẩy, Gạch ngang & Sở hữu cách)',
    titleEn: 'Academic Punctuation Mastery (Colons, Semicolons, Em-Dashes & Apostrophes)',
    topic: 'Band 7.5–8.5 Punctuation Control',
    bandTarget: 'Band 7.0 - 8.5',
    bandLevel: '7.5',
    formula: 'Semicolon (;): nối 2 mệnh đề độc lập liên quan   |   Colon (:): mệnh đề đầy đủ + giải thích/liệt kê   |   Apostrophe: singular + \'s (student\'s) vs plural s + \' (students\')',
    formulaEn: 'Semicolon (;): links two related independent clauses   |   Colon (:): complete clause + explanation/list   |   Apostrophe: singular + \'s (student\'s) vs regular plural + \' (students\')',
    rationale: 'Tiêu chí GRA Band 7–8 chấm trực tiếp khả năng kiểm soát dấu câu ("good control of grammar and punctuation"). Sử dụng tinh tế dấu chấm phẩy (;), dấu hai chấm (:) sau mệnh đề hoàn chỉnh, và không nhầm "it\'s" (it is) với "its" (của nó) hay "children\'s" vs "students\'" giúp bài viết đạt độ chỉn chu chuẩn bản xứ.',
    rationaleEn: 'Band 7–8 GRA descriptors explicitly evaluate punctuation control. Accurate use of semicolons (;), colons (:) after complete independent clauses, and error-free apostrophes ("its" vs "it\'s", "students\'" vs "student\'s") signals examiner-ready precision.',
    basicSentence: 'The city faces two problems, which are: traffic congestion and air pollution, and its affecting residents health.',
    band8Sentence: 'The metropolis faces two pressing challenges: chronic traffic congestion and deteriorating air quality; consequently, residents\' respiratory health is at risk.',
    prompt: 'Chọn câu áp dụng chính xác quy tắc dấu câu học thuật (Colon, Semicolon, Apostrophe):',
    promptEn: 'Choose the sentence demonstrating accurate academic punctuation (colons, semicolons, apostrophes):',
    modelAnswer: 'One factor stands out above all others: sustained investment in early childhood education yields the highest societal return.',
    drills: [
      {
        question: 'Which sentence demonstrates 100% accurate academic punctuation?',
        questionVi: 'Câu nào sử dụng dấu câu học thuật chuẩn xác 100%?',
        options: [
          'The curriculum focuses on: critical reading, quantitative analysis, and ethical reasoning.',
          'The policy achieved its primary goal: reducing single-use plastic waste across coastal municipalities.',
          'Many parents\'s concern is that it\'s long-term impact on childrens\' sleep remains unknown.',
          'Public libraries remain vital; because they provide free digital access to low-income families.'
        ],
        correctIndex: 1,
        explanation: 'Dấu hai chấm (:) đặt sau một mệnh đề độc lập hoàn chỉnh ("The policy achieved its primary goal:") là chuẩn mực. Ở A không đặt ":" ngay sau giới từ "on"; ở C sai sở hữu cách ("parents\'s", "childrens\'") và sai "it\'s"; ở D không đặt ";" trước "because".',
        explanationEn: 'A colon properly follows a complete independent clause ("The policy achieved its primary goal:"). Never place a colon immediately after a preposition ("on:"), never put a semicolon before "because", and check plural apostrophes.'
      }
    ]
  },
  {
    id: 'gr-exp-11',
    unit: 31,
    title: 'Confusing Determiners (Từ hạn định dễ nhầm: Another/Other/The other, Each/Every, Both/Neither/Either)',
    titleEn: 'Confusing Determiners (Another/Other/The other, Each/Every, Both/Neither/Either)',
    topic: 'Reading Precision & Task 1 Comparisons',
    bandTarget: 'Band 6.0 - 6.5',
    bandLevel: '6.0',
    formula: 'Another + Singular N | Other + Plural/Uncountable N | Each/Every + Singular N + Singular V | Neither of + Plural N + Singular V (formal)',
    formulaEn: 'Another + Singular N | Other + Plural/Uncountable N | Each/Every + Singular N + Singular V | Neither of + Plural N + Singular V (formal)',
    rationale: 'Nhầm lẫn giữa "another" (1 cái nữa, số ít) với "other" (những cái khác, số nhiều) và "others" (đại từ đứng một mình) là lỗi cực phổ biến ở Band 6.0. Ngoài ra, "each/every + danh từ số ít" luôn chia động từ số ít, và "neither of / either of" trong văn viết học thuật ưu tiên động từ số ít.',
    rationaleEn: 'Confusing "another" (+ singular noun), "other" (+ plural/uncountable noun), and "others" (standalone pronoun) is a persistent Band 6.0 error. Likewise, "each/every + singular noun" always takes a singular verb, and formal IELTS writing prefers singular verbs with "neither of".',
    basicSentence: 'Another reasons exist why students fail, and every universities have their own rules.',
    band8Sentence: 'Several other reasons explain why candidates underperform, as each university enforces its own academic standards.',
    prompt: 'Chọn câu áp dụng chính xác từ hạn định (another, other, each, neither):',
    promptEn: 'Select the sentence that uses determiners (another, other, each, neither) accurately:',
    modelAnswer: 'While one proposal focuses on carbon taxation, another emphasizes green subsidies, and neither approach alone is sufficient.',
    drills: [
      {
        question: 'Which sentence uses "another", "other", and "others" accurately?',
        questionVi: 'Câu nào sử dụng chính xác "another", "other" và "others"?',
        options: [
          'Some commuters prefer cycling, whereas other prefer taking the metro to avoid another delays.',
          'Some commuters prefer cycling, whereas others prefer taking the metro to avoid other delays.',
          'Some commuters prefer cycling, whereas another prefer taking the metro to avoid others delays.',
          'Some commuters prefer cycling, whereas the others commuters prefer taking the metro.'
        ],
        correctIndex: 1,
        explanation: '"Others" đứng một mình làm đại từ (= other commuters), còn "other + danh từ số nhiều" ("other delays"). Không viết "another + số nhiều".',
        explanationEn: '"Others" stands alone as a pronoun (= other commuters), while "other" modifies the plural noun "delays". Never write "another + plural noun".'
      },
      {
        question: 'Choose the accurate sentence using "each", "every", or "neither of":',
        questionVi: 'Chọn câu sử dụng đúng "each", "every" hoặc "neither of":',
        options: [
          'Every municipalities has to submit an annual emission report.',
          'Each municipality is required to submit an annual emission report.',
          'Neither of the two proposed highways are environmentally viable in formal writing.',
          'All the whole city benefited from the new underground metro line.'
        ],
        correctIndex: 1,
        explanation: '"Each + danh từ số ít + động từ số ít" ("Each municipality is required..."). Không dùng "Every + số nhiều" hay lặp "All the whole".',
        explanationEn: '"Each" is followed by a singular countable noun and singular verb ("Each municipality is required..."). Avoid "every + plural" or redundant "all the whole".'
      }
    ]
  },
  {
    id: 'gr-exp-12',
    unit: 32,
    title: 'Result & Degree Structures (Cấu trúc mức độ & kết quả: So... that, Such... that, Too... to, Enough)',
    titleEn: 'Result & Degree Structures (So... that, Such... that, Too... to, Enough)',
    topic: 'Writing Task 2 Emphasis & Speaking Fluency',
    bandTarget: 'Band 6.0 - 6.5',
    bandLevel: '6.0',
    formula: 'So + Adj/Adv + that + Clause   |   Such + (a/an) + Adj + Noun + that + Clause   |   Adj + enough + to V   |   Enough + Noun',
    formulaEn: 'So + Adj/Adv + that + Clause   |   Such + (a/an) + Adj + Noun + that + Clause   |   Adj + enough + to V   |   Enough + Noun',
    rationale: 'Phân biệt rạch ròi "so + tính từ" với "such + cụm danh từ" giúp bạn viết câu phức chỉ mức độ – kết quả mượt mà ở Band 6.5–7.5. Đồng thời tránh lỗi đặt sai vị trí "enough" (phải là "affordable enough", KHÔNG viết "enough affordable").',
    rationaleEn: 'Distinguishing "so + adjective/adverb" from "such + noun phrase" unlocks crisp result clauses for Band 6.5–7.5. Also remember word order with "enough": adjective + enough ("affordable enough"), but enough + noun ("enough funding").',
    basicSentence: 'Housing is such expensive that young people do not have money enough to buy a flat.',
    band8Sentence: 'Urban housing has become so prohibitively expensive that young professionals rarely accumulate enough savings to purchase an apartment.',
    prompt: 'Chọn câu áp dụng chính xác cấu trúc "so... that", "such... that" hoặc "enough":',
    promptEn: 'Select the sentence using "so... that", "such... that", or "enough" accurately:',
    modelAnswer: 'Traffic congestion reached such a critical level that municipal officials introduced peak-hour road pricing.',
    drills: [
      {
        question: 'Which sentence uses "so... that" or "such... that" with 100% accuracy?',
        questionVi: 'Câu nào sử dụng "so... that" hoặc "such... that" chuẩn xác 100%?',
        options: [
          'The drought was such severe that crop yields fell by 40%.',
          'It was so a severe drought that crop yields fell by 40%.',
          'It was such a severe drought that crop yields fell by 40%.',
          'The drought was too severe that crop yields fell by 40%.'
        ],
        correctIndex: 2,
        explanation: 'Đi với cụm danh từ số ít đếm được ("a severe drought") bắt buộc dùng "such": "such a severe drought that...". Còn "so" đi trực tiếp với tính từ ("so severe that...").',
        explanationEn: 'Use "such + a/an + adj + singular noun + that" ("such a severe drought that..."), whereas "so" precedes a bare adjective ("so severe that...").'
      },
      {
        question: 'Choose the sentence with accurate "enough" word order:',
        questionVi: 'Chọn câu đặt đúng vị trí từ "enough":',
        options: [
          'Public buses are not enough punctual to replace private cars.',
          'Public buses are not punctual enough to convince commuters to give up private cars.',
          'Many rural clinics lack doctors enough to handle seasonal flu outbreaks.',
          'The policy is too weak enough to deter illegal waste dumping.'
        ],
        correctIndex: 1,
        explanation: '"Enough" đứng SAU tính từ/trạng từ ("punctual enough") và đứng TRƯỚC danh từ ("enough doctors"). Không ghép "too... enough".',
        explanationEn: '"Enough" comes AFTER adjectives/adverbs ("punctual enough") and BEFORE nouns ("enough doctors"). Never combine "too" and "enough".'
      }
    ]
  },
  {
    id: 'gr-exp-13',
    unit: 33,
    title: 'Indirect & Embedded Questions (Câu hỏi gián tiếp & Trật tự từ mệnh đề hỏi)',
    titleEn: 'Indirect & Embedded Questions (Polite & Academic Word Order)',
    topic: 'Speaking Naturalness & Listening Section 1',
    bandTarget: 'Band 6.0 - 6.5',
    bandLevel: '6.0',
    formula: 'Could you tell me / I wonder / It is unclear + [wh-word / whether / if] + S + V (KHÔNG đảo trợ động từ!)',
    formulaEn: 'Could you tell me / I wonder / It is unclear + [wh-word / whether / if] + S + V (Declarative order — NO inversion!)',
    rationale: 'Lỗi đảo trợ động từ trong câu hỏi gián tiếp ("Could you tell me where is the library?" hoặc "Experts debate why do wages stagnate") xuất hiện rất nhiều trong Speaking và Task 2. Mệnh đề hỏi nhúng trong câu lớn luôn dùng trật tự câu khẳng định: S + V.',
    rationaleEn: 'Inverting the auxiliary inside an embedded question ("Could you tell me where is the library?" or "Experts debate why do wages stagnate") is a very common error. Embedded questions strictly follow declarative S + V word order.',
    basicSentence: 'Many voters wonder why did the council cancel the tram project and when will it resume.',
    band8Sentence: 'Many voters wonder why the council cancelled the tram project and when construction will eventually resume.',
    prompt: 'Chọn câu áp dụng chính xác trật tự từ của câu hỏi gián tiếp (Embedded Question):',
    promptEn: 'Select the sentence using accurate embedded-question word order:',
    modelAnswer: 'It remains unclear whether strict age verification laws can effectively protect minors online.',
    drills: [
      {
        question: 'Which sentence uses correct word order in an embedded/indirect question?',
        questionVi: 'Câu nào dùng đúng trật tự từ trong câu hỏi gián tiếp / mệnh đề hỏi nhúng?',
        options: [
          'Could you tell me what time does the university library close on Sundays?',
          'Could you tell me what time the university library closes on Sundays?',
          'Researchers are investigating why is childhood myopia increasing so rapidly.',
          'I am not sure how long will the new subway extension take to build.'
        ],
        correctIndex: 1,
        explanation: 'Sau "Could you tell me what time", dùng trật tự câu khẳng định S + V ("the university library closes"), không mượn trợ động từ "does".',
        explanationEn: 'After "Could you tell me what time", keep standard Subject + Verb order ("the university library closes") without "does".'
      },
      {
        question: 'Choose the accurate academic sentence embedding a yes/no question:',
        questionVi: 'Chọn câu học thuật nhúng câu hỏi Có/Không chuẩn xác nhất:',
        options: [
          'Economists are still debating whether will automation widen income inequality.',
          'Economists are still debating whether automation will widen income inequality.',
          'Economists are still debating that will automation widen income inequality.',
          'Economists are still debating do automation widen income inequality.'
        ],
        correctIndex: 1,
        explanation: 'Nhúng câu hỏi Yes/No dùng "whether / if + S + V" ("whether automation will widen..."), không đảo "will" lên trước chủ ngữ.',
        explanationEn: 'Embedded yes/no questions use "whether/if + S + V" ("whether automation will widen..."), never inverting "will" before the subject.'
      }
    ]
  },
  {
    id: 'gr-exp-14',
    unit: 34,
    title: 'Prepositions of Time & Duration (Giới từ thời gian: In/On/At, During/While/For, Until/By)',
    titleEn: 'Prepositions of Time & Duration (In/On/At, During/While/For, Until/By)',
    topic: 'Foundation Band 5.5–6.0 & Task 1 Accuracy',
    bandTarget: 'Band 5.5 - 6.0',
    bandLevel: '5.5',
    formula: 'In [year/month/decade] | On [day/date] | At [exact time/percentage] | During + Noun | While + Clause | By [deadline] vs Until [continuous up to]',
    formulaEn: 'In [year/month/decade] | On [day/date] | At [exact time/figure] | During + Noun | While + Clause | By [deadline] vs Until [continuous up to]',
    rationale: 'Nhầm lẫn "during + mệnh đề" (sai), "while + danh từ" (sai), hoặc nhầm "by 2030" (muộn nhất trước mốc 2030) với "until 2030" (kéo dài liên tục cho tới 2030) khiến thí sinh Band 5.5–6.0 mất điểm đáng tiếc trong cả Task 1 và Speaking.',
    rationaleEn: 'Confusing "during" (+ noun) with "while" (+ clause), or mixing up "by" (deadline/milestone) and "until" (continuous duration up to a point), causes avoidable GRA slips in Task 1 and Speaking.',
    basicSentence: 'During I was studying in London, I worked part-time until Friday when my report was due.',
    band8Sentence: 'While I was studying in London, I worked part-time during the summer break and submitted every assignment by Friday.',
    prompt: 'Chọn câu phân biệt chuẩn xác giới từ thời gian (during/while, by/until, in/on/at):',
    promptEn: 'Choose the sentence that distinguishes time prepositions (during/while, by/until, in/on/at) accurately:',
    modelAnswer: 'Coal consumption remained stable until 2005, but by 2020 it had fallen to half its former level.',
    drills: [
      {
        question: 'Which sentence correctly distinguishes "during", "while", and "for"?',
        questionVi: 'Câu nào phân biệt chính xác "during", "while" và "for"?',
        options: [
          'Sales plummeted during the factory was undergoing renovations for 2021.',
          'Sales plummeted while the recession, staying low during three months.',
          'Sales plummeted during the recession and remained depressed for three consecutive quarters.',
          'Sales plummeted for the recession while three consecutive quarters.'
        ],
        correctIndex: 2,
        explanation: '"During + cụm danh từ" ("during the recession"), "for + khoảng thời lượng" ("for three consecutive quarters"), còn "while" đi với mệnh đề (S + V).',
        explanationEn: 'Use "during + noun phrase" ("during the recession"), "for + length of time" ("for three consecutive quarters"), and "while + clause".'
      },
      {
        question: 'Choose the accurate contrast between "until" and "by" in Task 1:',
        questionVi: 'Chọn câu phân biệt đúng "until" và "by" trong mô tả biểu đồ Task 1:',
        options: [
          'Passenger numbers grew steadily until 2015, and by 2020 they had reached 10 million.',
          'Passenger numbers grew steadily by 2015, and until 2020 they had reached 10 million.',
          'The report must be submitted until next Monday at the latest.',
          'Solar power is expected to double until 2035.'
        ],
        correctIndex: 0,
        explanation: '"Until 2015" diễn tả xu hướng tăng liên tục cho đến năm 2015; "by 2020" chỉ kết quả hoàn tất trước mốc 2020 (đi với Past/Future Perfect).',
        explanationEn: '"Until 2015" describes a continuous trend up to 2015, while "by 2020" marks a completed milestone paired with a perfect tense.'
      }
    ]
  },
  {
    id: 'gr-exp-15',
    unit: 35,
    title: 'Pronouns, Reflexives & Academic Register (Đại từ phản thân, Tương hỗ & Tránh ngôi "You" trong Task 2)',
    titleEn: 'Pronouns, Reflexives & Academic Register (Itself/Themselves, Each Other & Avoiding Informal "You")',
    topic: 'Writing Task 2 Formality & Cohesion',
    bandTarget: 'Band 6.0 - 6.5',
    bandLevel: '6.0',
    formula: 'Reflexive (itself/themselves): S = O | Reciprocal (each other / one another): tác động qua lại | Thay "you" → individuals / citizens / consumers / one',
    formulaEn: 'Reflexive (itself/themselves): S = O | Reciprocal (each other / one another): mutual action | Replace informal "you" → individuals / citizens / one',
    rationale: 'Trong IELTS Writing Task 2, dùng đại từ "you" ("If you eat too much sugar, you get sick") làm giảm tính trang trọng học thuật. Ngoài ra, nhiều thí sinh nhầm "themselves" (tự làm cho chính mình) với "each other" (làm cho nhau).',
    rationaleEn: 'Addressing the reader directly with informal "you" lowers academic tone in Task 2. Candidates also frequently confuse reflexive pronouns ("themselves") with reciprocal pronouns ("each other / one another").',
    basicSentence: 'When you live in a big city, people rarely talk to themselves in apartment buildings.',
    band8Sentence: 'When individuals reside in densely populated cities, neighbours rarely interact with one another in high-rise apartment blocks.',
    prompt: 'Chọn câu sử dụng đại từ phản thân/tương hỗ và văn phong học thuật chuẩn xác:',
    promptEn: 'Select the sentence using reflexive/reciprocal pronouns and formal academic register accurately:',
    modelAnswer: 'Remote teams rely on cloud platforms to coordinate with one another while allowing employees to manage their schedules themselves.',
    drills: [
      {
        question: 'Which sentence correctly distinguishes "themselves" from "each other / one another"?',
        questionVi: 'Câu nào phân biệt đúng "themselves" và "each other / one another"?',
        options: [
          'In online forums, strangers from different continents can debate ideas with themselves.',
          'In online forums, strangers from different continents can debate ideas with one another.',
          'Automation itself cannot solve unemployment, so workers must retrain each other.',
          'Students who live alone quickly learn to cook and budget for one another.'
        ],
        correctIndex: 1,
        explanation: 'Tranh luận qua lại giữa nhiều người dùng đại từ tương hỗ "one another / each other" (không dùng "themselves" vì sẽ mang nghĩa tự nói chuyện một mình).',
        explanationEn: 'Mutual interaction between multiple people requires reciprocal "one another / each other", whereas "themselves" means acting on oneself.'
      },
      {
        question: 'Which rewrite best upgrades informal "you" to Band 7.0+ academic Task 2 register?',
        questionVi: 'Câu nào nâng cấp đại từ "you" thân mật sang văn phong học thuật Task 2 tốt nhất?',
        options: [
          'If you exercise daily, you will lower your risk of heart disease.',
          'When you exercise daily, one will lower your risk of heart disease.',
          'When individuals exercise regularly, they significantly reduce their risk of cardiovascular disease.',
          'If people exercise daily, he or she will lower your risk of heart disease.'
        ],
        correctIndex: 2,
        explanation: 'Thay "you" bằng danh từ học thuật số nhiều "individuals... they... their" giữ nhất quán đại từ và sắc thái trang trọng suốt cả câu.',
        explanationEn: 'Replacing informal "you" with plural "individuals... they... their" maintains formal academic register and consistent pronoun agreement.'
      }
    ]
  }
];
