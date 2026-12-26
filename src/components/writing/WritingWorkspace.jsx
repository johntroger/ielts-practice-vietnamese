import React, { useState, useEffect } from 'react';
import WritingSubHeaderToolbar from '../WritingSubHeaderToolbar';
import SplitPane from '../SplitPane';
import PromptPane from '../PromptPane';
import EditorPane from '../EditorPane';
import TimerBar from '../TimerBar';
import SlideOverToolPanel from '../SlideOverToolPanel';
import SmartRecommendationBanner from '../SmartRecommendationBanner';
import { countWords } from '../../utils/textAnalytics';
import { safeGet, safeSet } from '../../utils/storageService';
import { useAppStore } from '../../core/appStore';
import { useTranslation } from '../../i18n';

/**
 * WritingWorkspace - Self-contained workspace for IELTS Writing (Task 1 & Task 2)
 * Encapsulates the SubHeader toolbar, SplitPane editor/prompt, TimerBar, and SlideOver panel.
 */
export default function WritingWorkspace({
  currentTask,
  currentEssay = '',
  onEssayChange,
  currentOutline = '',
  onOutlineChange,
  mode = 'practice',
  apiKey = '',
  model = 'gemini-2.5-flash',
  timeElapsed: propTimeElapsed,
  timeRemaining: propTimeRemaining,
  timeElapsedRef,
  timerResetKey = 0,
  isTimerRunning = false,
  onToggleTimer,
  onResetTimer,
  onTimerExpire,
  isSubmitting = false,
  onSubmitEssay,
  lastSaved,
  streakCount = 0,
  targetBand = 7.0,
  masteredIds = [],
  onToggleMastered,
  onOpenLibrary,
  onOpenGenerator,
  onOpenOnboarding,
  onOpenTheory,
  onOpenMistakeLog,
  onOpenPrescription,
  onOpenShortcuts,
  onOpenCDIDisplay,
  onOpenIdeaMatrix,
  onOpenSettings,
  mistakes = [],
  isFocusMode = false,
  toggleFocusMode,
  weeklyWordProgress = 0,
  currentWeekWords = 0,
  weeklyWordTarget = 2500,
  cdiFontSize = 'standard',
  cdiContrast = 'standard',
  isSlimHeader = false,
  toggleSlimHeader,
  setIsSlimHeader,
  vocabList = [],
  onAddVocab,
  currentUser,
  allTasks = [],
  submissions = [],
  onSelectTask,
  onOpenModal
}) {
  const { isEn } = useTranslation();
  const workspaceLayout = useAppStore((s) => s.workspaceLayout);

  // Isolated 1-second Writing Timer (prevents App.jsx root re-renders every second)
  const defaultDurationSec = (currentTask?.timeLimit || 40) * 60;
  const [localTimeRemaining, setLocalTimeRemaining] = useState(() => propTimeRemaining ?? defaultDurationSec);
  const [localTimeElapsed, setLocalTimeElapsed] = useState(() => propTimeElapsed ?? 0);

  useEffect(() => {
    const nextDur = (currentTask?.timeLimit || 40) * 60;
    setLocalTimeRemaining(nextDur);
    setLocalTimeElapsed(0);
    if (timeElapsedRef) timeElapsedRef.current = 0;
  }, [currentTask?.id, timerResetKey]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setLocalTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimerExpire?.();
          return 0;
        }
        return prev - 1;
      });
      setLocalTimeElapsed(prev => {
        const next = prev + 1;
        if (timeElapsedRef) timeElapsedRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, onTimerExpire, timeElapsedRef]);

  const timeElapsed = propTimeElapsed ?? localTimeElapsed;
  const timeRemaining = propTimeRemaining ?? localTimeRemaining;

  // Phase 3 UI/UX: Minimal Focus View vs Pro Studio View Mode (Defaults to clean Minimal for learners)
  const [writingViewMode, setWritingViewMode] = useState(() => safeGet('ielts_writing_view_mode', 'minimal'));

  const handleToggleWritingViewMode = (newMode) => {
    const next = newMode || (writingViewMode === 'minimal' ? 'pro' : 'minimal');
    setWritingViewMode(next);
    safeSet('ielts_writing_view_mode', next);
  };

  // Local state for Brainstorming AI
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [brainstormResult, setBrainstormResult] = useState('');

  // Local state for SlideOver tool panel (Paraphrase & Vocabulary)
  const [slideOverConfig, setSlideOverConfig] = useState({ isOpen: false, tab: 'paraphrase' });

  // Reset brainstorm when task changes
  useEffect(() => {
    setBrainstormResult('');
  }, [currentTask?.id]);

  // Handle Brainstorming with AI
  const handleBrainstorm = async () => {
    if (!apiKey) {
      onOpenSettings?.();
      return;
    }
    if (!currentTask?.prompt) return;

    setIsBrainstorming(true);
    try {
      const { brainstormIdeas } = await import('../../services/geminiService');
      const res = await brainstormIdeas({
        promptText: currentTask.prompt,
        apiKey,
        model
      });
      setBrainstormResult(res);
    } catch (err) {
      alert(err.message || (isEn ? 'Failed to brainstorm ideas.' : 'Lỗi gợi ý ý tưởng.'));
    } finally {
      setIsBrainstorming(false);
    }
  };

  // Handle insertion from SlideOver panel into essay
  const handleInsertSlideOverText = (text) => {
    const current = currentEssay || '';
    const updated = current ? `${current.trim()} ${text} ` : `${text} `;
    onEssayChange?.(updated);
  };

  // 1-Click Smart Random Task Picker from Cambridge Question Bank
  const handleSelectRandomTask = () => {
    if (!allTasks || allTasks.length === 0) return;
    const eligible = allTasks.filter(t => !t.isCustom && !t.isAiGenerated);
    const pool = eligible.length > 0 ? eligible : allTasks;
    const remaining = pool.filter(t => t.id !== currentTask?.id);
    const candidates = remaining.length > 0 ? remaining : pool;
    const randomPick = candidates[Math.floor(Math.random() * candidates.length)];
    if (randomPick && onSelectTask) {
      onSelectTask(randomPick);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:min-h-0 md:h-full md:overflow-hidden" data-writing-view={writingViewMode}>
      {/* 1. Writing Workspace Sub-Header Toolbar */}
      <WritingSubHeaderToolbar
        currentTask={currentTask}
        streakCount={streakCount}
        targetBand={targetBand}
        masteredIds={masteredIds}
        onToggleMastered={onToggleMastered}
        onOpenLibrary={onOpenLibrary}
        onOpenGenerator={onOpenGenerator}
        onSelectRandomTask={handleSelectRandomTask}
        onOpenOnboarding={onOpenOnboarding}
        onOpenTheory={onOpenTheory}
        onOpenMistakeLog={onOpenMistakeLog}
        onOpenPrescription={onOpenPrescription}
        mistakesCount={mistakes.length}
        isFocusMode={isFocusMode}
        toggleFocusMode={toggleFocusMode}
        onOpenShortcuts={onOpenShortcuts}
        weeklyWordProgress={weeklyWordProgress}
        currentWeekWords={currentWeekWords}
        weeklyWordTarget={weeklyWordTarget}
        onOpenCDIDisplay={onOpenCDIDisplay}
        cdiFontSize={cdiFontSize}
        cdiContrast={cdiContrast}
        isSlimHeader={isSlimHeader}
        toggleSlimHeader={toggleSlimHeader}
        writingViewMode={writingViewMode}
        onToggleWritingViewMode={handleToggleWritingViewMode}
        onOpenSlideOver={(tab) => setSlideOverConfig({ isOpen: true, tab })}
      />

      {/* 2. Smart Daily Recommendation Banner (Guided Practice) */}
      <SmartRecommendationBanner
        submissions={submissions}
        mistakes={mistakes}
        vocabList={vocabList}
        targetBand={targetBand}
        allTasks={allTasks}
        currentTaskId={currentTask?.id}
        onSelectTask={onSelectTask}
        onOpenModal={(modalId) => {
          if (modalId === 'prescription') onOpenPrescription?.();
          else if (modalId === 'library') onOpenLibrary?.();
          else if (modalId === 'generator') onOpenGenerator?.();
          else if (modalId === 'theory') onOpenTheory?.();
          else if (modalId === 'mistakeLog') onOpenMistakeLog?.();
          else if (onOpenModal) onOpenModal(modalId);
        }}
        isFocusMode={isFocusMode}
        writingViewMode={writingViewMode}
      />

      {/* 3. Writing SplitPane Workspace (Prompt + Editor) */}
      <SplitPane
        layout={workspaceLayout}
        defaultSplit={46}
        leftPane={
          <PromptPane
            task={currentTask}
            mode={mode}
            onBrainstorm={handleBrainstorm}
            isBrainstorming={isBrainstorming}
            brainstormResult={brainstormResult}
            onOpenIdeaMatrix={onOpenIdeaMatrix}
            apiKey={apiKey}
            onOpenSettings={onOpenSettings}
            isMastered={masteredIds.includes(currentTask?.id)}
            onToggleMastered={() => onToggleMastered?.(currentTask?.id)}
            onOpenLibrary={onOpenLibrary}
            writingViewMode={writingViewMode}
            isSingleColumn={workspaceLayout === 'single'}
          />
        }
        rightPane={
          <EditorPane
            essayText={currentEssay}
            setEssayText={onEssayChange}
            outlineText={currentOutline}
            setOutlineText={onOutlineChange}
            task={currentTask}
            mode={mode}
            timeElapsed={timeElapsed}
            lastSaved={lastSaved}
            onOpenParaphrase={() => setSlideOverConfig({ isOpen: true, tab: 'paraphrase' })}
            onOpenSlideOver={(tab) => setSlideOverConfig({ isOpen: true, tab })}
            onSubmitEssay={onSubmitEssay}
            onEditorFocus={() => {
              // Respect user manual control without forced resets
            }}
            writingViewMode={writingViewMode}
            onToggleWritingViewMode={handleToggleWritingViewMode}
            onAddVocab={onAddVocab}
            isSingleColumn={workspaceLayout === 'single'}
          />
        }
      />

      {/* 3. Writing TimerBar */}
      <TimerBar
        timeRemaining={timeRemaining}
        totalTime={(currentTask?.timeLimit || 40) * 60}
        isRunning={isTimerRunning}
        onToggleTimer={onToggleTimer}
        onResetTimer={onResetTimer}
        onSubmitEssay={onSubmitEssay}
        isSubmitting={isSubmitting}
        wordCount={countWords(currentEssay)}
        minWords={currentTask?.minWords || (currentTask?.taskNumber === 1 ? 150 : 250)}
        apiKey={apiKey}
        onOpenSettings={onOpenSettings}
        essayText={currentEssay}
        currentTask={currentTask}
        mistakes={mistakes}
      />

      {/* 4. Slide-Over Panel for Vocabulary, Paraphrasing & Common Mistakes */}
      {slideOverConfig.isOpen && (
        <SlideOverToolPanel
          isOpen={slideOverConfig.isOpen}
          onClose={() => setSlideOverConfig(prev => ({ ...prev, isOpen: false }))}
          initialTab={slideOverConfig.tab}
          vocabList={vocabList}
          mistakes={mistakes}
          onInsertText={handleInsertSlideOverText}
          onAddVocab={onAddVocab}
          promptText={currentTask?.prompt}
        />
      )}
    </div>
  );
}
