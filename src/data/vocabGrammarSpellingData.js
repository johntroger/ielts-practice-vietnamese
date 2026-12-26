// IELTS Academic Spelling, Grammar, and Thematic Decks (Categorized: Band 5.5 - 6.0, Band 6.0 - 6.5 & Band 7.0 - 7.5)
import { COLLINS_GRAMMAR_FOR_IELTS_PACK } from './collinsGrammarForIeltsData.js';
import { IELTS_GRAMMAR_EXPANSION_PACK } from './ieltsGrammarExpansionData.js';

export const IELTS_SPELLING_TRAPS = [
  {
    "id": "sp-1",
    "correct": "environment",
    "distractors": [
      "enviroment",
      "environmant",
      "enviromentt"
    ],
    "rule": "Nhớ chữ 'n' giữa 'ro' và 'ment': Envi-ron-ment. Thói quen đọc lướt khiến thí sinh Band 6.0 rất hay bỏ sót chữ 'n'.",
    "contextSentence": "Industrial waste causes severe pollution to the surrounding ________.",
    "explanation": "Gốc tiếng Pháp 'environner' + hậu tố '-ment'. Chữ 'n' trước 'm' là bắt buộc.",
    "category": "Environment",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-2",
    "correct": "government",
    "distractors": [
      "goverment",
      "govermant",
      "govornment"
    ],
    "rule": "Động từ 'govern' + 'ment'. Đừng bỏ quên chữ 'n' trước đuôi 'ment'.",
    "contextSentence": "The local ________ should introduce laws to restrict plastic usage.",
    "explanation": "'Govern' kết thúc bằng chữ 'n'. Khi ghép đuôi '-ment' vẫn giữ nguyên chữ 'n'.",
    "category": "Society & Law",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-3",
    "correct": "definitely",
    "distractors": [
      "definately",
      "definetly",
      "definitly"
    ],
    "rule": "Gốc từ 'finite' (hữu hạn): de-finite-ly. Tuyệt đối không có chữ 'a' ở đây!",
    "contextSentence": "Investing in education will ________ yield long-term societal advantages.",
    "explanation": "Gốc từ 'definite' + hậu tố '-ly'. Lỗi sai phổ biến nhất ở Band 6.0 là viết thành 'definately'.",
    "category": "Academic Register",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-4",
    "correct": "separate",
    "distractors": [
      "seperate",
      "separite",
      "seperite"
    ],
    "rule": "Mẹo nhớ: sep - A RAT - e (có 1 con chuột 'a rat' ở giữa).",
    "contextSentence": "The survey investigated three ________ groups of university graduates.",
    "explanation": "Từ tiếng Latinh 'separare'. Hơn 40% thí sinh Band 6.0 nhầm chữ 'a' thành 'e'.",
    "category": "Task 1 & 2 Core",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-5",
    "correct": "necessary",
    "distractors": [
      "neccessary",
      "necesary",
      "necessery"
    ],
    "rule": "Mẹo 1 Cổ áo (1 C) và 2 Tay áo (2 S) -> One Collar, Two Sleeves -> 1 c, 2 s.",
    "contextSentence": "Practical experience is strictly ________ for fresh graduates seeking employment.",
    "explanation": "'Necessary' chỉ có 1 chữ 'c' và 2 chữ 's'. Rất hay nhầm thành 2 chữ 'c'.",
    "category": "Academic Register",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-6",
    "correct": "proportion",
    "distractors": [
      "propertion",
      "purportion",
      "proprotion"
    ],
    "rule": "Chữ 'o' ở cả hai âm tiết đầu: 'pro-por-tion', không bao giờ viết là 'per'.",
    "contextSentence": "A significant ________ of household income was allocated to basic food necessities.",
    "explanation": "Từ then chốt trong Task 1 miêu tả tỉ trọng/tỷ lệ phần trăm.",
    "category": "Task 1 Data",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-7",
    "correct": "fluctuation",
    "distractors": [
      "flunctuation",
      "fluctation",
      "fluctution"
    ],
    "rule": "Không có chữ 'n' ở âm tiết đầu: 'fluc-tu-a-tion' (tránh nhầm với từ 'function').",
    "contextSentence": "The chart demonstrated a sharp ________ in oil prices during the early 2000s.",
    "explanation": "Từ vựng kinh điển Task 1 miêu tả xu hướng biến động, dao động.",
    "category": "Task 1 Data",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-8",
    "correct": "accommodate",
    "distractors": [
      "accomodate",
      "acommodate",
      "acomodate"
    ],
    "rule": "Quy tắc 2 'c' và 2 'm' (double c, double m): Căn phòng đủ chỗ cho 2 cặp (CC và MM) ở chung.",
    "contextSentence": "Modern cities must build affordable housing to ________ rapid population growth.",
    "explanation": "Mang nghĩa cung cấp chỗ ở hoặc đáp ứng nhu cầu, bắt buộc có 2 c và 2 m.",
    "category": "Urban & Housing",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-9",
    "correct": "maintenance",
    "distractors": [
      "maintainance",
      "maintenence",
      "maintenanse"
    ],
    "rule": "Động từ là 'maintain' (ai), nhưng danh từ đổi thành 'main-TEN-ance' (en + ance).",
    "contextSentence": "Public transport requires regular ________ to ensure commuter safety.",
    "explanation": "Bẫy biến âm nguyên âm từ 'ai' sang 'e' và đuôi '-ance'.",
    "category": "Infrastructure",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-10",
    "correct": "privilege",
    "distractors": [
      "priviledge",
      "privelege",
      "priveledge"
    ],
    "rule": "Không có chữ 'd'! Không giống chữ 'knowledge' hay 'bridge', từ này kết thúc bằng '-lege'.",
    "contextSentence": "Higher education should be a universal right rather than a wealthy ________.",
    "explanation": "Từ tiếng Latinh 'privilegium', tận cùng bằng '-lege', không có chữ 'd'.",
    "category": "Education & Society",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-11",
    "correct": "occurrence",
    "distractors": [
      "occurance",
      "occurrance",
      "occurence"
    ],
    "rule": "Gấp đôi cả 'c' và 'r', tận cùng bằng '-ence': 2 chữ 'c', 2 chữ 'r', đuôi 'ence'.",
    "contextSentence": "Severe droughts are becoming a frequent ________ due to climate instability.",
    "explanation": "Động từ 'occur' gấp đôi phụ âm cuối 'r' khi thêm hậu tố '-ence'.",
    "category": "Climate & Science",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-12",
    "correct": "phenomenon",
    "distractors": [
      "phenominon",
      "phenomenom",
      "phenomonon"
    ],
    "rule": "Số ít tận cùng là '-on' (phenomenon), số nhiều đổi thành '-a' (phenomena).",
    "contextSentence": "Remote working is a global ________ accelerated by digital technology.",
    "explanation": "Gốc Hy Lạp: số ít là -on. Tuyệt đối không dùng 'phenomenom' hay 'phenomenas'.",
    "category": "Academic Register",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-13",
    "correct": "deteriorate",
    "distractors": [
      "detoriate",
      "deteriate",
      "deterioate"
    ],
    "rule": "Đầy đủ 5 âm tiết: de-te-ri-o-rate. Nhớ giữ nguyên cụm 'rio'.",
    "contextSentence": "Public health tends to ________ in areas with excessive air pollution.",
    "explanation": "Động từ Band 7.5 mang nghĩa suy giảm/trở nên tồi tệ hơn, thay cho 'get worse'.",
    "category": "Health & Society",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-14",
    "correct": "pronunciation",
    "distractors": [
      "pronounciation",
      "pronounciate",
      "pronuncation"
    ],
    "rule": "Động từ là 'pro-NOUNCE' nhưng danh từ đổi thành 'pro-NUN-ciation' (bỏ chữ 'o').",
    "contextSentence": "Clear ________ and natural intonation are vital for effective communication.",
    "explanation": "Danh từ dùng gốc 'nun' thay vì 'noun'. Thí sinh Band 7.0 rất hay nhầm lỗi này.",
    "category": "Language & Education",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-15",
    "correct": "conscientious",
    "distractors": [
      "conscientous",
      "consciencious",
      "consientious"
    ],
    "rule": "Gốc từ 'science': 'con-sci-en-tious'. Có cụm 'sci' và đuôi 'tious'.",
    "contextSentence": "Employers value ________ employees who consistently deliver quality results.",
    "explanation": "Tính từ Band 7.5 chỉ sự chu đáo, tận tụy và có trách nhiệm cao trong công việc.",
    "category": "Workplace & Career",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-b5-1",
    "correct": "until",
    "distractors": [
      "untill",
      "untile",
      "untle"
    ],
    "rule": "Quy tắc vàng: 'until' chỉ có DUY NHẤT 1 chữ 'l' (khác với 'till' có 2 chữ 'l').",
    "contextSentence": "Many young people delay marriage ________ they achieve financial independence.",
    "explanation": "Hơn 50% thí sinh Band 5.0 - 5.5 mắc lỗi viết 'untill' do nhầm lẫn với từ 'till'.",
    "category": "Core Grammar & Conjunctions",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-b5-2",
    "correct": "convenient",
    "distractors": [
      "convinient",
      "conveniant",
      "convinent"
    ],
    "rule": "Nhớ cụm 'VENI': con-VENI-ent (giống gốc từ souvenir). Không viết thành 'convi'.",
    "contextSentence": "Online shopping is widely regarded as far more ________ than traditional retail.",
    "explanation": "Do phát âm âm /ɪ/, thí sinh Band 5.5 rất hay viết nhầm 'e' thành 'i'.",
    "category": "Technology & Daily Life",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-b5-3",
    "correct": "technology",
    "distractors": [
      "technoly",
      "technolagy",
      "thechnology"
    ],
    "rule": "Gốc từ Hy Lạp 'tech-no-logy'. Chữ 'h' nằm ngay sau chữ 'c', và kết thúc bằng đuôi '-logy'.",
    "contextSentence": "Modern digital ________ plays an indispensable role in contemporary education.",
    "explanation": "Từ khóa cốt lõi của chủ đề Công nghệ, viết sai sẽ bị trừ điểm Lexical Resource ngay lập tức.",
    "category": "Technology & Innovation",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-b5-4",
    "correct": "opportunity",
    "distractors": [
      "oppurtunity",
      "oportunity",
      "opportunaty"
    ],
    "rule": "Nhớ: 2 chữ 'p' và chữ 'o' ở giữa: op-por-tu-ni-ty (không phải oppur).",
    "contextSentence": "Studying abroad provides undergraduates with a valuable ________ to broaden their horizons.",
    "explanation": "Thí sinh hay nhầm âm /ɜː/ và viết thành 'oppur' hoặc quên nhân đôi chữ 'p'.",
    "category": "Education & Career",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-b5-5",
    "correct": "believe",
    "distractors": [
      "beleive",
      "beleave",
      "belive"
    ],
    "rule": "Quy tắc thần thánh: 'I' before 'E' except after 'C' (chữ 'i' đứng trước 'e': be-LIE-ve - nhớ chữ LIE).",
    "contextSentence": "Many sociologists ________ that strict parental supervision reduces youth crime.",
    "explanation": "Lỗi đảo vị trí 'ie' thành 'ei' xuất hiện dày đặc trong bài viết của học viên Band 5.0 - 5.5.",
    "category": "Academic Writing Core",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-22",
    "correct": "assessment",
    "distractors": [
      "assesment",
      "asesment",
      "assessement"
    ],
    "rule": "2 chữ 's' ở cả hai vị trí: as-ses-s-ment (tổng cộng 4 chữ 's').",
    "contextSentence": "Continuous academic ________ provides an equitable evaluation of student progress.",
    "explanation": "Học viên thường quên nhân đôi chữ 's' ở vị trí thứ hai.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-23",
    "correct": "possession",
    "distractors": [
      "posession",
      "possessionn",
      "posesion"
    ],
    "rule": "2 chữ 's' ở giữa và 2 chữ 's' ở đuôi: pos-ses-sion.",
    "contextSentence": "Personal ________ must be safely stored in the examination lockers.",
    "explanation": "Từ chỉ quyền sở hữu/vật dụng cá nhân, gồm 4 chữ 's'.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-24",
    "correct": "successfully",
    "distractors": [
      "succesfully",
      "successfuly",
      "sucessfully"
    ],
    "rule": "2 chữ 'c', 2 chữ 's' và 2 chữ 'l': suc-ces-s-ful-ly.",
    "contextSentence": "The medical team ________ performed the intricate cardiac operation.",
    "explanation": "Trạng từ có tới 3 cặp ký tự kép liên tiếp.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-25",
    "correct": "dissatisfied",
    "distractors": [
      "disatisfied",
      "dissatified",
      "dissatisfyed"
    ],
    "rule": "Tiền tố 'dis-' ghép với 'satisfied' tạo thành 2 chữ 's': dis-sa-tis-fied.",
    "contextSentence": "Consumers were deeply ________ with the substandard customer service.",
    "explanation": "Rất hay viết thiếu 1 chữ 's' do phát âm nối âm.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-26",
    "correct": "recommend",
    "distractors": [
      "recommand",
      "reccommend",
      "recommed"
    ],
    "rule": "CHỈ CÓ 1 chữ 'c' và 2 chữ 'm': re-com-mend.",
    "contextSentence": "Physicians strongly ________ at least thirty minutes of cardiovascular activity daily.",
    "explanation": "Hơn 50% thí sinh nhầm lẫn thành 2 chữ 'c' (reccommend).",
    "category": "Double Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-27",
    "correct": "disappoint",
    "distractors": [
      "dissappoint",
      "disapoint",
      "dissapoint"
    ],
    "rule": "1 chữ 's' và 2 chữ 'p': dis-ap-point.",
    "contextSentence": "The unexpected research findings did not ________ the passionate research team.",
    "explanation": "Thí sinh rất hay nhầm thành 2 chữ 's' (dissappoint).",
    "category": "Double Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-28",
    "correct": "professional",
    "distractors": [
      "profesional",
      "proffessional",
      "proffesional"
    ],
    "rule": "1 chữ 'f' và 2 chữ 's': pro-fes-sio-nal.",
    "contextSentence": "All candidates must maintain high standards of ________ integrity.",
    "explanation": "Rất hay bị viết thừa 2 chữ 'f' hoặc thiếu 1 chữ 's'.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-29",
    "correct": "committee",
    "distractors": [
      "comittee",
      "commitee",
      "committe"
    ],
    "rule": "Kỷ lục ký tự kép: 2 chữ 'm', 2 chữ 't' và 2 chữ 'e': com-mit-tee.",
    "contextSentence": "The ethics ________ convened to deliberate on gene-editing boundaries.",
    "explanation": "Một trong những từ bẫy chính tả phổ biến nhất Cambridge Listening Section 2.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-30",
    "correct": "exaggerate",
    "distractors": [
      "exagerate",
      "exaggurate",
      "exagerrate"
    ],
    "rule": "2 chữ 'g' và 1 chữ 'r': ex-ag-ge-rate.",
    "contextSentence": "Sensationalist tabloids frequently ________ the severity of economic recessions.",
    "explanation": "Người học thường viết thiếu 1 chữ 'g' hoặc thêm thừa chữ 'r'.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-31",
    "correct": "interruption",
    "distractors": [
      "interuption",
      "interuprion",
      "interrupsion"
    ],
    "rule": "2 chữ 'r': in-ter-rup-tion.",
    "contextSentence": "The keynote speaker continued his delivery without any awkward ________.",
    "explanation": "Thường bị viết thiếu thành 1 chữ 'r'.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-32",
    "correct": "apparent",
    "distractors": [
      "aparent",
      "apparant",
      "apparrent"
    ],
    "rule": "2 chữ 'p' và 1 chữ 'r': ap-pa-rent.",
    "contextSentence": "It soon became ________ that initial climate projections were overly optimistic.",
    "explanation": "Rất dễ nhầm thành 1 chữ 'p' hoặc 2 chữ 'r'.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-33",
    "correct": "parallel",
    "distractors": [
      "paralell",
      "parallell",
      "parrallel"
    ],
    "rule": "2 chữ 'l' ở giữa, 1 chữ 'l' ở cuối: pa-ral-lel.",
    "contextSentence": "Historians drew a poignant ________ between ancient and modern geopolitical crises.",
    "explanation": "Lỗi hoán đổi vị trí chữ đơn và chữ kép.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-34",
    "correct": "colleague",
    "distractors": [
      "collegue",
      "colleage",
      "colleguee"
    ],
    "rule": "2 chữ 'l' và đuôi '-gue': col-league.",
    "contextSentence": "She exchanged peer-reviewed feedback with an esteemed departmental ________.",
    "explanation": "Thí sinh hay viết nhầm đuôi thành '-ge' hoặc '-g'.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-35",
    "correct": "accessory",
    "distractors": [
      "accesory",
      "acessory",
      "acccessory"
    ],
    "rule": "2 chữ 'c' và 2 chữ 's': ac-ces-so-ry.",
    "contextSentence": "Safety goggles serve as an indispensable laboratory ________ during acid testing.",
    "explanation": "Hay nhầm lẫn giữa chữ đơn và kép ở cả 'c' và 's'.",
    "category": "Double Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-36",
    "correct": "aggressive",
    "distractors": [
      "agressive",
      "aggresive",
      "agresive"
    ],
    "rule": "2 chữ 'g' và 2 chữ 's': ag-gres-sive.",
    "contextSentence": "Startups adopted an ________ expansion strategy to capture overseas market share.",
    "explanation": "Hay viết thiếu 1 chữ 'g' hoặc 1 chữ 's'.",
    "category": "Double Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-37",
    "correct": "permission",
    "distractors": [
      "permision",
      "permisson",
      "permissian"
    ],
    "rule": "2 chữ 's' và đuôi '-sion': per-mis-sion.",
    "contextSentence": "Field investigators obtained written ________ prior to interviewing local villagers.",
    "explanation": "Lỗi phổ biến là viết 1 chữ 's'.",
    "category": "Double Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-38",
    "correct": "surveillance",
    "distractors": [
      "surveilance",
      "survalience",
      "survaillance"
    ],
    "rule": "2 chữ 'l' và đuôi '-lance': sur-veil-lance.",
    "contextSentence": "Autonomous drone ________ has enhanced coastal border protection significantly.",
    "explanation": "Từ vựng nâng cao Band 7.5 trong đề tài An ninh & Công nghệ.",
    "category": "Double Letters",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-40",
    "correct": "category",
    "distractors": [
      "catagory",
      "categary",
      "cetegory"
    ],
    "rule": "Chữ 'e' ở giữa và 'o' ở âm tiết 3: ca-te-go-ry.",
    "contextSentence": "Survey respondents were stratified into three distinct socio-economic ________.",
    "explanation": "Do phát âm âm Schwa, học viên rất hay viết thành 'catagory'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-41",
    "correct": "discipline",
    "distractors": [
      "disipline",
      "dissipline",
      "disciplin"
    ],
    "rule": "Có cả 's' và 'c': dis-ci-pline.",
    "contextSentence": "Unwavering academic ________ is the cornerstone of exceptional IELTS performance.",
    "explanation": "Rất hay thiếu chữ 'c' do âm /s/ nuốt chữ.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-42",
    "correct": "noticeable",
    "distractors": [
      "noticable",
      "noticeble",
      "noticible"
    ],
    "rule": "Giữ nguyên chữ 'e' của 'notice': no-tice-a-ble.",
    "contextSentence": "There was a ________ disparity between urban and rural literacy rates.",
    "explanation": "Quy tắc giữ 'e' khi thêm hậu tố '-able' sau 'ce' để giữ âm /s/.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-43",
    "correct": "changeable",
    "distractors": [
      "changable",
      "changeble",
      "changible"
    ],
    "rule": "Giữ nguyên chữ 'e' của 'change': change-a-ble.",
    "contextSentence": "The high-altitude weather conditions proved notoriously ________ throughout the trek.",
    "explanation": "Giữ 'e' sau 'ge' để duy trì phát âm /dʒ/.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-44",
    "correct": "independent",
    "distractors": [
      "independant",
      "independunt",
      "indepentent"
    ],
    "rule": "Đuôi '-ent', tuyệt đối KHÔNG PHẢI '-ant': in-de-pen-dent.",
    "contextSentence": "The committee appointed an ________ external auditor to review finances.",
    "explanation": "Một trong những lỗi đuôi tính từ phổ biến nhất trong IELTS Writing & Listening.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-45",
    "correct": "dependence",
    "distractors": [
      "dependance",
      "dependanse",
      "dependense"
    ],
    "rule": "Đuôi '-ence': de-pen-dence.",
    "contextSentence": "Excessive economic ________ on single-commodity exports creates vulnerability.",
    "explanation": "Hay nhầm lẫn đuôi '-ence' thành '-ance'.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-46",
    "correct": "attendance",
    "distractors": [
      "attendence",
      "attendense",
      "atendance"
    ],
    "rule": "Đuôi '-ance': at-ten-dance (2 chữ 't' và đuôi '-ance').",
    "contextSentence": "Punctual seminar ________ constitutes ten percent of the module evaluation.",
    "explanation": "Khác với dependence (-ence), attendance dùng đuôi '-ance'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-47",
    "correct": "guidance",
    "distractors": [
      "guidence",
      "guidense",
      "gidence"
    ],
    "rule": "Đuôi '-ance': gui-dance.",
    "contextSentence": "Undergraduate researchers sought meticulous ________ from their thesis supervisor.",
    "explanation": "Dùng '-ance', rất hay bị nhầm thành '-ence'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-48",
    "correct": "existence",
    "distractors": [
      "existance",
      "existense",
      "existanse"
    ],
    "rule": "Đuôi '-ence': ex-is-tence.",
    "contextSentence": "Paleontologists verified the historical ________ of prehistoric marine reptiles.",
    "explanation": "Thí sinh rất hay viết thành 'existance'.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-49",
    "correct": "curriculum",
    "distractors": [
      "curiculum",
      "curriculam",
      "curicullum"
    ],
    "rule": "2 chữ 'r', 1 chữ 'c' và đuôi '-lum': cur-ri-cu-lum.",
    "contextSentence": "The vocational ________ was revamped to align with digital workplace demands.",
    "explanation": "Từ khóa học thuật cốt lõi trong Listening Section 3.",
    "category": "Vowel Traps",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-50",
    "correct": "explanation",
    "distractors": [
      "explaination",
      "explanasion",
      "explanition"
    ],
    "rule": "BỎ chữ 'i' của 'explain': ex-pla-na-tion (không phải explaination).",
    "contextSentence": "The laboratory manual offered a straightforward ________ of data sampling methods.",
    "explanation": "Lỗi tương tự 'pronunciation', học viên bị thói quen động từ 'explain' chi phối.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-51",
    "correct": "repetition",
    "distractors": [
      "repeatition",
      "repetation",
      "repatition"
    ],
    "rule": "re-pe-ti-tion (bỏ chữ 'a' của 'repeat').",
    "contextSentence": "Spaced lexical ________ substantially reinforces long-term memory consolidation.",
    "explanation": "Động từ là 'repeat' nhưng danh từ là 'repetition'.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-52",
    "correct": "description",
    "distractors": [
      "discription",
      "describtion",
      "descripsion"
    ],
    "rule": "Bắt đầu bằng 'de-': de-scrip-tion (đổi 'b' thành 'p').",
    "contextSentence": "The botanical catalogue provided an exhaustive ________ of endemic flora.",
    "explanation": "Động từ 'describe' nhưng danh từ là 'description'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-53",
    "correct": "beneficial",
    "distractors": [
      "benificial",
      "benefical",
      "benefitial"
    ],
    "rule": "be-ne-fi-cial (chữ 'e' ở âm tiết 2, 'i' ở âm tiết 3).",
    "contextSentence": "Aerobic conditioning exercises are remarkably ________ to cardiovascular health.",
    "explanation": "Rất hay nhầm nguyên âm 'e' thành 'i'.",
    "category": "Vowel Traps",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-54",
    "correct": "grammar",
    "distractors": [
      "grammer",
      "gramar",
      "gramer"
    ],
    "rule": "2 chữ 'm' và đuôi '-ar': gram-mar.",
    "contextSentence": "A command of nuanced academic ________ is indispensable for Band 8 writing.",
    "explanation": "Hơn 40% người học tiếng Anh viết nhầm thành 'grammer'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-55",
    "correct": "calendar",
    "distractors": [
      "calender",
      "calandar",
      "calander"
    ],
    "rule": "Đuôi '-ar': ca-len-dar (âm tiết giữa là 'e', đuôi là 'ar').",
    "contextSentence": "Consult the institutional academic ________ for dissertation submission deadlines.",
    "explanation": "Lỗi cực kỳ kinh điển trong IELTS Listening Section 1.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-56",
    "correct": "familiar",
    "distractors": [
      "familar",
      "familier",
      "familliar"
    ],
    "rule": "Đuôi '-iar': fa-mi-li-ar.",
    "contextSentence": "Candidates should become intimately ________ with computer-delivered test software.",
    "explanation": "Hay thiếu chữ 'i' hoặc nhầm thành '-ier'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-57",
    "correct": "similar",
    "distractors": [
      "similiar",
      "similer",
      "similair"
    ],
    "rule": "Đuôi '-ar': si-mi-lar (chỉ có 1 chữ 'i' trước 'm', 1 'i' sau 'm').",
    "contextSentence": "Both ecological case studies documented remarkably ________ migratory behaviours.",
    "explanation": "Hay bị viết thừa thành 'similiar'.",
    "category": "Vowel Traps",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-58",
    "correct": "Wednesday",
    "distractors": [
      "Wenesday",
      "Wensday",
      "Wednesdey"
    ],
    "rule": "Câm chữ 'd': Wed-nes-day.",
    "contextSentence": "The chemistry lab workshop convenes promptly every ________ morning.",
    "explanation": "Từ căn bản Section 1 nhưng tỷ lệ sai chính tả lên đến 25%.",
    "category": "Silent Letters",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-59",
    "correct": "February",
    "distractors": [
      "Febuary",
      "Feburary",
      "Februrary"
    ],
    "rule": "Có chữ 'r' sau 'b': Feb-ru-ary.",
    "contextSentence": "Annual departmental funding allocations are finalized in late ________.",
    "explanation": "Phát âm thường lướt qua âm /ru/ khiến người học bỏ quên chữ 'r'.",
    "category": "Silent Letters",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-60",
    "correct": "autumn",
    "distractors": [
      "autum",
      "autumnn",
      "otumn"
    ],
    "rule": "Câm chữ 'n' cuối: au-tumn.",
    "contextSentence": "Migratory birds depart for southern wetlands at the commencement of ________.",
    "explanation": "Chữ 'n' hoàn toàn câm sau 'm'.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-61",
    "correct": "column",
    "distractors": [
      "colum",
      "columnn",
      "columns"
    ],
    "rule": "Câm chữ 'n' cuối: co-lumn.",
    "contextSentence": "Insert demographic figures accurately into the third ________ of the spreadsheet.",
    "explanation": "Chữ 'n' câm tương tự 'autumn'.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-62",
    "correct": "receipt",
    "distractors": [
      "receit",
      "reciept",
      "recipt"
    ],
    "rule": "Câm chữ 'p' và 'ei' sau 'c': re-ceipt.",
    "contextSentence": "Candidates must preserve their booking payment ________ for verification.",
    "explanation": "Chữ 'p' câm và tuân theo luật 'I before E except after C'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-63",
    "correct": "doubt",
    "distractors": [
      "dout",
      "doudt",
      "doubtt"
    ],
    "rule": "Câm chữ 'b': dou-bt.",
    "contextSentence": "There is little empirical ________ that global warming alters oceanic currents.",
    "explanation": "Âm /b/ hoàn toàn câm.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-64",
    "correct": "debt",
    "distractors": [
      "det",
      "dept",
      "debtt"
    ],
    "rule": "Câm chữ 'b': de-bt.",
    "contextSentence": "Emerging economies struggled under the weight of ballooning sovereign ________.",
    "explanation": "Âm /b/ câm, phát âm là /det/.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-65",
    "correct": "subtle",
    "distractors": [
      "suttle",
      "subtel",
      "sutle"
    ],
    "rule": "Câm chữ 'b': sub-tle (đọc là /ˈsʌt.əl/).",
    "contextSentence": "There are ________ contextual nuances differentiating these two grammatical forms.",
    "explanation": "Chữ 'b' câm hoàn toàn.",
    "category": "Silent Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-66",
    "correct": "rhythm",
    "distractors": [
      "rythm",
      "rhytm",
      "rhythmn"
    ],
    "rule": "r-h-y-t-h-m (có 2 chữ 'h' và dùng 'y' làm nguyên âm).",
    "contextSentence": "Consistent circadian ________ promotes restorative sleep cycles.",
    "explanation": "Một trong những từ dễ viết sai nhất vì không có nguyên âm chuẩn a, e, i, o, u.",
    "category": "Silent Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-67",
    "correct": "rhyme",
    "distractors": [
      "ryme",
      "rhime",
      "rhyem"
    ],
    "rule": "r-h-y-m-e.",
    "contextSentence": "Linguistic tests evaluate whether young learners can identify basic nursery ________.",
    "explanation": "Có chữ 'h' câm sau 'r'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-68",
    "correct": "guarantee",
    "distractors": [
      "garantee",
      "garentee",
      "guarente"
    ],
    "rule": "Bắt đầu bằng 'gua-': gua-ran-tee.",
    "contextSentence": "Rigorous study habits offer no absolute ________ of achieving an 8.5 band score.",
    "explanation": "Chữ 'u' sau 'g' rất hay bị bỏ quên.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-69",
    "correct": "guard",
    "distractors": [
      "gard",
      "gaurd",
      "gourd"
    ],
    "rule": "g-u-a-r-d (chữ 'u' đứng trước 'a').",
    "contextSentence": "Campus security personnel ________ the archival research facility overnight.",
    "explanation": "Người học thường viết nhầm thành 'gaurd' theo phát âm.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-70",
    "correct": "schedule",
    "distractors": [
      "shedule",
      "schedual",
      "skedule"
    ],
    "rule": "s-c-h-e-d-u-l-e.",
    "contextSentence": "Adhering to a realistic revision ________ mitigates acute examination anxiety.",
    "explanation": "Cách phát âm Anh-Anh /ˈʃedʒ.uːl/ và Anh-Mỹ /ˈskedʒ.uːl/ đều viết là 'schedule'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-71",
    "correct": "vehicle",
    "distractors": [
      "vechicle",
      "vehical",
      "vehilce"
    ],
    "rule": "Câm chữ 'h': ve-hi-cle.",
    "contextSentence": "Subsidies for zero-emission electric ________ surged across Scandinavia.",
    "explanation": "Chữ 'h' câm và đuôi '-cle'.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-72",
    "correct": "exhibition",
    "distractors": [
      "exibition",
      "exhibitionn",
      "exhibision"
    ],
    "rule": "Có chữ 'h': ex-hi-bi-tion.",
    "contextSentence": "The contemporary art museum launched an interactive sensory ________.",
    "explanation": "Dù phát âm /ˌek.sɪˈbɪʃ.ən/ nuốt âm 'h', dạng viết bắt buộc phải có 'h'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-73",
    "correct": "exhausted",
    "distractors": [
      "exausted",
      "exhaustid",
      "exhasted"
    ],
    "rule": "Có chữ 'h' và 'au': ex-haus-ted.",
    "contextSentence": "Candidates felt mentally ________ following the rigorous four-hour test battery.",
    "explanation": "Chữ 'h' câm sau 'x'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-74",
    "correct": "knowledge",
    "distractors": [
      "knowlege",
      "knowledg",
      "nowledge"
    ],
    "rule": "Bắt đầu bằng 'kn-' và kết thúc bằng '-dge': know-ledge.",
    "contextSentence": "Empirical observation transforms theoretical ________ into practical competence.",
    "explanation": "Rất hay viết thiếu chữ 'd' trong đuôi '-dge'.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-75",
    "correct": "acknowledge",
    "distractors": [
      "acknowlege",
      "acnowledge",
      "aknowledge"
    ],
    "rule": "ac-know-ledge.",
    "contextSentence": "Scholars must formally ________ institutional grants in published articles.",
    "explanation": "Ghép 'ac-' và 'knowledge'.",
    "category": "Silent Letters",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-76",
    "correct": "foreign",
    "distractors": [
      "foriegn",
      "forein",
      "foreing"
    ],
    "rule": "Câm chữ 'g': fo-reign.",
    "contextSentence": "Fluency in a second ________ language enhances cognitive adaptability.",
    "explanation": "Chữ 'g' câm trước 'n', và viết 'ei' thay vì 'ie'.",
    "category": "Silent Letters",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-77",
    "correct": "campaign",
    "distractors": [
      "campain",
      "campaing",
      "campagne"
    ],
    "rule": "Câm chữ 'g': cam-paign.",
    "contextSentence": "A nationwide public education ________ reduced consumer single-use plastic waste.",
    "explanation": "Chữ 'g' câm trước 'n'.",
    "category": "Silent Letters",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-78",
    "correct": "activities",
    "distractors": [
      "activitys",
      "activites",
      "actevities"
    ],
    "rule": "Đổi '-y' thành '-ies': ac-ti-vi-ties.",
    "contextSentence": "Extracurricular ________ foster team collaboration and leadership resilience.",
    "explanation": "Danh từ số nhiều của 'activity'.",
    "category": "Plural Demons",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-79",
    "correct": "facilities",
    "distractors": [
      "facilitys",
      "facilites",
      "facillities"
    ],
    "rule": "Đổi '-y' thành '-ies': fa-ci-li-ties.",
    "contextSentence": "Cutting-edge athletic ________ attract international elite sporting teams.",
    "explanation": "Danh từ số nhiều của 'facility'.",
    "category": "Plural Demons",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-80",
    "correct": "strategies",
    "distractors": [
      "strategys",
      "strateges",
      "stratigies"
    ],
    "rule": "Đổi '-y' thành '-ies': stra-te-gies.",
    "contextSentence": "Effective skimming and scanning ________ accelerate Reading section completion.",
    "explanation": "Danh từ số nhiều của 'strategy'.",
    "category": "Plural Demons",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-81",
    "correct": "shelves",
    "distractors": [
      "shelfs",
      "shelvs",
      "shelfes"
    ],
    "rule": "Đổi '-f' thành '-ves': shel-ves.",
    "contextSentence": "Dust-covered archival tomes filled the towering library ________.",
    "explanation": "Bất quy tắc: shelf -> shelves.",
    "category": "Plural Demons",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-82",
    "correct": "leaves",
    "distractors": [
      "leafs",
      "leavs",
      "leafes"
    ],
    "rule": "Đổi '-f' thành '-ves': lea-ves.",
    "contextSentence": "Deciduous canopy trees shed their golden ________ each autumn.",
    "explanation": "Bất quy tắc: leaf -> leaves.",
    "category": "Plural Demons",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-83",
    "correct": "knives",
    "distractors": [
      "knifes",
      "knivs",
      "nives"
    ],
    "rule": "Đổi '-fe' thành '-ves': kni-ves.",
    "contextSentence": "Surgical ________ require uncompromising sterile autoclave procedures.",
    "explanation": "Bất quy tắc: knife -> knives.",
    "category": "Plural Demons",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-84",
    "correct": "volcanoes",
    "distractors": [
      "volcanose",
      "volcano's",
      "volcannoes"
    ],
    "rule": "Thêm '-es': vol-ca-noes.",
    "contextSentence": "Active underwater ________ emit concentrated plumes of mineral-rich sulfur.",
    "explanation": "Ưu tiên dạng '-es' chuẩn mực Cambridge.",
    "category": "Plural Demons",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-85",
    "correct": "tomatoes",
    "distractors": [
      "tomatos",
      "tomatos'",
      "tomatose"
    ],
    "rule": "Bắt buộc thêm '-es': to-ma-toes.",
    "contextSentence": "Hydroponic greenhouse facilities produce vitamin-dense organic ________.",
    "explanation": "Từ kết thúc bằng nguyên âm + o phải thêm -es.",
    "category": "Plural Demons",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-86",
    "correct": "potatoes",
    "distractors": [
      "potatos",
      "potatos'",
      "potatose"
    ],
    "rule": "Bắt buộc thêm '-es': po-ta-toes.",
    "contextSentence": "Starchy staple crops such as sweet ________ anchor local food security.",
    "explanation": "Tương tự 'tomatoes', bắt buộc thêm -es.",
    "category": "Plural Demons",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-87",
    "correct": "criteria",
    "distractors": [
      "criterias",
      "criterions",
      "criterias'"
    ],
    "rule": "Số nhiều gốc Hy Lạp: criterion -> cri-te-ri-a.",
    "contextSentence": "Examiners rate written transcripts across four rigorously defined band ________.",
    "explanation": "Tuyệt đối không thêm 's' vào sau criteria vì bản thân nó đã là số nhiều.",
    "category": "Plural Demons",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-88",
    "correct": "phenomena",
    "distractors": [
      "phenomenas",
      "phenomenons",
      "phenomens"
    ],
    "rule": "Số nhiều gốc Hy Lạp: phenomenon -> phe-no-me-na.",
    "contextSentence": "Aurora borealis displays are breathtaking magnetic atmospheric ________.",
    "explanation": "Số nhiều không thêm 's'.",
    "category": "Plural Demons",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-89",
    "correct": "analyses",
    "distractors": [
      "analysises",
      "analysiss",
      "analasies"
    ],
    "rule": "Số nhiều đổi '-is' thành '-es': a-nal-y-ses (đọc là /əˈnæl.ə.siːz/).",
    "contextSentence": "Comparative econometric ________ revealed pronounced cross-regional income disparities.",
    "explanation": "Analysis (số ít) -> Analyses (số nhiều).",
    "category": "Plural Demons",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-90",
    "correct": "hypotheses",
    "distractors": [
      "hypothesiss",
      "hypothesises",
      "hypotheses'"
    ],
    "rule": "Số nhiều đổi '-is' thành '-es': hy-po-the-ses.",
    "contextSentence": "Doctoral researchers postulated two mutually exclusive experimental ________.",
    "explanation": "Hypothesis (số ít) -> Hypotheses (số nhiều).",
    "category": "Plural Demons",
    "bandLevel": "7.5"
  },
  {
    "id": "sp-91",
    "correct": "bacteria",
    "distractors": [
      "bacterias",
      "bacteriums",
      "bacteries"
    ],
    "rule": "Số nhiều gốc Latinh: bacterium -> bac-te-ri-a.",
    "contextSentence": "Pathogenic gut ________ developed notable resistance to broad-spectrum penicillin.",
    "explanation": "Bản thân 'bacteria' là số nhiều, không thêm 's'.",
    "category": "Plural Demons",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-92",
    "correct": "restaurant",
    "distractors": [
      "restarant",
      "resturant",
      "restaraunt"
    ],
    "rule": "res-tau-rant (có cụm 'au' ở giữa).",
    "contextSentence": "Commuters patronized the organic vegetarian ________ situated near the campus plaza.",
    "explanation": "Một trong những từ Section 1 viết sai nhiều nhất mọi thời đại.",
    "category": "Campus & Jobs",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-93",
    "correct": "cafeteria",
    "distractors": [
      "cafataria",
      "cafeteriaa",
      "cafetaria"
    ],
    "rule": "ca-fe-te-ri-a (hai chữ 'e').",
    "contextSentence": "The newly renovated campus ________ serves hot meals continuously until evening.",
    "explanation": "Hay nhầm nguyên âm 'e' thành 'a'.",
    "category": "Campus & Jobs",
    "bandLevel": "6.0"
  },
  {
    "id": "sp-94",
    "correct": "laboratory",
    "distractors": [
      "labratory",
      "laboratary",
      "laboratery"
    ],
    "rule": "la-bo-ra-to-ry (có chữ 'o' ở cả hai âm tiết 2 và 4).",
    "contextSentence": "Chemical safety goggles are mandatory prior to entering the biology ________.",
    "explanation": "Dù nói tắt là 'lab', khi điền từ thi Listening phải viết đầy đủ 'laboratory'.",
    "category": "Campus & Jobs",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-95",
    "correct": "library",
    "distractors": [
      "libary",
      "librery",
      "libarry"
    ],
    "rule": "li-bra-ry (phải có chữ 'r' thứ hai).",
    "contextSentence": "Dedicated silent carrels occupy the upper gallery of the university ________.",
    "explanation": "Rất hay viết thiếu chữ 'r' thành 'libary'.",
    "category": "Campus & Jobs",
    "bandLevel": "5.5"
  },
  {
    "id": "sp-96",
    "correct": "stationery",
    "distractors": [
      "stationary",
      "stationeryy",
      "stationry"
    ],
    "rule": "Đuôi '-ery': sta-tion-e-ry (phân biệt với stationary có nghĩa là đứng yên).",
    "contextSentence": "The bookstore offers examination-approved calculators and high-grade ________.",
    "explanation": "Mẹo nhớ: StationERy có chữ 'E' là Envelopes (phong bì thư/văn phòng phẩm).",
    "category": "Campus & Jobs",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-97",
    "correct": "architect",
    "distractors": [
      "architech",
      "arkitect",
      "artchitect"
    ],
    "rule": "ar-chi-tect (viết 'ch' nhưng đọc là /k/).",
    "contextSentence": "The award-winning sustainable ________ drafted plans for the green technology hub.",
    "explanation": "Thường bị viết sai thành đuôi '-tech'.",
    "category": "Campus & Jobs",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-98",
    "correct": "technician",
    "distractors": [
      "technitian",
      "technican",
      "tecnician"
    ],
    "rule": "tech-ni-cian (đuôi '-cian').",
    "contextSentence": "A specialized audiovisual ________ resolved the conference microphone glitch promptly.",
    "explanation": "Chỉ nghề nghiệp bằng đuôi '-cian' thay vì '-tian'.",
    "category": "Campus & Jobs",
    "bandLevel": "6.5"
  },
  {
    "id": "sp-99",
    "correct": "auditorium",
    "distractors": [
      "audotorium",
      "auditarium",
      "oditorium"
    ],
    "rule": "au-di-to-ri-um.",
    "contextSentence": "The inaugural chancellor convocation convened inside the grand tiered ________.",
    "explanation": "Từ vựng campus điển hình chỉ hội trường/giảng đường lớn.",
    "category": "Campus & Jobs",
    "bandLevel": "7.0"
  },
  {
    "id": "sp-100",
    "correct": "archaeology",
    "distractors": [
      "archaelogy",
      "archeaology",
      "archaeolagy"
    ],
    "rule": "ar-chae-ol-o-gy (có cụm 'ae' và 'olo').",
    "contextSentence": "Undergraduate ________ students unearthed Roman mosaic tiles during their field dig.",
    "explanation": "Chuẩn Anh-Anh viết 'archaeology' (chú ý không bỏ sót chữ 'o' sau 'ae').",
    "category": "Campus & Jobs",
    "bandLevel": "7.5"
  }
];

export const IELTS_GRAMMAR_PACK = [
  {
    "id": "gr-b5-1",
    "title": "Subject-Verb Agreement with Complex Subjects (Hòa hợp chủ - vị: khắc phục lỗi chí mạng mất điểm Band 5.5)",
    "titleEn": "Subject-Verb Agreement with Complex Subjects (Band 5.5–6.0 Core)",
    "bandTarget": "Band 5.5 - 6.0",
    "bandLevel": "5.5",
    "formula": "The number of + Noun số nhiều + Động từ số ít (is / has / V-s) | A number of + Noun số nhiều + Động từ số nhiều (are / have / V)",
    "formulaEn": "The number of + Plural Noun + Singular Verb (is / has / V-s) | A number of + Plural Noun + Plural Verb (are / have / V)",
    "rationale": "Hơn 60% học viên ở mức 5.0 - 5.5 bị trừ điểm GRA nặng nề vì chia động từ theo danh từ nằm trong cụm giới từ xen giữa (ví dụ: The consumption of fast foods IS chứ không phải ARE). Khắc phục lỗi này là bước đầu tiên để chạm mốc Band 6.0.",
    "rationaleEn": "Over 60% of Band 5.0–5.5 candidates lose GRA marks by matching the verb to a plural noun inside a prepositional phrase (e.g., 'The consumption of fast foods IS', not 'ARE'). Mastering head-noun agreement is the first step to Band 6.0+.",
    "basicSentence": "The number of students in the university are increasing every year.",
    "band8Sentence": "The number of students enrolled in higher education institutions has increased steadily over the past decade.",
    "prompt": "Sửa lỗi chia động từ trong câu sau để đạt chuẩn ngữ pháp chính xác:",
    "promptEn": "Correct the subject–verb agreement error in the sentence below:",
    "testInput": "The development of new technologies have changed the way people communicate.",
    "modelAnswer": "The development of new technologies has changed the way people communicate.",
    "drills": [
      {
        "question": "Which sentence applies subject–verb agreement accurately with a complex subject?",
        "questionVi": "Câu nào chia đúng động từ hòa hợp với chủ ngữ phức 'The consumption of processed foods'?",
        "origin": "The consumption of processed foods and sugary drinks lead to obesity.",
        "correctPattern": "The consumption of processed foods and sugary drinks leads directly to obesity.",
        "options": [
          "The consumption of processed foods and sugary drinks lead directly to obesity.",
          "The consumption of processed foods and sugary drinks leads directly to obesity.",
          "The consumption of processed foods and sugary drinks are leading directly to obesity.",
          "The consumption of processed foods and sugary drinks have led directly to obesity."
        ],
        "correctIndex": 1,
        "explanation": "Danh từ chính của chủ ngữ là 'consumption' (số ít không đếm được), không phải 'foods and drinks', nên động từ phải chia số ít 'leads'.",
        "explanationEn": "The head noun is singular 'consumption', not the plural objects inside 'of processed foods and sugary drinks', so the verb must be singular 'leads'."
      },
      {
        "question": "Choose the accurate sentence contrasting 'The number of' and 'A number of':",
        "questionVi": "Chọn câu phân biệt chính xác 'The number of' và 'A number of':",
        "options": [
          "The number of electric vehicles on city roads have risen dramatically since 2020.",
          "A number of municipal councils has introduced congestion charges this year.",
          "The number of electric vehicles on city roads has risen dramatically since 2020.",
          "The number of electric vehicles on city roads are rising dramatically since 2020."
        ],
        "correctIndex": 2,
        "explanation": "'The number of + N(s)' luôn chia động từ số ít ('has risen'), trong khi 'A number of + N(s)' chia số nhiều.",
        "explanationEn": "'The number of + plural noun' always takes a singular verb ('has risen'), whereas 'A number of + plural noun' takes a plural verb."
      }
    ]
  },
  {
    "id": "gr-b5-2",
    "title": "Compound Sentences & Eliminating Comma Splices (Câu ghép chuẩn mực - Chấm dứt lỗi phẩy ghép câu run-on)",
    "titleEn": "Compound Sentences & Eliminating Comma Splices",
    "bandTarget": "Band 5.5 - 6.0",
    "bandLevel": "5.5",
    "formula": "Clause 1, and/but/so + Clause 2 HOẶC Clause 1; however, Clause 2",
    "formulaEn": "Clause 1, and/but/so + Clause 2   OR   Clause 1; however, Clause 2",
    "rationale": "Lỗi Comma Splice (dùng dấu phẩy nối 2 câu đơn độc lập không có liên từ) là nguyên nhân hàng đầu khiến giám khảo hạ điểm xuống Band 5.0 - 5.5. Viết đúng câu ghép với liên từ là điều kiện tiên quyết để chạm mốc Band 6.0.",
    "rationaleEn": "Comma splices (joining two independent clauses with only a comma) are a leading cause of Band 5.0–5.5 GRA caps. Linking clauses with FANBOYS or semicolons is mandatory for Band 6.0+.",
    "basicSentence": "Public transport is very cheap, people do not like using it.",
    "band8Sentence": "Public transport is highly affordable, but many commuters still prefer using private vehicles.",
    "prompt": "Sửa lỗi phẩy ghép câu (Comma Splice) bằng cách thêm liên từ nối thích hợp:",
    "promptEn": "Eliminate the comma splice by adding an appropriate coordinator or semicolon:",
    "testInput": "Online learning saves travel time, students often feel isolated at home.",
    "modelAnswer": "Online learning saves travel time, but students often feel isolated when studying at home.",
    "drills": [
      {
        "question": "Which sentence fixes the comma splice accurately using '; however,'?",
        "questionVi": "Câu nào dùng '; however,' chuẩn xác để nối 2 mệnh đề tương phản độc lập?",
        "origin": "Electric cars are environmentally friendly, they are still too expensive for average families.",
        "correctPattern": "Electric cars are environmentally friendly; however, they remain prohibitively expensive for average families.",
        "options": [
          "Electric cars are environmentally friendly, however, they remain prohibitively expensive for average families.",
          "Electric cars are environmentally friendly; however, they remain prohibitively expensive for average families.",
          "Electric cars are environmentally friendly however they remain prohibitively expensive for average families.",
          "Electric cars are environmentally friendly, they remain prohibitively expensive for average families."
        ],
        "correctIndex": 1,
        "explanation": "'However' là trạng từ liên kết: bắt buộc có dấu chấm phẩy (;) phía trước và dấu phẩy (,) phía sau khi nối 2 mệnh đề độc lập.",
        "explanationEn": "'However' is a conjunctive adverb requiring a semicolon before it and a comma after it when joining two independent clauses."
      },
      {
        "question": "Select the compound sentence with error-free FANBOYS punctuation:",
        "questionVi": "Chọn câu ghép dùng liên từ FANBOYS chuẩn dấu câu nhất:",
        "options": [
          "Remote work lowers office overheads, it also widens the hiring pool.",
          "Remote work lowers office overheads, and it also widens the hiring pool.",
          "Remote work lowers office overheads; and it also widens the hiring pool.",
          "Remote work lowers office overheads and, it also widens the hiring pool."
        ],
        "correctIndex": 1,
        "explanation": "Nối 2 mệnh đề độc lập bằng FANBOYS dùng dấu phẩy đứng TRƯỚC liên từ: 'Clause 1, and Clause 2'.",
        "explanationEn": "Place a comma directly before a FANBOYS coordinator ('and', 'but', 'so', 'yet') joining two independent clauses."
      }
    ]
  },
  {
    "id": "gr-b5-3",
    "title": "Logical Cause & Effect (Mối quan hệ nguyên nhân - kết quả, tránh bẫy lặp 'Because... so...')",
    "titleEn": "Logical Cause & Effect (Eliminating 'Because... so...')",
    "bandTarget": "Band 5.5 - 6.0",
    "bandLevel": "5.5",
    "formula": "Because + Clause 1, Clause 2 HOẶC S + V. As a result, S + V HOẶC S + leads to / results in + Noun phrase",
    "formulaEn": "Because + Clause 1, Clause 2   OR   S + V. As a result, S + V   OR   S + leads to / results in + Noun Phrase",
    "rationale": "Người học Việt Nam hay mắc thói quen nói 'Vì... nên...' dẫn đến viết sai 'Because... so...' trong cùng một câu tiếng Anh. Sử dụng linh hoạt 'As a result' hoặc 'leads to' giúp bài viết đạt chuẩn ngữ pháp Band 6.0 vững chắc.",
    "rationaleEn": "Avoid transferring the double conjunction 'Because... so...' from L1. Using a single subordinator ('Because'), a transition ('As a result,'), or a causal verb ('leads to + noun phrase') secures Band 6.0+ clarity.",
    "basicSentence": "Because air pollution is getting worse, so the government should plant more trees.",
    "band8Sentence": "Because atmospheric pollution is worsening rapidly, municipal authorities should implement extensive tree-planting programs.",
    "prompt": "Chuyển đổi câu nguyên nhân - kết quả sau sang dạng dùng 'leads to' + Cụm danh từ:",
    "promptEn": "Rewrite the cause-and-effect sentence cleanly using 'leads to' + Noun Phrase:",
    "testInput": "People eat too much junk food, so they suffer from health problems.",
    "modelAnswer": "Excessive consumption of junk food leads directly to severe health problems.",
    "drills": [
      {
        "question": "Which sentence expresses cause and effect without a double-conjunction error?",
        "questionVi": "Câu nào diễn đạt nguyên nhân – kết quả chuẩn xác, không mắc lỗi lặp liên từ?",
        "origin": "Many graduates lack practical workplace skills because they only study theory in university.",
        "correctPattern": "Many graduates focus excessively on theoretical knowledge at university. As a result, they lack essential practical workplace skills.",
        "options": [
          "Because many graduates focus excessively on theory, so they lack essential practical skills.",
          "Many graduates focus excessively on theoretical knowledge at university. As a result, they lack essential practical workplace skills.",
          "Because of many graduates focus on theory, they lack essential practical skills.",
          "Many graduates focus excessively on theory, as a result they lack practical skills."
        ],
        "correctIndex": 1,
        "explanation": "Dùng dấu chấm tách câu rồi mở đầu câu 2 bằng 'As a result,' hoàn toàn chuẩn ngữ pháp. Câu A lặp 'Because... so', câu C sai 'Because of + Clause', câu D mắc lỗi Comma Splice.",
        "explanationEn": "Starting a new sentence with 'As a result,' avoids both comma splices and double conjunctions ('Because... so')."
      },
      {
        "question": "Select the sentence using 'results in' accurately with a noun phrase:",
        "questionVi": "Chọn câu dùng 'results in' chuẩn xác với cụm danh từ:",
        "options": [
          "Chronic sleep deprivation results in students cannot concentrate in class.",
          "Chronic sleep deprivation results from poor academic performance.",
          "Chronic sleep deprivation results in diminished academic concentration.",
          "Because chronic sleep deprivation results in fatigue, so exam scores fall."
        ],
        "correctIndex": 2,
        "explanation": "'Results in + Cụm danh từ' chỉ hệ quả ('diminished academic concentration'), còn 'results from' chỉ nguyên nhân ngược lại.",
        "explanationEn": "'Results in' introduces an effect and must be followed by a noun phrase or gerund ('diminished academic concentration')."
      }
    ]
  },
  {
    "id": "gr-b6-1",
    "title": "Complex Contrast & Concession (Mệnh đề nhượng bộ: Although / While / Whereas)",
    "titleEn": "Complex Contrast & Concession (Although / While / Whereas)",
    "bandTarget": "Band 6.0 - 6.5",
    "bandLevel": "6.0",
    "formula": "While / Whereas / Although + Clause 1 (S + V), Clause 2 (S + V)",
    "formulaEn": "While / Whereas / Although + Clause 1 (S + V), Clause 2 (S + V)",
    "rationale": "Tiêu chuẩn cơ bản của Band 6.0 là viết được câu phức đúng ngữ pháp, tránh việc viết các câu đơn ngắn cụt lủn hoặc lạm dụng 'But'.",
    "rationaleEn": "Band 6.0–6.5 requires accurate complex sentences using subordinators like 'Although', 'While', and 'Whereas' instead of short fragmented sentences or repetitive 'But'.",
    "basicSentence": "Some people prefer online learning. Other people still like classroom study.",
    "band8Sentence": "While online education provides tremendous schedule flexibility, traditional classrooms offer superior face-to-face interaction.",
    "prompt": "Ghép 2 câu sau thành 1 câu phức tương phản dùng 'While' hoặc 'Whereas':",
    "promptEn": "Combine the two sentences into a complex contrast sentence using 'While' or 'Whereas':",
    "testInput": "Renewable energy produces minimal pollution. Fossil fuels emit massive amounts of carbon dioxide.",
    "modelAnswer": "While renewable energy produces minimal pollution, fossil fuels emit massive amounts of greenhouse gases.",
    "drills": [
      {
        "question": "Which sentence constructs a grammatically accurate concession clause with 'Although'?",
        "questionVi": "Câu nào dùng mệnh đề nhượng bộ 'Although' chuẩn xác nhất?",
        "origin": "Public transport is affordable. Many commuters still prefer using private cars.",
        "correctPattern": "Although public transport is highly affordable, many commuters still prefer using private vehicles.",
        "options": [
          "Although public transport is highly affordable, but many commuters still prefer private vehicles.",
          "Although public transport is highly affordable, many commuters still prefer using private vehicles.",
          "Despite public transport is highly affordable, many commuters still prefer private vehicles.",
          "Although affordable public transport, many commuters still prefer using private vehicles."
        ],
        "correctIndex": 1,
        "explanation": "'Although' đi với mệnh đề đầy đủ (S + V) và KHÔNG bao giờ đi kèm 'but' ở mệnh đề sau.",
        "explanationEn": "'Although' introduces a full clause (S + V) and must never be paired with 'but' in the main clause."
      },
      {
        "question": "Choose the cleanest Task 1 contrast sentence using 'whereas':",
        "questionVi": "Chọn câu đối chiếu số liệu Task 1 dùng 'whereas' chuẩn xác nhất:",
        "options": [
          "Solar output rose sharply, whereas coal consumption declined steadily.",
          "Solar output rose sharply. Whereas coal consumption declined steadily.",
          "Whereas solar output rose sharply, but coal consumption declined steadily.",
          "Solar output rose sharply whereas, coal consumption declined steadily."
        ],
        "correctIndex": 0,
        "explanation": "'Whereas' nối 2 mệnh đề đối lập trong cùng 1 câu phức (có dấu phẩy trước 'whereas'), không đứng lẻ thành 1 câu cụt (fragment).",
        "explanationEn": "'Whereas' joins two contrasting clauses inside a single complex sentence; standing alone after a period creates a sentence fragment."
      }
    ]
  },
  {
    "id": "gr-b6-2",
    "title": "Defining & Non-defining Relative Clauses (Mệnh đề quan hệ chính xác)",
    "titleEn": "Defining & Non-defining Relative Clauses",
    "bandTarget": "Band 6.0 - 6.5",
    "bandLevel": "6.5",
    "formula": "S + [who / which / whose + V / S + V] + Main Verb + O",
    "formulaEn": "S + [who / which / whose + Clause] + Main Verb + O   |   Main Clause, which + Singular Verb",
    "rationale": "Band 6.5 đòi hỏi sử dụng mệnh đề quan hệ để bổ nghĩa tự nhiên mà không mắc lỗi dấu phẩy hay nhầm lẫn giữa 'which' và 'that'.",
    "rationaleEn": "Band 6.5 demands accurate defining and non-defining relative clauses—including sentential ', which' clauses—without misusing commas or writing ', that'.",
    "basicSentence": "Children watch too much television. They often lack physical exercise.",
    "band8Sentence": "Children who spend excessive hours in front of screens often suffer from a lack of physical exercise.",
    "prompt": "Nối 2 câu thành 1 câu có mệnh đề quan hệ 'which' hoặc 'who':",
    "promptEn": "Join the two sentences using an accurate relative clause with 'which' or 'who':",
    "testInput": "Governments should invest in recycling facilities. These facilities help reduce landfill waste.",
    "modelAnswer": "Governments should invest in recycling facilities which play a crucial role in reducing landfill waste.",
    "drills": [
      {
        "question": "Which sentence uses a sentential relative clause (', which') accurately?",
        "questionVi": "Câu nào dùng mệnh đề quan hệ ', which' bổ nghĩa cho cả mệnh đề phía trước chuẩn xác?",
        "origin": "Many young people leave rural areas for cities. This leads to labor shortages in agriculture.",
        "correctPattern": "Many young people migrate to metropolitan areas, which leads to a severe shortage of agricultural workers.",
        "options": [
          "Many young people migrate to metropolitan areas, that leads to a severe shortage of agricultural workers.",
          "Many young people migrate to metropolitan areas, which lead to a severe shortage of agricultural workers.",
          "Many young people migrate to metropolitan areas, which leads to a severe shortage of agricultural workers.",
          "Many young people migrate to metropolitan areas which leads to a severe shortage of agricultural workers."
        ],
        "correctIndex": 2,
        "explanation": "Bổ nghĩa cho cả mệnh đề trước bắt buộc có dấu phẩy + 'which' + động từ SỐ ÍT ('leads'). Tuyệt đối không dùng 'that' sau dấu phẩy.",
        "explanationEn": "A sentential relative clause commenting on the entire preceding clause requires a comma, 'which' (never 'that'), and a singular verb ('leads')."
      },
      {
        "question": "Select the sentence using 'whose' accurately in an academic context:",
        "questionVi": "Chọn câu sử dụng đại từ sở hữu 'whose' chuẩn xác trong văn học thuật:",
        "options": [
          "Cities which public transport is unreliable often experience severe gridlock.",
          "Cities whose public transport is unreliable often experience severe gridlock.",
          "Cities who public transport is unreliable often experience severe gridlock.",
          "Cities whose their public transport is unreliable often experience severe gridlock."
        ],
        "correctIndex": 1,
        "explanation": "'Whose' thay cho tính từ sở hữu cho cả người lẫn vật ('Cities whose public transport...') và không lặp thêm 'their'.",
        "explanationEn": "'Whose' indicates possession for both people and things ('Cities whose public transport...') and replaces 'their'."
      }
    ]
  },
  {
    "id": "gr-b6-3",
    "title": "Passive Voice in Academic Arguments (Câu bị động học thuật)",
    "titleEn": "Passive Voice & Impersonal Register in Academic Arguments",
    "bandTarget": "Band 6.0 - 6.5",
    "bandLevel": "6.5",
    "formula": "It is widely argued/believed that + S + V... HOẶC S + should/must be + V3/ed",
    "formulaEn": "It is widely argued/believed that + S + V   OR   S + should/must be + V3/ed",
    "rationale": "Tránh dùng ngôi 'I think' hay 'People think'. Câu bị động tạo sự trang trọng và khách quan theo chuẩn IELTS Writing.",
    "rationaleEn": "Impersonal passive structures replace informal openings like 'People think' with objective academic distancing expected at Band 6.5–7.5.",
    "basicSentence": "I think the government must ban single-use plastic bags immediately.",
    "band8Sentence": "It is strongly argued that single-use plastic packaging should be prohibited by municipal authorities.",
    "prompt": "Chuyển câu chủ động mang tính cá nhân sang dạng bị động khách quan:",
    "promptEn": "Convert the personal active sentence into an objective academic passive structure:",
    "testInput": "We must encourage young people to choose vocational training.",
    "modelAnswer": "Young people should be actively encouraged to pursue vocational training careers.",
    "drills": [
      {
        "question": "Which sentence applies the impersonal passive structure accurately?",
        "questionVi": "Câu nào áp dụng cấu trúc bị động khách quan 'It is widely acknowledged that' chuẩn xác?",
        "origin": "People acknowledge that reading books improves memory and concentration.",
        "correctPattern": "It is widely acknowledged that regular reading significantly enhances cognitive focus and memory.",
        "options": [
          "It is widely acknowledging that regular reading significantly enhances cognitive focus and memory.",
          "It is widely acknowledged that regular reading significantly enhances cognitive focus and memory.",
          "It widely acknowledged that regular reading significantly enhances cognitive focus and memory.",
          "Regular reading is widely acknowledged enhancing cognitive focus and memory."
        ],
        "correctIndex": 1,
        "explanation": "Cấu trúc bị động khách quan chuẩn là 'It is + trạng từ + V3/ed + that + S + V' ('It is widely acknowledged that...').",
        "explanationEn": "The impersonal passive requires 'be + past participle' ('It is widely acknowledged that...'), or 'Subject + is acknowledged to + V'."
      },
      {
        "question": "Choose the accurate modal passive sentence for a Task 2 recommendation:",
        "questionVi": "Chọn câu bị động với động từ khuyết thiếu chuẩn xác cho câu đề xuất Task 2:",
        "options": [
          "Single-use plastics should be ban in all commercial supermarkets.",
          "Single-use plastics should banned in all commercial supermarkets.",
          "Single-use plastics should be banned in all commercial supermarkets.",
          "Single-use plastics should being banned in all commercial supermarkets."
        ],
        "correctIndex": 2,
        "explanation": "Bị động với modal verb luôn có dạng 'modal + be + V3/ed' ('should be banned').",
        "explanationEn": "Modal passive voice strictly follows 'modal + be + past participle' ('should be banned')."
      }
    ]
  },
  {
    "id": "gr-b7-1",
    "title": "Participle Clauses for Cause & Effect (Mệnh đề phân từ V-ing chỉ hệ quả)",
    "titleEn": "Participle Clauses for Cause & Effect (, thereby V-ing)",
    "bandTarget": "Band 7.0 - 7.5",
    "bandLevel": "7.0",
    "formula": "Main Clause (S + V + O), thereby / thus + V-ing + O",
    "formulaEn": "Main Clause (S + V + O), thereby / thus + V-ing + O",
    "rationale": "Điểm đặc trưng rõ nhất giúp bài viết vươn từ Band 6 lên Band 7 là dùng V-ing ở cuối câu để chỉ kết quả một cách mượt mà.",
    "rationaleEn": "Using a trailing present-participle clause (', thereby V-ing' or ', leading to') seamlessly links cause and consequence, elevating GRA from Band 6 to Band 7+.",
    "basicSentence": "Heavy traffic causes severe delays and this frustrates daily commuters.",
    "band8Sentence": "Heavy vehicular traffic causes severe daily delays, thereby frustrating commuters and lowering workplace productivity.",
    "prompt": "Nối vế chỉ kết quả thành cụm phân từ ', thereby V-ing':",
    "promptEn": "Convert the result clause into a trailing participle phrase (', thereby V-ing'):",
    "testInput": "Schools integrate coding into the curriculum and this prepares students for future tech jobs.",
    "modelAnswer": "Schools integrate programming into the core curriculum, thereby preparing students for future digital careers.",
    "drills": [
      {
        "question": "Which sentence replaces 'and this causes' with a fluent participle result clause?",
        "questionVi": "Câu nào thay thế 'and this causes' bằng mệnh đề phân từ chỉ hệ quả chuẩn Band 7.5?",
        "origin": "Fast food consumption is rising rapidly among teens, and this causes obesity rates to jump.",
        "correctPattern": "Fast food consumption is rising rapidly among adolescents, leading to a notable increase in obesity rates.",
        "options": [
          "Fast food consumption is rising rapidly among adolescents, led to a notable increase in obesity rates.",
          "Fast food consumption is rising rapidly among adolescents, leading to a notable increase in obesity rates.",
          "Fast food consumption is rising rapidly among adolescents, thereby leads to higher obesity rates.",
          "Fast food consumption is rising rapidly among adolescents, to lead to higher obesity rates."
        ],
        "correctIndex": 1,
        "explanation": "Mệnh đề phân từ chủ động chỉ kết quả dùng V-ing sau dấu phẩy (', leading to...'). Không dùng V chia thì ('leads') sau 'thereby' trong cụm phân từ.",
        "explanationEn": "Resulting participle clauses use the present participle (', leading to...' / ', thereby causing...'), never a finite verb after 'thereby'."
      },
      {
        "question": "Select the accurate sentence using ', thereby + V-ing':",
        "questionVi": "Chọn câu áp dụng chính xác cấu trúc ', thereby + V-ing':",
        "options": [
          "Subsidizing solar panels lowers household bills, thereby encourages wider adoption.",
          "Subsidizing solar panels lowers household bills, thereby encouraging wider adoption.",
          "Subsidizing solar panels lowers household bills, thereby to encourage wider adoption.",
          "Subsidizing solar panels lowers household bills thereby encouraging wider adoption."
        ],
        "correctIndex": 1,
        "explanation": "Đặt dấu phẩy trước 'thereby' và dùng V-ing ('encouraging') để diễn tả hệ quả trực tiếp của mệnh đề chính.",
        "explanationEn": "Place a comma before 'thereby' followed immediately by a V-ing participle ('thereby encouraging')."
      }
    ]
  },
  {
    "id": "gr-b7-2",
    "title": "Cleft Sentences for Emphasis (Câu chẻ nhấn mạnh: It is... that)",
    "titleEn": "Cleft Sentences for Emphasis (It is... that / What... is)",
    "bandTarget": "Band 7.0 - 7.5",
    "bandLevel": "7.0",
    "formula": "It is + [Yếu tố muốn nhấn mạnh: Danh từ / Cụm giới từ] + that + S + V...",
    "formulaEn": "It is + [Focused Element] + that + Clause   |   What + S + V + is + [Focused Element]",
    "rationale": "Band 7.0+ cần sự đa dạng cú pháp (variety of complex structures). Câu chẻ giúp tạo điểm nhấn dứt khoát cho luận điểm chính.",
    "rationaleEn": "Cleft sentences spotlight your core argument with authoritative precision, boosting Grammatical Range to Band 7.0–7.5+.",
    "basicSentence": "Financial instability primarily discourages young couples from having children.",
    "band8Sentence": "It is financial instability, rather than career ambition, that primarily discourages young couples from starting a family.",
    "prompt": "Viết lại câu sau dùng câu chẻ 'It is... that' để nhấn mạnh 'education':",
    "promptEn": "Rewrite the sentence using an 'It is... that' cleft structure to emphasize 'education':",
    "testInput": "Education plays the most crucial role in breaking the cycle of poverty.",
    "modelAnswer": "It is quality education that plays the most decisive role in breaking the generational cycle of poverty.",
    "drills": [
      {
        "question": "Which sentence applies an 'It is... that' cleft structure accurately?",
        "questionVi": "Câu nào áp dụng câu chẻ 'It is... that' để nhấn mạnh nguyên nhân chuẩn xác nhất?",
        "origin": "A lack of strict regulations causes widespread online fraud.",
        "correctPattern": "It is a lack of strict governmental regulations that enables widespread digital fraud to flourish.",
        "options": [
          "It is a lack of strict governmental regulations which enabling widespread digital fraud.",
          "It is a lack of strict governmental regulations that enables widespread digital fraud to flourish.",
          "It is a lack of strict governmental regulations what enables widespread digital fraud to flourish.",
          "There is a lack of strict governmental regulations that enables widespread digital fraud."
        ],
        "correctIndex": 1,
        "explanation": "Câu chẻ nhấn mạnh dùng đúng khung 'It is + [danh từ/cụm danh từ] + that + động từ chia theo chủ ngữ được nhấn mạnh' ('enables').",
        "explanationEn": "It-clefts follow 'It is + focused noun phrase + that + verb' (never 'what' or 'There is... that')."
      },
      {
        "question": "Choose the grammatically accurate 'What-cleft' sentence for Task 2:",
        "questionVi": "Chọn câu chẻ 'What-cleft' đúng ngữ pháp cho Writing Task 2:",
        "options": [
          "What urban planners need most are a coherent long-term transit strategy.",
          "What urban planners need most is a coherent long-term transit strategy.",
          "What do urban planners need most is a coherent long-term transit strategy.",
          "That urban planners need most is a coherent long-term transit strategy."
        ],
        "correctIndex": 1,
        "explanation": "Câu chẻ 'What + S + V' không đảo trợ động từ ('do') và chia động từ số ít ('is') khi đối tượng phía sau là số ít ('a coherent strategy').",
        "explanationEn": "What-clefts use declarative word order (no 'do') and match 'is' to the singular complement ('a coherent long-term transit strategy')."
      }
    ]
  },
  {
    "id": "gr-b7-3",
    "title": "Negative Inversion with 'Not only' (Đảo ngữ phủ định chuẩn Band 7.5)",
    "titleEn": "Negative Inversion with 'Not only... but also' (Band 7.5+)",
    "bandTarget": "Band 7.0 - 7.5",
    "bandLevel": "7.5",
    "formula": "Not only + Auxiliary (does/do/can/should) + S + V, but S + also + V...",
    "formulaEn": "Not only + Auxiliary (does/do/did/can/has) + S + bare V, but S + also + V...",
    "rationale": "Đảo ngữ là cấu trúc ăn điểm vàng trong tiêu chí Grammatical Range ở Band 7.5 khi được sử dụng tự nhiên và chính xác.",
    "rationaleEn": "Negative inversion is a signature Band 7.5–8.0 complex structure when deployed naturally with strict auxiliary–subject inversion.",
    "basicSentence": "Studying abroad improves foreign language fluency, and it also develops independence.",
    "band8Sentence": "Not only does studying abroad enhance foreign language proficiency, but it also fosters personal independence and resilience.",
    "prompt": "Chuyển câu sau sang dạng đảo ngữ bắt đầu bằng 'Not only does':",
    "promptEn": "Transform the sentence using negative inversion starting with 'Not only does':",
    "testInput": "Physical exercise reduces cardiovascular risk, and it also boosts mental well-being.",
    "modelAnswer": "Not only does regular exercise reduce cardiovascular risk, but it also substantially boosts mental well-being.",
    "drills": [
      {
        "question": "Which sentence applies negative inversion with 'Not only can' accurately?",
        "questionVi": "Câu nào áp dụng đảo ngữ 'Not only can' chuẩn xác hoàn toàn?",
        "origin": "Renewable energy can lower greenhouse emissions, and it can also generate new green jobs.",
        "correctPattern": "Not only can renewable energy lower greenhouse emissions, but it can also generate sustainable green employment.",
        "options": [
          "Not only renewable energy can lower emissions, but it can also generate sustainable green employment.",
          "Not only can renewable energy lowers emissions, but it can also generate sustainable green employment.",
          "Not only can renewable energy lower greenhouse emissions, but it can also generate sustainable green employment.",
          "Not only does renewable energy can lower emissions, but it also generates green employment."
        ],
        "correctIndex": 2,
        "explanation": "Đảo modal verb 'can' lên trước chủ ngữ 'renewable energy' và giữ động từ chính ở dạng nguyên mẫu ('lower').",
        "explanationEn": "Invert the modal auxiliary 'can' before the subject 'renewable energy' and keep the main verb in bare form ('lower')."
      },
      {
        "question": "Select the accurate negative inversion sentence with 'Rarely' or 'Only by':",
        "questionVi": "Chọn câu đảo ngữ chính xác với 'Rarely' hoặc 'Only by':",
        "options": [
          "Only by investing in public transit cities can solve chronic congestion.",
          "Only by investing in public transit can cities solve chronic congestion.",
          "Rarely governments have faced such an interconnected global crisis.",
          "Only by invest in public transit can cities solve chronic congestion."
        ],
        "correctIndex": 1,
        "explanation": "Sau 'Only by + V-ing', mệnh đề chính bắt buộc đảo ngữ: 'can cities solve' (không viết 'cities can solve').",
        "explanationEn": "After an opening 'Only by + V-ing' phrase, the main clause must invert auxiliary and subject ('can cities solve')."
      }
    ]
  },
  {
    "id": "gr-b7-4",
    "title": "Nominalization (Danh từ hóa nâng Band 7.0 -> 7.5)",
    "titleEn": "Nominalization (Academic Noun-Phrase Packaging for Band 7.5+)",
    "bandTarget": "Band 7.0 - 7.5",
    "bandLevel": "7.5",
    "formula": "Biến đổi [Động từ/Tính từ + liên từ] thành [Cụm danh từ học thuật: Noun + of + Noun]",
    "formulaEn": "Transform [Verb/Adjective Clause] → [Academic Noun Phrase + Causal Verb + Noun Phrase]",
    "rationale": "Danh từ hóa giúp câu văn súc tích, mang tính học thuật cao và tránh lối diễn đạt kể lể dài dòng của Band 6.",
    "rationaleEn": "Nominalization packs actions and qualities into concise academic noun phrases, replacing wordy Band 6 clauses with crisp Band 7.5–8.0 register.",
    "basicSentence": "Because the climate is changing rapidly, sea levels are rising worldwide.",
    "band8Sentence": "Rapid climate change has directly contributed to the worldwide rise in sea levels.",
    "prompt": "Danh từ hóa câu sau (invest -> investment, expand -> expansion):",
    "promptEn": "Nominalize the sentence below (e.g., invest → investment, decrease → reduction):",
    "testInput": "Because the city invested heavily in subway networks, traffic congestion decreased.",
    "modelAnswer": "Heavy municipal investment in subway networks resulted in a marked reduction in traffic congestion.",
    "drills": [
      {
        "question": "Which sentence nominalizes 'When people migrate to urban areas rapidly' most effectively?",
        "questionVi": "Câu nào danh từ hóa vế 'When people migrate to urban areas rapidly' chuẩn học thuật Band 7.5+?",
        "origin": "When people migrate to urban areas rapidly, it puts pressure on public housing.",
        "correctPattern": "The rapid migration of rural demographics to urban centers exerts intense pressure on public housing.",
        "options": [
          "The rapidly migration of rural people to cities puts pressure on public housing.",
          "The rapid migration of rural demographics to urban centers exerts intense pressure on public housing.",
          "Migrating rapidly to urban centers, it exerts intense pressure on public housing.",
          "Because the rapid migration to cities, it exerts pressure on public housing."
        ],
        "correctIndex": 1,
        "explanation": "'The rapid migration of...' dùng tính từ 'rapid' bổ nghĩa cho danh từ 'migration' và nối trực tiếp với động từ học thuật 'exerts' — không cần 'it' thừa.",
        "explanationEn": "'The rapid migration of...' correctly pairs adjective 'rapid' with noun 'migration' as the subject of 'exerts', avoiding redundant 'it'."
      },
      {
        "question": "Choose the cleanest nominalized rewrite of 'Because oil prices rose sharply, transport costs grew':",
        "questionVi": "Chọn câu danh từ hóa chuẩn nhất cho 'Because oil prices rose sharply, transport costs grew':",
        "options": [
          "The sharp rise in oil prices precipitated a surge in transportation costs.",
          "The sharply rise in oil prices caused transportation costs to grew.",
          "Because of the sharp rise in oil prices, so transportation costs surged.",
          "A sharp rising of oil prices has been increased transportation costs."
        ],
        "correctIndex": 0,
        "explanation": "Chuyển 'oil prices rose sharply' → 'The sharp rise in oil prices' và 'transport costs grew' → 'a surge in transportation costs', nối bằng động từ 'precipitated'.",
        "explanationEn": "Converts both clauses into dense noun phrases ('The sharp rise in oil prices' / 'a surge in transportation costs') linked by the transitive verb 'precipitated'."
      }
    ]
  },
  ...(COLLINS_GRAMMAR_FOR_IELTS_PACK || []),
  ...(IELTS_GRAMMAR_EXPANSION_PACK || [])
];

export { COLLINS_GRAMMAR_FOR_IELTS_PACK, IELTS_GRAMMAR_EXPANSION_PACK };

export const IELTS_THEMATIC_VOCAB_DECKS = [
  {
    "id": "deck-tech",
    "topicName": "Technology & Digital Life",
    "topicNameEn": "Technology & Digital Life",
    "topicNameVi": "Công nghệ & Đời sống số",
    "color": "from-blue-600 to-indigo-700",
    "cards": [
      {
        "id": "c-tech-b5-1",
        "term": "Access the Internet",
        "phonetic": "/ˈækses ði ˈɪntənet/",
        "wordType": "verb phrase / collocation",
        "meaningVi": "Truy cập mạng Internet (cụm cơ bản chuẩn xác)",
        "collocations": [
          "gain access to the Internet",
          "unrestricted Internet access",
          "daily access to the Internet"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Almost every contemporary household now has reliable access to the Internet for study and work.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b5-2",
        "term": "Electronic device",
        "phonetic": "/ɪˌlekˈtrɒnɪk dɪˈvaɪs/",
        "wordType": "noun phrase",
        "meaningVi": "Thiết bị điện tử cầm tay (điện thoại, máy tính...)",
        "collocations": [
          "overuse electronic devices",
          "dependent on electronic devices",
          "modern electronic devices"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Schoolchildren should not spend excessive hours staring at electronic devices each day.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b6-1",
        "term": "Digital device",
        "phonetic": "/ˈdɪdʒɪtl dɪˈvaɪs/",
        "wordType": "noun phrase",
        "meaningVi": "Thiết bị kỹ thuật số (smartphone, máy tính bảng...)",
        "collocations": [
          "rely on digital devices",
          "addicted to digital devices",
          "excessive use of digital devices"
        ],
        "bandScore": "6.0",
        "bandLevel": "6.0",
        "example": "Many teenagers spend over five hours daily interacting with digital devices.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b6-2",
        "term": "Technological advancement",
        "phonetic": "/ˌteknəˈlɒdʒɪkl ədˈvɑːnsmənt/",
        "wordType": "noun phrase",
        "meaningVi": "Sự tiến bộ của công nghệ",
        "collocations": [
          "rapid technological advancement",
          "benefit from technological advancements"
        ],
        "bandScore": "6.5",
        "bandLevel": "6.5",
        "example": "Rapid technological advancement has completely transformed communication across the globe.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b6-3",
        "term": "Virtual communication",
        "phonetic": "/ˈvɜːtʃuəl kəˌmjuːnɪˈkeɪʃn/",
        "wordType": "noun phrase",
        "meaningVi": "Giao tiếp trực tuyến qua không gian mạng",
        "collocations": [
          "replace face-to-face contact with virtual communication",
          "prefer virtual communication"
        ],
        "bandScore": "6.5",
        "bandLevel": "6.5",
        "example": "While virtual communication is convenient, it cannot entirely replace direct human connection.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b7-1",
        "term": "Automated workflows",
        "phonetic": "/ˈɔːtəmeɪtɪd ˈwɜːkfləʊz/",
        "wordType": "noun phrase",
        "meaningVi": "Quy trình làm việc được tự động hóa bằng phần mềm/AI",
        "collocations": [
          "streamline operations through automated workflows",
          "adopt automated workflows"
        ],
        "bandScore": "7.0",
        "bandLevel": "7.0",
        "example": "The implementation of automated workflows has eliminated many repetitive administrative duties.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b7-2",
        "term": "Disruptive innovation",
        "phonetic": "/dɪsˈrʌptɪv ˌɪnəˈveɪʃn/",
        "wordType": "noun phrase",
        "meaningVi": "Đổi mới sáng tạo mang tính đột phá làm thay đổi thị trường",
        "collocations": [
          "pioneer disruptive innovations",
          "harness disruptive innovation"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "Artificial intelligence represents a disruptive innovation capable of reshaping the modern workforce.",
        "mastery": "learning"
      },
      {
        "id": "c-tech-b7-3",
        "term": "Digital divide",
        "phonetic": "/ˈdɪdʒɪtl dɪˈvaɪd/",
        "wordType": "noun phrase",
        "meaningVi": "Khoảng cách công nghệ (giữa người tiếp cận được internet và người không)",
        "collocations": [
          "bridge the digital divide",
          "widen the digital divide"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "Governments must invest in rural broadband infrastructure to bridge the digital divide.",
        "mastery": "learning"
      }
    ]
  },
  {
    "id": "deck-env",
    "topicName": "Environment & Climate",
    "topicNameEn": "Environment & Climate",
    "topicNameVi": "Môi trường & Biến đổi khí hậu",
    "color": "from-emerald-600 to-teal-700",
    "cards": [
      {
        "id": "c-env-b5-1",
        "term": "Protect the environment",
        "phonetic": "/prəˈtekt ði ɪnˈvaɪrənmənt/",
        "wordType": "verb phrase / collocation",
        "meaningVi": "Bảo vệ môi trường (cụm diễn đạt căn bản)",
        "collocations": [
          "take action to protect the environment",
          "protect the natural environment",
          "campaigns to protect the environment"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Every individual should take practical actions to protect the natural environment.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b5-2",
        "term": "Air and water pollution",
        "phonetic": "/eər ənd ˈwɔːtə pəˈluːʃn/",
        "wordType": "noun phrase",
        "meaningVi": "Ô nhiễm không khí và nguồn nước",
        "collocations": [
          "tackle air and water pollution",
          "suffer from severe air pollution",
          "causes of water pollution"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Uncontrolled factory emissions cause severe air and water pollution in developing urban regions.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b6-1",
        "term": "Renewable energy",
        "phonetic": "/rɪˈnjuːəbl ˈenədʒi/",
        "wordType": "noun phrase",
        "meaningVi": "Năng lượng tái tạo (gió, mặt trời, thủy điện)",
        "collocations": [
          "transition to renewable energy",
          "generate renewable energy",
          "invest in renewable energy"
        ],
        "bandScore": "6.0",
        "bandLevel": "6.0",
        "example": "Transitioning to renewable energy is the most effective way to combat carbon pollution.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b6-2",
        "term": "Fossil fuels",
        "phonetic": "/ˈfɒsl fjuːəlz/",
        "wordType": "noun phrase",
        "meaningVi": "Nhiên liệu hóa thạch (than đá, dầu mỏ, khí đốt)",
        "collocations": [
          "heavy reliance on fossil fuels",
          "depletion of fossil fuels",
          "burn fossil fuels"
        ],
        "bandScore": "6.5",
        "bandLevel": "6.5",
        "example": "Our persistent reliance on fossil fuels accelerates environmental degradation.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b6-3",
        "term": "Ecological balance",
        "phonetic": "/ˌiːkəˈlɒdʒɪkl ˈbæləns/",
        "wordType": "noun phrase",
        "meaningVi": "Sự cân bằng sinh thái tự nhiên",
        "collocations": [
          "disrupt the ecological balance",
          "maintain ecological balance",
          "preserve ecological balance"
        ],
        "bandScore": "6.5",
        "bandLevel": "6.5",
        "example": "Deforestation disrupts the delicate ecological balance of tropical rainforests.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b7-1",
        "term": "Carbon footprint",
        "phonetic": "/ˈkɑːbən ˈfʊtprɪnt/",
        "wordType": "noun phrase",
        "meaningVi": "Lượng phát thải khí nhà kính (dấu chân carbon)",
        "collocations": [
          "minimize one's carbon footprint",
          "drastically reduce carbon footprints"
        ],
        "bandScore": "7.0",
        "bandLevel": "7.0",
        "example": "Promoting mass transit allows metropolises to significantly shrink their collective carbon footprint.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b7-2",
        "term": "Anthropogenic emissions",
        "phonetic": "/ˌænθrəpəˈdʒenɪk ɪˈmɪʃnz/",
        "wordType": "noun phrase",
        "meaningVi": "Khí thải do con người gây ra (thuật ngữ học thuật thay thế human pollution)",
        "collocations": [
          "curb anthropogenic emissions",
          "record levels of anthropogenic emissions"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "Scientific data confirms that global warming is predominantly driven by anthropogenic emissions.",
        "mastery": "learning"
      },
      {
        "id": "c-env-b7-3",
        "term": "Environmental degradation",
        "phonetic": "/ɪnˌvaɪrənˈmentl ˌdeɡrəˈdeɪʃn/",
        "wordType": "noun phrase",
        "meaningVi": "Sự suy thoái chất lượng môi trường sống",
        "collocations": [
          "combat environmental degradation",
          "halt environmental degradation",
          "suffer from environmental degradation"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "Unchecked industrial expansion will cause irreversible environmental degradation.",
        "mastery": "learning"
      }
    ]
  },
  {
    "id": "deck-soc",
    "topicName": "Society & Urban Life",
    "topicNameEn": "Society & Urban Life",
    "topicNameVi": "Xã hội & Đời sống đô thị",
    "color": "from-amber-600 to-rose-700",
    "cards": [
      {
        "id": "c-soc-b5-1",
        "term": "Healthy lifestyle",
        "phonetic": "/ˈhelθi ˈlaɪfstaɪl/",
        "wordType": "noun phrase",
        "meaningVi": "Lối sống lành mạnh, khoa học (từ vựng nền tảng)",
        "collocations": [
          "maintain a healthy lifestyle",
          "adopt a healthy lifestyle",
          "encourage a healthy lifestyle"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Regular physical exercise is the foundation for maintaining a healthy lifestyle.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b5-2",
        "term": "Job opportunity",
        "phonetic": "/dʒɒb ˌɒpəˈtjuːnəti/",
        "wordType": "noun phrase",
        "meaningVi": "Cơ hội việc làm",
        "collocations": [
          "create more job opportunities",
          "equal job opportunities",
          "lack of job opportunities"
        ],
        "bandScore": "5.5",
        "bandLevel": "5.5",
        "example": "Metropolitan areas attract young graduates because they offer a wider variety of job opportunities.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b6-1",
        "term": "Cost of living",
        "phonetic": "/kɒst əv ˈlɪvɪŋ/",
        "wordType": "noun phrase",
        "meaningVi": "Chi phí sinh hoạt hàng ngày",
        "collocations": [
          "rising cost of living",
          "cope with the high cost of living",
          "affordable cost of living"
        ],
        "bandScore": "6.0",
        "bandLevel": "6.0",
        "example": "The soaring cost of living in capital cities forces many workers to move to suburbs.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b6-2",
        "term": "Traffic congestion",
        "phonetic": "/ˈtræfɪk kənˈdʒestʃən/",
        "wordType": "noun phrase",
        "meaningVi": "Ùn tắc giao thông giờ cao điểm",
        "collocations": [
          "ease traffic congestion",
          "alleviate traffic congestion",
          "suffer from chronic traffic congestion"
        ],
        "bandScore": "6.5",
        "bandLevel": "6.5",
        "example": "Constructing underground subways is an effective solution to alleviate traffic congestion.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b6-3",
        "term": "Higher education",
        "phonetic": "/ˌhaɪər edʒuˈkeɪʃn/",
        "wordType": "noun phrase",
        "meaningVi": "Bậc học đại học và sau đại học",
        "collocations": [
          "pursue higher education",
          "subsidize higher education",
          "access to higher education"
        ],
        "bandScore": "6.0",
        "bandLevel": "6.0",
        "example": "Equitable access to higher education allows disadvantaged students to improve their social status.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b7-1",
        "term": "Socio-economic disparity",
        "phonetic": "/ˌsəʊsiəʊ ˌekəˈnɒmɪk dɪˈspærəti/",
        "wordType": "noun phrase",
        "meaningVi": "Sự chênh lệch giàu nghèo / bất bình đẳng xã hội",
        "collocations": [
          "widen socio-economic disparity",
          "bridge socio-economic disparities"
        ],
        "bandScore": "7.0",
        "bandLevel": "7.0",
        "example": "Unequal access to quality healthcare noticeably widens existing socio-economic disparities.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b7-2",
        "term": "Demographic shift",
        "phonetic": "/ˌdeməˈɡræfɪk ʃɪft/",
        "wordType": "noun phrase",
        "meaningVi": "Sự chuyển dịch cơ cấu dân số (ví dụ: già hóa dân số)",
        "collocations": [
          "undergo a major demographic shift",
          "cope with demographic shifts"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "The ongoing demographic shift toward an aging population strains national healthcare budgets.",
        "mastery": "learning"
      },
      {
        "id": "c-soc-b7-3",
        "term": "Urban sprawl",
        "phonetic": "/ˈɜːbən sprɔːl/",
        "wordType": "noun phrase",
        "meaningVi": "Sự mở rộng tự phát và phân tán tràn lan của đô thị",
        "collocations": [
          "curb unchecked urban sprawl",
          "contain urban sprawl"
        ],
        "bandScore": "7.5",
        "bandLevel": "7.5",
        "example": "Compact urban planning is necessary to curb the detrimental effects of urban sprawl.",
        "mastery": "learning"
      }
    ]
  }
];

let _cachedHaroldLevineDecks = null;
export async function loadHaroldLevineDecks() {
  if (_cachedHaroldLevineDecks) return _cachedHaroldLevineDecks;
  const mod = await import('./haroldLevine22000Data.js');
  _cachedHaroldLevineDecks = mod.HAROLD_LEVINE_22000_DECKS || [];
  return _cachedHaroldLevineDecks;
}

export const CAMBRIDGE_SYNONYM_PAIRS = [
  {
    "id": "syn-1",
    "questionStem": "solve / tackle a problem",
    "passageMatch": "address / overcome / mitigate a dilemma / crisis",
    "category": "Problem Solving"
  },
  {
    "id": "syn-2",
    "questionStem": "significant / dramatic decrease",
    "passageMatch": "precipitous plunge / sharp downturn / substantial drop",
    "category": "Trends & Quantities"
  },
  {
    "id": "syn-3",
    "questionStem": "rely heavily on",
    "passageMatch": "be excessively dependent upon / place reliance on",
    "category": "Relationships"
  },
  {
    "id": "syn-4",
    "questionStem": "financial assistance / funding",
    "passageMatch": "state subsidy / grant / monetary sponsorship",
    "category": "Finance & Economy"
  },
  {
    "id": "syn-5",
    "questionStem": "harmful / detrimental impact",
    "passageMatch": "adverse repercussions / pernicious consequences",
    "category": "Effects & Outcomes"
  },
  {
    "id": "syn-6",
    "questionStem": "traditional methods",
    "passageMatch": "conventional practices / orthodox techniques",
    "category": "Methods & Practices"
  },
  {
    "id": "syn-7",
    "questionStem": "disclose / reveal information",
    "passageMatch": "divulge / unveil / make public",
    "category": "Communication"
  },
  {
    "id": "syn-8",
    "questionStem": "annual / every year",
    "passageMatch": "per annum / yearly occurrence",
    "category": "Time & Frequency"
  },
  {
    "id": "syn-9",
    "questionStem": "skeptical / doubtful about",
    "passageMatch": "express reservations / dispute the validity of",
    "category": "Attitudes & Opinions"
  },
  {
    "id": "syn-10",
    "questionStem": "imitate / copy",
    "passageMatch": "emulate / replicate / mirror",
    "category": "Actions & Behaviour"
  },
  {
    "id": "syn-11",
    "questionStem": "limit / restrict",
    "passageMatch": "constrain / curtail / impede",
    "category": "Control & Governance"
  },
  {
    "id": "syn-12",
    "questionStem": "unexpected finding",
    "passageMatch": "counter-intuitive discovery / surprising revelation",
    "category": "Research & Science"
  },
  {
    "id": "syn-13",
    "questionStem": "resemble / look like",
    "passageMatch": "bear striking similarities to / share morphological traits",
    "category": "Appearance & Traits"
  },
  {
    "id": "syn-14",
    "questionStem": "artificial / man-made",
    "passageMatch": "synthetic / manufactured / engineered",
    "category": "Materials & Nature"
  },
  {
    "id": "syn-15",
    "questionStem": "dangerous / risky",
    "passageMatch": "perilous / hazardous / precarious",
    "category": "Risk & Safety"
  },
  {
    "id": "syn-16",
    "questionStem": "flourish / thrive",
    "passageMatch": "burgeon / proliferate / boom",
    "category": "Growth & Success"
  },
  {
    "id": "syn-17",
    "questionStem": "initial / early stage",
    "passageMatch": "embryonic phase / nascent period / inception",
    "category": "Time & Phases"
  },
  {
    "id": "syn-18",
    "questionStem": "mandatory / compulsory",
    "passageMatch": "obligatory / legally required / statutory",
    "category": "Law & Rules"
  },
  {
    "id": "syn-19",
    "questionStem": "scarce / rare",
    "passageMatch": "deficient / sparsely distributed / meagre",
    "category": "Quantities & Availability"
  },
  {
    "id": "syn-20",
    "questionStem": "primary cause",
    "passageMatch": "root catalyst / chief determinant / prime driving factor",
    "category": "Causality"
  },
  {
    "id": "syn-21",
    "questionStem": "expand / grow rapidly",
    "passageMatch": "mushroom / surge exponentially / escalate",
    "category": "Growth & Scale"
  },
  {
    "id": "syn-22",
    "questionStem": "accurate / precise",
    "passageMatch": "unimpeachable / rigorous / exacting fidelity",
    "category": "Accuracy & Truth"
  },
  {
    "id": "syn-23",
    "questionStem": "obstacle / barrier",
    "passageMatch": "impediment / hurdle / bottleneck",
    "category": "Difficulties"
  },
  {
    "id": "syn-24",
    "questionStem": "enhance / improve",
    "passageMatch": "bolster / enrich / augment",
    "category": "Optimization"
  },
  {
    "id": "syn-25",
    "questionStem": "destroy / devastate",
    "passageMatch": "decimate / obliterate / wreak havoc upon",
    "category": "Destruction"
  },
  {
    "id": "syn-26",
    "questionStem": "allocate / distribute",
    "passageMatch": "apportion / earmark / disperse",
    "category": "Resources"
  },
  {
    "id": "syn-27",
    "questionStem": "continuous / uninterrupted",
    "passageMatch": "incessant / perpetual / unremitting",
    "category": "Continuity"
  },
  {
    "id": "syn-28",
    "questionStem": "crucial / vital",
    "passageMatch": "pivotal / paramount / indispensable",
    "category": "Importance"
  },
  {
    "id": "syn-29",
    "questionStem": "isolate / separate",
    "passageMatch": "quarantine / segregate / cloister",
    "category": "Division & Space"
  },
  {
    "id": "syn-30",
    "questionStem": "inevitable / unavoidable",
    "passageMatch": "inescapable / fated / bound to happen",
    "category": "Certainty"
  },
  {
    "id": "syn-31",
    "questionStem": "prosperous / wealthy",
    "passageMatch": "affluent / opulent / well-heeled",
    "category": "Wealth & Prosperity"
  },
  {
    "id": "syn-32",
    "questionStem": "abandon / discard",
    "passageMatch": "relinquish / forgo / repudiate",
    "category": "Loss & Renunciation"
  },
  {
    "id": "syn-33",
    "questionStem": "comprehend / understand",
    "passageMatch": "fathom / grasp the nuances / discern",
    "category": "Cognition & Learning"
  },
  {
    "id": "syn-34",
    "questionStem": "deter / discourage",
    "passageMatch": "dissuade / disincentivize / put off",
    "category": "Influence & Deterrence"
  },
  {
    "id": "syn-35",
    "questionStem": "controversial / debatable",
    "passageMatch": "contentious / polarising / disputed",
    "category": "Debate & Contention"
  },
  {
    "id": "syn-36",
    "questionStem": "plentiful / abundant",
    "passageMatch": "copious / bountiful / profuse",
    "category": "Quantities"
  },
  {
    "id": "syn-37",
    "questionStem": "accelerate / speed up",
    "passageMatch": "expedite / precipitate / catalyse",
    "category": "Speed & Change"
  },
  {
    "id": "syn-38",
    "questionStem": "obscure / unclear",
    "passageMatch": "opaque / ambiguous / enigmatic",
    "category": "Clarity & Perception"
  },
  {
    "id": "syn-39",
    "questionStem": "genuine / authentic",
    "passageMatch": "bona fide / legitimate / unadulterated",
    "category": "Authenticity"
  },
  {
    "id": "syn-40",
    "questionStem": "fragile / delicate",
    "passageMatch": "vulnerable / brittle / susceptible",
    "category": "Resilience"
  },
  {
    "id": "syn-41",
    "questionStem": "consequence / result",
    "passageMatch": "aftermath / outcome / upshot",
    "category": "Results"
  },
  {
    "id": "syn-42",
    "questionStem": "coincide with / happen simultaneously",
    "passageMatch": "synchronise / overlap with / concur",
    "category": "Time & Concurrence"
  },
  {
    "id": "syn-43",
    "questionStem": "prohibit / forbid",
    "passageMatch": "interdict / ban / disallow",
    "category": "Law & Prohibition"
  },
  {
    "id": "syn-44",
    "questionStem": "superficial / shallow",
    "passageMatch": "cursory / cosmetic / skin-deep",
    "category": "Depth & Quality"
  },
  {
    "id": "syn-45",
    "questionStem": "indigenous / native",
    "passageMatch": "endemic / aboriginal / local inhabitant",
    "category": "Nature & Anthropology"
  },
  {
    "id": "syn-46",
    "questionStem": "alleviate / lessen",
    "passageMatch": "assuage / mollify / attenuate",
    "category": "Relief & Mitigation"
  },
  {
    "id": "syn-47",
    "questionStem": "intricate / complex",
    "passageMatch": "labyrinthine / convoluted / multifaceted",
    "category": "Complexity"
  },
  {
    "id": "syn-48",
    "questionStem": "temporary / short-lived",
    "passageMatch": "transient / ephemeral / evanescent",
    "category": "Time & Ephemerality"
  },
  {
    "id": "syn-49",
    "questionStem": "unpredictable / erratic",
    "passageMatch": "capricious / volatile / whimsical",
    "category": "Stability & Volatility"
  },
  {
    "id": "syn-50",
    "questionStem": "ubiquitous / everywhere",
    "passageMatch": "omnipresent / pervasive / widespread",
    "category": "Ubiquity & Distribution"
  }
];
