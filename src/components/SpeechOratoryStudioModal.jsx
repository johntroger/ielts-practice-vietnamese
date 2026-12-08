import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Mic,
  Search,
  Share2,
  Check,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Flame,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  MonitorPlay,
  PictureInPicture2,
  BookOpen,
  Gauge,
  VolumeX,
  Volume2,
  ChevronUp,
  Loader2,
  Shuffle,
  RotateCcw,
  Star,
  ArrowUpDown
} from 'lucide-react';
import {
  SPEECH_CATEGORIES,
  CURATED_SPEECH_BANK
} from '../data/speechOratoryData.js';
import {
  loadSpeechBankManifest,
  loadSpeechBankShard,
  buildSpeechExpansionPlaceholders
} from '../data/speechBank/index.js';
import { useYouTubeAudioEngine } from '../hooks/useYouTubeAudioEngine.js';
import { useTranslation } from '../i18n/index.js';
import { safeGet, safeSet } from '../utils/storageService.js';
import {
  submitRealSprintScore,
  getCurrentUserTotalXp
} from '../services/gamification/realLeaderboardService.js';
import {
  calculateLevelProgress,
  getLevelTierInfo
} from '../services/gamification/levelEngine.js';
import { getWallet, addGold } from '../services/gamification/atlasWalletService.js';
import * as eventBus from '../services/gamification/eventBus.js';
import { getUnifiedStreakCount } from '../services/gamification/leagueEngine.js';
import { speakingSoundEffects } from '../utils/speakingSoundEffects.js';
import { triggerHaptic } from '../utils/hapticHelper.js';
import MusicAudioControlDock from './music/MusicAudioControlDock.jsx';
import SpeechTeleprompterCanvas from './speech/SpeechTeleprompterCanvas.jsx';
import SpeechSuggestModal from './speech/SpeechSuggestModal.jsx';
import SpeechVoiceCheckPanel from './speech/SpeechVoiceCheckPanel.jsx';

const SPEECH_RESUME_KEY = 'ielts_speech_oratory_resume_v1';
const SPEECH_COMPLETED_KEY = 'ielts_speech_oratory_completed_v1';
const SPEECH_PROGRESS_KEY = 'ielts_speech_oratory_progress_v2';
const SPEECH_STARRED_KEY = 'ielts_speech_oratory_starred_v1';

export default function SpeechOratoryStudioModal({
  isOpen,
  onClose,
  currentUser = null,
  onSaveToNotebook,
  onOpenShadowing,
  initialOptions = null
}) {
  const { isEn } = useTranslation();

  const savedResume = useMemo(() => safeGet(SPEECH_RESUME_KEY, null), []);
  const [completedMap, setCompletedMap] = useState(() => safeGet(SPEECH_COMPLETED_KEY, {}));
  const [progressBySpeech, setProgressBySpeech] = useState(() => safeGet(SPEECH_PROGRESS_KEY, {}));
  const [starredBySpeech, setStarredBySpeech] = useState(() => safeGet(SPEECH_STARRED_KEY, {}));

  const getInitialParam = (key, validValues, fallback) => {
    if (initialOptions && initialOptions[key]) {
      if (!validValues || validValues.includes(initialOptions[key])) {
        return initialOptions[key];
      }
    }
    if (typeof window !== 'undefined') {
      const val = new URLSearchParams(window.location.search).get(key);
      if (val && (!validValues || validValues.includes(val))) {
        return val;
      }
    }
    return fallback;
  };

  const [selectedCategory, setSelectedCategory] = useState(() =>
    getInitialParam('category', SPEECH_CATEGORIES.map((c) => c.id), savedResume?.category || 'all')
  );
  const [selectedAccent, setSelectedAccent] = useState('all'); // 'all' | 'us' | 'uk' | 'intl'
  const [selectedDuration, setSelectedDuration] = useState('all'); // 'all' | 'short' | 'medium' | 'long'
  const [selectedBand, setSelectedBand] = useState('all'); // 'all' | '7.0' | '7.5' | '8.0'
  const [selectedStatus, setSelectedStatus] = useState('all'); // 'all' | 'unstarted' | 'in_progress' | 'completed' | 'starred'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'short_first' | 'long_first' | 'title_az' | 'speaker_az' | 'in_progress_first'
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);
  const [expansionPlaceholders, setExpansionPlaceholders] = useState([]);
  const [hydratedExpansionById, setHydratedExpansionById] = useState({});
  const [isLoadingShard, setIsLoadingShard] = useState(false);
  const [selectedSpeechId, setSelectedSpeechId] = useState(() =>
    getInitialParam('talk', null, savedResume?.speechId || CURATED_SPEECH_BANK[0]?.id)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileLibraryOpen, setIsMobileLibraryOpen] = useState(false);
  const [isDesktopOptionsOpen, setIsDesktopOptionsOpen] = useState(false);
  const desktopOptionsRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [isCopiedLink, setIsCopiedLink] = useState(false);
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [showVocabDrawer, setShowVocabDrawer] = useState(false);

  // Video & Teleprompter Display Toggles
  const [videoLayoutMode, setVideoLayoutMode] = useState('stage'); // 'stage' | 'pip'
  const [isMobileVideoExpanded, setIsMobileVideoExpanded] = useState(false);
  const [fontSizeScale, setFontSizeScale] = useState('md'); // 'sm' | 'md' | 'lg'
  const [showPauses, setShowPauses] = useState(true);
  const [showPitchAndStress, setShowPitchAndStress] = useState(true);
  const [showLinking, setShowLinking] = useState(true);
  const [showDeliveryCues, setShowDeliveryCues] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);

  // Audio assist switches & A-B Section Loop + Voice Check
  const [isAutoLoopLine, setIsAutoLoopLine] = useState(false);
  const [isAutoPauseLine, setIsAutoPauseLine] = useState(false);
  const [abLoopRange, setAbLoopRange] = useState(null); // { startIdx, endIdx } | null
  const [voiceCheckLine, setVoiceCheckLine] = useState(null);
  const [activeLineIndex, setActiveLineIndex] = useState(() => {
    const urlLine = Number(getInitialParam('line', null, null));
    if (Number.isFinite(urlLine) && urlLine >= 0) return urlLine;
    return 0;
  });
  const [savedVocabSet, setSavedVocabSet] = useState({});

  // Gamification Header Stats
  const [totalXp, setTotalXp] = useState(() => getCurrentUserTotalXp());
  const [wallet, setWallet] = useState(() => getWallet());
  const streakCount = useMemo(() => getUnifiedStreakCount(), []);
  const levelProgress = useMemo(() => calculateLevelProgress(totalXp), [totalXp]);
  const tierInfo = useMemo(() => getLevelTierInfo(levelProgress.level), [levelProgress.level]);

  useEffect(() => {
    setWallet(getWallet());
    const unsub = eventBus.on('wallet_updated', (updated) => {
      setWallet(updated || getWallet());
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isDesktopOptionsOpen) return;
    const handleOutside = (e) => {
      if (desktopOptionsRef.current && !desktopOptionsRef.current.contains(e.target)) {
        setIsDesktopOptionsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsDesktopOptionsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isDesktopOptionsOpen]);

  // Load expansion manifest lazily when studio opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    loadSpeechBankManifest().then((manifest) => {
      if (!active || !manifest) return;
      setExpansionPlaceholders(buildSpeechExpansionPlaceholders(manifest));
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const allSpeeches = useMemo(() => {
    if (expansionPlaceholders.length === 0) return CURATED_SPEECH_BANK;
    const expanded = expansionPlaceholders.map((p) => hydratedExpansionById[p.id] || p);
    return [...CURATED_SPEECH_BANK, ...expanded];
  }, [expansionPlaceholders, hydratedExpansionById]);

  // Category counts across all speeches
  const categoryCounts = useMemo(() => {
    const counts = { all: allSpeeches.length };
    for (const sp of allSpeeches) {
      counts[sp.categoryId] = (counts[sp.categoryId] || 0) + 1;
    }
    return counts;
  }, [allSpeeches]);

  const activeAdvancedFilterCount = useMemo(() => {
    let count = 0;
    if (selectedAccent !== 'all') count++;
    if (selectedDuration !== 'all') count++;
    if (selectedBand !== 'all') count++;
    if (selectedStatus !== 'all') count++;
    return count;
  }, [selectedAccent, selectedDuration, selectedBand, selectedStatus]);

  const hasAnyFilter =
    selectedCategory !== 'all' ||
    activeAdvancedFilterCount > 0 ||
    sortBy !== 'default' ||
    Boolean(searchQuery.trim());

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('all');
    setSelectedAccent('all');
    setSelectedDuration('all');
    setSelectedBand('all');
    setSelectedStatus('all');
    setSortBy('default');
    setSearchQuery('');
  }, []);

  // Filter & sort speeches
  const filteredSpeeches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allSpeeches.filter((sp) => {
      if (selectedCategory !== 'all' && sp.categoryId !== selectedCategory) return false;
      if (selectedAccent !== 'all' && sp.accentGroup !== selectedAccent) return false;

      const mins = Math.round((sp.audioDuration || 600) / 60);
      if (selectedDuration === 'short' && mins > 7) return false;
      if (selectedDuration === 'medium' && (mins <= 7 || mins > 15)) return false;
      if (selectedDuration === 'long' && mins <= 15) return false;

      if (selectedBand !== 'all') {
        const minBand = parseFloat(sp.bandTarget || '7.5');
        if (selectedBand === '7.0' && minBand >= 7.5) return false;
        if (selectedBand === '7.5' && (minBand < 7.5 || minBand >= 8.0)) return false;
        if (selectedBand === '8.0' && minBand < 8.0) return false;
      }

      if (selectedStatus !== 'all') {
        const isDone = Boolean(completedMap[sp.id]);
        const watchedPct = progressBySpeech[sp.id]?.maxWatchedPct || 0;
        const starredCount = (starredBySpeech[sp.id] || []).length;
        if (selectedStatus === 'completed' && !isDone) return false;
        if (selectedStatus === 'in_progress' && (isDone || watchedPct <= 0)) return false;
        if (selectedStatus === 'unstarted' && (isDone || watchedPct > 0)) return false;
        if (selectedStatus === 'starred' && starredCount === 0) return false;
      }

      if (!q) return true;
      const vocabHit = Array.isArray(sp.vocabHighlights) &&
        sp.vocabHighlights.some((v) => (v.phrase || '').toLowerCase().includes(q));
      return (
        (sp.titleEn || '').toLowerCase().includes(q) ||
        (sp.titleVi || '').toLowerCase().includes(q) ||
        (sp.speaker || '').toLowerCase().includes(q) ||
        (sp.eventEn || '').toLowerCase().includes(q) ||
        (sp.eventVi || '').toLowerCase().includes(q) ||
        (sp.accentEn || '').toLowerCase().includes(q) ||
        (sp.accentVi || '').toLowerCase().includes(q) ||
        (sp.bandTarget || '').toLowerCase().includes(q) ||
        vocabHit
      );
    });

    if (sortBy === 'default') return list;
    const sorted = [...list];
    if (sortBy === 'short_first') {
      sorted.sort((a, b) => (a.audioDuration || 0) - (b.audioDuration || 0));
    } else if (sortBy === 'long_first') {
      sorted.sort((a, b) => (b.audioDuration || 0) - (a.audioDuration || 0));
    } else if (sortBy === 'title_az') {
      sorted.sort((a, b) => (isEn ? a.titleEn : a.titleVi).localeCompare(isEn ? b.titleEn : b.titleVi));
    } else if (sortBy === 'speaker_az') {
      sorted.sort((a, b) => (a.speaker || '').localeCompare(b.speaker || ''));
    } else if (sortBy === 'in_progress_first') {
      sorted.sort((a, b) => {
        const aDone = completedMap[a.id] ? 1 : 0;
        const bDone = completedMap[b.id] ? 1 : 0;
        const aPct = progressBySpeech[a.id]?.maxWatchedPct || 0;
        const bPct = progressBySpeech[b.id]?.maxWatchedPct || 0;
        const aScore = aDone ? -1 : aPct > 0 ? 100 + aPct : 0;
        const bScore = bDone ? -1 : bPct > 0 ? 100 + bPct : 0;
        return bScore - aScore;
      });
    }
    return sorted;
  }, [
    allSpeeches,
    selectedCategory,
    selectedAccent,
    selectedDuration,
    selectedBand,
    selectedStatus,
    sortBy,
    searchQuery,
    completedMap,
    progressBySpeech,
    starredBySpeech,
    isEn
  ]);

  const currentSpeech = useMemo(() => {
    return (
      allSpeeches.find((s) => s.id === selectedSpeechId) ||
      filteredSpeeches[0] ||
      CURATED_SPEECH_BANK[0]
    );
  }, [allSpeeches, selectedSpeechId, filteredSpeeches]);

  // Lazily hydrate shard JSON whenever user selects an expansion speech
  useEffect(() => {
    if (!isOpen || !currentSpeech?._isShardPlaceholder || typeof currentSpeech.shardIndex !== 'number') {
      return;
    }
    let active = true;
    setIsLoadingShard(true);
    loadSpeechBankShard(currentSpeech.shardIndex)
      .then((items) => {
        if (!active || !Array.isArray(items)) return;
        const merged = {};
        items.forEach((sp) => {
          if (sp?.id) merged[sp.id] = sp;
        });
        if (Object.keys(merged).length > 0) {
          setHydratedExpansionById((prev) => ({ ...prev, ...merged }));
        }
      })
      .finally(() => {
        if (active) setIsLoadingShard(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, currentSpeech?.id, currentSpeech?._isShardPlaceholder, currentSpeech?.shardIndex]);

  // Sync URL query params when inside /speech
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      if (currentSpeech?.id) params.set('talk', currentSpeech.id);
      const qs = params.toString();
      const targetUrl = qs ? `/speech?${qs}` : '/speech';
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.replaceState({ modal: 'speechOratory' }, '', targetUrl);
      }
    } catch (e) {}
  }, [isOpen, selectedCategory, currentSpeech?.id]);

  // Persist resume state
  useEffect(() => {
    if (!currentSpeech) return;
    safeSet(SPEECH_RESUME_KEY, {
      category: selectedCategory,
      speechId: currentSpeech.id,
      updatedAt: Date.now()
    });
  }, [selectedCategory, currentSpeech]);

  // YouTube Audio & Video Engine
  const ytAudioEngine = useYouTubeAudioEngine({
    youtubeId: currentSpeech?.youtubeId || '',
    enabled: Boolean(isOpen && currentSpeech?.youtubeId)
  });

  const lines = currentSpeech?.lines || [];
  const activeLineIndexRef = useRef(activeLineIndex);
  activeLineIndexRef.current = activeLineIndex;
  const autoLoopRef = useRef(isAutoLoopLine);
  autoLoopRef.current = isAutoLoopLine;
  const autoPauseRef = useRef(isAutoPauseLine);
  autoPauseRef.current = isAutoPauseLine;
  const abLoopRef = useRef(abLoopRange);
  abLoopRef.current = abLoopRange;
  const pausedForLineRef = useRef(-1);

  // Track real practice seconds & per-speech resume position (every 2s while playing)
  useEffect(() => {
    if (!isOpen || !currentSpeech?.id || !ytAudioEngine.isPlaying || lines.length === 0) return;
    const timer = setInterval(() => {
      const curIdx = activeLineIndexRef.current;
      const pct = Math.min(100, Math.round(((curIdx + 1) / Math.max(1, lines.length)) * 100));
      setProgressBySpeech((prev) => {
        const old = prev[currentSpeech.id] || { lineIndex: 0, maxWatchedPct: 0, watchedSeconds: 0 };
        const updated = {
          ...prev,
          [currentSpeech.id]: {
            lineIndex: curIdx,
            maxWatchedPct: Math.max(old.maxWatchedPct || 0, pct),
            watchedSeconds: (old.watchedSeconds || 0) + 2
          }
        };
        safeSet(SPEECH_PROGRESS_KEY, updated);
        return updated;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [isOpen, currentSpeech?.id, ytAudioEngine.isPlaying, lines.length]);

  // Sync activeLineIndex, A-B Section Loop, Single-Line Loop, & Auto-Pause at 100ms precision
  useEffect(() => {
    const cur = ytAudioEngine.currentTime || 0;
    if (lines.length === 0) return;

    // 1. Multi-line A-B Section Loop takes top priority when both A & B are set
    const ab = abLoopRef.current;
    if (ytAudioEngine.isPlaying && ab && ab.endIdx !== null && ab.endIdx !== undefined) {
      const startLine = lines[ab.startIdx];
      const endLine = lines[ab.endIdx];
      if (startLine && endLine && cur >= endLine.end) {
        ytAudioEngine.seek(startLine.start);
        setActiveLineIndex(ab.startIdx);
        return;
      }
    }

    const currentActiveLine = lines[activeLineIndexRef.current];
    if (ytAudioEngine.isPlaying && currentActiveLine) {
      if (autoLoopRef.current && cur >= currentActiveLine.end) {
        ytAudioEngine.seek(currentActiveLine.start);
        return;
      }
      if (
        autoPauseRef.current &&
        cur >= currentActiveLine.end &&
        pausedForLineRef.current !== currentActiveLine.index
      ) {
        pausedForLineRef.current = currentActiveLine.index;
        ytAudioEngine.pause();
        return;
      }
    }

    if (!autoLoopRef.current) {
      let matchedIdx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (cur >= lines[i].start && cur < (lines[i].end || lines[i].start + 8)) {
          matchedIdx = i;
          break;
        }
      }
      if (matchedIdx !== -1 && matchedIdx !== activeLineIndexRef.current) {
        setActiveLineIndex(matchedIdx);
        pausedForLineRef.current = -1;
      }
    }
  }, [ytAudioEngine.currentTime, ytAudioEngine.isPlaying, lines]);

  const handleSelectSpeech = (speechId) => {
    if (speechId === selectedSpeechId) return;
    setSelectedSpeechId(speechId);
    const savedLineIdx = progressBySpeech[speechId]?.lineIndex || 0;
    setActiveLineIndex(savedLineIdx);
    setAbLoopRange(null);
    setVoiceCheckLine(null);
    pausedForLineRef.current = -1;
  };

  const handleToggleStarLine = useCallback(
    (lineIdx) => {
      if (!currentSpeech?.id) return;
      setStarredBySpeech((prev) => {
        const curMap = prev[currentSpeech.id] || {};
        const nextMap = { ...curMap, [lineIdx]: !curMap[lineIdx] };
        const updated = { ...prev, [currentSpeech.id]: nextMap };
        safeSet(SPEECH_STARRED_KEY, updated);
        return updated;
      });
    },
    [currentSpeech?.id]
  );

  const handleToggleAbPoint = useCallback((lineIdx) => {
    setAbLoopRange((prev) => {
      if (!prev || (prev.endIdx !== null && prev.endIdx !== undefined)) {
        return { startIdx: lineIdx, endIdx: null };
      }
      if (lineIdx < prev.startIdx) {
        return { startIdx: lineIdx, endIdx: prev.startIdx };
      }
      return { startIdx: prev.startIdx, endIdx: lineIdx };
    });
  }, []);

  const handleClearAbLoop = useCallback(() => {
    setAbLoopRange(null);
  }, []);

  const handleOpenVoiceCheck = useCallback(
    (lineObj) => {
      ytAudioEngine.pause();
      setVoiceCheckLine(lineObj);
    },
    [ytAudioEngine]
  );

  const handleSeekToLine = useCallback(
    (lineIdx, autoPlay = true) => {
      const targetLine = lines[lineIdx];
      if (!targetLine) return;
      setActiveLineIndex(lineIdx);
      pausedForLineRef.current = -1;
      ytAudioEngine.seek(targetLine.start);
      if (autoPlay && !ytAudioEngine.isPlaying) {
        ytAudioEngine.play();
      }
    },
    [lines, ytAudioEngine]
  );

  const handleReplayLine = useCallback(
    (lineIdx = activeLineIndexRef.current) => {
      const targetLine = lines[lineIdx];
      if (!targetLine) return;
      setActiveLineIndex(lineIdx);
      pausedForLineRef.current = -1;
      ytAudioEngine.seek(targetLine.start);
      if (!ytAudioEngine.isPlaying) {
        ytAudioEngine.play();
      }
    },
    [lines, ytAudioEngine]
  );

  const currentSpeechProgress = progressBySpeech[currentSpeech?.id] || {
    lineIndex: 0,
    maxWatchedPct: 0,
    watchedSeconds: 0
  };
  const canClaimComplete =
    Boolean(completedMap[currentSpeech?.id]) ||
    currentSpeechProgress.maxWatchedPct >= 25 ||
    currentSpeechProgress.watchedSeconds >= 45;

  const handleMarkPracticed = () => {
    if (!currentSpeech?.id || !canClaimComplete) return;
    const alreadyDone = Boolean(completedMap[currentSpeech.id]);
    const next = {
      ...completedMap,
      [currentSpeech.id]: {
        completedAt: new Date().toISOString()
      }
    };
    setCompletedMap(next);
    safeSet(SPEECH_COMPLETED_KEY, next);

    if (!alreadyDone) {
      const earnedXp = 45;
      const earnedGold = 25;
      submitRealSprintScore({
        userId: currentUser?.id,
        xpDelta: earnedXp,
        source: 'speech_oratory'
      });
      addGold(earnedGold, 'speech_oratory_practice');
      setTotalXp(getCurrentUserTotalXp());
      try {
        speakingSoundEffects.playCompletionChime?.();
        triggerHaptic('success');
      } catch (e) {}
    }
  };

  const handleShareLink = () => {
    if (typeof window === 'undefined') return;
    const lineParam = activeLineIndex > 0 ? `&line=${activeLineIndex}` : '';
    const shareUrl = `${window.location.origin}/speech?talk=${encodeURIComponent(currentSpeech?.id || '')}${lineParam}`;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setIsCopiedLink(true);
    setTimeout(() => setIsCopiedLink(false), 2000);
  };

  // Desktop Keyboard Shortcuts for Teleprompter Control
  useEffect(() => {
    if (!isOpen || isSuggestModalOpen || Boolean(voiceCheckLine)) return;
    const handleKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;

      if (e.code === 'Space') {
        e.preventDefault();
        ytAudioEngine.togglePlay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleSeekToLine(Math.max(0, activeLineIndexRef.current - 1), true);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleSeekToLine(Math.min(Math.max(0, lines.length - 1), activeLineIndexRef.current + 1), true);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReplayLine(activeLineIndexRef.current);
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setIsAutoLoopLine((p) => !p);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        ytAudioEngine.toggleMute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSuggestModalOpen, voiceCheckLine, ytAudioEngine, handleSeekToLine, handleReplayLine, lines.length]);

  if (!isOpen) return null;

  const speechTitle = isEn
    ? currentSpeech?.titleEn || currentSpeech?.title
    : currentSpeech?.titleVi || currentSpeech?.title;

  const speechFocus = isEn
    ? currentSpeech?.pedagogicalFocusEn
    : currentSpeech?.pedagogicalFocusVi || currentSpeech?.pedagogicalFocusEn;

  const handlePickRandomSpeech = (isMobileSheet = false) => {
    const pool = filteredSpeeches.length > 0 ? filteredSpeeches : allSpeeches;
    if (pool.length === 0) return;
    const candidates = pool.length > 1 ? pool.filter((s) => s.id !== currentSpeech?.id) : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (picked) {
      handleSelectSpeech(picked.id);
      if (isMobileSheet) setIsMobileLibraryOpen(false);
    }
  };

  const activeFilterChips = [];
  if (selectedAccent !== 'all') {
    const accLabel = selectedAccent === 'us' ? (isEn ? 'US' : 'Giọng Mỹ') : selectedAccent === 'uk' ? (isEn ? 'UK' : 'Giọng Anh') : (isEn ? 'Intl' : 'Quốc tế');
    activeFilterChips.push({ key: 'accent', label: accLabel, clear: () => setSelectedAccent('all') });
  }
  if (selectedDuration !== 'all') {
    const durLabel = selectedDuration === 'short' ? (isEn ? '≤ 7m' : '≤ 7p') : selectedDuration === 'medium' ? (isEn ? '8–15m' : '8–15p') : (isEn ? '> 15m' : '> 15p');
    activeFilterChips.push({ key: 'duration', label: durLabel, clear: () => setSelectedDuration('all') });
  }
  if (selectedBand !== 'all') {
    const bandLabel = selectedBand === '7.0' ? 'Band 7.0–8.0' : selectedBand === '7.5' ? 'Band 7.5–8.5' : 'Band 8.0+';
    activeFilterChips.push({ key: 'band', label: bandLabel, clear: () => setSelectedBand('all') });
  }
  if (selectedStatus !== 'all') {
    const statusMap = {
      unstarted: isEn ? 'Unstarted' : 'Chưa học',
      in_progress: isEn ? 'In Progress' : 'Đang học',
      completed: isEn ? 'Completed' : 'Đã xong',
      starred: isEn ? 'Starred Quotes' : 'Có câu sao'
    };
    activeFilterChips.push({ key: 'status', label: statusMap[selectedStatus], clear: () => setSelectedStatus('all') });
  }

  const renderLibraryList = (isMobileSheet = false) => (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        {/* Suggest YouTube Speech CTA */}
        <button
          type="button"
          onClick={() => setIsSuggestModalOpen(true)}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs font-black flex items-center justify-center space-x-1.5 shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isEn ? 'Suggest a YouTube Speech' : 'Đề Xuất Video YouTube'}</span>
        </button>

        {/* Smart Search + Clear + Random Pick */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search speaker, topic, C1 vocab...' : 'Tìm diễn giả, chủ đề, từ vựng C1...'}
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                title={isEn ? 'Clear search' : 'Xóa từ khóa'}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => handlePickRandomSpeech(isMobileSheet)}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-400 transition-colors cursor-pointer shrink-0"
            title={isEn ? 'Surprise me (Random speech)' : 'Chọn ngẫu nhiên 1 bài'}
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Category Pills with Live Counts */}
        <div className="flex flex-wrap gap-1">
          {SPEECH_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] || 0;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                  active
                    ? `bg-gradient-to-r ${cat.badgeColor} text-white shadow-2xs`
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{isEn ? cat.labelEn : cat.labelVi}</span>
                <span className={`text-[9px] font-extrabold ${active ? 'text-white/85' : 'text-slate-400 dark:text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Compact Filter Toggle + Sort + Count + Reset */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => setIsAdvancedFiltersOpen((p) => !p)}
              className={`px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 border transition-colors cursor-pointer ${
                isAdvancedFiltersOpen || activeAdvancedFilterCount > 0
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{isEn ? 'Filters' : 'Bộ lọc'}</span>
              {activeAdvancedFilterCount > 0 && (
                <span className="px-1 rounded-full bg-amber-500 text-white text-[9px] leading-tight">
                  {activeAdvancedFilterCount}
                </span>
              )}
              {isAdvancedFiltersOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-2.5 h-2.5 text-slate-400 absolute left-1.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label={isEn ? 'Sort speeches' : 'Sắp xếp bài nói'}
                className="pl-5 pr-1.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer max-w-[105px]"
              >
                <option value="default">{isEn ? 'Featured' : 'Mặc định'}</option>
                <option value="short_first">{isEn ? 'Shortest' : 'Ngắn → Dài'}</option>
                <option value="long_first">{isEn ? 'Longest' : 'Dài → Ngắn'}</option>
                <option value="in_progress_first">{isEn ? 'In Progress' : 'Đang học trước'}</option>
                <option value="title_az">{isEn ? 'Title A–Z' : 'Tên bài A–Z'}</option>
                <option value="speaker_az">{isEn ? 'Speaker A–Z' : 'Diễn giả A–Z'}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[10px] font-black text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                title={isEn ? 'Reset all filters' : 'Xóa toàn bộ bộ lọc'}
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>{isEn ? 'Reset' : 'Xóa'}</span>
              </button>
            )}
            <span className="text-[10px] font-extrabold text-slate-400 tabular-nums">
              {filteredSpeeches.length}/{allSpeeches.length}
            </span>
          </div>
        </div>

        {/* Dismissible Active Filter Chips (when drawer is collapsed) */}
        {!isAdvancedFiltersOpen && activeFilterChips.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[9px] font-extrabold hover:bg-amber-200 dark:hover:bg-amber-900/60 cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-2.5 h-2.5" />
              </button>
            ))}
          </div>
        )}

        {/* Expandable Advanced Filters Panel */}
        {isAdvancedFiltersOpen && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-2 animate-in fade-in duration-150">
            {/* Accent */}
            <div>
              <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {isEn ? 'Accent' : 'Giọng đọc'}
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', labelEn: 'All', labelVi: 'Tất cả' },
                  { id: 'us', labelEn: 'US', labelVi: 'Anh-Mỹ' },
                  { id: 'uk', labelEn: 'UK', labelVi: 'Anh-Anh' },
                  { id: 'intl', labelEn: 'Intl', labelVi: 'Quốc tế' }
                ].map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setSelectedAccent(acc.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${
                      selectedAccent === acc.id
                        ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? acc.labelEn : acc.labelVi}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div>
              <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {isEn ? 'Duration' : 'Độ dài'}
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', labelEn: 'Any', labelVi: 'Mọi độ dài' },
                  { id: 'short', labelEn: '≤ 7m', labelVi: '≤ 7 phút' },
                  { id: 'medium', labelEn: '8–15m', labelVi: '8–15 phút' },
                  { id: 'long', labelEn: '> 15m', labelVi: '> 15 phút' }
                ].map((dur) => (
                  <button
                    key={dur.id}
                    type="button"
                    onClick={() => setSelectedDuration(dur.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${
                      selectedDuration === dur.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? dur.labelEn : dur.labelVi}
                  </button>
                ))}
              </div>
            </div>

            {/* IELTS Band Target */}
            <div>
              <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {isEn ? 'Target Band' : 'Mục tiêu Band'}
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', labelEn: 'All', labelVi: 'Tất cả' },
                  { id: '7.0', labelEn: '7.0–8.0', labelVi: '7.0–8.0' },
                  { id: '7.5', labelEn: '7.5–8.5', labelVi: '7.5–8.5' },
                  { id: '8.0', labelEn: '8.0+', labelVi: '8.0+' }
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBand(b.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${
                      selectedBand === b.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? b.labelEn : b.labelVi}
                  </button>
                ))}
              </div>
            </div>

            {/* Practice Progress Status */}
            <div>
              <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {isEn ? 'Practice Status' : 'Trạng thái luyện'}
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', labelEn: 'All', labelVi: 'Tất cả' },
                  { id: 'unstarted', labelEn: 'New', labelVi: 'Chưa học' },
                  { id: 'in_progress', labelEn: 'In Progress', labelVi: 'Đang học' },
                  { id: 'completed', labelEn: 'Done', labelVi: 'Đã xong' },
                  { id: 'starred', labelEn: 'Starred', labelVi: 'Có câu sao' }
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStatus(st.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${
                      selectedStatus === st.id
                        ? 'bg-amber-600 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isEn ? st.labelEn : st.labelVi}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Speech List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {filteredSpeeches.length === 0 ? (
          <div className="py-10 px-4 text-center space-y-2.5">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
              {isEn ? 'No matching speeches found' : 'Không tìm thấy bài diễn thuyết phù hợp'}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Try clearing one of your active filters or searching another keyword.'
                : 'Hãy thử bỏ bớt điều kiện lọc hoặc tìm theo từ khóa khác.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Reset All Filters' : 'Xóa toàn bộ bộ lọc'}</span>
            </button>
          </div>
        ) : (
          filteredSpeeches.map((sp) => {
            const isSelected = sp.id === currentSpeech?.id;
            const isDone = Boolean(completedMap[sp.id]);
            const mins = Math.max(1, Math.round((sp.audioDuration || 600) / 60));
            const segCount = sp.lineCount || sp.lines?.length || 0;
            const watchedPct = progressBySpeech[sp.id]?.maxWatchedPct || 0;
            const starredCount = (starredBySpeech[sp.id] || []).length;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  handleSelectSpeech(sp.id);
                  if (isMobileSheet) setIsMobileLibraryOpen(false);
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-400 dark:border-amber-500 shadow-2xs'
                    : 'bg-white dark:bg-slate-900/70 border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2">
                      {isEn ? sp.titleEn : sp.titleVi}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 truncate">
                        {sp.speaker}
                      </span>
                      {sp.bandTarget && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                          {sp.bandTarget}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      <span className="truncate">
                        {isEn ? sp.eventEn : sp.eventVi} • {mins}m • {segCount} {isEn ? 'lines' : 'câu'}
                      </span>
                      {starredCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-bold shrink-0">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          {starredCount}
                        </span>
                      )}
                    </div>
                    {watchedPct > 0 && !isDone && (
                      <div className="mt-1.5 flex items-center space-x-1.5">
                        <div className="flex-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: `${watchedPct}%` }} />
                        </div>
                        <span className="text-[9px] font-black text-amber-600 dark:text-amber-400">{watchedPct}%</span>
                      </div>
                    )}
                  </div>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center sm:p-2 animate-in fade-in duration-150">
      <div
        className={`bg-white dark:bg-slate-900 flex flex-col overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-all ${
          isFullscreen
            ? 'w-full h-full sm:rounded-2xl'
            : 'w-full max-w-7xl h-[92dvh] rounded-2xl'
        }`}
      >
        {/* 1. TOP STUDIO HEADER */}
        <header className="px-3 sm:px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((p) => !p)}
              className="hidden lg:inline-flex p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title={isEn ? 'Toggle Speech Library' : 'Ẩn/Hiện danh sách bài'}
            >
              {isSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileLibraryOpen(true)}
              className="lg:hidden px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-extrabold cursor-pointer shrink-0"
            >
              {isEn ? 'Speeches' : 'Kho Bài'}
            </button>

            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Mic className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <h2 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                  {speechTitle}
                </h2>
                <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-[10px] font-black">
                  /speech
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {currentSpeech?.speaker} • {isEn ? currentSpeech?.accentEn : currentSpeech?.accentVi}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            {onOpenShadowing && (
              <button
                type="button"
                onClick={onOpenShadowing}
                className="hidden md:inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold cursor-pointer"
                title={isEn ? 'Switch to IELTS Speech Shadowing' : 'Chuyển sang IELTS Shadowing'}
              >
                <span>IELTS Shadowing</span>
              </button>
            )}

            <div className="hidden xl:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{streakCount}d</span>
              <span className="text-slate-400">•</span>
              <span>{tierInfo?.badge} Lv.{levelProgress.level}</span>
              <span className="text-slate-400">•</span>
              <span className="text-amber-600 dark:text-amber-400">{wallet?.gold || 0}G</span>
            </div>

            <button
              type="button"
              onClick={handleShareLink}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold inline-flex items-center space-x-1 cursor-pointer"
              title={isEn ? 'Copy direct link' : 'Sao chép link bài này'}
            >
              {isCopiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isCopiedLink ? (isEn ? 'Copied' : 'Đã chép') : (isEn ? 'Share' : 'Chia sẻ')}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((p) => !p)}
              className="hidden sm:inline-flex p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 2. BODY: SIDEBAR + TELEPROMPTER WORKSPACE */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {!isSidebarCollapsed && (
            <aside className="hidden lg:flex w-72 xl:w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-col min-h-0 shrink-0">
              {renderLibraryList(false)}
            </aside>
          )}

          {/* Main Workspace */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {/* Teleprompter Sub-Toolbar */}
            <div className="px-3 sm:px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                {/* Video Stage vs PiP toggle (Desktop) */}
                <button
                  type="button"
                  onClick={() => setVideoLayoutMode((m) => (m === 'stage' ? 'pip' : 'stage'))}
                  className="hidden lg:inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  title={isEn ? 'Switch video layout (Stage vs Compact PiP)' : 'Đổi kiểu khung video (Rộng / Thu nhỏ)'}
                >
                  {videoLayoutMode === 'stage' ? (
                    <PictureInPicture2 className="w-3.5 h-3.5 text-amber-600" />
                  ) : (
                    <MonitorPlay className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>
                    {videoLayoutMode === 'stage'
                      ? isEn ? 'Compact PiP' : 'Thu nhỏ Video'
                      : isEn ? 'Stage View' : 'Khung Sân Khấu'}
                  </span>
                </button>

                {/* Font Size Switch */}
                <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  {[
                    { id: 'sm', label: 'A-' },
                    { id: 'md', label: 'A' },
                    { id: 'lg', label: 'A+' }
                  ].map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setFontSizeScale(sz.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                        fontSizeScale === sz.id
                          ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-2xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>

                {/* Solo Stage (Mute Speaker to Deliver Solo) */}
                <button
                  type="button"
                  onClick={ytAudioEngine.toggleMute}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                    ytAudioEngine.isMuted
                      ? 'bg-rose-600 text-white border-rose-500 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                  title={
                    isEn
                      ? 'Solo Stage (M): Mute speaker audio so you deliver solo with the teleprompter'
                      : 'Chế độ Solo (M): Tắt tiếng diễn giả để bạn tự diễn thuyết theo chữ chạy'
                  }
                >
                  {ytAudioEngine.isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>{isEn ? (ytAudioEngine.isMuted ? 'Solo ON' : 'Solo Stage') : (ytAudioEngine.isMuted ? 'Đang Solo' : 'Tập Solo')}</span>
                </button>

                {/* Mobile Video Expand/Compact Toggle */}
                <button
                  type="button"
                  onClick={() => setIsMobileVideoExpanded((p) => !p)}
                  className="lg:hidden inline-flex items-center space-x-1 px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-bold cursor-pointer"
                >
                  {isMobileVideoExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{isEn ? (isMobileVideoExpanded ? 'Mini Video' : 'Full Video') : (isMobileVideoExpanded ? 'Thu Video' : 'Video Lớn')}</span>
                </button>

                {/* Mark Practiced Button (Anti-cheat gate: requires >= 25% progress or >= 45s practiced) */}
                <button
                  type="button"
                  onClick={handleMarkPracticed}
                  disabled={!canClaimComplete}
                  title={
                    !canClaimComplete
                      ? isEn
                        ? 'Practice at least 25% of this speech (or 45s) to claim +25G'
                        : 'Luyện tối thiểu 25% bài nói (hoặc 45 giây) để mở nhận thưởng +25G'
                      : undefined
                  }
                  className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                    completedMap[currentSpeech?.id]
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 cursor-pointer'
                      : canClaimComplete
                      ? 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 cursor-pointer'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {completedMap[currentSpeech?.id]
                      ? isEn ? 'Practiced' : 'Đã Luyện Xong'
                      : canClaimComplete
                      ? isEn ? 'Mark Complete (+25G)' : 'Hoàn Thành (+25G)'
                      : isEn ? `Practice ${currentSpeechProgress.maxWatchedPct}%/25%` : `Đã luyện ${currentSpeechProgress.maxWatchedPct}%/25%`}
                  </span>
                </button>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setShowVocabDrawer((p) => !p)}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    showVocabDrawer
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Focus & Vocab' : 'Trọng Tâm & Từ Vựng'}</span>
                </button>

                {/* Prosody Display Options Dropdown */}
                <div className="relative" ref={desktopOptionsRef}>
                  <button
                    type="button"
                    onClick={() => setIsDesktopOptionsOpen((p) => !p)}
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      isDesktopOptionsOpen
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Prosody' : 'Hiển Thị'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isDesktopOptionsOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isDesktopOptionsOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-1.5 space-y-1">
                      {[
                        {
                          label: isEn ? 'Breath & Dramatic Pauses (/ //)' : 'Ngắt nhịp (/ và //)',
                          state: showPauses,
                          toggle: () => setShowPauses((p) => !p)
                        },
                        {
                          label: isEn ? 'Pitch Arrows (↗ ↘ ↝)' : 'Mũi tên lên xuống giọng (↗ ↘)',
                          state: showPitchAndStress,
                          toggle: () => setShowPitchAndStress((p) => !p)
                        },
                        {
                          label: isEn ? 'Connected Linking (‿)' : 'Ký hiệu nối âm (‿)',
                          state: showLinking,
                          toggle: () => setShowLinking((p) => !p)
                        },
                        {
                          label: isEn ? 'Speaker WPM Badge' : 'Nhãn tốc độ nói (WPM)',
                          state: showDeliveryCues,
                          toggle: () => setShowDeliveryCues((p) => !p)
                        },
                        {
                          label: isEn ? 'Auto-Scroll Teleprompter' : 'Tự động cuộn chữ theo video',
                          state: autoScroll,
                          toggle: () => setAutoScroll((p) => !p)
                        }
                      ].map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={opt.toggle}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                        >
                          <span className="text-left pr-2">{opt.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${
                              opt.state
                                ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                            }`}
                          >
                            {opt.state ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Focus & Rhetorical Vocab Drawer */}
            {showVocabDrawer && (
              <div className="px-4 py-3 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-200/80 dark:border-indigo-800/60 space-y-2 shrink-0">
                <div className="flex items-start space-x-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="font-semibold">{speechFocus}</p>
                </div>
                {Array.isArray(currentSpeech?.vocabHighlights) && currentSpeech.vocabHighlights.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {currentSpeech.vocabHighlights.map((v, i) => {
                      const isSaved = Boolean(savedVocabSet[v.phrase]);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            onSaveToNotebook?.({
                              id: `speech-voc-${Date.now()}-${i}`,
                              phrase: v.phrase,
                              meaningVi: isEn ? v.meaningEn : (v.meaningVi || v.meaningEn),
                              example: v.example,
                              topic: 'Public Speaking'
                            });
                            setSavedVocabSet((prev) => ({ ...prev, [v.phrase]: true }));
                          }}
                          className={`px-2.5 py-1 rounded-xl border text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer transition-colors ${
                            isSaved
                              ? 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                          }`}
                          title={isEn ? v.meaningEn : v.meaningVi}
                        >
                          <span>{v.phrase}</span>
                          <span className="text-[10px] text-indigo-500 font-black">
                            {isSaved ? '✓' : '+'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Video + Full-Transcript Teleprompter Split / PiP Area */}
            <div
              className={`relative flex-1 flex min-h-0 overflow-hidden ${
                videoLayoutMode === 'stage' ? 'flex-col lg:flex-row' : 'flex-col'
              }`}
            >
              {/* YouTube Video Container (On Mobile defaults to compact mini-row like Music Studio so script fills 75% of screen!) */}
              <div
                className={
                  videoLayoutMode === 'stage'
                    ? isMobileVideoExpanded
                      ? 'bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0 flex flex-col lg:w-[380px] xl:w-[440px]'
                      : 'bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800 px-2.5 py-1.5 flex items-center gap-2.5 shrink-0 lg:p-0 lg:flex-col lg:items-stretch lg:w-[380px] xl:w-[440px]'
                    : 'bg-slate-950 border-b border-slate-800 px-2.5 py-1.5 flex items-center justify-between gap-2 shrink-0 lg:p-0 lg:bg-black lg:block lg:absolute lg:bottom-3 lg:right-4 lg:z-20 lg:w-64 lg:h-[144px] lg:rounded-xl lg:overflow-hidden lg:shadow-2xl lg:border-2 lg:border-slate-700'
                }
              >
                <div
                  className={
                    videoLayoutMode === 'stage'
                      ? isMobileVideoExpanded
                        ? 'w-full aspect-video bg-black shrink-0'
                        : 'w-24 h-14 rounded-lg overflow-hidden bg-black shrink-0 lg:w-full lg:h-auto lg:rounded-none lg:aspect-video'
                      : 'w-24 h-14 lg:w-full lg:h-full rounded-lg lg:rounded-none overflow-hidden bg-black shrink-0'
                  }
                >
                  <div ref={ytAudioEngine.containerRef} className="w-full h-full" />
                </div>

                {/* Mobile Mini-bar info when video is compact */}
                {!isMobileVideoExpanded && (
                  <div className="min-w-0 flex-1 text-xs text-slate-300 lg:hidden">
                    <div className="font-bold text-white truncate">{speechTitle}</div>
                    <div className="text-[11px] text-amber-400 font-semibold truncate">
                      {currentSpeech?.speaker}
                    </div>
                  </div>
                )}

                {videoLayoutMode === 'stage' ? (
                  <div className="hidden lg:flex flex-col p-4 space-y-3 text-slate-200 overflow-y-auto">
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-amber-400">
                        <span>{isEn ? 'Stage Focus' : 'Trọng Tâm Bài Nói'}</span>
                        <span>
                          {activeLineIndex + 1}/{lines.length}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{speechFocus}</p>
                    </div>

                    {lines[activeLineIndex + 1] && (
                      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                          {isEn ? 'Up Next' : 'Câu Sắp Tới'}
                        </span>
                        <p className="text-xs text-slate-300 leading-snug line-clamp-3">
                          {lines[activeLineIndex + 1].text}
                        </p>
                      </div>
                    )}

                    {lines[activeLineIndex]?.targetWpm && (
                      <div className="flex items-center space-x-2 text-xs text-slate-400 px-1">
                        <Gauge className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span>
                          {isEn ? 'Speaker Pace:' : 'Tốc độ diễn giả:'}{' '}
                          <strong className="text-white">~{lines[activeLineIndex].targetWpm} WPM</strong>
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="min-w-0 flex-1 text-xs text-slate-300 lg:hidden">
                    <div className="font-bold text-white truncate">{speechTitle}</div>
                    <div className="text-[11px] text-amber-400 font-semibold truncate">
                      {currentSpeech?.speaker}
                    </div>
                  </div>
                )}
              </div>

              {/* Full-Transcript Teleprompter */}
              {isLoadingShard && lines.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500 dark:text-slate-400 space-y-2">
                  <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
                  <p className="text-xs font-bold">
                    {isEn ? 'Loading speech teleprompter...' : 'Đang tải kịch bản diễn thuyết...'}
                  </p>
                </div>
              ) : (
                <SpeechTeleprompterCanvas
                  lines={lines}
                  chapters={currentSpeech?.chapters || []}
                  activeLineIndex={activeLineIndex}
                  currentTime={ytAudioEngine.currentTime}
                  isPlaying={ytAudioEngine.isPlaying}
                  isEn={isEn}
                  fontSizeScale={fontSizeScale}
                  showPauses={showPauses}
                  showPitchAndStress={showPitchAndStress}
                  showLinking={showLinking}
                  showDeliveryCues={showDeliveryCues}
                  autoScroll={autoScroll}
                  starredIndices={starredBySpeech[currentSpeech?.id] || {}}
                  abLoopRange={abLoopRange}
                  onSeekToLine={handleSeekToLine}
                  onReplayLine={handleReplayLine}
                  onToggleStarLine={handleToggleStarLine}
                  onToggleAbPoint={handleToggleAbPoint}
                  onClearAbLoop={handleClearAbLoop}
                  onOpenVoiceCheck={handleOpenVoiceCheck}
                />
              )}
            </div>

            {/* Bottom Audio / Teleprompter Transport Dock (Speech Variant) */}
            <MusicAudioControlDock
              audioEngine={ytAudioEngine}
              lines={lines}
              activeLineIndex={activeLineIndex}
              onSelectLineIndex={handleSeekToLine}
              onReplayActiveLine={() => handleReplayLine(activeLineIndex)}
              isAutoLoopLine={isAutoLoopLine}
              onToggleAutoLoopLine={() => setIsAutoLoopLine((p) => !p)}
              isAutoPauseLine={isAutoPauseLine}
              onToggleAutoPauseLine={() => setIsAutoPauseLine((p) => !p)}
              variant="speech"
            />
          </div>
        </div>
      </div>

      {/* Mobile Speech Library Sheet */}
      {isMobileLibraryOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md h-[82dvh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-black text-sm text-slate-900 dark:text-white">
                {isEn ? 'Speech Oratory Library' : 'Kho Bài Diễn Thuyết'}
              </span>
              <button
                type="button"
                onClick={() => setIsMobileLibraryOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLibraryList(true)}
          </div>
        </div>
      )}

      {/* Suggest YouTube Video Modal */}
      <SpeechSuggestModal
        isOpen={isSuggestModalOpen}
        onClose={() => setIsSuggestModalOpen(false)}
        currentUser={currentUser}
      />

      {/* Voice & WPM Pace Check Panel */}
      {voiceCheckLine && (
        <SpeechVoiceCheckPanel
          line={voiceCheckLine}
          speaker={currentSpeech?.speaker || ''}
          onClose={() => setVoiceCheckLine(null)}
          onPlayOriginalLine={(idx) => {
            handleSeekToLine(idx, true);
          }}
        />
      )}
    </div>
  );
}
