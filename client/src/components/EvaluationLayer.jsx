import { useState } from 'react';
import HowIGotHere from './HowIGotHere';
import FeedbackRow from './FeedbackRow';

const DIMENSION_LABELS = {
  correctness: { label: 'Accuracy', color: 'text-red-400', bg: 'bg-red-950/10' },
  completeness: { label: 'Completeness', color: 'text-orange-400', bg: 'bg-orange-950/10' },
  reasoning: { label: 'Reasoning', color: 'text-purple-400', bg: 'bg-purple-950/10' },
  usefulness: { label: 'Relevance', color: 'text-blue-400', bg: 'bg-blue-950/10' },
  uncertainty: { label: 'Uncertainty', color: 'text-amber-400', bg: 'bg-amber-950/10' },
};

export default function EvaluationLayer({ evaluation, messageId, onFeedback }) {
  const [howOpen, setHowOpen] = useState(false);
  const dim = DIMENSION_LABELS[evaluation.dimension] || DIMENSION_LABELS.uncertainty;

  return (
    <div className="mt-4 rounded-xl border border-amber-900/30 overflow-hidden bg-[#0F0A00]">
      {/* Header strip */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-amber-900/20 bg-amber-950/10">
        <svg className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span className="text-xs font-semibold text-amber-500/90 uppercase tracking-wider">
          Before you use this
        </span>
        {evaluation.dimension && (
          <span className={`ml-auto text-[10px] font-medium px-2 py-0.5 rounded-full border border-current/20 ${dim.color}`}>
            {dim.label}
          </span>
        )}
      </div>

      {/* Evaluation sentence */}
      <div className="px-4 pt-3 pb-2">
        <p className="text-sm text-amber-100/85 leading-relaxed">
          {evaluation.evaluationSentence}
        </p>

        {/* How I got here toggle */}
        <button
          onClick={() => setHowOpen(!howOpen)}
          className="mt-2.5 flex items-center gap-1 text-xs text-amber-600/60 hover:text-amber-500/90 transition-colors group"
          aria-expanded={howOpen}
        >
          <svg
            className={`w-3 h-3 transition-transform duration-150 ${howOpen ? 'rotate-90' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="group-hover:underline underline-offset-2">How I got here</span>
        </button>

        {howOpen && (
          <div className="mt-1">
            <HowIGotHere evaluation={evaluation} />
          </div>
        )}
      </div>

      {/* Feedback row */}
      <div className="px-4 py-2.5 border-t border-amber-900/20">
        <FeedbackRow feedback={evaluation.feedbackGiven} onFeedback={(f) => onFeedback(messageId, f)} />
      </div>
    </div>
  );
}
