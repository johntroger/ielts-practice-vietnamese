/**
 * FEATURE_REGISTRY (Single Source of Truth)
 * Tổng kho siêu dữ liệu tính năng, hướng dẫn & nhật ký cập nhật của IELTS Web Platform.
 * 
 * Kiến trúc tự động hóa:
 * - Khai báo tập trung (Declarative Schema) cho 100% tính năng 4 kỹ năng & công cụ.
 * - Liên kết trực tiếp (1-Click Action Launcher) tới modalStore & router phân hệ.
 * - Tự động đồng bộ với Help Center Modal, Spotlight Search và Changelog Timeline.
 * - Được bảo vệ bằng bộ kiểm thử tự động (tests/test_step25_help_registry.js).
 */
import { 
  FEATURE_LOCALIZATION_EN, 
  BADGE_LOCALIZATION_EN, 
  getLocalizedFeature, 
  getLocalizedFeatures, 
  getLocalizedBadge 
} from './featureLocalization.js';

export { 
  FEATURE_LOCALIZATION_EN, 
  BADGE_LOCALIZATION_EN, 
  getLocalizedFeature, 
  getLocalizedFeatures, 
  getLocalizedBadge 
};

export const SKILL_DEFINITIONS = {
  writing: {
    id: 'writing',
    name: 'Writing',
    label: 'IELTS Writing',
    color: 'bg-red-50 text-red-700 border-red-200',
    dotColor: 'bg-red-500',
    icon: 'PenTool',
    desc: 'Phòng viết chuẩn CDI, chấm điểm AI 4 tiêu chí Cambridge, ma trận ý tưởng, paraphrase & nạp ảnh Task 1.'
  },
  reading: {
    id: 'reading',
    name: 'Reading',
    label: 'IELTS Reading',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    icon: 'BookOpen',
    desc: 'Phòng thi đọc CDI chia đôi màn hình, tra từ vựng 1 chạm, bẫy True/False/Not Given & chấm điểm tự động.'
  },
  listening: {
    id: 'listening',
    name: 'Listening',
    label: 'IELTS Listening',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    icon: 'Headphones',
    desc: 'Phòng luyện nghe âm thanh phân đoạn, tua đa tốc độ (0.8x-1.5x), transcript bôi đậm đáp án & đếm từ chuẩn.'
  },
  speaking: {
    id: 'speaking',
    name: 'Speaking',
    label: 'IELTS Speaking',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    icon: 'Mic',
    desc: 'Phòng luyện nói chấm kép (⚡ Chấm Máy 0.02ms & 🤖 Chấm AI), phòng thi Giám khảo mô phỏng Cambridge 15 phút.'
  }
};

export const FEATURE_CATEGORIES = [
  { id: 'all', label: 'Tất Cả Danh Mục', icon: 'Compass' },
  { id: 'ai_evaluation', label: 'AI & Chấm Điểm Chuẩn Cambridge', icon: 'Zap' },
  { id: 'practice_tools', label: 'Kho Đề & Công Cụ Luyện Tập', icon: 'Puzzle' },
  { id: 'exam_simulation', label: 'Phòng Thi Thử Chuẩn CDI', icon: 'Clock' },
  { id: 'theory_vocab', label: 'Cẩm Nang & Sổ Tay Từ Vựng', icon: 'BookOpen' },
  { id: 'analytics_profile', label: 'Tiến Độ & Hồ Sơ Cá Nhân', icon: 'Award' },
  { id: 'shortcuts_ux', label: 'Giao Diện & Phím Tắt', icon: 'Smartphone' }
];

export const FEATURE_REGISTRY = [
  // --- NHÓM 1: CÁC TÍNH NĂNG MỚI NHẤT (PHASE 2026 RELEASES) ---
  {
    id: 'feat-grammar-studio',
    version: 'v4.2',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'theory_vocab',
    targetSkills: ['writing', 'speaking', 'reading'],
    title: 'Phòng Ngữ Pháp Toàn Màn Hình 4 Trụ Cột (/grammar)',
    shortDesc: 'Nền tảng làm chủ ngữ pháp IELTS toàn màn hình tại /grammar với 4 phân hệ tích hợp: Giáo trình 45 bài chuẩn Cambridge (100% có MCQ + Lab chấm dấu hiệu công thức), Phòng khám 26 lỗi kinh điển, Kiểm tra Band GRA 10 câu, Hàng đợi Ôn bài sai và Cẩm nang A1–A7 liên kết 2 chiều.',
    icon: 'BookOpen',
    shortcut: 'Alt + Z',
    updatedAt: '2026-12-27',
    highlights: [
      'Giao diện toàn màn hình 100vw × 100dvh: Hỗ trợ chế độ Focus (Alt + Z), thanh tiến độ riêng từng chặng Band (5.5–6.0, 6.0–6.5, 7.0+) và Hàng đợi Ôn lại bài làm sai (Weak Queue).',
      'Giáo trình 3 giai đoạn (45 bài chuẩn Cambridge, 100% có MCQ): Phủ trọn 10 Core GRA (2 câu/bài), 20 Collins Units và 15 bài Mở rộng (Gerund/Infinitive, Giới từ, Parallelism, Word Forms, Rút gọn V3/ed, Subjunctive, Noun Clauses, Ellipsis, Causative, Punctuation, Determiners, So/Such/Enough, Indirect Questions, Time Prepositions & Reflexives).',
      'Phòng Lab nâng Band chấm công thức thông minh + Phòng khám 26 ca lỗi: Tự động kiểm tra dấu hiệu ngữ pháp (đảo ngữ, dấu câu, bẫy lặp liên từ) kết hợp 2 chế độ Trắc nghiệm & Tự phẫu thuật câu.',
      'Kiểm tra nhanh Band GRA & Cẩm nang A1–A7 liên kết 2 chiều: Đánh giá năng lực 10 câu tự sinh lộ trình ôn tập, và đọc xong lý thuyết A1–A7 có nút nhảy thẳng sang bài thực hành tương ứng.'
    ],
    usageGuide: 'Mở menu "Công cụ" trên thanh điều hướng và chọn "Phòng Ngữ Pháp Chuyên Sâu (/grammar)" hoặc truy cập trực tiếp /grammar.',
    quickAction: {
      type: 'open_modal',
      target: 'grammarStudio',
      label: 'Mở Phòng Ngữ Pháp (/grammar)'
    }
  },
  {
    id: 'feat-dictation-studio',
    version: 'v4.0',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['listening', 'writing', 'speaking'],
    title: 'Phòng Chép Chính Tả Chủ Động (Dictation Studio)',
    shortDesc: 'Phòng luyện nghe chép chính tả từng câu chuyên sâu với chấm điểm đối chiếu từng từ (diff highlighter), phát lặp đoạn tức thì, điều chỉnh tốc độ 0.7x–1.3x và lưu từ nghe sót vào Sổ Tay Từ Vựng.',
    icon: 'Headphones',
    shortcut: null,
    updatedAt: '2026-12-20',
    highlights: [
      'Đối Chiếu Chính Tả Từng Từ (Word-Level Diff): Tô màu trực quan từ đúng, từ thiếu và lỗi chính tả ngay sau khi gõ xong từng câu.',
      'Điều Khiển Audio Tối Ưu Cho Luyện Chép: Lặp lại đoạn hiện tại bằng phím tắt, tua chậm 0.7x–1.0x để bắt nối âm và âm cuối.',
      'Tích Hợp Sổ Tay Từ Vựng: Lưu nhanh các cụm từ mới hoặc từ thường xuyên nghe nhầm chỉ với 1 lần chạm.'
    ],
    usageGuide: 'Mở từ thanh điều hướng hoặc trung tâm luyện tập để vào Dictation Studio và luyện nghe chép từng câu.',
    quickAction: {
      type: 'open_modal',
      target: 'dictation',
      label: 'Mở Phòng Chép Chính Tả'
    }
  },
  {
    id: 'feat-book-review-studio',
    version: 'v4.0',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['reading', 'listening', 'writing', 'speaking'],
    title: 'Thư Viện Review Sách Kinh Điển Đa Trình Độ (/book-review)',
    shortDesc: 'Kho bình luận và tóm tắt chuyên sâu 42 cuốn sách kinh điển toàn cầu (Kinh tế, Tâm lý học, Triết học, Khoa học, Lãnh đạo, Văn học), hỗ trợ chuyển đổi 6 cấp độ CEFR (A1, A2, B1, B2, C1–C2), chế độ So Sánh Song Song (Compare Mode), giọng đọc Neural khớp từng từ và chấm tự luận AI.',
    icon: 'BookOpen',
    shortcut: null,
    updatedAt: '2026-12-15',
    highlights: [
      '42 Tác Phẩm Kinh Điển & Chuyển Đổi 6 Cấp Độ CEFR (/book-review): Lọc theo chủ đề chuyên môn, chuyển mượt giữa các phiên bản A1–C2 để đọc hiểu đúng trình độ và nâng cấp dần sang văn phong học thuật C1–C2.',
      'Chế Độ So Sánh Song Song (Side-by-Side Compare Mode): Đặt 2 cấp độ CEFR cạnh nhau (ví dụ B1 và C1) để quan sát trực tiếp cách nâng cấp từ vựng, cấu trúc câu và lập luận IELTS.',
      'Giọng Đọc Neural & Lưu Từ Vựng 1 Chạm: Đọc nối tiếp từng đoạn với tốc độ 0.75x–1.5x, nền Sáng/Giấy/Tối, Focus Mode, bật/tắt bản dịch tiếng Việt và lưu thuật ngữ vào Sổ Tay Từ Vựng.',
      'Trắc Nghiệm Dẫn Chứng & Tự Luận AI: Câu hỏi đọc hiểu nhảy thẳng tới đoạn dẫn chứng trong bài kèm đề tự luận phản biện chấm bởi Gemini AI.'
    ],
    usageGuide: 'Mở menu "Review" trên thanh Navbar và chọn "Review Sách (/book-review)" hoặc truy cập trực tiếp đường dẫn /book-review.',
    quickAction: {
      type: 'open_modal',
      target: 'bookReview',
      label: 'Mở Thư Viện Review Sách'
    }
  },
  {
    id: 'feat-movie-review-studio',
    version: 'v3.9',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['reading', 'listening', 'writing', 'speaking'],
    title: 'Thư Viện Review Phim Đạt Giải Quốc Tế (/movie-review)',
    shortDesc: 'Chuyên mục phân tích chuyên sâu 20 kiệt tác điện ảnh đoạt giải Oscar, Cành Cọ Vàng Cannes, Sư Tử Vàng Venice, Gấu Vàng Berlin & BAFTA phân cấp đầy đủ từ A1, A2, B1, B2 đến C1–C2, kèm giọng đọc Neural khớp từng từ, từ vựng lưu 1 chạm, trắc nghiệm dẫn chứng và tự luận chấm bởi Gemini AI.',
    icon: 'Film',
    shortcut: null,
    updatedAt: '2026-12-13',
    highlights: [
      'Tuyển Chọn Phim Đạt Giải Quốc Tế (/movie-review): Lọc theo giải thưởng (Oscar, Cannes, Venice, Berlinale, BAFTA, Golden Globes), thể loại, trình độ CEFR C1–C2 và trạng thái học.',
      'Phân Tích Học Thuật 6 Phần & Góc Nhìn IELTS: Mỗi bộ phim gồm bảng vinh danh giải thưởng, 5 điểm cốt lõi, 6 phần bình luận chuyên sâu, thuật ngữ C1–C2 lưu 1 chạm vào Sổ Tay Từ Vựng và thẻ chủ đề IELTS Writing/Speaking.',
      'Giọng Đọc Tiếng Anh Liên Tục & Chế Độ Đọc Tập Trung: Tự động đọc nối tiếp từng đoạn, chỉnh tốc độ 0.75x–1.5x, nền Sáng/Giấy/Tối, Focus Mode và bật/tắt bản dịch tiếng Việt.',
      'Trắc Nghiệm Dẫn Chứng & Tự Luận AI: 6 câu hỏi trắc nghiệm (chủ đề, thủ pháp điện ảnh, suy luận, bẫy ngộ nhận) nhảy thẳng tới đoạn dẫn chứng + 2 đề tự luận chấm bởi Gemini AI.'
    ],
    usageGuide: 'Mở menu "Review" trên thanh Navbar và chọn "Review Phim Đạt Giải Quốc Tế (/movie-review)" hoặc truy cập trực tiếp đường dẫn /movie-review.',
    quickAction: {
      type: 'open_modal',
      target: 'movieReview',
      label: 'Mở Thư Viện Review Phim'
    }
  },
  {
    id: 'feat-speech-oratory-studio',
    version: 'v3.8',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['speaking', 'listening'],
    title: 'Phòng Luyện Diễn Thuyết & Teleprompter YouTube (/speech)',
    shortDesc: 'Studio toàn màn hình luyện diễn thuyết miễn phí qua 100 bài nói kinh điển trên YouTube (TED Talks, Diễn văn tốt nghiệp, Keynote, Hùng biện) với 100% transcript tự chạy đuổi (Teleprompter), ký hiệu ngắt nhịp (/ và //), lên xuống giọng (↗ ↘) và nối âm.',
    icon: 'Mic',
    shortcut: null,
    updatedAt: '2026-12-08',
    highlights: [
      'Full-Transcript Teleprompter (/speech): Hiển thị toàn bộ kịch bản bài diễn thuyết ngay từ đầu, tự động cuộn mượt theo video YouTube với tốc độ tùy chỉnh 0.75x - 1.15x.',
      'Ký Hiệu Diễn Thuyết 4 Lớp: Ngắt nhịp lấy hơi (/), dừng tạo sức nặng (//), mũi tên cao độ (↗ ↘ ↝), tô sáng Power Words và ký hiệu nối âm (‿) kèm chỉ dẫn phong thái & WPM.',
      '2 Chế Độ Khung Video Linh Hoạt: Chế độ Sân Khấu (Stage View) để quan sát khẩu hình/ngôn ngữ cơ thể diễn giả hoặc thu nhỏ PiP tối đa hóa không gian đọc chữ.',
      'Đề Xuất Video YouTube: Người học có thể gửi link YouTube yêu thích để Admin biên tập chuẩn ngắt nghỉ và bổ sung vào kho chính thức.'
    ],
    usageGuide: 'Mở menu "Shadowing" trên thanh Navbar hoặc bấm nút "/speech" trong phòng Speech Shadowing để truy cập trực tiếp đường dẫn /speech.',
    quickAction: {
      type: 'open_modal',
      target: 'speechOratory',
      label: 'Mở Phòng Luyện Diễn Thuyết'
    }
  },
  {
    id: 'feat-music-listening-studio',
    version: 'v3.7',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['listening', 'speaking'],
    title: 'Phòng Luyện Nghe Nhạc & Chép Lời Tiếng Anh (/music-listening)',
    shortDesc: 'Rèn luyện phản xạ nghe nối âm (Connected Speech) qua 12 bài hát tiếng Anh thuộc 6 thể loại trên Cloudflare R2 với 4 chế độ chép lời: Chép nguyên bài, Trống nguyên câu, Điền từ trống và Kết hợp cả câu & từ.',
    icon: 'Music',
    shortcut: null,
    updatedAt: '2026-11-22',
    highlights: [
      '4 Chế Độ Chép Lời Linh Hoạt (/music-listening): Chép Nguyên Bài (Full Song), Để Trống Nguyên Câu (Sentence Blanks), Để Trống Từ Để Điền (Word Gap-Fill) và Kết Hợp Trống Cả Câu & Từ (Hybrid Mixed).',
      '6 Thể Loại Nhạc Lưu Trữ Trên Cloudflare R2 ($0 Băng Thông): Acoustic & Indie Folk, Indie Pop, Storytelling Pop-Rock, Classic Jazz & Soul, Country & Americana, và Alternative Rock.',
      'Bộ Điều Khiển Nhạc Chuyên Dụng Cho Chép Lời: Tích hợp công tắc Tự lặp câu đang nghe (Auto-Loop Line), Tự dừng cuối câu (Auto-Pause), nút Bỏ qua nhạc dạo (Skip Intro) và phím tắt Tab nghe lại câu tức thì.',
      'Giải Mã Nối Âm, Lưu Từ Vựng & Tự Nạp Nhạc (.LRC): Giải thích hiện tượng nối âm/nuốt âm sau mỗi câu, lưu từ vựng C1/B2 vào Sổ Tay và hỗ trợ tự nạp file .MP3 / link R2 kèm lời định dạng .LRC.'
    ],
    usageGuide: 'Mở menu "Công Cụ" trên thanh Navbar và chọn "Luyện Nghe Nhạc & Chép Lời" hoặc truy cập trực tiếp đường dẫn /music-listening.',
    quickAction: {
      type: 'open_modal',
      target: 'musicListening',
      label: 'Mở Phòng Luyện Nghe Nhạc'
    }
  },
  {
    id: 'feat-conversation-studio',
    version: 'v3.6',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['speaking', 'listening'],
    title: 'Phòng Luyện Hội Thoại & Speech Shadowing (/conversation)',
    shortDesc: 'Tích hợp 2 chế độ: (1) Hội Thoại Đối Đáp thay phiên và (2) Speech Shadowing bài mẫu Speaking Part 1/2/3 — máy đọc trước từng câu hoặc từng đoạn theo mạch bài, bạn lặp lại đạt chuẩn tối thiểu (mặc định 75%) mới mở khóa phần tiếp theo.',
    icon: 'MessageSquare',
    shortcut: null,
    updatedAt: '2026-11-20',
    highlights: [
      'Cơ Chế Khóa Ngưỡng Phát Âm Theo Lượt (/conversation): Đạt chuẩn tối thiểu (mặc định 75%, tùy chỉnh 70%/75%/80%/88%) mới mở khóa câu tiếp theo trong hội thoại.',
      'Tab Speech Shadowing Mới (/conversation?tab=shadowing): Luyện bài mẫu IELTS Speaking Part 1, Part 2 Cue Card & Part 3 theo chế độ Theo mạch bài / Từng câu / Theo đoạn; máy đọc trước, bạn lặp lại đạt chuẩn để đi tiếp.',
      'Tích Hợp Hybrid Audio Phòng Thu R2 & Kho Đề Speaking: Tận dụng trực tiếp giọng thu âm chuẩn Cambridge R2, bài mẫu Part 1/2/3 có sẵn và đổi vai A↔B.',
      'Tổng Kết Trọn Vẹn & Trình Tạo Tự Chọn: Phát lại toàn bộ bài nói/hội thoại ghép giọng thật, phân tích từ đệm, lưu từ vấp sang Sổ Tay / Sổ Lỗi Sai và nhập liệu bài mẫu mới tức thì.'
    ],
    usageGuide: 'Mở menu "Công Cụ" trên thanh Navbar và chọn "Luyện Hội Thoại Đối Đáp" hoặc truy cập trực tiếp đường dẫn /conversation.',
    quickAction: {
      type: 'open_modal',
      target: 'conversation',
      label: 'Mở Phòng Luyện Hội Thoại'
    }
  },
  {
    id: 'feat-pronunciation-studio',
    version: 'v3.5',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['speaking', 'listening'],
    title: 'Phòng Luyện Phát Âm & Ngữ Điệu Chuẩn Cambridge (/pronunciation)',
    shortDesc: 'Rèn luyện phát âm 3 cấp độ (Từ đơn học thuật, Cụm từ nối âm & Câu hoàn chỉnh), chẩn đoán độ chuẩn xác từng từ qua Micro và tích lũy Điểm Kinh Nghiệm (XP) thăng cấp.',
    icon: 'Mic',
    shortcut: null,
    updatedAt: '2026-11-19',
    highlights: [
      'Luyện Tập 3 Cấp Độ (/pronunciation): Từ Đơn Học Thuật (+15-20 XP), Cụm Từ & Nối Âm Connected Speech (+25-30 XP) và Câu Hoàn Chỉnh & Ngữ Điệu (+35-45 XP).',
      'Chẩn Đoán Từng Từ Qua Micro & Sóng Âm 60FPS: Phân tích độ khớp ngữ âm từng từ (Xanh: Chuẩn xác ≥84%, Vàng: Gần đúng, Đỏ: Cần đọc lại) và ước tính Band Pronunciation.',
      'So Sánh Giọng Bản Xứ UK/US & Giọng Của Bạn: Hỗ trợ 3 giọng Giám khảo (Anh-Anh & Anh-Mỹ) ở 3 tốc độ (0.75x tách âm, 0.9x, 1.0x) kèm tính năng phát nối tiếp để tự đối chiếu.',
      'Tạo Bài Tập Phát Âm Tự Chọn & Tích Điểm Kinh Nghiệm (XP): Tự tạo bài tập mới hoặc nạp 1-chạm từ Sổ Tay Từ Vựng, nhận ngay XP và Vàng Học Thuật đồng bộ trực tiếp lên Bảng Xếp Hạng.'
    ],
    usageGuide: 'Truy cập menu "Công Cụ" trên thanh Navbar và chọn "Luyện Phát Âm & Ngữ Điệu" hoặc mở trực tiếp đường dẫn /pronunciation.',
    quickAction: {
      type: 'open_modal',
      target: 'pronunciation',
      label: 'Mở Phòng Luyện Phát Âm'
    }
  },
  {
    id: 'feat-beginner-foundation-hub',
    version: 'v3.4',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['writing', 'speaking', 'reading', 'listening'],
    title: 'Trung Tâm Khởi Động Cho Người Mới Bắt Đầu (Beginner Foundation Hub)',
    shortDesc: 'Lộ trình 4 bước không áp lực dành riêng cho người mất gốc hoặc mới làm quen IELTS: Chơi game 90s nạp từ, luyện câu đơn 3 phút, giải thích thuật ngữ siêu dễ hiểu.',
    icon: 'Compass',
    shortcut: null,
    updatedAt: '2026-10-14',
    highlights: [
      'Lộ Trình 4 Bước Vừa Sức: Bắt đầu từ minigame 90s Atlas Arena và luyện phản xạ câu đơn Micro-Drills thay vì phải viết bài luận 250 từ ngay lập tức.',
      'Giải Mã Thuật Ngữ IELTS Siêu Dễ Hiểu (Jargon Buster): Giải thích bằng tiếng Việt gần gũi nhất về Task 1, Task 2, PEEL, Paraphrase, Collocations.',
      'Chọn Target Band Vừa Sức (Band 5.0 - 5.5): Cho phép người mới đặt mục tiêu khởi động để hệ thống điều chỉnh độ khó và tiêu chí đánh giá phù hợp.',
      'Hướng Dẫn Từng Bước 100% Tiếng Việt: Giảm tối đa cảm giác quá tải (ngợp) cho người học chưa có nền tảng tiếng Anh vững vàng.'
    ],
    usageGuide: 'Bấm vào nút "🌱 Người Mới" trên thanh Navbar hoặc thẻ "Bắt Đầu Từ Đây" trong menu để mở hướng dẫn lộ trình bất cứ lúc nào.',
    quickAction: {
      type: 'open_modal',
      target: 'beginnerGuide',
      label: 'Mở Hướng Dẫn Người Mới'
    }
  },
  {
    id: 'feat-adaptive-30min-sprint',
    version: 'v3.3',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['writing', 'speaking', 'reading', 'listening'],
    title: 'Huấn Luyện Viên Cá Nhân Hóa (Adaptive 30-Min Sprint Coach)',
    shortDesc: 'Chu trình 30 phút luyện tập nước rút 3 chặng thông minh, tự động chẩn đoán điểm nghẽn học viên (Ngữ pháp, Phản xạ Speaking, Lập luận Writing) để bứt phá Band điểm mỗi ngày.',
    icon: 'Zap',
    shortcut: null,
    updatedAt: '2026-10-05',
    highlights: [
      'Chẩn Đoán Điểm Nghẽn Tự Động (Bottleneck Diagnostic): AI rà soát Sổ lỗi sai, bài nộp gần đây và Target Band để tìm ra kỹ năng cần củng cố gấp nhất.',
      'Lộ Trình 3 Chặng Tối Ưu Não Bộ: Chặng 1 (7p) Xóa bẫy ngữ pháp ➔ Chặng 2 (15p) Nước rút chuyên sâu Speaking/Writing ➔ Chặng 3 (8p) Nạp từ vựng C1/C2.',
      'Đồng Hồ Đếm Giờ Chặng Thời Gian Thực (Stage Stopwatch): Tích hợp bộ đếm giờ riêng từng chặng, chuyển chặng 1-chạm và màn hình vinh danh khi hoàn tất.',
      'Chuỗi Ngày Liên Tục (Sprint Streak Engine): Theo dõi kỷ luật học tập hàng ngày với chuỗi Streak và lưu giữ lịch sử luyện tập bền bỉ.'
    ],
    usageGuide: 'Tại thanh Navbar mục "Luyện Tập" hoặc banner trên trang chủ, bấm vào "Huấn Luyện Viên 30P" để bắt đầu phiên luyện tập nước rút của ngày hôm nay.',
    quickAction: {
      type: 'open_modal',
      target: 'adaptiveSprint',
      label: 'Mở Huấn Luyện Viên 30P'
    }
  },
  {
    id: 'feat-speaking-pacing-bar',
    version: 'v3.2',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'exam_simulation',
    targetSkills: ['speaking'],
    title: 'Thanh Căn Nhịp Độ 2 Phút Speaking Part 2 (Speaking Pacing Bar)',
    shortDesc: 'Bản đồ 4 chặng thời gian vàng (0-30s bối cảnh, 30-75s diễn biến, 75-105s cao trào, 105-120s đúc kết) giúp giữ nhịp nói 1:50 - 2:00 không lo hụt ý hay cháy giờ.',
    icon: 'Clock',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Bản Đồ 4 Chặng Thời Gian Vàng Cambridge: Phân chia 120 giây thành 4 giai đoạn rõ ràng: Khởi động bối cảnh, Chi tiết cốt lõi, Cao trào cảm xúc và Đúc kết bài học.',
      'Gợi Ý Chiến Thuật Thời Gian Thực (Live Coaching Prompts): Tự động hiển thị lời khuyên sư phạm tương ứng với từng giây đang nói để thí sinh luôn làm chủ mạch bài.',
      'Vạch Báo Động Vùng Điểm Fluency: Cảnh báo vùng nguy cơ non giờ (< 1:15 bị kẹt Band 5.0), vùng an toàn (1:15 - 1:45) và vùng chạm đích xuất sắc (1:45 - 2:00 Band 7.5 - 8.5+).',
      'Đếm Ngược 15 Giây Về Đích: Nhịp thở nhấp nháy êm ái nhắc nhở thí sinh kết bài tròn vẹn trước khi Giám khảo ngắt lời.'
    ],
    usageGuide: 'Tại phòng Luyện Nói Speaking hoặc Phòng Thi Giám Khảo, khi chuyển sang Part 2, thanh Pacing Bar sẽ tự động đồng bộ theo thời gian ghi âm của bạn.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'speaking',
      label: 'Vào Phòng Luyện Speaking'
    }
  },
  {
    id: 'feat-distractor-trap-decoder',
    version: 'v3.2',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'ai_evaluation',
    targetSkills: ['reading', 'listening'],
    title: 'Bộ Giải Mã & Bóc Tách Bẫy Khảo Thí Cambridge (Distractor Trap Decoder)',
    shortDesc: 'Tự động nhận diện 6 mẫu hình bẫy kinh điển (False Synonym, Scope Creep NOT GIVEN, Turnaround Pivot...) kèm phân tích tâm lý và chiến thuật phản xạ 3 giây.',
    icon: 'Crosshair',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Giải Mã 6 Archetype Bẫy Khảo Thí: Bẫy Trùng Từ Giả (False Synonym), Bẫy Suy Diễn NOT GIVEN, Bẫy Bẻ Lái 180 Độ Phút Chót (Listening Turnaround), Bẫy Số Liệu & Đơn Vị Nhiễu, Bẫy Từ Tuyệt Đối Hóa và Phủ Định Ẩn.',
      'Bóc Trần Tâm Lý Thí Sinh: Giải thích cặn kẽ vì sao mắt hoặc tai bạn bị thu hút vào đáp án sai thay vì chỉ thông báo đúng/sai đơn thuần.',
      'Chiến Thuật Phản Xạ 3 Giây (3-Second Reflex Rule): Cung cấp bí kíp thực chiến của Giám khảo Cambridge để không bao giờ mắc lại lỗi sai tương tự.',
      'Tự Động 100% Offline & Lưu Sổ Lỗi Sai: Hoạt động tức thời không cần API Key và hỗ trợ lưu 1-chạm vào Sổ Lỗi Sai Cá Nhân để ôn tập định kỳ.'
    ],
    usageGuide: 'Sau khi làm bài Reading hoặc Listening và nộp bài, tại các câu làm sai, hệ thống tự động hiển thị thẻ "Bẫy Khảo Thí Cambridge" với phân tích chi tiết và chiến thuật phản xạ.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'reading',
      label: 'Vào Phòng Luyện Reading'
    }
  },
  {
    id: 'feat-in-situ-lexical-upgrader',
    version: 'v3.2',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'practice_tools',
    targetSkills: ['writing'],
    title: 'Nâng Cấp Từ Vựng Ngữ Cảnh 1-Chạm (In-situ Lexical Upgrader)',
    shortDesc: 'Thay thế tức thì các từ vựng B1/B2 phổ thông và từ lặp trong bài viết thành các collocations C1/C2 học thuật chuẩn Cambridge chỉ với 1 cú nhấp chuột.',
    icon: 'Sparkles',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Nâng Cấp 1-Chạm (1-Click Replace): Bôi đen từ bất kỳ hoặc nhấp vào từ bị cảnh báo lặp từ để hiển thị 3-5 collocations C1/C2 học thuật kèm nghĩa tiếng Việt và câu ví dụ IELTS.',
      'Thay Thế Tức Thì Tại Vị Trí: Tự động hoán đổi từ ngữ ngay trong khung bài viết mà không làm mất con trỏ soạn thảo hay phải sao chép thủ công.',
      'Tích Hợp Cảnh Báo Lặp Từ (Lexical Resource Band 7.0-8.5): Biến toàn bộ từ lặp thành các huy hiệu tương tác để khắc phục ngay điểm yếu từ vựng.',
      'Lưu Nhanh Sổ Tay (1-Click Save to Notebook): Lưu trực tiếp collocation mới vào Sổ Tay Từ Vựng cá nhân kèm nghĩa và ví dụ để ôn tập định kỳ.'
    ],
    usageGuide: 'Trong phòng luyện IELTS Writing, bôi đen từ cần nâng cấp trong bài hoặc nhấp vào các từ trên thanh "Cảnh báo lặp từ", sau đó chọn "Thay từ này" để áp dụng ngay.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Vào Phòng Luyện Writing'
    }
  },
  {
    id: 'feat-minimal-focus-view',
    version: 'v3.1',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'shortcuts_ux',
    targetSkills: ['writing'],
    title: 'Chế Độ Luyện Tập Tinh Giản (Minimal Focus View)',
    shortDesc: 'Chuyển đổi 1-chạm giữa giao diện tập trung tinh giản (Zero Distraction) và Pro Studio, ẩn bớt tải nhận thức và gom gọn các chỉ số phân tích.',
    icon: 'Maximize2',
    shortcut: null,
    updatedAt: '2026-10-02',
    highlights: [
      'Chuyển đổi 1-chạm linh hoạt: Dễ dàng chuyển giữa Minimal View và Pro Studio trên thanh subheader hoặc menu Tiện ích.',
      'Giảm tải nhận thức (Cognitive Declutter): Ẩn tiến độ tuần và gom các chỉ số TTR, GRA, Coherence, Paraphrase vào popover Chỉ Số Phân Tích.',
      'Tập trung tối đa vào kỹ năng viết: Giữ trọn vẹn Đề bài, Khung gõ, Số từ, Đồng hồ và Nút nộp bài.',
      'Ghi nhớ cấu hình tự động: Lưu trạng thái lựa chọn vào bộ nhớ thiết bị, sẵn sàng cho các phiên làm bài tiếp theo.'
    ],
    usageGuide: 'Tại thanh công cụ IELTS Writing, nhấn vào nút "✨ Tinh Giản" trên thanh điều hướng subheader hoặc mở menu Tiện ích để chuyển chế độ.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Vào Phòng Luyện Writing'
    }
  },
  {
    id: 'feat-speaking-filler-tracker',
    version: 'v3.0',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'ai_evaluation',
    targetSkills: ['speaking'],
    title: 'Bộ Đếm Từ Đệm & Sóng Âm Trực Quan (Speaking Fluency Studio)',
    shortDesc: 'Tự động phát hiện và cảnh báo các từ đệm ngập ngừng (uh, um, like, you know) theo tần suất thời gian thực, kết hợp sóng âm đa tầng 60 FPS.',
    icon: 'Radio',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      'Bộ lọc nhận diện filler words thời gian thực: Tự động đếm tần suất ngập ngừng ("uh", "um", "like", "you know", "actually", "basically").',
      'Cảnh báo tiêu chuẩn Cambridge Fluency & Coherence: Báo động ngay nếu tần suất vượt quá 5 từ/phút (nguy cơ tụt xuống Band 5.5).',
      'Cẩm nang thay thế tự nhiên (Buying-Time Alternatives): Gợi ý các cụm từ đệm tự nhiên như "Well, to be perfectly candid...", "That is an intriguing question...".',
      'Sóng âm trực quan (Organic Waveform 60 FPS): Hiển thị biên độ âm thanh thời gian thực giúp học viên luôn kiểm soát âm lượng và trường độ nói.'
    ],
    usageGuide: 'Tại phòng Luyện Nói Speaking hoặc Phòng Thi Giám Khảo, sau khi nói, hệ thống sẽ tự động hiển thị thanh thống kê từ đệm ngay bên dưới transcript.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'speaking',
      label: 'Vào Phòng Luyện Speaking'
    }
  },
  {
    id: 'feat-sentence-structure-heatmap',
    version: 'v3.0',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'ai_evaluation',
    targetSkills: ['writing'],
    title: 'Bản Đồ Nhiệt Cấu Trúc Câu (GRA Sentence Structure Heatmap)',
    shortDesc: 'Phân tích cú pháp thời gian thực tỷ lệ Câu Đơn, Câu Ghép & Câu Phức theo tiêu chí Grammatical Range & Accuracy (GRA) chuẩn Cambridge.',
    icon: 'Layers',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      'Phân loại 3 cấp độ cú pháp: 🟢 Câu Phức (Subordinating / Relative / Inversion), 🔵 Câu Ghép (FANBOYS), 🟡 Câu Đơn (Simple).',
      'Thanh đo nhiệt 3 màu trực quan kèm dự phóng Band GRA: Cảnh báo ngay nếu tỷ lệ câu đơn > 40% (nguy cơ kẹt ở Band 5.5-6.0).',
      'Bộ soi chi tiết từng câu trong bài viết kèm lý giải cấu trúc và gợi ý nâng cấp câu đơn sang câu phức.',
      'Cẩm nang 4 mẫu câu vàng (Mệnh đề nhượng bộ, quan hệ chỉ hệ quả, đảo ngữ, phân từ rút gọn) để bứt phá Band 7.5 - 8.0+ GRA.'
    ],
    usageGuide: 'Tại màn hình Writing, nhấn nút "Cấu Trúc GRA" trên thanh công cụ soạn bài để mở Bản Đồ Nhiệt và xem phân tích thời gian thực.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Mở Phân Tích Cấu Trúc Câu'
    }
  },
  {
    id: 'feat-speaking-dual-engine',
    version: 'v2.8',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'ai_evaluation',
    targetSkills: ['speaking'],
    title: 'Hệ Thống Chấm Điểm Speaking Kép (⚡ Chấm Máy & 🤖 Chấm AI)',
    shortDesc: 'Tùy chọn linh hoạt giữa chấm bằng máy tính siêu tốc 0.02ms (Cambridge Algorithmic Scorer) và chấm bằng Trí Tuệ Nhân Tạo (AI Examiner).',
    icon: 'Zap',
    shortcut: 'Alt + S',
    updatedAt: '2026-09-24',
    highlights: [
      '⚡ Chấm Máy Thuật Toán Cambridge: Phân tích 4 tiêu chí (Fluency, Lexical Resource, Grammatical Accuracy, Pronunciation) dựa trên WPM, độ đa dạng từ vựng TTR, cấu trúc mệnh đề và âm tiết khó trong 0.02ms.',
      '🤖 Chấm AI Chuyên Sâu: Giám khảo AI nhận xét ngữ pháp theo ngữ cảnh, sửa phát âm từng từ và gợi ý diễn đạt band 8.0+.',
      'Cơ chế tự động chuyển đổi phòng hộ (Resilience Fallback): Tự động dùng Chấm Máy khi không có mạng, hết quota hoặc chưa nhập API Key.',
      'Tùy chỉnh động cơ mặc định trong Cài Đặt (⚙️) và hiển thị huy hiệu phương thức (⚡ Máy / 🤖 AI) trong Lịch Sử Thi.'
    ],
    usageGuide: 'Tại phòng Luyện Speaking hoặc Phòng Thi Giám Khảo, sau khi ghi âm bấm nút "⚡ Chấm Máy (Thuật toán)" để nhận điểm tức thì hoặc "🤖 Chấm AI" để xem phân tích chi tiết.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'speaking',
      label: 'Vào Phòng Luyện Speaking'
    }
  },
  {
    id: 'feat-speaking-mock-examiner',
    version: 'v2.8',
    status: 'new',
    badge: 'Mới Ra Mắt',
    category: 'exam_simulation',
    targetSkills: ['speaking'],
    title: 'Phòng Thi Nói Giám Khảo Mô Phỏng Cambridge (Examiner Room)',
    shortDesc: 'Trải nghiệm thi vấn đáp 1:1 trọn vẹn 3 Parts (11-14 phút) với Giám khảo ảo mô phỏng đúng quy trình thi thực tế của British Council / IDP.',
    icon: 'Mic',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      'Part 1: Phỏng vấn 4-5 câu hỏi giới thiệu và sở thích cá nhân, tính giờ phản xạ tự nhiên.',
      'Part 2: Phát thẻ đề (Cue Card), đồng hồ 1 phút chuẩn bị tự động kèm giấy nháp ảo (Notepad) và 2 phút ghi âm liên tục.',
      'Part 3: Thảo luận chuyên sâu 4-5 câu hỏi trừu tượng mang tính học thuật cao.',
      'Nút "Kết Thúc Sớm & Xem Điểm" linh hoạt khi cần nộp bài sớm để chấm điểm tức thì.'
    ],
    usageGuide: 'Vào phân hệ "Speaking" -> Bấm tab "🎓 Phòng Thi Giám Khảo" -> Chọn bộ đề thi mẫu và bấm "Bắt Đầu Thi Thử".',
    quickAction: {
      type: 'navigate_workspace',
      target: 'speaking',
      label: 'Vào Phòng Thi Giám Khảo'
    }
  },
  {
    id: 'feat-mastered-4skills',
    version: 'v2.7',
    status: 'updated',
    badge: 'Nâng Cấp',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'speaking', 'listening'],
    title: 'Hệ Thống Đánh Dấu "Đã Thuộc" (Mastered) Cả 4 Kỹ Năng',
    shortDesc: 'Đánh dấu các đề bài, chủ đề, cue card đã thuần thục để lọc bớt và tập trung thời gian cho những dạng bài còn yếu.',
    icon: 'Award',
    shortcut: null,
    updatedAt: '2026-09-23',
    highlights: [
      'Phủ sóng 4 kỹ năng: Đánh dấu đề Writing, bài đọc Reading, bài nghe Listening và các chủ đề Part 1/2/3 Speaking.',
      'Bộ lọc "Ẩn Đề Đã Thuộc": Giúp danh sách đề luôn tinh gọn, chỉ hiển thị bài chưa làm hoặc cần ôn tập lại.',
      'Tổng hợp tại Trang Cá Nhân (User Profile): Tab "Kho Đã Thuộc" hiển thị chi tiết số lượng và danh mục đề đã master theo từng kỹ năng.',
      'Hỗ trợ chế độ Khách (Guest Mode): Lưu an toàn trên thiết bị và tự động đồng bộ lên Đám Mây khi đăng nhập tài khoản.'
    ],
    usageGuide: 'Nhấn nút "Đã Thuộc" hình chiếc mũ cử nhân (🎓) trên thanh công cụ của đề bài hoặc trong Thư viện đề.',
    quickAction: {
      type: 'open_modal',
      target: 'profile',
      label: 'Xem Đề Đã Thuộc'
    }
  },
  {
    id: 'feat-band-55-60-expansion',
    version: 'v2.6',
    status: 'updated',
    badge: 'Học Thuật',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading', 'speaking'],
    title: 'Mở Rộng Phân Tầng Trình Độ: Dải Điểm Band 5.5 - 6.0',
    shortDesc: 'Hệ sinh thái luyện tập toàn diện cho dải điểm 5.5 - 6.0 giúp học viên xây nền tảng vững chắc và bứt phá lên 6.5+.',
    icon: 'Target',
    shortcut: null,
    updatedAt: '2026-09-22',
    highlights: [
      'Phân loại 4 dải điểm rõ ràng: Toàn bộ (5.5 - 7.5+), Band 5.5-6.0 (Nền tảng), Band 6.0-6.5 (Cốt lõi) và Band 7.0-7.5 (Bứt phá).',
      'Huy hiệu Học thuật mới: Tích hợp thứ hạng "IELTS Foundation Builder (Band 5.5 - 6.0)" tại Trang Cá Nhân.',
      'Bộ bài tập chống mất điểm sơ đẳng: Luyện chính tả hay sai (until, convenient, technology) và cấu trúc câu chống lỗi comma splice.',
      'Sinh đề AI thông minh theo dải điểm: Hỗ trợ sinh từ vựng và ngữ pháp trọng tâm theo đúng mức điểm mong muốn.'
    ],
    usageGuide: 'Mở "Vocab & Lỗi Sai" -> Chọn tab "📗 Band 5.5 - 6.0" hoặc mở "Cẩm Nang Lý Thuyết" để đọc chuyên đề xóa 5 lỗi chí mạng.',
    quickAction: {
      type: 'open_modal',
      target: 'vocabGrammar',
      label: 'Mở Sổ Tay Band 5.5 - 6.0'
    }
  },
  {
    id: 'feat-task1-image-upload',
    version: 'v2.5',
    status: 'hot',
    badge: 'Hot',
    category: 'practice_tools',
    targetSkills: ['writing'],
    title: 'Tải Lên & Dán Trực Tiếp Ảnh Biểu Đồ Writing Task 1 (Ctrl + V)',
    shortDesc: 'Dán trực tiếp ảnh chụp màn hình biểu đồ, bản đồ, quy trình (Win+Shift+S -> Ctrl+V) để giám khảo AI chấm điểm đối chiếu số liệu.',
    icon: 'Image',
    shortcut: 'Ctrl + V',
    updatedAt: '2026-09-20',
    highlights: [
      'Dán ảnh 1 chạm (Ctrl + V): Không cần lưu ảnh ra file máy tính, chụp màn hình là dán được ngay.',
      'Tự động nén thông minh: Tối ưu dung lượng hình ảnh giữ nét cao, lưu trữ bền vững trên Supabase Storage & IndexedDB.',
      'Chế độ soi ảnh chi tiết (Zoom Modal): Phóng to số liệu để người viết dễ quan sát xu hướng khi đang gõ bài.',
      'Vision AI: Giám khảo AI trực quan đọc biểu đồ để chấm Task Achievement cực kỳ chuẩn xác.'
    ],
    usageGuide: 'Vào "Kho Đề Thi" -> Bấm "Nạp Đề Cá Nhân Mới (Task 1)" -> Dán ảnh (Ctrl+V) vào khung tải ảnh đề bài.',
    quickAction: {
      type: 'open_modal',
      target: 'library',
      label: 'Mở Kho Đề Nạp Ảnh'
    }
  },

  // --- NHÓM 2: 4 WORKSPACE PHÒNG THI CHUẨN CDI (COMPUTER-DELIVERED IELTS) ---
  {
    id: 'feat-writing-cdi-workspace',
    version: 'v2.4',
    status: 'core',
    badge: 'Cốt Lõi',
    category: 'exam_simulation',
    targetSkills: ['writing'],
    title: 'Phòng Viết Chuẩn Cambridge CDI & Chế Độ Tập Trung (Focus Mode)',
    shortDesc: 'Không gian soạn thảo mô phỏng 100% giao diện thi máy tính thực tế của IDP/BC với bộ đếm từ tự động và phím tắt thi thật.',
    icon: 'PenTool',
    shortcut: 'Alt + F',
    updatedAt: '2026-09-15',
    highlights: [
      'Giao diện chia đôi màn hình chuẩn CDI: Cột đề bài bên trái, trình soạn thảo chuẩn hóa bên phải.',
      'Chế độ Focus Mode (Alt + F): Ẩn toàn bộ thanh điều hướng để tập trung 100% tinh thần cho bài viết.',
      'Chống gian lận & mất chữ tự động (Auto-Save): Tự động lưu bản nháp mỗi 5 giây vào LocalStorage.',
      'Bộ đếm từ thời gian thực: Tự động cảnh báo khi dưới 150 từ (Task 1) hoặc dưới 250 từ (Task 2).'
    ],
    usageGuide: 'Chuyển sang tab "Writing" trên thanh Navbar. Nhấn Alt + F để bật/tắt chế độ toàn màn hình tập trung.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Vào Phòng Luyện Writing'
    }
  },
  {
    id: 'feat-reading-cdi-workspace',
    version: 'v2.4',
    status: 'core',
    badge: 'Cốt Lõi',
    category: 'exam_simulation',
    targetSkills: ['reading'],
    title: 'Phòng Thi Đọc CDI Trực Quan: Tra Từ & Phá Bẫy Distractor',
    shortDesc: 'Luyện đọc 3 Passages với tính năng Highlight từ vựng, tra nghĩa tức thì, hỗ trợ cả 2 hệ Academic (AC) và General Training (GT).',
    icon: 'BookOpen',
    shortcut: null,
    updatedAt: '2026-09-15',
    highlights: [
      'Chia đôi bài đọc và câu hỏi độc lập: Cuộn mượt mà không bị trôi bài đọc.',
      'Hỗ trợ đầy đủ dạng câu hỏi: True/False/Not Given, Yes/No/Not Given, Matching Headings, Multiple Choice, Summary Completion.',
      'Chấm điểm tự động và giải thích chi tiết: Giải phẫu vị trí bẫy gây nhiễu (Distractor Traps) trong bài đọc.',
      'Bảng quy đổi Band điểm Cambridge chuẩn xác cho cả Academic và General Training.'
    ],
    usageGuide: 'Chọn kỹ năng "Reading" trên Navbar -> Chọn đề bài từ Thư viện và bấm "Bắt Đầu Làm Bài".',
    quickAction: {
      type: 'navigate_workspace',
      target: 'reading',
      label: 'Vào Phòng Luyện Reading'
    }
  },
  {
    id: 'feat-listening-cdi-workspace',
    version: 'v2.4',
    status: 'core',
    badge: 'Cốt Lõi',
    category: 'exam_simulation',
    targetSkills: ['listening'],
    title: 'Phòng Luyện Nghe Đa Tốc Độ & Audioscript Phân Đoạn Thông Minh',
    shortDesc: 'Mô phỏng 4 Sections đề nghe IELTS với trình phát audio chống giật, tua chậm 0.8x-1.5x và audioscript định vị đáp án.',
    icon: 'Headphones',
    shortcut: 'Space (Play/Pause)',
    updatedAt: '2026-09-15',
    highlights: [
      'Công nghệ Audio Chunking: Tải nhanh âm thanh mượt mà không bị cắt tiếng trên mọi đường truyền mạng.',
      'Kiểm soát tốc độ (0.8x - 1.5x): Hỗ trợ luyện nghe từ cơ bản đến nâng cao phản xạ tốc độ cao.',
      'Chấm điểm từ ngữ nghiêm ngặt: Kiểm tra chặt chẽ giới hạn số từ (Word Limit) và chính tả số nhiều/số ít.',
      'Audioscript đối soát: Sau khi nộp bài, xem lại vị trí phát âm đáp án trong bài nghe.'
    ],
    usageGuide: 'Chọn kỹ năng "Listening" trên Navbar -> Chọn bài nghe và nhấn phím Space để bật/tắt audio.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'listening',
      label: 'Vào Phòng Luyện Listening'
    }
  },

  // --- NHÓM 3: CÔNG CỤ TRỢ THỦ AI & KHO BÀI TẬP BỔ TRỢ ---
  {
    id: 'feat-ai-task2-grading',
    version: 'v2.3',
    status: 'core',
    badge: 'Cambridge 4 Tiêu Chí',
    category: 'ai_evaluation',
    targetSkills: ['writing'],
    title: 'Giám Khảo AI Chấm Điểm Writing 4 Tiêu Chí Kèm Radar Chart',
    shortDesc: 'Chấm điểm chi tiết Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Accuracy kèm bài viết mẫu nâng cấp Band 8.5+.',
    icon: 'Award',
    shortcut: 'Ctrl + Enter',
    updatedAt: '2026-09-10',
    highlights: [
      'Biểu đồ mạng nhện (Radar Chart): Trực quan hóa điểm số từng tiêu chí giúp nhận ra ngay điểm nghẽn.',
      'Sửa lỗi từng câu (Inline Corrections): Đối chiếu câu gốc và câu sửa chuẩn học thuật kèm giải thích lỗi sai.',
      'Bài mẫu Band 8.5+ nâng cấp từ ý của bạn: Giúp học collocations đắt giá từ chính bài làm của mình.',
      'Xuất báo cáo kết quả: In hoặc tải file Word (.docx) kết quả chấm điểm chuyên nghiệp.'
    ],
    usageGuide: 'Sau khi viết xong bài trong phòng Writing, nhấn nút "Nộp Bài & Chấm Điểm AI" hoặc nhấn Ctrl + Enter.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Thử Chấm Điểm Writing'
    }
  },
  {
    id: 'feat-ai-generator-pro',
    version: 'v2.2',
    status: 'hot',
    badge: 'AI Pro',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading', 'speaking'],
    title: 'Trình Sinh Đề & Bài Mẫu AI (AI Prompt & Task Generator)',
    shortDesc: 'Sinh không giới hạn đề thi mới bám sát xu hướng ra đề thực tế theo chủ đề tùy chọn (Technology, Environment, Education...).',
    icon: 'Sparkles',
    shortcut: null,
    updatedAt: '2026-09-08',
    highlights: [
      'Sinh đề chuẩn Cambridge: Tùy chỉnh chủ đề, dạng bài (Opinion, Discussion, Process, Map, Cue Cards...).',
      'Sinh kèm bài mẫu Band 8.0+: Đi kèm dàn ý chi tiết và danh sách từ vựng C1-C2 then chốt.',
      'Đóng góp vào cộng đồng: Tùy chọn chia sẻ đề bạn vừa sinh lên Thư Viện Chung chỉ với 1 click.'
    ],
    usageGuide: 'Bấm nút "Sinh Đề (AI)" trên thanh điều hướng hoặc trong Menu Công Cụ để tạo đề thi mới.',
    quickAction: {
      type: 'open_modal',
      target: 'generator',
      label: 'Sinh Đề Mới Bằng AI'
    }
  },
  {
    id: 'feat-idea-matrix',
    version: 'v2.1',
    status: 'stable',
    badge: 'Tư Duy',
    category: 'practice_tools',
    targetSkills: ['writing', 'speaking'],
    title: 'Ma Trận Phát Triển Ý Tưởng (Idea Matrix & Critical Thinking)',
    shortDesc: 'Kho ngân hàng ý tưởng phân loại theo 12 chủ đề lớn giúp xóa bỏ hoàn toàn tình trạng bí ý tưởng khi gặp đề khó.',
    icon: 'Layers',
    shortcut: null,
    updatedAt: '2026-09-05',
    highlights: [
      'Ngân hàng ý tưởng song ngữ: Bao gồm luận điểm thuận, luận điểm chống và ví dụ thực tế minh họa.',
      'Phát triển theo cấu trúc P.E.E.L (Point - Explanation - Example - Link): Tối ưu cho cả Task 2 và Speaking Part 3.',
      'Tìm kiếm ý tưởng nhanh theo từ khóa đề thi.'
    ],
    usageGuide: 'Bấm nút "Ma Trận Ý" trên thanh điều hướng hoặc trong Menu Luyện Tập khi cần gợi ý ý tưởng.',
    quickAction: {
      type: 'open_modal',
      target: 'ideaMatrix',
      label: 'Mở Ma Trận Ý Tưởng'
    }
  },
  {
    id: 'feat-paraphrase-helper',
    version: 'v2.1',
    status: 'stable',
    badge: 'Từ Vựng',
    category: 'practice_tools',
    targetSkills: ['writing', 'speaking', 'reading'],
    title: 'Trợ Thủ Paraphrase Học Thuật C1-C2 (Academic Rewriter)',
    shortDesc: 'Công cụ biến đổi câu văn đa phong cách, gợi ý các cụm từ đồng nghĩa học thuật và cấu trúc câu đảo ngữ nâng band.',
    icon: 'PenTool',
    shortcut: null,
    updatedAt: '2026-09-05',
    highlights: [
      'Gợi ý 3 cấp độ diễn đạt: Tự nhiên (Natural), Học thuật chuẩn (Academic 7.0), Bứt phá chuyên sâu (Advanced 8.0+).',
      'Phân tích ngữ pháp: Giải thích sự thay đổi thì và cấu trúc ngữ pháp giữa câu gốc và câu mới.',
      'Chấm điểm mức độ tương đương ngữ nghĩa để bảo đảm không bị đổi nghĩa gốc của đề.'
    ],
    usageGuide: 'Nhấn vào "Trợ Thủ Paraphrase" trong Menu Công Cụ hoặc bấm vào biểu tượng bút viết trên thanh Sub-header.',
    quickAction: {
      type: 'open_modal',
      target: 'paraphrase',
      label: 'Mở Trợ Thủ Paraphrase'
    }
  },
  {
    id: 'feat-micro-drills-studio',
    version: 'v2.0',
    status: 'stable',
    badge: 'Bài Tập Nhanh',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading', 'speaking', 'listening'],
    title: 'Phòng Luyện Phản Xạ Vi Mô (Micro-Drills Studio)',
    shortDesc: 'Tập hợp các bài tập ngắn 3-5 phút: Phá bẫy True/False/Not Given, Collocation C1-C2, Săn từ nối và Ghép câu phức.',
    icon: 'Puzzle',
    shortcut: null,
    updatedAt: '2026-09-01',
    highlights: [
      'Phòng luyện 4 kỹ năng: Phân loại theo mục tiêu cải thiện cụ thể.',
      'Phản hồi tức thì: Biết ngay đáp án đúng/sai kèm giải thích cặn kẽ sau mỗi câu làm.',
      'Học ngắt nhịp câu dài (Chunking): Rèn luyện tư duy nhận diện chủ ngữ - vị ngữ - bổ ngữ phức tạp.'
    ],
    usageGuide: 'Bấm nút "Phòng Luyện" trên Navbar -> Chọn dạng bài tập bạn muốn làm nhanh trong vài phút.',
    quickAction: {
      type: 'open_modal',
      target: 'drills',
      label: 'Vào Phòng Luyện Micro-Drills'
    }
  },
  {
    id: 'feat-mock-test-vault',
    version: 'v2.0',
    status: 'core',
    badge: 'Thực Chiến',
    category: 'exam_simulation',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Phòng Thi Thử Áp Lực Cao (Mock Test Vault) 60 Phút & Đại Thi Thử',
    shortDesc: 'Mô phỏng áp lực phòng thi thật với đồng hồ đếm ngược liên tục, khóa gợi ý và cấp bảng điểm tổng thể chuẩn Cambridge.',
    icon: 'Clock',
    shortcut: null,
    updatedAt: '2026-09-01',
    highlights: [
      'Thi Thử Writing 60 Phút: Làm bài liên hoàn Task 1 & Task 2 trong điều kiện thời gian ngặt nghèo.',
      'Thi Thử Reading 60 Phút: Đọc trọn vẹn 3 Passages (40 câu), hỗ trợ bốc đề ngẫu nhiên hoặc chọn bộ đề Cambridge.',
      'Đại Thi Thử 4 Kỹ Năng (All-In-One Grand Mock ~2h45p): Dự đoán Bảng Điểm Tổng TRF ước tính.'
    ],
    usageGuide: 'Vào Menu Luyện Tập -> Bấm "Thi Thử 60 Phút" để chọn phân hệ thi mong muốn.',
    quickAction: {
      type: 'open_modal',
      target: 'mockTest',
      label: 'Mở Phòng Thi Thử'
    }
  },

  // --- NHÓM 4: CẨM NANG, LỖI SAI & TÀI LIỆU HỌC TẬP ---
  {
    id: 'feat-theory-compendium',
    version: 'v2.0',
    status: 'stable',
    badge: 'Lý Thuyết',
    category: 'theory_vocab',
    targetSkills: ['writing', 'reading'],
    title: 'Cẩm Nang Lý Thuyết & Chiến Thuật 7 Dạng Task 1 + 5 Dạng Task 2',
    shortDesc: 'Trọn bộ cẩm nang chiến thuật bứt phá điểm số, bộ khung dàn ý chuẩn mực và sổ tay ghi chú cá nhân.',
    icon: 'BookOpen',
    shortcut: null,
    updatedAt: '2026-08-25',
    highlights: [
      'Đầy đủ 7 dạng Task 1: Line, Bar, Pie, Table, Mixed, Process và Map Comparison.',
      'Chiến lược 5 dạng Task 2: Opinion, Discussion, Advantages/Disadvantages, Causes/Solutions, Two-Part.',
      'Sổ tay ghi chú cá nhân (Personal Notes): Cho phép bạn ghi lại mẹo học tập của riêng mình ngay trong cẩm nang.'
    ],
    usageGuide: 'Bấm nút "Lý Thuyết" trên thanh điều hướng hoặc trong Menu Hamburger.',
    quickAction: {
      type: 'open_modal',
      target: 'theory',
      label: 'Mở Cẩm Nang Lý Thuyết'
    }
  },
  {
    id: 'feat-vocab-grammar-bank',
    version: 'v2.0',
    status: 'stable',
    badge: 'Từ Vựng & Ngữ Pháp',
    category: 'theory_vocab',
    targetSkills: ['writing', 'speaking'],
    title: 'Sổ Tay Từ Vựng Học Thuật & Ngữ Pháp Cốt Lõi (Spaced Repetition)',
    shortDesc: 'Kho từ vựng C1-C2 phân theo chủ đề và hệ thống lặp lại ngắt quãng (SM-2 SRS) giúp ghi nhớ từ vựng vĩnh viễn.',
    icon: 'BookOpen',
    shortcut: null,
    updatedAt: '2026-08-25',
    highlights: [
      'Phân chia từ vựng theo dải điểm: Band 5.5-6.0, 6.0-6.5 và 7.0-7.5+.',
      'Thẻ ghi nhớ Flashcards & Collocation Tester: Ôn tập từ vựng chủ động.',
      'Luyện tập theo thuật toán SM-2: Tự động nhắc nhở từ vựng sắp quên.'
    ],
    usageGuide: 'Mở "Vocab & Lỗi Sai" trên thanh điều hướng để tra cứu hoặc ôn tập flashcards.',
    quickAction: {
      type: 'open_modal',
      target: 'vocabGrammar',
      label: 'Mở Sổ Tay Vocab & Ngữ Pháp'
    }
  },
  {
    id: 'feat-mistake-logbook',
    version: 'v2.0',
    status: 'stable',
    badge: 'Khắc Phục Lỗi',
    category: 'theory_vocab',
    targetSkills: ['writing', 'speaking'],
    title: 'Nhật Ký Lỗi Sai Tự Động (Mistake Log & Anti-Pattern Tracker)',
    shortDesc: 'Tự động ghi nhận và gom nhóm các lỗi ngữ pháp, chính tả bạn đã từng mắc phải từ các bài nộp chấm điểm.',
    icon: 'ShieldCheck',
    shortcut: null,
    updatedAt: '2026-08-25',
    highlights: [
      'Gom nhóm lỗi thông minh: Lỗi mạo từ (a/an/the), hòa hợp chủ vị, thì động từ, dấu câu.',
      'Thống kê tần suất mắc lỗi: Giúp học viên nhận biết điểm yếu cố hữu để khắc phục trước kỳ thi thật.'
    ],
    usageGuide: 'Vào Menu Luyện Tập -> Bấm "Nhật Ký Lỗi Sai" để xem danh sách lỗi đã lưu.',
    quickAction: {
      type: 'open_modal',
      target: 'mistakeLog',
      label: 'Mở Nhật Ký Lỗi Sai'
    }
  },
  {
    id: 'feat-diagnostic-test',
    version: 'v2.0',
    status: 'stable',
    badge: 'Đánh Giá Đầu Vào',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Bài Test Chẩn Đoán Trình Độ & Đề Xuất Lộ Trình (Diagnostic Placement)',
    shortDesc: 'Bài kiểm tra ngắn xác định chính xác trình độ hiện tại của bạn và đề xuất kế hoạch học tập tối ưu hóa thời gian.',
    icon: 'Target',
    shortcut: null,
    updatedAt: '2026-08-20',
    highlights: [
      'Chẩn đoán năng lực 4 kỹ năng chỉ trong 15-20 phút.',
      'Dự báo dải điểm hiện tại (Current Band) và khoảng cách tới mục tiêu (Target Band).'
    ],
    usageGuide: 'Bấm vào avatar cá nhân -> Chọn "Làm Bài Test Phân Lớp Đầu Vào".',
    quickAction: {
      type: 'open_modal',
      target: 'diagnostic',
      label: 'Làm Bài Test Phân Lớp'
    }
  },
  {
    id: 'feat-weekly-progress-report',
    version: 'v2.0',
    status: 'stable',
    badge: 'Phân Tích',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Báo Cáo Tiến Độ Học Tập Hàng Tuần (Weekly Analytics Report)',
    shortDesc: 'Tổng kết thời lượng học, số lượng đề đã luyện, biểu đồ biến thiên điểm số và chuỗi ngày học liên tục (Streak).',
    icon: 'BarChart3',
    shortcut: null,
    updatedAt: '2026-08-20',
    highlights: [
      'Biểu đồ tiến độ trực quan: So sánh năng suất giữa các tuần học.',
      'Theo dõi chuỗi Streak: Giữ vững động lực học tập mỗi ngày.',
      'Khuyến nghị trọng tâm cho tuần mới dựa trên kỹ năng còn thấp điểm nhất.'
    ],
    usageGuide: 'Bấm nút "Tiến Độ" trên thanh điều hướng để xem báo cáo học tập tuần này.',
    quickAction: {
      type: 'open_modal',
      target: 'weeklyReport',
      label: 'Xem Báo Cáo Tuần'
    }
  },

  // --- NHÓM 5: HỆ THỐNG, BẢO MẬT & PHÍM TẮT ---
  {
    id: 'feat-byok-security',
    version: 'v2.2',
    status: 'core',
    badge: 'Bảo Mật',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'speaking'],
    title: 'Mô Hình BYOK (Bring Your Own Key) & Quản Lý Đa Mô Hình AI',
    shortDesc: 'Sử dụng API Key cá nhân miễn phí từ các nhà cung cấp AI hàng đầu (Google AI, DeepSeek, OpenAI, Claude). Hỗ trợ đa mô hình và lưu an toàn trên máy.',
    icon: 'ShieldCheck',
    shortcut: null,
    updatedAt: '2026-08-15',
    highlights: [
      'Bảo mật 100% Client-Side: Key chỉ lưu trong trình duyệt của bạn, không gửi qua bất kỳ máy chủ trung gian nào.',
      'Công cụ Kiểm Tra Key (Test Key): Kiểm tra key còn hoạt động và đo tốc độ phản hồi chỉ với 1 click.',
      'Hỗ trợ chế độ Chấm Máy ngoại tuyến: Vẫn học tốt ngay cả khi chưa có Key.'
    ],
    usageGuide: 'Bấm vào nút "API Key" hoặc "Cài Đặt (⚙️)" trên Navbar -> Dán key và bấm "Lưu Cài Đặt".',
    quickAction: {
      type: 'open_modal',
      target: 'settings',
      label: 'Mở Cài Đặt API Key'
    }
  },
  {
    id: 'feat-keyboard-shortcuts-hub',
    version: 'v2.5',
    status: 'stable',
    badge: 'Phím Tắt',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'reading', 'speaking', 'listening'],
    title: 'Hệ Thống Phím Tắt Toàn Cục Tối Ưu Tốc Độ Thao Tác',
    shortDesc: 'Thao tác cực nhanh không cần chuột: Mở trợ giúp (F1), chế độ tập trung (Alt+F), nộp bài (Ctrl+Enter) và phát âm (Space).',
    icon: 'Keyboard',
    shortcut: 'F1 / Alt + H',
    updatedAt: '2026-09-24',
    highlights: [
      'F1 hoặc Alt + H: Mở ngay Trung Tâm Trợ Giúp & Hướng Dẫn Tính Năng này.',
      'Alt + F: Bật/tắt chế độ viết toàn màn hình (Focus Mode).',
      'Ctrl + Enter: Nộp bài và kích hoạt chấm điểm tức thì.',
      'Space: Tạm dừng / tiếp tục phát audio trong phòng luyện nghe.',
      'Ctrl + V: Dán ảnh đề bài trực tiếp cho Task 1.'
    ],
    usageGuide: 'Nhấn F1 tại bất kỳ đâu để xem danh sách phím tắt đầy đủ.',
    quickAction: {
      type: 'open_modal',
      target: 'shortcuts',
      label: 'Xem Danh Sách Phím Tắt'
    }
  },
  {
    id: 'feat-help-center-hub',
    version: 'v2.5',
    status: 'stable',
    badge: 'Trợ Giúp',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'reading', 'speaking', 'listening'],
    title: 'Trung Tâm Trợ Giúp & Tra Cứu Tính Năng Toàn Năng (Help Center)',
    shortDesc: 'Tìm kiếm nhanh mọi tính năng, phím tắt, cẩm nang sử dụng và nhật ký cập nhật hệ thống với phím tắt F1.',
    icon: 'Compass',
    shortcut: 'F1 / Alt + H',
    updatedAt: '2026-09-24',
    highlights: [
      'Tìm kiếm Spotlight thời gian thực theo từ khóa tiếng Việt và tiếng Anh.',
      '1-Click Action Launcher: Mở trực tiếp các công cụ luyện tập từ kết quả tìm kiếm.',
      'Xem nhật ký phiên bản và hướng dẫn chi tiết từng tính năng.'
    ],
    usageGuide: 'Nhấn F1 hoặc bấm biểu tượng Trợ Giúp trên thanh Navbar để mở trung tâm tra cứu.',
    quickAction: {
      type: 'open_modal',
      target: 'featuresGuide',
      label: 'Mở Trung Tâm Trợ Giúp'
    }
  },
  {
    id: 'feat-cdi-display-settings',
    version: 'v3.0',
    status: 'new',
    badge: 'CDI Chuẩn',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Tùy Chỉnh Hiển Thị & Tương Phản Chuẩn Thi CDI (CDI Display)',
    shortDesc: 'Cấu hình cỡ chữ (Standard, Large, Extra Large) và bảng màu tương phản (Đen/Trắng, Trắng/Đen, Xanh/Vàng nhạt) chuẩn phòng thi máy tính IDP/BC.',
    icon: 'Smartphone',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      '3 cấp độ cỡ chữ: Chuẩn (Standard), Lớn (Large), Siêu lớn (Extra Large).',
      '4 chế độ tương phản: Đen/Trắng, Trắng/Đen, Xanh/Vàng nhạt bảo vệ thị lực theo chuẩn CDI Cambridge.',
      'Đồng bộ giao diện trên toàn bộ các kỹ năng phòng thi máy tính.'
    ],
    usageGuide: 'Nhấp vào nút "Màn Hình CDI" trên thanh công cụ hoặc menu để mở giao diện cài đặt.',
    quickAction: {
      type: 'open_modal',
      target: 'cdiDisplay',
      label: 'Mở Cài Đặt Hiển Thị CDI'
    }
  },
  {
    id: 'feat-supabase-cloud-account',
    version: 'v2.0',
    status: 'stable',
    badge: 'Đám Mây',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Tài Khoản Đa Nền Tảng & Đồng Bộ Đám Mây (Supabase Auth)',
    shortDesc: 'Đăng nhập 1-click bằng Google hoặc Email. Tự động đồng bộ lịch sử bài thi, đề tự tạo và từ vựng trên mọi thiết bị.',
    icon: 'Cloud',
    shortcut: null,
    updatedAt: '2026-08-10',
    highlights: [
      'Google 1-Click Login: Tiện lợi, bảo mật cấp doanh nghiệp.',
      'Bảo mật cấp dòng (Row Level Security): Dữ liệu bài làm của bạn được bảo vệ tuyệt đối.',
      'Đồng bộ tức thì: Viết bài trên máy tính và mở lại trên điện thoại dễ dàng.'
    ],
    usageGuide: 'Bấm nút "Tài Khoản" trên thanh điều hướng để đăng nhập.',
    quickAction: {
      type: 'open_modal',
      target: 'auth',
      label: 'Đăng Nhập / Đăng Ký'
    }
  },
  {
    id: 'feat-user-profile-center',
    version: 'v2.7',
    status: 'updated',
    badge: 'Hồ Sơ',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Trung Tâm Hồ Sơ Cá Nhân & Danh Hiệu Học Thuật (User Profile)',
    shortDesc: 'Quản lý thông tin học tập, bảng xếp hạng thứ hạng Cambridge, kho đề đã master và lịch sử điểm số tổng thể.',
    icon: 'Award',
    shortcut: null,
    updatedAt: '2026-09-23',
    highlights: [
      'Thứ hạng học thuật động: Từ "IELTS Foundation Builder" đến "Cambridge Grandmaster".',
      'Kho Đã Thuộc 4 kỹ năng: Xem tổng hợp số đề đã thành thạo.',
      'Lịch sử bài thi chi tiết kèm bảng tiêu chí chấm điểm.'
    ],
    usageGuide: 'Bấm vào ảnh đại diện hoặc tên tài khoản ở góc trên bên phải thanh Navbar.',
    quickAction: {
      type: 'open_modal',
      target: 'profile',
      label: 'Mở Trang Cá Nhân'
    }
  },
  {
    id: 'feat-notebook-notes',
    version: 'v2.0',
    status: 'stable',
    badge: 'Ghi Chú',
    category: 'theory_vocab',
    targetSkills: ['writing', 'speaking'],
    title: 'Sổ Tay Ghi Chú Cá Nhân Thông Minh (Academic Notebook)',
    shortDesc: 'Không gian ghi lại chiến thuật, dàn ý yêu thích và những lưu ý của giáo viên trong suốt quá trình ôn luyện.',
    icon: 'BookOpen',
    shortcut: null,
    updatedAt: '2026-08-15',
    highlights: [
      'Ghi chép nhanh không cần rời phòng luyện thi.',
      'Phân loại ghi chú theo từng dạng bài và từng kỹ năng.'
    ],
    usageGuide: 'Vào Menu Luyện Tập -> Bấm "Sổ Tay Ghi Chú" để mở sổ tay cá nhân.',
    quickAction: {
      type: 'open_modal',
      target: 'notebook',
      label: 'Mở Sổ Tay Ghi Chú'
    }
  },
  {
    id: 'feat-revision-spaced-repetition',
    version: 'v2.2',
    status: 'stable',
    badge: 'Ôn Tập',
    category: 'theory_vocab',
    targetSkills: ['writing', 'reading'],
    title: 'Không Gian Ôn Tập Bài Viết Cũ (Smart Revision & Rewrite Studio)',
    shortDesc: 'Viết lại các bài thi cũ theo gợi ý của AI để đo lường mức độ tiến bộ từ Band 6.0 lên Band 7.5+.',
    icon: 'Layers',
    shortcut: null,
    updatedAt: '2026-08-30',
    highlights: [
      'So sánh trực quan bài viết lần 1 và bài viết viết lại lần 2.',
      'Đo lường tiến bộ chỉ số từ vựng học thuật và độ chính xác ngữ pháp.'
    ],
    usageGuide: 'Trong Lịch Sử Bài Thi -> Bấm vào bài cũ và chọn "Viết Lại Bài Này (Rewrite)".',
    quickAction: {
      type: 'open_modal',
      target: 'revision',
      label: 'Mở Không Gian Ôn Tập'
    }
  },
  {
    id: 'feat-raw-task-ingest',
    version: 'v2.3',
    status: 'stable',
    badge: 'Nạp Đề Nhanh',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading'],
    title: 'Công Cụ Nạp Đề & Bài Mẫu Thô Hàng Loạt (Raw Task Ingest)',
    shortDesc: 'Dán trực tiếp văn bản đề thi hoặc bài mẫu từ tài liệu PDF/Word để hệ thống tự động bóc tách cấu trúc và nạp vào thư viện.',
    icon: 'FileText',
    shortcut: null,
    updatedAt: '2026-09-02',
    highlights: [
      'Tự động phân tích dạng bài: Tách riêng đề bài, biểu đồ, câu hỏi và bài mẫu.',
      'Tiết kiệm 90% thời gian tạo đề so với việc nhập liệu thủ công.'
    ],
    usageGuide: 'Mở Menu Công Cụ -> Chọn "Nạp Đề & Bài Mẫu Thô" -> Dán nội dung và bấm "Bóc Tách Tự Động".',
    quickAction: {
      type: 'open_modal',
      target: 'ingest',
      label: 'Mở Công Cụ Nạp Đề Thô'
    }
  },
  {
    id: 'feat-history-evaluation-vault',
    version: 'v2.8',
    status: 'updated',
    badge: 'Lịch Sử',
    category: 'analytics_profile',
    targetSkills: ['writing', 'speaking', 'reading', 'listening'],
    title: 'Kho Lưu Trữ & Tra Cứu Lịch Sử Bài Làm Đa Kỹ Năng',
    shortDesc: 'Xem lại toàn bộ bài viết, đoạn ghi âm nói, bảng điểm 4 tiêu chí và bộ lọc theo phương thức chấm (⚡ Máy / 🤖 AI).',
    icon: 'Clock',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      'Lưu trữ toàn diện bài làm của cả 4 kỹ năng kèm thời gian chi tiết.',
      'Huy hiệu phân loại phương thức chấm Speaking (⚡ Chấm Máy / 🤖 Chấm AI) giúp dễ dàng đối chiếu.',
      'Xuất bản và in ấn lại bài chấm bất kỳ lúc nào.'
    ],
    usageGuide: 'Bấm vào nút "Lịch Sử" trên thanh điều hướng hoặc trong Menu Cá Nhân.',
    quickAction: {
      type: 'open_modal',
      target: 'history',
      label: 'Xem Lịch Sử Bài Làm'
    }
  },
  {
    id: 'feat-user-feedback-support',
    version: 'v2.0',
    status: 'stable',
    badge: 'Hỗ Trợ',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'reading', 'speaking', 'listening'],
    title: 'Kênh Góp Ý Tính Năng & Hỗ Trợ Kỹ Thuật Trực Tiếp',
    shortDesc: 'Gửi phản hồi đóng góp phát triển tính năng, báo cáo lỗi hoặc liên hệ với ban cố vấn học thuật IELTS Studio.',
    icon: 'Compass',
    shortcut: null,
    updatedAt: '2026-08-01',
    highlights: [
      'Gửi phản hồi nhanh chỉ trong 30 giây.',
      'Đính kèm thông tin chẩn đoán kỹ thuật để đội ngũ xử lý lỗi ngay lập tức.'
    ],
    usageGuide: 'Bấm nút "Góp Ý & Báo Lỗi" ở dưới chân trang hoặc trong Menu Hamburger.',
    quickAction: {
      type: 'open_modal',
      target: 'feedback',
      label: 'Gửi Góp Ý & Phản Hồi'
    }
  },
  {
    id: 'feat-daily-error-prescription',
    version: 'v3.0',
    status: 'new',
    badge: 'Đơn Thuốc Lỗi',
    category: 'practice_tools',
    targetSkills: ['writing', 'speaking'],
    title: 'Đơn Thuốc Sửa Lỗi Sai Mỗi Ngày (Spaced Repetition Micro-Drill)',
    shortDesc: 'Vòng lặp học tập cá nhân hóa 3 phút/ngày: Chuyển hóa lỗi sai thực tế từ bài viết và các bẫy ngữ pháp thường gặp thành câu đố trắc nghiệm phản xạ.',
    icon: 'Pill',
    shortcut: null,
    updatedAt: '2026-09-24',
    highlights: [
      'Cá nhân hóa 100%: Tự động tổng hợp lỗi sai từ lịch sử làm bài viết & nói của bạn.',
      'Bổ sung 5 bẫy ngữ pháp người Việt dễ mất điểm nhất: Cụm giới từ, mạo từ, thì quá khứ, danh từ đếm được/không đếm được, câu điều kiện.',
      'Giải thích chi tiết chuẩn Cambridge: Hiểu rõ nguyên nhân mất điểm và cách viết chuẩn Band 7.5+.',
      'Hoàn toàn ngoại tuyến (100% Offline-First): Luyện tập mọi lúc không cần Internet hay API Key.'
    ],
    usageGuide: 'Vào Toolbar Writing -> Bấm "Tiện Ích Khác" -> Chọn "Đơn Thuốc Sửa Lỗi", hoặc vào Hồ Sơ Cá Nhân để mở.',
    quickAction: {
      type: 'open_modal',
      target: 'prescription',
      label: 'Mở Đơn Thuốc Sửa Lỗi'
    }
  },
  {
    id: 'feat-smart-filters-social-proof',
    title: 'Bộ Lọc Đa Chiều & Đánh Giá Sao Xã Hội (Smart Discovery & Rating)',
    shortDesc: 'Định vị đề thi & bài tập phù hợp trong 3 giây với bộ lọc đa tiêu chí, đánh giá 5 sao tương tác và số lượt làm thực tế.',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    badge: 'Đột Phá 2.0',
    icon: 'Sparkles',
    version: '2.5.0',
    updatedAt: '2026-09-24',
    highlights: [
      'Bộ lọc thông minh 1 chạm (Tất cả, Đánh giá cao 4.8★+, Thịnh hành >500 lượt, Chưa làm, Đã thuộc, Band 7.5+)',
      'Đánh giá sao 5★ tương tác trực tiếp với hiệu ứng micro-bounce và điểm số trung bình tức thì',
      'Đếm số lượt luyện tập tự động (Attempts count) theo thời gian thực chuẩn Social Proof',
      'Sắp xếp đa chiều: Theo rating, mức độ phổ biến, độ khó band điểm và đề mới nhất',
      'Phủ sóng toàn diện: Kho đề Writing/Reading/Listening, Micro-Drills và Luyện Từ Vựng - Ngữ Pháp - Chính Tả'
    ],
    usageGuide: 'Mở Kho Đề Thi, Phòng Micro-Drills hoặc Luyện Từ Vựng/Ngữ Pháp. Chọn các chip lọc nhanh hoặc dùng ô tìm kiếm tức thì. Bấm vào các ngôi sao trên thẻ để chấm điểm hoặc tham khảo số lượt học viên đã luyện.',
    quickAction: {
      type: 'open_modal',
      target: 'library',
      label: 'Mở Thư Viện Đề Thi'
    }
  },
  {
    id: 'feat-trf-simulator',
    version: 'v4.0',
    status: 'new',
    badge: 'Chứng Chỉ TRF',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Phiếu Điểm IELTS TRF Simulator Chuẩn Khảo Thí (Test Report Form PDF)',
    shortDesc: 'Mô phỏng phiếu điểm chính thức của British Council / IDP / Cambridge với thuật toán làm tròn Overall Band chuẩn xác, mã xác thực QR và xuất PDF.',
    icon: 'Award',
    shortcut: null,
    updatedAt: '2026-09-25',
    highlights: [
      'Bảng điểm 4 kỹ năng Listening, Reading, Writing, Speaking và Overall Band chuẩn khảo thí.',
      'Thuật toán làm tròn Cambridge: .25 lên .5, .75 lên 1.0 và quy đổi cấp độ CEFR (B2, C1, C2).',
      'Mã bảo mật xác thực (Validation Code), dấu mộc khảo thí và watermark chìm bảo vệ chứng chỉ.',
      'In hoặc xuất file PDF độ phân giải cao A4 chuẩn mực trong 1 click.'
    ],
    usageGuide: 'Vào Tab "🏆 Bảng Điểm TRF 4 Kỹ Năng" trong Phòng Thi Thử (Mock Test Vault) -> Bấm "Xem & Tải Phiếu Điểm (PDF)".',
    quickAction: {
      type: 'open_modal',
      target: 'trfSimulator',
      label: 'Mở Bảng Điểm TRF'
    }
  },
  {
    id: 'feat-growth-analytics',
    version: 'v4.0',
    status: 'new',
    badge: 'Dự Báo ETA',
    category: 'analytics_profile',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Bảng Phân Tích Tăng Trưởng & Dự Báo Ngày Đạt Band Mục Tiêu (Growth Analytics)',
    shortDesc: 'Dự báo ngày cán đích Target Band dựa trên định mức khảo thí Cambridge (~120h luyện tập chủ động / 0.5 band) và phân tích điểm nghẽn 4 kỹ năng.',
    icon: 'TrendingUp',
    shortcut: null,
    updatedAt: '2026-09-25',
    highlights: [
      'Dự báo ngày hoàn thành mục tiêu (Target Band ETA) theo cường độ học hàng tuần linh hoạt.',
      'Phát hiện điểm nghẽn ưu tiên số 1 (Bottleneck Skill Gap) đang kéo tụt Overall Band.',
      'Định mức giờ luyện tập cần thiết theo chuẩn thống kê Cambridge Assessment.',
      'Đưa ra lời khuyên sư phạm chiến lược cho từng kỹ năng để bứt phá band điểm nhanh nhất.'
    ],
    usageGuide: 'Mở Hồ Sơ Cá Nhân hoặc Help Center -> Bấm "Dự Báo Ngày Cán Đích".',
    quickAction: {
      type: 'open_modal',
      target: 'growthAnalytics',
      label: 'Xem Dự Báo Tăng Trưởng'
    }
  },
  {
    id: 'feat-smart-recommendation-engine',
    version: 'v4.5',
    status: 'new',
    badge: 'Định Hướng AI',
    category: 'practice_tools',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Thẻ Gợi Ý Bài Tập Thông Minh Hàng Ngày (Smart Daily Recommendation)',
    shortDesc: 'Tự động phân tích lịch sử bài làm, sổ lỗi sai và mục tiêu điểm để đề xuất bài luyện trọng tâm trong ngày, chống trì hoãn học tập và cân bằng kỹ năng.',
    icon: 'Compass',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Phân tích tự động tỷ lệ Task 1 vs Task 2 để đề xuất bài luyện cân bằng 33% và 66% điểm số.',
      'Nhận diện lỗi sai ngữ pháp/từ vựng trong sổ tay để kích hoạt Đơn thuốc sửa lỗi SRS 3 phút.',
      'Gợi ý bài luyện phản xạ Micro-Drills và bổ sung Collocations theo mục tiêu Band điểm.',
      'Hỗ trợ chế độ thu gọn 1 dòng (Compact) và chu kỳ chuyển đổi "Đổi gợi ý khác" linh hoạt.'
    ],
    usageGuide: 'Thẻ gợi ý xuất hiện ở đầu Workspace luyện viết. Bấm "Luyện ngay" để kích hoạt đề thi hoặc công cụ được gợi ý.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Xem Gợi Ý Bài Luyện'
    }
  },
  {
    id: 'feat-dark-mode-theme',
    version: 'v4.5',
    status: 'new',
    badge: 'Theme Sang Trọng',
    category: 'shortcuts_ux',
    targetSkills: ['writing', 'reading', 'listening', 'speaking'],
    title: 'Chế Độ Giao Diện Tối Toàn Diện (Website-Wide Dark Mode)',
    shortDesc: 'Bảo vệ mắt học viên khi luyện đề vào ban đêm, giao diện Dark-Tech sang trọng cho toàn bộ 4 kỹ năng, thanh điều hướng và cửa sổ chức năng.',
    icon: 'Moon',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Chuyển đổi 1-chạm giữa Light Mode và Dark Mode ngay trên thanh Navbar hoặc menu Mobile.',
      'Bảo vệ mắt, chống mỏi điều tiết khi làm bài thi thử kéo dài vào ban đêm.',
      'Tự động lưu cấu hình người dùng vào LocalStorage và đồng bộ tức thời mọi cửa sổ.',
      'Tối ưu độ tương phản văn bản chuẩn học thuật, bảo toàn màu sắc trực quan của các badge và biểu đồ.'
    ],
    usageGuide: 'Nhấn vào biểu tượng Mặt Trăng / Mặt Trời trên Navbar trên cùng hoặc vào Cài Đặt Hệ Thống -> Chế Độ Giao Diện.',
    quickAction: {
      type: 'open_modal',
      target: 'settings',
      label: 'Cài Đặt Giao Diện'
    }
  },
  {
    id: 'feat-peel-argument-checker',
    version: 'v4.6',
    status: 'new',
    badge: 'Chuẩn TR & CC 7.0+',
    category: 'ai_evaluation',
    targetSkills: ['writing'],
    title: 'Công Cụ Kiểm Định Chuỗi Lập Luận PEEL (PEEL Argument Coherence Checker)',
    shortDesc: 'Kiểm định cấu trúc đoạn thân bài Task 2 theo chuẩn Cambridge: Point ➔ Explanation ➔ Evidence ➔ Link, phát hiện nhận định thiếu căn cứ và đề xuất bản mẫu Band 8.5+.',
    icon: 'Layers',
    shortcut: null,
    updatedAt: '2026-10-04',
    highlights: [
      'Giải phẫu chức năng 4 thành phần kinh điển: P (Luận điểm), E (Cơ chế giải thích), E (Dẫn chứng thực tế), L (Móc nối hệ quả).',
      'Đo lường Điểm Hoàn Thiện PEEL (0 - 100%) và ước lượng Band điểm Task Response / Coherence & Cohesion tức thì.',
      'Cảnh báo thông minh các nhận định thiếu căn cứ (Unsupported Claims) và ví dụ mang tính cá nhân hoá.',
      'Đề xuất đoạn văn mẫu viết lại hoàn chỉnh Band 8.5+ nâng tầm từ ý tưởng gốc của học viên kèm nút sao chép 1-chạm.'
    ],
    usageGuide: 'Tại màn hình Luyện viết Task 2, nhấn nút "Check Đoạn PEEL (AI)" ở cột Đề bài hoặc mở modal "Lập Luận Task 2" trong trình soạn thảo.',
    quickAction: {
      type: 'navigate_workspace',
      target: 'writing',
      label: 'Mở Phòng Viết Task 2'
    }
  }
];

// --- CÁC HÀM TIỆN ÍCH TRUY VẤN VÀ TÌM KIẾM (HIGH-PERFORMANCE REGISTRY HELPERS) ---

/**
 * Lấy toàn bộ danh sách tính năng
 */
export function getAllFeatures() {
  return FEATURE_REGISTRY;
}

/**
 * Tìm tính năng theo ID
 */
export function getFeatureById(id) {
  return FEATURE_REGISTRY.find(f => f.id === id) || null;
}

/**
 * Tìm kiếm tính năng siêu tốc (Instant Spotlight Search)
 * Tìm kiếm theo từ khóa tiếng Việt (không dấu & có dấu), tiếng Anh, phím tắt hoặc kỹ năng.
 */
export function searchFeatures(query, options = {}) {
  const { category = 'all', skill = 'all' } = options;
  const cleanQuery = (query || '').trim().toLowerCase();

  return FEATURE_REGISTRY.filter(feature => {
    // 1. Lọc theo Danh mục
    if (category !== 'all' && feature.category !== category) {
      return false;
    }

    // 2. Lọc theo Kỹ năng
    if (skill !== 'all') {
      if (!feature.targetSkills || !feature.targetSkills.includes(skill)) {
        return false;
      }
    }

    // 3. Nếu không có từ khóa tìm kiếm -> thỏa mãn
    if (!cleanQuery) return true;

    // 4. Tìm kiếm từ khóa trong các trường siêu dữ liệu (Hỗ trợ song ngữ Tiếng Việt & Tiếng Anh)
    const loc = FEATURE_LOCALIZATION_EN[feature.id];
    const titleMatch = feature.title?.toLowerCase().includes(cleanQuery) || loc?.title?.toLowerCase().includes(cleanQuery);
    const descMatch = feature.shortDesc?.toLowerCase().includes(cleanQuery) || loc?.shortDesc?.toLowerCase().includes(cleanQuery);
    const badgeMatch = feature.badge?.toLowerCase().includes(cleanQuery) || loc?.badge?.toLowerCase().includes(cleanQuery);
    const shortcutMatch = feature.shortcut?.toLowerCase().includes(cleanQuery);
    const highlightsMatch = feature.highlights?.some(h => h.toLowerCase().includes(cleanQuery)) || loc?.highlights?.some(h => h.toLowerCase().includes(cleanQuery));
    const usageMatch = feature.usageGuide?.toLowerCase().includes(cleanQuery) || loc?.usageGuide?.toLowerCase().includes(cleanQuery);
    const skillMatch = feature.targetSkills?.some(s => s.toLowerCase().includes(cleanQuery));

    return Boolean(
      titleMatch || 
      descMatch || 
      badgeMatch || 
      shortcutMatch || 
      highlightsMatch || 
      usageMatch || 
      skillMatch
    );
  });
}

/**
 * Lấy danh sách tính năng theo kỹ năng cụ thể
 */
export function getFeaturesBySkill(skillId) {
  if (!skillId || skillId === 'all') return FEATURE_REGISTRY;
  return FEATURE_REGISTRY.filter(f => f.targetSkills && f.targetSkills.includes(skillId));
}

/**
 * Lấy danh sách tính năng theo chuyên đề/danh mục cụ thể
 */
export function getFeaturesByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') return FEATURE_REGISTRY;
  return FEATURE_REGISTRY.filter(f => f.category === categoryId);
}

/**
 * Lấy danh sách tính năng mới nhất để làm Nhật ký cập nhật (Changelog)
 * Sắp xếp giảm dần theo ngày cập nhật updatedAt
 */
export function getRecentChangelog(limit = 10) {
  return FEATURE_REGISTRY
    .toSorted((a, b) => new Date(b.updatedAt || '2026-01-01') - new Date(a.updatedAt || '2026-01-01'))
    .slice(0, limit);
}

/**
 * Nhận diện tính năng gợi ý theo ngữ cảnh màn hình hiện tại (Context-Aware Recommendation)
 * @param {string} currentSkill - 'writing' | 'reading' | 'speaking' | 'listening'
 * @returns {Array} Danh sách tính năng ưu tiên hàng đầu cho ngữ cảnh đó
 */
export function getContextualFeatures(currentSkill) {
  if (!currentSkill) return FEATURE_REGISTRY;
  return FEATURE_REGISTRY.filter(f => f.targetSkills && f.targetSkills.includes(currentSkill));
}

/**
 * Bộ điều phối hành động 1-Click Action Launcher
 * Nhận action từ tính năng và thực thi mở modal hoặc chuyển workspace
 * @param {object} quickAction - { type: 'open_modal' | 'navigate_workspace', target: string }
 * @param {object} handlers - { openModal: Function, switchSkill: Function, closeModal: Function }
 */
export function dispatchFeatureAction(quickAction, handlers = {}) {
  if (!quickAction || !quickAction.target) return false;

  const { type, target } = quickAction;
  const { openModal, switchSkill, closeModal } = handlers;

  // Đóng modal Help nếu được cung cấp
  if (typeof closeModal === 'function') {
    closeModal();
  }

  if (type === 'navigate_workspace' && typeof switchSkill === 'function') {
    switchSkill(target);
    return true;
  }

  if (type === 'open_modal' && typeof openModal === 'function') {
    openModal(target);
    return true;
  }

  return false;
}

import {
  GITBOOK_CATEGORY_SLUGS,
  getGitBookBaseUrl,
  GITBOOK_DOCS_BASE_URL,
  GITBOOK_FEATURES_BASE_URL
} from './gitbookConfig.js';

export {
  GITBOOK_CATEGORY_SLUGS,
  getGitBookBaseUrl,
  GITBOOK_DOCS_BASE_URL,
  GITBOOK_FEATURES_BASE_URL
};

/**
 * Sinh đường dẫn GitBook Deep Link chính xác theo danh mục hoặc tính năng cụ thể
 * @param {string|object} featureOrCategory - ID danh mục hoặc đối tượng feature
 * @param {string} [featureId] - ID của tính năng để tạo anchor link #feat-id
 * @returns {string} URL GitBook đầy đủ
 */
export function getFeatureGitBookUrl(featureOrCategory, featureId = null) {
  const featuresBase = `${getGitBookBaseUrl()}/huong-dan-su-dung-and-tinh-nang-he-thong`;

  if (!featureOrCategory || featureOrCategory === 'all') {
    return `${featuresBase}/features`;
  }

  // Nếu là đối tượng feature
  if (typeof featureOrCategory === 'object') {
    const category = featureOrCategory.category;
    const slug = GITBOOK_CATEGORY_SLUGS[category];
    const anchor = featureOrCategory.id ? `#${featureOrCategory.id}` : '';
    return slug ? `${featuresBase}/${slug}${anchor}` : `${featuresBase}/features`;
  }

  // Nếu là category string
  const slug = GITBOOK_CATEGORY_SLUGS[featureOrCategory];
  const anchor = featureId ? `#${featureId}` : '';
  return slug ? `${featuresBase}/${slug}${anchor}` : `${featuresBase}/features`;
}
