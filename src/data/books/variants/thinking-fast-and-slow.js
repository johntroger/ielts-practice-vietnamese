/**
 * Multi-level CEFR adaptations for Thinking, Fast and Slow — Daniel Kahneman (Native: C2)
 * Levels included: A1, A2, B1, B2, C1
 */
export const BOOK_VARIANTS = {
  A1: {
    taglineEn: 'Our minds use two systems to think: one is fast and easy, and one is slow and careful.',
    taglineVi: 'Tâm trí ta dùng hai hệ thống để suy nghĩ: một hệ thống nhanh và dễ, một hệ thống chậm và cẩn thận.',
    chapters: [
      {
        id: 'ch1',
        title: '1. Two Systems Inside Your Mind',
        titleVi: '1. Hai hệ thống trong tâm trí bạn',
        paragraphs: [
          {
            id: 'ch1-p1',
            en: 'Look at this easy math problem: two plus two. The answer four comes into your head right away. Now try seventeen times twenty-four. Suddenly you must stop and think very hard. Daniel Kahneman uses this simple test to show two parts of our mind: System 1 and System 2.',
            vi: 'Hãy nhìn phép tính dễ này: hai cộng hai. Đáp án bốn hiện ra trong đầu bạn ngay lập tức. Bây giờ thử mười bảy nhân hai mươi tư. Đột nhiên bạn phải dừng lại và suy nghĩ rất kỹ. Daniel Kahneman dùng phép thử đơn giản này để chỉ ra hai phần của tâm trí: Hệ thống 1 và Hệ thống 2.'
          },
          {
            id: 'ch1-p2',
            en: 'System 1 works fast and automatically. It hears anger in a voice and helps you drive on an empty road. System 2 is slow and needs hard work. It solves big math problems and checks facts carefully. We think System 2 leads our life, yet System 1 makes most daily choices.',
            vi: 'Hệ thống 1 làm việc nhanh và tự động. Nó nghe ra cơn giận trong giọng nói và giúp bạn lái xe trên đường vắng. Hệ thống 2 chậm và cần nỗ lực. Nó giải toán khó và kiểm tra sự thật cẩn thận. Ta nghĩ Hệ thống 2 dẫn dắt đời mình, nhưng Hệ thống 1 lại ra hầu hết lựa chọn hằng ngày.'
          },
          {
            id: 'ch1-p3',
            en: 'System 2 is naturally lazy. When System 1 gives a quick answer, System 2 often accepts it without checking. Try this puzzle: a bat and a ball cost 1.10 dollars. The bat costs one dollar more than the ball. Many people guess ten cents fast, yet the true answer is five cents.',
            vi: 'Hệ thống 2 vốn lười biếng. Khi Hệ thống 1 đưa ra đáp án nhanh, Hệ thống 2 thường chấp nhận ngay mà không kiểm tra. Hãy thử câu đố: cây gậy và quả bóng giá 1,10 đô la. Cây gậy đắt hơn quả bóng 1 đô. Nhiều người đoán nhanh 10 xu, nhưng đáp án đúng là 5 xu.'
          }
        ]
      },
      {
        id: 'ch2',
        title: '2. Jumping to Conclusions Fast',
        titleVi: '2. Vội vàng đi đến kết luận',
        paragraphs: [
          {
            id: 'ch2-p1',
            en: 'Why do people feel so sure with very little information? Kahneman calls this rule WYSIATI: "What You See Is All There Is." System 1 loves to build a neat story from just two or three small facts. It forgets to ask about the facts that are still missing.',
            vi: 'Tại sao mọi người lại thấy quá chắc chắn khi chỉ có rất ít thông tin? Kahneman gọi quy tắc này là WYSIATI: "Những gì bạn thấy là tất cả." Hệ thống 1 thích dựng nên câu chuyện gọn gàng chỉ từ hai ba sự kiện nhỏ. Nó quên hỏi về những sự thật còn thiếu.'
          },
          {
            id: 'ch2-p2',
            en: 'This creates the Halo Effect. If a speaker looks nice and talks well, we quickly think they are kind and smart too. Also, when we hear a simple line many times, it feels true. Clear slogans often feel more believable than long, true numbers.',
            vi: 'Điều này tạo ra Hiệu ứng Hào quang. Nếu một diễn giả trông bảnh bao và nói hay, ta nhanh chóng nghĩ họ cũng tốt bụng và thông minh. Ngoài ra, khi nghe một câu đơn giản nhiều lần, ta thấy nó có vẻ đúng. Khẩu hiệu rõ ràng thường dễ tin hơn các con số dài.'
          },
          {
            id: 'ch2-p3',
            en: 'Feeling very sure does not mean you are right. In fact, having fewer facts makes it easier to build one simple story. Smart thinkers pause before deciding and ask one helpful question: "What important facts are missing from this picture right now?"',
            vi: 'Cảm giác rất chắc chắn không có nghĩa là bạn đúng. Thực tế, càng ít dữ kiện càng dễ dựng một câu chuyện đơn giản. Người suy nghĩ thông minh biết dừng lại trước khi quyết định và tự hỏi: "Những sự thật quan trọng nào đang bị thiếu trong bức tranh này?"'
          }
        ]
      },
      {
        id: 'ch3',
        title: '3. Mental Shortcuts That Fool Us',
        titleVi: '3. Những lối tắt tâm trí đánh lừa chúng ta',
        paragraphs: [
          {
            id: 'ch3-p1',
            en: 'When a question is too hard, System 1 replaces it with an easy one. Instead of asking, "Is this plan safe?", your brain asks, "Do I feel scared right now?" These mental shortcuts save time in daily life, but they also cause big mistakes when we guess numbers or risks.',
            vi: 'Khi một câu hỏi quá khó, Hệ thống 1 thay nó bằng câu dễ hơn. Thay vì hỏi "Kế hoạch này có an toàn không?", não bạn hỏi "Lúc này mình có thấy sợ không?" Những lối tắt tâm trí này tiết kiệm thời gian hằng ngày, nhưng cũng gây sai lầm lớn khi ta đoán số hoặc rủi ro.'
          },
          {
            id: 'ch3-p2',
            en: 'One big trap is Anchoring. The first number you hear pulls your next guess toward it. In one test, people spun a random wheel that stopped on ten or sixty-five. People who saw sixty-five guessed much higher numbers afterward, even though the wheel was completely random.',
            vi: 'Một cái bẫy lớn là Hiệu ứng Mỏ neo. Con số đầu tiên bạn nghe sẽ kéo dự đoán tiếp theo về phía nó. Trong một thử nghiệm, người ta quay bánh xe ngẫu nhiên dừng ở số 10 hoặc 65. Nhóm thấy số 65 đoán con số cao hơn hẳn sau đó, dù bánh xe hoàn toàn ngẫu nhiên.'
          },
          {
            id: 'ch3-p3',
            en: 'Another trap is judging risk by vivid memories. After watching scary news about a plane crash, people fear flying. Yet cars are much more dangerous than planes every day. Dramatic stories stay clear in our memory, so our fear follows the news instead of real math.',
            vi: 'Một cái bẫy khác là đánh giá rủi ro bằng ký ức sống động. Sau khi xem tin tức đáng sợ về rơi máy bay, mọi người sợ đi máy bay. Nhưng ô tô hằng ngày nguy hiểm hơn máy bay nhiều. Những câu chuyện kịch tính đọng lại rất rõ trong trí nhớ, khiến nỗi sợ đi theo tin tức thay vì toán học.'
          }
        ]
      },
      {
        id: 'ch4',
        title: '4. Why Plans Often Go Late',
        titleVi: '4. Tại sao kế hoạch hay bị trễ',
        paragraphs: [
          {
            id: 'ch4-p1',
            en: 'Why do big building projects and study plans almost always take longer than we expect? Kahneman calls this the Planning Fallacy. We imagine our best-case future where nothing goes wrong. At the same time, we ignore real past data showing how long similar work usually takes.',
            vi: 'Tại sao các dự án xây dựng lớn và kế hoạch học tập hầu như luôn mất nhiều thời gian hơn ta nghĩ? Kahneman gọi đây là Ngụy biện Lập kế hoạch. Ta tưởng tượng tương lai tốt đẹp nhất khi mọi thứ trôi chảy, đồng thời phớt lờ dữ liệu quá khứ cho thấy việc tương tự thường tốn bao lâu.'
          },
          {
            id: 'ch4-p2',
            en: 'We also suffer from Hindsight Bias, or the "I knew it all along" feeling. After something happens, our minds rewrite our memory so the result looks easy to predict. Because of this trick, we forget how uncertain the world really is.',
            vi: 'Ta cũng mắc Thiên kiến Hậu nghiệm, tức cảm giác "Tôi biết ngay mà." Sau khi sự việc xảy ra, tâm trí viết lại ký ức khiến kết quả trông như rất dễ đoán trước. Vì trò đánh lừa này, ta quên mất thế giới thực sự khó lường đến mức nào.'
          },
          {
            id: 'ch4-p3',
            en: 'To fight bad plans, Kahneman suggests a simple exercise called a Premortem. Before you start a big project, imagine it is one year later and your plan failed badly. Spend ten minutes writing down why it failed. This helps you spot hidden problems early.',
            vi: 'Để chống lại kế hoạch tồi, Kahneman gợi ý bài tập đơn giản gọi là Khám nghiệm trước. Trước khi bắt đầu dự án lớn, hãy tưởng tượng một năm sau kế hoạch đã thất bại nặng nề. Dành mười phút viết ra lý do thất bại. Cách này giúp bạn sớm phát hiện các vấn đề ẩn giấu.'
          }
        ]
      },
      {
        id: 'ch5',
        title: '5. Losing Hurts More Than Winning',
        titleVi: '5. Mất mát đau hơn chiến thắng',
        paragraphs: [
          {
            id: 'ch5-p1',
            en: 'Old economics taught that people always make cold, smart money choices. Kahneman and Tversky proved this wrong. Real people do not just count their total money. Instead, we judge every result as a gain or a loss compared to where we started today.',
            vi: 'Kinh tế học cũ dạy rằng con người luôn đưa ra lựa chọn tiền bạc lạnh lùng và thông minh. Kahneman và Tversky chứng minh điều đó sai. Người thật không chỉ đếm tổng số tiền. Thay vào đó, ta đánh giá mọi kết quả là lãi hay lỗ so với điểm xuất phát hôm nay.'
          },
          {
            id: 'ch5-p2',
            en: 'They discovered Loss Aversion: losing one hundred dollars hurts about twice as much as winning one hundred dollars feels good. Imagine a fair coin game where heads wins 150 dollars and tails loses 100 dollars. Even though the odds are good, most people refuse to play.',
            vi: 'Họ phát hiện Tâm lý Né tránh Mất mát: mất 100 đô la đau gấp khoảng hai lần niềm vui khi thắng 100 đô. Hãy tưởng tượng trò tung đồng xu công bằng: ngửa thắng 150 đô, sấp mất 100 đô. Dù tỷ lệ có lợi, đa số mọi người vẫn từ chối chơi.'
          },
          {
            id: 'ch5-p3',
            en: 'The way words are framed also changes our choices. Patients gladly pick a surgery with a "ninety percent survival rate." Yet many patients feel scared when told the same surgery has a "ten percent death rate." Notice how words shape your feelings before you decide.',
            vi: 'Cách dùng từ cũng thay đổi lựa chọn của ta. Bệnh nhân vui vẻ chọn ca mổ có "tỷ lệ sống 90%." Nhưng nhiều người lại hoảng sợ khi nghe cùng ca mổ đó có "tỷ lệ tử vong 10%." Hãy chú ý cách câu chữ định hình cảm xúc trước khi bạn quyết định.'
          }
        ]
      },
      {
        id: 'ch6',
        title: '6. Living Now vs. Remembering Later',
        titleVi: '6. Sống ở hiện tại hay Ghi nhớ về sau',
        paragraphs: [
          {
            id: 'ch6-p1',
            en: 'At the end of the book, Kahneman describes two selves inside each person. The Experiencing Self lives right now and asks, "Does this hurt or feel good today?" The Remembering Self keeps our life story and asks, "How was the whole trip overall?"',
            vi: 'Ở cuối sách, Kahneman mô tả hai bản ngã trong mỗi người. Bản ngã Trải nghiệm sống ngay lúc này và hỏi: "Hôm nay có đau hay vui không?" Bản ngã Ghi nhớ lưu giữ câu chuyện đời ta và hỏi: "Nhìn chung cả chuyến đi thế nào?"'
          },
          {
            id: 'ch6-p2',
            en: 'Strangely, the Remembering Self forgets how long an event lasted. Instead, it judges a whole holiday by two moments: the strongest feeling and the very end. A great two-week trip with a terrible final day at the airport often leaves a bad memory.',
            vi: 'Kỳ lạ thay, Bản ngã Ghi nhớ hay quên sự việc kéo dài bao lâu. Thay vào đó, nó chấm điểm cả kỳ nghỉ dựa trên hai khoảnh khắc: cảm xúc mạnh nhất và lúc kết thúc. Một chuyến đi hai tuần tuyệt vời nhưng ngày cuối ở sân bay tệ hại thường để lại ký ức xấu.'
          },
          {
            id: 'ch6-p3',
            en: 'Because the Remembering Self guides our big choices, we often chase impressive memories over quiet daily joy. True happiness needs care for both selves. Even Kahneman still makes fast-thinking mistakes sometimes, yet knowing these mental traps helps us make wiser choices.',
            vi: 'Vì Bản ngã Ghi nhớ dẫn dắt các lựa chọn lớn, ta hay đuổi theo ký ức hào nhoáng hơn niềm vui bình dị hằng ngày. Hạnh phúc thật sự cần chăm chút cả hai bản ngã. Ngay cả Kahneman đôi khi vẫn mắc lỗi tư duy nhanh, nhưng biết các bẫy tâm trí giúp ta chọn khôn ngoan hơn.'
          }
        ]
      }
    ]
  },
  A2: {
    taglineEn: 'Our minds run on two systems: a fast intuitive mode that makes quick errors, and a slow analytical mode that needs effort.',
    taglineVi: 'Tâm trí ta vận hành theo hai hệ thống: chế độ trực giác nhanh dễ sai sót, và chế độ phân tích chậm đòi hỏi nỗ lực.',
    chapters: [
      {
        id: 'ch1',
        title: '1. Meet the Two Systems in Your Head',
        titleVi: '1. Gặp gỡ hai hệ thống trong đầu bạn',
        paragraphs: [
          {
            id: 'ch1-p1',
            en: 'Look at the math problem: two plus two. Without any effort, the number four pops into your mind right away. Now try seventeen multiplied by twenty-four. Suddenly, you have to slow down and work hard to calculate. Using this simple contrast, Nobel Prize winner Daniel Kahneman introduces two characters in our mind: System 1 and System 2.',
            vi: 'Hãy nhìn phép tính: hai cộng hai. Không tốn chút công sức nào, con số bốn bật ra trong đầu bạn ngay lập tức. Bây giờ thử mười bảy nhân hai mươi tư. Đột nhiên bạn phải chậm lại và tính toán vất vả. Bằng phép đối chiếu đơn giản này, chủ nhân giải Nobel Daniel Kahneman giới thiệu Hệ thống 1 và Hệ thống 2.'
          },
          {
            id: 'ch1-p2',
            en: 'System 1 works automatically and quickly, with almost no conscious effort. It notices anger in a voice and steers your car on an empty road. System 2 handles slow, effortful tasks like comparing product details or checking a logical argument. We like to think we are rational System 2 thinkers, but System 1 quietly runs most of our daily lives.',
            vi: 'Hệ thống 1 hoạt động tự động và nhanh chóng, hầu như không cần cố gắng có ý thức. Nó nhận ra cơn giận trong giọng nói và giúp bạn lái xe trên đường vắng. Hệ thống 2 xử lý việc chậm và tốn sức như so sánh thông số sản phẩm hay kiểm tra lập luận. Ta thích nghĩ mình sống bằng Hệ thống 2 lý trí, nhưng Hệ thống 1 mới là thứ điều khiển phần lớn cuộc sống.'
          },
          {
            id: 'ch1-p3',
            en: 'Because System 2 uses a lot of energy and is naturally lazy, it often accepts System 1’s quick guesses without checking. Consider this classic puzzle: a bat and a ball together cost $1.10, and the bat costs $1.00 more than the ball. Instantly, ten cents jumps into your head — yet that is wrong. The right answer is five cents.',
            vi: 'Vì Hệ thống 2 tốn nhiều năng lượng và vốn lười biếng, nó thường chấp nhận luôn phỏng đoán nhanh của Hệ thống 1 mà không kiểm tra. Hãy xét câu đố kinh điển: cây gậy và quả bóng giá tổng cộng 1,10 đô, cây gậy đắt hơn quả bóng 1 đô. Ngay lập tức 10 xu hiện ra — nhưng đó là đáp án sai. Đáp án đúng là 5 xu.'
          }
        ]
      },
      {
        id: 'ch2',
        title: '2. WYSIATI and Smooth Stories',
        titleVi: '2. WYSIATI và những câu chuyện trơn tru',
        paragraphs: [
          {
            id: 'ch2-p1',
            en: 'Why do humans jump to confident conclusions from very little evidence? Kahneman explains System 1’s rule with the acronym WYSIATI: "What You See Is All There Is." Given only two or three small clues, System 1 immediately builds the smoothest story possible. At the same time, it completely ignores the important facts that are missing.',
            vi: 'Tại sao con người lại nhảy tới kết luận đầy tự tin từ rất ít bằng chứng? Kahneman giải thích quy tắc của Hệ thống 1 bằng từ WYSIATI: "Những gì bạn thấy là tất cả." Chỉ với hai ba manh mối nhỏ, Hệ thống 1 lập tức dựng nên câu chuyện trơn tru nhất có thể, đồng thời bỏ qua hoàn toàn những dữ kiện quan trọng còn thiếu.'
          },
          {
            id: 'ch2-p2',
            en: 'This desire for smooth stories creates the Halo Effect. When you meet a speaker who talks smoothly and dresses neatly, your mind automatically assumes they are also honest and kind — even without proof. Similarly, repeating a simple message makes it easy to read, and our brain mistakes that easy feeling for the truth.',
            vi: 'Mong muốn có câu chuyện trơn tru tạo ra Hiệu ứng Hào quang. Khi gặp một diễn giả nói năng lưu loát và ăn mặc chỉn chu, tâm trí bạn tự động cho rằng họ cũng trung thực và tốt bụng dù chưa có bằng chứng. Tương tự, lặp lại một thông điệp đơn giản khiến nó dễ tiếp nhận, và não bộ nhầm cảm giác dễ chịu đó với sự thật.'
          },
          {
            id: 'ch2-p3',
            en: 'Notice an important warning here: feeling confident does not mean your judgment is accurate. In fact, confidence often grows when information is scarce, because fewer facts make it easier to tell a tidy story. Wise thinkers fight this bias by asking one simple question before deciding: "What key information is missing?"',
            vi: 'Hãy chú ý lời cảnh báo quan trọng này: cảm giác tự tin không có nghĩa phán đoán của bạn chính xác. Thực tế, sự tự tin thường tăng cao khi thông tin ít ỏi, vì ít dữ kiện thì dễ kể một câu chuyện gọn gàng hơn. Người suy nghĩ khôn ngoan chống lại thiên kiến này bằng cách tự hỏi: "Thông tin then chốt nào đang bị thiếu?"'
          }
        ]
      },
      {
        id: 'ch3',
        title: '3. Anchoring and Vivid Memories',
        titleVi: '3. Hiệu ứng Mỏ neo và Ký ức sống động',
        paragraphs: [
          {
            id: 'ch3-p1',
            en: 'When facing a hard statistical question — like "How risky is this investment?" — System 1 quietly swaps it for an easier question: "How worried do I feel when I picture it?" These mental shortcuts, called heuristics, save time in daily routines. However, they also create predictable blind spots whenever we make decisions under uncertainty.',
            vi: 'Khi đối mặt một câu hỏi thống kê khó — như "Khoản đầu tư này rủi ro cỡ nào?" — Hệ thống 1 âm thầm đổi sang câu hỏi dễ hơn: "Mình thấy lo đến mức nào khi nghĩ về nó?" Những lối tắt tư duy này tiết kiệm thời gian hằng ngày, nhưng lại tạo ra điểm mù khi ta ra quyết định trong sự bất định.'
          },
          {
            id: 'ch3-p2',
            en: 'Anchoring happens when an initial number — even a random one — pulls your later estimates toward it. In one famous study, Kahneman spun a rigged wheel that stopped on ten or sixty-five. People who saw sixty-five guessed much higher percentages afterward than people who saw ten, even though everyone knew the wheel was random.',
            vi: 'Hiệu ứng Mỏ neo xảy ra khi một con số ban đầu — dù ngẫu nhiên — kéo các ước lượng sau đó về phía nó. Trong một nghiên cứu nổi tiếng, Kahneman quay bánh xe dừng ở số 10 hoặc 65. Nhóm thấy số 65 đoán tỷ lệ cao hơn hẳn nhóm thấy số 10, dù ai cũng biết vòng quay là ngẫu nhiên.'
          },
          {
            id: 'ch3-p3',
            en: 'Meanwhile, the Availability Heuristic judges risk by how easily vivid images come to mind. After dramatic news reports about a plane crash, people overestimate the danger of flying while forgetting much deadlier daily risks like car accidents. Because emotional stories stick clearly in memory, our sense of danger follows headlines rather than real statistics.',
            vi: 'Trong khi đó, Lối tắt Sẵn có đánh giá rủi ro dựa trên mức độ dễ nhớ của hình ảnh sống động. Sau các bản tin kịch tính về rơi máy bay, mọi người phóng đại nguy cơ bay mà quên mất tai nạn ô tô chết người nhiều hơn hẳn. Vì chuyện cảm xúc đọng lại rõ trong trí nhớ, cảm giác nguy hiểm của ta chạy theo tin tức thay vì thống kê thật.'
          }
        ]
      },
      {
        id: 'ch4',
        title: '4. Overconfidence and the Planning Fallacy',
        titleVi: '4. Tự tin thái quá và Ngụy biện Lập kế hoạch',
        paragraphs: [
          {
            id: 'ch4-p1',
            en: 'Why do major building projects and personal study plans almost always go over budget and finish late? Kahneman blames the Planning Fallacy. We predict the future using the "inside view" — picturing our best-case scenario where everything goes smoothly — while ignoring the "outside view," which shows how long similar projects actually took in the past.',
            vi: 'Tại sao các dự án lớn và kế hoạch học tập cá nhân hầu như luôn vượt chi phí và trễ hạn? Kahneman quy điều này cho Ngụy biện Lập kế hoạch. Ta dự báo tương lai bằng "góc nhìn bên trong" — tưởng tượng kịch bản đẹp nhất — mà phớt lờ "góc nhìn bên ngoài" về thời gian thực tế của các dự án tương tự trong quá khứ.'
          },
          {
            id: 'ch4-p2',
            en: 'Adding to our overconfidence is Hindsight Bias — the tempting feeling of "I knew it all along." Once an event finishes, our mind rewrites memory so the outcome seems obvious and easy to predict. As a result, we praise lucky risk-takers as geniuses and punish careful people whose smart plans simply hit bad luck.',
            vi: 'Cộng thêm vào sự tự tin thái quá là Thiên kiến Hậu nghiệm — cảm giác "Tôi biết ngay mà." Khi sự việc ngã ngũ, tâm trí viết lại ký ức khiến kết quả trông như hiển nhiên. Hậu quả là ta ca ngợi kẻ gặp may như thiên tài và chê trách người thận trọng chẳng may gặp xui.'
          },
          {
            id: 'ch4-p3',
            en: 'To fight overconfidence before starting a big plan, Kahneman recommends an exercise called a "Premortem." Gather your team, imagine it is one year later, and pretend the project failed badly. Ask everyone to write down reasons for that failure. Inviting honest doubt early uncovers hidden risks before mistakes become too expensive.',
            vi: 'Để chống sự tự tin thái quá trước khi bắt đầu kế hoạch lớn, Kahneman gợi ý bài tập "Premortem". Hãy tụ họp nhóm, tưởng tượng một năm sau dự án đã thất bại nặng nề và viết ra nguyên nhân. Việc khuyến khích nghi ngờ sớm giúp phát hiện rủi ro ẩn giấu trước khi quá muộn.'
          }
        ]
      },
      {
        id: 'ch5',
        title: '5. Why Losses Hurt Twice as Much',
        titleVi: '5. Vì sao mất mát đau gấp đôi',
        paragraphs: [
          {
            id: 'ch5-p1',
            en: 'Old economics assumed humans are completely rational agents who judge money strictly by their total wealth. Kahneman and Amos Tversky’s Prospect Theory broke that rule and won a Nobel Prize. Real people do not judge outcomes in total terms; instead, we measure every result as a gain or a loss compared to our starting point.',
            vi: 'Kinh tế học cũ giả định con người hoàn toàn lý trí và đánh giá tiền bạc dựa trên tổng tài sản. Lý thuyết Triển vọng của Kahneman và Amos Tversky đã phá vỡ giả định đó và giành giải Nobel. Người thật đánh giá mọi kết quả dưới dạng lãi hoặc lỗ so với điểm xuất phát.'
          },
          {
            id: 'ch5-p2',
            en: 'Their biggest finding is Loss Aversion: losing one hundred dollars hurts roughly twice as much as winning one hundred dollars feels good. Consider a fair coin toss where heads wins $150 and tails loses $100. Mathematically, this is a great bet, yet most people refuse to play because the pain of losing feels too strong.',
            vi: 'Phát hiện lớn nhất của họ là Tâm lý Né tránh Mất mát: mất 100 đô la đau gấp khoảng hai lần niềm vui khi thắng 100 đô. Hãy xét trò tung đồng xu: ngửa thắng 150 đô, sấp mất 100 đô. Về toán học đây là kèo rất hời, nhưng đa số từ chối chơi vì nỗi sợ mất quá mạnh.'
          },
          {
            id: 'ch5-p3',
            en: 'The way facts are framed also changes our choices dramatically. Patients readily accept a surgery described as having a "ninety percent survival rate," yet feel afraid when told it carries a "ten percent death rate." Learning to spot these framing tricks is one of the best ways to protect your daily decisions.',
            vi: 'Cách đóng khung thông tin cũng làm thay đổi hoàn toàn quyết định của ta. Bệnh nhân dễ dàng đồng ý ca mổ có "90% tỷ lệ sống sót", nhưng lại sợ hãi khi nghe cùng ca mổ đó có "10% tỷ lệ tử vong." Học cách nhận ra hiệu ứng đóng khung giúp bảo vệ quyết định hằng ngày.'
          }
        ]
      },
      {
        id: 'ch6',
        title: '6. Experiencing vs. Remembering',
        titleVi: '6. Trải nghiệm vs. Ghi nhớ',
        paragraphs: [
          {
            id: 'ch6-p1',
            en: 'In the final chapters, Kahneman describes two distinct selves living inside each of us. The Experiencing Self lives purely in the present moment and asks, "Does it hurt right now?" Meanwhile, the Remembering Self keeps score of our life story and asks, "How was that experience as a whole?"',
            vi: 'Ở những chương cuối, Kahneman mô tả hai bản ngã riêng biệt trong mỗi người. Bản ngã Trải nghiệm sống thuần túy ở hiện tại và hỏi: "Lúc này có đau hay vui không?" Trong khi đó, Bản ngã Ghi nhớ chấm điểm câu chuyện đời ta và hỏi: "Nhìn chung trải nghiệm đó thế nào?"'
          },
          {
            id: 'ch6-p2',
            en: 'Surprisingly, the Remembering Self ignores how long an event lasted. Instead, it scores a vacation or medical visit using the "Peak-End Rule": the strongest emotional moment and the final ending. A wonderful two-week holiday ruined by a miserable last night at the airport is often remembered worse than a shorter, happier trip.',
            vi: 'Đáng ngạc nhiên là Bản ngã Ghi nhớ bỏ qua thời lượng sự việc kéo dài bao lâu. Thay vào đó, nó chấm điểm cả kỳ nghỉ theo "Quy tắc Đỉnh-Kết": khoảnh khắc cảm xúc mạnh nhất và lúc kết thúc. Một kỳ nghỉ hai tuần tuyệt vời bị hỏng vào đêm cuối ở sân bay thường bị nhớ tệ hơn chuyến đi ngắn mà vui.'
          },
          {
            id: 'ch6-p3',
            en: 'Because the Remembering Self makes most of our future decisions, we often chase impressive memories instead of daily peace. True well-being means honoring both selves. Kahneman admits he still falls for fast-thinking traps sometimes, yet knowing our biases helps us catch costly mistakes before we act.',
            vi: 'Vì Bản ngã Ghi nhớ đưa ra hầu hết quyết định tương lai, ta hay chạy theo ký ức hào nhoáng thay vì sự bình yên hằng ngày. Hạnh phúc thật sự đòi hỏi tôn trọng cả hai bản ngã. Kahneman thừa nhận ông vẫn đôi khi sập bẫy tư duy nhanh, nhưng hiểu về thiên kiến giúp ta tránh sai lầm đắt giá.'
          }
        ]
      }
    ]
  },
  B1: {
    taglineEn: 'Inside the mind’s two thinking systems — why fast human intuition is impressive yet often makes predictable errors.',
    taglineVi: 'Bên trong hai hệ thống tư duy của trí não — vì sao trực giác nhanh nhạy của con người vừa ấn tượng lại vừa hay mắc lỗi có hệ thống.',
    chapters: [
      {
        id: 'ch1',
        title: '1. Meet the Two Characters Inside Your Head',
        titleVi: '1. Gặp gỡ hai nhân vật trong tâm trí bạn',
        paragraphs: [
          {
            id: 'ch1-p1',
            en: 'Look at the math problem: two plus two. Without any conscious effort, the number four immediately appears in your mind. Now try seventeen multiplied by twenty-four. Suddenly, you have to slow down, focus, and deliberately recall multiplication steps. With this simple contrast, Nobel Prize winner Daniel Kahneman introduces the two main characters of human thought: System 1 and System 2.',
            vi: 'Hãy nhìn phép tính: hai cộng hai. Không tốn chút công sức có ý thức nào, con số bốn lập tức hiện ra trong đầu bạn. Bây giờ thử mười bảy nhân hai mươi tư. Đột nhiên bạn phải chậm lại, tập trung và chủ động nhớ lại cách nhân. Bằng phép đối chiếu đơn giản này, chủ nhân giải Nobel Daniel Kahneman giới thiệu Hệ thống 1 và Hệ thống 2.'
          },
          {
            id: 'ch1-p2',
            en: 'System 1 works automatically and quickly, requiring almost no conscious control. It detects anger in someone’s voice and steers your car along an empty road. System 2, by contrast, handles slow, effortful thinking — solving complex calculations, comparing product features, or checking a logical argument. We like to view ourselves as rational System 2 thinkers, yet System 1 quietly guides most of our daily lives.',
            vi: 'Hệ thống 1 vận hành tự động và nhanh chóng, gần như không cần kiểm soát có ý thức. Nó nhận diện cơn giận trong giọng nói và giúp bạn lái xe trên đường vắng. Ngược lại, Hệ thống 2 xử lý tư duy chậm và tốn sức — giải toán phức tạp, so sánh sản phẩm hay kiểm tra lập luận. Ta thích coi mình là người lý trí theo Hệ thống 2, nhưng Hệ thống 1 lại âm thầm dẫn dắt phần lớn cuộc sống.'
          },
          {
            id: 'ch1-p3',
            en: 'This partnership works efficiently until System 2’s natural laziness causes trouble. Because careful checking takes energy, System 2 often approves System 1’s quick guesses without verifying them. Consider the famous bat-and-ball puzzle: together they cost $1.10, and the bat costs $1.00 more than the ball. Ten cents pops up instantly — and wrongly — because the real answer is five cents.',
            vi: 'Sự phối hợp này rất hiệu quả cho đến khi tính lười biếng tự nhiên của Hệ thống 2 gây rắc rối. Vì kiểm tra kỹ tốn năng lượng, Hệ thống 2 thường phê duyệt ngay phỏng đoán nhanh của Hệ thống 1. Hãy xét câu đố cây gậy và quả bóng giá tổng 1,10 đô, cây gậy đắt hơn 1 đô: 10 xu bật ra ngay nhưng sai, vì đáp án đúng là 5 xu.'
          }
        ]
      },
      {
        id: 'ch2',
        title: '2. WYSIATI and the Illusion of Smooth Stories',
        titleVi: '2. WYSIATI và Ảo giác về câu chuyện trơn tru',
        paragraphs: [
          {
            id: 'ch2-p1',
            en: 'Why do humans jump to confident conclusions from surprisingly thin evidence? Kahneman explains System 1’s core rule with the acronym WYSIATI — "What You See Is All There Is." Given just two or three fragments of information, System 1 immediately weaves the smoothest, most logical story possible while staying completely blind to the quality or amount of missing data.',
            vi: 'Tại sao con người lại nhảy tới kết luận đầy tự tin từ những bằng chứng mỏng manh đến bất ngờ? Kahneman giải thích quy tắc của Hệ thống 1 qua từ viết tắt WYSIATI — "Những gì bạn thấy là tất cả." Chỉ cần hai ba mảnh thông tin, Hệ thống 1 lập tức dệt nên câu chuyện trơn tru nhất có thể mà hoàn toàn mù quáng trước dữ liệu còn thiếu.'
          },
          {
            id: 'ch2-p2',
            en: 'This hunger for tidy stories explains the Halo Effect: if you meet a speaker who is articulate and well-dressed, your mind automatically assumes they are also honest and competent, despite having no real evidence. Similarly, repetition creates "cognitive ease." When a statement feels familiar and easy to read, our brain mistakes that smoothness for objective truth.',
            vi: 'Cơn khát những câu chuyện gọn gàng này giải thích Hiệu ứng Hào quang: nếu gặp diễn giả ăn nói lưu loát và mặc đẹp, tâm trí bạn tự động suy diễn họ cũng trung thực và giỏi giang dù chưa có bằng chứng. Tương tự, sự lặp lại tạo ra "sự thoải mái nhận thức", khiến não bộ nhầm sự trôi chảy quen thuộc với sự thật khách quan.'
          },
          {
            id: 'ch2-p3',
            en: 'This leads to an uncomfortable lesson: strong confidence is not a reliable sign of accuracy. In fact, people often feel most confident when they know very little, because fewer contradicting facts make it easier to tell a neat story. Wise decision-makers counter WYSIATI by asking themselves one key question: "What vital information is missing from this picture?"',
            vi: 'Điều này dẫn tới bài học đáng suy ngẫm: sự tự tin mạnh mẽ không phải dấu hiệu đáng tin của độ chính xác. Thực tế, con người hay tự tin nhất khi biết rất ít, vì ít dữ kiện trái chiều sẽ dễ kể câu chuyện trơn tru hơn. Người khôn ngoan chống lại WYSIATI bằng cách tự hỏi: "Thông tin quan trọng nào đang bị thiếu?"'
          }
        ]
      },
      {
        id: 'ch3',
        title: '3. Heuristics: Anchoring and the Availability Trap',
        titleVi: '3. Lối tắt tư duy: Mỏ neo và Bẫy Sẵn có',
        paragraphs: [
          {
            id: 'ch3-p1',
            en: 'When faced with a hard statistical question — such as "How risky is this investment?" — System 1 quietly replaces it with an easier one: "How anxious do I feel when I imagine it?" These mental shortcuts, called heuristics, save time in everyday life, yet they create predictable blind spots whenever we judge uncertainty, value, or risk.',
            vi: 'Khi đối mặt một câu hỏi thống kê khó — như "Khoản đầu tư này rủi ro cỡ nào?" — Hệ thống 1 lặng lẽ thay bằng câu hỏi dễ hơn: "Mình thấy lo đến đâu khi nghĩ về nó?" Những lối tắt tư duy (heuristics) này tiết kiệm thời gian hằng ngày nhưng tạo ra các điểm mù dễ đoán khi ta đánh giá rủi ro hay giá trị.'
          },
          {
            id: 'ch3-p2',
            en: 'Anchoring occurs whenever an initial number — even an obviously random one — pulls later estimates toward itself. In a classic experiment, Kahneman and Amos Tversky spun a rigged wheel that landed on ten or sixty-five, then asked participants to estimate African nations in the UN. Those who saw sixty-five guessed dramatically higher than those who saw ten, despite knowing the wheel was random.',
            vi: 'Hiệu ứng Mỏ neo xảy ra bất cứ khi nào một con số ban đầu — kể cả hoàn toàn ngẫu nhiên — kéo các ước lượng sau đó về phía nó. Trong thí nghiệm kinh điển, Kahneman và Amos Tversky quay bánh xe dừng ở 10 hoặc 65. Nhóm thấy số 65 đoán cao hơn hẳn nhóm thấy số 10 dù biết vòng quay là ngẫu nhiên.'
          },
          {
            id: 'ch3-p3',
            en: 'Meanwhile, the Availability Heuristic judges probability by how vividly examples come to mind. After dramatic news coverage of a plane crash, people overestimate the danger of flying while underestimating far deadlier everyday risks like stroke or car accidents. Because vivid emotional stories are easy to recall, our intuitive fear mirrors news headlines rather than statistical reality.',
            vi: 'Trong khi đó, Lối tắt Sẵn có đánh giá xác suất dựa trên độ sống động khi ví dụ hiện lên trong trí nhớ. Sau các bản tin kịch tính về rơi máy bay, mọi người phóng đại nguy cơ bay mà xem nhẹ tai nạn ô tô hay đột quỵ. Vì chuyện giàu cảm xúc rất dễ nhớ, nỗi sợ trực giác của ta phản ánh mặt báo thay vì thực tế thống kê.'
          }
        ]
      },
      {
        id: 'ch4',
        title: '4. Overconfidence, Hindsight, and the Planning Fallacy',
        titleVi: '4. Tự tin thái quá, Hậu nghiệm và Ngụy biện Lập kế hoạch',
        paragraphs: [
          {
            id: 'ch4-p1',
            en: 'Why do major construction projects, software launches, and personal study plans almost always run over budget and behind schedule? Kahneman attributes this to the Planning Fallacy — predicting results using the "inside view," where we picture our best-case scenario, while ignoring the "outside view," which reflects the historical base rate of how long similar projects actually took.',
            vi: 'Tại sao các dự án lớn, đợt ra mắt phần mềm hay kế hoạch học tập cá nhân hầu như luôn vượt ngân sách và trễ hạn? Kahneman lý giải điều này bằng Ngụy biện Lập kế hoạch — dự báo dựa trên "góc nhìn bên trong" đầy lạc quan mà phớt lờ "góc nhìn bên ngoài" về thời gian thực tế của các dự án tương tự trong quá khứ.'
          },
          {
            id: 'ch4-p2',
            en: 'Adding to our overconfidence is Hindsight Bias — the tempting "I knew it all along" illusion. Once an event unfolds, our memory quietly rewrites itself so the outcome looks inevitable, blinding us to how unpredictable life truly is. Consequently, we often praise lucky risk-takers as visionaries while blaming careful thinkers whose sensible plans hit bad luck.',
            vi: 'Khuếch đại sự tự tin thái quá là Thiên kiến Hậu nghiệm — ảo giác "Tôi biết ngay mà." Khi sự việc đã ngã ngũ, trí nhớ âm thầm viết lại khiến kết quả trông như tất yếu, làm ta quên thế giới thực sự khó lường đến đâu. Do đó, ta hay ca ngợi kẻ gặp may như bậc tiên tri và trách người thận trọng chẳng may gặp rủi.'
          },
          {
            id: 'ch4-p3',
            en: 'To fight overconfidence before launching a major plan, Kahneman champions a practical exercise called the "Premortem." Gather your team, imagine it is one year later, and assume the project failed badly. Have everyone independently write down why it failed. Encouraging honest doubt early surfaces hidden risks before resources are locked in.',
            vi: 'Để chống sự tự tin thái quá trước khi triển khai kế hoạch lớn, Kahneman đề xuất bài tập "Premortem". Hãy tưởng tượng một năm sau dự án đã thất bại nặng nề và mỗi người tự viết ra nguyên nhân. Việc hợp thức hóa sự hoài nghi ngay từ đầu giúp phát hiện các rủi ro ẩn giấu.'
          }
        ]
      },
      {
        id: 'ch5',
        title: '5. Prospect Theory: Losses Hurt Twice as Much as Gains',
        titleVi: '5. Lý thuyết Triển vọng: Mất mát đau gấp đôi lợi ích',
        paragraphs: [
          {
            id: 'ch5-p1',
            en: 'Classical economics long assumed humans are perfectly rational agents who judge wealth strictly by final totals. Kahneman and Tversky’s Nobel Prize-winning Prospect Theory shattered that belief. Real people do not evaluate outcomes in absolute terms; instead, we measure results as gains or losses relative to a shifting reference point.',
            vi: 'Kinh tế học cổ điển từng giả định con người hoàn toàn lý trí và đánh giá tài sản dựa trên tổng số cuối cùng. Lý thuyết Triển vọng đoạt giải Nobel của Kahneman và Tversky đã phá vỡ niềm tin đó. Người thật đánh giá kết quả dưới dạng lãi hoặc lỗ so với một điểm tham chiếu.'
          },
          {
            id: 'ch5-p2',
            en: 'Their central discovery is Loss Aversion: losing one hundred dollars hurts roughly twice as much psychologically as winning one hundred dollars feels good. Consider a fair coin toss where heads wins $150 and tails loses $100. Although the mathematical average is positive, most people refuse to play because the pain of losing outweighs a larger potential gain.',
            vi: 'Phát hiện trung tâm của họ là Tâm lý Né tránh Mất mát: về mặt tâm lý, mất 100 đô gây đau gấp khoảng hai lần niềm vui thắng 100 đô. Xét trò tung đồng xu: ngửa thắng 150 đô, sấp mất 100 đô. Dù giá trị kỳ vọng dương, đa số vẫn từ chối chơi vì nỗi đau mất mát nặng hơn niềm vui thắng lợi.'
          },
          {
            id: 'ch5-p3',
            en: 'Loss aversion also causes the Endowment Effect — we value items we already own higher than what we would pay to buy them. Moreover, how facts are framed transforms human choices: patients accept a surgery with a "ninety percent survival rate," yet fear the exact same surgery when framed as a "ten percent mortality rate."',
            vi: 'Tâm lý né tránh mất mát còn tạo ra Hiệu ứng Sở hữu — ta định giá đồ mình đang có cao hơn mức sẵn sàng bỏ tiền mua. Hơn nữa, cách đóng khung thông tin làm thay đổi hoàn toàn lựa chọn: bệnh nhân chấp nhận ca mổ có "90% tỷ lệ sống sót" nhưng sợ hãi trước "10% tỷ lệ tử vong."'
          }
        ]
      },
      {
        id: 'ch6',
        title: '6. Two Selves: Experiencing vs. Remembering',
        titleVi: '6. Hai bản ngã: Trải nghiệm vs. Ghi nhớ',
        paragraphs: [
          {
            id: 'ch6-p1',
            en: 'In the final section, Kahneman introduces a deep philosophical distinction: inside each of us live two different selves. The Experiencing Self lives purely in the present moment and asks, "Does it hurt right now?" The Remembering Self keeps score of our life story and asks, "How was that experience on the whole?"',
            vi: 'Ở phần cuối, Kahneman đưa ra một phân biệt sâu sắc: bên trong mỗi người tồn tại hai bản ngã khác nhau. Bản ngã Trải nghiệm sống thuần túy trong hiện tại và hỏi: "Lúc này có đau hay vui không?" Bản ngã Ghi nhớ chấm điểm câu chuyện đời ta và hỏi: "Nhìn chung trải nghiệm đó thế nào?"'
          },
          {
            id: 'ch6-p2',
            en: 'Strangely, the Remembering Self largely ignores how long an event lasted — a quirk called "duration neglect." Instead, it judges an entire trip or event using the "Peak-End Rule": the emotional peak and the final ending. A wonderful two-week vacation ruined by a miserable final night at the airport is remembered far worse than a shorter, happier trip.',
            vi: 'Kỳ lạ thay, Bản ngã Ghi nhớ thường bỏ qua thời lượng sự việc kéo dài bao lâu. Thay vào đó, nó đánh giá cả chuyến đi theo "Quy tắc Đỉnh-Kết": khoảnh khắc cảm xúc cao trào và lúc kết thúc. Một kỳ nghỉ hai tuần tuyệt vời bị hỏng vào đêm cuối ở sân bay thường bị nhớ tệ hơn chuyến đi ngắn mà vui.'
          },
          {
            id: 'ch6-p3',
            en: 'Because the Remembering Self makes almost all our future decisions, we often chase impressive memories rather than everyday well-being. True happiness requires caring for both selves. Kahneman admits he still falls for System 1 illusions himself, yet knowing these biases gives us a sharper toolkit to catch costly mistakes early.',
            vi: 'Vì Bản ngã Ghi nhớ đưa ra hầu hết quyết định tương lai, ta thường chạy theo ký ức hào nhoáng thay vì sự an yên hằng ngày. Hạnh phúc thật sự đòi hỏi tôn trọng cả hai bản ngã. Kahneman thừa nhận ông vẫn đôi khi bị Hệ thống 1 đánh lừa, nhưng hiểu rõ thiên kiến giúp ta sớm nhận diện sai lầm đắt giá.'
          }
        ]
      }
    ]
  },
  B2: {
    taglineEn: 'Inside the mind’s dual-engine architecture — why human intuition is remarkably swift yet systematically prone to bias.',
    taglineVi: 'Bên trong kiến trúc hai động cơ của tâm trí — vì sao trực giác con người vừa nhanh nhạy đáng kinh ngạc lại vừa dễ mắc thiên kiến có hệ thống.',
    chapters: [
      {
        id: 'ch1',
        title: '1. Meet the Two Characters Inside Your Head',
        titleVi: '1. Gặp gỡ hai nhân vật trong tâm trí bạn',
        paragraphs: [
          {
            id: 'ch1-p1',
            en: 'Look at the math problem: two plus two. Effortlessly, the number four leaps into your awareness. Now try seventeen multiplied by twenty-four. Immediately, your pupils dilate slightly, your concentration tightens, and you must deliberately retrieve multiplication rules. Through this simple contrast, Nobel laureate Daniel Kahneman introduces the two enduring characters of the human mind: System 1 and System 2.',
            vi: 'Hãy nhìn phép tính: hai cộng hai. Không tốn chút công sức nào, con số bốn lập tức hiện ra trong đầu bạn. Bây giờ thử mười bảy nhân hai mươi tư. Ngay lập tức đồng tử bạn giãn nhẹ, sự tập trung siết lại và bạn phải chủ động huy động quy tắc nhân. Qua phép đối chiếu đơn giản đó, chủ nhân giải Nobel Daniel Kahneman giới thiệu Hệ thống 1 và Hệ thống 2.'
          },
          {
            id: 'ch1-p2',
            en: 'System 1 operates automatically and swiftly, with little or no sense of voluntary control — detecting anger in a voice or steering along an empty road. System 2, conversely, allocates attention to effortful mental tasks such as complex calculations, comparing product specifications, or verifying a logical argument. Though we picture ourselves as rational System 2 thinkers, System 1 quietly directs most of our waking lives.',
            vi: 'Hệ thống 1 vận hành tự động và nhanh chóng, gần như không cần kiểm soát có ý thức — nhận diện cơn giận trong giọng nói hay lái xe trên đường vắng. Ngược lại, Hệ thống 2 phân bổ sự chú ý cho việc tốn sức như tính toán phức tạp, so sánh thông số hay kiểm chứng lập luận. Dù tự coi mình là sinh vật lý trí theo Hệ thống 2, thực tế Hệ thống 1 đang âm thầm điều khiển phần lớn cuộc sống.'
          },
          {
            id: 'ch1-p3',
            en: 'This division of labor works remarkably well until System 2’s laziness intervenes. Because careful scrutiny consumes mental energy, System 2 follows the law of least effort and routinely endorses System 1’s snap intuitions without checking. Consider the bat-and-ball puzzle: together they cost $1.10, and the bat costs $1.00 more than the ball. Instantly, ten cents pops up — and wrongly — since the correct answer is five cents.',
            vi: 'Sự phân công này rất hiệu quả cho đến khi tính lười biếng của Hệ thống 2 can thiệp. Vì kiểm tra kỹ tốn năng lượng tinh thần, Hệ thống 2 tuân theo quy luật nỗ lực tối thiểu và thường phê chuẩn ngay trực giác của Hệ thống 1. Trong câu đố cây gậy và quả bóng giá tổng 1,10 đô, cây gậy đắt hơn 1 đô, 10 xu bật ra ngay nhưng sai vì đáp án đúng là 5 xu.'
          }
        ]
      },
      {
        id: 'ch2',
        title: '2. WYSIATI and the Illusion of Narrative Coherence',
        titleVi: '2. WYSIATI và Ảo giác về sự mạch lạc câu chuyện',
        paragraphs: [
          {
            id: 'ch2-p1',
            en: 'Why do humans leap to confident conclusions from surprisingly thin evidence? Kahneman captures System 1’s operating rule with a memorable acronym: WYSIATI — "What You See Is All There Is." Given merely two or three fragments of data, System 1 immediately weaves the smoothest, most coherent story possible while remaining completely blind to the quality or quantity of missing information.',
            vi: 'Tại sao con người lại nhảy tới kết luận đầy tự tin từ những bằng chứng mỏng manh đến bất ngờ? Kahneman gói gọn nguyên tắc của Hệ thống 1 bằng từ viết tắt WYSIATI — "Những gì bạn thấy là tất cả." Chỉ cần hai ba mảnh dữ kiện, Hệ thống 1 lập tức dệt nên câu chuyện trơn tru nhất có thể mà hoàn toàn mù quáng trước thông tin còn thiếu.'
          },
          {
            id: 'ch2-p2',
            en: 'This craving for coherence drives the Halo Effect: meeting an articulate, neatly dressed speaker leads your mind to assume they are also generous, ethical, and competent without actual proof. Likewise, repetition creates "cognitive ease": when a claim feels familiar and effortless to process, our brain subtly confuses fluency with objective truth, allowing catchy slogans to defeat dense statistics.',
            vi: 'Cơn khát sự mạch lạc này tạo nên Hiệu ứng Hào quang: gặp diễn giả ăn nói lưu loát và chỉn chu khiến tâm trí tự động cho rằng họ cũng hào phóng và giỏi giang dù chưa có bằng chứng. Tương tự, sự lặp lại tạo ra "sự thoải mái nhận thức", làm não bộ nhầm lẫn giữa sự trôi chảy quen thuộc với sự thật khách quan.'
          },
          {
            id: 'ch2-p3',
            en: 'This reveals an unsettling truth: subjective confidence is not a reliable indicator of objective accuracy. In fact, confidence often rises when evidence is scarce, because fewer contradicting facts make it easier to construct a tidy story. Wise decision-makers counteract WYSIATI by pausing to ask one crucial question: "What vital evidence is missing from this picture?"',
            vi: 'Điều này phơi bày một sự thật đáng suy ngẫm: cảm giác tự tin chủ quan không phải thước đo đáng tin cậy của độ chính xác khách quan. Thực tế, sự tự tin thường tăng cao khi bằng chứng ít ỏi vì ít dữ kiện trái chiều sẽ dễ dựng câu chuyện gọn gàng hơn. Người khôn ngoan chống lại WYSIATI bằng cách tự hỏi: "Bằng chứng quan trọng nào đang bị thiếu?"'
          }
        ]
      },
      {
        id: 'ch3',
        title: '3. Heuristics: Anchoring and the Availability Trap',
        titleVi: '3. Lối tắt tư duy: Hiệu ứng Mỏ neo và Bẫy Sẵn có',
        paragraphs: [
          {
            id: 'ch3-p1',
            en: 'When confronted with a difficult statistical question — "How risky is this investment?" — System 1 quietly substitutes an easier question: "How anxious do I feel when I imagine it?" These mental shortcuts, called heuristics, save time in routine life but trigger predictable blind spots under uncertainty. Two of the most influential are Anchoring and the Availability Heuristic.',
            vi: 'Khi đối mặt một câu hỏi thống kê khó — "Khoản đầu tư này rủi ro cỡ nào?" — Hệ thống 1 lặng lẽ thay bằng câu hỏi dễ hơn: "Mình thấy lo đến đâu khi nghĩ về nó?" Những lối tắt tư duy (heuristics) này tiết kiệm thời gian hằng ngày nhưng tạo ra các điểm mù dễ đoán trước dưới sự bất định.'
          },
          {
            id: 'ch3-p2',
            en: 'Anchoring occurs whenever an initial number — even an utterly arbitrary one — pulls subsequent estimates toward it. In a famous experiment, Kahneman and Amos Tversky spun a rigged wheel landing on ten or sixty-five, then asked participants to estimate African nations in the UN. Those who saw sixty-five guessed dramatically higher than those who saw ten, despite knowing the wheel was random.',
            vi: 'Hiệu ứng Mỏ neo xảy ra bất cứ khi nào một con số ban đầu — kể cả hoàn toàn ngẫu nhiên — kéo các ước lượng sau đó về phía nó. Trong thí nghiệm nổi tiếng, Kahneman và Amos Tversky quay bánh xe dừng ở số 10 hoặc 65. Nhóm thấy số 65 đoán cao hơn hẳn nhóm thấy số 10 dù biết vòng quay ngẫu nhiên.'
          },
          {
            id: 'ch3-p3',
            en: 'Meanwhile, the Availability Heuristic judges probability by how vividly examples come to mind. After dramatic news coverage of a plane crash, people overestimate the danger of flying while underestimating far deadlier everyday hazards like stroke or car accidents. Because vivid, emotional stories are easily retrieved from memory, our intuitive sense of risk systematically mirrors media headlines rather than statistical reality.',
            vi: 'Trong khi đó, Lối tắt Sẵn có đánh giá xác suất dựa trên mức độ sống động khi ví dụ hiện lên trong trí nhớ. Sau các bản tin kịch tính về rơi máy bay, mọi người phóng đại nguy cơ bay mà xem nhẹ tai nạn giao thông hay đột quỵ. Vì chuyện giàu cảm xúc rất dễ nhớ, cảm giác rủi ro của ta phản ánh mặt báo thay vì thống kê thực.'
          }
        ]
      },
      {
        id: 'ch4',
        title: '4. Overconfidence, Hindsight, and the Planning Fallacy',
        titleVi: '4. Tự tin thái quá, Hậu nghiệm và Ngụy biện Lập kế hoạch',
        paragraphs: [
          {
            id: 'ch4-p1',
            en: 'Why do major infrastructure projects, software launches, and personal study plans almost universally run over budget and behind schedule? Kahneman attributes this to the Planning Fallacy — forecasting outcomes using the "inside view," where we imagine a best-case scenario in which everything goes smoothly, while ignoring the "outside view" of historical base rates showing how long similar projects actually took.',
            vi: 'Tại sao các dự án hạ tầng lớn, đợt ra mắt phần mềm hay kế hoạch học tập cá nhân gần như luôn vượt ngân sách và trễ tiến độ? Kahneman lý giải điều này bằng Ngụy biện Lập kế hoạch — dự báo dựa trên "góc nhìn bên trong" đầy lạc quan mà phớt lờ "góc nhìn bên ngoài" về tỷ lệ thống kê thực tế trong quá khứ.'
          },
          {
            id: 'ch4-p2',
            en: 'Compounding our overconfidence is Hindsight Bias — the irresistible "I knew it all along" illusion. Once an event unfolds, our minds retroactively rewrite memory to make the outcome appear inevitable, blinding us to how genuinely unpredictable the world is. Consequently, we often reward lucky risk-takers as visionaries while criticizing prudent thinkers whose sensible plans simply encountered bad luck.',
            vi: 'Khuếch đại thêm sự tự tin thái quá là Thiên kiến Hậu nghiệm — ảo giác "Tôi biết ngay mà." Khi sự việc đã ngã ngũ, tâm trí âm thầm viết lại ký ức khiến kết quả trông như tất yếu, làm ta quên thế giới thực sự khó lường đến đâu. Kết quả là ta hay tôn vinh kẻ gặp may như bậc tiên tri và chỉ trích người thận trọng gặp xui.'
          },
          {
            id: 'ch4-p3',
            en: 'To combat overconfidence before committing resources, Kahneman champions a practical exercise called the "Premortem." Gather your team, imagine it is one year in the future, and assume the project has failed catastrophically. Ask everyone to spend ten minutes independently writing down the causes of that failure. Legitimizing doubt early surfaces hidden risks that groupthink would otherwise silence.',
            vi: 'Để chống sự tự tin thái quá, Kahneman đề xuất bài tập thực tiễn gọi là "Premortem" (Khám nghiệm trước). Hãy tưởng tượng một năm sau dự án đã thất bại thảm hại và mỗi người tự viết ra nguyên nhân. Việc hợp thức hóa sự hoài nghi ngay từ đầu giúp phát hiện những rủi ro ẩn giấu thường bị tâm lý bầy đàn che lấp.'
          }
        ]
      },
      {
        id: 'ch5',
        title: '5. Prospect Theory: Why Losses Hurt Twice as Much',
        titleVi: '5. Lý thuyết Triển vọng: Vì sao mất mát đau gấp đôi',
        paragraphs: [
          {
            id: 'ch5-p1',
            en: 'Classical economics long assumed humans are perfectly rational agents who evaluate wealth strictly by final states. Kahneman and Tversky’s Nobel Prize-winning Prospect Theory shattered that assumption. Real humans do not judge outcomes in absolute terms; instead, we evaluate them as gains or losses relative to a shifting reference point.',
            vi: 'Kinh tế học cổ điển từng giả định con người hoàn toàn lý trí đánh giá tài sản dựa trên trạng thái cuối cùng. Lý thuyết Triển vọng đoạt giải Nobel của Kahneman và Tversky đã phá vỡ giả định đó. Con người thực tế đánh giá kết quả dưới dạng lãi hoặc lỗ so với một điểm tham chiếu.'
          },
          {
            id: 'ch5-p2',
            en: 'Their central discovery is Loss Aversion: psychologically, losing one hundred dollars hurts roughly twice as much as winning one hundred dollars feels good. Consider a fair coin toss where heads wins $150 and tails loses $100. Although the mathematical expected value is clearly positive, most people refuse to play because the pain of losing outweighs a larger potential gain.',
            vi: 'Phát hiện trung tâm của họ là Tâm lý Né tránh Mất mát: về mặt tâm lý, mất 100 đô gây đau gấp khoảng hai lần niềm vui thắng 100 đô. Xét trò tung đồng xu: ngửa thắng 150 đô, sấp mất 100 đô. Dù giá trị kỳ vọng rõ ràng dương, đa số vẫn từ chối chơi vì nỗi đau mất mát nặng hơn niềm vui thắng lợi.'
          },
          {
            id: 'ch5-p3',
            en: 'Loss aversion also triggers the Endowment Effect — the instant we own an object, we value it higher than we would pay to acquire it. Furthermore, the way identical facts are framed transforms human choices: patients readily accept a surgery with a "ninety percent survival rate," yet recoil when told it carries a "ten percent mortality rate."',
            vi: 'Tâm lý né tránh mất mát còn kích hoạt Hiệu ứng Sở hữu — ngay khi sở hữu một món đồ, ta định giá nó cao hơn mức sẵn sàng bỏ tiền mua. Hơn nữa, cách đóng khung thông tin làm thay đổi hoàn toàn quyết định: bệnh nhân dễ dàng đồng ý ca mổ có "90% tỷ lệ sống sót" nhưng hoảng sợ trước "10% tỷ lệ tử vong."'
          }
        ]
      },
      {
        id: 'ch6',
        title: '6. Two Selves: Experiencing vs. Remembering',
        titleVi: '6. Hai bản ngã: Trải nghiệm vs. Ghi nhớ',
        paragraphs: [
          {
            id: 'ch6-p1',
            en: 'In the book’s final section, Kahneman draws a profound philosophical distinction: inside each of us live two distinct selves. The Experiencing Self lives exclusively in the present moment and asks, "Does it hurt right now?" The Remembering Self keeps score, maintains our life story, and answers the question, "How was it, on the whole?"',
            vi: 'Ở phần cuối cuốn sách, Kahneman đưa ra một phân biệt đầy triết lý: bên trong mỗi người tồn tại hai bản ngã riêng biệt. Bản ngã Trải nghiệm sống trọn trong khoảnh khắc hiện tại và hỏi: "Lúc này có đau hay vui không?" Bản ngã Ghi nhớ chấm điểm câu chuyện đời ta và trả lời: "Nhìn chung thì trải nghiệm đó thế nào?"'
          },
          {
            id: 'ch6-p2',
            en: 'Strangely, the Remembering Self is largely indifferent to duration — a quirk Kahneman terms "duration neglect." Instead, it judges an entire vacation or medical procedure by the "Peak-End Rule": the emotional intensity at its peak and how it ended. A brilliant two-week holiday ruined by a miserable final evening at the airport is remembered worse than a shorter, joyful trip.',
            vi: 'Kỳ lạ thay, Bản ngã Ghi nhớ khá thờ ơ với thời lượng — hiện tượng "lãng quên thời lượng." Thay vào đó, nó đánh giá cả kỳ nghỉ theo "Quy tắc Đỉnh-Kết": cảm xúc ở thời điểm cao trào và lúc kết thúc. Một kỳ nghỉ hai tuần tuyệt vời bị hỏng vào đêm cuối ở sân bay thường bị nhớ tệ hơn chuyến đi ngắn mà trọn vẹn.'
          },
          {
            id: 'ch6-p3',
            en: 'Because the Remembering Self makes almost all our future choices, we frequently chase impressive memories rather than daily well-being. Yet genuine flourishing requires honoring both selves. Even Kahneman admits he still falls for System 1 illusions, yet this richer vocabulary helps us spot cognitive blind spots before costly mistakes occur.',
            vi: 'Vì Bản ngã Ghi nhớ đưa ra hầu hết các lựa chọn tương lai, ta thường chạy theo những ký ức hào nhoáng thay vì sự an yên thường nhật. Hạnh phúc trọn vẹn đòi hỏi tôn trọng cả hai bản ngã. Ngay cả Kahneman cũng thừa nhận mình vẫn bị Hệ thống 1 đánh lừa, nhưng ngôn ngữ này giúp ta sớm nhận diện điểm mù nhận thức.'
          }
        ]
      }
    ]
  },
  C1: {
    taglineEn: 'Inside the mind’s dual-engine architecture — why human intuition is remarkably swift yet systematically flawed.',
    taglineVi: 'Bên trong kiến trúc hai động cơ của tâm trí — vì sao trực giác con người vừa nhanh đến kinh ngạc lại vừa sai lệch có hệ thống.',
    chapters: [
      {
        id: 'ch1',
        title: '1. Meet the Two Characters Inside Your Head',
        titleVi: '1. Gặp gỡ hai nhân vật trong tâm trí bạn',
        paragraphs: [
          {
            id: 'ch1-p1',
            en: 'Examine the math problem: two plus two. Without conscious effort, the number four leaps into your awareness. Now attempt seventeen multiplied by twenty-four. Suddenly, your pupils dilate, your heart rate rises slightly, and you must deliberately retrieve arithmetic rules from memory. Through this crisp contrast, Nobel laureate Daniel Kahneman introduces the mind’s two enduring characters: System 1 and System 2.',
            vi: 'Hãy xét phép tính: hai cộng hai. Không tốn chút công sức có ý thức nào, con số bốn lập tức hiện ra trong đầu bạn. Bây giờ hãy thử mười bảy nhân hai mươi tư. Đột nhiên đồng tử bạn giãn nhẹ, nhịp tim nhích lên và bạn phải chủ động huy động quy tắc tính nhẩm. Qua phép đối chiếu sắc nét này, chủ nhân giải Nobel Daniel Kahneman giới thiệu Hệ thống 1 và Hệ thống 2.'
          },
          {
            id: 'ch1-p2',
            en: 'System 1 operates automatically and rapidly, with little or no sense of voluntary control — detecting anger in a tone of voice or steering along an empty highway. System 2, conversely, allocates attention to effortful mental activities such as complex calculations, comparing product specifications, or evaluating logical validity. Although we fancy ourselves rational System 2 thinkers, System 1 quietly governs most of our waking lives.',
            vi: 'Hệ thống 1 vận hành tự động và nhanh chóng, gần như không cần kiểm soát có ý thức — nhận diện cơn giận trong giọng nói hay lái xe trên đường vắng. Ngược lại, Hệ thống 2 phân bổ sự chú ý cho hoạt động trí não tốn sức như tính toán phức tạp hay kiểm chứng logic. Dù tự xem mình là sinh vật lý trí theo Hệ thống 2, thực tế Hệ thống 1 đang âm thầm chi phối phần lớn cuộc sống.'
          },
          {
            id: 'ch1-p3',
            en: 'This division of labor remains remarkably efficient until System 2’s inherent laziness intervenes. Because scrutiny is metabolically costly, System 2 obeys the law of least effort and routinely endorses System 1’s plausible intuitions unchallenged. Consider the bat-and-ball puzzle: together they cost $1.10, and the bat costs $1.00 more than the ball. Ten cents springs to mind immediately — and wrongly — for the true answer is five cents.',
            vi: 'Sự phân công này cực kỳ hiệu quả cho đến khi tính lười biếng cố hữu của Hệ thống 2 can thiệp. Vì kiểm chứng kỹ tốn nhiều năng lượng, Hệ thống 2 tuân theo quy luật nỗ lực tối thiểu và thường phê chuẩn ngay trực giác xuôi tai của Hệ thống 1. Trong câu đố cây gậy và quả bóng giá tổng 1,10 đô, cây gậy đắt hơn 1 đô, 10 xu bật ra ngay nhưng sai vì đáp án đúng là 5 xu.'
          }
        ]
      },
      {
        id: 'ch2',
        title: '2. WYSIATI and the Illusion of Narrative Coherence',
        titleVi: '2. WYSIATI và Ảo giác về sự mạch lạc câu chuyện',
        paragraphs: [
          {
            id: 'ch2-p1',
            en: 'Why do humans leap to confident conclusions from remarkably thin evidence? Kahneman encapsulates System 1’s operating principle in a memorable acronym: WYSIATI — "What You See Is All There Is." Given merely two or three fragments of data, System 1 immediately weaves the smoothest, most coherent narrative possible while remaining utterly blind to the quality or quantity of missing information.',
            vi: 'Tại sao con người lại nhảy tới kết luận đầy tự tin từ những bằng chứng mỏng manh đến đáng kinh ngạc? Kahneman gói gọn nguyên tắc vận hành của Hệ thống 1 trong từ viết tắt WYSIATI — "Những gì bạn thấy là tất cả." Chỉ cần hai ba mảnh dữ kiện, Hệ thống 1 lập tức dệt nên câu chuyện trơn tru, mạch lạc nhất có thể mà hoàn toàn mù quáng trước dữ liệu còn thiếu.'
          },
          {
            id: 'ch2-p2',
            en: 'This craving for coherence explains the Halo Effect: encountering an articulate, warmly dressed speaker prompts your mind to assume they are also generous, ethical, and competent despite zero evidence. Similarly, repetition induces "cognitive ease": when a statement feels familiar and effortless to read, the brain subtly mistakes fluency for truth, enabling catchy slogans to overpower dense, accurate statistics.',
            vi: 'Cơn khát sự mạch lạc này giải thích Hiệu ứng Hào quang: gặp một diễn giả ăn nói lưu loát và chỉn chu khiến tâm trí tự động cho rằng họ cũng hào phóng, đạo đức và giỏi giang dù chưa có bằng chứng. Tương tự, sự lặp lại tạo ra "sự thoải mái nhận thức", khiến não bộ vô thức đánh đồng sự trôi chảy quen thuộc với sự thật.'
          },
          {
            id: 'ch2-p3',
            en: 'Notice the unsettling implication: subjective confidence is not a reliable indicator of objective accuracy. Indeed, confidence often rises when evidence is scarce, because fewer contradictory facts make it easier to assemble a tidy story. Prudent decision-makers counteract WYSIATI by deliberately asking a single uncomfortable question before committing: "What crucial evidence is missing from this picture?"',
            vi: 'Hệ quả đáng suy ngẫm là: cảm giác tự tin chủ quan không phải thước đo đáng tin cậy của độ chính xác khách quan. Thực tế, sự tự tin thường tăng cao khi thông tin ít ỏi vì ít dữ kiện trái chiều sẽ dễ dựng câu chuyện gọn gàng hơn. Người ra quyết định khôn ngoan chống lại WYSIATI bằng cách chủ động hỏi: "Bằng chứng quan trọng nào đang bị thiếu?"'
          }
        ]
      },
      {
        id: 'ch3',
        title: '3. Heuristics: Anchoring and the Availability Trap',
        titleVi: '3. Lối tắt tư duy: Hiệu ứng Mỏ neo và Bẫy Sẵn có',
        paragraphs: [
          {
            id: 'ch3-p1',
            en: 'When confronted with a demanding statistical question — "How risky is this investment?" — System 1 quietly substitutes an easier question: "How anxious do I feel when imagining it?" These mental shortcuts, known as heuristics, conserve effort in routine life yet generate systematic blind spots under uncertainty. Two of the most pervasive are the Anchoring Effect and the Availability Heuristic.',
            vi: 'Khi đối mặt một câu hỏi thống kê hóc búa — "Khoản đầu tư này rủi ro cỡ nào?" — Hệ thống 1 lặng lẽ thay bằng câu hỏi dễ hơn: "Mình thấy lo lắng đến đâu khi tưởng tượng về nó?" Những lối tắt tư duy (heuristics) này tiết kiệm sức lực trong đời thường nhưng tạo ra điểm mù có hệ thống dưới sự bất định.'
          },
          {
            id: 'ch3-p2',
            en: 'Anchoring occurs whenever an initial figure — even a transparently arbitrary one — pulls subsequent estimates toward it. In a celebrated experiment, Kahneman and Amos Tversky spun a rigged wheel landing on ten or sixty-five, then asked participants to estimate African nations in the UN. Those who saw sixty-five guessed dramatically higher than those who saw ten, even knowing the wheel was random.',
            vi: 'Hiệu ứng Mỏ neo xảy ra bất cứ khi nào một con số ban đầu — kể cả hoàn toàn ngẫu nhiên — kéo các ước lượng sau đó về phía nó. Trong thí nghiệm nổi tiếng, Kahneman và Amos Tversky quay bánh xe sắp đặt sẵn vào số 10 hoặc 65. Nhóm thấy số 65 đoán cao hơn hẳn nhóm thấy số 10 dù biết vòng quay ngẫu nhiên.'
          },
          {
            id: 'ch3-p3',
            en: 'Meanwhile, the Availability Heuristic estimates probability by how vividly examples come to mind. Following dramatic media coverage of a plane crash, people overestimate the danger of flying while underestimating far deadlier everyday hazards such as stroke or automobile accidents. Because vivid, emotional stories are effortlessly retrieved from memory, our intuitive sense of risk mirrors news headlines rather than statistical reality.',
            vi: 'Trong khi đó, Lối tắt Sẵn có ước lượng xác suất dựa trên mức độ sống động khi ví dụ hiện lên trong trí nhớ. Sau các bản tin kịch tính về rơi máy bay, mọi người phóng đại nguy cơ bay trong khi xem nhẹ tai nạn giao thông hay đột quỵ. Vì chuyện giàu cảm xúc rất dễ nhớ, cảm giác rủi ro trực giác phản ánh mặt báo thay vì thực tế thống kê.'
          }
        ]
      },
      {
        id: 'ch4',
        title: '4. Overconfidence, Hindsight, and the Planning Fallacy',
        titleVi: '4. Sự tự tin thái quá, Hậu nghiệm và Ngụy biện Lập kế hoạch',
        paragraphs: [
          {
            id: 'ch4-p1',
            en: 'Why do major infrastructure projects, software launches, and personal study schedules almost universally run over budget and behind schedule? Kahneman attributes this to the Planning Fallacy — forecasting outcomes via the "inside view" (picturing an optimistic scenario where everything runs smoothly) while neglecting the "outside view" (the statistical base rate of how long comparable projects actually required).',
            vi: 'Tại sao các dự án hạ tầng lớn, đợt ra mắt phần mềm hay kế hoạch học tập cá nhân gần như luôn vượt ngân sách và trễ tiến độ? Kahneman lý giải điều này bằng Ngụy biện Lập kế hoạch — dự báo dựa trên "góc nhìn bên trong" lạc quan mà phớt lờ "góc nhìn bên ngoài" về tỷ lệ thống kê thực tế trong quá khứ.'
          },
          {
            id: 'ch4-p2',
            en: 'Compounding our overconfidence is Hindsight Bias — the seductive "I knew it all along" illusion. Once an event unfolds, our minds retroactively edit memory to make the outcome appear inevitable, obscuring how genuinely unpredictable the world is. Consequently, we frequently celebrate lucky risk-takers as visionaries while penalizing prudent thinkers whose sensible bets merely encountered bad luck.',
            vi: 'Khuếch đại thêm sự tự tin thái quá là Thiên kiến Hậu nghiệm — ảo giác "Tôi biết ngay mà." Khi sự việc đã ngã ngũ, tâm trí âm thầm chỉnh sửa ký ức khiến kết quả trông như tất yếu, che mờ mức độ khó lường thực sự của thế giới. Kết quả là ta thường tôn vinh kẻ gặp may như bậc tiên tri và chỉ trích người thận trọng gặp rủi.'
          },
          {
            id: 'ch4-p3',
            en: 'To counter overconfidence within teams and personal plans, Kahneman champions a practical exercise called the "Premortem." Before launching a major initiative, imagine it is one year ahead and the project has failed catastrophically. Ask participants to spend ten minutes independently writing the history of that failure. Legitimizing doubt early surfaces hidden vulnerabilities that groupthink would otherwise suppress.',
            vi: 'Để chống sự tự tin thái quá, Kahneman đề xuất bài tập thực tiễn gọi là "Premortem" (Khám nghiệm trước). Trước khi khởi động kế hoạch lớn, hãy tưởng tượng một năm sau dự án đã thất bại thảm hại và mỗi người tự viết ra nguyên nhân. Việc hợp thức hóa sự hoài nghi sớm giúp phát hiện những lỗ hổng ẩn giấu thường bị tâm lý bầy đàn che lấp.'
          }
        ]
      },
      {
        id: 'ch5',
        title: '5. Prospect Theory: Why Losses Hurt Twice as Much',
        titleVi: '5. Lý thuyết Triển vọng: Vì sao mất mát đau gấp đôi',
        paragraphs: [
          {
            id: 'ch5-p1',
            en: 'Classical economics long assumed humans are "Econs" — perfectly rational agents evaluating wealth strictly by final states. Yet Kahneman and Tversky’s Nobel Prize-winning Prospect Theory shattered that assumption. Real humans do not judge outcomes in absolute terms; rather, we evaluate them as gains or losses relative to a shifting reference point.',
            vi: 'Kinh tế học cổ điển từng giả định con người là những "Econs" — các cá thể hoàn toàn lý trí đánh giá tài sản dựa trên trạng thái cuối cùng. Nhưng Lý thuyết Triển vọng đoạt giải Nobel của Kahneman và Tversky đã phá vỡ giả định đó. Con người thực tế đánh giá kết quả dưới dạng lãi hoặc lỗ so với một điểm tham chiếu.'
          },
          {
            id: 'ch5-p2',
            en: 'Their central insight is Loss Aversion: psychologically, losing one hundred dollars hurts roughly twice as much as winning one hundred dollars feels good. Consider a fair coin toss where heads wins $150 and tails loses $100. Although the mathematical expected value is clearly positive, most people refuse to play because the sting of losing outweighs a larger potential gain.',
            vi: 'Phát hiện trung tâm của họ là Tâm lý Né tránh Mất mát: về mặt tâm lý, mất 100 đô gây đau đớn gấp khoảng hai lần niềm vui khi thắng 100 đô. Xét trò tung đồng xu: ngửa thắng 150 đô, sấp mất 100 đô. Dù giá trị kỳ vọng rõ ràng dương, đa số vẫn từ chối chơi vì nỗi đau mất mát nặng hơn niềm vui thắng lợi.'
          },
          {
            id: 'ch5-p3',
            en: 'Loss aversion also drives the Endowment Effect: the instant we own an object, we value it significantly higher than we would pay to acquire it. Furthermore, how identical facts are framed transforms human choices: patients readily accept a surgery with a "ninety percent survival rate," yet recoil when told it carries a "ten percent mortality rate."',
            vi: 'Tâm lý né tránh mất mát còn tạo ra Hiệu ứng Sở hữu: ngay khoảnh khắc sở hữu một món đồ, ta định giá nó cao hơn hẳn mức sẵn sàng bỏ tiền mua. Hơn nữa, cách đóng khung thông tin làm thay đổi hoàn toàn quyết định: bệnh nhân dễ dàng đồng ý ca mổ có "90% tỷ lệ sống sót" nhưng hoảng sợ trước "10% tỷ lệ tử vong."'
          }
        ]
      },
      {
        id: 'ch6',
        title: '6. Two Selves: Experiencing Life vs. Remembering It',
        titleVi: '6. Hai bản ngã: Sống trọn hiện tại hay Ghi nhớ quá khứ',
        paragraphs: [
          {
            id: 'ch6-p1',
            en: 'In the final movement of the book, Kahneman introduces a profound philosophical distinction: inside each of us reside two distinct selves. The Experiencing Self lives exclusively in the present moment and answers, "Does it hurt right now?" The Remembering Self keeps score, curates our life narrative, and answers, "How was it, on the whole?"',
            vi: 'Ở phần cuối cuốn sách, Kahneman đưa ra một phân biệt đầy triết lý: bên trong mỗi người tồn tại hai bản ngã riêng biệt. Bản ngã Trải nghiệm sống trọn trong khoảnh khắc hiện tại và trả lời: "Lúc này có đau hay vui không?" Bản ngã Ghi nhớ chấm điểm, lưu giữ câu chuyện đời ta và trả lời: "Nhìn chung thì trải nghiệm đó thế nào?"'
          },
          {
            id: 'ch6-p2',
            en: 'Strangely, the Remembering Self is remarkably indifferent to duration — a quirk Kahneman labels "duration neglect." Instead, it scores an entire vacation or medical episode via the "Peak-End Rule": the emotional intensity at its peak and how it ended. A brilliant two-week holiday spoiled by a miserable final night at the airport is remembered far worse than a shorter, joyful trip.',
            vi: 'Kỳ lạ thay, Bản ngã Ghi nhớ khá thờ ơ với độ dài thời gian — hiện tượng "lãng quên thời lượng." Thay vào đó, nó đánh giá cả kỳ nghỉ theo "Quy tắc Đỉnh-Kết": cảm xúc ở thời điểm cao trào và lúc kết thúc. Một kỳ nghỉ hai tuần tuyệt vời bị hỏng vào đêm cuối ở sân bay thường bị nhớ tệ hơn chuyến đi ngắn mà trọn vẹn.'
          },
          {
            id: 'ch6-p3',
            en: 'Because the Remembering Self dictates almost all our future decisions, we often pursue impressive memories over daily contentment. Yet genuine flourishing requires honoring both selves. Even Kahneman admits he still falls for System 1 illusions; nevertheless, this sharper vocabulary helps us recognize cognitive blind spots before high-stakes errors occur.',
            vi: 'Vì Bản ngã Ghi nhớ đưa ra hầu hết các lựa chọn tương lai, ta thường chạy theo những ký ức hào nhoáng thay vì sự an yên thường nhật. Hạnh phúc trọn vẹn đòi hỏi tôn trọng cả hai bản ngã. Ngay cả Kahneman cũng thừa nhận mình vẫn bị Hệ thống 1 đánh lừa, nhưng ngôn ngữ sắc bén này giúp ta nhận diện điểm mù nhận thức trước khi mắc sai lầm đắt giá.'
          }
        ]
      }
    ]
  }
};
