import React from 'react';
import {ArrowRight, BookOpen} from 'lucide-react';
import {QUIZ_SECTIONS} from '../data/quizData';
import {SavedQuizStats, SectionId} from '../types/quiz';

interface WelcomeViewProps {
  savedStats: SavedQuizStats | null;
  onStartQuiz: (sectionId: SectionId | 'all') => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  savedStats,
  onStartQuiz,
}) => {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <section className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500 font-medium">
            <span>Педагогический колледж</span>
            <span aria-hidden="true">·</span>
            <span>20 вопросов</span>
            <span aria-hidden="true">·</span>
            <span>Без таймера</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-slate-900 leading-[1.15]">
            Викторина по русскому языку
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            Тренировочная викторина для еженедельных занятий. Отвечайте в
            удобном темпе: после каждого выбора сразу появится проверка и
            короткое правило.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onStartQuiz('all')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[52px] text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 active:scale-[0.99] rounded-xl transition-all cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Начать полный тест</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {savedStats && savedStats.completedRuns > 0 && (
            <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 tabular-nums">
              <span>
                Лучший результат:{' '}
                <strong className="font-semibold text-slate-900">
                  {savedStats.bestScore} из {savedStats.bestTotal}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span>
                Последняя попытка:{' '}
                <strong className="font-semibold text-slate-900">
                  {savedStats.lastScore} из {savedStats.lastTotal}
                </strong>
              </span>
            </div>
          )}
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900">
                Темы занятия
              </h2>
            </div>
            <span className="text-sm text-slate-500 tabular-nums">
              3 раздела
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {QUIZ_SECTIONS.map((section) => (
              <div
                key={section.id}
                className="py-4 first:pt-4 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {section.number}.
                    </span>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      {section.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed pl-6">
                    {section.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartQuiz(section.id)}
                  className="ml-6 sm:ml-0 self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-sm font-medium text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span>{section.questionCount} вопр.</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
