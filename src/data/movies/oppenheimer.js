/**
 * Movie Review #2: Oppenheimer (2023) — Christopher Nolan
 * 7 Academy Awards (Best Picture, Director, Actor, Supporting Actor, Cinematography, Editing, Score), 7 BAFTAs, 5 Golden Globes
 */
export const OPPENHEIMER_MOVIE = {
  id: 'oppenheimer',
  slug: 'oppenheimer',
  title: 'Oppenheimer',
  originalTitle: 'Oppenheimer',
  director: 'Christopher Nolan',
  year: 2023,
  country: 'USA / UK',
  countryVi: 'Mỹ / Anh',
  runtimeMinutes: 180,
  imdbRating: '8.3',
  category: 'Historical Biography & Drama',
  categoryVi: 'Tiểu sử Lịch sử & Chính kịch',
  cefrLevel: 'C2',
  estimatedMinutes: 11,
  voice: 'en-GB-RyanNeural',
  
  audioUrl: 'https://pub-b33ad70ef4c7465ea266bab37e4568fe.r2.dev/movie-review-oppenheimer.mp3',
  coverGradient: 'from-amber-600 via-orange-700 to-stone-950',
  accentColor: 'amber',
  primaryAwardBadge: '7 Oscars · Best Picture & 7 BAFTAs',
  primaryAwardBadgeVi: '7 Giải Oscar · Phim Hay Nhất & 7 BAFTA',
  awards: [
    { body: 'Academy Awards (96th Oscars)', badge: '7 Wins: Best Picture, Director, Actor, Supporting Actor, Cinematography, Editing, Score', badgeVi: '7 Giải Oscar: Phim, Đạo Diễn, Nam Chính, Nam Phụ, Quay Phim, Dựng Phim, Nhạc Phim', year: 2024, tier: 'oscar' },
    { body: 'BAFTA Film Awards', badge: '7 Wins including Best Film & Best Director', badgeVi: '7 Giải BAFTA gồm Phim & Đạo Diễn Xuất Sắc Nhất', year: 2024, tier: 'bafta' },
    { body: 'Golden Globe Awards', badge: '5 Wins including Best Motion Picture – Drama', badgeVi: '5 Quả Cầu Vàng gồm Phim Chính Kịch Xuất Sắc Nhất', year: 2024, tier: 'goldenglobe' }
  ],
  ieltsThemes: ['Scientific Ethics', 'Power & Politics', 'Historical Responsibility'],
  taglineEn: 'An electrifying psychological portrait of the father of the atomic bomb — examining the terrifying gap between scientific brilliance and moral control.',
  taglineVi: 'Chân dung tâm lý nghẹt thở về cha đẻ bom nguyên tử — phơi bày khoảng cách đáng sợ giữa thiên tài khoa học và khả năng kiểm soát đạo đức.',
  keyTakeaways: [
    {
      en: 'Nolan frames the film as a dual-perspective chamber thriller: color ("Fission") represents Oppenheimer’s subjective inner world, while black-and-white ("Fusion") represents Lewis Strauss’s objective political reckoning.',
      vi: 'Nolan dựng phim như tác phẩm tâm lý hai góc nhìn: cảnh màu ("Phân hạch") là thế giới nội tâm chủ quan của Oppenheimer, còn đen trắng ("Nhiệt hạch") là góc nhìn chính trị khách quan của Lewis Strauss.'
    },
    {
      en: 'The Trinity test sequence uses deafening silence before the shockwave to turn scientific triumph into existential dread.',
      vi: 'Trường đoạn thử nghiệm Trinity dùng khoảng lặng nghẹt thở trước sóng xung kích để biến chiến thắng khoa học thành nỗi kinh hoàng hiện sinh.'
    },
    {
      en: 'Once a transformative weapon is invented, scientists lose authority over how political institutions deploy it.',
      vi: 'Một khi vũ khí mang tính bước ngoặt được tạo ra, nhà khoa học lập tức mất quyền kiểm soát cách các thể chế chính trị sử dụng nó.'
    },
    {
      en: 'The 1954 security-clearance hearing exposes how bureaucratic paranoia and personal vendettas can destroy public dissent.',
      vi: 'Phiên điều trần an ninh năm 1954 phơi bày cách sự hoang tưởng quan liêu và tư thù cá nhân có thể triệt tiêu tiếng nói phản biện.'
    },
    {
      en: 'The film’s haunting final conversation with Einstein connects nuclear proliferation directly to modern anxieties around uncontrolled technology.',
      vi: 'Cuộc đối thoại cuối phim đầy ám ảnh với Einstein kết nối trực tiếp cuộc chạy đua hạt nhân với nỗi lo hiện đại về công nghệ vượt tầm kiểm soát.'
    }
  ],
  glossary: [
    { word: 'hubris', ipa: '/ˈhjuː.brɪs/', pos: 'noun', defEn: 'Excessive pride or self-confidence that often leads to tragic downfall.', defVi: 'Sự kiêu ngạo quá mức thường dẫn tới bi kịch.', example: 'Oppenheimer’s tragedy stems from the hubris of believing he could steer the political aftermath of his own invention.' },
    { word: 'existential', ipa: '/ˌeɡ.zɪˈsten.ʃəl/', pos: 'adjective', defEn: 'Relating to the fundamental survival or purpose of human existence.', defVi: 'Thuộc về sự tồn vong, mang tính hiện sinh.', example: 'The Manhattan Project confronted humanity with an unprecedented existential risk.' },
    { word: 'proliferation', ipa: '/prəˌlɪf.əˈreɪ.ʃən/', pos: 'noun', defEn: 'Rapid multiplication or spread of something, especially weapons or technology.', defVi: 'Sự phổ biến, nhân rộng nhanh chóng (đặc biệt là vũ khí).', example: 'After the war, Oppenheimer campaigned fiercely against nuclear proliferation.' },
    { word: 'bureaucratic', ipa: '/ˌbjʊə.rəˈkræt.ɪk/', pos: 'adjective', defEn: 'Relating to a rigid administrative system characterized by complex procedures and political hierarchy.', defVi: 'Mang tính quan liêu, hành chính cứng nhắc.', example: 'The closed-door hearing reveals the chilling power of bureaucratic persecution.' },
    { word: 'ambivalence', ipa: '/æmˈbɪv.ə.ləns/', pos: 'noun', defEn: 'The state of holding mixed or contradictory feelings about something.', defVi: 'Tâm trạng giằng xé, mâu thuẫn giữa hai cảm xúc trái ngược.', example: 'Cillian Murphy conveys Oppenheimer’s deep moral ambivalence without uttering a word.' },
    { word: 'deterrence', ipa: '/dɪˈter.əns/', pos: 'noun', defEn: 'The strategy of preventing hostile action through the threat of catastrophic retaliation.', defVi: 'Chiến lược răn đe bằng mối đe dọa trả đũa.', example: 'Cold War strategists argued that atomic weapons would guarantee peace through mutual deterrence.' },
    { word: 'catharsis', ipa: '/kəˈθɑː.sɪs/', pos: 'noun', defEn: 'The release of intense pent-up emotion, especially through art or tragedy.', defVi: 'Sự giải tỏa cảm xúc mạnh mẽ qua bi kịch hoặc nghệ thuật.', example: 'Nolan deliberately denies the audience easy catharsis, leaving them with quiet dread.' },
    { word: 'unintended consequences', ipa: '/ˌʌn.ɪnˈten.dɪd ˈkɒn.sɪ.kwən.sɪz/', pos: 'noun phrase', defEn: 'Outcomes of a purposeful action that were neither foreseen nor intended.', defVi: 'Những hệ quả ngoài ý muốn, không lường trước được.', example: 'The chain reaction metaphor captures the peril of unintended consequences in frontier science.' }
  ],
  chapters: [
    {
      id: 'ch1',
      title: '1. The American Prometheus & Global Acclaim',
      titleVi: '1. Vị thần Prometheus nước Mỹ & Vinh quang toàn cầu',
      paragraphs: [
        {
          id: 'ch1-p1',
          en: 'Adapted from Kai Bird and Martin J. Sherwin’s Pulitzer Prize-winning biography American Prometheus, Christopher Nolan’s Oppenheimer achieved a rare double feat in modern cinema: dominating the global box office while sweeping seven Academy Awards, seven BAFTAs, and five Golden Globes. Rather than crafting a conventional cradle-to-grave biopic, Nolan treats J. Robert Oppenheimer’s life as a relentless psychological thriller driven by ideas, guilt, and institutional betrayal.',
          vi: 'Chuyển thể từ cuốn tiểu sử đoạt giải Pulitzer "American Prometheus", Oppenheimer của Christopher Nolan lập kỳ tích hiếm có: vừa chinh phục phòng vé toàn cầu vừa thắng lớn 7 giải Oscar, 7 BAFTA và 5 Quả Cầu Vàng. Thay vì làm phim tiểu sử tuần tự thông thường, Nolan biến cuộc đời J. Robert Oppenheimer thành tác phẩm tâm lý nghẹt thở về tư tưởng, mặc cảm tội lỗi và sự phản bội thể chế.'
        },
        {
          id: 'ch1-p2',
          en: 'The opening epigraph sets the mythic register immediately: "Prometheus stole fire from the gods and gave it to man. For this he was chained to a rock and tortured for eternity." Throughout three taut hours, Nolan asks whether scientific curiosity is an unstoppable force of human nature — and what happens when pure theoretical beauty collides with geopolitical violence.',
          vi: 'Lời đề từ mở đầu lập tức xác lập âm hưởng thần thoại: "Prometheus đánh cắp lửa từ các vị thần trao cho nhân loại. Vì thế ông bị xiềng vào tảng đá chịu đọa đày vĩnh viễn." Suốt ba giờ đồng hồ căng thẳng, Nolan đặt câu hỏi liệu trí tò mò khoa học có phải bản năng không thể ngăn cản, và điều gì xảy ra khi vẻ đẹp lý thuyết va chạm với bạo lực địa chính trị.',
          highlightQuote: 'Theory will take you only so far.'
        }
      ]
    },
    {
      id: 'ch2',
      title: '2. Fission and Fusion: Dual-Timeline Architecture',
      titleVi: '2. Phân hạch và Nhiệt hạch: Kiến trúc hai dòng thời gian',
      paragraphs: [
        {
          id: 'ch2-p1',
          en: 'Nolan structures the screenplay — famously written in the first person — around two interlocking timelines named after nuclear reactions. The color sequences, titled "Fission," lock viewers inside Oppenheimer’s subjective consciousness as he builds Los Alamos, wrestles with quantum paradoxes, and confronts the horrific aftermath of Hiroshima and Nagasaki.',
          vi: 'Nolan xây dựng kịch bản — nổi tiếng được viết ở ngôi thứ nhất — xoay quanh hai dòng thời gian đan xen mang tên phản ứng hạt nhân. Các cảnh màu mang tên "Phân hạch" (Fission) đặt khán giả vào bên trong ý thức chủ quan của Oppenheimer khi ông xây dựng Los Alamos và đối diện hậu quả kinh hoàng của Hiroshima, Nagasaki.'
        },
        {
          id: 'ch2-p2',
          en: 'Intercut with this intimate portrait are stark black-and-white IMAX sequences titled "Fusion," centered on Atomic Energy Commission chairman Lewis Strauss’s 1959 Senate confirmation hearing. By contrasting subjective remorse against cold bureaucratic calculation, Nolan illustrates how history is simultaneously lived as a personal tragedy and weaponized as a political chessboard.',
          vi: 'Đan xen với bức chân dung nội tâm đó là các cảnh IMAX đen trắng mang tên "Nhiệt hạch" (Fusion), xoay quanh phiên điều trần Thượng viện năm 1959 của Lewis Strauss. Khi đối lập nỗi day dứt chủ quan với sự tính toán quan liêu lạnh lùng, Nolan cho thấy lịch sử vừa là bi kịch cá nhân vừa là bàn cờ chính trị.'
        }
      ]
    },
    {
      id: 'ch3',
      title: '3. The Trinity Test: Silence, Sound & Practical Cinema',
      titleVi: '3. Vụ thử Trinity: Khoảng lặng, Âm thanh & Điện ảnh thực tế',
      paragraphs: [
        {
          id: 'ch3-p1',
          en: 'The centerpiece of the film is the July 1945 Trinity test in the New Mexico desert. Collaborating with Oscar-winning cinematographer Hoyte van Hoytema and composer Ludwig Göransson, Nolan eschewed computer-generated imagery in favor of practical optical effects. As the countdown reaches zero, the screen erupts into blinding incandescent fire — yet the soundtrack drops into absolute, suffocating silence.',
          vi: 'Tâm điểm của bộ phim là vụ thử nghiệm Trinity tháng 7/1945 trên sa mạc New Mexico. Hợp tác cùng nhà quay phim Hoyte van Hoytema và nhạc sĩ Ludwig Göransson, Nolan từ chối kỹ xảo CGI để dùng hiệu ứng quang học thực tế. Khi đồng hồ đếm ngược về không, màn ảnh bùng nổ ánh lửa chói lòa — nhưng âm thanh đột ngột tắt lịm trong sự im lặng nghẹt thở.'
        },
        {
          id: 'ch3-p2',
          en: 'Because light travels infinitely faster than sound, nearly a minute passes before the thunderous shockwave slams into the viewers’ seats. That delayed detonation transforms what could have been a triumphant action spectacle into an unforgettable moment of moral vertigo: the exact instant humanity crossed an irreversible threshold.',
          vi: 'Bởi ánh sáng truyền nhanh hơn âm thanh rất nhiều, gần một phút trôi qua trước khi sóng xung kích gầm rú đập thẳng vào khán phòng. Độ trễ đó biến một cảnh hành động hoành tráng thành khoảnh khắc chóng mặt về đạo đức: giây phút nhân loại bước qua ngưỡng cửa không thể quay đầu.'
        }
      ]
    },
    {
      id: 'ch4',
      title: '4. The Illusion of Scientific Control',
      titleVi: '4. Ảo tưởng về quyền kiểm soát của nhà khoa học',
      paragraphs: [
        {
          id: 'ch4-p1',
          en: 'One of the film’s sharpest insights occurs immediately after the Trinity test succeeds. As wooden crates carrying the finished bombs are loaded onto military trucks, Oppenheimer tries to advise the generals on deployment, only to realize his authority has vanished overnight. "From here on, it is up to the politicians," the military politely implies. Genius is celebrated while it builds the tool, and sidelined the moment it questions how that tool will be used.',
          vi: 'Một trong những phát hiện sắc bén nhất của phim diễn ra ngay sau khi vụ thử Trinity thành công. Khi những thùng gỗ chứa bom được đưa lên xe quân sự, Oppenheimer cố gắng góp ý về cách sử dụng nhưng bàng hoàng nhận ra quyền lực của mình đã biến mất chỉ sau một đêm. Thiên tài được tung hô khi chế tạo công cụ, và bị gạt sang một bên ngay khi đặt câu hỏi về mục đích sử dụng.'
        },
        {
          id: 'ch4-p2',
          en: 'This devastating reality peaks during Oppenheimer’s Oval Office meeting with President Harry S. Truman. When Oppenheimer confesses that he feels "blood on my hands," Truman coldly hands him a handkerchief and dismisses him as a "crybaby scientist." The scene strips away romantic myths about lone geniuses shaping history; institutional power always claims the final verdict.',
          vi: 'Thực tế phũ phàng này lên đến đỉnh điểm trong cuộc gặp tại Phòng Bầu dục với Tổng thống Harry S. Truman. Khi Oppenheimer thú nhận cảm thấy "máu trên tay mình", Truman lạnh lùng đưa chiếc khăn tay và gạt ông đi. Cảnh phim lột bỏ huyền thoại lãng mạn về thiên tài đơn độc định hình lịch sử: quyền lực thể chế luôn nắm phán quyết cuối cùng.'
        }
      ]
    },
    {
      id: 'ch5',
      title: '5. Performances of Restraint and Political Paranoia',
      titleVi: '5. Diễn xuất tiết chế và Cơn hoang tưởng chính trị',
      paragraphs: [
        {
          id: 'ch5-p1',
          en: 'Both Cillian Murphy (Best Actor) and Robert Downey Jr. (Best Supporting Actor) earned Academy Awards for performances built on subtle psychological contrast. Murphy’s piercing, haunted gaze captures a man who is simultaneously magnetic, vain, brilliant, and hollowed out by remorse. During the gymnasium victory speech, as the crowd stomps in celebration, Murphy’s silent hallucination of peeling skin and blinding light becomes one of the most devastating depictions of survivor’s guilt in film history.',
          vi: 'Cả Cillian Murphy (Nam chính) và Robert Downey Jr. (Nam phụ) đều giành tượng vàng Oscar nhờ diễn xuất tương phản tâm lý tinh tế. Ánh mắt sắc lạnh mà ám ảnh của Murphy khắc họa một con người vừa lôi cuốn, kiêu hãnh, thiên tài vừa rỗng tuếch vì day dứt. Trong bài phát biểu ăn mừng tại nhà thi đấu, ảo giác câm lặng của nhân vật trở thành một trong những khoảnh khắc khắc họa mặc cảm tội lỗi sâu sắc nhất lịch sử điện ảnh.'
        },
        {
          id: 'ch5-p2',
          en: 'Downey Jr., shedding decades of charismatic blockbuster persona, embodies Lewis Strauss as a petty, calculating bureaucrat consumed by perceived slights. Through their collision, Nolan reveals how McCarthy-era paranoia turned patriotism into a weapon against independent scientific thought.',
          vi: 'Downey Jr., rũ bỏ hình tượng bom tấn quen thuộc, hóa thân thành Lewis Strauss — một chính trị gia nhỏ nhen, tính toán bị thiêu đốt bởi sự tự ái. Qua cuộc đụng độ giữa hai người, Nolan phơi bày cách cơn hoang tưởng thời McCarthy biến lòng yêu nước thành vũ khí chống lại tư duy khoa học độc lập.'
        }
      ]
    },
    {
      id: 'ch6',
      title: '6. The Chain Reaction & IELTS Ethical Perspectives',
      titleVi: '6. Phản ứng dây chuyền & Góc nhìn đạo đức trong IELTS',
      paragraphs: [
        {
          id: 'ch6-p1',
          en: 'In the film’s final revelation, we finally hear the whispered lakeside exchange between Oppenheimer and Albert Einstein that Strauss had misread as a personal insult. Oppenheimer recalls the physicists’ earlier fear that detonating the bomb might ignite the Earth’s atmosphere and destroy the world. "I believe we did," he tells Einstein quietly — referring not to literal atmospheric fire, but to an unstoppable geopolitical chain reaction of nuclear escalation.',
          vi: 'Ở cú chốt cuối phim, khán giả cuối cùng được nghe cuộc trò chuyện bên hồ giữa Oppenheimer và Albert Einstein mà Strauss từng hiểu lầm là lời xúc phạm mình. Oppenheimer nhắc lại nỗi lo trước đây rằng quả bom có thể đốt cháy khí quyển Trái Đất. "Tôi tin chúng ta đã làm vậy," ông nói khẽ — ám chỉ phản ứng dây chuyền địa chính trị không thể ngăn chặn của cuộc chạy đua hạt nhân.',
          highlightQuote: 'When I came to you with those calculations, we thought we might start a chain reaction that would destroy the entire world... I believe we did.'
        },
        {
          id: 'ch6-p2',
          en: 'For IELTS Writing Task 2 candidates, Oppenheimer offers an extraordinary framework for essays on scientific ethics, artificial intelligence governance, and the dual-use dilemma of technology. Whether debating nuclear energy, gene editing, or autonomous AI, the film’s central question remains urgently contemporary: should humanity pursue every breakthrough merely because it is technically possible?',
          vi: 'Với thí sinh IELTS Writing Task 2, Oppenheimer mang đến khung lập luận xuất sắc cho các đề bài về đạo đức khoa học, quản trị trí tuệ nhân tạo và tính hai mặt của công nghệ. Dù bàn về năng lượng hạt nhân, chỉnh sửa gen hay AI tự hành, câu hỏi trung tâm của phim vẫn mang tính thời sự cấp bách: liệu nhân loại có nên theo đuổi mọi đột phá chỉ vì nó khả thi về mặt kỹ thuật?'
        }
      ]
    }
  ],
  mcqQuestions: [
    {
      id: 'opp-q1',
      type: 'cinematic_craft',
      question: 'What narrative purpose do the color ("Fission") and black-and-white ("Fusion") timelines serve in Oppenheimer?',
      questionVi: 'Hai dòng thời gian màu ("Fission") và đen trắng ("Fusion") phục vụ mục đích tự sự nào trong Oppenheimer?',
      options: [
        'Color represents World War II battles while black-and-white shows archival newsreels.',
        'Color captures Oppenheimer’s subjective inner perspective, whereas black-and-white represents the more objective political lens centered on Lewis Strauss.',
        'Black-and-white scenes indicate fictional events invented for dramatic effect.',
        'Color sequences occur exclusively after 1959.'
      ],
      correctIndex: 1,
      explanationEn: 'Nolan pairs color ("Fission") with Oppenheimer’s first-person subjective experience and black-and-white ("Fusion") with the objective political perspective around Lewis Strauss.',
      explanationVi: 'Nolan gắn cảnh màu ("Phân hạch") với trải nghiệm chủ quan ngôi thứ nhất của Oppenheimer và cảnh đen trắng ("Nhiệt hạch") với góc nhìn chính trị khách quan xoay quanh Lewis Strauss.',
      evidenceChapterId: 'ch2',
      evidenceParagraphId: 'ch2-p1'
    },
    {
      id: 'opp-q2',
      type: 'cinematic_craft',
      question: 'Why does the Trinity test explosion unfold in complete silence before the shockwave hits?',
      questionVi: 'Vì sao vụ nổ thử nghiệm Trinity diễn ra trong im lặng tuyệt đối trước khi sóng xung kích ập tới?',
      options: [
        'Because the sound equipment on set malfunctioned during filming.',
        'To reflect the physics of light outpacing sound and heighten the sense of awe and existential dread rather than action-movie excitement.',
        'Because Oppenheimer had temporarily lost his hearing in the bunker.',
        'To hide the use of computer-generated graphics.'
      ],
      correctIndex: 1,
      explanationEn: 'By honoring the physical delay between light and sound, Nolan turns the detonation into an eerie, breathless moment of moral vertigo rather than a conventional blockbuster explosion.',
      explanationVi: 'Tôn trọng độ trễ vật lý giữa ánh sáng và âm thanh, Nolan biến vụ nổ thành khoảnh khắc chóng mặt về đạo đức thay vì một cảnh cháy nổ bom tấn thông thường.',
      evidenceChapterId: 'ch3',
      evidenceParagraphId: 'ch3-p2'
    },
    {
      id: 'opp-q3',
      type: 'main_idea',
      question: 'What harsh realization confronts Oppenheimer immediately after the bombs are loaded onto military trucks?',
      questionVi: 'Nhận thức phũ phàng nào ập đến với Oppenheimer ngay sau khi những quả bom được chất lên xe quân sự?',
      options: [
        'That the bombs were technically defective and would not detonate.',
        'That scientists lose control over how political and military leaders deploy their inventions once created.',
        'That Germany had already built a superior atomic weapon.',
        'That Los Alamos would be permanently closed to physicists.'
      ],
      correctIndex: 1,
      explanationEn: 'Once the weapon is completed, Oppenheimer’s advisory power disappears overnight; institutional and political leaders assume complete authority over its use.',
      explanationVi: 'Ngay khi vũ khí hoàn thành, quyền cố vấn của Oppenheimer biến mất chỉ sau một đêm; các nhà lãnh đạo chính trị và quân sự nắm toàn quyền quyết định.',
      evidenceChapterId: 'ch4',
      evidenceParagraphId: 'ch4-p1'
    },
    {
      id: 'opp-q4',
      type: 'misconception',
      question: 'What had Lewis Strauss misunderstood about the lakeside conversation between Oppenheimer and Einstein?',
      questionVi: 'Lewis Strauss đã hiểu lầm điều gì về cuộc trò chuyện bên hồ giữa Oppenheimer và Einstein?',
      options: [
        'He thought they were planning to defect to the Soviet Union.',
        'He assumed Oppenheimer was turning Einstein against him personally, when they were actually discussing the catastrophic geopolitical chain reaction of nuclear weapons.',
        'He believed Einstein was criticizing Oppenheimer’s mathematical errors.',
        'He thought they were negotiating a secret Nobel Prize nomination.'
      ],
      correctIndex: 1,
      explanationEn: 'Strauss’s petty ego led him to believe the conversation was about him, whereas Oppenheimer was actually expressing profound dread about unleashing global nuclear escalation.',
      explanationVi: 'Cái tôi nhỏ nhen khiến Strauss tưởng họ đang nói xấu mình, trong khi thực tế Oppenheimer đang bày tỏ nỗi kinh hoàng về cuộc chạy đua hạt nhân toàn cầu.',
      evidenceChapterId: 'ch6',
      evidenceParagraphId: 'ch6-p1'
    },
    {
      id: 'opp-q5',
      type: 'inference',
      question: 'What does Oppenheimer mean by his final whispered line, "I believe we did," when recalling the fear of igniting the atmosphere?',
      questionVi: 'Oppenheimer hàm ý gì qua câu nói cuối phim "Tôi tin chúng ta đã làm vậy" khi nhắc lại nỗi lo đốt cháy khí quyển?',
      options: [
        'That the Trinity test actually caused global warming in 1945.',
        'That while the sky did not literally catch fire, they triggered an irreversible geopolitical chain reaction threatening human survival.',
        'That his mathematical calculations at Los Alamos were completely wrong.',
        'That the United States should continue building larger hydrogen bombs.'
      ],
      correctIndex: 1,
      explanationEn: 'The atmospheric ignition becomes a chilling metaphor for nuclear proliferation — a chain reaction of arms races and existential peril that humanity can no longer undo.',
      explanationVi: 'Sự bốc cháy khí quyển trở thành ẩn dụ lạnh người cho sự phổ biến vũ khí hạt nhân — một phản ứng dây chuyền đe dọa sự tồn vong mà nhân loại không thể đảo ngược.',
      evidenceChapterId: 'ch6',
      evidenceParagraphId: 'ch6-p1'
    },
    {
      id: 'opp-q6',
      type: 'applied_scenario',
      question: 'How does the theme of Oppenheimer most directly connect to contemporary IELTS Writing Task 2 debates on emerging technologies like AI?',
      questionVi: 'Chủ đề của Oppenheimer kết nối trực tiếp nhất với các đề IELTS Writing Task 2 hiện đại về công nghệ mới như AI ra sao?',
      options: [
        'It proves that governments should ban all scientific research immediately.',
        'It illustrates the dual-use dilemma: technological breakthroughs outpace ethical governance, requiring proactive regulation and moral accountability.',
        'It argues that only physicists should hold political office.',
        'It suggests that historical biographies are irrelevant to modern policy.'
      ],
      correctIndex: 1,
      explanationEn: 'Like atomic physics, frontier technologies such as AI carry immense promise alongside existential risk, highlighting why ethical frameworks must accompany technical capability.',
      explanationVi: 'Giống vật lý hạt nhân, các công nghệ tiên phong như AI mang lại cả tiềm năng to lớn lẫn rủi ro hiện sinh, nhấn mạnh sự cần thiết của khung đạo đức song hành với năng lực kỹ thuật.',
      evidenceChapterId: 'ch6',
      evidenceParagraphId: 'ch6-p2'
    }
  ],
  essayPrompts: [
    {
      id: 'opp-e1',
      promptEn: 'Oppenheimer highlights the tension between scientific curiosity and moral responsibility. To what extent should scientists be held ethically accountable for how governments or corporations use their discoveries?',
      promptVi: 'Oppenheimer làm nổi bật sự giằng co giữa trí tò mò khoa học và trách nhiệm đạo đức. Theo bạn, các nhà khoa học nên chịu trách nhiệm đạo đức đến mức nào về cách chính phủ hoặc tập đoàn sử dụng phát minh của họ?',
      minWords: 60,
      keyPoints: [
        { en: 'Addresses the dual-use dilemma (discoveries can advance knowledge yet cause catastrophic harm).', vi: 'Đề cập tính hai mặt của khoa học (vừa thúc đẩy tri thức vừa có thể gây thảm họa).' },
        { en: 'Balances individual scientific responsibility with institutional/political decision-making power.', vi: 'Cân bằng giữa trách nhiệm cá nhân nhà khoa học và quyền lực quyết định của thể chế/chính trị.' },
        { en: 'Proposes a constructive mechanism such as independent ethics boards or international governance.', vi: 'Đề xuất cơ chế xây dựng như hội đồng đạo đức độc lập hoặc quản trị quốc tế.' }
      ],
      modelAnswerEn: 'While political leaders ultimately authorize how dangerous technologies are deployed, scientists cannot absolve themselves of ethical responsibility by claiming pure intellectual neutrality. As Oppenheimer vividly demonstrates, once a transformative breakthrough leaves the laboratory, its creators lose unilateral control over its geopolitical consequences. Scientists possess unique foresight into the catastrophic potential of their work — whether in nuclear physics, biotechnology, or autonomous artificial intelligence. Therefore, accountability must be shared: researchers have a moral duty to evaluate foreseeable risks and speak transparently about existential threats, while governments and international bodies must establish enforceable oversight before irreversible chain reactions are set in motion.'
    },
    {
      id: 'opp-e2',
      promptEn: 'Analyze how Christopher Nolan’s formal choices — specifically the dual color/black-and-white structure and the delayed sound during the Trinity test — deepen the audience’s psychological engagement with a three-hour historical drama.',
      promptVi: 'Phân tích cách các lựa chọn nghệ thuật của Christopher Nolan — cụ thể là cấu trúc hai màu/đen trắng và độ trễ âm thanh trong vụ thử Trinity — làm sâu sắc hơn trải nghiệm tâm lý của khán giả trong bộ phim lịch sử dài ba giờ.',
      minWords: 60,
      keyPoints: [
        { en: 'Explains how color ("Fission") vs. black-and-white ("Fusion") contrasts subjective guilt with objective politics.', vi: 'Giải thích cách cảnh màu và đen trắng đối lập mặc cảm chủ quan với chính trị khách quan.' },
        { en: 'Analyzes how silence before the Trinity shockwave turns spectacle into existential dread.', vi: 'Phân tích cách khoảng lặng trước sóng xung kích biến cảnh cháy nổ thành nỗi kinh hoàng hiện sinh.' },
        { en: 'Connects technical filmmaking craft directly to thematic meaning.', vi: 'Kết nối trực tiếp kỹ thuật điện ảnh với ý nghĩa tư tưởng.' }
      ],
      modelAnswerEn: 'Nolan transforms a dense historical biography into an absorbing psychological thriller by aligning every technical choice with thematic meaning. Alternating between vibrant color ("Fission") and crisp black-and-white ("Fusion") allows viewers to inhabit Oppenheimer’s tormented consciousness while simultaneously observing the cold bureaucratic machinery engineered by Lewis Strauss. Even more strikingly, during the Trinity detonation, Nolan strips away sound for nearly a minute as the fireball blooms across the desert sky. By respecting the physics of light outpacing sound, that uncanny silence denies the audience conventional blockbuster exhilaration, forcing them instead to sit in breathless awe and moral dread before the shockwave finally arrives.'
    }
  ]
};
