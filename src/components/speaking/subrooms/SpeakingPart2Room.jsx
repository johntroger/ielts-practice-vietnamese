import React, { useState } from 'react';
import { 
  Sparkles, 
  GraduationCap, 
  Trash2, 
  Volume2, 
  Clock, 
  Loader2, 
  CheckCircle2, 
  RotateCcw, 
  Square, 
  Mic, 
  AlertCircle,
  BookOpen,
  ChevronDown
} from 'lucide-react';
import SpeechWaveVisualizer from '../SpeechWaveVisualizer';
import SpeakingPacingBar from '../SpeakingPacingBar';
import SpeakingFillerTracker from '../SpeakingFillerTracker';
import UniversalStoryArchetypesModal from '../UniversalStoryArchetypesModal';
import { openTheoryModalWithContext } from '../../../services/theoryContextService';
import { useTranslation } from '../../../context/LanguageContext';


/**
 * SpeakingPart2Room Sub-component
 * Encapsulates Cambridge Long Turn (Part 2) practice workflow:
 * - Cue card selection & header actions
 * - 60s note-taking prep timer & 4-quadrant mindmap notes
 * - Real-time 2-minute 4-stage SpeakingPacingBar
 * - Audio visualizer, live transcript, AI refinement & playback
 * - Band 8.5 model answers
 */
export default function SpeakingPart2Room({
  activeP2Card,
  part2Cards = [],
  selectedP2CueCardId,
  setSelectedP2CueCardId,
  hideMastered,
  masteredIds = [],
  onToggleMastered,
  onDeleteP2Card,
  onOpenTopicModal,
  handleReadText,
  prepSecondsRemaining,
  isPrepping,
  handleStartPart2Prep,
  speakSecondsElapsed,
  isPart2Speaking,
  speechEngine,
  handleRefineTranscriptWithAI,
  isRefiningTranscript,
  refiningClipKey,
  refinedClips = {},
  handleTogglePart2Speaking,
  isMicConnecting,
  micErrorDetail,
  handleRequestMicPermissionDirectly,
  setMicErrorDetail,
  renderAudioPlayback,
  showSampleAnswer,
  setShowSampleAnswer,
  setIsPart2Speaking,
  setIsPrepping,
  setSpeakSecondsElapsed
}) {
  const { isEn } = useTranslation();
  const [isArchetypesModalOpen, setIsArchetypesModalOpen] = useState(false);
  const [customQuadrantNotes, setCustomQuadrantNotes] = useState(null);
  const [showMindmapNotes, setShowMindmapNotes] = useState(false);

  // Tạm thời ẩn tất cả các nút sinh đề bằng AI trên giao diện để tinh gọn theo yêu cầu
  const SHOW_AI_GENERATOR_BUTTONS = false;

  // Mobile Strategy Tools Dropdown State & Ref
  const [isStrategyMenuOpen, setIsStrategyMenuOpen] = useState(false);
  const strategyMenuRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (strategyMenuRef.current && !strategyMenuRef.current.contains(e.target)) {
        setIsStrategyMenuOpen(false);
      }
    };
    if (isStrategyMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isStrategyMenuOpen]);

  const displayedCards = React.useMemo(() => {
    return hideMastered ? part2Cards.filter(c => !masteredIds.includes(c.id)) : part2Cards;
  }, [part2Cards, hideMastered, masteredIds]);

  const currentCardIndex = React.useMemo(() => {
    const idx = displayedCards.findIndex(c => c.id === selectedP2CueCardId);
    return idx >= 0 ? idx : 0;
  }, [displayedCards, selectedP2CueCardId]);

  const handlePrevCard = () => {
    if (displayedCards.length === 0) return;
    const newIdx = (currentCardIndex - 1 + displayedCards.length) % displayedCards.length;
    setSelectedP2CueCardId(displayedCards[newIdx].id);
    setShowSampleAnswer(false);
    setSpeakSecondsElapsed(0);
    setIsPart2Speaking(false);
    setIsPrepping(false);
    speechEngine.resetTranscript();
  };

  const handleNextCard = () => {
    if (displayedCards.length === 0) return;
    const newIdx = (currentCardIndex + 1) % displayedCards.length;
    setSelectedP2CueCardId(displayedCards[newIdx].id);
    setShowSampleAnswer(false);
    setSpeakSecondsElapsed(0);
    setIsPart2Speaking(false);
    setIsPrepping(false);
    speechEngine.resetTranscript();
  };

  if (!activeP2Card) return null;

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 animate-in fade-in duration-150 shadow-xl">
      
      {/* Header & Cue Card Selector */}
      <div className="space-y-3 border-b border-slate-800 pb-3 sm:pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {isEn ? 'Part 2 Long Turn (2-Minute Monologue)' : 'Part 2 Long Turn (2 Phút Nói)'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">{activeP2Card.category}</span>
            {onToggleMastered && activeP2Card.id && (
              <button
                type="button"
                onClick={() => onToggleMastered(activeP2Card.id)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-colors flex items-center space-x-1 cursor-pointer border ${
                  masteredIds.includes(activeP2Card.id)
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
                }`}
                title={
                  masteredIds.includes(activeP2Card.id)
                    ? (isEn ? 'Mastered Cue Card (Click to unmark)' : 'Đã thuộc Cue Card này (Bấm để bỏ đánh dấu)')
                    : (isEn ? 'Mark Cue Card as mastered' : 'Đánh dấu đã thuộc Cue Card này')
                }
              >
                <GraduationCap className="w-3 h-3" />
                <span>{isEn ? (masteredIds.includes(activeP2Card.id) ? 'Mastered' : 'Master') : (masteredIds.includes(activeP2Card.id) ? 'Đã thuộc' : 'Thuộc Card')}</span>
              </button>
            )}
            {activeP2Card.isCustom && onDeleteP2Card && (
              <button
                onClick={() => {
                  if (window.confirm(isEn ? `Are you sure you want to delete Cue Card "${activeP2Card.title}"?` : `Bạn có chắc muốn xóa Cue Card "${activeP2Card.title}"?`)) {
                    onDeleteP2Card(activeP2Card.id);
                  }
                }}
                className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                title={isEn ? 'Delete this custom Cue Card' : 'Xóa Cue Card tự tạo này'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* DESKTOP (>= sm) */}
          <div className="hidden sm:flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsArchetypesModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-bold border border-purple-500/40 transition-all cursor-pointer flex items-center space-x-1.5 shadow-md shadow-purple-950/40"
              title={isEn ? 'Open 5 Universal Story Archetypes to adapt any forecast prompt' : 'Mở bộ 5 Cốt Truyện Vạn Năng để bẻ lái mọi đề Forecast Part 2'}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isEn ? '5 Story Archetypes' : '5 Cốt Truyện Vạn Năng'}</span>
            </button>

            <button
              type="button"
              onClick={() => openTheoryModalWithContext({
                skill: 'speaking',
                category: 'part2',
                subType: 'storytelling',
                topicId: 'storytelling-part2',
                title: 'Kỹ Thuật Storytelling Dòng Thời Gian PPF (Part 2)'
              })}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-purple-300 text-xs font-bold border border-purple-800/60 transition-colors cursor-pointer flex items-center space-x-1.5 shadow-xs"
              title={isEn ? 'Open 2-minute pacing and Past-Present-Future timeline strategy guide' : 'Mở cẩm nang chiến thuật căn nhịp 2 phút và phân bổ thì Past - Present - Future'}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>{isEn ? '2-Min Pacing Guide' : 'Cẩm Nang Pacing 2P'}</span>
            </button>

            {/* ADD CUE CARD BUTTON (AI / MANUAL - Tạm thời ẩn theo yêu cầu) */}
            {SHOW_AI_GENERATOR_BUTTONS && (
              <button
                onClick={() => onOpenTopicModal && onOpenTopicModal(2)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-purple-900/30 cursor-pointer shrink-0 transition-transform active:scale-95"
                title={isEn ? 'Generate new Part 2 Cue Card with AI' : 'Thêm Cue Card luyện tập Part 2 mới bằng AI'}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-200" />
                <span>{isEn ? '+ Generate Cue Card (AI)' : '+ Sinh Cue Card Bằng AI'}</span>
              </button>
            )}
          </div>

          {/* MOBILE (< sm) */}
          <div className="flex sm:hidden items-center justify-between gap-1.5 shrink-0 w-full pt-1">
            {SHOW_AI_GENERATOR_BUTTONS && (
              <button
                onClick={() => onOpenTopicModal && onOpenTopicModal(2)}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[11px] font-black shadow-md flex items-center justify-center space-x-1 cursor-pointer"
                title={isEn ? 'Generate new Part 2 Cue Card with AI' : 'Thêm Cue Card luyện tập Part 2 mới bằng AI'}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-200" />
                <span>{isEn ? '+ Cue Card (AI)' : '+ Sinh Card AI'}</span>
              </button>
            )}

            <div className="relative shrink-0" ref={strategyMenuRef}>
              <button
                type="button"
                onClick={() => setIsStrategyMenuOpen(prev => !prev)}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer shadow-2xs shrink-0 ${
                  isStrategyMenuOpen
                    ? 'bg-purple-900/70 text-purple-200 border-purple-500/60 ring-1 ring-purple-400/40'
                    : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-slate-700'
                }`}
                title={isEn ? "Open Part 2 strategy guides" : "Mở cẩm nang chiến thuật Part 2"}
              >
                <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                <span>{isEn ? 'Strategy' : 'Chiến Thuật'}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${isStrategyMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isStrategyMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 z-50 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-2 min-w-[220px] space-y-1 animate-in fade-in zoom-in-95 text-slate-200">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-1 flex items-center justify-between">
                    <span>{isEn ? 'Part 2 Strategy' : 'Chiến Thuật Part 2'}</span>
                    <Sparkles className="w-3 h-3 text-amber-300" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsStrategyMenuOpen(false);
                      setIsArchetypesModalOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 text-amber-200 flex items-center space-x-2.5 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                    <div className="flex-1 truncate">
                      <span>{isEn ? '5 Story Archetypes' : '5 Cốt Truyện Vạn Năng'}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {isEn ? 'Adapt any prompt' : 'Bẻ lái mọi đề Forecast'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsStrategyMenuOpen(false);
                      openTheoryModalWithContext({
                        skill: 'speaking',
                        category: 'part2',
                        subType: 'storytelling',
                        topicId: 'storytelling-part2',
                        title: isEn ? 'PPF Timeline Storytelling Technique (Part 2)' : 'Kỹ Thuật Storytelling Dòng Thời Gian PPF (Part 2)'
                      });
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 text-purple-200 flex items-center space-x-2.5 cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
                    <div className="flex-1 truncate">
                      <span>{isEn ? '2-Min Pacing Guide' : 'Cẩm Nang Pacing 2 Phút'}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        Past - Present - Future
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cue Card Selection Bar with Prev/Next Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950/70 p-2.5 sm:p-3 rounded-xl border border-slate-800/80">
          <div className="flex-1 min-w-0 pr-0 sm:pr-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              {isEn ? 'Selected Cue Card Topic:' : 'Chủ đề Cue Card đang chọn:'}
            </span>
            <h3 className="text-sm sm:text-base font-black text-white truncate" title={activeP2Card.title}>
              {activeP2Card.title}
            </h3>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Prev / Next Buttons */}
            <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 rounded-xl p-0.5">
              <button
                type="button"
                onClick={handlePrevCard}
                disabled={displayedCards.length <= 1}
                className="px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg cursor-pointer transition-colors"
                title={isEn ? "Previous cue card" : "Thẻ Cue Card trước"}
              >
                ◀
              </button>
              <span className="px-1.5 text-[11px] font-black text-purple-300 min-w-[50px] text-center">
                {displayedCards.length > 0 ? `${currentCardIndex + 1} / ${displayedCards.length}` : '0 / 0'}
              </span>
              <button
                type="button"
                onClick={handleNextCard}
                disabled={displayedCards.length <= 1}
                className="px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg cursor-pointer transition-colors"
                title={isEn ? "Next cue card" : "Thẻ Cue Card tiếp theo"}
              >
                ▶
              </button>
            </div>

            <select
              value={selectedP2CueCardId}
              onChange={(e) => {
                setSelectedP2CueCardId(e.target.value);
                setShowSampleAnswer(false);
                setSpeakSecondsElapsed(0);
                setIsPart2Speaking(false);
                setIsPrepping(false);
                speechEngine.resetTranscript();
              }}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-bold focus:outline-none focus:border-purple-500 cursor-pointer w-full sm:w-auto max-w-full sm:max-w-xs truncate"
            >
              {displayedCards.map(c => (
                <option key={c.id} value={c.id}>
                  {masteredIds.includes(c.id) ? '🎓 ' : ''}{c.title} {c.isCommunity || (c.isPublic && c.isCustom) ? (isEn ? '(🌐 Community)' : '(🌐 Cộng Đồng)') : c.isCustom ? (isEn ? '(🔒 Custom)' : '(🔒 Riêng)') : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cue Card Frame */}
      <div className="p-5 rounded-2xl bg-slate-950 border-2 border-purple-500/40 space-y-3 shadow-inner">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-purple-400 uppercase tracking-wider">
            {activeP2Card.cueCard?.intro || activeP2Card.prompt || activeP2Card.title}
          </span>
          <button
            onClick={() => {
              const bulletsList = activeP2Card.cueCard?.bullets || activeP2Card.cueBullets || activeP2Card.prompts || [];
              handleReadText(`${activeP2Card.title}. ${bulletsList.join('. ')}`);
            }}
            className="text-xs text-purple-300 hover:text-white font-bold flex items-center space-x-1 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Listen to prompt' : 'Nghe đọc đề'}</span>
          </button>
        </div>
        <ul className="space-y-2 pl-4 list-disc text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
          {(activeP2Card.cueCard?.bullets || activeP2Card.cueBullets || activeP2Card.prompts || []).map((b, idx) => (
            <li key={idx}>{b}</li>
          ))}
        </ul>
      </div>

      {/* 60s PREPARATION TIMER & COLLAPSIBLE 4-QUADRANT MINDMAP */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800/90 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {isEn ? 'Phase 1: 60s Prep Timer' : 'Giai đoạn 1: Đếm ngược 60s nháp'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMindmapNotes(prev => !prev)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-purple-300 text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer"
            >
              <span>
                {showMindmapNotes || Boolean(customQuadrantNotes)
                  ? (isEn ? 'Hide 4-Box Outline' : 'Ẩn dàn ý 4 ô')
                  : (isEn ? 'Suggested 4-Box Outline' : 'Xem dàn ý 4 ô gợi ý')}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${(showMindmapNotes || Boolean(customQuadrantNotes)) ? 'rotate-180' : ''}`} />
            </button>
            <span className={`text-sm font-mono font-black ${
              prepSecondsRemaining <= 10 && prepSecondsRemaining > 0 ? 'text-rose-400 animate-ping' : 'text-emerald-400'
            }`}>
              00:{prepSecondsRemaining.toString().padStart(2, '0')}
            </span>
            <button
              onClick={handleStartPart2Prep}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isPrepping 
                  ? 'bg-rose-600 text-white' 
                  : 'bg-purple-600 hover:bg-purple-500 text-white'
              }`}
            >
              {isPrepping ? (isEn ? 'Stop Prep' : 'Dừng Nháp') : (isEn ? 'Start 60s Prep' : 'Đếm 60s Nháp')}
            </button>
          </div>
        </div>

        {/* Collapsible 4-Quadrant Mindmap Notes */}
        {(showMindmapNotes || Boolean(customQuadrantNotes) || isPrepping) && (
          <div className="pt-3 border-t border-slate-800/80 space-y-2.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">
                {customQuadrantNotes ? (isEn ? '4-Quadrant Outline (From Archetypes):' : 'Dàn ý 4 ô (Đã áp dụng từ 5 Cốt Truyện Vạn Năng):') : (isEn ? 'Standard 4-Quadrant Mindmap Notes:' : 'Dàn ý 4 ô gợi ý chuẩn:')}
              </span>
              <div className="flex items-center space-x-2">
                {customQuadrantNotes && (
                  <button
                    type="button"
                    onClick={() => setCustomQuadrantNotes(null)}
                    className="text-[10px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
                  >
                    {isEn ? 'Reset to default' : 'Khôi phục mặc định'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsArchetypesModalOpen(true)}
                  className="text-[11px] text-purple-400 hover:text-purple-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>{isEn ? '5 Story Archetypes Ideas' : 'Gợi ý 5 Cốt Truyện Vạn Năng'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                customQuadrantNotes ||
                activeP2Card.mindmapNotes ||
                (activeP2Card.prepGuide4Quadrants ? Object.values(activeP2Card.prepGuide4Quadrants).filter(Boolean) : [])
              ).map((note, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                  <span className="font-bold text-purple-400 mr-1.5">{isEn ? `Box ${idx + 1}:` : `Ô ${idx + 1}:`}</span>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2-MINUTE PACING BAR & LIVE RECORDER */}
      <div className={`p-5 rounded-2xl border space-y-4 transition-all ${
        isPart2Speaking || speechEngine.isListening
          ? 'bg-slate-950 border-emerald-500/60 shadow-xl shadow-emerald-950/40 ring-1 ring-emerald-500/30'
          : 'bg-slate-950 border-slate-800'
      }`}>
        
        {/* Advanced Cambridge 4-Phase Pacing Bar */}
        <SpeakingPacingBar
          secondsElapsed={speakSecondsElapsed}
          isActive={isPart2Speaking}
          showStrategyTip={true}
          theme="dark"
        />

        {/* Waveform */}
        <div className="h-16 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
          {SpeechWaveVisualizer && (
            <SpeechWaveVisualizer
              mode={isPart2Speaking || speechEngine.isListening ? 'candidate_speaking' : 'idle'}
              analyserNode={speechEngine.analyserNode}
              className="w-full h-full"
            />
          )}
        </div>

        {/* Live Transcript */}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs min-h-[50px] text-slate-200 flex items-center justify-between">
          <p className="italic leading-relaxed flex-1">
            {speechEngine.transcript || speechEngine.interimTranscript ? (
              <span>"{speechEngine.transcript} <strong className="text-emerald-400 not-italic font-semibold">{speechEngine.interimTranscript}</strong>"</span>
            ) : (
              <span className="text-slate-500">{isEn ? 'Click "Start 2-Minute Speaking" below when you are ready...' : 'Bấm nút "Bắt Đầu Nói 2 Phút" bên dưới khi bạn đã sẵn sàng...'}</span>
            )}
          </p>
          <div className="flex items-center space-x-1.5 ml-2 shrink-0">
            {speechEngine.audioClips?.[`p2_${activeP2Card.id}`]?.blob && !speechEngine.isListening && (
              <button
                onClick={() => handleRefineTranscriptWithAI(`p2_${activeP2Card.id}`)}
                disabled={isRefiningTranscript}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center space-x-1.5 cursor-pointer transition-all border ${
                  refinedClips[`p2_${activeP2Card.id}`]
                    ? 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border-emerald-700/60'
                    : 'bg-indigo-950/90 hover:bg-indigo-900 text-indigo-200 hover:text-white border-indigo-600/60 shadow-sm shadow-indigo-950/50'
                }`}
                title={isEn ? 'AI listens directly to audio for 98%+ transcription accuracy' : 'AI nghe trực tiếp file ghi âm để phiên âm chuẩn xác 98%+'}
              >
                {isRefiningTranscript && refiningClipKey === `p2_${activeP2Card.id}` ? (
                  <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                ) : refinedClips[`p2_${activeP2Card.id}`] ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Sparkles className="w-3 h-3 text-amber-300" />
                )}
                <span className="hidden sm:inline">
                  {refinedClips[`p2_${activeP2Card.id}`] ? (isEn ? 'AI Refined' : 'Đã Chuẩn Hóa AI') : (isEn ? 'AI Refine' : 'AI Chuẩn Hóa')}
                </span>
                {!refinedClips[`p2_${activeP2Card.id}`] && (
                  <span className="hidden md:inline text-[9px] bg-amber-400/20 text-amber-300 px-1 py-0.2 rounded border border-amber-400/30">
                    {isEn ? 'Recommended' : 'Khuyên Dùng'}
                  </span>
                )}
              </button>
            )}
            {speechEngine.transcript && !speechEngine.isListening && (
              <button
                onClick={() => {
                  speechEngine.resetTranscript();
                  const key = `p2_${activeP2Card.id}`;
                  if (speechEngine.deleteAudioClip) speechEngine.deleteAudioClip(key);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                title={isEn ? 'Reset and retry this question' : 'Xóa làm lại câu này'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Speaking Fluency & Filler Words Live Alert */}
        {speechEngine.transcript && !speechEngine.isListening && (
          <SpeakingFillerTracker 
            transcript={speechEngine.transcript}
            durationSec={speechEngine.audioClips?.[`p2_${activeP2Card.id}`]?.duration || speakSecondsElapsed || 60}
          />
        )}

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
          <span className="text-[11px] text-slate-400">
            {speechEngine?.transcript ? (
              <span className="text-purple-300 font-semibold">{isEn ? `Spoken: ${speechEngine.transcript.split(' ').filter(Boolean).length} words` : `Đã nói: ${speechEngine.transcript.split(' ').filter(Boolean).length} từ`}</span>
            ) : (
              <span>
                <span className="hidden sm:inline">{isEn ? 'Shortcut: [Space] toggle' : 'Phím tắt: [Space] bật/tắt'}</span>
                <span className="sm:hidden">{isEn ? '💡 Tap button below to start 2-min speaking' : '💡 Chạm nút bên dưới để bắt đầu nói 2 phút'}</span>
              </span>
            )}
          </span>

          <button
            onClick={handleTogglePart2Speaking}
            disabled={isMicConnecting}
            className={`px-6 py-3 sm:py-2.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg active:scale-95 w-full sm:w-auto ${
              isMicConnecting
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/40 ring-4 ring-amber-400/40 animate-pulse cursor-wait'
                : isPart2Speaking || speechEngine.isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/40 ring-4 ring-rose-500/40 animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
            }`}
          >
            {isMicConnecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>{isEn ? 'CONNECTING MICROPHONE...' : 'ĐANG KẾT NỐI MICRO...'}</span>
              </>
            ) : isPart2Speaking || speechEngine.isListening ? (
              <>
                <Square className="w-4 h-4 fill-current text-white" />
                <span>{isEn ? '🔴 STOP PART 2 SPEAKING' : '🔴 DỪNG NÓI PART 2'}</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>{isEn ? 'START 2-MINUTE SPEAKING' : 'BẮT ĐẦU NÓI 2 PHÚT'}</span>
              </>
            )}
          </button>
        </div>

        {/* Part 2 Microphone Error / Permission Alert Banner */}
        {micErrorDetail && (
          <div className="p-3.5 rounded-xl bg-rose-950/95 border-2 border-rose-500/80 text-rose-200 text-xs flex items-start space-x-2.5 shadow-xl animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1.5">
              <p className="font-bold text-white text-xs leading-snug">{micErrorDetail}</p>
              <button
                onClick={handleRequestMicPermissionDirectly}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center space-x-1.5 cursor-pointer shadow-md transition-all"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reactivate Microphone' : 'Cấp Lại Quyền Micro'}</span>
              </button>
            </div>
            <button
              onClick={() => setMicErrorDetail(null)}
              className="text-rose-400 hover:text-white text-xs font-bold p-1 rounded bg-rose-900/60 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Playback Box & AI Evaluation */}
        {renderAudioPlayback && renderAudioPlayback(
          `p2_${activeP2Card.id}`,
          activeP2Card.cueCard?.intro || activeP2Card.title,
          activeP2Card.title,
          2
        )}

      </div>

      {/* Sample Answer Band 8.5 */}
      <div className="pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => setShowSampleAnswer(!showSampleAnswer)}
            className="px-4 py-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-300 text-xs font-bold border border-purple-700/50 cursor-pointer transition-colors"
          >
            {showSampleAnswer ? (isEn ? 'Hide Band 8.5 Model Answer' : 'Ẩn Bài Mẫu Band 8.5') : (isEn ? 'View & Listen to Band 8.5 Model Answer' : 'Xem & Nghe Bài Mẫu Band 8.5 Cho Part 2')}
          </button>

          {showSampleAnswer && (
            <button
              onClick={() => handleReadText(activeP2Card.sampleAnswer)}
              className="text-xs text-purple-300 hover:text-white font-bold flex items-center space-x-1 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Listen to examiner read full model' : 'Nghe Giám khảo đọc toàn bộ bài mẫu'}</span>
            </button>
          )}
        </div>

        {showSampleAnswer && activeP2Card.sampleAnswer && (
          <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-800/40 space-y-3 animate-in fade-in duration-150">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line italic">
              {activeP2Card.sampleAnswer}
            </p>
          </div>
        )}
      </div>

      {/* 5 Universal Story Archetypes Modal */}
      {isArchetypesModalOpen && (
        <UniversalStoryArchetypesModal
          isOpen={isArchetypesModalOpen}
          onClose={() => setIsArchetypesModalOpen(false)}
          currentCueCard={activeP2Card}
          onInsertToNotes={(quadrants) => {
            setCustomQuadrantNotes(quadrants);
            setIsArchetypesModalOpen(false);
          }}
        />
      )}

    </div>
  );
}
