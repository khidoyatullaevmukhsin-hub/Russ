import React, {useEffect, useMemo} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {QUIZ_SECTIONS} from '../data/quizData';
import {AnswerRecord, QuizQuestion} from '../types/quiz';

interface QuizViewProps {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: Record<number, AnswerRecord>;
  onSelectAnswer: (questionId: number, selectedIndex: number) => void;
  onNext: () => void;
  onRestart: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  currentIndex,
  answers,
  onSelectAnswer,
  onNext,
  onRestart,
}) => {
  const question = questions[currentIndex];
  const currentAnswer = answers[question.id];
  const isAnswered = Boolean(currentAnswer);
  const totalCount = questions.length;
  const isLastQuestion = currentIndex === totalCount - 1;

  const section = useMemo(
    () => QUIZ_SECTIONS.find((s) => s.id === question.sectionId),
    [question.sectionId]
  );

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;
  const progressPercent = Math.round(((currentIndex + (isAnswered ? 1 : 0)) / totalCount) * 100);

  // Keyboard shortcuts: 1-4 to select option, Enter/Space to advance when answered
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (!isAnswered) {
        const keyNumber = Number(event.key);
        if (
          Number.isInteger(keyNumber) &&
          keyNumber >= 1 &&
          keyNumber <= question.options.length
        ) {
          event.preventDefault();
          onSelectAnswer(question.id, keyNumber - 1);
        }
      } else if (event.key === 'Enter') {
        event.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, question.id, question.options.length, onSelectAnswer, onNext]);

  const sectionsInRun = useMemo(() => {
    return QUIZ_SECTIONS.map((sec) => ({
      section: sec,
      items: questions
        .map((q, idx) => ({question: q, index: idx}))
        .filter((entry) => entry.question.sectionId === sec.id),
    })).filter((group) => group.items.length > 0);
  }, [questions]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 lg:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 space-y-5">
          {/* Progress header — unboxed metadata + slim progress track */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-600 font-medium">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  Вопрос {currentIndex + 1} из {totalCount}
                </span>
                {section && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>
                      Раздел {section.number}. {section.shortTitle}
                    </span>
                  </>
                )}
              </div>

              <span className="text-sm text-slate-500 font-mono tabular-nums">
                Верно: {correctCount}
              </span>
            </div>

            <div
              className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Прогресс викторины"
            >
              <div
                className="h-full bg-blue-700 rounded-full transition-all duration-300 ease-out"
                style={{width: `${progressPercent}%`}}
              />
            </div>
          </div>

          {/* Active Question Card */}
          <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 leading-snug">
                {question.prompt}
              </h1>
              {question.hint && (
                <p className="text-base text-slate-500 font-medium">
                  {question.hint}
                </p>
              )}
            </div>

            <div className="mt-6 space-y-3" role="group" aria-label="Варианты ответа">
              {question.options.map((option, idx) => {
                const isSelected = currentAnswer?.selectedIndex === idx;
                const isCorrectOption = question.correctIndex === idx;

                let buttonStyle =
                  'bg-slate-50/90 border-slate-200 text-slate-900 hover:bg-blue-50/60 hover:border-blue-300 active:scale-[0.99]';
                let statusBadge: React.ReactNode = null;

                if (isAnswered) {
                  if (isCorrectOption) {
                    buttonStyle =
                      'bg-emerald-50 border-emerald-500 text-emerald-950';
                    statusBadge = (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                        <span>Верно</span>
                      </span>
                    );
                  } else if (isSelected && !isCorrectOption) {
                    buttonStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                    statusBadge = (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 shrink-0">
                        <XCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
                        <span>Неверно</span>
                      </span>
                    );
                  } else {
                    buttonStyle =
                      'bg-white border-slate-200 text-slate-400 opacity-70';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => onSelectAnswer(question.id, idx)}
                    className={`w-full min-h-[58px] px-4 sm:px-5 py-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-4 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${buttonStyle} ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-semibold shrink-0 border ${
                          isAnswered && isCorrectOption
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : isAnswered && isSelected && !isCorrectOption
                              ? 'bg-rose-100 border-rose-300 text-rose-900'
                              : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-lg sm:text-xl font-medium leading-snug">
                        {option}
                      </span>
                    </span>

                    {statusBadge}
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback + Short Explanation */}
            {isAnswered && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-6 rounded-xl p-4 sm:p-5 border ${
                  currentAnswer.isCorrect
                    ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50/75 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-base mb-1.5">
                  {currentAnswer.isCorrect ? (
                    <>
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-700 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Правильно!</span>
                    </>
                  ) : (
                    <>
                      <XCircle
                        className="w-5 h-5 text-rose-700 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        Правильный ответ:{' '}
                        {question.options[question.correctIndex]}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-slate-800">
                  {question.explanation}
                </p>
              </div>
            )}
          </article>

          {/* Bottom Primary Thumb Action */}
          <div className="pt-1">
            {isAnswered ? (
              <button
                type="button"
                onClick={onNext}
                className="w-full min-h-[54px] px-6 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>
                  {isLastQuestion ? 'Показать результат' : 'Следующий вопрос'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            ) : (
              <p className="text-center text-sm text-slate-500 py-3">
                Выберите один из вариантов выше — таймера нет
              </p>
            )}
          </div>
        </section>

        {/* Desktop Sidebar: Question Map across Sections */}
        <aside className="hidden lg:block lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Ход викторины
            </h2>
            <span className="text-sm font-mono text-slate-500 tabular-nums">
              {answeredCount} / {totalCount}
            </span>
          </div>

          <div className="space-y-5">
            {sectionsInRun.map((group) => (
              <div key={group.section.id} className="space-y-2.5">
                <div className="text-xs font-medium text-slate-500">
                  {group.section.number}. {group.section.shortTitle}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {group.items.map(({question: q, index}) => {
                    const ans = answers[q.id];
                    const isCurrent = index === currentIndex;

                    let tileClass =
                      'bg-slate-50 border-slate-200 text-slate-500';
                    if (ans) {
                      tileClass = ans.isCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800';
                    }
                    if (isCurrent) {
                      tileClass += ' ring-2 ring-blue-700 ring-offset-1 font-bold text-slate-900';
                    }

                    return (
                      <div
                        key={q.id}
                        aria-label={`Вопрос ${index + 1}${
                          ans
                            ? ans.isCorrect
                              ? ': верно'
                              : ': неверно'
                            : isCurrent
                              ? ': текущий'
                              : ''
                        }`}
                        className={`h-8 rounded-lg border flex items-center justify-center font-mono text-xs tabular-nums transition-colors ${tileClass}`}
                      >
                        {index + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Начать заново</span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};
