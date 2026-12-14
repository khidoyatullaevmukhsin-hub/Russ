import React from 'react';
import {QUIZ_SECTIONS} from '../data/quizData';
import {SectionId} from '../types/quiz';

interface TopBarProps {
  mode: 'welcome' | 'quiz' | 'results';
  activeSectionFilter: SectionId | 'all';
  onGoHome: () => void;
  onStartQuiz: (sectionId: SectionId | 'all') => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  activeSectionFilter,
  onGoHome,
  onStartQuiz,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F8FA]/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onGoHome}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
        >
          Грамота
        </button>

        <nav
          aria-label="Темы викторины"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onStartQuiz('all')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              mode !== 'welcome' && activeSectionFilter === 'all'
                ? 'text-slate-900 border-blue-700'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Все темы
          </button>
          {QUIZ_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => onStartQuiz(section.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                mode !== 'welcome' && activeSectionFilter === section.id
                  ? 'text-slate-900 border-blue-700'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {section.shortTitle}
            </button>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          {mode === 'quiz' ? (
            <button
              type="button"
              onClick={onGoHome}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              К темам
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartQuiz('all')}
              className="px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-blue-700 rounded-xl hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Начать тест
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
