import React, {useMemo, useState} from 'react';
import {
  CheckCircle2,
  Home,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {QUIZ_SECTIONS} from '../data/quizData';
import {AnswerRecord, QuizQuestion} from '../types/quiz';

interface ResultsViewProps {
  questions: QuizQuestion[];
  answers: Record<number, AnswerRecord>;
  onRestart: () => void;
  onGoHome: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  questions,
  answers,
  onRestart,
  onGoHome,
}) => {
  const [reviewFilter, setReviewFilter] = useState<'all' | 'mistakes'>('all');

  const totalCount = questions.length;
  const correctCount = useMemo(
    () =>
      questions.filter((q) => answers[q.id]?.isCorrect).length,
    [questions, answers]
  );
  const mistakesCount = totalCount - correctCount;
  const percentage = Math.round((correctCount / totalCount) * 100);

  const feedbackSummary = useMemo(() => {
    if (percentage >= 90) {
      return {
        title: 'Отличный результат!',
        subtitle:
          'Вы уверенно владеете темой и без труда справляетесь с заданиями.',
      };
    }
    if (percentage >= 70) {
      return {
        title: 'Хорошая подготовка!',
        subtitle:
          'Большинство правил усвоено. Посмотрите разбор ошибок ниже, чтобы закрепить материал.',
      };
    }
    if (percentage >= 50) {
      return {
        title: 'Неплохое начало!',
        subtitle:
          'Некоторые правила требуют повторения. Прочитайте объяснения и попробуйте ещё раз.',
      };
    }
    return {
      title: 'Нужно повторить правила',
      subtitle:
        'Изучите короткие подсказки в разборе ответов и пройдите викторину снова — без спешки.',
    };
  }, [percentage]);

  const sectionBreakdown = useMemo(() => {
    return QUIZ_SECTIONS.map((sec) => {
      const sectionQuestions = questions.filter((q) => q.sectionId === sec.id);
      if (sectionQuestions.length === 0) return null;
      const sectionCorrect = sectionQuestions.filter(
        (q) => answers[q.id]?.isCorrect
      ).length;
      return {
        section: sec,
        total: sectionQuestions.length,
        correct: sectionCorrect,
        percent: Math.round((sectionCorrect / sectionQuestions.length) * 100),
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [questions, answers]);

  const displayedQuestions = useMemo(() => {
    if (reviewFilter === 'mistakes') {
      return questions.filter((q) => !answers[q.id]?.isCorrect);
    }
    return questions;
  }, [questions, answers, reviewFilter]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Main Score Summary */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <p className="text-sm font-medium text-slate-500">
              Итог викторины · {percentage}% верных ответов
            </p>
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-5xl sm:text-6xl font-bold text-slate-900 tabular-nums">
                {correctCount} из {totalCount}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 pt-1">
              {feedbackSummary.title}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-lg">
              {feedbackSummary.subtitle}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onRestart}
                className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Пройти заново</span>
              </button>

              <button
                type="button"
                onClick={onGoHome}
                className="w-full sm:w-auto min-h-[50px] px-5 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-base font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>К списку тем</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-8 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Результаты по разделам
            </h2>
            <div className="space-y-4">
              {sectionBreakdown.map((item) => (
                <div key={item.section.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-700 truncate">
                      {item.section.number}. {item.section.shortTitle}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                      {item.correct} / {item.total}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.percent >= 70
                          ? 'bg-emerald-600'
                          : item.percent >= 40
                            ? 'bg-blue-700'
                            : 'bg-rose-600'
                      }`}
                      style={{width: `${item.percent}%`}}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Answer Review List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Разбор ответов</h2>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`px-3.5 py-2 min-h-[38px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                reviewFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Все ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('mistakes')}
              className={`px-3.5 py-2 min-h-[38px] text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                reviewFilter === 'mistakes'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ошибки ({mistakesCount})
            </button>
          </div>
        </div>

        {displayedQuestions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-600">
            Ошибок нет — все ответы в этом тесте верные!
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 shadow-sm">
            {displayedQuestions.map((q) => {
              const ans = answers[q.id];
              const isCorrect = ans?.isCorrect ?? false;
              const selectedText =
                ans !== undefined ? q.options[ans.selectedIndex] : '—';
              const correctText = q.options[q.correctIndex];
              const questionOrder =
                questions.findIndex((item) => item.id === q.id) + 1;

              return (
                <div key={q.id} className="p-5 sm:p-6 space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        Вопрос {questionOrder}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                        {q.prompt}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold shrink-0 ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Верно</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Ошибка</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="text-slate-600">
                      Ваш ответ:{' '}
                      <strong
                        className={
                          isCorrect ? 'text-emerald-800' : 'text-rose-800'
                        }
                      >
                        {selectedText}
                      </strong>
                    </span>
                    {!isCorrect && (
                      <span className="text-slate-600">
                        Правильно:{' '}
                        <strong className="text-emerald-800">
                          {correctText}
                        </strong>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
