export type SectionId = 'past-tense' | 'noun-gender' | 'phonetics';

export interface QuizSection {
  id: SectionId;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  questionCount: number;
}

export interface QuizQuestion {
  id: number;
  sectionId: SectionId;
  prompt: string;
  hint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AnswerRecord {
  questionId: number;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface SavedQuizStats {
  bestScore: number;
  bestTotal: number;
  lastScore: number;
  lastTotal: number;
  completedRuns: number;
}
