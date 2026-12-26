# 🚀 Trung Tâm Hướng Dẫn & Tính Năng Nền Tảng (Feature Matrix)

> **Cập nhật tự động**: Trang tài liệu này được đồng bộ trực tiếp từ Codebase (`src/core/featureRegistry.js`).  
> **Tổng số tính năng hiện có**: **53 tính năng chuyên sâu** | **Phiên bản mới nhất**: `v3.5 (2026 Edition)`  
> 📄 **Hồ sơ toàn cảnh dự án & Cách vận hành**: [Xem Hồ Sơ Dự Án & Kiến Trúc Vận Hành (Project Whitepaper) ↗](../project-whitepaper.md)

---

## 📌 Tổng Quan Hệ Sinh Thái IELTS Practice

Hệ thống **IELTS Practice Vietnamese** được thiết kế theo tiêu chuẩn phòng thi máy tính **Computer-Delivered IELTS (CDI)** của Cambridge, IDP và British Council. Toàn bộ nền tảng vận hành trên kiến trúc **Local-First**, bảo vệ quyền riêng tư người học và hỗ trợ chấm điểm linh hoạt (kết hợp chấm máy siêu tốc 0.02ms và Giám khảo Trí tuệ Nhân tạo).

### 📊 Thống Kê Phân Hệ & Tính Năng

| Chuyên Mục Tính Năng | Số Lượng | Trạng Thái Nổi Bật | Xem Tài Liệu |
| :--- | :---: | :--- | :--- |
| 🤖 **Phân Hệ AI** | **6** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](ai-evaluation.md) |
| 🛠️ **Kho Đề Thi** | **20** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](practice-tools.md) |
| ⏱️ **Phòng Thi Thử Chuẩn CDI** | **6** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](exam-simulation.md) |
| 📖 **Cẩm Nang Lý Thuyết** | **6** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](theory-vocab.md) |
| 📊 **Theo Dõi Tiến Độ, Hồ Sơ Cá Nhân** | **8** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](analytics-profile.md) |
| ⌨️ **Giao Diện Tập Trung** | **7** tính năng | Đầy đủ hướng dẫn & mẹo thi | [Xem chi tiết ↗](shortcuts-ux.md) |

---

## ⚡ Bảng Tra Cứu Phím Tắt Thi Máy Chuẩn Quốc Tế

Hệ thống tích hợp toàn bộ các phím tắt tiêu chuẩn quốc tế giúp bạn thao tác với tốc độ tối đa trong phòng thi máy:

| Phím Tắt | Chức Năng | Tính Năng Liên Kết |
| :--- | :--- | :--- |
| `Alt + Z` | Phòng Ngữ Pháp Toàn Màn Hình 4 Trụ Cột (/grammar) | [Chi tiết ↗](theory-vocab.md#feat-grammar-studio) |
| `Alt + S` | Hệ Thống Chấm Điểm Speaking Kép (⚡ Chấm Máy & 🤖 Chấm AI) | [Chi tiết ↗](ai-evaluation.md#feat-speaking-dual-engine) |
| `Ctrl + V` | Tải Lên & Dán Trực Tiếp Ảnh Biểu Đồ Writing Task 1 (Ctrl + V) | [Chi tiết ↗](practice-tools.md#feat-task1-image-upload) |
| `Alt + F` | Phòng Viết Chuẩn Cambridge CDI & Chế Độ Tập Trung (Focus Mode) | [Chi tiết ↗](exam-simulation.md#feat-writing-cdi-workspace) |
| `Space (Play/Pause)` | Phòng Luyện Nghe Đa Tốc Độ & Audioscript Phân Đoạn Thông Minh | [Chi tiết ↗](exam-simulation.md#feat-listening-cdi-workspace) |
| `Ctrl + Enter` | Giám Khảo AI Chấm Điểm Writing 4 Tiêu Chí Kèm Radar Chart | [Chi tiết ↗](ai-evaluation.md#feat-ai-task2-grading) |
| `F1 / Alt + H` | Hệ Thống Phím Tắt Toàn Cục Tối Ưu Tốc Độ Thao Tác | [Chi tiết ↗](shortcuts-ux.md#feat-keyboard-shortcuts-hub) |
| `F1 / Alt + H` | Trung Tâm Trợ Giúp & Tra Cứu Tính Năng Toàn Năng (Help Center) | [Chi tiết ↗](shortcuts-ux.md#feat-help-center-hub) |

---

## 🌟 Các Tính Năng Mới Cập Nhật (Release 2026)

Dưới đây là các tính năng học thuật mới nhất được nâng cấp trên hệ thống:

### ✦ [Phòng Ngữ Pháp Toàn Màn Hình 4 Trụ Cột (/grammar)](theory-vocab.md#feat-grammar-studio)
- **Phiên bản**: `v4.2` | **Kỹ năng**: **Writing** • **Speaking** • **Reading**
- **Tóm tắt**: Nền tảng làm chủ ngữ pháp IELTS toàn màn hình tại /grammar với 4 phân hệ tích hợp: Giáo trình 45 bài chuẩn Cambridge (100% có MCQ + Lab chấm dấu hiệu công thức), Phòng khám 26 lỗi kinh điển, Kiểm tra Band GRA 10 câu, Hàng đợi Ôn bài sai và Cẩm nang A1–A7 liên kết 2 chiều.
- **Cách dùng nhanh**: Mở menu "Công cụ" trên thanh điều hướng và chọn "Phòng Ngữ Pháp Chuyên Sâu (/grammar)" hoặc truy cập trực tiếp /grammar.

### ✦ [Phòng Chép Chính Tả Chủ Động (Dictation Studio)](practice-tools.md#feat-dictation-studio)
- **Phiên bản**: `v4.0` | **Kỹ năng**: **Listening** • **Writing** • **Speaking**
- **Tóm tắt**: Phòng luyện nghe chép chính tả từng câu chuyên sâu với chấm điểm đối chiếu từng từ (diff highlighter), phát lặp đoạn tức thì, điều chỉnh tốc độ 0.7x–1.3x và lưu từ nghe sót vào Sổ Tay Từ Vựng.
- **Cách dùng nhanh**: Mở từ thanh điều hướng hoặc trung tâm luyện tập để vào Dictation Studio và luyện nghe chép từng câu.

### ✦ [Thư Viện Review Sách Kinh Điển Đa Trình Độ (/book-review)](practice-tools.md#feat-book-review-studio)
- **Phiên bản**: `v4.0` | **Kỹ năng**: **Reading** • **Listening** • **Writing** • **Speaking**
- **Tóm tắt**: Kho bình luận và tóm tắt chuyên sâu 42 cuốn sách kinh điển toàn cầu (Kinh tế, Tâm lý học, Triết học, Khoa học, Lãnh đạo, Văn học), hỗ trợ chuyển đổi 6 cấp độ CEFR (A1, A2, B1, B2, C1–C2), chế độ So Sánh Song Song (Compare Mode), giọng đọc Neural khớp từng từ và chấm tự luận AI.
- **Cách dùng nhanh**: Mở menu "Review" trên thanh Navbar và chọn "Review Sách (/book-review)" hoặc truy cập trực tiếp đường dẫn /book-review.

### ✦ [Thư Viện Review Phim Đạt Giải Quốc Tế (/movie-review)](practice-tools.md#feat-movie-review-studio)
- **Phiên bản**: `v3.9` | **Kỹ năng**: **Reading** • **Listening** • **Writing** • **Speaking**
- **Tóm tắt**: Chuyên mục phân tích chuyên sâu 20 kiệt tác điện ảnh đoạt giải Oscar, Cành Cọ Vàng Cannes, Sư Tử Vàng Venice, Gấu Vàng Berlin & BAFTA phân cấp đầy đủ từ A1, A2, B1, B2 đến C1–C2, kèm giọng đọc Neural khớp từng từ, từ vựng lưu 1 chạm, trắc nghiệm dẫn chứng và tự luận chấm bởi Gemini AI.
- **Cách dùng nhanh**: Mở menu "Review" trên thanh Navbar và chọn "Review Phim Đạt Giải Quốc Tế (/movie-review)" hoặc truy cập trực tiếp đường dẫn /movie-review.

### ✦ [Phòng Luyện Diễn Thuyết & Teleprompter YouTube (/speech)](practice-tools.md#feat-speech-oratory-studio)
- **Phiên bản**: `v3.8` | **Kỹ năng**: **Speaking** • **Listening**
- **Tóm tắt**: Studio toàn màn hình luyện diễn thuyết miễn phí qua 100 bài nói kinh điển trên YouTube (TED Talks, Diễn văn tốt nghiệp, Keynote, Hùng biện) với 100% transcript tự chạy đuổi (Teleprompter), ký hiệu ngắt nhịp (/ và //), lên xuống giọng (↗ ↘) và nối âm.
- **Cách dùng nhanh**: Mở menu "Shadowing" trên thanh Navbar hoặc bấm nút "/speech" trong phòng Speech Shadowing để truy cập trực tiếp đường dẫn /speech.

### ✦ [Phòng Luyện Nghe Nhạc & Chép Lời Tiếng Anh (/music-listening)](practice-tools.md#feat-music-listening-studio)
- **Phiên bản**: `v3.7` | **Kỹ năng**: **Listening** • **Speaking**
- **Tóm tắt**: Rèn luyện phản xạ nghe nối âm (Connected Speech) qua 12 bài hát tiếng Anh thuộc 6 thể loại trên Cloudflare R2 với 4 chế độ chép lời: Chép nguyên bài, Trống nguyên câu, Điền từ trống và Kết hợp cả câu & từ.
- **Cách dùng nhanh**: Mở menu "Công Cụ" trên thanh Navbar và chọn "Luyện Nghe Nhạc & Chép Lời" hoặc truy cập trực tiếp đường dẫn /music-listening.

### ✦ [Phòng Luyện Hội Thoại & Speech Shadowing (/conversation)](practice-tools.md#feat-conversation-studio)
- **Phiên bản**: `v3.6` | **Kỹ năng**: **Speaking** • **Listening**
- **Tóm tắt**: Tích hợp 2 chế độ: (1) Hội Thoại Đối Đáp thay phiên và (2) Speech Shadowing bài mẫu Speaking Part 1/2/3 — máy đọc trước từng câu hoặc từng đoạn theo mạch bài, bạn lặp lại đạt chuẩn tối thiểu (mặc định 75%) mới mở khóa phần tiếp theo.
- **Cách dùng nhanh**: Mở menu "Công Cụ" trên thanh Navbar và chọn "Luyện Hội Thoại Đối Đáp" hoặc truy cập trực tiếp đường dẫn /conversation.

### ✦ [Phòng Luyện Phát Âm & Ngữ Điệu Chuẩn Cambridge (/pronunciation)](practice-tools.md#feat-pronunciation-studio)
- **Phiên bản**: `v3.5` | **Kỹ năng**: **Speaking** • **Listening**
- **Tóm tắt**: Rèn luyện phát âm 3 cấp độ (Từ đơn học thuật, Cụm từ nối âm & Câu hoàn chỉnh), chẩn đoán độ chuẩn xác từng từ qua Micro và tích lũy Điểm Kinh Nghiệm (XP) thăng cấp.
- **Cách dùng nhanh**: Truy cập menu "Công Cụ" trên thanh Navbar và chọn "Luyện Phát Âm & Ngữ Điệu" hoặc mở trực tiếp đường dẫn /pronunciation.

### ✦ [Trung Tâm Khởi Động Cho Người Mới Bắt Đầu (Beginner Foundation Hub)](practice-tools.md#feat-beginner-foundation-hub)
- **Phiên bản**: `v3.4` | **Kỹ năng**: **Writing** • **Speaking** • **Reading** • **Listening**
- **Tóm tắt**: Lộ trình 4 bước không áp lực dành riêng cho người mất gốc hoặc mới làm quen IELTS: Chơi game 90s nạp từ, luyện câu đơn 3 phút, giải thích thuật ngữ siêu dễ hiểu.
- **Cách dùng nhanh**: Bấm vào nút "🌱 Người Mới" trên thanh Navbar hoặc thẻ "Bắt Đầu Từ Đây" trong menu để mở hướng dẫn lộ trình bất cứ lúc nào.

### ✦ [Huấn Luyện Viên Cá Nhân Hóa (Adaptive 30-Min Sprint Coach)](practice-tools.md#feat-adaptive-30min-sprint)
- **Phiên bản**: `v3.3` | **Kỹ năng**: **Writing** • **Speaking** • **Reading** • **Listening**
- **Tóm tắt**: Chu trình 30 phút luyện tập nước rút 3 chặng thông minh, tự động chẩn đoán điểm nghẽn học viên (Ngữ pháp, Phản xạ Speaking, Lập luận Writing) để bứt phá Band điểm mỗi ngày.
- **Cách dùng nhanh**: Tại thanh Navbar mục "Luyện Tập" hoặc banner trên trang chủ, bấm vào "Huấn Luyện Viên 30P" để bắt đầu phiên luyện tập nước rút của ngày hôm nay.

### ✦ [Thanh Căn Nhịp Độ 2 Phút Speaking Part 2 (Speaking Pacing Bar)](exam-simulation.md#feat-speaking-pacing-bar)
- **Phiên bản**: `v3.2` | **Kỹ năng**: **Speaking**
- **Tóm tắt**: Bản đồ 4 chặng thời gian vàng (0-30s bối cảnh, 30-75s diễn biến, 75-105s cao trào, 105-120s đúc kết) giúp giữ nhịp nói 1:50 - 2:00 không lo hụt ý hay cháy giờ.
- **Cách dùng nhanh**: Tại phòng Luyện Nói Speaking hoặc Phòng Thi Giám Khảo, khi chuyển sang Part 2, thanh Pacing Bar sẽ tự động đồng bộ theo thời gian ghi âm của bạn.

### ✦ [Bộ Giải Mã & Bóc Tách Bẫy Khảo Thí Cambridge (Distractor Trap Decoder)](ai-evaluation.md#feat-distractor-trap-decoder)
- **Phiên bản**: `v3.2` | **Kỹ năng**: **Reading** • **Listening**
- **Tóm tắt**: Tự động nhận diện 6 mẫu hình bẫy kinh điển (False Synonym, Scope Creep NOT GIVEN, Turnaround Pivot...) kèm phân tích tâm lý và chiến thuật phản xạ 3 giây.
- **Cách dùng nhanh**: Sau khi làm bài Reading hoặc Listening và nộp bài, tại các câu làm sai, hệ thống tự động hiển thị thẻ "Bẫy Khảo Thí Cambridge" với phân tích chi tiết và chiến thuật phản xạ.

### ✦ [Nâng Cấp Từ Vựng Ngữ Cảnh 1-Chạm (In-situ Lexical Upgrader)](practice-tools.md#feat-in-situ-lexical-upgrader)
- **Phiên bản**: `v3.2` | **Kỹ năng**: **Writing**
- **Tóm tắt**: Thay thế tức thì các từ vựng B1/B2 phổ thông và từ lặp trong bài viết thành các collocations C1/C2 học thuật chuẩn Cambridge chỉ với 1 cú nhấp chuột.
- **Cách dùng nhanh**: Trong phòng luyện IELTS Writing, bôi đen từ cần nâng cấp trong bài hoặc nhấp vào các từ trên thanh "Cảnh báo lặp từ", sau đó chọn "Thay từ này" để áp dụng ngay.

### ✦ [Chế Độ Luyện Tập Tinh Giản (Minimal Focus View)](shortcuts-ux.md#feat-minimal-focus-view)
- **Phiên bản**: `v3.1` | **Kỹ năng**: **Writing**
- **Tóm tắt**: Chuyển đổi 1-chạm giữa giao diện tập trung tinh giản (Zero Distraction) và Pro Studio, ẩn bớt tải nhận thức và gom gọn các chỉ số phân tích.
- **Cách dùng nhanh**: Tại thanh công cụ IELTS Writing, nhấn vào nút "✨ Tinh Giản" trên thanh điều hướng subheader hoặc mở menu Tiện ích để chuyển chế độ.

### ✦ [Bộ Đếm Từ Đệm & Sóng Âm Trực Quan (Speaking Fluency Studio)](ai-evaluation.md#feat-speaking-filler-tracker)
- **Phiên bản**: `v3.0` | **Kỹ năng**: **Speaking**
- **Tóm tắt**: Tự động phát hiện và cảnh báo các từ đệm ngập ngừng (uh, um, like, you know) theo tần suất thời gian thực, kết hợp sóng âm đa tầng 60 FPS.
- **Cách dùng nhanh**: Tại phòng Luyện Nói Speaking hoặc Phòng Thi Giám Khảo, sau khi nói, hệ thống sẽ tự động hiển thị thanh thống kê từ đệm ngay bên dưới transcript.

### ✦ [Bản Đồ Nhiệt Cấu Trúc Câu (GRA Sentence Structure Heatmap)](ai-evaluation.md#feat-sentence-structure-heatmap)
- **Phiên bản**: `v3.0` | **Kỹ năng**: **Writing**
- **Tóm tắt**: Phân tích cú pháp thời gian thực tỷ lệ Câu Đơn, Câu Ghép & Câu Phức theo tiêu chí Grammatical Range & Accuracy (GRA) chuẩn Cambridge.
- **Cách dùng nhanh**: Tại màn hình Writing, nhấn nút "Cấu Trúc GRA" trên thanh công cụ soạn bài để mở Bản Đồ Nhiệt và xem phân tích thời gian thực.

### ✦ [Hệ Thống Chấm Điểm Speaking Kép (⚡ Chấm Máy & 🤖 Chấm AI)](ai-evaluation.md#feat-speaking-dual-engine)
- **Phiên bản**: `v2.8` | **Kỹ năng**: **Speaking**
- **Tóm tắt**: Tùy chọn linh hoạt giữa chấm bằng máy tính siêu tốc 0.02ms (Cambridge Algorithmic Scorer) và chấm bằng Trí Tuệ Nhân Tạo (AI Examiner).
- **Cách dùng nhanh**: Tại phòng Luyện Speaking hoặc Phòng Thi Giám Khảo, sau khi ghi âm bấm nút "⚡ Chấm Máy (Thuật toán)" để nhận điểm tức thì hoặc "🤖 Chấm AI" để xem phân tích chi tiết.

### ✦ [Phòng Thi Nói Giám Khảo Mô Phỏng Cambridge (Examiner Room)](exam-simulation.md#feat-speaking-mock-examiner)
- **Phiên bản**: `v2.8` | **Kỹ năng**: **Speaking**
- **Tóm tắt**: Trải nghiệm thi vấn đáp 1:1 trọn vẹn 3 Parts (11-14 phút) với Giám khảo ảo mô phỏng đúng quy trình thi thực tế của British Council / IDP.
- **Cách dùng nhanh**: Vào phân hệ "Speaking" -> Bấm tab "🎓 Phòng Thi Giám Khảo" -> Chọn bộ đề thi mẫu và bấm "Bắt Đầu Thi Thử".

### ✦ [Tùy Chỉnh Hiển Thị & Tương Phản Chuẩn Thi CDI (CDI Display)](shortcuts-ux.md#feat-cdi-display-settings)
- **Phiên bản**: `v3.0` | **Kỹ năng**: **Writing** • **Reading** • **Listening** • **Speaking**
- **Tóm tắt**: Cấu hình cỡ chữ (Standard, Large, Extra Large) và bảng màu tương phản (Đen/Trắng, Trắng/Đen, Xanh/Vàng nhạt) chuẩn phòng thi máy tính IDP/BC.
- **Cách dùng nhanh**: Nhấp vào nút "Màn Hình CDI" trên thanh công cụ hoặc menu để mở giao diện cài đặt.

### ✦ [Đơn Thuốc Sửa Lỗi Sai Mỗi Ngày (Spaced Repetition Micro-Drill)](practice-tools.md#feat-daily-error-prescription)
- **Phiên bản**: `v3.0` | **Kỹ năng**: **Writing** • **Speaking**
- **Tóm tắt**: Vòng lặp học tập cá nhân hóa 3 phút/ngày: Chuyển hóa lỗi sai thực tế từ bài viết và các bẫy ngữ pháp thường gặp thành câu đố trắc nghiệm phản xạ.
- **Cách dùng nhanh**: Vào Toolbar Writing -> Bấm "Tiện Ích Khác" -> Chọn "Đơn Thuốc Sửa Lỗi", hoặc vào Hồ Sơ Cá Nhân để mở.

### ✦ [Phiếu Điểm IELTS TRF Simulator Chuẩn Khảo Thí (Test Report Form PDF)](analytics-profile.md#feat-trf-simulator)
- **Phiên bản**: `v4.0` | **Kỹ năng**: **Writing** • **Reading** • **Listening** • **Speaking**
- **Tóm tắt**: Mô phỏng phiếu điểm chính thức của British Council / IDP / Cambridge với thuật toán làm tròn Overall Band chuẩn xác, mã xác thực QR và xuất PDF.
- **Cách dùng nhanh**: Vào Tab "🏆 Bảng Điểm TRF 4 Kỹ Năng" trong Phòng Thi Thử (Mock Test Vault) -> Bấm "Xem & Tải Phiếu Điểm (PDF)".

### ✦ [Bảng Phân Tích Tăng Trưởng & Dự Báo Ngày Đạt Band Mục Tiêu (Growth Analytics)](analytics-profile.md#feat-growth-analytics)
- **Phiên bản**: `v4.0` | **Kỹ năng**: **Writing** • **Reading** • **Listening** • **Speaking**
- **Tóm tắt**: Dự báo ngày cán đích Target Band dựa trên định mức khảo thí Cambridge (~120h luyện tập chủ động / 0.5 band) và phân tích điểm nghẽn 4 kỹ năng.
- **Cách dùng nhanh**: Mở Hồ Sơ Cá Nhân hoặc Help Center -> Bấm "Dự Báo Ngày Cán Đích".

### ✦ [Thẻ Gợi Ý Bài Tập Thông Minh Hàng Ngày (Smart Daily Recommendation)](practice-tools.md#feat-smart-recommendation-engine)
- **Phiên bản**: `v4.5` | **Kỹ năng**: **Writing** • **Reading** • **Listening** • **Speaking**
- **Tóm tắt**: Tự động phân tích lịch sử bài làm, sổ lỗi sai và mục tiêu điểm để đề xuất bài luyện trọng tâm trong ngày, chống trì hoãn học tập và cân bằng kỹ năng.
- **Cách dùng nhanh**: Thẻ gợi ý xuất hiện ở đầu Workspace luyện viết. Bấm "Luyện ngay" để kích hoạt đề thi hoặc công cụ được gợi ý.

### ✦ [Chế Độ Giao Diện Tối Toàn Diện (Website-Wide Dark Mode)](shortcuts-ux.md#feat-dark-mode-theme)
- **Phiên bản**: `v4.5` | **Kỹ năng**: **Writing** • **Reading** • **Listening** • **Speaking**
- **Tóm tắt**: Bảo vệ mắt học viên khi luyện đề vào ban đêm, giao diện Dark-Tech sang trọng cho toàn bộ 4 kỹ năng, thanh điều hướng và cửa sổ chức năng.
- **Cách dùng nhanh**: Nhấn vào biểu tượng Mặt Trăng / Mặt Trời trên Navbar trên cùng hoặc vào Cài Đặt Hệ Thống -> Chế Độ Giao Diện.

### ✦ [Công Cụ Kiểm Định Chuỗi Lập Luận PEEL (PEEL Argument Coherence Checker)](ai-evaluation.md#feat-peel-argument-checker)
- **Phiên bản**: `v4.6` | **Kỹ năng**: **Writing**
- **Tóm tắt**: Kiểm định cấu trúc đoạn thân bài Task 2 theo chuẩn Cambridge: Point ➔ Explanation ➔ Evidence ➔ Link, phát hiện nhận định thiếu căn cứ và đề xuất bản mẫu Band 8.5+.
- **Cách dùng nhanh**: Tại màn hình Luyện viết Task 2, nhấn nút "Check Đoạn PEEL (AI)" ở cột Đề bài hoặc mở modal "Lập Luận Task 2" trong trình soạn thảo.

---
*Tài liệu tự động đồng bộ qua GitBook Sync Pipeline. Mọi thay đổi trong source code sẽ tự động cập nhật lên đây.*
