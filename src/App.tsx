import {useCallback, useMemo, useState} from 'react';
import {QuizView} from './components/QuizView';
import {ResultsView} from './components/ResultsView';
import {TopBar} from './components/TopBar';
import {WelcomeView} from './components/WelcomeView';
import {QUIZ_QUESTIONS} from './data/quizData';
import {AnswerRecord, SavedQuizStats, SectionId} from './types/quiz';

const STORAGE_KEY = 'gramota_quiz_stats_v1';

function loadSavedStats(): SavedQuizStats | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedQuizStats;
    if (
      typeof parsed.bestScore === 'number' &&
      typeof parsed.bestTotal === 'number'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveStats(score: number, total: number): SavedQuizStats | null {
  try {
    const prev = loadSavedStats();
    const prevRatio = prev && prev.bestTotal > 0 ? prev.bestScore / prev.bestTotal : -1;
    const nextRatio = total > 0 ? score / total : 0;

    const updated: SavedQuizStats = {
      bestScore: nextRatio >= prevRatio ? score : (prev?.bestScore ?? score),
      bestTotal: nextRatio >= prevRatio ? total : (prev?.bestTotal ?? total),
      lastScore: score,
      lastTotal: total,
      completedRuns: (prev?.completedRuns ?? 0) + 1,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return null;
  }
}

export default function App() {
  const [mode, setMode] = useState<'welcome' | 'quiz' | 'results'>('welcome');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, AnswerRecord>>({});
  const [savedStats, setSavedStats] = useState<SavedQuizStats | null>(() =>
    loadSavedStats()
  );

  const activeQuestions = useMemo(() => {
    if (sectionFilter === 'all') {
      return QUIZ_QUESTIONS;
    }
    return QUIZ_QUESTIONS.filter((q) => q.sectionId === sectionFilter);
  }, [sectionFilter]);

  const handleStartQuiz = useCallback((filter: SectionId | 'all') => {
    setSectionFilter(filter);
    setCurrentIndex(0);
    setAnswers({});
    setMode('quiz');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleGoHome = useCallback(() => {
    setMode('welcome');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleSelectAnswer = useCallback(
    (questionId: number, selectedIndex: number) => {
      const targetQuestion = activeQuestions.find((q) => q.id === questionId);
      if (!targetQuestion) return;

      setAnswers((prev) => {
        if (prev[questionId]) return prev;
        return {
          ...prev,
          [questionId]: {
            questionId,
            selectedIndex,
            isCorrect: selectedIndex === targetQuestion.correctIndex,
          },
        };
      });
    },
    [activeQuestions]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
    } else {
      const score = activeQuestions.filter(
        (q) => answers[q.id]?.isCorrect
      ).length;
      if (sectionFilter === 'all') {
        const updated = saveStats(score, activeQuestions.length);
        if (updated) {
          setSavedStats(updated);
        }
      }
      setMode('results');
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }, [currentIndex, activeQuestions, answers, sectionFilter]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setAnswers({});
    setMode('quiz');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <TopBar
        mode={mode}
        activeSectionFilter={sectionFilter}
        onGoHome={handleGoHome}
        onStartQuiz={handleStartQuiz}
      />

      <div className="flex-1">
        {mode === 'welcome' && (
          <WelcomeView
            savedStats={savedStats}
            onStartQuiz={handleStartQuiz}
          />
        )}

        {mode === 'quiz' && activeQuestions.length > 0 && (
          <QuizView
            questions={activeQuestions}
            currentIndex={currentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onNext={handleNext}
            onRestart={handleRestart}
          />
        )}

        {mode === 'results' && (
          <ResultsView
            questions={activeQuestions}
            answers={answers}
            onRestart={handleRestart}
            onGoHome={handleGoHome}
          />
        )}
      </div>
    </div>
  );
}
