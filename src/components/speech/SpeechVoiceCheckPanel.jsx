import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mic,
  Square,
  Play,
  Pause,
  Volume2,
  Gauge,
  CheckCircle2,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { useSpeechEngine } from '../../hooks/useSpeechEngine.js';
import { evaluatePronunciationAttempt } from '../../data/pronunciationData.js';
import { useTranslation } from '../../i18n/index.js';

export default function SpeechVoiceCheckPanel({
  line,
  speaker = '',
  onClose,
  onPlayOriginalLine
}) {
  const { isEn } = useTranslation();
  const speechEngine = useSpeechEngine({ rawPhoneticMode: true });
  const clipId = line ? `speech_check_${line.index}` : 'speech_check_default';

  const [recordStartMs, setRecordStartMs] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState(null);
  const [isPlayingOwn, setIsPlayingOwn] = useState(false);
  const ownAudioRef = useRef(null);

  // Live timer while recording
  useEffect(() => {
    if (!speechEngine.isListening) return;
    const t = setInterval(() => {
      setElapsedSec(Math.max(0.5, (Date.now() - recordStartMs) / 1000));
    }, 200);
    return () => clearInterval(t);
  }, [speechEngine.isListening, recordStartMs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        speechEngine.stopListening?.();
        if (ownAudioRef.current) {
          ownAudioRef.current.pause();
          ownAudioRef.current = null;
        }
      } catch (e) {}
    };
  }, []);

  if (!line) return null;

  const currentClip = speechEngine.audioClips?.[clipId];
  const liveText = `${speechEngine.transcript || ''} ${speechEngine.interimTranscript || ''}`.trim();

  const handleStartRecord = () => {
    setResult(null);
    setElapsedSec(0);
    setRecordStartMs(Date.now());
    speechEngine.resetTranscript();
    speechEngine.startListening(clipId);
  };

  const handleStopAndEvaluate = () => {
    const finalTranscript = (
      speechEngine.getLatestTranscript?.() ||
      liveText ||
      ''
    ).trim();
    const metrics = speechEngine.getAcousticMetrics?.() || {};
    speechEngine.stopListening();

    const durationSec = Math.max(
      1.2,
      metrics.speechDurationMs ? metrics.speechDurationMs / 1000 : (Date.now() - recordStartMs) / 1000
    );

    const spokenWords = finalTranscript.split(/\s+/).filter(Boolean).length;
    const yourWpm = spokenWords > 0 ? Math.min(260, Math.round((spokenWords / durationSec) * 60)) : 0;
    const targetWpm = line.targetWpm || 135;

    const evalRes = evaluatePronunciationAttempt(line.text, finalTranscript);
    const diffRatio = targetWpm > 0 ? (yourWpm - targetWpm) / targetWpm : 0;

    let paceVerdictEn = 'Well-balanced, poised delivery!';
    let paceVerdictVi = 'Nhịp độ rất cân bằng, đĩnh đạc giống diễn giả!';
    let paceColor = 'text-emerald-600 dark:text-emerald-400';

    if (yourWpm === 0) {
      paceVerdictEn = 'No speech detected — check your microphone and try again.';
      paceVerdictVi = 'Chưa nghe rõ giọng nói — kiểm tra micro và thử lại nhé.';
      paceColor = 'text-rose-600 dark:text-rose-400';
    } else if (diffRatio > 0.22) {
      paceVerdictEn = `Faster than ${speaker || 'speaker'} (+${Math.round(diffRatio * 100)}%). Hold longer at / and // pauses.`;
      paceVerdictVi = `Nhanh hơn ${speaker || 'diễn giả'} (+${Math.round(diffRatio * 100)}%). Hãy nghỉ sâu hơn ở dấu / và // nhé.`;
      paceColor = 'text-amber-600 dark:text-amber-400';
    } else if (diffRatio < -0.22) {
      paceVerdictEn = `Slower than ${speaker || 'speaker'} (${Math.round(diffRatio * 100)}%). Link words smoothly at ‿.`;
      paceVerdictVi = `Chậm hơn ${speaker || 'diễn giả'} (${Math.round(diffRatio * 100)}%). Thử nối âm mượt hơn ở dấu ‿ nhé.`;
      paceColor = 'text-sky-600 dark:text-sky-400';
    }

    setResult({
      accuracy: evalRes?.overallAccuracy ?? 0,
      spokenTranscript: finalTranscript,
      yourWpm,
      targetWpm,
      pauseCount: metrics.pauseCount || 0,
      paceVerdictEn,
      paceVerdictVi,
      paceColor
    });
  };

  const handleToggleOwnVoice = () => {
    if (!currentClip?.url) return;
    if (isPlayingOwn && ownAudioRef.current) {
      ownAudioRef.current.pause();
      setIsPlayingOwn(false);
      return;
    }
    const audio = new Audio(currentClip.url);
    ownAudioRef.current = audio;
    setIsPlayingOwn(true);
    audio.onended = () => setIsPlayingOwn(false);
    audio.onerror = () => setIsPlayingOwn(false);
    audio.play().catch(() => setIsPlayingOwn(false));
  };

  return (
    <div className="fixed inset-0 z-[65] bg-slate-950/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl w-full max-w-xl max-h-[88dvh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                {isEn ? 'Voice & Pacing Check' : 'Thử Giọng & Đọ Tốc Độ Diễn Thuyết'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                [{line.timestampLabel}] • {speaker} • ~{line.targetWpm || 135} WPM
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Target Prosody Quote */}
          <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {isEn ? 'Target Delivery Script' : 'Câu Diễn Thuyết Mẫu'}
              </span>
              <button
                type="button"
                onClick={() => onPlayOriginalLine?.(line.index)}
                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-[11px] font-bold cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>{isEn ? 'Hear Speaker' : 'Nghe Diễn Giả'}</span>
              </button>
            </div>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {line.prosodyText || line.text}
            </p>
          </div>

          {speechEngine.speechError && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{speechEngine.speechError}</span>
            </div>
          )}

          {/* Record Control */}
          <div className="flex flex-col items-center space-y-2.5 py-2">
            {!speechEngine.isListening ? (
              <button
                type="button"
                onClick={handleStartRecord}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm shadow-lg inline-flex items-center space-x-2 cursor-pointer active:scale-95 transition-all"
              >
                <Mic className="w-4 h-4" />
                <span>{result ? (isEn ? 'Record Again' : 'Thu Lại') : (isEn ? 'Start Delivering' : 'Bắt Đầu Đọc Thử')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopAndEvaluate}
                className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm shadow-lg inline-flex items-center space-x-2 cursor-pointer animate-pulse"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>
                  {isEn ? `Stop & Check (${elapsedSec.toFixed(1)}s)` : `Dừng & Chấm (${elapsedSec.toFixed(1)}s)`}
                </span>
              </button>
            )}

            {speechEngine.isListening && (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center max-w-md">
                {liveText || (isEn ? 'Listening... speak clearly with pauses at / and //' : 'Đang nghe... hãy đọc rõ và ngắt hơi theo dấu / và //')}
              </p>
            )}
          </div>

          {/* Instant Evaluation Result */}
          {result && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-200">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    {isEn ? 'Clarity' : 'Độ Rõ Chữ'}
                  </div>
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {result.accuracy}%
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    {isEn ? 'Your Pace' : 'Tốc Độ Bạn'}
                  </div>
                  <div className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                    {result.yourWpm} <span className="text-[10px]">WPM</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    {isEn ? 'Speaker' : 'Diễn Giả'}
                  </div>
                  <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                    ~{result.targetWpm} <span className="text-[10px]">WPM</span>
                  </div>
                </div>
              </div>

              <div className={`text-xs font-extrabold flex items-start space-x-1.5 ${result.paceColor}`}>
                <Gauge className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{isEn ? result.paceVerdictEn : result.paceVerdictVi}</span>
              </div>

              {result.spokenTranscript && (
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-700">
                  <span className="font-bold text-slate-400 block mb-0.5">
                    {isEn ? 'Heard:' : 'Hệ thống nghe được:'}
                  </span>
                  "{result.spokenTranscript}"
                </div>
              )}

              {/* A/B Playback Comparison */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center space-x-2">
                  {currentClip?.url && (
                    <button
                      type="button"
                      onClick={handleToggleOwnVoice}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
                    >
                      {isPlayingOwn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{isPlayingOwn ? (isEn ? 'Pause Voice' : 'Dừng') : (isEn ? 'Your Voice' : 'Nghe Giọng Bạn')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onPlayOriginalLine?.(line.index)}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-900/50 hover:bg-amber-200 text-amber-900 dark:text-amber-200 text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Compare Original' : 'So Sánh Bản Gốc'}</span>
                  </button>
                </div>

                {result.accuracy >= 75 && (
                  <span className="inline-flex items-center space-x-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEn ? 'Great Delivery!' : 'Diễn đạt tốt!'}</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
