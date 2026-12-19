import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { VIVA_QUESTIONS } from '../data/labContent';

export const VivaView: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);

  const current = VIVA_QUESTIONS[currentIndex];
  const isRevealed = revealedIds.includes(current.id);

  const toggleAnswer = (id: number) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Viva Voce Practice</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            15 core oral examination questions covering working principles, discharge, slip,
            efficiency, and applications.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-600 tabular-nums">
          Question <span className="font-bold text-navy-900">{currentIndex + 1}</span> /{' '}
          {VIVA_QUESTIONS.length}
        </div>
      </div>

      {/* Main question card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-medium text-teal-700">
            Question {current.id} <span aria-hidden="true">·</span> {current.topic}
          </div>
          <h3 className="text-xl font-bold text-navy-900 leading-snug">{current.question}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleAnswer(current.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
          >
            {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {isRevealed ? 'Hide Answer' : 'Show Answer'}
          </button>
        </div>

        {isRevealed && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm leading-relaxed text-slate-800">
            {current.answer}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Question
          </button>
          <button
            type="button"
            disabled={currentIndex === VIVA_QUESTIONS.length - 1}
            onClick={() => setCurrentIndex((i) => Math.min(VIVA_QUESTIONS.length - 1, i + 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next Question
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question index */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="text-xs font-semibold text-navy-900 mb-3">Jump to Question</div>
        <div className="flex flex-wrap gap-2">
          {VIVA_QUESTIONS.map((q, idx) => {
            const active = idx === currentIndex;
            const seen = revealedIds.includes(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white border-navy-900'
                    : seen
                      ? 'bg-teal-50 text-teal-800 border-teal-300'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
