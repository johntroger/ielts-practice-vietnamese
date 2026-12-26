/**
 * src/hooks/useArenaAudio.js
 * 
 * Ergonomic Audio Controller for Atlas English Arena.
 * Manages soundcheck harmonic chimes, Cambridge speech synthesis,
 * mute toggles, and safe user-gesture AudioContext unlocks.
 */

import { useState, useCallback, useEffect } from 'react';
import { 
  playChimeTone,
  playSoundcheck, 
  speakArenaText, 
  stopAllAudio, 
  unlockAudioContext,
  playArenaSfx
} from '../utils/audioHelper.js';
import { triggerHaptic } from '../utils/hapticHelper.js';

export function useArenaAudio() {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const unlockAudio = useCallback(() => {
    unlockAudioContext();
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      if (next) {
        stopAllAudio();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  const playChime = useCallback((callbacks = {}) => {
    triggerHaptic('combo');
    if (isMuted) return;
    playChimeTone(callbacks);
  }, [isMuted]);

  const speak = useCallback((textOrQuestion, questionOrCallbacks = {}) => {
    if (isMuted || !textOrQuestion) return;
    const isQuestionObj = questionOrCallbacks && typeof questionOrCallbacks === 'object' && (questionOrCallbacks.audioUrl || questionOrCallbacks.isR2Audio || questionOrCallbacks.audioText);
    const origOnStart = !isQuestionObj ? questionOrCallbacks?.onStart : undefined;
    const origOnEnd = !isQuestionObj ? questionOrCallbacks?.onEnd : undefined;
    const origOnError = !isQuestionObj ? questionOrCallbacks?.onError : undefined;

    const wrappedCallbacks = {
      onStart: () => {
        setIsSpeaking(true);
        origOnStart?.();
      },
      onEnd: () => {
        setIsSpeaking(false);
        origOnEnd?.();
      },
      onError: (e) => {
        setIsSpeaking(false);
        origOnError?.(e);
      }
    };

    if (isQuestionObj) {
      setIsSpeaking(true);
      speakArenaText(questionOrCallbacks, wrappedCallbacks);
      return;
    }
    setIsSpeaking(true);
    speakArenaText(textOrQuestion, { ...questionOrCallbacks, ...wrappedCallbacks });
  }, [isMuted]);

  const playSfx = useCallback((type = 'correct', comboCount = 0) => {
    triggerHaptic(type);
    if (isMuted) return;
    playArenaSfx(type, comboCount);
  }, [isMuted]);

  const stopAudio = useCallback(() => {
    stopAllAudio();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  return {
    isMuted,
    isSpeaking,
    toggleMute,
    playChime,
    playSfx,
    speak,
    stopAudio,
    unlockAudio,
    triggerHaptic
  };
}
