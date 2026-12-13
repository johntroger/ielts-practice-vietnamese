/**
 * Movie Review #6: Everything Everywhere All at Once (2022) — Daniel Kwan & Daniel Scheinert
 * 7 Academy Awards (Best Picture, Director, Actress, Supporting Actor, Supporting Actress, Original Screenplay, Editing)
 */
export const EVERYTHING_EVERYWHERE_MOVIE = {
  id: 'everything-everywhere',
  slug: 'everything-everywhere',
  title: 'Everything Everywhere All at Once',
  originalTitle: 'Everything Everywhere All at Once',
  director: 'Daniel Kwan & Daniel Scheinert',
  year: 2022,
  country: 'USA',
  countryVi: 'Mỹ',
  runtimeMinutes: 139,
  imdbRating: '7.8',
  category: 'Sci-Fi & Philosophy',
  categoryVi: 'Khoa học Viễn tưởng & Triết học',
  cefrLevel: 'C1',
  estimatedMinutes: 10,
  voice: 'en-US-EmmaNeural',
  
  audioUrl: 'https://pub-b33ad70ef4c7465ea266bab37e4568fe.r2.dev/movie-review-everything-everywhere.mp3',
  coverGradient: 'from-fuchsia-600 via-purple-700 to-indigo-950',
  accentColor: 'violet',
  primaryAwardBadge: '7 Oscars · Best Picture & Best Actress',
  primaryAwardBadgeVi: '7 Giải Oscar · Phim & Nữ Chính Xuất Sắc Nhất',
  awards: [
    { body: 'Academy Awards (95th Oscars)', badge: '7 Wins: Best Picture, Director, Actress (Michelle Yeoh), Supporting Actor, Supporting Actress, Screenplay, Editing', badgeVi: '7 Giải Oscar: Phim, Đạo Diễn, Nữ Chính (Michelle Yeoh), Nam Phụ, Nữ Phụ, Kịch Bản Gốc, Dựng Phim', year: 2023, tier: 'oscar' },
    { body: 'Screen Actors Guild (SAG)', badge: '4 Wins including Best Ensemble Cast', badgeVi: '4 Giải SAG gồm Dàn Diễn Viên Xuất Sắc Nhất', year: 2023, tier: 'other' },
    { body: 'Golden Globe Awards', badge: '2 Wins: Best Actress & Best Supporting Actor', badgeVi: '2 Quả Cầu Vàng: Nữ Chính & Nam Phụ Xuất Sắc Nhất', year: 2023, tier: 'goldenglobe' }
  ],
  ieltsThemes: ['Generational Divide', 'Nihilism vs. Empathy', 'Immigrant Experience'],
  taglineEn: 'Beneath its dazzling multiverse chaos lies a deeply moving meditation on immigrant exhaustion, generational trauma, and choosing kindness in an indifferent universe.',
  taglineVi: 'Đằng sau sự hỗn loạn rực rỡ của đa vũ trụ là suy tư sâu sắc về áp lực gia đình nhập cư, khoảng cách thế hệ và sức mạnh của lòng tử tế.',
  keyTakeaways: [
    {
      en: 'Michelle Yeoh became the first Asian woman to win the Academy Award for Best Actress, anchoring an indie sci-fi film that swept seven Oscars.',
      vi: 'Michelle Yeoh trở thành nữ diễn viên gốc Á đầu tiên thắng Oscar Nữ Chính, dẫn dắt bộ phim khoa học viễn tưởng độc lập càn quét 7 tượng vàng.'
    },
    {
      en: 'The multiverse is not merely a sci-fi gimmick — it is a psychological metaphor for internet-age overwhelm and regret over "paths not taken."',
      vi: 'Đa vũ trụ không chỉ là chiêu trò sci-fi — đó là ẩn dụ tâm lý cho sự quá tải thời đại số và nỗi tiếc nuối những "ngã rẽ chưa đi".'
    },
    {
      en: 'The Everything Bagel vs. the Googly Eye encapsulates the philosophical clash between despairing nihilism and compassionate absurdism.',
      vi: 'Bánh mì Bagel Đen và Đôi Mắt Nhựa gói gọn cuộc đối đầu triết học giữa chủ nghĩa hư vô tuyệt vọng và lòng nhân ái lạc quan.'
    },
    {
      en: 'Waymond Wang redefines strength: gentleness and kindness are not naivety, but a deliberate, strategic choice in a chaotic world.',
      vi: 'Waymond Wang tái định nghĩa sức mạnh: sự dịu dàng và tử tế không phải ngây thơ, mà là lựa chọn chiến lược đầy bản lĩnh giữa thế giới hỗn loạn.'
    },
    {
      en: 'At its heart, the film is a domestic drama about bridging the emotional silence between immigrant parents and their children.',
      vi: 'Ở cốt lõi, bộ phim là câu chuyện gia đình về việc hàn gắn khoảng lặng cảm xúc giữa cha mẹ nhập cư và con cái.'
    }
  ],
  glossary: [
    { word: 'nihilism', ipa: '/ˈnaɪ.ɪ.lɪ.zəm/', pos: 'noun', defEn: 'The philosophical belief that life has no inherent meaning, purpose, or objective value.', defVi: 'Chủ nghĩa hư vô (tin rằng cuộc sống không có ý nghĩa vốn có).', example: 'Jobu Tupaki’s Everything Bagel embodies the suffocating pull of modern nihilism.' },
    { word: 'overstimulation', ipa: '/ˌəʊ.vəˌstɪm.jəˈleɪ.ʃən/', pos: 'noun', defEn: 'The state of being overwhelmed by excessive sensory or informational input.', defVi: 'Trạng thái quá tải kích thích và thông tin.', example: 'The film’s frantic editing mirrors the digital overstimulation of twenty-first-century life.' },
    { word: 'generational trauma', ipa: '/ˌdʒen.əˈreɪ.ʃən.əl ˈtrɔː.mə/', pos: 'noun phrase', defEn: 'Emotional pain and unhealed patterns passed down from parents to children across generations.', defVi: 'Tổn thương tâm lý truyền qua nhiều thế hệ.', example: 'Evelyn realizes that harsh expectations passed down by her father are wounding her own daughter.' },
    { word: 'reconciliation', ipa: '/ˌrek.ənˌsɪl.iˈeɪ.ʃən/', pos: 'noun', defEn: 'The restoration of harmony and understanding after estrangement or conflict.', defVi: 'Sự hòa giải, hàn gắn sau rạn nứt.', example: 'The multiverse battle resolves not through conquest, but through mother-daughter reconciliation.' },
    { word: 'absurdism', ipa: '/əbˈsɜː.dɪ.zəm/', pos: 'noun', defEn: 'The idea that humans can still create joy, love, and meaning even in an unpredictable, chaotic universe.', defVi: 'Chủ nghĩa phi lý tích cực (tự kiến tạo niềm vui và tình yêu giữa vũ trụ hỗn loạn).', example: 'Waymond champions optimistic absurdism: if nothing matters, we are free to choose kindness.' },
    { word: 'unfulfilled', ipa: '/ˌʌn.fʊlˈfɪld/', pos: 'adjective', defEn: 'Not having achieved one’s ambitions, dreams, or emotional potential.', defVi: 'Chưa trọn vẹn, dang dở ước mơ.', example: 'Evelyn is haunted by every unfulfilled version of herself across alternate timelines.' },
    { word: 'strategic', ipa: '/strəˈtiː.dʒɪk/', pos: 'adjective', defEn: 'Deliberately chosen as a thoughtful means to navigate complex challenges.', defVi: 'Mang tính chiến lược, có chủ đích sâu sắc.', example: 'Waymond insists that being kind is a strategic way of fighting despair.' },
    { word: 'maximalist', ipa: '/ˈmæk.sɪ.məl.ɪst/', pos: 'adjective', defEn: 'Characterized by exuberant abundance, bold contrasts, and layered detail.', defVi: 'Theo phong cách tối đa, bùng nổ chi tiết và tương phản.', example: 'Beneath its maximalist visual spectacle lies an intimate family conversation.' }
  ],
  chapters: [
    {
      id: 'ch1',
      title: '1. An Independent Phenomenon & Oscar History',
      titleVi: '1. Hiện tượng phim độc lập & Lịch sử giải Oscar',
      paragraphs: [
        {
          id: 'ch1-p1',
          en: 'Produced on a modest independent budget by studio A24, Everything Everywhere All at Once stunned the film industry by sweeping seven Academy Awards at the 95th Oscars, including Best Picture, Best Director, and three acting trophies. Michelle Yeoh made history as the first Asian woman to win Best Actress, while Ke Huy Quan’s emotional comeback victory as Best Supporting Actor became one of the decade’s most beloved cultural moments.',
          vi: 'Được sản xuất với kinh phí độc lập khiêm tốn bởi hãng A24, Everything Everywhere All at Once gây chấn động khi càn quét 7 giải Oscar lần thứ 95 gồm Phim, Đạo diễn và 3 giải diễn xuất. Michelle Yeoh làm nên lịch sử khi trở thành nữ diễn viên gốc Á đầu tiên thắng Oscar Nữ Chính, còn màn tái xuất đầy xúc động của Quan Kế Huy trở thành khoảnh khắc văn hóa đáng nhớ nhất thập kỷ.'
        },
        {
          id: 'ch1-p2',
          en: 'The premise begins in mundane exhaustion: Evelyn Wang, a weary Chinese-American laundromat owner, is drowning in IRS tax receipts, preparing a Lunar New Year party for her disapproving father, drifting apart from her gentle husband Waymond, and struggling to accept her daughter Joy. Suddenly, an alternate-universe Waymond reveals that Evelyn alone can save the multiverse from a nihilistic force.',
          vi: 'Câu chuyện mở ra trong sự kiệt quệ đời thường: Evelyn Wang, bà chủ tiệm giặt là gốc Hoa mệt mỏi, ngập trong hóa đơn thuế, chuẩn bị tiệc Tết cho người cha khó tính, xa cách với người chồng hiền lành Waymond và chật vật thấu hiểu con gái Joy. Đột nhiên, phiên bản Waymond từ vũ trụ khác tiết lộ chỉ mình Evelyn mới có thể cứu đa vũ trụ khỏi một thế lực hư vô.'
        }
      ]
    },
    {
      id: 'ch2',
      title: '2. The Multiverse as Modern Psychological Metaphor',
      titleVi: '2. Đa vũ trụ như phép ẩn dụ tâm lý thời đại số',
      paragraphs: [
        {
          id: 'ch2-p1',
          en: 'Unlike superhero franchises that treat alternate universes as mere plot devices, directors Daniel Kwan and Daniel Scheinert ("the Daniels") deploy the multiverse as a razor-sharp metaphor for contemporary anxiety. In an age of infinite browser tabs, social-media comparison, and relentless notifications, human attention fractures into "everything, everywhere, all at once."',
          vi: 'Khác với phim siêu anh hùng coi đa vũ trụ là công cụ cốt truyện, bộ đôi đạo diễn Daniels sử dụng nó như phép ẩn dụ sắc bén cho nỗi lo âu đương đại. Trong thời đại vô số tab trình duyệt, so sánh mạng xã hội và thông báo dồn dập, sự chú ý của con người bị phân mảnh thành "mọi thứ, mọi nơi, cùng một lúc."'
        },
        {
          id: 'ch2-p2',
          en: 'For Evelyn, jumping across timelines where she became a glamorous movie star, a master chef, or an opera singer forces her to confront the paralysis of regret. Ironically, her "worst" universe — the messy laundromat life where she seems to have failed at every dream — turns out to be her greatest source of resilience because she has nothing left to lose and everything to learn.',
          vi: 'Với Evelyn, nhảy qua các dòng thời gian nơi cô là minh tinh điện ảnh, đầu bếp bậc thầy hay ca sĩ opera buộc cô đối diện nỗi tê liệt của sự hối tiếc. Nghịch lý thay, vũ trụ "tệ nhất" — tiệm giặt là bừa bộn nơi cô dường như thất bại mọi ước mơ — lại là nguồn sức mạnh lớn nhất của cô.'
        }
      ]
    },
    {
      id: 'ch3',
      title: '3. The Everything Bagel vs. The Googly Eye',
      titleVi: '3. Bánh mì Bagel Đen đối đầu Đôi Mắt Nhựa',
      paragraphs: [
        {
          id: 'ch3-p1',
          en: 'The film’s philosophical battle crystallizes in two delightfully absurd visual emblems: a pitch-black Everything Bagel and a tiny plastic Googly Eye. Evelyn’s daughter Joy — fractured into the omniscient villain Jobu Tupaki — experiences every possible reality simultaneously until meaning collapses into crushing despair. She puts "everything" onto a bagel, creating a black hole of pure nihilism: if nothing matters, why keep struggling?',
          vi: 'Cuộc chiến triết học của phim kết tinh trong hai biểu tượng thị giác vừa hài hước vừa sâu sắc: chiếc bánh mì Bagel Đen và đôi Mắt Nhựa nhỏ bé. Con gái Joy — trong hình hài phản diện toàn tri Jobu Tupaki — trải nghiệm mọi thực tại cùng lúc đến mức mọi ý nghĩa sụp đổ thành nỗi tuyệt vọng hư vô: nếu chẳng điều gì có nghĩa, tại sao phải tiếp tục cố gắng?'
        },
        {
          id: 'ch3-p2',
          en: 'Countering this cosmic void are the playful plastic googly eyes that Waymond sticks onto laundry machines and office papers. Visually inverting the dark ring of the bagel (a black center surrounded by white rather than a white ring around black), the googly eye embodies joyful, defiant empathy: if nothing cosmically matters, then the tiny moments of love we share right now matter most of all.',
          vi: 'Đối trọng với hố đen vũ trụ đó là những đôi mắt nhựa nghịch ngợm Waymond dán lên máy giặt và giấy tờ. Đảo ngược trực quan hình ảnh chiếc bagel, đôi mắt nhựa đại diện cho lòng thấu cảm lạc quan: nếu vũ trụ vô nghĩa, thì chính những khoảnh khắc yêu thương nhỏ bé ta trao nhau lúc này mới là điều đáng quý nhất.'
        }
      ]
    },
    {
      id: 'ch4',
      title: '4. Waymond Wang & The Radical Strength of Kindness',
      titleVi: '4. Waymond Wang & Sức mạnh bản lĩnh của lòng tử tế',
      paragraphs: [
        {
          id: 'ch4-p1',
          en: 'In a cinema landscape saturated with stoic, violent action heroes, Ke Huy Quan’s Waymond Wang offers a startlingly fresh ideal of masculinity and leadership. Early in the film, Evelyn dismisses his optimism as weak and naive. Yet when chaos reaches its fever pitch, Waymond pleads with everyone to stop fighting and reveals the quiet discipline behind his warmth.',
          vi: 'Giữa nền điện ảnh tràn ngập hình mẫu anh hùng bạo lực, Waymond Wang của Quan Kế Huy mang đến lý tưởng mới mẻ đầy nhân văn về bản lĩnh. Ban đầu Evelyn coi sự lạc quan của chồng là yếu đuối, nhưng khi hỗn loạn lên đến đỉnh điểm, Waymond hé lộ kỷ luật sâu thẳm đằng sau sự ấm áp ấy.',
          highlightQuote: 'When I choose to see the good side of things, I’m not being naive. It is strategic and necessary. It’s how I’ve learned to survive through everything.'
        },
        {
          id: 'ch4-p2',
          en: 'In one of the movie’s most tender scenes, a glamorous alternate-universe Waymond — evoking Wong Kar-wai’s In the Mood for Love — tells Evelyn that in another life, he would have really liked "just doing laundry and taxes" with her. The line transforms ordinary domestic routine from a symbol of failure into an emblem of devotion.',
          vi: 'Trong một cảnh phim tinh tế gợi nhớ phong cách Vương Gia Vệ, phiên bản Waymond lịch lãm ở vũ trụ khác nói với Evelyn rằng ở một kiếp khác, anh vẫn rất muốn "chỉ làm việc giặt là và khai thuế" cùng cô. Câu thoại biến công việc thường nhật tầm thường thành biểu tượng thiêng liêng của sự gắn bó.'
        }
      ]
    },
    {
      id: 'ch5',
      title: '5. Silent Rocks & Healing Generational Trauma',
      titleVi: '5. Hai hòn đá lặng im & Chữa lành tổn thương thế hệ',
      paragraphs: [
        {
          id: 'ch5-p1',
          en: 'After nearly two hours of dazzling kung-fu choreography, rapid-fire cuts, and surreal visual gags, the Daniels execute their boldest artistic stroke: cutting to absolute silence in a barren desert universe where Evelyn and Joy exist simply as two motionless rocks on a cliffside, communicating only through subtitled text.',
          vi: 'Sau gần hai giờ bùng nổ võ thuật, nhịp cắt siêu nhanh và hình ảnh siêu thực, bộ đôi đạo diễn tung ra cú đánh nghệ thuật táo bạo nhất: cắt sang sự im lặng tuyệt đối ở vũ trụ sa mạc nơi Evelyn và Joy chỉ là hai hòn đá bất động trên vách núi, trò chuyện qua dòng phụ đề.'
        },
        {
          id: 'ch5-p2',
          en: 'Stripped of every distraction, mother and daughter finally speak honestly. Evelyn recognizes that her own harsh criticism was an inherited defense mechanism passed down by her immigrant father. Choosing to break that cycle, she tells Joy that no matter how frustrating or imperfect they are, she will always choose to be right here with her.',
          vi: 'Khi mọi xao nhãng biến mất, hai mẹ con cuối cùng đối thoại chân thành. Evelyn nhận ra sự khắt khe của mình là cơ chế tự vệ kế thừa từ người cha nhập cư. Chọn cách cắt đứt vòng lặp ấy, cô nói với Joy rằng dù cả hai bất toàn đến đâu, cô vẫn luôn chọn ở ngay đây bên con.'
        }
      ]
    },
    {
      id: 'ch6',
      title: '6. Cultural Impact & IELTS Discussion Angles',
      titleVi: '6. Tầm ảnh hưởng văn hóa & Góc nhìn thảo luận IELTS',
      paragraphs: [
        {
          id: 'ch6-p1',
          en: 'Everything Everywhere All at Once demonstrated that deeply personal immigrant stories and bold artistic experimentation can win both mainstream audiences and the Academy’s highest honors. Its triumph reshaped conversations around Asian representation and independent filmmaking worldwide.',
          vi: 'Everything Everywhere All at Once chứng minh những câu chuyện nhập cư đậm chất cá nhân kết hợp thử nghiệm nghệ thuật táo bạo hoàn toàn có thể chinh phục cả khán giả đại chúng lẫn đỉnh cao Oscar, góp phần tái định hình đại diện văn hóa châu Á tại Hollywood.'
        },
        {
          id: 'ch6-p2',
          en: 'For IELTS Writing and Speaking candidates, the film offers rich, contemporary material for questions on generational gaps, information overload, mental well-being, and what defines a meaningful life. Explaining how kindness functions as an active, "strategic" response to modern stress makes any Band 8+ response stand out.',
          vi: 'Với thí sinh IELTS Writing và Speaking, bộ phim mang đến chất liệu đương đại phong phú cho các chủ đề khoảng cách thế hệ, quá tải thông tin, sức khỏe tinh thần và ý nghĩa của một cuộc sống trọn vẹn.'
        }
      ]
    }
  ],
  mcqQuestions: [
    {
      id: 'ee-q1',
      type: 'main_idea',
      question: 'Beyond its sci-fi action, what modern psychological experience does the multiverse primarily represent in Everything Everywhere All at Once?',
      questionVi: 'Bên cạnh yếu tố hành động khoa học viễn tưởng, đa vũ trụ trong phim chủ yếu đại diện cho trải nghiệm tâm lý hiện đại nào?',
      options: [
        'The desire to colonize distant planets.',
        'Digital-age information overwhelm, fractured attention, and regret over unlived life paths.',
        'The technical challenges of quantum computing.',
        'A historical allegory about twentieth-century space exploration.'
      ],
      correctIndex: 1,
      explanationEn: 'The Daniels use multiverse jumping as a visual metaphor for modern overstimulation, social comparison, and the anxiety of wondering about paths not taken.',
      explanationVi: 'Bộ đôi đạo diễn dùng việc nhảy đa vũ trụ như ẩn dụ thị giác cho sự quá tải thông tin, so sánh xã hội và nỗi day dứt về những ngã rẽ chưa đi.',
      evidenceChapterId: 'ch2',
      evidenceParagraphId: 'ch2-p1'
    },
    {
      id: 'ee-q2',
      type: 'inference',
      question: 'What philosophical contrast is symbolized by the Everything Bagel versus the plastic Googly Eye?',
      questionVi: 'Sự đối lập triết học nào được tượng trưng bởi bánh mì Bagel Đen và đôi Mắt Nhựa?',
      options: [
        'Traditional cooking versus modern fast food.',
        'Despairing nihilism ("nothing matters, so give up") versus compassionate absurdism ("if nothing cosmically matters, choose love and kindness").',
        'Wealthy corporations versus small family businesses.',
        'Scientific logic versus religious superstition.'
      ],
      correctIndex: 1,
      explanationEn: 'Jobu Tupaki’s dark bagel symbolizes crushing nihilism, whereas Waymond’s inverted white-and-black googly eye represents defiant joy and empathy.',
      explanationVi: 'Chiếc bagel đen của Jobu tượng trưng cho chủ nghĩa hư vô tuyệt vọng, còn đôi mắt nhựa của Waymond đại diện cho niềm vui và lòng thấu cảm bản lĩnh.',
      evidenceChapterId: 'ch3',
      evidenceParagraphId: 'ch3-p2'
    },
    {
      id: 'ee-q3',
      type: 'main_idea',
      question: 'How does Waymond Wang describe his commitment to optimism and kindness?',
      questionVi: 'Waymond Wang mô tả sự kiên định với thái độ lạc quan và tử tế của mình như thế nào?',
      options: [
        'As an accidental habit he learned from movies.',
        'Not as naivety, but as a deliberate, strategic choice for surviving a chaotic world.',
        'As a temporary disguise to trick his enemies.',
        'As a sign that he ignores real-world problems.'
      ],
      correctIndex: 1,
      explanationEn: 'Waymond explains that choosing kindness is "strategic and necessary" — a disciplined form of emotional courage rather than weakness.',
      explanationVi: 'Waymond giải thích rằng chọn sự tử tế là điều "mang tính chiến lược và cần thiết" — một dạng bản lĩnh cảm xúc chứ không phải sự yếu đuối.',
      evidenceChapterId: 'ch4',
      evidenceParagraphId: 'ch4-p1'
    },
    {
      id: 'ee-q4',
      type: 'cinematic_craft',
      question: 'Why is the silent scene where Evelyn and Joy appear as two motionless rocks so emotionally effective?',
      questionVi: 'Vì sao cảnh im lặng khi Evelyn và Joy hóa thành hai hòn đá bất động lại mang lại hiệu quả cảm xúc mạnh mẽ đến vậy?',
      options: [
        'Because it showcases expensive CGI landscapes.',
        'Because stripping away all action, sound, and distraction finally forces mother and daughter into raw, honest dialogue.',
        'Because it reveals the location of the hidden villain.',
        'Because it is the funniest comedy gag in the film.'
      ],
      correctIndex: 1,
      explanationEn: 'After relentless visual chaos, sudden stillness creates an intimate emotional space where generational walls can finally drop.',
      explanationVi: 'Sau chuỗi hình ảnh hỗn loạn dồn dập, khoảng lặng đột ngột tạo ra không gian thân mật nơi rào cản thế hệ cuối cùng được gỡ bỏ.',
      evidenceChapterId: 'ch5',
      evidenceParagraphId: 'ch5-p1'
    },
    {
      id: 'ee-q5',
      type: 'inference',
      question: 'What does alternate-universe Waymond’s line about wanting to "just do laundry and taxes" with Evelyn signify?',
      questionVi: 'Câu thoại của Waymond ở vũ trụ khác về việc muốn "chỉ làm việc giặt là và khai thuế" cùng Evelyn mang ý nghĩa gì?',
      options: [
        'That he prefers boring clerical jobs over wealth.',
        'That ordinary everyday routines gain profound meaning when shared with someone you love.',
        'That Evelyn should expand her laundromat into a chain.',
        'That alternate universes have stricter tax laws.'
      ],
      correctIndex: 1,
      explanationEn: 'Even in a glamorous alternate life, Waymond treasures mundane daily partnership with Evelyn, reframing ordinary life as deeply meaningful.',
      explanationVi: 'Ngay cả ở cuộc đời hào nhoáng khác, Waymond vẫn trân trọng sự đồng hành đời thường bên Evelyn, tôn vinh giá trị của những điều giản dị.',
      evidenceChapterId: 'ch4',
      evidenceParagraphId: 'ch4-p2'
    },
    {
      id: 'ee-q6',
      type: 'misconception',
      question: 'Why is Evelyn’s "worst" universe actually her greatest strength in confronting Jobu Tupaki?',
      questionVi: 'Vì sao vũ trụ "tệ nhất" của Evelyn thực ra lại là sức mạnh lớn nhất của cô khi đối đầu Jobu Tupaki?',
      options: [
        'Because she owns the most advanced multiverse technology there.',
        'Because having failed at every conventional dream makes her adaptable, humble, and open to learning every possible skill.',
        'Because Jobu Tupaki cannot enter the laundromat.',
        'Because her father gives her secret martial arts training.'
      ],
      correctIndex: 1,
      explanationEn: 'Because Evelyn’s life is full of unfinished paths rather than rigid success, she retains the openness and resilience to connect across all possibilities.',
      explanationVi: 'Chính vì cuộc đời Evelyn đầy những ngã rẽ dang dở thay vì thành công cứng nhắc, cô giữ được sự cởi mở và khả năng thích nghi vượt trội.',
      evidenceChapterId: 'ch2',
      evidenceParagraphId: 'ch2-p2'
    }
  ],
  essayPrompts: [
    {
      id: 'ee-e1',
      promptEn: 'In Everything Everywhere All at Once, Evelyn and Joy struggle across a painful generational and cultural divide. What causes communication breakdowns between parents and children today, and how can families bridge these gaps?',
      promptVi: 'Trong Everything Everywhere All at Once, Evelyn và Joy vật lộn với khoảng cách thế hệ và văn hóa đầy tổn thương. Điều gì gây ra sự đứt gãy giao tiếp giữa cha mẹ và con cái ngày nay, và các gia đình có thể hàn gắn ra sao?',
      minWords: 60,
      keyPoints: [
        { en: 'Identifies roots of generational tension (e.g., inherited expectations, cultural shifts, unspoken love).', vi: 'Chỉ ra nguyên nhân căng thẳng thế hệ (kỳ vọng kế thừa, khác biệt văn hóa, tình yêu không nói thành lời).' },
        { en: 'References Evelyn’s realization about breaking the cycle of harsh criticism.', vi: 'Liên hệ nhận thức của Evelyn về việc cắt đứt vòng lặp chỉ trích khắt khe.' },
        { en: 'Proposes realistic solutions such as active listening, vulnerability, and mutual empathy.', vi: 'Đề xuất giải pháp thực tế như lắng nghe chủ động, cởi mở và thấu cảm hai chiều.' }
      ],
      modelAnswerEn: 'Generational divides often emerge not from a lack of love, but from incompatible languages of care. As Everything Everywhere All at Once poignantly illustrates, immigrant parents like Evelyn frequently express devotion through relentless sacrifice and high expectations, while their children yearn for emotional validation and acceptance of their individuality. When neither side feels heard, inherited patterns of harsh criticism silently harden into generational trauma. Bridging this divide requires intentional vulnerability: parents must pause to listen without immediate judgment, while younger generations benefit from understanding the historical pressures that shaped their elders. Like Evelyn and Joy in the quiet desert scene, honest conversation in moments of stillness can transform silent resentment into lasting reconciliation.'
    },
    {
      id: 'ee-e2',
      promptEn: 'Waymond Wang argues that kindness and optimism are "strategic and necessary" rather than naive. Do you agree that empathy is a form of strength in an increasingly competitive and stressful modern world?',
      promptVi: 'Waymond Wang lập luận rằng sự tử tế và lạc quan là "chiến lược và cần thiết" chứ không phải ngây thơ. Bạn có đồng ý rằng lòng thấu cảm là một dạng sức mạnh trong thế giới hiện đại ngày càng cạnh tranh và căng thẳng không?',
      minWords: 60,
      keyPoints: [
        { en: 'Clearly states a position supporting or nuancing Waymond’s philosophy of strategic kindness.', vi: 'Nêu rõ quan điểm ủng hộ hoặc phân tích sắc thái triết lý tử tế chiến lược của Waymond.' },
        { en: 'Explains why cynicism or aggression is an easy reflex, whereas empathy requires emotional discipline.', vi: 'Giải thích vì sao thái độ hoài nghi hay công kích dễ xảy ra hơn, còn thấu cảm đòi hỏi bản lĩnh cảm xúc.' },
        { en: 'Connects empathy to practical benefits in leadership, mental health, or community resilience.', vi: 'Liên hệ lợi ích thực tế của thấu cảm trong lãnh đạo, sức khỏe tinh thần hoặc gắn kết cộng đồng.' }
      ],
      modelAnswerEn: 'I strongly agree that empathy represents a profound form of psychological strength rather than weakness. In a hyper-competitive, overstimulated world, cynicism and defensiveness are effortless default reflexes; maintaining warmth when confronted with hostility demands far greater emotional self-control. As Waymond Wang demonstrates in Everything Everywhere All at Once, kindness is "strategic and necessary" because it de-escalates conflict, disarms despair, and builds trust where aggression only breeds isolation. In workplaces, families, and civic life alike, leaders who pair clear boundaries with genuine compassion foster deeper resilience and collaboration than those who rely on intimidation.'
    }
  ]
};
