/**
 * Movie Review #16: Coco (2017) — Lee Unkrich & Adrian Molina [CEFR A2]
 * 2 Academy Awards (Best Animated Feature, Best Original Song), BAFTA, Golden Globe
 */
export const COCO_MOVIE = {
  id: 'coco',
  slug: 'coco',
  title: 'Coco',
  originalTitle: 'Coco',
  director: 'Lee Unkrich & Adrian Molina',
  year: 2017,
  country: 'USA',
  countryVi: 'Mỹ',
  runtimeMinutes: 105,
  imdbRating: '8.4',
  category: 'Animation & Fantasy',
  categoryVi: 'Hoạt hình & Giả tưởng',
  cefrLevel: 'A2',
  estimatedMinutes: 7,
  chaptersCount: 6,
  mcqCount: 6,
  essayCount: 2,
  voice: 'en-US-EmmaNeural',
  voiceLabel: 'Emma (Warm Conversational US)',
  audioUrl: 'https://pub-b33ad70ef4c7465ea266bab37e4568fe.r2.dev/movie-review-coco.mp3',
  coverGradient: 'from-purple-700 via-fuchsia-700 to-amber-500',
  accentColor: 'violet',
  primaryAwardBadge: '2 Oscars · BAFTA & Golden Globe Winner',
  primaryAwardBadgeVi: '2 Giải Oscar · BAFTA & Quả Cầu Vàng',
  awards: [
    { body: 'Academy Awards (90th Oscars)', badge: '2 Wins: Best Animated Feature & Best Original Song ("Remember Me")', badgeVi: '2 Giải Oscar: Phim Hoạt Hình & Ca Khúc Gốc ("Remember Me")', year: 2018, tier: 'oscar' },
    { body: 'BAFTA Film Awards', badge: 'Best Animated Film', badgeVi: 'Phim Hoạt Hình Xuất Sắc Nhất BAFTA', year: 2018, tier: 'bafta' },
    { body: 'Golden Globe Awards', badge: 'Best Animated Feature Film', badgeVi: 'Quả Cầu Vàng Phim Hoạt Hình Xuất Sắc Nhất', year: 2018, tier: 'goldenglobe' }
  ],
  ieltsThemes: ['Family & Tradition', 'Music & Dreams', 'Memory'],
  taglineEn: 'A twelve-year-old Mexican boy follows his dream of music into a colorful spirit world and discovers his family’s true story.',
  taglineVi: 'Cậu bé Mexico 12 tuổi theo đuổi ước mơ âm nhạc bước vào thế giới linh hồn rực rỡ và khám phá câu chuyện thật của gia đình mình.',
  keyTakeaways: [
    {
      en: 'Coco won two Oscars, a BAFTA, and a Golden Globe while celebrating Mexican family traditions.',
      vi: 'Coco giành 2 giải Oscar, 1 BAFTA và 1 Quả Cầu Vàng khi tôn vinh truyền thống gia đình Mexico.'
    },
    {
      en: 'Miguel loves playing the guitar, even though his family has banned music for generations.',
      vi: 'Miguel yêu thích chơi đàn guitar dù gia đình cậu đã cấm âm nhạc suốt nhiều thế hệ.'
    },
    {
      en: 'In the Land of the Dead, ancestors stay alive as long as their living families remember them.',
      vi: 'Ở Vùng Đất Linh Hồn, tổ tiên vẫn tồn tại chừng nào con cháu còn nhớ đến họ.'
    },
    {
      en: 'The song "Remember Me" is actually a gentle lullaby written by a loving father for his daughter.',
      vi: 'Ca khúc "Remember Me" thực chất là lời ru dịu dàng của người cha yêu thương dành cho con gái.'
    },
    {
      en: 'True success never requires forgetting the people who love and raise us.',
      vi: 'Thành công thực sự không bao giờ đòi hỏi ta phải quên đi những người đã yêu thương và nuôi nấng mình.'
    }
  ],
  glossary: [
    { word: 'tradition', ipa: '/trəˈdɪʃ.ən/', pos: 'noun', defEn: 'A custom or belief passed down from parents to children.', defVi: 'Truyền thống.', example: 'Día de los Muertos is a colorful family tradition in Mexico.' },
    { word: 'ancestor', ipa: '/ˈæn.ses.tər/', pos: 'noun', defEn: 'A family member who lived a long time ago.', defVi: 'Tổ tiên, ông bà đời trước.', example: 'Families put photos of their ancestors on the table.' },
    { word: 'ban', ipa: '/bæn/', pos: 'verb', defEn: 'To officially say that something is not allowed.', defVi: 'Cấm đoán.', example: 'Miguel’s grandmother banned all music in their house.' },
    { word: 'passion', ipa: '/ˈpæʃ.ən/', pos: 'noun', defEn: 'A very strong feeling of love for doing something.', defVi: 'Niềm đam mê.', example: 'Miguel has a deep passion for singing and playing guitar.' },
    { word: 'memory', ipa: '/ˈmem.ər.i/', pos: 'noun', defEn: 'Something you remember from the past.', defVi: 'Ký ức, kỷ niệm.', example: 'Songs can keep happy family memories alive.' },
    { word: 'blessing', ipa: '/ˈbles.ɪŋ/', pos: 'noun', defEn: 'Approval, support, and good wishes from someone you love.', defVi: 'Sự chúc phúc, ủng hộ.', example: 'Miguel wants his family’s blessing to play music.' },
    { word: 'honest', ipa: '/ˈɒn.ɪst/', pos: 'adjective', defEn: 'Always telling the truth and not stealing or lying.', defVi: 'Trung thực.', example: 'Héctor is an honest musician who missed his daughter.' },
    { word: 'forgive', ipa: '/fəˈɡɪv/', pos: 'verb', defEn: 'To stop feeling angry with someone who made a mistake.', defVi: 'Tha thứ.', example: 'Listening to the truth helps the family forgive the past.' }
  ],
  chapters: [
    {
      id: 'ch1',
      title: '1. A Boy Who Loves Music in a Quiet House',
      titleVi: '1. Cậu bé yêu nhạc trong ngôi nhà im ắng',
      paragraphs: [
        {
          id: 'ch1-p1',
          en: 'Winner of two Academy Awards, Coco tells the heartwarming story of Miguel, a twelve-year-old boy living in a small Mexican town. Miguel’s family makes shoes every day, and they are very proud of their work. However, there is one strict rule in the house: nobody is allowed to play or listen to music.',
          vi: 'Giành 2 tượng vàng Oscar, Coco kể câu chuyện ấm lòng về Miguel, cậu bé 12 tuổi sống tại một thị trấn nhỏ ở Mexico. Gia đình cậu làm nghề đóng giày và rất tự hào về công việc này. Tuy nhiên, có một quy tắc nghiêm ngặt trong nhà: không ai được phép chơi hay nghe nhạc.'
        },
        {
          id: 'ch1-p2',
          en: 'Long ago, Miguel’s great-great-grandfather left his wife and young daughter Coco to become a famous musician, and he never came back. Since then, music has been banned in the family. Still, Miguel secretly practices guitar in the attic and dreams of performing on stage.',
          vi: 'Ngày xưa, cụ cố của Miguel đã bỏ lại vợ và cô con gái nhỏ Coco để theo đuổi danh vọng âm nhạc rồi không bao giờ quay về. Từ đó, âm nhạc bị cấm trong gia đình. Dù vậy, Miguel vẫn lén tập đàn guitar trên gác mái và mơ ước được biểu diễn trên sân khấu.'
        }
      ]
    },
    {
      id: 'ch2',
      title: '2. Crossing the Bridge of Marigold Petals',
      titleVi: '2. Bước qua cây cầu hoa cúc vạn thọ',
      paragraphs: [
        {
          id: 'ch2-p1',
          en: 'The story takes place during Día de los Muertos, the Day of the Dead. In this joyful Mexican holiday, families put photos, candles, and favorite foods on a table to remember loved ones who passed away. Bright orange marigold petals guide the spirits back home for one night.',
          vi: 'Câu chuyện diễn ra vào dịp lễ Día de los Muertos. Trong ngày lễ truyền thống đầy sắc màu của người Mexico, các gia đình đặt ảnh, nến và món ăn yêu thích để tưởng nhớ người thân đã khuất. Những cánh hoa cúc vạn thọ cam rực rỡ dẫn lối các linh hồn trở về thăm nhà.'
        },
        {
          id: 'ch2-p2',
          en: 'After an argument with his grandmother, Miguel runs away and borrows a famous guitar from a museum. Suddenly, he steps into the magical Land of the Dead. It is a dazzling city full of music, colorful lights, and friendly skeletons. To return home before sunrise, Miguel must get a blessing from one of his ancestors.',
          vi: 'Sau cuộc tranh cãi với bà, Miguel bỏ chạy và mượn cây đàn nổi tiếng trong bảo tàng. Bất ngờ, cậu bước vào Vùng Đất Linh Hồn kỳ diệu đầy âm nhạc, ánh đèn rực rỡ và những bộ xương thân thiện. Để trở về nhà trước bình minh, Miguel phải nhận được lời chúc phúc từ tổ tiên.'
        }
      ]
    },
    {
      id: 'ch3',
      title: '3. Meeting Héctor and Discovering the Truth',
      titleVi: '3. Gặp gỡ Héctor và khám phá sự thật',
      paragraphs: [
        {
          id: 'ch3-p1',
          en: 'In the spirit world, Miguel meets Héctor, a funny, kind skeleton who is slowly disappearing because nobody in the living world remembers him anymore. Héctor helps Miguel enter a big music contest so they can find Ernesto de la Cruz, a famous singer whom Miguel thinks is his ancestor.',
          vi: 'Ở thế giới linh hồn, Miguel gặp Héctor, một bộ xương vui tính, tốt bụng đang dần tan biến vì không còn ai trên trần thế nhớ đến mình. Héctor giúp Miguel tham gia cuộc thi âm nhạc để tìm Ernesto de la Cruz, ca sĩ nổi tiếng mà Miguel tưởng là cụ cố mình.'
        },
        {
          id: 'ch3-p2',
          en: 'Soon, Miguel learns a shocking secret. Ernesto de la Cruz was not a hero—he stole Héctor’s songs and prevented Héctor from returning home to his little daughter Coco. Héctor is Miguel’s true great-great-grandfather. He never abandoned his family; he died trying to go back to them.',
          vi: 'Chẳng bao lâu, Miguel phát hiện sự thật gây sốc: Ernesto không phải người hùng—ông ta đã đánh cắp bài hát của Héctor và ngăn cản Héctor trở về với cô con gái nhỏ Coco. Héctor mới chính là cụ cố thật sự của Miguel, người chưa bao giờ bỏ rơi gia đình.'
        }
      ]
    },
    {
      id: 'ch4',
      title: '4. "Remember Me": The Heart of the Song',
      titleVi: '4. "Remember Me": Trái tim của bài hát',
      paragraphs: [
        {
          id: 'ch4-p1',
          en: 'Before that night, Miguel only knew "Remember Me" as a loud, showy pop song sung on TV. Then he learns that Héctor wrote it quietly as a tender bedtime lullaby for little Coco before he left on tour. The same melody means two completely different things: fame for Ernesto, and love for Héctor.',
          vi: 'Trước đêm đó, Miguel chỉ biết "Remember Me" như một bản hit ồn ào trên TV. Sau đó cậu hiểu ra Héctor đã viết ca khúc này như một khúc hát ru dịu dàng cho bé Coco trước chuyến lưu diễn. Cùng một giai điệu nhưng mang hai ý nghĩa khác hẳn: danh vọng với Ernesto, và tình yêu thương với Héctor.'
        },
        {
          id: 'ch4-p2',
          en: 'When Miguel’s great-great-grandmother Imelda hears the truth, she forgives Héctor and gives Miguel her blessing without any conditions. She realizes that family love is stronger than old anger, and Miguel’s music can bring the family together instead of tearing them apart.',
          vi: 'Khi cụ bà Imelda nghe được sự thật, bà tha thứ cho Héctor và trao cho Miguel lời chúc phúc vô điều kiện. Bà nhận ra tình yêu gia đình mạnh mẽ hơn nỗi giận hờn cũ, và âm nhạc của Miguel có thể gắn kết cả nhà lại với nhau.'
        }
      ]
    },
    {
      id: 'ch5',
      title: '5. Singing for Mama Coco Before Sunrise',
      titleVi: '5. Hát cho cụ Coco nghe trước bình minh',
      paragraphs: [
        {
          id: 'ch5-p1',
          en: 'Miguel rushes back to the living world just before sunrise. His very old great-grandmother, Mama Coco, can barely speak or remember anything now, and Héctor is about to fade away forever. Miguel grabs his guitar and gently sings "Remember Me" beside her chair.',
          vi: 'Miguel vội vã trở về thế giới người sống ngay trước bình minh. Cụ Coco lúc này đã rất già, hầu như không còn nói hay nhớ được gì, còn Héctor sắp tan biến mãi mãi. Miguel ôm đàn guitar và khẽ hát bài "Remember Me" bên cạnh ghế của cụ.'
        },
        {
          id: 'ch5-p2',
          en: 'Slowly, Mama Coco’s eyes light up. She begins to sing softly along with Miguel, remembering her father’s warm smile. She opens a drawer and takes out Héctor’s torn photo and his old letters. By keeping his memory alive, Miguel saves Héctor and heals his whole family.',
          vi: 'Từ từ, đôi mắt cụ Coco sáng bừng lên. Cụ khẽ hát theo Miguel, nhớ lại nụ cười ấm áp của cha mình. Cụ mở ngăn kéo lấy ra tấm ảnh cũ và những bức thư của Héctor. Nhờ giữ ký ức sống mãi, Miguel đã cứu được Héctor và chữa lành cả gia đình.',
          highlightQuote: 'Nothing is more important than family.'
        }
      ]
    },
    {
      id: 'ch6',
      title: '6. Cultural Beauty & Useful A2 English Ideas',
      titleVi: '6. Nét đẹp văn hóa & Ý tưởng tiếng Anh A2',
      paragraphs: [
        {
          id: 'ch6-p1',
          en: 'One year later, music fills the house again. Miguel plays guitar happily for his baby sister while the whole family smiles at Héctor’s photo on the table. Coco shows that honoring our roots and following our dreams can walk hand in hand.',
          vi: 'Một năm sau, âm nhạc lại tràn ngập ngôi nhà. Miguel vui vẻ chơi đàn cho em gái nhỏ nghe trong lúc cả gia đình mỉm cười nhìn bức ảnh của Héctor. Coco cho thấy việc trân trọng cội nguồn và theo đuổi ước mơ hoàn toàn có thể song hành.'
        },
        {
          id: 'ch6-p2',
          en: 'For A2 English learners, Coco is wonderful for talking about hobbies, family traditions, and personal dreams. You can practice explaining why music is important in your culture and how families remember their grandparents.',
          vi: 'Với học viên tiếng Anh A2, Coco rất phù hợp để luyện nói về sở thích, truyền thống gia đình và ước mơ cá nhân. Bạn có thể tập giải thích vì sao âm nhạc quan trọng trong văn hóa của mình và cách gia đình tưởng nhớ ông bà.'
        }
      ]
    }
  ],
  mcqQuestions: [
    {
      id: 'co-q1',
      type: 'main_idea',
      question: 'Why was music banned in Miguel’s family?',
      questionVi: 'Vì sao âm nhạc bị cấm trong gia đình Miguel?',
      options: [
        'Because guitars were too expensive.',
        'Because Miguel’s great-great-grandfather left his family to pursue music and never returned.',
        'Because the town did not allow concerts.',
        'Because Miguel wanted to make shoes.'
      ],
      correctIndex: 1,
      explanationEn: 'The family believed Miguel’s great-great-grandfather abandoned them for music, so they banned it for generations.',
      explanationVi: 'Gia đình tin rằng cụ cố đã bỏ rơi vợ con vì âm nhạc nên họ cấm đoán suốt nhiều thế hệ.',
      evidenceChapterId: 'ch1',
      evidenceParagraphId: 'ch1-p2'
    },
    {
      id: 'co-q2',
      type: 'main_idea',
      question: 'In the Land of the Dead, what keeps an ancestor’s spirit alive?',
      questionVi: 'Ở Vùng Đất Linh Hồn, điều gì giúp linh hồn tổ tiên tiếp tục tồn tại?',
      options: [
        'Having lots of gold and trophies.',
        'Being remembered with love and photos by their living family.',
        'Winning a singing competition every year.',
        'Playing loud music on television.'
      ],
      correctIndex: 1,
      explanationEn: 'When nobody in the living world remembers an ancestor, that spirit fades away.',
      explanationVi: 'Khi không còn ai trên trần thế nhớ đến, linh hồn tổ tiên sẽ dần tan biến.',
      evidenceChapterId: 'ch3',
      evidenceParagraphId: 'ch3-p1'
    },
    {
      id: 'co-q3',
      type: 'inference',
      question: 'What truth does Miguel discover about Ernesto de la Cruz and Héctor?',
      questionVi: 'Miguel khám phá ra sự thật gì về Ernesto de la Cruz và Héctor?',
      options: [
        'Ernesto wrote every song by himself.',
        'Héctor was Miguel’s true ancestor and wrote the songs that Ernesto stole.',
        'Héctor never wanted to see his daughter again.',
        'Ernesto and Héctor were brothers.'
      ],
      correctIndex: 1,
      explanationEn: 'Héctor wrote "Remember Me" for his daughter Coco, and died trying to return home before Ernesto stole his music.',
      explanationVi: 'Héctor mới là tác giả bài "Remember Me" viết cho con gái Coco, và đã bị Ernesto hãm hại để cướp bài hát.',
      evidenceChapterId: 'ch3',
      evidenceParagraphId: 'ch3-p2'
    },
    {
      id: 'co-q4',
      type: 'inference',
      question: 'How does the meaning of the song "Remember Me" change in Chapter 4?',
      questionVi: 'Ý nghĩa của bài hát "Remember Me" thay đổi thế nào ở Chương 4?',
      options: [
        'From a noisy fame song into a gentle father’s lullaby of love for his daughter.',
        'From a Spanish song into a French poem.',
        'From a sad song into a dance party tune.',
        'It does not change at all.'
      ],
      correctIndex: 0,
      explanationEn: 'Miguel realizes Héctor wrote it quietly for little Coco, not for crowds or fame.',
      explanationVi: 'Miguel nhận ra Héctor viết bài hát này như lời ru dịu dàng cho bé Coco chứ không phải để tìm danh vọng.',
      evidenceChapterId: 'ch4',
      evidenceParagraphId: 'ch4-p1'
    },
    {
      id: 'co-q5',
      type: 'main_idea',
      question: 'How does Miguel save Héctor from disappearing?',
      questionVi: 'Miguel cứu Héctor khỏi việc bị tan biến bằng cách nào?',
      options: [
        'By winning a trophy in the Land of the Dead.',
        'By singing "Remember Me" to Mama Coco so she remembers her father and shares his photo.',
        'By hiding Ernesto’s guitar in the attic.',
        'By staying in the spirit world forever.'
      ],
      correctIndex: 1,
      explanationEn: 'Singing the lullaby awakens Mama Coco’s memory of her father, and her photo puts Héctor back on the family table.',
      explanationVi: 'Bài hát đánh thức ký ức của cụ Coco về cha mình, giúp tấm ảnh của Héctor được đặt lại lên bàn thờ gia đình.',
      evidenceChapterId: 'ch5',
      evidenceParagraphId: 'ch5-p2'
    },
    {
      id: 'co-q6',
      type: 'applied_scenario',
      question: 'What is the main message of Coco for students?',
      questionVi: 'Thông điệp chính của Coco dành cho người học là gì?',
      options: [
        'You should ignore your family to become famous.',
        'You can follow your own passion while still loving and remembering your family.',
        'Old traditions are not important anymore.',
        'Only famous singers can be happy.'
      ],
      correctIndex: 1,
      explanationEn: 'Coco celebrates balancing personal dreams with deep respect and love for family roots.',
      explanationVi: 'Coco tôn vinh sự cân bằng giữa việc theo đuổi đam mê cá nhân và tình yêu thương, trân trọng cội nguồn gia đình.',
      evidenceChapterId: 'ch6',
      evidenceParagraphId: 'ch6-p1'
    }
  ],
  essayPrompts: [
    {
      id: 'co-e1',
      promptEn: 'In Coco, Miguel loves music very much, but his family wants him to make shoes. What should a young person do when their dream is different from their parents’ plan? Write 4–6 sentences.',
      promptVi: 'Trong Coco, Miguel rất yêu âm nhạc nhưng gia đình muốn cậu làm nghề đóng giày. Người trẻ nên làm gì khi ước mơ của mình khác với kế hoạch của cha mẹ? Hãy viết 4–6 câu.',
      minWords: 45,
      keyPoints: [
        { en: 'Acknowledges parents’ care and worry.', vi: 'Ghi nhận sự quan tâm và lo lắng của cha mẹ.' },
        { en: 'Suggests calm, honest communication and showing responsibility.', vi: 'Đề xuất trò chuyện bình tĩnh, chân thành và chứng minh trách nhiệm.' },
        { en: 'Uses clear A2 connectors (first, however, for example, finally).', vi: 'Sử dụng từ nối A2 rõ ràng.' }
      ],
      modelAnswerEn: 'When a young person has a different dream from their parents, honest communication is very important. First, they should listen carefully because parents usually want them to have a safe future. Second, they can explain their passion calmly and show a clear plan for their study or work. For example, Miguel works hard and proves that his love for music does not hurt his family. Finally, mutual respect helps both parents and children find a happy balance.'
    },
    {
      id: 'co-e2',
      promptEn: 'Describe an important family tradition or festival in your country and explain how your family celebrates it together.',
      promptVi: 'Hãy miêu tả một truyền thống hoặc lễ hội gia đình quan trọng ở đất nước bạn và giải thích gia đình bạn cùng đón lễ đó như thế nào.',
      minWords: 45,
      keyPoints: [
        { en: 'Names a specific tradition or holiday (e.g., Tet, Mid-Autumn Festival).', vi: 'Nêu tên một truyền thống hoặc ngày lễ cụ thể.' },
        { en: 'Describes activities, food, or remembering grandparents.', vi: 'Miêu tả các hoạt động, món ăn hoặc dịp sum họp.' },
        { en: 'Explains why this tradition feels meaningful.', vi: 'Giải thích vì sao truyền thống này có ý nghĩa.' }
      ],
      modelAnswerEn: 'In Vietnam, Tet (Lunar New Year) is the most important family tradition of the year. Before Tet, my family cleans the house together and buys bright yellow flowers. On New Year’s Eve, we cook traditional food and remember our grandparents. We also visit relatives and wish everyone good health and luck. This tradition is special to me because it brings our whole family closer together.'
    }
  ]
};
