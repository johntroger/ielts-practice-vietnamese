import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Highlighter, 
  Trash2, 
  Check, 
  BookOpen, 
  Bookmark, 
  Sparkles, 
  X, 
  Volume2, 
  Search,
  RefreshCw,
  Shield,
  FileText,
  Edit3,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Plus,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Play,
  Square,
  SkipBack,
  SkipForward
} from 'lucide-react';
import ImageViewerModal from '../ImageViewerModal';
import { lookupReadingWord } from '../../services/geminiService';
import { speakText, stopSpeech } from '../../utils/speechAudio';
import { useTranslation } from '../../i18n';
import { safeSetRaw } from '../../utils/storageService.js';

function formatDifficulty(difficulty, isEn) {
  if (!difficulty) return isEn ? 'Moderate (Band 6.0 - 7.0)' : 'Trung bình (Band 6.0 - 7.0)';
  if (!isEn) return difficulty;
  const d = String(difficulty).toLowerCase();
  if (d.includes('dễ') && d.includes('trung bình')) return 'Easy - Moderate (Band 5.5 - 6.5)';
  if (d.includes('dễ') || d.includes('cơ bản')) return 'Basic / Easy (Band 5.0 - 6.0)';
  if (d.includes('khó') || d.includes('nâng cao')) return 'Challenging / Advanced (Band 7.5 - 8.5)';
  if (d.includes('trung bình') || d.includes('khá')) return 'Moderate / Intermediate (Band 6.5 - 7.5)';
  return difficulty;
}

const HIGHLIGHT_COLORS = [
  { id: 'yellow', bg: 'bg-yellow-200/90 text-yellow-950', label: 'Vàng', labelEn: 'Yellow' },
  { id: 'cyan', bg: 'bg-cyan-200/90 text-cyan-950', label: 'Xanh lam', labelEn: 'Cyan' },
  { id: 'rose', bg: 'bg-rose-200/90 text-rose-950', label: 'Hồng', labelEn: 'Rose' },
];

export default function PassagePane({
  passage,
  activeEvidencePara,
  fontSize = 'base',
  onFontSizeChange,
  apiKey,
  model = 'gemini-2.5-flash',
  onOpenSettings,
  onSaveToVocabNotebook,
  examMode = 'practice',
  theme = 'standard',
  isSingleColumn = false
}) {
  const { isEn } = useTranslation();
  const [activeColor, setActiveColor] = useState('yellow');
  const [highlights, setHighlights] = useState(() => {
    try {
      const saved = localStorage.getItem(`ielts_reading_highlights_${passage?.id || 'default'}`);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [scratchpadText, setScratchpadText] = useState(() => {
    try {
      return localStorage.getItem(`ielts_reading_scratchpad_${passage?.id || 'default'}`) || '';
    } catch (e) {
      return '';
    }
  });

  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [showReadingTools, setShowReadingTools] = useState(false);
  const [selectionPopup, setSelectionPopup] = useState(null); // { x, y, text, paraId }
  const [activeNoteModal, setActiveNoteModal] = useState(null); // { paraId, text, currentNote }
  const [noteDraft, setNoteDraft] = useState('');
  const [previewImage, setPreviewImage] = useState(null); // { url, title }
  const [passageImageZoom, setPassageImageZoom] = useState(1);

  // Audio Read-Aloud State (Listening Practice for Reading Passages)
  const [isAudioBarOpen, setIsAudioBarOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingParaIdx, setSpeakingParaIdx] = useState(null);
  const [audioAccent, setAudioAccent] = useState('en-GB'); // 'en-GB' | 'en-US' | 'en-AU'
  const [audioRate, setAudioRate] = useState(0.95); // 0.75 | 0.9 | 0.95 | 1.15
  const readSessionRef = useRef(0);

  // Persist highlights
  useEffect(() => {
    try {
      safeSetRaw(`ielts_reading_highlights_${passage?.id || 'default'}`, JSON.stringify(highlights));
    } catch (e) {}
  }, [highlights, passage?.id]);

  // Persist scratchpad
  useEffect(() => {
    try {
      safeSetRaw(`ielts_reading_scratchpad_${passage?.id || 'default'}`, scratchpadText);
    } catch (e) {}
  }, [scratchpadText, passage?.id]);

  const totalNotesCount = useMemo(() => {
    let count = 0;
    Object.values(highlights).forEach(list => {
      if (Array.isArray(list)) {
        list.forEach(item => {
          if (item.note && item.note.trim()) count++;
        });
      }
    });
    return count;
  }, [highlights]);

  // Fallback paragraph parser if passage.paragraphs is missing
  const resolvedParagraphs = useMemo(() => {
    if (Array.isArray(passage?.paragraphs) && passage.paragraphs.length > 0) {
      return passage.paragraphs;
    }
    const raw = passage?.passage || passage?.text || '';
    if (!raw) return [];
    const re = /(?:^|[\.\?!]\s+|\n\s*|\s{2,}|\b[a-zA-Z]{2,}\s+)([A-L])\.\s+/g;
    const matches = [];
    let m;
    let expectedChar = 65;
    while ((m = re.exec(raw)) !== null) {
      if (m[1].charCodeAt(0) === expectedChar) {
        const letterPos = m.index + m[0].indexOf(m[1]);
        matches.push({ letter: m[1], pos: letterPos });
        expectedChar++;
      }
    }
    if (matches.length >= 2) {
      const list = [];
      for (let i = 0; i < matches.length; i++) {
        const cur = matches[i];
        const start = cur.pos + 2;
        let end = raw.length;
        if (i + 1 < matches.length) {
          end = matches[i + 1].pos;
          while (end > start && /[\s\.\?!]/.test(raw[end - 1])) end--;
        }
        list.push({ id: cur.letter, text: raw.slice(start, end).trim() });
      }
      return list;
    }
    const chunks = raw.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
    const letters = 'ABCDEFGHIJKL'.split('');
    return chunks.map((c, idx) => ({ id: letters[idx] || String(idx + 1), text: c }));
  }, [passage]);

  // Double-Click / Selection Dictionary Tooltip State
  const [tooltip, setTooltip] = useState(null); // { word, context, x, y, loading, data, error, saved }
  const paneRef = useRef(null);

  // Stop speech cleanly when passage changes or component unmounts
  const handleStopReading = () => {
    readSessionRef.current += 1;
    stopSpeech();
    setIsSpeaking(false);
    setSpeakingParaIdx(null);
  };

  useEffect(() => {
    handleStopReading();
    return () => {
      readSessionRef.current += 1;
      stopSpeech();
    };
  }, [passage?.id]);

  const speakParagraphFromIndex = (startIdx, { accent = audioAccent, rate = audioRate, autoAdvance = true } = {}) => {
    if (!resolvedParagraphs || resolvedParagraphs.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(startIdx, resolvedParagraphs.length - 1));
    const sessionId = ++readSessionRef.current;

    setIsAudioBarOpen(true);
    setIsSpeaking(true);
    setSpeakingParaIdx(clampedIdx);

    const playIndex = (idx) => {
      if (readSessionRef.current !== sessionId) return;
      const targetPara = resolvedParagraphs[idx];
      if (!targetPara) {
        setIsSpeaking(false);
        setSpeakingParaIdx(null);
        return;
      }

      setSpeakingParaIdx(idx);
      const el = document.getElementById(`passage-para-${targetPara.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      const textToRead = idx === 0 && passage?.title
        ? `${passage.title}. ${targetPara.text}`
        : targetPara.text;

      speakText(textToRead, {
        lang: accent,
        rate,
        onStart: () => {
          if (readSessionRef.current === sessionId) {
            setIsSpeaking(true);
          }
        },
        onEnd: () => {
          if (readSessionRef.current !== sessionId) return;
          if (autoAdvance && idx + 1 < resolvedParagraphs.length) {
            setTimeout(() => playIndex(idx + 1), 220);
          } else {
            setIsSpeaking(false);
            setSpeakingParaIdx(null);
          }
        },
        onError: () => {
          if (readSessionRef.current === sessionId) {
            setIsSpeaking(false);
            setSpeakingParaIdx(null);
          }
        }
      });
    };

    playIndex(clampedIdx);
  };

  const handleToggleToolbarAudio = () => {
    if (isSpeaking) {
      handleStopReading();
    } else {
      speakParagraphFromIndex(speakingParaIdx !== null ? speakingParaIdx : 0);
    }
  };

  const handleChangeAccent = (newAccent) => {
    setAudioAccent(newAccent);
    if (isSpeaking && speakingParaIdx !== null) {
      speakParagraphFromIndex(speakingParaIdx, { accent: newAccent, rate: audioRate });
    }
  };

  const handleChangeRate = (newRate) => {
    setAudioRate(newRate);
    if (isSpeaking && speakingParaIdx !== null) {
      speakParagraphFromIndex(speakingParaIdx, { accent: audioAccent, rate: newRate });
    }
  };

  const handleSpeakSelection = (selectedText) => {
    if (!selectedText) return;
    readSessionRef.current += 1;
    const sessionId = readSessionRef.current;
    setIsAudioBarOpen(true);
    setIsSpeaking(true);
    setSpeakingParaIdx(null);
    speakText(selectedText, {
      lang: audioAccent,
      rate: audioRate,
      onEnd: () => {
        if (readSessionRef.current === sessionId) {
          setIsSpeaking(false);
        }
      },
      onError: () => {
        if (readSessionRef.current === sessionId) {
          setIsSpeaking(false);
        }
      }
    });
    setSelectionPopup(null);
  };

  const handleParagraphMouseUp = (e, paraId) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      setSelectionPopup(null);
      return;
    }
    const selectedText = selection.toString().trim();
    if (selectedText.length < 2) {
      setSelectionPopup(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const posX = Math.max(10, Math.min(window.innerWidth - 260, rect.left + rect.width / 2 - 110));
    const posY = Math.max(10, rect.top - 46);

    setSelectionPopup({
      x: posX,
      y: posY,
      text: selectedText,
      paraId
    });
  };

  const handleAddHighlight = (paraId, text, color) => {
    setHighlights(prev => {
      const currentList = prev[paraId] || [];
      const filtered = currentList.filter(item => item.text !== text);
      return {
        ...prev,
        [paraId]: [...filtered, { text, color, note: '' }]
      };
    });
    setSelectionPopup(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleOpenNoteModal = (paraId, text) => {
    const currentList = highlights[paraId] || [];
    const existing = currentList.find(item => item.text === text);
    setNoteDraft(existing?.note || '');
    setActiveNoteModal({
      paraId,
      text,
      currentNote: existing?.note || ''
    });
    setSelectionPopup(null);
  };

  const handleSaveNote = () => {
    if (!activeNoteModal) return;
    const { paraId, text } = activeNoteModal;
    setHighlights(prev => {
      const currentList = prev[paraId] || [];
      const existing = currentList.find(item => item.text === text);
      const color = existing ? existing.color : 'yellow';
      const filtered = currentList.filter(item => item.text !== text);
      return {
        ...prev,
        [paraId]: [...filtered, { text, color, note: noteDraft.trim() }]
      };
    });
    setActiveNoteModal(null);
    setNoteDraft('');
    window.getSelection()?.removeAllRanges();
  };

  const handleDeleteHighlightItem = (paraId, text) => {
    setHighlights(prev => {
      const currentList = prev[paraId] || [];
      return {
        ...prev,
        [paraId]: currentList.filter(item => item.text !== text)
      };
    });
    if (activeNoteModal?.text === text) {
      setActiveNoteModal(null);
      setNoteDraft('');
    }
  };

  const handleClearHighlights = () => {
    setHighlights({});
  };

  // Double-click word lookup handler
  const handleDoubleClick = async (e, paraText) => {
    const selection = window.getSelection();
    if (!selection) return;
    const rawWord = selection.toString().trim();
    const cleanWord = rawWord.replace(/^[^\w]+|[^\w]+$/g, '');

    if (!cleanWord || cleanWord.length < 2 || cleanWord.includes(' ')) {
      return;
    }

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    const paneRect = paneRef.current ? paneRef.current.getBoundingClientRect() : { top: 0, left: 0 };

    const posX = Math.max(10, Math.min(window.innerWidth - 320, rect.left));
    const posY = Math.max(10, rect.bottom + 8);

    if (examMode === 'exam') {
      setTooltip({
        word: cleanWord,
        context: paraText,
        x: posX,
        y: posY,
        loading: false,
        data: null,
        error: isEn
          ? '🛡️ In Strict Exam Mode, dictionary lookup is disabled to simulate authentic exam conditions.'
          : '🛡️ Trong Chế độ Thi Thử (Strict Exam), tính năng tra từ điển bị vô hiệu hóa để bảo đảm tính trung thực phòng thi.',
        saved: false
      });
      return;
    }

    setTooltip({
      word: cleanWord,
      context: paraText,
      x: posX,
      y: posY,
      loading: !!apiKey,
      data: null,
      error: apiKey 
        ? null 
        : (isEn ? 'Please configure your AI API Key to enable instant dictionary lookup.' : 'Vui lòng cấu hình AI API Key để tra từ điển tự động.'),
      saved: false
    });

    if (!apiKey) return;

    try {
      const result = await lookupReadingWord({
        word: cleanWord,
        contextSentence: paraText,
        apiKey,
        model
      });
      setTooltip(prev => (prev && prev.word === cleanWord ? {
        ...prev,
        loading: false,
        data: result
      } : prev));
    } catch (err) {
      setTooltip(prev => (prev && prev.word === cleanWord ? {
        ...prev,
        loading: false,
        error: isEn ? 'Unable to look up word at this time.' : 'Không thể tra từ lúc này.'
      } : prev));
    }
  };

  // Close tooltip on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (tooltip && !e.target.closest('#reading-dict-tooltip')) {
        setTooltip(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [tooltip]);

  const handleSaveToNotebookFromTooltip = () => {
    if (!tooltip?.data || !onSaveToVocabNotebook) return;
    onSaveToVocabNotebook({
      id: `vocab-${Date.now()}-${Math.random()}`,
      phrase: tooltip.data.word,
      meaningVi: `${tooltip.data.vietnameseMeaning} (${tooltip.data.partOfSpeech || 'từ vựng'})`,
      example: tooltip.data.academicExample || tooltip.context || '',
      topic: 'general',
      createdAt: new Date().toLocaleDateString('vi-VN')
    });
    setTooltip(prev => ({ ...prev, saved: true }));
  };

  const renderParagraphContent = (para) => {
    const paraHighlights = highlights[para.id] || [];
    if (paraHighlights.length === 0) {
      return para.text;
    }

    let parts = [para.text];
    paraHighlights.forEach(({ text, color, note }) => {
      const colorDef = HIGHLIGHT_COLORS.find(c => c.id === color) || HIGHLIGHT_COLORS[0];
      const newParts = [];
      parts.forEach(part => {
        if (typeof part === 'string' && part.includes(text)) {
          const splits = part.split(text);
          for (let i = 0; i < splits.length; i++) {
            if (splits[i]) newParts.push(splits[i]);
            if (i < splits.length - 1) {
              newParts.push(
                <mark
                  key={`${para.id}-${text}-${i}`}
                  className={`${colorDef.bg} px-1 py-0.5 rounded-sm shadow-2xs font-medium cursor-pointer inline-flex items-center gap-1 group`}
                  title={note 
                    ? (isEn ? `Note: ${note} (Click to edit)` : `Ghi chú: ${note} (Nhấp để sửa)`) 
                    : (isEn ? 'Highlighted text (Click to add note)' : 'Đã đánh dấu (Nhấp để thêm ghi chú)')}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenNoteModal(para.id, text);
                  }}
                >
                  <span>{text}</span>
                  {note && (
                    <span 
                      className="px-1 py-0.2 rounded bg-amber-500 text-white text-[10px] font-bold shadow-2xs group-hover:scale-110 transition-transform"
                      title={isEn ? `Note: ${note}` : `Ghi chú: ${note}`}
                    >
                      📝
                    </span>
                  )}
                </mark>
              );
            }
          }
        } else {
          newParts.push(part);
        }
      });
      parts = newParts;
    });

    return parts;
  };

  const fontSizeClasses = {
    sm: 'text-[14px] leading-relaxed',
    base: 'text-[16px] leading-[1.8]',
    lg: 'text-[19px] leading-[2.0]'
  };

  const themeStyles = {
    standard: {
      container: 'bg-white text-slate-800',
      topBar: 'bg-slate-50 border-b border-slate-200 text-slate-600',
      controlCard: 'bg-white border-slate-200 text-slate-700',
      buttonHover: 'hover:bg-slate-100 text-slate-600 hover:text-slate-900',
      divider: 'border-slate-200',
      titleBorder: 'border-b border-slate-100',
      passageTitle: 'text-slate-900',
      badge: 'bg-blue-50 text-blue-700 border-blue-100',
      paraHover: 'hover:bg-slate-50/70',
      paraEvidence: 'bg-amber-50/80 ring-2 ring-amber-400/80 shadow-md',
      paraBadgeDefault: 'bg-slate-200 text-slate-700 hover:bg-blue-600 hover:text-white',
      paraText: 'text-slate-800',
      metaText: 'text-slate-500'
    },
    sepia: {
      container: 'bg-[#fbf7ee] text-[#2c3038]',
      topBar: 'bg-[#f4efe0] border-b border-[#e8dfc8] text-[#554b38]',
      controlCard: 'bg-[#fbf7ee] border-[#e2d8c0] text-[#4a4f5b]',
      buttonHover: 'hover:bg-[#ebe3cf] text-[#554b38] hover:text-[#2c3038]',
      divider: 'border-[#e2d8c0]',
      titleBorder: 'border-b border-[#e8dfc8]',
      passageTitle: 'text-[#24272e]',
      badge: 'bg-[#efe6cf] text-[#7d5612] border-[#ded3b6]',
      paraHover: 'hover:bg-[#f3ecd7]/60',
      paraEvidence: 'bg-[#fcedb8]/90 ring-2 ring-amber-500/80 shadow-md',
      paraBadgeDefault: 'bg-[#ebe3cf] text-[#554b38] hover:bg-[#855e1a] hover:text-white',
      paraText: 'text-[#2a2e36]',
      metaText: 'text-[#776c56]'
    },
    slate: {
      container: 'bg-[#0f172a] text-[#e2e8f0]',
      topBar: 'bg-[#1e293b] border-b border-slate-800 text-slate-300',
      controlCard: 'bg-[#0f172a] border-slate-700 text-slate-200',
      buttonHover: 'hover:bg-slate-800 text-slate-300 hover:text-white',
      divider: 'border-slate-800',
      titleBorder: 'border-b border-slate-800',
      passageTitle: 'text-white',
      badge: 'bg-blue-950/80 text-blue-300 border-blue-800',
      paraHover: 'hover:bg-slate-800/50',
      paraEvidence: 'bg-amber-950/60 ring-2 ring-amber-400 shadow-md text-amber-100',
      paraBadgeDefault: 'bg-slate-800 text-slate-300 hover:bg-blue-600 hover:text-white',
      paraText: 'text-slate-200',
      metaText: 'text-slate-400'
    }
  };

  const ts = themeStyles[theme] || themeStyles.standard;

  return (
    <div ref={paneRef} className={`${isSingleColumn ? 'flex flex-col' : 'h-full flex flex-col overflow-hidden'} select-text relative transition-colors duration-150 ${ts.container}`}>
      {/* Passage Top Control Bar (Clean & Minimal by default, expandable Reading Tools) */}
      <div className={`px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0 transition-colors duration-150 ${ts.topBar}`}>
        <div className="flex items-center space-x-2">
          {/* Read Aloud / Listening Practice Trigger */}
          <button
            type="button"
            onClick={handleToggleToolbarAudio}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              isSpeaking
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : isAudioBarOpen
                ? 'bg-blue-50 text-blue-700 border-blue-300'
                : 'bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200'
            }`}
            title={
              isSpeaking
                ? (isEn ? 'Stop reading aloud' : 'Dừng đọc bài')
                : (isEn ? 'Listen to passage (Standard IELTS Voice)' : 'Nghe giọng đọc chuẩn bài Reading (Luyện thêm Listening)')
            }
            aria-label={isSpeaking ? (isEn ? 'Stop audio' : 'Dừng đọc') : (isEn ? 'Listen to passage' : 'Nghe bài đọc')}
          >
            {isSpeaking ? (
              <Square className="w-3.5 h-3.5 fill-current animate-pulse" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span>
              {isSpeaking ? (isEn ? 'Stop Audio' : 'Dừng Đọc') : (isEn ? 'Listen' : 'Nghe Bài')}
            </span>
          </button>

          {/* Collapsible Reading Tools Toggle (Highlighter, Scratchpad, Word Count & Tips) */}
          <button
            type="button"
            onClick={() => setShowReadingTools(prev => !prev)}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              showReadingTools || Object.keys(highlights).length > 0 || totalNotesCount > 0
                ? 'bg-amber-50 text-amber-900 border-amber-200'
                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
            }`}
            title={isEn ? 'Show/hide highlighter, scratchpad & reading tools' : 'Ẩn/hiện bút dạ quang, bản nháp & mẹo tra từ'}
          >
            <Highlighter className="w-3.5 h-3.5 text-amber-600" />
            <span>{isEn ? 'Highlight & Notes' : 'Highlight & Ghi chú'}</span>
            {totalNotesCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500 text-white font-black">
                {totalNotesCount}
              </span>
            )}
            <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${showReadingTools ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Right: Font Size Switcher */}
        <div className="flex items-center space-x-2">
          <div className={`flex items-center space-x-0.5 p-0.5 rounded-lg border ${ts.controlCard}`}>
            <button
              type="button"
              onClick={() => onFontSizeChange && onFontSizeChange('sm')}
              className={`px-2 py-0.5 rounded-md font-bold text-xs transition-all cursor-pointer ${
                fontSize === 'sm' ? 'bg-blue-600 text-white shadow-xs' : ts.buttonHover
              }`}
              title={isEn ? "Small font (A-)" : "Cỡ chữ nhỏ (A-)"}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => onFontSizeChange && onFontSizeChange('base')}
              className={`px-2 py-0.5 rounded-md font-bold text-xs transition-all cursor-pointer ${
                fontSize === 'base' ? 'bg-blue-600 text-white shadow-xs' : ts.buttonHover
              }`}
              title={isEn ? "Standard font (A)" : "Cỡ chữ chuẩn (A)"}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => onFontSizeChange && onFontSizeChange('lg')}
              className={`px-2 py-0.5 rounded-md font-bold text-xs transition-all cursor-pointer ${
                fontSize === 'lg' ? 'bg-blue-600 text-white shadow-xs' : ts.buttonHover
              }`}
              title={isEn ? "Large font (A+)" : "Cỡ chữ lớn (A+)"}
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Secondary Reading Tools Drawer */}
      {showReadingTools && (
        <div className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2.5 text-xs animate-in fade-in duration-150 ${ts.topBar}`}>
          <div className="flex items-center flex-wrap gap-2">
            <span className="font-semibold text-[11px] opacity-80">{isEn ? 'Color:' : 'Màu highlight:'}</span>
            <div className={`flex items-center space-x-1 p-1 rounded-lg border shadow-2xs ${ts.controlCard}`}>
              {HIGHLIGHT_COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveColor(c.id)}
                  title={isEn ? `Highlighter: ${c.labelEn || c.label}` : `Bút dạ quang ${c.label}`}
                  className={`w-5 h-5 rounded-full transition-transform flex items-center justify-center cursor-pointer ${
                    c.id === 'yellow' ? 'bg-amber-300' : c.id === 'cyan' ? 'bg-cyan-300' : 'bg-rose-300'
                  } ${activeColor === c.id ? 'ring-2 ring-blue-500 scale-110' : 'opacity-70 hover:opacity-100'}`}
                >
                  {activeColor === c.id && <Check className="w-3 h-3 text-slate-900" />}
                </button>
              ))}
            </div>

            {Object.keys(highlights).length > 0 && (
              <button
                type="button"
                onClick={handleClearHighlights}
                title={isEn ? "Clear all highlights" : "Xóa tất cả highlight"}
                className="inline-flex items-center space-x-1 px-2 py-1 rounded-md text-rose-600 hover:bg-rose-50 font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Clear' : 'Xóa hết'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsScratchpadOpen(prev => !prev)}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                isScratchpadOpen 
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-2xs' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              <span>{isEn ? 'Open Scratchpad' : 'Mở Bản Nháp'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2 text-[11px]">
            {examMode === 'exam' ? (
              <span className="text-amber-700 font-semibold flex items-center gap-1">
                <Shield className="w-3 h-3 text-amber-600" />
                <span>{isEn ? 'Mock Exam: Dictionary disabled' : 'Thi Thử: Tắt tra từ'}</span>
              </span>
            ) : (
              <span className={ts.metaText}>
                {isEn ? '💡 Double-click any word for dictionary' : '💡 Nhấp đúp vào từ để tra từ điển'}
              </span>
            )}
            <span className="opacity-40">•</span>
            <span className={ts.metaText}>{passage?.wordCount || 800} {isEn ? 'words' : 'từ'}</span>
          </div>
        </div>
      )}

      {/* Audio Read-Aloud Control Bar (Shown when Listen mode is active) */}
      {isAudioBarOpen && (
        <div className="px-3 sm:px-4 py-2 bg-blue-50/90 border-b border-blue-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => speakParagraphFromIndex(Math.max(0, (speakingParaIdx ?? 0) - 1))}
              disabled={resolvedParagraphs.length === 0 || (speakingParaIdx !== null && speakingParaIdx <= 0)}
              className="p-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 hover:bg-blue-100 disabled:opacity-40 transition-colors cursor-pointer"
              title={isEn ? 'Previous paragraph' : 'Đoạn trước'}
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleToolbarAudio}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer shadow-2xs ${
                isSpeaking
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
              <span>{isSpeaking ? (isEn ? 'Stop' : 'Dừng') : (isEn ? 'Play' : 'Đọc')}</span>
            </button>

            <button
              type="button"
              onClick={() => speakParagraphFromIndex(Math.min(resolvedParagraphs.length - 1, (speakingParaIdx ?? 0) + 1))}
              disabled={resolvedParagraphs.length === 0 || (speakingParaIdx !== null && speakingParaIdx >= resolvedParagraphs.length - 1)}
              className="p-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 hover:bg-blue-100 disabled:opacity-40 transition-colors cursor-pointer"
              title={isEn ? 'Next paragraph' : 'Đoạn tiếp theo'}
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <span className="ml-1 text-[11px] font-bold text-blue-900 truncate">
              {isSpeaking && speakingParaIdx !== null && resolvedParagraphs[speakingParaIdx]
                ? (isEn
                    ? `Reading Para ${resolvedParagraphs[speakingParaIdx].id} (${speakingParaIdx + 1}/${resolvedParagraphs.length})`
                    : `Đang đọc Đoạn ${resolvedParagraphs[speakingParaIdx].id} (${speakingParaIdx + 1}/${resolvedParagraphs.length})`)
                : isSpeaking
                ? (isEn ? 'Reading selection...' : 'Đang đọc đoạn bôi đen...')
                : (isEn ? 'Ready to listen' : 'Sẵn sàng luyện nghe')}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            {/* Accent Selector */}
            <div className="flex items-center bg-white rounded-lg border border-blue-200 p-0.5">
              {[
                { code: 'en-GB', label: 'UK' },
                { code: 'en-US', label: 'US' },
                { code: 'en-AU', label: 'AU' }
              ].map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  onClick={() => handleChangeAccent(acc.code)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                    audioAccent === acc.code
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-blue-50'
                  }`}
                  title={isEn ? `Voice accent: ${acc.label}` : `Giọng đọc chuẩn ${acc.label}`}
                >
                  {acc.label}
                </button>
              ))}
            </div>

            {/* Speed Selector */}
            <div className="flex items-center bg-white rounded-lg border border-blue-200 p-0.5">
              {[0.75, 0.95, 1.15].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleChangeRate(r)}
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    audioRate === r
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-indigo-50'
                  }`}
                  title={isEn ? `Speed ${r}x` : `Tốc độ ${r}x`}
                >
                  {r === 0.95 ? '1.0x' : `${r}x`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                handleStopReading();
                setIsAudioBarOpen(false);
              }}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-blue-100 transition-colors cursor-pointer"
              title={isEn ? 'Close audio bar' : 'Đóng thanh nghe'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Passage Content Body */}
      <div className={`${isSingleColumn ? 'px-4 sm:px-8 pt-4 pb-8 space-y-6' : 'flex-1 overflow-y-auto px-4 sm:px-8 pt-4 pb-28 sm:pb-32 space-y-6'}`}>
        {/* Title Header */}
        <div className={`${ts.titleBorder} pb-4 space-y-2`}>
          <div className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${ts.badge}`}>
            <span>READING PASSAGE {passage?.passageNumber || 1}</span>
          </div>
          <h2 className={`text-xl sm:text-2xl font-black tracking-tight leading-snug ${ts.passageTitle}`}>
            {passage?.title}
          </h2>
          <div className={`flex items-center gap-2 text-xs ${ts.metaText}`}>
            <span className="font-semibold">{isEn ? 'Difficulty:' : 'Độ khó:'}</span>
            <span>{formatDifficulty(passage?.difficulty, isEn)}</span>
          </div>
        </div>

        {/* Passage Visual / Diagram / Map (If Present) */}
        {(passage?.imageUrl || passage?.diagramImageUrl) && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-900 relative shadow-sm">
            <div className="absolute top-2 right-2 z-10 flex items-center space-x-1 bg-slate-900/85 backdrop-blur-xs p-1 rounded-lg border border-slate-700 text-white shadow-md">
              <button
                type="button"
                onClick={() => setPassageImageZoom(prev => Math.min(prev + 0.25, 2.5))}
                className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                title={isEn ? "Zoom in" : "Phóng to"}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPassageImageZoom(prev => Math.max(prev - 0.25, 0.75))}
                className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                title={isEn ? "Zoom out" : "Thu nhỏ"}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPassageImageZoom(1)}
                className="px-1.5 py-0.5 text-[10px] font-bold hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                title={isEn ? "Reset (100%)" : "Cỡ chuẩn (100%)"}
              >
                {Math.round(passageImageZoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setPreviewImage({
                  url: passage.imageUrl || passage.diagramImageUrl,
                  title: passage.title || (isEn ? "Passage Diagram / Visual Figure" : "Sơ đồ minh họa bài đọc")
                })}
                className="p-1.5 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                title={isEn ? "Full Screen View" : "Mở toàn màn hình"}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-auto max-h-[380px] flex items-center justify-center p-3 bg-slate-950">
              <img
                src={passage.imageUrl || passage.diagramImageUrl}
                alt={passage.title || (isEn ? "Passage Illustration" : "Minh họa bài đọc")}
                style={{
                  transform: `scale(${passageImageZoom})`,
                  transformOrigin: 'center center'
                }}
                className="max-w-full h-auto transition-transform duration-150 rounded-lg cursor-pointer"
                onClick={() => setPreviewImage({
                  url: passage.imageUrl || passage.diagramImageUrl,
                  title: passage.title || (isEn ? "Passage Diagram / Visual Figure" : "Sơ đồ minh họa bài đọc")
                })}
              />
            </div>
            <div className="px-3 py-1.5 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{isEn ? "💡 Click image or use controls to inspect visual details" : "💡 Nhấp vào ảnh hoặc dùng nút điều khiển để soi chi tiết sơ đồ"}</span>
              <span className="text-slate-500 font-mono text-[10px]">{isEn ? "Visual Reference" : "Tư liệu minh họa"}</span>
            </div>
          </div>
        )}

        {/* Paragraphs */}
        <div className={`space-y-6 ${ts.paraText}`}>
          {resolvedParagraphs.map((para, idx) => {
            const isTargetEvidence = activeEvidencePara === para.id;
            const isCurrentlyReading = isSpeaking && speakingParaIdx === idx;
            return (
              <div
                key={para.id}
                id={`passage-para-${para.id}`}
                onMouseUp={(e) => handleParagraphMouseUp(e, para.id)}
                onDoubleClick={(e) => handleDoubleClick(e, para.text)}
                className={`relative pl-8 sm:pl-10 transition-all rounded-xl p-3 ${
                  isCurrentlyReading
                    ? 'ring-2 ring-blue-400/80 bg-blue-50/50 shadow-xs'
                    : isTargetEvidence 
                    ? ts.paraEvidence 
                    : ts.paraHover
                }`}
              >
                {/* Paragraph Label Badge (A, B, C...) + Per-Paragraph Audio Button */}
                <div className="absolute left-1 top-3 flex flex-col items-center space-y-1.5 select-none">
                  <div 
                    className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs transition-colors ${
                      isCurrentlyReading
                        ? 'bg-blue-600 text-white shadow-sm'
                        : isTargetEvidence
                        ? 'bg-amber-500 text-white shadow-sm'
                        : ts.paraBadgeDefault
                    }`}
                    title={isEn ? `Paragraph ${para.id}` : `Đoạn ${para.id}`}
                  >
                    {para.id}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCurrentlyReading) {
                        handleStopReading();
                      } else {
                        speakParagraphFromIndex(idx);
                      }
                    }}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                      isCurrentlyReading
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs animate-pulse'
                        : 'bg-white/90 text-slate-500 hover:text-blue-600 hover:bg-blue-50 border-slate-200/90 hover:border-blue-300'
                    }`}
                    title={
                      isCurrentlyReading
                        ? (isEn ? `Stop reading Paragraph ${para.id}` : `Dừng đọc Đoạn ${para.id}`)
                        : (isEn ? `Listen to Paragraph ${para.id}` : `Nghe đọc Đoạn ${para.id}`)
                    }
                    aria-label={isEn ? `Listen to Paragraph ${para.id}` : `Nghe đọc Đoạn ${para.id}`}
                  >
                    {isCurrentlyReading ? (
                      <Square className="w-2.5 h-2.5 fill-current" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                  </button>
                </div>

                {/* Paragraph Content */}
                <p className={`text-justify font-serif academic-reading-text cursor-text transition-all duration-150 ${fontSizeClasses[fontSize] || fontSizeClasses.base}`}>
                  {renderParagraphContent(para)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="pt-8 pb-4 text-center text-xs text-slate-400 border-t border-slate-100">
          --- {isEn ? `END OF READING PASSAGE ${passage?.passageNumber || 1}` : `HẾT BÀI ĐỌC PASSAGE ${passage?.passageNumber || 1}`} ---
        </div>
      </div>

      {/* Double Click Dictionary Tooltip Floating Popover */}
      {tooltip && (
        <div 
          id="reading-dict-tooltip"
          style={{ top: `${tooltip.y}px`, left: `${tooltip.x}px` }}
          className="fixed z-50 w-72 sm:w-80 max-w-[calc(100vw-20px)] bg-slate-900 text-white rounded-xl shadow-2xl p-3.5 text-xs border border-slate-700 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
            <div>
              <span className="font-bold text-sm text-blue-400">{tooltip.word}</span>
              {tooltip.data?.ipa && (
                <span className="text-slate-400 font-mono text-xs ml-2">[{tooltip.data.ipa}]</span>
              )}
              {tooltip.data?.partOfSpeech && (
                <span className="text-[10px] text-amber-300 italic ml-1.5 font-semibold">({tooltip.data.partOfSpeech})</span>
              )}
            </div>
            <button 
              onClick={() => setTooltip(null)}
              className="text-slate-400 hover:text-white p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {tooltip.loading ? (
            <div className="flex items-center space-x-2 text-slate-400 py-3 justify-center">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
              <span>{isEn ? 'Searching academic dictionary...' : 'Đang tra cứu từ điển học thuật...'}</span>
            </div>
          ) : tooltip.error ? (
            <div className="space-y-2 py-1">
              <p className="text-rose-400 text-xs">{tooltip.error}</p>
              {!apiKey && (
                <button
                  onClick={() => {
                    setTooltip(null);
                    if (onOpenSettings) onOpenSettings();
                  }}
                  className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-[11px]"
                >
                  {isEn ? 'Configure API Key' : 'Cài đặt API Key'}
                </button>
              )}
            </div>
          ) : tooltip.data ? (
            <div className="space-y-2">
              <div className="text-emerald-300 font-semibold text-xs leading-snug">
                {tooltip.data.vietnameseMeaning}
              </div>

              {tooltip.data.englishDefinition && (
                <p className="text-slate-300 text-[11px] leading-relaxed italic border-l-2 border-slate-700 pl-2">
                  "{tooltip.data.englishDefinition}"
                </p>
              )}

              {tooltip.data.synonyms && tooltip.data.synonyms.length > 0 && (
                <div className="text-[11px] text-slate-400">
                  <span>{isEn ? 'Synonyms: ' : 'Đồng nghĩa: '}</span>
                  <span className="text-slate-200 font-medium">{tooltip.data.synonyms.join(', ')}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={handleSaveToNotebookFromTooltip}
                  disabled={tooltip.saved}
                  className={`w-full py-1 px-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                    tooltip.saved
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500 hover:bg-amber-600 text-slate-900'
                  }`}
                >
                  {tooltip.saved ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>{isEn ? 'Saved to Notebook' : 'Đã lưu vào Sổ tay'}</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3 h-3" />
                      <span>{isEn ? 'Save to C1/C2 Vocab Notebook' : 'Lưu vào Sổ tay từ vựng C1/C2'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Floating CDI Selection Popover */}
      {selectionPopup && (
        <div 
          style={{ top: `${selectionPopup.y}px`, left: `${selectionPopup.x}px` }}
          className="fixed z-50 flex items-center space-x-1.5 p-1 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 text-xs animate-in fade-in zoom-in-95 duration-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => handleAddHighlight(selectionPopup.paraId, selectionPopup.text, 'yellow')}
            className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold flex items-center space-x-1 transition-colors cursor-pointer"
            title={isEn ? "Highlight yellow" : "Tô dạ quang vàng"}
          >
            <span>🟡 {isEn ? 'Yellow' : 'Vàng'}</span>
          </button>
          <button
            onClick={() => handleAddHighlight(selectionPopup.paraId, selectionPopup.text, 'cyan')}
            className="px-2 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold flex items-center space-x-1 transition-colors cursor-pointer"
            title={isEn ? "Highlight cyan" : "Tô dạ quang xanh"}
          >
            <span>🔵 {isEn ? 'Cyan' : 'Xanh'}</span>
          </button>
          <button
            onClick={() => handleSpeakSelection(selectionPopup.text)}
            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center space-x-1 transition-colors cursor-pointer"
            title={isEn ? "Listen to selected text" : "Nghe giọng đọc chuẩn đoạn bôi đen"}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isEn ? 'Listen' : 'Nghe'}</span>
          </button>
          <button
            onClick={() => handleOpenNoteModal(selectionPopup.paraId, selectionPopup.text)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold flex items-center space-x-1 transition-colors cursor-pointer border border-slate-600"
            title={isEn ? "Attach note to this excerpt" : "Đính kèm ghi chú vào cụm từ này"}
          >
            <span>📝 {isEn ? 'Note' : 'Ghi chú'}</span>
          </button>
          <button
            onClick={() => setSelectionPopup(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={isEn ? "Close" : "Đóng"}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* CDI Note Editor Modal */}
      {activeNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-xs sm:text-sm">
                  {isEn ? `Excerpt Note (Paragraph ${activeNoteModal.paraId})` : `Ghi Chú Trích Đoạn (Đoạn ${activeNoteModal.paraId})`}
                </span>
              </div>
              <button
                onClick={() => setActiveNoteModal(null)}
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs italic text-slate-700 line-clamp-3">
                "{activeNoteModal.text}"
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  {isEn ? 'Personal Note Content:' : 'Nội dung ghi chú cá nhân:'}
                </label>
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder={isEn ? "Enter note (word meaning, deduction, rationale, distractor traps...)" : "Nhập ghi chú (nghĩa từ, suy luận, lý do chọn đáp án, bẫy distractor...)"}
                  rows={4}
                  autoFocus
                  className="w-full p-2.5 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-xs text-slate-900 resize-none font-sans"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                {activeNoteModal.currentNote ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteHighlightItem(activeNoteModal.paraId, activeNoteModal.text)}
                    className="px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isEn ? 'Delete Note & Highlight' : 'Xóa Ghi Chú & Highlight'}
                  </button>
                ) : <div />}
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setActiveNoteModal(null)}
                    className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    {isEn ? 'Save Note' : 'Lưu Ghi Chú'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CDI Scratchpad & Notes Drawer Slide-Over */}
      {isScratchpadOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200 text-left">
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-sm">
                {isEn ? 'CDI Scratchpad & Study Notes' : 'CDI Scratchpad & Sổ Ghi Chú'}
              </span>
            </div>
            <button
              onClick={() => setIsScratchpadOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={isEn ? "Close" : "Đóng"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {/* Freeform Scratchpad */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-900 uppercase text-[10px] tracking-wider flex items-center space-x-1">
                  <span>{isEn ? 'Freeform Scratchpad (Autosaved)' : 'Bản nháp tự do (Autosaved)'}</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {isEn ? 'Auto-saved with passage' : 'Tự động lưu bài đọc'}
                </span>
              </div>
              <textarea
                value={scratchpadText}
                onChange={(e) => setScratchpadText(e.target.value)}
                placeholder={isEn ? "Quickly jot keywords, timestamps, main paragraph ideas (A, B, C...) while reading..." : "Ghi chú nhanh các từ khóa, mốc thời gian, ý chính các đoạn A, B, C... trong lúc đọc bài..."}
                rows={8}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-xs text-slate-800 font-sans leading-relaxed resize-y bg-amber-50/30"
              />
            </div>

            {/* Attached Notes List */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider">
                  {isEn ? `Paragraph Notes (${totalNotesCount})` : `Ghi chú theo đoạn (${totalNotesCount})`}
                </span>
              </div>

              {totalNotesCount === 0 ? (
                <div className="p-4 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <p>{isEn ? 'No attached notes yet.' : 'Chưa có ghi chú đính kèm nào.'}</p>
                  <p className="text-[10px] text-slate-400">
                    {isEn ? 'Select text in the passage and click "📝 Note" to attach.' : 'Bôi đen văn bản trong bài đọc và chọn "📝 Ghi chú" để đính kèm.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(highlights).map(([paraId, list]) => {
                    const notesInPara = (list || []).filter(item => item.note && item.note.trim());
                    if (notesInPara.length === 0) return null;
                    return (
                      <div key={paraId} className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          {isEn ? `Paragraph ${paraId}` : `Đoạn ${paraId}`}
                        </span>
                        {notesInPara.map((item, idx) => (
                          <div key={idx} className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1">
                            <div className="flex items-start justify-between gap-1">
                              <span className="font-mono text-[10px] text-amber-900 italic line-clamp-1">
                                "{item.text}"
                              </span>
                              <button
                                onClick={() => handleDeleteHighlightItem(paraId, item.text)}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                                title={isEn ? "Delete this note" : "Xóa ghi chú này"}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-slate-800 font-medium text-xs">
                              {item.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500 shrink-0">
            {isEn ? '💡 Simulates the Highlight & Notes feature in official Computer-Delivered IELTS (CDI).' : '💡 Mô phỏng tính năng Highlight & Notes trên hệ thống thi IELTS trên máy (CDI).'}
          </div>
        </div>
      )}

      {/* Fullscreen Interactive Image Viewer Modal */}
      {previewImage && (
        <ImageViewerModal
          isOpen={!!previewImage}
          onClose={() => setPreviewImage(null)}
          imageUrl={previewImage.url}
          title={previewImage.title}
        />
      )}
    </div>
  );
}
