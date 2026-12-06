import { useState, useEffect, useRef, useCallback } from 'react';
import { speakingSoundEffects } from '../utils/speakingSoundEffects.js';
import { splitTextIntoUtteranceChunks } from '../utils/speechAudio.js';

/**
 * Local Rule-Based Phonetic & Typo Sanitizer
 * Deterministically cleans speech-to-text output on client side (0ms, 100% offline).
 * Fixes pronoun casing, common STT contractions, and frequent IELTS phonetic misinterpretations.
 */
export function sanitizeSpeakingTranscript(text) {
  if (!text || typeof text !== 'string') return '';
  let cleaned = text;

  // 1. Capitalize standalone 'i' and standard contractions
  cleaned = cleaned.replace(/\bi\b/g, 'I');
  cleaned = cleaned.replace(/\bi'm\b/gi, "I'm");
  cleaned = cleaned.replace(/\bi've\b/gi, "I've");
  cleaned = cleaned.replace(/\bi'll\b/gi, "I'll");
  cleaned = cleaned.replace(/\bi'd\b/gi, "I'd");

  // 2. Common IELTS speech-to-text phonetic misinterpretations for Vietnamese / ESL speakers
  const phoneticFixes = [
    [/\bnow a days\b/gi, 'nowadays'],
    [/\bnow a day\b/gi, 'nowadays'],
    [/\bkin on\b/gi, 'keen on'],
    [/\bkeen of\b/gi, 'keen on'],
    [/\bfor sample\b/gi, 'for example'],
    [/\bon the other hands\b/gi, 'on the other hand'],
    [/\bin other word\b/gi, 'in other words'],
    [/\bfirst of alls\b/gi, 'first of all'],
    [/\bin my opinions\b/gi, 'in my opinion'],
    [/\bas far as i know\b/gi, 'as far as I know'],
    [/\bplay an important role on\b/gi, 'play an important role in'],
    [/\bpay attention on\b/gi, 'pay attention to'],
    [/\btake advantage on\b/gi, 'take advantage of'],
    [/\bdue of\b/gi, 'due to'],
    [/\baccording with\b/gi, 'according to'],
    [/\ba lot of peoples\b/gi, 'a lot of people']
  ];

  for (const [pattern, replacement] of phoneticFixes) {
    cleaned = cleaned.replace(pattern, replacement);
  }

  // 3. Sentence start capitalization after punctuation or start of text
  cleaned = cleaned.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase());

  // 4. Normalize spacing
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  return cleaned;
}

/**
 * useSpeechEngine
 * Master Audio, STT & TTS Orchestrator for IELTS Speaking Studio.
 * Complies with Core Architectural Constraints:
 * 1. Zero Permanent Voice Storage: Blobs strictly in RAM, revokes URLs on cleanup.
 * 2. Chromium KeepAlive TTS: Anti-freeze timer for long examiner utterances.
 * 3. Watchdog Auto-Reconnect STT: Restarts recognition on silence timeout.
 * 4. AnalyserNode volume meter for 60 FPS organic waveform.
 */
export function useSpeechEngine({
  examinerId = 'examiner-arthur',
  onCandidateSpeechEnd = null,
  rawPhoneticMode = false
} = {}) {
  const examinerIdRef = useRef(examinerId);
  const rawPhoneticModeRef = useRef(rawPhoneticMode);
  useEffect(() => {
    examinerIdRef.current = examinerId;
  }, [examinerId]);
  useEffect(() => {
    rawPhoneticModeRef.current = rawPhoneticMode;
  }, [rawPhoneticMode]);

  const formatRecognizedText = useCallback((rawText) => {
    const normalized = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!normalized) return '';
    // In pronunciation/conversation modes, preserve raw STT tokens so ESL errors
    // (e.g. "for sample", "kin on", "in my opinions") are NEVER auto-corrected away.
    return rawPhoneticModeRef.current ? normalized : sanitizeSpeakingTranscript(normalized);
  }, []);
  // 1. STT State
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [transcriptsByClip, setTranscriptsByClip] = useState({}); // { [clipId]: string }
  const [activeClipId, setActiveClipId] = useState('clip_current');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState(null); // null | 'not-allowed' | 'no-speech' | 'network' | 'unsupported'
  const [speechConfidenceStats, setSpeechConfidenceStats] = useState({
    averageConfidence: 1.0,
    confidenceHistory: [],
    lowConfidenceCount: 0
  });
  const confidenceHistoryRef = useRef([]);
  const [speechAlternatives, setSpeechAlternatives] = useState([]);
  const speechAlternativesRef = useRef([]);
  const createEmptyAcousticMetrics = () => ({
    peakLevel: 0,
    totalLevel: 0,
    sampleCount: 0,
    activeCount: 0,
    sibilantPeak: 0,
    highFreqActiveCount: 0,
    pauseCount: 0,
    silenceFrames: 0,
    wasSpeaking: false,
    firstSpeechAt: 0,
    lastSpeechAt: 0,
    startedAt: Date.now()
  });
  const acousticMetricsRef = useRef(createEmptyAcousticMetrics());

  // 2. TTS State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const lastSpokenTextRef = useRef('');

  // 3. Audio Recorder & RAM-only storage
  const MAX_RAM_AUDIO_CLIPS = 30;
  const [audioClips, setAudioClips] = useState({}); // { [clipId]: { blob, url, duration } }
  const audioClipsRef = useRef({});
  const currentClipIdRef = useRef('clip_current');
  const mediaRecorderRef = useRef(null);
  const discardActiveRecorderRef = useRef(null);
  const clipGenRef = useRef({});
  const clearEpochRef = useRef(0);

  // 4. Web Audio Analyser for Visualizer
  const [analyserNode, setAnalyserNode] = useState(null);
  const [micLevel, setMicLevel] = useState(0); // 0 to 100
  const audioContextRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const volumeIntervalRef = useRef(null);

  // Internal Refs for Engine Logic
  const recognitionRef = useRef(null);
  const isIntentionalListeningRef = useRef(false);
  const listenStartIdRef = useRef(0);
  const mediaSourceRef = useRef(null);
  const consecutiveEmptyRestartsRef = useRef(0);
  const lastSttActivityAtRef = useRef(0);
  const accumulatedTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const ttsKeepAliveTimerRef = useRef(null);
  const ttsSessionIdRef = useRef(0);
  const currentUtteranceRef = useRef(null);

  // Check Web Speech API support & mobile / Safari platform
  const isSpeechRecognitionSupported = typeof window !== 'undefined' && 
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ua = typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '';
  const isMobileDevice =
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
  const isSafariDesktop =
    !isMobileDevice && /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|CriOS|FxiOS/i.test(ua);

  const detachRecognition = useCallback((rec) => {
    if (!rec) return;
    try {
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
    } catch (e) {}
    try {
      rec.abort();
    } catch (e) {}
  }, []);

  // =========================================================================
  // 1. INITIALIZE & PRELOAD VOICES (TTS)
  // =========================================================================
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Helper: Neural-First Voice Quality Ranking for Examiner Profiles (UK/US)
  const getExaminerVoice = useCallback((targetExaminerId) => {
    let voices = availableVoices;
    // If state availableVoices is empty, query live voices from window.speechSynthesis
    if ((!voices || voices.length === 0) && typeof window !== 'undefined' && window.speechSynthesis) {
      voices = window.speechSynthesis.getVoices() || [];
    }
    if (!voices || voices.length === 0) return null;

    const isUs = targetExaminerId === 'examiner-oliver';
    const isFemale = targetExaminerId === 'examiner-eleanor';
    const targetLangPrefix = isUs ? 'en-us' : 'en-gb';

    const scoreVoice = (v) => {
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      const name = v.name || '';
      if (!lang.startsWith('en')) return -1000;

      let score = 0;
      if (lang === targetLangPrefix || lang.startsWith(targetLangPrefix)) score += 60;
      else if (lang.startsWith('en')) score += 10;

      // Neural / Online Natural / Premium / Enhanced tiers (highest naturalness)
      if (/natural|neural/i.test(name)) score += 100;
      else if (/premium|enhanced|siri/i.test(name)) score += 75;
      else if (/google\s+(uk|us)\s+english/i.test(name)) score += 55;
      else if (/online/i.test(name)) score += 45;

      // Profile gender & persona match
      if (isUs) {
        if (/andrew|brian|guy|ryan|christopher|eric|steffan|ava|emma|aria|alex|aaron|david|google us/i.test(name)) score += 25;
        if (/guy|andrew|brian|christopher|eric|ryan|male|david|alex|aaron/i.test(name)) score += 10;
      } else if (isFemale) {
        if (/sonia|libby|maisie|hazel|susan|victoria|kate|serena|female/i.test(name)) score += 30;
      } else {
        // Arthur (UK Male RP)
        if (/ryan|thomas|george|arthur|daniel|oliver|male/i.test(name)) score += 30;
      }

      // Penalize robotic legacy fallback voices if better ones exist
      if (/espeak|compact|whisper|trinoids|zarvox/i.test(name)) score -= 80;
      return score;
    };

    const ranked = [...voices]
      .filter(v => v.lang && v.lang.toLowerCase().startsWith('en'))
      .sort((a, b) => scoreVoice(b) - scoreVoice(a));

    return ranked[0] || voices[0];
  }, [availableVoices]);

  // =========================================================================
  // 2. TTS: SPEAK METHOD WITH SENTENCE CHUNKING (NO 10S CUTOFF) & GC PROTECTION
  // =========================================================================
  const speak = useCallback((text, options = {}, onEndCallback = null) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !text) {
      if (onEndCallback) onEndCallback();
      return;
    }

    const sessionId = ++ttsSessionIdRef.current;

    // Clear previous speech immediately
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {}

    if (ttsKeepAliveTimerRef.current) {
      clearInterval(ttsKeepAliveTimerRef.current);
      ttsKeepAliveTimerRef.current = null;
    }

    lastSpokenTextRef.current = text;
    if (!options.silentChime) {
      speakingSoundEffects.playExaminerChime();
    }

    const chunks = splitTextIntoUtteranceChunks(text, 140);
    if (chunks.length === 0) {
      if (onEndCallback) onEndCallback();
      return;
    }

    const chosenExaminer = options.examinerId || examinerId;
    const voice = getExaminerVoice(chosenExaminer);
    const targetLang = voice?.lang || 'en-GB';
    const targetRate = options.rate || 0.95;
    const targetPitch = options.pitch || 1.0;

    let currentIndex = 0;
    let hasEnded = false;
    let chunkStartedAt = Date.now();
    let chunkHasStarted = false;

    const finishSpeech = () => {
      if (hasEnded) return;
      hasEnded = true;
      if (ttsKeepAliveTimerRef.current) {
        clearInterval(ttsKeepAliveTimerRef.current);
        ttsKeepAliveTimerRef.current = null;
      }
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
      if (typeof window !== 'undefined' && window.__ielts_active_utterance) {
        window.__ielts_active_utterance = null;
      }
      if (onEndCallback) onEndCallback();
    };

    const playNextChunk = () => {
      if (sessionId !== ttsSessionIdRef.current || hasEnded) return;

      if (currentIndex >= chunks.length) {
        finishSpeech();
        return;
      }

      const myChunkIndex = currentIndex;
      chunkStartedAt = Date.now();
      chunkHasStarted = false;

      const chunkText = chunks[myChunkIndex];
      const utterance = new SpeechSynthesisUtterance(chunkText);

      if (voice) {
        utterance.voice = voice;
      }
      utterance.lang = targetLang;
      utterance.volume = 1.0;
      utterance.rate = targetRate;
      utterance.pitch = targetPitch;

      // GC Protection in Chromium
      currentUtteranceRef.current = utterance;
      if (typeof window !== 'undefined') {
        window.__ielts_active_utterance = utterance;
      }

      utterance.onstart = () => {
        if (sessionId !== ttsSessionIdRef.current || currentIndex !== myChunkIndex) return;
        chunkHasStarted = true;
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        if (sessionId !== ttsSessionIdRef.current || hasEnded || currentIndex !== myChunkIndex) return;
        currentIndex++;
        // Small 30ms gap between sentence clauses avoids audio queue stutter
        setTimeout(playNextChunk, 30);
      };

      utterance.onerror = (e) => {
        if (sessionId !== ttsSessionIdRef.current || hasEnded) return;
        if (e.error === 'interrupted' || e.error === 'canceled') {
          return;
        }
        console.warn('Speech synthesis chunk error:', e);
        if (currentIndex !== myChunkIndex) return;
        currentIndex++;
        if (currentIndex < chunks.length) {
          setTimeout(playNextChunk, 40);
        } else {
          finishSpeech();
        }
      };

      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      window.speechSynthesis.speak(utterance);
    };

    // Stall recovery watchdog: prevents long segments or dropped Chromium/Safari onend from freezing state
    ttsKeepAliveTimerRef.current = setInterval(() => {
      if (sessionId !== ttsSessionIdRef.current || hasEnded) {
        clearInterval(ttsKeepAliveTimerRef.current);
        ttsKeepAliveTimerRef.current = null;
        return;
      }
      const chunkIdx = currentIndex;
      if (chunkIdx >= chunks.length) return;
      const elapsed = Date.now() - chunkStartedAt;
      const maxChunkMs = Math.max(12000, (chunks[chunkIdx]?.length || 20) * 165);
      const isIdleBetweenChunks =
        !window.speechSynthesis.speaking && !window.speechSynthesis.pending;

      if (
        (chunkHasStarted && isIdleBetweenChunks && elapsed > 900) ||
        (!chunkHasStarted && isIdleBetweenChunks && elapsed > 3800) ||
        elapsed > maxChunkMs
      ) {
        if (elapsed > maxChunkMs) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        currentIndex = chunkIdx + 1;
        playNextChunk();
      }
    }, 900);

    setIsSpeaking(true);
    setTimeout(playNextChunk, 25);
  }, [examinerId, getExaminerVoice]);

  const stopSpeaking = useCallback(() => {
    ttsSessionIdRef.current++;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (ttsKeepAliveTimerRef.current) {
      clearInterval(ttsKeepAliveTimerRef.current);
      ttsKeepAliveTimerRef.current = null;
    }
    currentUtteranceRef.current = null;
    if (typeof window !== 'undefined') {
      window.__ielts_active_utterance = null;
    }
    setIsSpeaking(false);
  }, []);

  const repeatLastQuestion = useCallback((onEndCallback = null) => {
    if (lastSpokenTextRef.current) {
      speak(lastSpokenTextRef.current, {}, onEndCallback);
    }
  }, [speak]);

  // =========================================================================
  // 3. STT & MICROPHONE ENGINE (WATCHDOG AUTO-RECONNECT)
  // =========================================================================
  const initSpeechRecognition = useCallback(() => {
    if (!isSpeechRecognitionSupported) {
      setSpeechError('unsupported');
      return null;
    }

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionClass();

    // On mobile (Android Chrome / iOS Safari), continuous=true often stalls or duplicates words;
    // single-utterance mode + watchdog auto-reconnect is far more reliable.
    recognition.continuous = !isMobileDevice;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;
    recognition.lang = examinerIdRef.current === 'examiner-oliver' ? 'en-US' : 'en-GB';

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;
      lastSttActivityAtRef.current = Date.now();
      setSpeechError(prev => (prev === 'network' || prev === 'no-speech' ? null : prev));
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      consecutiveEmptyRestartsRef.current = 0;
      lastSttActivityAtRef.current = Date.now();
      setSpeechError(prev => (prev === 'network' ? null : prev));

      let liveInterim = '';
      let newlyFinalized = '';
      const latestAlts = [];

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item && item[0]) {
          const piece = item[0].transcript || '';
          for (let altIdx = 0; altIdx < Math.min(5, item.length); altIdx++) {
            const altText = (item[altIdx]?.transcript || '').trim();
            if (altText && !latestAlts.includes(altText)) {
              latestAlts.push(altText);
            }
          }
          if (item.isFinal) {
            newlyFinalized += piece.trim() + ' ';
            const conf = typeof item[0].confidence === 'number' && item[0].confidence > 0
              ? item[0].confidence
              : 0.88;
            confidenceHistoryRef.current.push(conf);
          } else {
            liveInterim += piece;
          }
        }
      }

      if (latestAlts.length > 0) {
        speechAlternativesRef.current = latestAlts;
        setSpeechAlternatives(latestAlts);
      }

      if (newlyFinalized) {
        accumulatedTranscriptRef.current = formatRecognizedText(
          (accumulatedTranscriptRef.current + ' ' + newlyFinalized).replace(/\s+/g, ' ').trim()
        );
        const currentClip = currentClipIdRef.current;
        const currentText = accumulatedTranscriptRef.current;
        setTranscript(currentText);
        if (currentClip) {
          setTranscriptsByClip(prev => ({ ...prev, [currentClip]: currentText }));
        }

        const history = confidenceHistoryRef.current;
        if (history.length > 0) {
          const sum = history.reduce((a, b) => a + b, 0);
          const avg = Math.round((sum / history.length) * 100) / 100;
          const lowCount = history.filter(c => c < 0.70).length;
          setSpeechConfidenceStats({
            averageConfidence: avg,
            confidenceHistory: [...history],
            lowConfidenceCount: lowCount
          });
        }
      }
      interimTranscriptRef.current = liveInterim.trim();
      setInterimTranscript(liveInterim.trim());
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      console.warn('Speech recognition status notice:', event.error);
      const hasActiveRecorder =
        mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive';

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setSpeechError(event.error === 'not-allowed' ? 'not-allowed' : 'stt-service-unavailable');
        if (!hasActiveRecorder) {
          isIntentionalListeningRef.current = false;
          setIsListening(false);
        }
      } else if (event.error === 'audio-capture') {
        setSpeechError('audio-capture');
        if (!hasActiveRecorder) {
          isIntentionalListeningRef.current = false;
          setIsListening(false);
        }
      } else if (event.error === 'no-speech') {
        // Silence pause detected, watchdog will auto-restart if still intentional
      } else if (event.error === 'network') {
        // Surface network warning while keeping any active MediaRecorder alive
        setSpeechError('network');
      } else if (event.error === 'aborted') {
        // Normal abort
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;

      // Flush pending interim transcript before restarting or stopping (especially vital on Mobile single-utterance mode)
      const pendingInterim = (interimTranscriptRef.current || '').trim();
      if (pendingInterim) {
        const prevAcc = accumulatedTranscriptRef.current || '';
        if (!prevAcc.toLowerCase().endsWith(pendingInterim.toLowerCase())) {
          accumulatedTranscriptRef.current = formatRecognizedText(
            (prevAcc + ' ' + pendingInterim).replace(/\s+/g, ' ').trim()
          );
          const currentClip = currentClipIdRef.current;
          setTranscript(accumulatedTranscriptRef.current);
          if (currentClip) {
            setTranscriptsByClip(prev => ({ ...prev, [currentClip]: accumulatedTranscriptRef.current }));
          }
        }
        interimTranscriptRef.current = '';
        setInterimTranscript('');
      }

      // Watchdog Auto-Reconnect: if candidate is still actively recording, restart STT cleanly
      if (isIntentionalListeningRef.current) {
        const msSinceActivity = Date.now() - (lastSttActivityAtRef.current || 0);
        if (msSinceActivity < 1500 && !pendingInterim) {
          consecutiveEmptyRestartsRef.current += 1;
        } else {
          consecutiveEmptyRestartsRef.current = 0;
        }

        if (consecutiveEmptyRestartsRef.current >= 6) {
          setSpeechError(prev => prev || 'stt-service-unavailable');
          return;
        }

        setTimeout(() => {
          if (!isIntentionalListeningRef.current || recognitionRef.current !== recognition) return;
          try {
            recognition.start();
          } catch (err) {
            // If current recognition instance is in invalid state, recreate fresh instance
            try {
              detachRecognition(recognition);
              const fresh = initSpeechRecognition();
              recognitionRef.current = fresh;
              if (fresh) fresh.start();
            } catch (e) {
              console.warn('Watchdog STT restart warning:', e);
            }
          }
        }, 150);
      } else {
        setInterimTranscript('');
      }
    };

    return recognition;
  }, [detachRecognition, formatRecognizedText, isMobileDevice, isSpeechRecognitionSupported]);

  // Isolated per-segment MediaRecorder starter (prevents late onstop cross-clip corruption & stitch contamination)
  const startMediaRecorderSegment = useCallback((stream, clipId) => {
    try {
      if (typeof window === 'undefined' || !window.MediaRecorder || !stream) return;

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.requestData(); } catch (e) {}
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }

      const preferredMimes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus'
      ];
      const mimeType =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? preferredMimes.find(t => MediaRecorder.isTypeSupported(t)) || ''
          : '';

      const localChunks = [];
      const capturedClipId = clipId || currentClipIdRef.current;
      const capturedGen = clipGenRef.current[capturedClipId] || 0;
      const capturedEpoch = clearEpochRef.current;
      const startedAt = Date.now();
      let discardOnStop = false;
      discardActiveRecorderRef.current = () => {
        discardOnStop = true;
      };

      const recorderOptions = { audioBitsPerSecond: 128000 };
      if (mimeType) recorderOptions.mimeType = mimeType;

      const recorder = new MediaRecorder(stream, recorderOptions);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          localChunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        if (
          discardOnStop ||
          localChunks.length === 0 ||
          capturedEpoch !== clearEpochRef.current ||
          (clipGenRef.current[capturedClipId] || 0) !== capturedGen
        ) {
          return;
        }
        const blob = new Blob(localChunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
        if (!blob || blob.size === 0) return;

        const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        const url = URL.createObjectURL(blob);

        setAudioClips(prev => {
          const updated = { ...prev };
          if (updated[capturedClipId]?.url) {
            try { URL.revokeObjectURL(updated[capturedClipId].url); } catch (e) {}
          }
          updated[capturedClipId] = {
            blob,
            url,
            duration,
            createdAt: Date.now()
          };

          const keys = Object.keys(updated);
          if (keys.length > MAX_RAM_AUDIO_CLIPS) {
            keys
              .filter(k => k !== capturedClipId)
              .sort((a, b) => (updated[a]?.createdAt || 0) - (updated[b]?.createdAt || 0))
              .slice(0, keys.length - MAX_RAM_AUDIO_CLIPS)
              .forEach((oldKey) => {
                if (updated[oldKey]?.url) {
                  try { URL.revokeObjectURL(updated[oldKey].url); } catch (e) {}
                }
                delete updated[oldKey];
              });
          }

          audioClipsRef.current = updated;
          return updated;
        });
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
    } catch (mrErr) {
      console.warn('MediaRecorder segment error:', mrErr);
    }
  }, []);

  // Start candidate microphone listening + media recorder (Fault-Tolerant & Reliable)
  const startListening = useCallback(async (clipId = 'clip_current') => {
    const myStartId = ++listenStartIdRef.current;
    consecutiveEmptyRestartsRef.current = 0;
    setSpeechError(null);
    currentClipIdRef.current = clipId;
    setActiveClipId(clipId);
    isIntentionalListeningRef.current = true;

    // MOBILE / SAFARI FAST-PATH: On iOS Safari, iPadOS & Android Chrome (and macOS Safari), opening
    // getUserMedia + MediaRecorder simultaneously with SpeechRecognition locks the mic hardware, and any
    // `await` before recognition.start() breaks Safari's user-gesture requirement.
    if ((isMobileDevice || isSafariDesktop) && isSpeechRecognitionSupported) {
      acousticMetricsRef.current = createEmptyAcousticMetrics();
      try {
        if (mediaStreamRef.current) {
          try {
            mediaStreamRef.current.getTracks().forEach(t => t.stop());
          } catch (e) {}
          mediaStreamRef.current = null;
        }
        if (recognitionRef.current) {
          detachRecognition(recognitionRef.current);
          recognitionRef.current = null;
        }
        const recognition = initSpeechRecognition();
        if (recognition) {
          recognitionRef.current = recognition;
          recognition.start();
          setIsListening(true);
          return;
        }
      } catch (mobileSttErr) {
        if (mobileSttErr?.name === 'NotAllowedError' || mobileSttErr?.name === 'SecurityError') {
          setSpeechError('not-allowed');
          isIntentionalListeningRef.current = false;
          setIsListening(false);
          throw mobileSttErr;
        }
        if (mobileSttErr?.name === 'InvalidStateError') {
          setIsListening(true);
          setTimeout(() => {
            if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) return;
            try {
              detachRecognition(recognitionRef.current);
              const fresh = initSpeechRecognition();
              recognitionRef.current = fresh;
              if (fresh) fresh.start();
            } catch (retryErr) {
              console.warn('Mobile STT InvalidState retry warning:', retryErr);
              setSpeechError('audio-capture');
              isIntentionalListeningRef.current = false;
              setIsListening(false);
            }
          }, 180);
          return;
        }
        console.warn('Mobile/Safari synchronous SpeechRecognition fallback to MediaRecorder:', mobileSttErr);
      }
    }

    // 1. Check browser mediaDevices support
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const errMsg = 'Trình duyệt của bạn không hỗ trợ tính năng ghi âm qua Micro (navigator.mediaDevices.getUserMedia). Vui lòng sử dụng Google Chrome, Edge hoặc Safari và truy cập qua HTTPS.';
      setSpeechError('unsupported');
      isIntentionalListeningRef.current = false;
      setIsListening(false);
      throw new Error(errMsg);
    }

    // 2. Request microphone stream
    let stream = null;
    try {
      if (
        !mediaStreamRef.current || 
        !mediaStreamRef.current.active || 
        mediaStreamRef.current.getAudioTracks().length === 0 || 
        mediaStreamRef.current.getAudioTracks().some(t => t.readyState === 'ended' || t.muted)
      ) {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 48000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) {
          stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
          return;
        }
        mediaStreamRef.current = stream;
      } else {
        stream = mediaStreamRef.current;
      }
    } catch (err) {
      console.warn('Microphone permission error:', err);
      setSpeechError('not-allowed');
      isIntentionalListeningRef.current = false;
      setIsListening(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        throw new Error('Trình duyệt đang CHẶN quyền truy cập Microphone! Hãy nhấp vào biểu tượng Ổ khóa (🔒) bên trái thanh địa chỉ URL, chọn Micro và chuyển sang "Cho phép (Allow)".');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        throw new Error('Không tìm thấy thiết bị Microphone nào được cắm vào máy tính/điện thoại của bạn.');
      } else {
        throw new Error('Không thể kết nối Micro: ' + (err.message || err.name), { cause: err });
      }
    }

    if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) return;

    // Microphone acquired! Turn UI to listening immediately
    setIsListening(true);

    // 3. Setup AudioContext & Volume Analyser Node (Safely isolated)
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass && stream) {
        let actx = audioContextRef.current;
        if (!actx || actx.state === 'closed') {
          actx = new AudioContextClass();
          audioContextRef.current = actx;
        }
        if (actx.state === 'suspended') {
          await actx.resume();
          if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) return;
        }
        if (mediaSourceRef.current) {
          try { mediaSourceRef.current.disconnect(); } catch (e) {}
          mediaSourceRef.current = null;
        }
        const source = actx.createMediaStreamSource(stream);
        mediaSourceRef.current = source;
        const analyser = actx.createAnalyser();
        analyser.fftSize = 512; // 256 frequency bins (~93Hz/bin at 48kHz) for voice-band + sibilant DSP
        analyser.smoothingTimeConstant = 0.65;
        source.connect(analyser);
        setAnalyserNode(analyser);

        // Acoustic DSP Polling: Voice-Band Energy (170Hz-3.4kHz), High-Freq Sibilant Energy (3kHz-8.2kHz) & Pause Continuity
        acousticMetricsRef.current = createEmptyAcousticMetrics();
        const binHz = (actx.sampleRate || 48000) / analyser.fftSize;
        const voiceStartBin = Math.max(1, Math.floor(170 / binHz));
        const voiceEndBin = Math.min(analyser.frequencyBinCount - 1, Math.ceil(3400 / binHz));
        const sibStartBin = Math.max(voiceEndBin, Math.floor(3000 / binHz));
        const sibEndBin = Math.min(analyser.frequencyBinCount - 1, Math.ceil(8200 / binHz));

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        if (volumeIntervalRef.current) clearInterval(volumeIntervalRef.current);
        volumeIntervalRef.current = setInterval(() => {
          analyser.getByteFrequencyData(dataArray);
          let voiceSum = 0;
          const voiceBins = Math.max(1, voiceEndBin - voiceStartBin + 1);
          for (let i = voiceStartBin; i <= voiceEndBin; i++) voiceSum += dataArray[i];
          const level = Math.min(100, Math.round((voiceSum / voiceBins) * (100 / 120)));

          let sibSum = 0;
          const sibBins = Math.max(1, sibEndBin - sibStartBin + 1);
          for (let i = sibStartBin; i <= sibEndBin; i++) sibSum += dataArray[i];
          const sibilantLevel = Math.min(100, Math.round((sibSum / sibBins) * (100 / 90)));

          setMicLevel(level);
          const m = acousticMetricsRef.current;
          const now = Date.now();
          m.sampleCount += 1;
          m.totalLevel += level;
          if (level > m.peakLevel) m.peakLevel = level;
          if (sibilantLevel > m.sibilantPeak) m.sibilantPeak = sibilantLevel;

          const isVoiced = level >= 12 || sibilantLevel >= 14;
          if (isVoiced) {
            m.activeCount += 1;
            if (!m.firstSpeechAt) m.firstSpeechAt = now;
            m.lastSpeechAt = now;
            if (sibilantLevel >= 14) m.highFreqActiveCount += 1;
            if (!m.wasSpeaking && m.silenceFrames >= 5 && m.activeCount > 3) {
              // Silence gap >= 400ms (5 * 80ms) between speech bursts counts as a hesitation/pause
              m.pauseCount += 1;
            }
            m.silenceFrames = 0;
            m.wasSpeaking = true;
          } else if (m.firstSpeechAt) {
            m.silenceFrames += 1;
            if (m.silenceFrames >= 3) m.wasSpeaking = false;
          }
        }, 80);
      }
    } catch (actxErr) {
      console.warn('AudioContext visualizer warning (recording continues):', actxErr);
    }

    // 4. Setup MediaRecorder for RAM-only audio clip (isolated per-instance chunks & clipId)
    startMediaRecorderSegment(stream, clipId);

    if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) return;

    // 5. Start Speech Recognition (Safely isolated so STT issues do NOT break audio recording)
    try {
      if (recognitionRef.current) {
        detachRecognition(recognitionRef.current);
        recognitionRef.current = null;
      }

      const recognition = initSpeechRecognition();
      recognitionRef.current = recognition;

      if (recognition) {
        try {
          recognition.start();
        } catch (sttErr) {
          console.warn('Speech recognition immediate start notice:', sttErr);
          setTimeout(() => {
            if (!isIntentionalListeningRef.current || myStartId !== listenStartIdRef.current) return;
            try {
              detachRecognition(recognitionRef.current);
              const fresh = initSpeechRecognition();
              recognitionRef.current = fresh;
              if (fresh) fresh.start();
            } catch (retryErr) {
              console.warn('Speech recognition retry failed:', retryErr);
              setSpeechError('stt-service-unavailable');
            }
          }, 200);
        }
      }
    } catch (recErr) {
      console.warn('Speech recognition setup warning:', recErr);
    }
  }, [detachRecognition, initSpeechRecognition, isMobileDevice, isSafariDesktop, isSpeechRecognitionSupported, startMediaRecorderSegment]);

  // Stop listening instantly and finalize audio clip (Flushes any pending interim words & tail audio)
  const stopListening = useCallback(() => {
    listenStartIdRef.current += 1;
    isIntentionalListeningRef.current = false;
    // OPTIMISTIC UI: Instant visual feedback to user (0ms lag)
    setIsListening(false);
    if (volumeIntervalRef.current) {
      clearInterval(volumeIntervalRef.current);
      volumeIntervalRef.current = null;
    }
    setMicLevel(0);

    // FLUSH INTERIM BUFFER: Prevent word truncation/loss at sentence end
    if (interimTranscriptRef.current && interimTranscriptRef.current.trim()) {
      const pending = interimTranscriptRef.current.trim();
      accumulatedTranscriptRef.current = formatRecognizedText(
        (accumulatedTranscriptRef.current + ' ' + pending).replace(/\s+/g, ' ').trim()
      );
      setTranscript(accumulatedTranscriptRef.current);
      interimTranscriptRef.current = '';
    }
    const finalClip = currentClipIdRef.current;
    const finalText = accumulatedTranscriptRef.current;
    if (finalClip && finalText) {
      setTranscriptsByClip(prev => ({ ...prev, [finalClip]: finalText }));
    }
    setInterimTranscript('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        try { recognitionRef.current.abort(); } catch (err) {}
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.requestData(); } catch (e) {}
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
  }, []);

  const getLatestTranscript = useCallback(() => {
    return [accumulatedTranscriptRef.current, interimTranscriptRef.current]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }, []);

  const resetTranscript = useCallback((options = {}) => {
    accumulatedTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    confidenceHistoryRef.current = [];
    speechAlternativesRef.current = [];
    acousticMetricsRef.current = createEmptyAcousticMetrics();
    setTranscript('');
    setInterimTranscript('');
    setSpeechAlternatives([]);
    setSpeechConfidenceStats({
      averageConfidence: 1.0,
      confidenceHistory: [],
      lowConfidenceCount: 0
    });
    if (options?.restartRecognition && isIntentionalListeningRef.current) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      if (
        options?.restartRecorder !== false &&
        mediaStreamRef.current?.active &&
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        discardActiveRecorderRef.current?.();
        startMediaRecorderSegment(mediaStreamRef.current, currentClipIdRef.current);
      }
    }
  }, [startMediaRecorderSegment]);

  const getAcousticMetrics = useCallback(() => {
    const m = acousticMetricsRef.current;
    const avgLevel = m.sampleCount > 0 ? Math.round(m.totalLevel / m.sampleCount) : 0;
    const activeMs = m.activeCount * 80;
    const elapsedMs = m.startedAt ? Date.now() - m.startedAt : activeMs;
    const speechDurationMs =
      m.firstSpeechAt && m.lastSpeechAt && m.lastSpeechAt >= m.firstSpeechAt
        ? Math.max(activeMs, m.lastSpeechAt - m.firstSpeechAt)
        : activeMs;
    const voiceActivityRatio =
      speechDurationMs > 0 ? Math.min(1, Math.round((activeMs / speechDurationMs) * 100) / 100) : 1;
    const sibilantRatio =
      m.activeCount > 0 ? Math.min(1, Math.round((m.highFreqActiveCount / m.activeCount) * 100) / 100) : 0;

    return {
      sampleCount: m.sampleCount,
      peakLevel: m.peakLevel,
      avgLevel,
      dynamicRange: Math.max(0, m.peakLevel - avgLevel),
      activeMs,
      elapsedMs,
      speechDurationMs,
      voiceActivityRatio,
      sibilantPeak: m.sibilantPeak,
      sibilantRatio,
      pauseCount: m.pauseCount
    };
  }, []);

  const setCustomTranscript = useCallback((text, clipId = null) => {
    const cleaned = sanitizeSpeakingTranscript(text || '');
    const targetClip = clipId || currentClipIdRef.current;
    accumulatedTranscriptRef.current = cleaned;
    interimTranscriptRef.current = '';
    setTranscript(cleaned);
    if (targetClip) {
      setTranscriptsByClip(prev => ({ ...prev, [targetClip]: cleaned }));
    }
    setInterimTranscript('');
  }, []);

  // =========================================================================
  // 4. ZERO PERMANENT VOICE STORAGE CLEANUP
  // =========================================================================
  const deleteAudioClip = useCallback((clipId) => {
    if (clipId) {
      clipGenRef.current[clipId] = (clipGenRef.current[clipId] || 0) + 1;
    }
    setAudioClips(prev => {
      const target = prev[clipId];
      if (target && target.url) {
        try { URL.revokeObjectURL(target.url); } catch (e) {}
      }
      const updated = { ...prev };
      delete updated[clipId];
      audioClipsRef.current = updated;
      return updated;
    });
    setTranscriptsByClip(prev => {
      if (!prev[clipId]) return prev;
      const updated = { ...prev };
      delete updated[clipId];
      return updated;
    });
  }, []);

  const clearAudioClips = useCallback(() => {
    clearEpochRef.current += 1;
    clipGenRef.current = {};
    // Revoke all in-memory Blob URLs immediately to free browser RAM
    Object.values(audioClipsRef.current).forEach(clip => {
      if (clip && clip.url) {
        try {
          URL.revokeObjectURL(clip.url);
        } catch (e) {}
      }
    });
    audioClipsRef.current = {};
    setAudioClips({});
    setTranscriptsByClip({});
  }, []);

  // Full Unmount Cleanup (Strictly executes ONCE on component unmount)
  useEffect(() => {
    return () => {
      // 1. Stop Speech Synthesis
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (ttsKeepAliveTimerRef.current) {
        clearInterval(ttsKeepAliveTimerRef.current);
        ttsKeepAliveTimerRef.current = null;
      }

      // 2. Stop Recognition
      listenStartIdRef.current += 1;
      isIntentionalListeningRef.current = false;
      if (recognitionRef.current) {
        detachRecognition(recognitionRef.current);
        recognitionRef.current = null;
      }

      // 3. Stop MediaRecorder (discarding any unmounted tail so no setState runs after unmount)
      discardActiveRecorderRef.current?.();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
        mediaRecorderRef.current = null;
      }

      // 4. Stop Hardware Audio Tracks
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => {
          try { track.stop(); } catch (e) {}
        });
        mediaStreamRef.current = null;
      }

      // 5. Close Audio Context & clear interval
      if (mediaSourceRef.current) {
        try { mediaSourceRef.current.disconnect(); } catch (e) {}
        mediaSourceRef.current = null;
      }
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
        volumeIntervalRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try { audioContextRef.current.close(); } catch (e) {}
        audioContextRef.current = null;
      }

      // 6. Revoke memory Blobs
      Object.values(audioClipsRef.current).forEach(clip => {
        if (clip && clip.url) {
          try { URL.revokeObjectURL(clip.url); } catch (e) {}
        }
      });
      audioClipsRef.current = {};
    };
  }, []);

  return {
    // STT State & Methods
    isListening,
    transcript,
    transcriptsByClip,
    activeClipId,
    interimTranscript,
    speechError,
    speechConfidenceStats,
    speechAlternatives,
    speechAlternativesRef,
    getAcousticMetrics,
    isSpeechRecognitionSupported,
    startListening,
    stopListening,
    resetTranscript,
    setCustomTranscript,
    getLatestTranscript,

    // TTS State & Methods
    isSpeaking,
    speak,
    stopSpeaking,
    repeatLastQuestion,
    availableVoices,

    // Audio Clips (RAM-only)
    audioClips,
    deleteAudioClip,
    clearAudioClips,

    // Volume Meter & Visualizer
    analyserNode,
    micLevel
  };
}
