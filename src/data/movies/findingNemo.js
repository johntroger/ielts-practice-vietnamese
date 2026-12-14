/**
 * Movie Review #14: Finding Nemo (2003) — Andrew Stanton [CEFR A1]
 * Academy Award (Best Animated Feature), Golden Globe Nominee, BAFTA Nominee
 */
export const FINDING_NEMO_MOVIE = {
  id: 'finding-nemo',
  slug: 'finding-nemo',
  title: 'Finding Nemo',
  originalTitle: 'Finding Nemo',
  director: 'Andrew Stanton',
  year: 2003,
  country: 'USA',
  countryVi: 'Mỹ',
  runtimeMinutes: 100,
  imdbRating: '8.2',
  category: 'Animation & Fantasy',
  categoryVi: 'Hoạt hình & Giả tưởng',
  cefrLevel: 'A1',
  estimatedMinutes: 6,
  chaptersCount: 6,
  mcqCount: 6,
  essayCount: 2,
  voice: 'en-US-AndrewNeural',
  voiceLabel: 'Andrew (Warm Storytelling US)',
  audioUrl: 'https://pub-b33ad70ef4c7465ea266bab37e4568fe.r2.dev/movie-review-finding-nemo.mp3',
  coverGradient: 'from-sky-500 via-blue-600 to-cyan-900',
  accentColor: 'sky',
  primaryAwardBadge: 'Oscar Best Animated Feature',
  primaryAwardBadgeVi: 'Giải Oscar Phim Hoạt Hình Xuất Sắc Nhất',
  awards: [
    { body: 'Academy Awards (76th Oscars)', badge: 'Best Animated Feature (4 Nominations)', badgeVi: 'Phim Hoạt Hình Xuất Sắc Nhất (4 đề cử Oscar)', year: 2004, tier: 'oscar' },
    { body: 'Golden Globe Awards', badge: 'Best Motion Picture – Musical or Comedy Nominee', badgeVi: 'Đề cử Quả Cầu Vàng Phim Xuất Sắc Nhất', year: 2004, tier: 'goldenglobe' },
    { body: 'BAFTA Film Awards', badge: 'Best Original Screenplay Nominee', badgeVi: 'Đề cử BAFTA Kịch Bản Gốc Xuất Sắc', year: 2004, tier: 'bafta' }
  ],
  ieltsThemes: ['Family Love', 'Courage', 'Ocean Life'],
  taglineEn: 'A worried father fish swims across the wide ocean with a cheerful friend to find his lost son.',
  taglineVi: 'Một người cha cá lo âu bơi vượt đại dương bao la cùng người bạn vui tính để tìm lại cậu con trai bị lạc.',
  keyTakeaways: [
    {
      en: 'Marlin is a father clownfish who wants to keep his son Nemo safe.',
      vi: 'Marlin là một người cha cá hề luôn muốn bảo vệ con trai Nemo an toàn.'
    },
    {
      en: 'A diver catches Nemo and takes him far away to Sydney, Australia.',
      vi: 'Một thợ lặn bắt mất Nemo và đưa cậu đi xa tới tận Sydney, Úc.'
    },
    {
      en: 'Marlin meets Dory, a blue fish who forgets things quickly but never gives up.',
      vi: 'Marlin gặp Dory, cô cá xanh hay quên nhưng không bao giờ bỏ cuộc.'
    },
    {
      en: 'Dory’s famous motto is simple and strong: "Just keep swimming."',
      vi: 'Câu nói nổi tiếng của Dory rất giản dị mà mạnh mẽ: "Cứ tiếp tục bơi đi."'
    },
    {
      en: 'By the end, Marlin learns to trust his son and let him grow up.',
      vi: 'Cuối phim, Marlin học được cách tin tưởng con trai và để cậu trưởng thành.'
    }
  ],
  glossary: [
    { word: 'ocean', ipa: '/ˈəʊ.ʃən/', pos: 'noun', defEn: 'The very large area of salt water that covers most of the Earth.', defVi: 'Đại dương.', example: 'Many colorful fish live in the blue ocean.' },
    { word: 'brave', ipa: '/breɪv/', pos: 'adjective', defEn: 'Ready to face danger or fear without running away.', defVi: 'Dũng cảm.', example: 'Marlin is very brave when he swims into the deep sea.' },
    { word: 'lost', ipa: '/lɒst/', pos: 'adjective', defEn: 'Not knowing where you are or how to get home.', defVi: 'Bị lạc.', example: 'Nemo gets lost far away from his father.' },
    { word: 'trust', ipa: '/trʌst/', pos: 'verb', defEn: 'To believe that someone is good, safe, and able to do something.', defVi: 'Tin tưởng.', example: 'Parents need to trust their children.' },
    { word: 'forget', ipa: '/fəˈɡet/', pos: 'verb', defEn: 'To not remember something.', defVi: 'Quên.', example: 'Dory often forgets names, but she remembers her friends.' },
    { word: 'danger', ipa: '/ˈdeɪn.dʒər/', pos: 'noun', defEn: 'A situation where someone might get hurt.', defVi: 'Sự nguy hiểm.', example: 'Sharks and jellyfish can be a big danger in the sea.' },
    { word: 'teamwork', ipa: '/ˈtiːm.wɜːk/', pos: 'noun', defEn: 'Working together with other people to finish a goal.', defVi: 'Làm việc nhóm, hợp tác.', example: 'The fish use teamwork to escape from the net.' },
    { word: 'journey', ipa: '/ˈdʒɜː.ni/', pos: 'noun', defEn: 'A long trip from one place to another.', defVi: 'Hành trình, chuyến đi dài.', example: 'Marlin goes on an exciting journey to Australia.' }
  ],
  chapters: [
    {
      id: 'ch1',
      title: '1. A Worried Father and a Curious Son',
      titleVi: '1. Người cha hay lo và cậu con trai tò mò',
      paragraphs: [
        {
          id: 'ch1-p1',
          en: 'Finding Nemo is a joyful Oscar-winning movie about family love. Marlin is a small orange clownfish who lives on a coral reef in Australia. He has one son named Nemo. Nemo has one small fin, so Marlin worries about him all the time. He tells Nemo to stay close to home because the ocean has many dangers.',
          vi: 'Finding Nemo là bộ phim đoạt giải Oscar đầy niềm vui về tình cảm gia đình. Marlin là một chú cá hề nhỏ màu cam sống ở rạn san hô tại Úc. Ông có một cậu con trai tên là Nemo. Nemo có một chiếc vây nhỏ nên Marlin lúc nào cũng lo lắng và dặn con ở gần nhà.'
        },
        {
          id: 'ch1-p2',
          en: 'Nemo is tired of his father’s rules. On his first day of school, Nemo wants to show that he is brave. He swims out into open water toward a boat. Suddenly, a human diver catches Nemo in a net and takes him away. Marlin tries to follow the boat, but it moves too fast.',
          vi: 'Nemo cảm thấy mệt mỏi vì những quy tắc của cha. Trong ngày đầu tiên đi học, Nemo muốn chứng tỏ mình dũng cảm nên bơi ra vùng nước trống gần một con thuyền. Bất ngờ, một người thợ lặn dùng vợt bắt mất Nemo. Marlin cố đuổi theo nhưng con thuyền chạy quá nhanh.'
        }
      ]
    },
    {
      id: 'ch2',
      title: '2. Meeting Dory: "Just Keep Swimming"',
      titleVi: '2. Gặp gỡ Dory: "Cứ tiếp tục bơi đi"',
      paragraphs: [
        {
          id: 'ch2-p1',
          en: 'While searching for the boat, Marlin meets a friendly blue fish named Dory. Dory has a big problem: she forgets things after only a few seconds. At first, Marlin feels annoyed because he wants to move fast. However, Dory is the only fish who can read the diver’s mask. The mask has an address in Sydney, Australia.',
          vi: 'Khi đang tìm con thuyền, Marlin gặp cô cá xanh thân thiện tên Dory. Dory có một vấn đề lớn: cô quên mọi thứ chỉ sau vài giây. Ban đầu Marlin thấy hơi phiền, nhưng Dory lại là chú cá duy nhất đọc được dòng chữ trên chiếc kính lặn có địa chỉ ở Sydney, Úc.'
        },
        {
          id: 'ch2-p2',
          en: 'Together, Marlin and Dory swim across the dark ocean. They meet hungry sharks, dangerous jellyfish, and friendly sea turtles. Whenever Marlin feels scared and wants to stop, Dory sings a happy little song: "Just keep swimming, just keep swimming." Her positive spirit keeps them moving forward.',
          vi: 'Marlin và Dory cùng nhau bơi qua đại dương tối tăm. Họ gặp cá mập đói, sứa nguy hiểm và những chú rùa biển thân thiện. Mỗi khi Marlin sợ hãi muốn dừng lại, Dory lại hát câu hát nhỏ vui tươi: "Cứ tiếp tục bơi đi." Tinh thần lạc quan của cô giúp cả hai tiến về phía trước.',
          highlightQuote: 'Just keep swimming, just keep swimming!'
        }
      ]
    },
    {
      id: 'ch3',
      title: '3. Nemo’s New Friends in Sydney',
      titleVi: '3. Những người bạn mới của Nemo ở Sydney',
      paragraphs: [
        {
          id: 'ch3-p1',
          en: 'Far away in Sydney, Nemo is placed inside a glass fish tank in a dentist’s office. He is scared at first, but he meets a kind group of tank fish. Their leader is a striped fish named Gill. Gill also has a hurt fin, so he understands Nemo and encourages him to be strong.',
          vi: 'Ở tận Sydney xa xôi, Nemo bị thả vào bể kính trong phòng khám nha khoa. Ban đầu cậu rất sợ, nhưng cậu gặp nhóm bạn cá tốt bụng trong bể. Thủ lĩnh của họ là Gill, cũng có một bên vây bị thương nên rất thấu hiểu và động viên Nemo mạnh mẽ.'
        },
        {
          id: 'ch3-p2',
          en: 'The tank fish hear that a little girl will soon take Nemo home, and she does not take good care of pets. So Gill makes a brave plan to help Nemo escape back to the ocean. With teamwork and courage, Nemo learns to use his small fin well and becomes much more confident.',
          vi: 'Nhóm cá nghe tin một cô bé sắp mang Nemo về nhà. Vì vậy Gill lập kế hoạch táo bạo giúp Nemo trốn thoát ra biển. Nhờ sự hợp tác và lòng dũng cảm, Nemo học cách sử dụng chiếc vây nhỏ của mình rất khéo và trở nên tự tin hơn hẳn.'
        }
      ]
    },
    {
      id: 'ch4',
      title: '4. Learning to Let Go and Trust',
      titleVi: '4. Học cách buông tay và tin tưởng',
      paragraphs: [
        {
          id: 'ch4-p1',
          en: 'During the long trip, Marlin meets Crush, a cool one-hundred-and-fifty-year-old sea turtle. Crush rides the fast ocean currents with his young son, Squirt. Marlin asks Crush how he knows when his son is ready to swim alone. Crush smiles and says, "You never really know. But when they know, you’ll know."',
          vi: 'Trên hành trình dài, Marlin gặp rùa biển Crush 150 tuổi đang lướt theo dòng hải lưu cùng con trai nhỏ Squirt. Marlin hỏi làm sao biết khi nào con đã sẵn sàng bơi một mình. Crush mỉm cười đáp: "Bạn không bao giờ biết chắc đâu. Nhưng khi chúng sẵn sàng, bạn sẽ tự cảm nhận được."'
        },
        {
          id: 'ch4-p2',
          en: 'This wise advice changes Marlin’s heart. Before the journey, Marlin wanted to control every step Nemo took. Now, he sees that love means giving children space to try, make mistakes, and grow strong on their own.',
          vi: 'Lời khuyên khôn ngoan ấy làm thay đổi trái tim Marlin. Trước chuyến đi, ông muốn kiểm soát từng bước của con. Giờ đây, ông hiểu rằng yêu thương nghĩa là cho con không gian để thử sức, vấp ngã và tự trưởng thành.'
        }
      ]
    },
    {
      id: 'ch5',
      title: '5. A Happy Reunion and Teamwork',
      titleVi: '5. Cuộc đoàn tụ hạnh phúc & Sức mạnh đồng đội',
      paragraphs: [
        {
          id: 'ch5-p1',
          en: 'With help from a funny pelican named Nigel, Nemo escapes through a pipe and returns to the sea. Soon, father and son finally find each other near the Sydney harbor. Their happy hug shows how deep their love is after such a long, hard journey.',
          vi: 'Nhờ sự giúp đỡ của chú bồ nông vui tính Nigel, Nemo thoát qua đường ống nước ra biển. Chẳng bao lâu, hai cha con tìm thấy nhau gần cảng Sydney. Cái ôm đoàn tụ thể hiện tình yêu thương sâu sắc sau hành trình gian nan.'
        },
        {
          id: 'ch5-p2',
          en: 'Suddenly, a giant fishing net catches Dory and hundreds of other fish. Nemo knows what to do. He swims inside the net and tells every fish to swim down together at the same time. Marlin trusts his son and lets him go. Working as one team, all the fish break the net and swim free.',
          vi: 'Đột nhiên, một tấm lưới đánh cá khổng lồ bắt lấy Dory và hàng trăm chú cá khác. Nemo biết phải làm gì. Cậu bơi vào lưới và hô mọi con cá cùng bơi xuống một lúc. Marlin tin tưởng để con làm điều đó. Nhờ hợp sức, cả đàn cá kéo đứt lưới và thoát nạn.'
        }
      ]
    },
    {
      id: 'ch6',
      title: '6. Everyday English Lessons from Finding Nemo',
      titleVi: '6. Bài học tiếng Anh hằng ngày từ Finding Nemo',
      paragraphs: [
        {
          id: 'ch6-p1',
          en: 'Back at the coral reef, life is peaceful again. Marlin is no longer afraid all the time. Every morning, he waves happily as Nemo swims off to school with his friends. Nemo’s small fin does not stop him from living a big, exciting life.',
          vi: 'Trở về rạn san hô, cuộc sống lại bình yên. Marlin không còn lo sợ suốt ngày nữa. Mỗi sáng, ông vui vẻ vẫy tay chào Nemo bơi đi học cùng bạn bè. Chiếc vây nhỏ không hề cản trở Nemo sống một cuộc đời rực rỡ.'
        },
        {
          id: 'ch6-p2',
          en: 'For A1 English students, Finding Nemo is great for learning family words, sea animals, and feelings. Next time a test or a project feels hard, remember Dory’s simple words: "Just keep swimming!" Keep practicing a little bit every day, and you will reach your goal.',
          vi: 'Với học viên tiếng Anh trình độ A1, Finding Nemo rất hữu ích để học từ vựng gia đình, sinh vật biển và cảm xúc. Lần tới khi gặp bài kiểm tra khó, hãy nhớ câu nói giản dị của Dory: "Just keep swimming!" Cứ kiên trì luyện tập mỗi ngày, bạn sẽ chạm đích.'
        }
      ]
    }
  ],
  mcqQuestions: [
    {
      id: 'fn-q1',
      type: 'main_idea',
      question: 'Why does Marlin worry about Nemo all the time at the start of the movie?',
      questionVi: 'Vì sao Marlin luôn lo lắng cho Nemo ở đầu phim?',
      options: [
        'Because Nemo cannot swim at all.',
        'Because Nemo has one small fin and Marlin thinks the ocean is full of dangers.',
        'Because Nemo does not like his school.',
        'Because they live in a dentist’s tank.'
      ],
      correctIndex: 1,
      explanationEn: 'Marlin loves Nemo deeply and fears the dangers of the ocean because Nemo has a small fin.',
      explanationVi: 'Marlin rất yêu con và sợ những nguy hiểm ngoài đại dương vì Nemo có một bên vây nhỏ.',
      evidenceChapterId: 'ch1',
      evidenceParagraphId: 'ch1-p1'
    },
    {
      id: 'fn-q2',
      type: 'main_idea',
      question: 'Why does Marlin need Dory’s help to find Nemo?',
      questionVi: 'Vì sao Marlin cần sự giúp đỡ của Dory để tìm Nemo?',
      options: [
        'Because Dory owns a fast boat.',
        'Because Dory can read the address on the diver’s mask.',
        'Because Dory knows the dentist personally.',
        'Because Dory never forgets anything.'
      ],
      correctIndex: 1,
      explanationEn: 'Although Dory forgets things quickly, she is the only fish who can read the Sydney address on the mask.',
      explanationVi: 'Dù Dory hay quên, cô là chú cá duy nhất đọc được địa chỉ ở Sydney trên chiếc kính lặn.',
      evidenceChapterId: 'ch2',
      evidenceParagraphId: 'ch2-p1'
    },
    {
      id: 'fn-q3',
      type: 'inference',
      question: 'What does Dory’s motto "Just keep swimming" teach us?',
      questionVi: 'Câu nói "Just keep swimming" của Dory dạy chúng ta điều gì?',
      options: [
        'Never stop moving even when you feel scared or tired.',
        'Always swim faster than sharks.',
        'Never ask friends for help.',
        'Stay inside your house all day.'
      ],
      correctIndex: 0,
      explanationEn: 'Dory’s cheerful song encourages Marlin to keep going forward instead of giving up during hard times.',
      explanationVi: 'Bài hát vui vẻ của Dory động viên Marlin tiếp tục tiến lên thay vì bỏ cuộc lúc khó khăn.',
      evidenceChapterId: 'ch2',
      evidenceParagraphId: 'ch2-p2'
    },
    {
      id: 'fn-q4',
      type: 'inference',
      question: 'What important lesson does Crush the sea turtle teach Marlin?',
      questionVi: 'Chú rùa biển Crush dạy cho Marlin bài học quan trọng nào?',
      options: [
        'Parents should always keep their children inside.',
        'Parents should trust their children and let them grow independent.',
        'Sea turtles never talk to clownfish.',
        'Sydney is too far for small fish.'
      ],
      correctIndex: 1,
      explanationEn: 'Crush shows Marlin that love means giving children freedom to try and grow strong.',
      explanationVi: 'Crush giúp Marlin hiểu yêu thương nghĩa là cho con không gian để thử sức và tự trưởng thành.',
      evidenceChapterId: 'ch4',
      evidenceParagraphId: 'ch4-p2'
    },
    {
      id: 'fn-q5',
      type: 'main_idea',
      question: 'How do Nemo and the other fish escape from the giant fishing net?',
      questionVi: 'Nemo và các chú cá khác thoát khỏi tấm lưới khổng lồ bằng cách nào?',
      options: [
        'A shark bites the net open.',
        'All the fish use teamwork and swim down together at the same time.',
        'Nigel carries the net into the sky.',
        'They wait until the net breaks by itself.'
      ],
      correctIndex: 1,
      explanationEn: 'Nemo leads the fish to swim down together as one team, breaking free from the heavy net.',
      explanationVi: 'Nemo hướng dẫn cả đàn cá cùng bơi xuống một lúc để kéo đứt tấm lưới nặng.',
      evidenceChapterId: 'ch5',
      evidenceParagraphId: 'ch5-p2'
    },
    {
      id: 'fn-q6',
      type: 'misconception',
      question: 'Does Nemo’s small fin stop him from having a happy, brave life at the end?',
      questionVi: 'Chiếc vây nhỏ có cản trở Nemo sống vui vẻ và dũng cảm ở cuối phim không?',
      options: [
        'Yes, he stays inside the reef forever.',
        'No, he becomes confident, helps save Dory, and goes to school happily.',
        'Yes, he refuses to swim with his friends.',
        'No, because he moves back into the fish tank.'
      ],
      correctIndex: 1,
      explanationEn: 'Nemo learns to use his small fin well and proves he is brave and capable.',
      explanationVi: 'Nemo học cách dùng chiếc vây nhỏ rất khéo và chứng tỏ mình hoàn toàn dũng cảm, tự tin.',
      evidenceChapterId: 'ch6',
      evidenceParagraphId: 'ch6-p1'
    }
  ],
  essayPrompts: [
    {
      id: 'fn-e1',
      promptEn: 'In Finding Nemo, Dory says "Just keep swimming" when things are hard. Write 3 to 5 simple sentences about a time you kept trying and did not give up.',
      promptVi: 'Trong Finding Nemo, Dory nói "Just keep swimming" khi gặp khó khăn. Hãy viết 3–5 câu tiếng Anh đơn giản về một lần bạn kiên trì không bỏ cuộc.',
      minWords: 35,
      keyPoints: [
        { en: 'Describes a simple challenge (learning English, riding a bike, sports, or a test).', vi: 'Mô tả một thử thách đơn giản (học tiếng Anh, đi xe đạp, thể thao, bài kiểm tra).' },
        { en: 'Explains how you kept trying every day.', vi: 'Giải thích cách bạn kiên trì cố gắng mỗi ngày.' },
        { en: 'Shares how you felt when you succeeded.', vi: 'Chia sẻ cảm xúc khi đạt kết quả.' }
      ],
      modelAnswerEn: 'Last year, speaking English was very hard for me. I felt shy and forgot many words in class. However, I remembered to keep trying every day. I listened to short stories and practiced ten new words each morning. After three months, I felt much more confident and happy.'
    },
    {
      id: 'fn-e2',
      promptEn: 'Nemo and the fish save Dory by working together as a team. Why is teamwork helpful at school or at work? Write 3 to 5 simple sentences.',
      promptVi: 'Nemo và đàn cá cứu Dory nhờ làm việc cùng nhau như một đội. Vì sao làm việc nhóm lại hữu ích ở trường hoặc nơi làm việc? Hãy viết 3–5 câu đơn giản.',
      minWords: 35,
      keyPoints: [
        { en: 'Gives a clear reason why teamwork helps (sharing ideas, helping friends, finishing faster).', vi: 'Nêu lý do rõ ràng (chia sẻ ý tưởng, giúp đỡ nhau, làm nhanh hơn).' },
        { en: 'Gives one simple example from school or daily life.', vi: 'Đưa một ví dụ đơn giản ở trường hoặc đời sống.' },
        { en: 'Uses clear A1-level grammar and vocabulary.', vi: 'Dùng ngữ pháp và từ vựng A1 rõ ràng.' }
      ],
      modelAnswerEn: 'Teamwork is very helpful for students at school. When we work in a group, we can share good ideas and help each other. For example, one friend is good at drawing and another friend is good at writing English. Together, we finish our class project faster and have more fun.'
    }
  ]
};
