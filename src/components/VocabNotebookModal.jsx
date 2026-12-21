import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Bookmark, 
  Plus, 
  Trash2, 
  Search, 
  X, 
  Sparkles, 
  BookOpen, 
  Brain, 
  RotateCw, 
  Check, 
  Clock, 
  Award,
  Layers,
  Volume2,
  Dumbbell,
  Pencil
} from 'lucide-react';
import VocabPracticePanel from './VocabPracticePanel';
import IrregularVerbsPanel from './IrregularVerbsPanel';
import IdiomsPanel from './IdiomsPanel';
import { PhrasePronunciationBar, ExampleWithAudio } from './VocabPronunciationParts';
import { useIpaLookup } from '../utils/ipaService';
import { getMasteryLevel } from '../utils/vocabPractice';
import { speakText } from '../utils/speechAudio';
import { IELTS_TOPICS } from '../data/topics';
import { 
  getDueItems, 
  isItemDue,
  calculateNextReview, 
  initSrsItem, 
  SRS_GRADES 
} from '../utils/srsService';
import { getLocalizedVocabMeaning, getLocalizedTopicName } from '../utils/vocabLocalization';
import { useTranslation } from '../i18n';

const MASTERY_STYLES = {
  new: 'bg-slate-100 text-slate-500',
  learning: 'bg-amber-100 text-amber-700',
  familiar: 'bg-blue-100 text-blue-700',
  mastered: 'bg-emerald-100 text-emerald-700'
};
const MASTERY_LABELS = {
  new: { en: 'New', vi: 'Mới' },
  learning: { en: 'Learning', vi: 'Đang học' },
  familiar: { en: 'Familiar', vi: 'Quen' },
  mastered: { en: 'Mastered', vi: 'Thuộc' }
};

export default function VocabNotebookModal({
  isOpen,
  initialOpenAdd = false,
  initialTab,
  onClose,
  vocabList = [],
  onAddVocab,
  onDeleteVocab,
  onClearAll,
  onUpdateVocab
}) {
  const { t, isEn } = useTranslation();

  const [activeTab, setActiveTab] = useState(initialTab || 'list'); // 'list' | 'srs' | 'practice' | 'irregular'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [masteryFilter, setMasteryFilter] = useState('all'); // 'all' | 'due' | 'new' | 'learning' | 'familiar' | 'mastered'
  const [isAdding, setIsAdding] = useState(Boolean(initialOpenAdd));
  const [sortMode, setSortMode] = useState('newest'); // 'newest' | 'az' | 'za'
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 24;

  // Inline Edit State
  const [editingId, setEditingId] = useState(null);
  const [editPhrase, setEditPhrase] = useState('');
  const [editCollocation, setEditCollocation] = useState('');
  const [editMeaningVi, setEditMeaningVi] = useState('');
  const [editExample, setEditExample] = useState('');
  const [editTopic, setEditTopic] = useState('tech');

  // Form State
  const [phrase, setPhrase] = useState('');
  const [collocation, setCollocation] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [example, setExample] = useState('');
  const [topic, setTopic] = useState('tech');

  useEffect(() => {
    if (isOpen && initialOpenAdd) {
      setActiveTab('list');
      setIsAdding(true);
    }
  }, [isOpen, initialOpenAdd]);

  // Flashcard SRS State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedSessionCount, setReviewedSessionCount] = useState(0);

  const normalizePhrase = (s) => (s || '').trim().replace(/\s+/g, ' ').toLowerCase();

  // Memoized due & filtered lists so typing in search/forms stays fast on large vaults
  const dueItems = useMemo(() => getDueItems(vocabList), [vocabList]);

  const filteredVocabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vocabList.filter(v => {
      if (selectedTopic !== 'all' && v.topic !== selectedTopic) return false;
      if (masteryFilter === 'due' && !isItemDue(v)) return false;
      if (masteryFilter !== 'all' && masteryFilter !== 'due' && getMasteryLevel(v) !== masteryFilter) return false;
      if (q) {
        const match =
          v.phrase?.toLowerCase().includes(q) ||
          v.collocation?.toLowerCase().includes(q) ||
          v.meaningVi?.toLowerCase().includes(q) ||
          v.meaningEn?.toLowerCase().includes(q) ||
          v.example?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortMode === 'az') return (a.phrase || '').localeCompare(b.phrase || '', 'en', { sensitivity: 'base' });
      if (sortMode === 'za') return (b.phrase || '').localeCompare(a.phrase || '', 'en', { sensitivity: 'base' });
      return 0; // 'newest' keeps stored order (newest first)
    });
  }, [vocabList, selectedTopic, masteryFilter, searchQuery, sortMode]);

  // Sync tab with initialTab only when modal opens (never override user tab switches)
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (isOpen && !wasOpenRef.current && initialTab) {
      setActiveTab(initialTab);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialTab]);

  // Escape closes the full-screen vault when not typing in an input
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && e.target?.tagName !== 'INPUT' && e.target?.tagName !== 'SELECT') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const switchTab = (nextTab) => {
    setActiveTab(nextTab);
    if (nextTab === 'srs') {
      setIsFlipped(false);
      setCurrentCardIndex(0);
    }
    if (typeof window !== 'undefined') {
      try {
        const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '');
        const isIrregularPath = pathname === '/irregular-verbs' || pathname === '/dong-tu-bat-quy-tac';
        const isIdiomPath = pathname === '/idiom' || pathname === '/idioms' || pathname === '/thanh-ngu';
        if (nextTab === 'irregular' && !isIrregularPath) {
          window.history.replaceState({ modal: 'notebook', tab: 'irregular' }, '', '/irregular-verbs');
        } else if (nextTab === 'idioms' && !isIdiomPath) {
          window.history.replaceState({ modal: 'notebook', tab: 'idioms' }, '', '/idiom');
        } else if (nextTab !== 'irregular' && nextTab !== 'idioms' && (isIrregularPath || isIdiomPath)) {
          window.history.replaceState({ modal: 'notebook' }, '', '/vocab-vault');
        }
      } catch (e) {}
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredVocabs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedVocabs = filteredVocabs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const currentCard = dueItems[currentCardIndex] || null;

  const visiblePhrases = useMemo(
    () => [
      ...pagedVocabs.flatMap(v => [v.phrase, v.collocation].filter(Boolean)),
      ...(currentCard ? [currentCard.phrase] : [])
    ],
    [pagedVocabs, currentCard]
  );
  const { getWordIpa, getPhraseIpa } = useIpaLookup(isOpen ? visiblePhrases : []);

  if (!isOpen) return null;

  const existingPhrase = phrase.trim()
    ? vocabList.find(v => normalizePhrase(v.phrase) === normalizePhrase(phrase))
    : null;
  const editDuplicate = editingId && editPhrase.trim()
    ? vocabList.find(v => v.id !== editingId && normalizePhrase(v.phrase) === normalizePhrase(editPhrase))
    : null;

  // Compact page list: 1 … 4 5 [6] 7 8 … 20
  const pageNumbers = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) pageNumbers.push(p);
    else if (pageNumbers[pageNumbers.length - 1] !== '…') pageNumbers.push('…');
  }
  const goToPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));

  const isAddFormValid = Boolean(
    phrase.trim() &&
    collocation.trim() &&
    example.trim() &&
    meaningVi.trim() &&
    !existingPhrase
  );

  const handleCreateVocab = (e) => {
    e.preventDefault();
    if (!phrase.trim() || !collocation.trim() || !example.trim() || !meaningVi.trim()) return;
    if (existingPhrase) return; // duplicate: warning is shown inline
    const newVocab = initSrsItem({
      id: `vocab-${Date.now()}`,
      phrase: phrase.trim(),
      collocation: collocation.trim(),
      meaningVi: meaningVi.trim(),
      example: example.trim(),
      topic,
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
    onAddVocab(newVocab);
    setPhrase('');
    setCollocation('');
    setMeaningVi('');
    setExample('');
    setIsAdding(false);
  };

  const startEditVocab = (item) => {
    setEditingId(item.id);
    setEditPhrase(item.phrase || '');
    setEditCollocation(item.collocation || '');
    setEditMeaningVi(item.meaningVi || item.meaning || '');
    setEditExample(item.example || '');
    setEditTopic(item.topic || 'tech');
  };

  const handleSaveEdit = (e, item) => {
    e.preventDefault();
    if (!editPhrase.trim() || !editMeaningVi.trim() || editDuplicate || !onUpdateVocab) return;
    onUpdateVocab({
      ...item,
      phrase: editPhrase.trim(),
      collocation: editCollocation.trim(),
      meaningVi: editMeaningVi.trim(),
      example: editExample.trim(),
      topic: editTopic
    });
    setEditingId(null);
  };

  const handleRateCard = (grade) => {
    if (!currentCard) return;
    const updated = calculateNextReview(currentCard, grade);
    if (onUpdateVocab) {
      onUpdateVocab(updated);
    } else if (onAddVocab) {
      // Fallback update if onUpdateVocab not explicitly provided
      onAddVocab(updated);
    }
    setReviewedSessionCount(prev => prev + 1);
    setIsFlipped(false);
    if (currentCardIndex >= dueItems.length - 1) {
      setCurrentCardIndex(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col w-screen h-dvh overflow-hidden overscroll-contain animate-in fade-in duration-150 pb-[env(safe-area-inset-bottom)]">
      <div className="bg-white w-full h-full flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="bg-slate-900 text-white p-3.5 sm:p-5 flex items-center justify-between shrink-0 min-w-0 gap-2">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Bookmark className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-xl font-bold truncate">
                  {isEn ? 'Personal Lexicon & Vocab Vault' : 'Sổ Tay Từ Vựng Vàng (Vocab Vault)'}
                </h2>
                {dueItems.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black animate-pulse shrink-0">
                    {isEn ? `${dueItems.length} due` : `${dueItems.length} cần ôn`}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isEn 
                  ? 'Spaced Repetition (SM-2) system cultivating C1/C2 Academic Collocations'
                  : 'Hệ thống lặp lại ngắt quãng (Spaced Repetition SM-2) bồi dưỡng từ vựng C1/C2'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label={isEn ? "Close" : "Đóng"}
            title={isEn ? "Close" : "Đóng"}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (List vs Flashcard SRS) */}
        <div className="flex items-center border-b border-slate-200 bg-slate-100 px-3 sm:px-5 pt-2 shrink-0 space-x-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => switchTab('list')}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'list'
                ? 'bg-white text-slate-900 border-t-2 border-amber-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>{isEn ? `Vocabulary List (${vocabList.length})` : `Danh Sách Từ Vựng (${vocabList.length})`}</span>
          </button>

          <button
            onClick={() => switchTab('srs')}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'srs'
                ? 'bg-white text-red-600 border-t-2 border-red-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-red-500" />
            <span>{isEn ? 'Flashcards & SM-2' : 'Ôn Luyện Flashcard SM-2'}</span>
            {dueItems.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-100 text-red-700 text-[10px] font-black">
                {dueItems.length}
              </span>
            )}
          </button>

          <button
            onClick={() => switchTab('practice')}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'practice'
                ? 'bg-white text-emerald-700 border-t-2 border-emerald-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isEn ? 'Practice' : 'Luyện Tập'}</span>
          </button>

          <button
            onClick={() => switchTab('irregular')}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'irregular'
                ? 'bg-white text-indigo-700 border-t-2 border-indigo-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
            <span>{isEn ? 'Irregular Verbs' : 'Động Từ Bất Quy Tắc'}</span>
          </button>

          <button
            onClick={() => switchTab('idioms')}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'idioms'
                ? 'bg-white text-rose-700 border-t-2 border-rose-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>{isEn ? 'Idioms & Proverbs' : 'Thành Ngữ'}</span>
          </button>
        </div>

        {/* TAB 3: ACTIVE RECALL PRACTICE */}
        {activeTab === 'practice' && (
          <VocabPracticePanel vocabList={vocabList} isEn={isEn} onUpdateVocab={onUpdateVocab} />
        )}

        {/* TAB 4: IRREGULAR VERBS (OPEN TO ALL USERS) */}
        {activeTab === 'irregular' && (
          <IrregularVerbsPanel vocabList={vocabList} isEn={isEn} onAddVocab={onAddVocab} />
        )}

        {/* TAB 5: IDIOMS & PROVERBS (OPEN TO ALL USERS, /idiom) */}
        {activeTab === 'idioms' && (
          <IdiomsPanel vocabList={vocabList} isEn={isEn} onAddVocab={onAddVocab} />
        )}

        {/* TAB 1: TRUYỀN THỐNG (LIST VIEW) */}
        {activeTab === 'list' && (
          <>
            {/* Toolbar */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  placeholder={isEn ? "Search vocabulary or meaning..." : "Tìm từ vựng hoặc nghĩa tiếng Việt..."}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between">
                <select
                  value={selectedTopic}
                  onChange={(e) => { setSelectedTopic(e.target.value); setPage(1); }}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all">{isEn ? 'All Topics' : 'Tất cả chủ đề'}</option>
                  {IELTS_TOPICS.map(t => (
                    <option key={t.id} value={t.id}>{isEn ? t.name : (t.vi || t.name)}</option>
                  ))}
                </select>

                <select
                  value={masteryFilter}
                  onChange={(e) => { setMasteryFilter(e.target.value); setPage(1); }}
                  aria-label={isEn ? 'Filter by mastery' : 'Lọc theo mức thuộc'}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="all">{isEn ? 'All Levels' : 'Mọi mức độ'}</option>
                  <option value="due">{isEn ? 'Due now' : 'Cần ôn'}</option>
                  <option value="new">{isEn ? 'New' : 'Mới'}</option>
                  <option value="learning">{isEn ? 'Learning' : 'Đang học'}</option>
                  <option value="familiar">{isEn ? 'Familiar' : 'Quen'}</option>
                  <option value="mastered">{isEn ? 'Mastered' : 'Thuộc'}</option>
                </select>

                <select
                  value={sortMode}
                  onChange={(e) => { setSortMode(e.target.value); setPage(1); }}
                  aria-label={isEn ? 'Sort vocabulary' : 'Sắp xếp từ vựng'}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="newest">{isEn ? 'Newest first' : 'Mới nhất'}</option>
                  <option value="az">{isEn ? 'A → Z' : 'A → Z'}</option>
                  <option value="za">{isEn ? 'Z → A' : 'Z → A'}</option>
                </select>

                <button
                  onClick={() => setIsAdding(!isAdding)}
                  className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAdding ? (isEn ? 'Close' : 'Đóng') : (isEn ? 'Add Word' : 'Thêm Từ')}</span>
                </button>
              </div>
            </div>

            {/* Vocab List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {isAdding && (
                <form onSubmit={handleCreateVocab} className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3 shadow-2xs mb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <div className="font-bold text-xs text-amber-900">
                      {isEn ? 'Add New Vocabulary to Vault' : 'Thêm Từ Vựng Mới Vào Sổ Tay'}
                    </div>
                    <div className="text-[11px] font-medium text-amber-700">
                      {isEn
                        ? 'Required: Word + Collocation + Example Sentence (synced to Pronunciation Studio)'
                        : 'Bắt buộc đủ 3 trường: Từ + Cụm từ đi kèm + Câu ví dụ (đồng bộ sang Luyện Phát Âm)'}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder={isEn ? "1. English word *" : "1. Từ tiếng Anh (Word) *"}
                      value={phrase}
                      onChange={e => setPhrase(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-bold"
                    />
                    <input
                      type="text"
                      required
                      placeholder={isEn ? "2. Common collocation / phrase *" : "2. Cụm từ hay đi kèm (Collocation) *"}
                      value={collocation}
                      onChange={e => setCollocation(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-semibold"
                    />
                    <input
                      type="text"
                      required
                      placeholder={isEn ? "Meaning / definition *" : "Nghĩa tiếng Việt *"}
                      value={meaningVi}
                      onChange={e => setMeaningVi(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? "3. Example sentence containing this word *" : "3. Câu ví dụ có chứa từ đó *"}
                    value={example}
                    onChange={e => setExample(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                  {existingPhrase && (
                    <div role="alert" className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                      {isEn
                        ? `"${existingPhrase.phrase}" already exists in your vault.`
                        : `"${existingPhrase.phrase}" đã tồn tại trong sổ tay của bạn.`}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <select
                      value={topic}
                      onChange={e => setTopic(e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-amber-200 text-xs bg-white text-slate-700"
                    >
                      {IELTS_TOPICS.map(t => (
                        <option key={t.id} value={t.id}>{isEn ? t.name : (t.vi || t.name)}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      {!isAddFormValid && !existingPhrase && (
                        <span className="text-[11px] text-amber-700 font-medium hidden sm:inline">
                          {isEn ? 'Fill all required fields (*) to save' : 'Nhập đủ các trường (*) để lưu'}
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={!isAddFormValid}
                        className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isEn ? 'Save Vocabulary' : 'Lưu Từ Vựng'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {filteredVocabs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {pagedVocabs.map((v, idx) => (
                    <div key={v.id || idx} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1.5 group hover:border-amber-300 transition-all">
                      {editingId && editingId === v.id ? (
                        <form onSubmit={(e) => handleSaveEdit(e, v)} className="space-y-2">
                          <input
                            type="text"
                            value={editPhrase}
                            onChange={(e) => setEditPhrase(e.target.value)}
                            placeholder={isEn ? 'Word...' : 'Từ vựng...'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-amber-300 text-xs font-bold focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editCollocation}
                            onChange={(e) => setEditCollocation(e.target.value)}
                            placeholder={isEn ? 'Collocation / phrase...' : 'Cụm từ hay đi kèm...'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editMeaningVi}
                            onChange={(e) => setEditMeaningVi(e.target.value)}
                            placeholder={isEn ? 'Meaning...' : 'Nghĩa...'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editExample}
                            onChange={(e) => setEditExample(e.target.value)}
                            placeholder={isEn ? 'Example sentence...' : 'Câu ví dụ...'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                          />
                          <select
                            value={editTopic}
                            onChange={(e) => setEditTopic(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            {IELTS_TOPICS.map(t => (
                              <option key={t.id} value={t.id}>{isEn ? t.name : (t.vi || t.name)}</option>
                            ))}
                          </select>
                          {editDuplicate && (
                            <div className="text-[11px] text-red-600 font-semibold">
                              {isEn ? `"${editDuplicate.phrase}" already exists.` : `"${editDuplicate.phrase}" đã tồn tại.`}
                            </div>
                          )}
                          <div className="flex justify-end gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              {isEn ? 'Cancel' : 'Hủy'}
                            </button>
                            <button
                              type="submit"
                              disabled={Boolean(editDuplicate) || !editPhrase.trim() || !editMeaningVi.trim()}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-40"
                            >
                              {isEn ? 'Save' : 'Lưu'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-slate-900 group-hover:text-amber-600 transition-colors">
                              {v.phrase}
                            </span>
                            <div className="flex items-center space-x-1">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${MASTERY_STYLES[getMasteryLevel(v)]}`}>
                                {isEn ? MASTERY_LABELS[getMasteryLevel(v)].en : MASTERY_LABELS[getMasteryLevel(v)].vi}
                              </span>
                              <button
                                onClick={() => speakText(v.phrase)}
                                className="p-1 text-slate-300 hover:text-amber-600 transition-colors cursor-pointer"
                                title={isEn ? 'Listen' : 'Nghe phát âm'}
                                aria-label={isEn ? 'Listen' : 'Nghe phát âm'}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => speakText(v.phrase, { rate: 0.65 })}
                                className="px-1 py-0.5 rounded text-[9px] font-bold text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                                title={isEn ? 'Listen slowly (0.65x)' : 'Nghe chậm (0.65x)'}
                              >
                                0.7x
                              </button>
                              {onUpdateVocab && v.id && (
                                <button
                                  onClick={() => startEditVocab(v)}
                                  className="p-1 text-slate-300 hover:text-blue-600 transition-colors cursor-pointer"
                                  title={isEn ? 'Edit word' : 'Sửa từ'}
                                  aria-label={isEn ? 'Edit word' : 'Sửa từ'}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {v.intervalDays > 0 && (
                                <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 text-[9px] font-bold" title={isEn ? `Review interval: ${v.intervalDays} days` : `Chu kỳ ôn: ${v.intervalDays} ngày`}>
                                  {v.intervalDays}d
                                </span>
                              )}
                              <button
                                onClick={() => onDeleteVocab(v.id || idx)}
                                className="p-1 text-slate-300 hover:text-red-600 transition-colors cursor-pointer"
                                title={isEn ? "Delete this word" : "Xóa từ này"}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <PhrasePronunciationBar
                            phrase={v.phrase}
                            ipa={v.ipa || getPhraseIpa(v.phrase)}
                            getWordIpa={getWordIpa}
                            isEn={isEn}
                          />

                          <p className="text-xs text-slate-600 font-medium">
                            {getLocalizedVocabMeaning(v, isEn)}
                          </p>

                          {v.collocation && (
                            <div className="flex items-center justify-between gap-1.5 text-[11px] text-amber-800 bg-amber-50/70 px-2 py-1 rounded border border-amber-100">
                              <span className="font-semibold truncate">
                                <span className="text-amber-600 font-bold mr-1">{isEn ? 'Collocation:' : 'Cụm đi kèm:'}</span>
                                {v.collocation}
                              </span>
                              <button
                                type="button"
                                onClick={() => speakText(v.collocation)}
                                className="p-0.5 text-amber-500 hover:text-amber-700 transition-colors cursor-pointer shrink-0"
                                title={isEn ? 'Listen collocation' : 'Nghe cụm từ'}
                                aria-label={isEn ? 'Listen collocation' : 'Nghe cụm từ'}
                              >
                                <Volume2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          <ExampleWithAudio example={v.example} isEn={isEn} />
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  {isEn 
                    ? 'No vocabulary in notebook yet. Use Paraphrase search or bookmark collocations from sample essays and AI examiner feedback!' 
                    : 'Chưa có từ vựng nào trong sổ. Hãy tra từ điển Paraphrase hoặc bấm lưu từ bài mẫu và nhận xét của giám khảo AI!'}
                </div>
              )}

              {filteredVocabs.length > PAGE_SIZE && (
                <nav
                  aria-label={isEn ? 'Vocabulary pages' : 'Phân trang từ vựng'}
                  className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 border-t border-slate-100"
                >
                  <span className="text-[11px] text-slate-500 font-medium">
                    {isEn
                      ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredVocabs.length)} of ${filteredVocabs.length}`
                      : `Hiển thị ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredVocabs.length)} / ${filteredVocabs.length} từ`}
                  </span>
                  <div className="flex items-center flex-wrap justify-center gap-1">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isEn ? 'Prev' : 'Trước'}
                    </button>
                    {pageNumbers.map((p, i) => p === '…' ? (
                      <span key={`gap-${i}`} className="px-1 text-xs text-slate-400">…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        aria-current={p === currentPage ? 'page' : undefined}
                        className={`min-w-[32px] px-2 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          p === currentPage
                            ? 'bg-amber-500 border-amber-500 text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isEn ? 'Next' : 'Sau'}
                    </button>
                  </div>
                </nav>
              )}
            </div>
          </>
        )}

        {/* TAB 2: CHẾ ĐỘ ÔN TẬP FLASHCARD SM-2 */}
        {activeTab === 'srs' && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center space-y-6">
            {dueItems.length > 0 && currentCard ? (
              <div className="w-full max-w-md space-y-5">
                
                {/* Progress bar */}
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>{isEn ? `Flashcard ${currentCardIndex + 1} / ${dueItems.length}` : `Thẻ ôn tập ${currentCardIndex + 1} / ${dueItems.length}`}</span>
                  <span className="text-emerald-600 font-bold">{isEn ? `Reviewed this session: ${reviewedSessionCount}` : `Đã ôn phiên này: ${reviewedSessionCount}`}</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-rose-500 h-full transition-all"
                    style={{ width: `${((currentCardIndex + 1) / dueItems.length) * 100}%` }}
                  />
                </div>

                {/* Flashcard Box */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="min-h-[220px] p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl flex flex-col items-center justify-center text-center cursor-pointer border border-slate-700 hover:border-amber-500/50 transition-all select-none space-y-3 relative group"
                >
                  <div className="absolute top-3 right-3 text-[10px] text-slate-400 font-medium flex items-center space-x-1">
                    <RotateCw className="w-3 h-3 group-hover:rotate-180 transition-transform" />
                    <span>{isEn ? 'Click to flip' : 'Nhấp để lật'}</span>
                  </div>

                  {!isFlipped ? (
                    <>
                      <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                        {isEn ? 'COLLOCATION / ACADEMIC TERM' : 'COLLOCATION / THUẬT NGỮ'}
                      </div>
                      <div className="text-2xl font-black text-white tracking-wide px-4">
                        {currentCard.phrase}
                      </div>
                      <PhrasePronunciationBar
                        phrase={currentCard.phrase}
                        ipa={currentCard.ipa || getPhraseIpa(currentCard.phrase)}
                        getWordIpa={getWordIpa}
                        isEn={isEn}
                        dark
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); speakText(currentCard.phrase); }}
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 cursor-pointer"
                          aria-label={isEn ? 'Listen' : 'Nghe phát âm'}
                          title={isEn ? 'Listen' : 'Nghe phát âm'}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); speakText(currentCard.phrase, { rate: 0.65 }); }}
                          className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 text-[11px] font-bold cursor-pointer"
                          title={isEn ? 'Listen slowly' : 'Nghe chậm'}
                        >
                          0.7x
                        </button>
                      </div>
                      <p className="text-xs text-slate-400 pt-2">
                        {isEn ? '(Recall the meaning and how to use it in IELTS...)' : '(Thử nhớ nghĩa tiếng Việt và cách dùng trong IELTS...)'}
                      </p>
                    </>
                  ) : (
                    <div className="space-y-3 animate-in fade-in zoom-in-95 duration-150">
                      <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                        {isEn ? 'Meaning & Context' : 'Ý Nghĩa & Ngữ Cảnh'}
                      </div>
                      <div className="text-xl font-bold text-amber-300">
                        {getLocalizedVocabMeaning(currentCard, isEn)}
                      </div>
                      <div className="max-w-sm">
                        <ExampleWithAudio example={currentCard.example} isEn={isEn} dark />
                      </div>
                    </div>
                  )}
                </div>

                {/* SRS Rating Actions (Only visible when card is flipped) */}
                {isFlipped ? (
                  <div className="space-y-2 animate-in fade-in duration-150">
                    <div className="text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {isEn ? 'Rate your recall ability:' : 'Đánh giá mức độ ghi nhớ của bạn:'}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        onClick={() => handleRateCard(SRS_GRADES.AGAIN)}
                        className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-center transition-all cursor-pointer font-bold text-xs"
                      >
                        <span className="block text-sm">🔴</span>
                        <span>{isEn ? 'Again' : 'Quên'}</span>
                        <span className="block text-[9px] text-red-500 font-normal">{isEn ? '1 day' : '1 ngày'}</span>
                      </button>

                      <button
                        onClick={() => handleRateCard(SRS_GRADES.HARD)}
                        className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-center transition-all cursor-pointer font-bold text-xs"
                      >
                        <span className="block text-sm">🟡</span>
                        <span>{isEn ? 'Hard' : 'Khó'}</span>
                        <span className="block text-[9px] text-amber-500 font-normal">{isEn ? '2-3 days' : '2-3 ngày'}</span>
                      </button>

                      <button
                        onClick={() => handleRateCard(SRS_GRADES.GOOD)}
                        className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-center transition-all cursor-pointer font-bold text-xs"
                      >
                        <span className="block text-sm">🟢</span>
                        <span>{isEn ? 'Good' : 'Tốt'}</span>
                        <span className="block text-[9px] text-emerald-500 font-normal">{isEn ? '4-7 days' : '4-7 ngày'}</span>
                      </button>

                      <button
                        onClick={() => handleRateCard(SRS_GRADES.EASY)}
                        className="p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-center transition-all cursor-pointer font-bold text-xs"
                      >
                        <span className="block text-sm">🔵</span>
                        <span>{isEn ? 'Easy' : 'Rất Dễ'}</span>
                        <span className="block text-[9px] text-blue-500 font-normal">{isEn ? '10+ days' : '10+ ngày'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-xs text-slate-400">
                    {isEn 
                      ? 'Click the card above to reveal the answer before rating your recall.' 
                      : 'Bấm vào thẻ bài ở trên để xem đáp án trước khi đánh giá mức độ nhớ.'}
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-10 space-y-3 max-w-sm">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
                  🎉
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  {isEn ? 'All Reviews Completed for Today!' : 'Hoàn Thành Ôn Tập Hôm Nay!'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isEn 
                    ? `All ${vocabList.length} vocabulary items have been scheduled. Return tomorrow following your Spaced Repetition interval!` 
                    : `Tất cả ${vocabList.length} từ vựng trong sổ tay đều đã được xếp lịch ôn tập khoa học. Hãy quay lại vào ngày mai theo chu kỳ Spaced Repetition!`}
                </p>
                <button
                  onClick={() => setActiveTab('list')}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {isEn ? 'View Vocabulary List' : 'Xem Danh Sách Từ Vựng'}
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
