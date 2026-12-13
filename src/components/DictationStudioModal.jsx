import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Headphones,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Sparkles,
  Flame,
  BookOpen,
  Music,
  Mic,
  MessageSquare,
  Zap,
  Loader2,
  Shuffle,
  Volume2,
  PenLine
} from 'lucide-react';
import {
  DICTATION_CHANNELS,
  getCoreDictationBank,
  adaptSpeechToDictationLesson,
  adaptMusicToDictationLesson
} from '../data/dictationBank.js';
import {
  DICTATION_MODES,
  evaluateDictationSentence,
  buildClozeTokens,
  evaluateClozeAttempt
} from '../utils/dictationEngine.js';
import {
  loadSpeechBankManifest,
  loadSpeechBankShard,
  buildSpeechExpansionPlaceholders
} from '../data/speechBank/index.js';
import {
  loadMusicBankManifest,
  loadMusicBankShard,
  buildExpansionPlaceholders as buildMusicExpansionPlaceholders
} from '../data/musicBank/index.js';
import { useAudioEngine } from '../hooks/useAudioEngine.js';
import { useYouTubeAudioEngine } from '../hooks/useYouTubeAudioEngine.js';
import { speakText, stopSpeech } from '../utils/speechAudio.js';
import { useTranslation } from '../i18n/index.js';
import { safeGet, safeSet } from '../utils/storageService.js';
import { submitRealSprintScore } from '../services/gamification/realLeaderboardService.js';
import { addGold } from '../services/gamification/atlasWalletService.js';
import * as eventBus from '../services/gamification/eventBus.js';
import { speakingSoundEffects } from '../utils/speakingSoundEffects.js';
import { triggerHaptic } from '../utils/hapticHelper.js';
import DictationAudioDock from './dictation/DictationAudioDock.jsx';
import DictationPracticeStage from './dictation/DictationPracticeStage.jsx';

const DICTATION_PROGRESS_KEY = 'ielts_dictation_studio_progress_v1';
const DICTATION_RESUME_KEY = 'ielts_dictation_studio_resume_v1';

const CHANNEL_ICON_MAP = {
  all: Sparkles,
  ielts_listening: Headphones,
  reflex_spelling: Zap,
  speeches: Mic,
  music: Music,
  speaking_dialog: MessageSquare
};

const LEVEL_FILTERS = [
  { id: 'all', labelEn: 'All Levels', labelVi: 'Mọi Trình Độ' },
  { id: 'basic', labelEn: 'Band 5.0–6.0', labelVi: 'Band 5.0–6.0' },
  { id: 'intermediate', labelEn: 'Band 6.5–7.5', labelVi: 'Band 6.5–7.5' },
  { id: 'advanced', labelEn: 'Band 7.5–9.0', labelVi: 'Band 7.5–9.0' }
];

export default function DictationStudioModal({
  isOpen,
  onClose,
  currentUser = null,
  onSaveToNotebook,
  initialOptions = null
}) {
  const { isEn } = useTranslation();

  // Persistent progress: { [lessonId]: { completed: boolean, bestAccuracy: number, segmentsDone: number } }
  const [progressMap, setProgressMap] = useState(() => safeGet(DICTATION_PROGRESS_KEY, {}));
  const savedResume = useMemo(() => safeGet(DICTATION_RESUME_KEY, null), []);

  // Core synchronous bank + lazily hydrated expansion shards (TED speeches + US-UK music)
  const coreLessons = useMemo(() => getCoreDictationBank(), []);
  const [expansionLessons, setExpansionLessons] = useState([]);
  const [hydratedMap, setHydratedMap] = useState({});
  const [isHydratingLesson, setIsHydratingLesson] = useState(false);

  // Filters & Navigation
  const [activeChannel, setActiveChannel] = useState(() => {
    const param = initialOptions?.channel;
    if (param && DICTATION_CHANNELS.some((c) => c.id === param)) return param;
    return savedResume?.channel || 'all';
  });
  const [levelFilter, setLevelFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true));
  const [isFullscreen, setIsFullscreen] = useState(true);

  // Selected lesson & segment state
  const [selectedLessonId, setSelectedLessonId] = useState(() => {
    if (initialOptions?.id) return initialOptions.id;
    return savedResume?.lessonId || coreLessons[0]?.id || '';
  });
  const [segmentIndex, setSegmentIndex] = useState(0);

  // Practice mode & inputs
  const [practiceMode, setPracticeMode] = useState('sentence'); // 'sentence' | 'cloze'
  const [clozeDifficulty, setClozeDifficulty] = useState('medium');
  const [userSentence, setUserSentence] = useState('');
  const [clozeInputs, setClozeInputs] = useState({});
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [segmentResults, setSegmentResults] = useState({});
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [savedWordsSet, setSavedWordsSet] = useState(() => new Set());

  // Playback controls
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isLooping, setIsLooping] = useState(false);
  const [ttsAccent, setTtsAccent] = useState('en-GB');
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  // Merge core + expansion + hydrated lessons
  const allLessons = useMemo(() => {
    const seen = new Set();
    const merged = [];
    for (const item of [...coreLessons, ...expansionLessons]) {
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(hydratedMap[item.id] || item);
    }
    return merged;
  }, [coreLessons, expansionLessons, hydratedMap]);

  // Lazily load speech & music bank manifests when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    Promise.all([
      loadSpeechBankManifest().catch(() => null),
      loadMusicBankManifest().catch(() => null)
    ]).then(([speechManifest, musicManifest]) => {
      if (cancelled) return;
      const extras = [];
      if (speechManifest) {
        const placeholders = buildSpeechExpansionPlaceholders(speechManifest);
        placeholders.forEach((p) => {
          const adapted = adaptSpeechToDictationLesson(p);
          if (adapted) extras.push(adapted);
        });
      }
      if (musicManifest) {
        const placeholders = buildMusicExpansionPlaceholders(musicManifest);
        placeholders.forEach((p) => {
          const adapted = adaptMusicToDictationLesson(p);
          if (adapted) extras.push(adapted);
        });
      }
      if (extras.length > 0) {
        setExpansionLessons(extras);
      }
    });

    return () => { cancelled = true; };
  }, [isOpen]);

  // Sync initialOptions if opened via deep link
  useEffect(() => {
    if (!isOpen || !initialOptions) return;
    if (initialOptions.channel && DICTATION_CHANNELS.some((c) => c.id === initialOptions.channel)) {
      setActiveChannel(initialOptions.channel);
    }
    if (initialOptions.id) {
      setSelectedLessonId(initialOptions.id);
    }
  }, [isOpen, initialOptions]);

  // Filtered lessons list
  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((lesson) => {
      if (activeChannel !== 'all' && lesson.channelId !== activeChannel) return false;
      if (levelFilter !== 'all' && lesson.level !== levelFilter) return false;
      if (q) {
        const hay = `${lesson.titleEn} ${lesson.titleVi} ${lesson.subtitleEn} ${lesson.bandTarget} ${lesson.badgeEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allLessons, activeChannel, levelFilter, searchQuery]);

  // Active lesson
  const activeLesson = useMemo(() => {
    return allLessons.find((l) => l.id === selectedLessonId) || filteredLessons[0] || allLessons[0] || null;
  }, [allLessons, selectedLessonId, filteredLessons]);

  // Hydrate shard if user picks a placeholder speech or music track
  useEffect(() => {
    if (!isOpen || !activeLesson?._isShardPlaceholder) return;
    let cancelled = false;
    setIsHydratingLesson(true);

    const shardIdx = activeLesson._shardIndex ?? 0;
    const loader = activeLesson.channelId === 'speeches'
      ? loadSpeechBankShard(shardIdx)
      : loadMusicBankShard(shardIdx);

    loader
      .then((items) => {
        if (cancelled || !Array.isArray(items)) return;
        const found = items.find((it) => it.id === activeLesson.rawId);
        if (found) {
          const adapted = activeLesson.channelId === 'speeches'
            ? adaptSpeechToDictationLesson({ ...found, _isShardPlaceholder: false })
            : adaptMusicToDictationLesson({ ...found, _isShardPlaceholder: false });
          if (adapted) {
            setHydratedMap((prev) => ({ ...prev, [adapted.id]: adapted }));
          }
        }
      })
      .finally(() => {
        if (!cancelled) setIsHydratingLesson(false);
      });

    return () => { cancelled = true; };
  }, [isOpen, activeLesson]);

  // Current segment
  const segments = activeLesson?.segments || [];
  const currentSegment = segments[segmentIndex] || null;

  // Determine which audio engine is active for the current segment
  const activeEngine = useMemo(() => {
    if (!activeLesson) return 'tts';
    if (activeLesson.engineType === 'youtube' && activeLesson.youtubeId) return 'youtube';
    if (activeLesson.engineType === 'audio' && activeLesson.audioUrl) return 'audio';
    if (activeLesson.engineType === 'hybrid') {
      return currentSegment?.audioUrl ? 'audio' : 'tts';
    }
    return 'tts';
  }, [activeLesson, currentSegment]);

  const effectiveAudioUrl = useMemo(() => {
    if (activeEngine !== 'audio') return '';
    return currentSegment?.audioUrl || activeLesson?.audioUrl || '';
  }, [activeEngine, currentSegment?.audioUrl, activeLesson?.audioUrl]);

  const effectiveFallbackUrl = activeLesson?.fallbackAudioUrl || '';

  // HTML5 Audio Engine
  const htmlAudio = useAudioEngine({
    initialSrc: isOpen && activeEngine === 'audio' ? effectiveAudioUrl : '',
    fallbackSrc: effectiveFallbackUrl,
    examMode: 'practice'
  });

  // YouTube Audio Engine
  const ytAudio = useYouTubeAudioEngine({
    youtubeId: isOpen && activeEngine === 'youtube' ? (activeLesson?.youtubeId || '') : '',
    enabled: Boolean(isOpen && activeEngine === 'youtube' && activeLesson?.youtubeId)
  });

  // Sync HTML5 audio src when lesson/segment changes
  useEffect(() => {
    if (!isOpen) return;
    if (activeEngine === 'audio' && effectiveAudioUrl) {
      if (htmlAudio.currentActiveSrc !== effectiveAudioUrl) {
        htmlAudio.loadAudio(effectiveAudioUrl);
      }
    } else {
      htmlAudio.pause();
    }
  }, [isOpen, activeEngine, effectiveAudioUrl, effectiveFallbackUrl]);

  // Stop all audio when modal closes or unmounts
  const stopAllAudio = useCallback(() => {
    try { htmlAudio.pause(); } catch {}
    try { ytAudio.pause(); } catch {}
    try { stopSpeech(); } catch {}
    setIsTtsPlaying(false);
  }, [htmlAudio, ytAudio]);

  useEffect(() => {
    if (!isOpen) {
      stopAllAudio();
    }
    return () => {
      stopSpeech();
    };
  }, [isOpen]);

  // Save resume position
  useEffect(() => {
    if (!isOpen || !activeLesson?.id) return;
    safeSet(DICTATION_RESUME_KEY, {
      channel: activeChannel,
      lessonId: activeLesson.id
    });
  }, [isOpen, activeChannel, activeLesson?.id]);

  // Sync playback rate across engines
  const handleChangeSpeed = useCallback((rate) => {
    setPlaybackRate(rate);
    htmlAudio.changePlaybackRate(rate);
    ytAudio.changePlaybackRate(rate);
  }, [htmlAudio, ytAudio]);

  // Auto-stop or auto-loop at segmentEnd for HTML5 Audio & YouTube
  const segStart = Number(currentSegment?.start) || 0;
  const segEnd = Number(currentSegment?.end) || 0;

  useEffect(() => {
    if (!isOpen || !currentSegment) return;
    if (activeEngine === 'audio' && htmlAudio.isPlaying && segEnd > segStart) {
      if (htmlAudio.currentTime >= segEnd) {
        if (isLooping) {
          htmlAudio.seek(segStart);
        } else {
          htmlAudio.pause();
        }
      }
    }
  }, [isOpen, activeEngine, htmlAudio.isPlaying, htmlAudio.currentTime, segStart, segEnd, isLooping, currentSegment]);

  useEffect(() => {
    if (!isOpen || !currentSegment) return;
    if (activeEngine === 'youtube' && ytAudio.isPlaying && segEnd > segStart) {
      if (ytAudio.currentTime >= segEnd) {
        if (isLooping) {
          ytAudio.seek(segStart);
        } else {
          ytAudio.pause();
        }
      }
    }
  }, [isOpen, activeEngine, ytAudio.isPlaying, ytAudio.currentTime, segStart, segEnd, isLooping, currentSegment]);

  // Play current segment from start
  const playCurrentSegment = useCallback((fromStart = true) => {
    if (!currentSegment) return;

    if (activeEngine === 'tts') {
      stopSpeech();
      const spoken = currentSegment.spokenText || currentSegment.text;
      setIsTtsPlaying(true);
      speakText(spoken, {
        rate: playbackRate,
        lang: ttsAccent,
        onStart: () => setIsTtsPlaying(true),
        onEnd: () => {
          setIsTtsPlaying(false);
          if (isLooping) {
            setTimeout(() => {
              speakText(spoken, {
                rate: playbackRate,
                lang: ttsAccent,
                onEnd: () => setIsTtsPlaying(false),
                onError: () => setIsTtsPlaying(false)
              });
            }, 600);
          }
        },
        onError: () => setIsTtsPlaying(false)
      });
      return;
    }

    if (activeEngine === 'audio') {
      htmlAudio.changePlaybackRate(playbackRate);
      if (fromStart || (segEnd > segStart && (htmlAudio.currentTime < segStart || htmlAudio.currentTime >= segEnd - 0.2))) {
        htmlAudio.seek(segStart);
      }
      htmlAudio.play();
      return;
    }

    if (activeEngine === 'youtube') {
      ytAudio.changePlaybackRate(playbackRate);
      if (fromStart || (segEnd > segStart && (ytAudio.currentTime < segStart || ytAudio.currentTime >= segEnd - 0.2))) {
        ytAudio.seek(segStart);
      }
      ytAudio.play();
    }
  }, [currentSegment, activeEngine, playbackRate, ttsAccent, isLooping, htmlAudio, ytAudio, segStart, segEnd]);

  const isPlaying = activeEngine === 'audio'
    ? htmlAudio.isPlaying
    : activeEngine === 'youtube'
      ? ytAudio.isPlaying
      : isTtsPlaying;

  const isAudioLoading = activeEngine === 'audio'
    ? htmlAudio.isLoading
    : activeEngine === 'youtube'
      ? ytAudio.isLoading
      : false;

  const audioError = activeEngine === 'audio'
    ? htmlAudio.errorMessage
    : activeEngine === 'youtube'
      ? ytAudio.errorMessage
      : null;

  const currentTime = activeEngine === 'audio'
    ? htmlAudio.currentTime
    : activeEngine === 'youtube'
      ? ytAudio.currentTime
      : 0;

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      stopAllAudio();
    } else {
      playCurrentSegment(false);
    }
  }, [isPlaying, stopAllAudio, playCurrentSegment]);

  // Reset per-segment UI state
  const resetSegmentInputs = useCallback(() => {
    setUserSentence('');
    setClozeInputs({});
    setCurrentEvaluation(null);
    setHintLevel(0);
    setIsAnswerRevealed(false);
  }, []);

  // Select a new lesson
  const handleSelectLesson = useCallback((lessonId) => {
    stopAllAudio();
    setSelectedLessonId(lessonId);
    setSegmentIndex(0);
    setSegmentResults({});
    setIsLessonCompleted(false);
    setSessionSummary(null);
    resetSegmentInputs();
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [stopAllAudio, resetSegmentInputs]);

  // Jump to segment
  const handleSelectSegment = useCallback((idx) => {
    if (idx < 0 || idx >= segments.length) return;
    stopAllAudio();
    setSegmentIndex(idx);
    resetSegmentInputs();
  }, [segments.length, stopAllAudio, resetSegmentInputs]);

  // Check current answer
  const handleCheckAnswer = useCallback(() => {
    if (!currentSegment) return;

    let evalRes;
    if (practiceMode === 'sentence') {
      evalRes = evaluateDictationSentence(currentSegment.text, userSentence);
    } else {
      const tokens = buildClozeTokens(
        currentSegment.text,
        clozeDifficulty,
        `${activeLesson?.id || 'l'}-${currentSegment.id || segmentIndex}`
      );
      evalRes = evaluateClozeAttempt(tokens, clozeInputs);
    }

    setCurrentEvaluation(evalRes);
    setSegmentResults((prev) => ({
      ...prev,
      [segmentIndex]: {
        checked: true,
        accuracy: evalRes.accuracy,
        missedWords: evalRes.missedWords || [],
        wordCount: currentSegment.wordCount || 0
      }
    }));

    if (evalRes.accuracy >= 85) {
      try { speakingSoundEffects.playPass(); } catch {}
      triggerHaptic('light');
    } else {
      triggerHaptic('medium');
    }
  }, [currentSegment, practiceMode, userSentence, clozeDifficulty, activeLesson?.id, segmentIndex, clozeInputs]);

  // Advance to next segment or complete lesson
  const handleNextSegment = useCallback(() => {
    stopAllAudio();
    if (segmentIndex + 1 < segments.length) {
      setSegmentIndex((prev) => prev + 1);
      resetSegmentInputs();
      return;
    }

    // Complete Lesson & Award XP/Gold
    const entries = Object.values(segmentResults);
    const avgAccuracy = entries.length > 0
      ? Math.round(entries.reduce((s, r) => s + (r.accuracy || 0), 0) / entries.length)
      : 100;
    const totalWords = segments.reduce((s, seg) => s + (seg.wordCount || 0), 0);
    const trickyWords = Array.from(
      new Set(entries.flatMap((r) => r.missedWords || []))
    ).slice(0, 20);

    const xpEarned = Math.max(20, Math.round((totalWords * 0.45 + segments.length * 4) * (avgAccuracy / 100)));
    const goldEarned = Math.max(10, Math.round(xpEarned * 0.5));

    setSessionSummary({ avgAccuracy, totalWords, xpEarned, goldEarned, trickyWords });
    setIsLessonCompleted(true);

    // Persist progress
    if (activeLesson?.id) {
      setProgressMap((prev) => {
        const existing = prev[activeLesson.id] || {};
        const next = {
          ...prev,
          [activeLesson.id]: {
            completed: true,
            bestAccuracy: Math.max(existing.bestAccuracy || 0, avgAccuracy),
            segmentsDone: segments.length,
            updatedAt: Date.now()
          }
        };
        safeSet(DICTATION_PROGRESS_KEY, next);
        return next;
      });
    }

    // Gamification rewards
    try {
      submitRealSprintScore({
        xp: xpEarned,
        accuracy: avgAccuracy,
        source: 'dictation_studio',
        user: currentUser
      });
      addGold(goldEarned, 'Dictation Studio Completion');
      eventBus.emit('xp:gained', { amount: xpEarned, source: 'dictation' });
    } catch {}
  }, [stopAllAudio, segmentIndex, segments, resetSegmentInputs, segmentResults, activeLesson?.id, currentUser]);

  // Save tricky word to Vocab Notebook
  const handleSaveWord = useCallback((word, contextSentence = '') => {
    if (!word) return;
    const clean = word.trim();
    if (!clean) return;
    setSavedWordsSet((prev) => new Set(prev).add(clean.toLowerCase()));
    if (typeof onSaveToNotebook === 'function') {
      onSaveToNotebook({
        word: clean,
        meaning: isEn ? `Dictation review word (${activeLesson?.titleEn || 'Dictation'})` : `Từ cần ôn từ bài chép chính tả (${activeLesson?.titleVi || 'Dictation'})`,
        example: contextSentence,
        source: 'Dictation Studio'
      });
    }
  }, [onSaveToNotebook, isEn, activeLesson]);

  // Pick a random lesson in current channel
  const handleShuffleLesson = useCallback(() => {
    if (filteredLessons.length <= 1) return;
    const candidates = filteredLessons.filter((l) => l.id !== activeLesson?.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) handleSelectLesson(pick.id);
  }, [filteredLessons, activeLesson?.id, handleSelectLesson]);

  // Global keyboard shortcuts inside the studio
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stopAllAudio();
        onClose?.();
        return;
      }
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        handlePlayPause();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        playCurrentSegment(true);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setHintLevel((prev) => Math.min(2, prev + 1));
      } else if (e.ctrlKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectSegment(segmentIndex - 1);
      } else if (e.ctrlKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectSegment(segmentIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, stopAllAudio, onClose, handlePlayPause, playCurrentSegment, handleSelectSegment, segmentIndex]);

  // Summary stats for header
  const completedCount = useMemo(
    () => Object.values(progressMap).filter((p) => p?.completed).length,
    [progressMap]
  );

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center ${
        isFullscreen ? 'p-0' : 'p-0 sm:p-3 lg:p-5'
      }`}
    >
      <div
        className={`relative bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden transition-all ${
          isFullscreen
            ? 'w-screen h-screen rounded-none border-0 shadow-none'
            : 'w-full h-full sm:max-w-[1440px] sm:max-h-[92vh] sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl'
        }`}
      >
        {/* TOP HEADER BAR */}
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isSidebarOpen ? (isEn ? 'Hide Library' : 'Ẩn Thư Viện') : (isEn ? 'Show Library' : 'Mở Thư Viện')}
            >
              {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>

            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-sm shrink-0">
              <PenLine className="w-4.5 h-4.5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {isEn ? 'IELTS Dictation Studio' : 'Phòng Luyện Chép Chính Tả'}
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold">
                  /dictation
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden md:block">
                {isEn
                  ? `${allLessons.length} unified lessons across IELTS R2 Audio, Reflex Drills, TED Talks, Music & Speaking`
                  : `${allLessons.length} bài chép chính tả từ kho IELTS Audio, Phản xạ số/tên, TED Talks, Nhạc & Speaking`}
              </p>
            </div>
          </div>

          {/* Right Header Controls: Mode Switcher + Progress Pill + Fullscreen + Close */}
          <div className="flex items-center gap-2">
            {/* Mode Switcher */}
            <div className="hidden sm:flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 p-0.5">
              {DICTATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPracticeMode(m.id);
                    setCurrentEvaluation(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    practiceMode === m.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isEn ? m.labelEn : m.labelVi}
                </button>
              ))}
            </div>

            {/* Completed Stats Pill */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {completedCount} {isEn ? 'Done' : 'Hoàn thành'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleShuffleLesson}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isEn ? 'Random lesson' : 'Chọn bài ngẫu nhiên'}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="hidden sm:flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'Thu nhỏ') : (isEn ? 'Fullscreen Zen Mode' : 'Toàn màn hình')}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                onClose?.();
              }}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              aria-label={isEn ? 'Close Dictation Studio' : 'Đóng Phòng Chép Chính Tả'}
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </header>

        {/* BODY: SIDEBAR + MAIN STAGE */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* LEFT COLLAPSIBLE LIBRARY SIDEBAR */}
          {isSidebarOpen && (
            <aside className="w-full sm:w-[340px] lg:w-[360px] shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0 z-10">
              {/* Channel Filter Chips */}
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isEn ? 'Search tracks, topics, TED, songs...' : 'Tìm bài nghe, chủ đề, TED, bài hát...'}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-indigo-500"
                  />
                </div>

                {/* 6 Source Channels */}
                <div className="grid grid-cols-2 gap-1.5">
                  {DICTATION_CHANNELS.map((ch) => {
                    const Icon = CHANNEL_ICON_MAP[ch.id] || Sparkles;
                    const isActive = activeChannel === ch.id;
                    const count = ch.id === 'all'
                      ? allLessons.length
                      : allLessons.filter((l) => l.channelId === ch.id).length;

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActiveChannel(ch.id)}
                        className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{isEn ? ch.shortEn : ch.shortVi}</span>
                        </span>
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md shrink-0 ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Level Filter */}
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {LEVEL_FILTERS.map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => setLevelFilter(lv.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        levelFilter === lv.id
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isEn ? lv.labelEn : lv.labelVi}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Lessons List */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
                {filteredLessons.length === 0 ? (
                  <div className="text-center py-10 px-4 text-xs text-slate-400">
                    {isEn ? 'No dictation lessons match your filter.' : 'Không tìm thấy bài chép chính tả phù hợp.'}
                  </div>
                ) : (
                  filteredLessons.map((lesson) => {
                    const isSelected = activeLesson?.id === lesson.id;
                    const prog = progressMap[lesson.id];
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => handleSelectLesson(lesson.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                          isSelected
                            ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-400 dark:border-indigo-600 shadow-2xs'
                            : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-xs font-bold leading-snug line-clamp-2 ${
                            isSelected ? 'text-indigo-950 dark:text-indigo-100' : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            {isEn ? lesson.titleEn : lesson.titleVi}
                          </span>
                          {prog?.completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                            {isEn ? lesson.badgeEn : lesson.badgeVi}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 font-bold">
                            {lesson.bandTarget}
                          </span>
                          {!lesson._isShardPlaceholder && (
                            <span className="text-slate-400 font-semibold">
                              {lesson.segments.length} {isEn ? 'clips' : 'câu'}
                            </span>
                          )}
                          {prog?.bestAccuracy > 0 && (
                            <span className="ml-auto font-extrabold text-emerald-600 dark:text-emerald-400">
                              {prog.bestAccuracy}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          )}

          {/* MAIN WORKSPACE STAGE */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6 space-y-4">
            {/* Mobile Mode Switcher */}
            <div className="flex sm:hidden items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
              {DICTATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPracticeMode(m.id);
                    setCurrentEvaluation(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    practiceMode === m.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {isEn ? m.labelEn : m.labelVi}
                </button>
              ))}
            </div>

            {isHydratingLesson ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                <span className="text-sm font-semibold">
                  {isEn ? 'Loading synced transcript & audio...' : 'Đang tải script đồng bộ & audio...'}
                </span>
              </div>
            ) : activeLesson ? (
              <div className="max-w-5xl mx-auto space-y-4">
                {/* Lesson Info Header Card */}
                <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white p-4 sm:p-5 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold mb-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-xs">
                      {isEn ? activeLesson.badgeEn : activeLesson.badgeVi}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-xs">
                      {activeLesson.bandTarget}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-xs flex items-center gap-1">
                      <Volume2 className="w-3 h-3" />
                      <span>{isEn ? activeLesson.accentEn : activeLesson.accentVi}</span>
                    </span>
                  </div>
                  <h1 className="text-base sm:text-xl font-black leading-snug">
                    {isEn ? activeLesson.titleEn : activeLesson.titleVi}
                  </h1>
                  <p className="text-xs sm:text-sm text-indigo-100 mt-1 line-clamp-2">
                    {isEn ? activeLesson.subtitleEn : activeLesson.subtitleVi}
                  </p>
                </div>

                {/* Hidden / Toggleable YouTube IFrame Container */}
                {activeEngine === 'youtube' && (
                  <div
                    className={`rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-black transition-all ${
                      showVideo ? 'aspect-video max-h-[300px] mx-auto w-full max-w-xl' : 'w-0 h-0 opacity-0 pointer-events-none absolute'
                    }`}
                  >
                    <div ref={ytAudio.containerRef} className="w-full h-full" />
                  </div>
                )}

                {/* Unified Multi-Engine Audio Dock */}
                <DictationAudioDock
                  isEn={isEn}
                  activeEngine={activeEngine}
                  isPlaying={isPlaying}
                  isLoading={isAudioLoading}
                  errorMessage={audioError}
                  currentTime={currentTime}
                  segmentStart={segStart}
                  segmentEnd={segEnd}
                  playbackRate={playbackRate}
                  onChangeSpeed={handleChangeSpeed}
                  isLooping={isLooping}
                  onToggleLoop={() => setIsLooping((prev) => !prev)}
                  ttsAccent={ttsAccent}
                  onChangeAccent={(acc) => {
                    setTtsAccent(acc);
                    stopSpeech();
                    setIsTtsPlaying(false);
                  }}
                  onPlayPause={handlePlayPause}
                  onReplaySegment={() => playCurrentSegment(true)}
                  onPrevSegment={() => handleSelectSegment(segmentIndex - 1)}
                  onNextSegment={() => handleSelectSegment(segmentIndex + 1)}
                  canPrev={segmentIndex > 0}
                  canNext={segmentIndex + 1 < segments.length}
                  showVideo={showVideo}
                  onToggleVideo={() => setShowVideo((prev) => !prev)}
                  segmentIndex={segmentIndex}
                  totalSegments={segments.length}
                />

                {/* Interactive Dictation Workspace */}
                <DictationPracticeStage
                  isEn={isEn}
                  lesson={activeLesson}
                  segment={currentSegment}
                  segmentIndex={segmentIndex}
                  totalSegments={segments.length}
                  segmentResults={segmentResults}
                  practiceMode={practiceMode}
                  clozeDifficulty={clozeDifficulty}
                  onChangeClozeDifficulty={(diff) => {
                    setClozeDifficulty(diff);
                    setClozeInputs({});
                    setCurrentEvaluation(null);
                  }}
                  userSentence={userSentence}
                  onChangeUserSentence={setUserSentence}
                  clozeInputs={clozeInputs}
                  onChangeClozeInput={(blankId, val) => {
                    setClozeInputs((prev) => ({ ...prev, [blankId]: val }));
                  }}
                  currentEvaluation={currentEvaluation}
                  hintLevel={hintLevel}
                  onRequestHint={() => setHintLevel((prev) => Math.min(2, prev + 1))}
                  isAnswerRevealed={isAnswerRevealed}
                  onToggleRevealAnswer={() => setIsAnswerRevealed((prev) => !prev)}
                  onCheckAnswer={handleCheckAnswer}
                  onRetrySegment={resetSegmentInputs}
                  onSelectSegment={handleSelectSegment}
                  onNextSegment={handleNextSegment}
                  onSaveWordToNotebook={handleSaveWord}
                  savedWordsSet={savedWordsSet}
                  isLessonCompleted={isLessonCompleted}
                  sessionSummary={sessionSummary}
                  onRestartLesson={() => handleSelectLesson(activeLesson.id)}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
                <BookOpen className="w-8 h-8" />
                <span className="text-sm font-semibold">
                  {isEn ? 'Select a dictation lesson from the library to begin.' : 'Chọn một bài chép chính tả từ thư viện để bắt đầu.'}
                </span>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
