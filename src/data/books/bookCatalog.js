/**
 * Book Review Studio — Lightweight Catalog & Dynamic Chunk Loader
 * Keeps the main bundle minimal by lazy-loading full book content & synced audio timelines on demand.
 */

export const BOOK_CATALOG = [
  {
    id: 'atomic-habits',
    slug: 'atomic-habits',
    title: 'Atomic Habits',
    subtitle: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones',
    author: 'James Clear',
    year: 2018,
    category: 'Behavioral Psychology',
    categoryVi: 'Tâm lý học Hành vi',
    cefrLevel: 'C1',
    estimatedMinutes: 10,
    chaptersCount: 6,
    mcqCount: 6,
    essayCount: 2,
    voiceLabel: 'Andrew (Warm Storytelling US)',
    coverGradient: 'from-amber-500 via-orange-600 to-rose-700',
    accentColor: 'amber',
    taglineEn: 'Why tiny, 1% improvements compound into remarkable transformation — and why systems always beat goals.',
    taglineVi: 'Tại sao những cải thiện nhỏ bé 1% mỗi ngày lại tạo ra sức mạnh lãi kép phi thường — và vì sao hệ thống luôn thắng mục tiêu.'
  },
  {
    id: 'deep-work',
    slug: 'deep-work',
    title: 'Deep Work',
    subtitle: 'Rules for Focused Success in a Distracted World',
    author: 'Cal Newport',
    year: 2016,
    category: 'Productivity & Cognition',
    categoryVi: 'Năng suất & Nhận thức',
    cefrLevel: 'C1–C2',
    estimatedMinutes: 9,
    chaptersCount: 6,
    mcqCount: 6,
    essayCount: 2,
    voiceLabel: 'Brian (Articulate Documentary US)',
    coverGradient: 'from-blue-600 via-indigo-700 to-slate-900',
    accentColor: 'indigo',
    taglineEn: 'Why distraction-free concentration is the rarest, most valuable superpower in the modern knowledge economy.',
    taglineVi: 'Tại sao khả năng tập trung sâu không bị phân tâm lại là siêu năng lực hiếm hoi và đắt giá nhất trong nền kinh tế tri thức hiện đại.'
  },
  {
    id: 'thinking-fast-and-slow',
    slug: 'thinking-fast-and-slow',
    title: 'Thinking, Fast and Slow',
    subtitle: 'The Two Systems That Drive the Way We Think and Decide',
    author: 'Daniel Kahneman',
    year: 2011,
    category: 'Behavioral Economics',
    categoryVi: 'Kinh tế học Hành vi',
    cefrLevel: 'C2',
    estimatedMinutes: 10,
    chaptersCount: 6,
    mcqCount: 6,
    essayCount: 2,
    voiceLabel: 'Ryan (Thoughtful Academic UK)',
    coverGradient: 'from-violet-600 via-purple-700 to-fuchsia-900',
    accentColor: 'violet',
    taglineEn: 'Inside the mind’s hidden dual engine — why human intuition is both astonishingly fast and systematically flawed.',
    taglineVi: 'Bên trong cỗ máy tư duy hai hệ thống của trí não — vì sao trực giác con người vừa nhanh đến kinh ngạc lại vừa sai lệch có hệ thống.'
  },
  {
    id: 'psychology-of-money',
    slug: 'psychology-of-money',
    title: 'The Psychology of Money',
    subtitle: 'Timeless Lessons on Wealth, Greed, and Happiness',
    author: 'Morgan Housel',
    year: 2020,
    category: 'Finance & Decision-Making',
    categoryVi: 'Tài chính & Tư duy Ra quyết định',
    cefrLevel: 'C1',
    estimatedMinutes: 10,
    chaptersCount: 6,
    mcqCount: 6,
    essayCount: 2,
    voiceLabel: 'Emma (Warm Conversational US)',
    coverGradient: 'from-emerald-600 via-teal-700 to-cyan-900',
    accentColor: 'emerald',
    taglineEn: 'Doing well with money has little to do with how smart you are — and everything to do with how you behave.',
    taglineVi: 'Thành công về tài chính ít liên quan đến việc bạn thông minh đến đâu — mà phụ thuộc gần như hoàn toàn vào cách bạn hành xử.'
  },
  {
    id: 'sapiens',
    slug: 'sapiens',
    title: 'Sapiens: A Brief History of Humankind',
    subtitle: 'How Shared Fictions, Agriculture, and Science Built the Modern World',
    author: 'Yuval Noah Harari',
    year: 2011,
    category: 'History & Anthropology',
    categoryVi: 'Lịch sử & Nhân học',
    cefrLevel: 'C2',
    estimatedMinutes: 10,
    chaptersCount: 6,
    mcqCount: 6,
    essayCount: 2,
    voiceLabel: 'Sonia (Expressive Documentary UK)',
    coverGradient: 'from-rose-600 via-red-700 to-amber-900',
    accentColor: 'rose',
    taglineEn: 'How an unremarkable African ape conquered the planet through shared stories — and whether progress truly made us happier.',
    taglineVi: 'Cách một loài linh trưởng tầm thường chinh phục hành tinh nhờ những câu chuyện chung — và liệu tiến bộ có thực sự giúp ta hạnh phúc hơn.'
  }
];

const BOOK_LOADERS = {
  'atomic-habits': () => import('./atomicHabits.js').then((m) => m.ATOMIC_HABITS_BOOK),
  'deep-work': () => import('./deepWork.js').then((m) => m.DEEP_WORK_BOOK),
  'thinking-fast-and-slow': () => import('./thinkingFastAndSlow.js').then((m) => m.THINKING_FAST_AND_SLOW_BOOK),
  'psychology-of-money': () => import('./psychologyOfMoney.js').then((m) => m.PSYCHOLOGY_OF_MONEY_BOOK),
  'sapiens': () => import('./sapiens.js').then((m) => m.SAPIENS_BOOK)
};

const TIMING_LOADERS = {
  'atomic-habits': () => import('./timings/atomic-habits.json').then((m) => m.default || m),
  'deep-work': () => import('./timings/deep-work.json').then((m) => m.default || m),
  'thinking-fast-and-slow': () => import('./timings/thinking-fast-and-slow.json').then((m) => m.default || m),
  'psychology-of-money': () => import('./timings/psychology-of-money.json').then((m) => m.default || m),
  'sapiens': () => import('./timings/sapiens.json').then((m) => m.default || m)
};

export async function loadBookWithTimings(slug) {
  const bookLoader = BOOK_LOADERS[slug];
  if (!bookLoader) return null;

  const [book, timings] = await Promise.all([
    bookLoader(),
    TIMING_LOADERS[slug]
      ? TIMING_LOADERS[slug]().catch(() => null)
      : Promise.resolve(null)
  ]);

  return {
    ...book,
    timings: timings || null
  };
}
