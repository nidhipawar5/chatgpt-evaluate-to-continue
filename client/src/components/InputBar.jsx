import { useEffect } from 'react';

export default function InputBar({ onSend, isLoading, value, onChange, inputRef }) {
  const ref = inputRef;

  // Auto-resize
  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = 'auto';
    ref.current.style.height = Math.min(ref.current.scrollHeight, 200) + 'px';
  }, [value]);

  const canSend = value.trim() && !isLoading;

  const submit = () => {
    if (!canSend) return;
    onSend(value.trim());
    onChange('');
    if (ref.current) ref.current.style.height = 'auto';
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="bg-[#0a0a0a] px-4 pb-5 pt-2">
      <div className="max-w-2xl mx-auto">
        {/* Pill-shaped input — matches new ChatGPT design */}
        <div className="flex items-center gap-2 bg-[#1a1a1a] rounded-full border border-[#2a2a2a] px-4 py-2.5 focus-within:border-[#3a3a3a] transition-colors shadow-md">

          {/* + icon left */}
          <button
            className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#252525] transition-colors"
            aria-label="Attach"
            tabIndex={-1}
            type="button"
          >
            <svg className="w-4 h-4 text-[#888]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>

          {/* Text input */}
          <textarea
            ref={ref}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={isLoading}
            placeholder="Ask anything"
            className="flex-1 bg-transparent text-[#ececec] placeholder-[#555] text-[15px] leading-6 outline-none resize-none max-h-48 overflow-y-auto disabled:opacity-60 py-0.5"
            aria-label="Message input"
          />

          {/* Mic icon */}
          <button
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#252525] transition-colors"
            aria-label="Voice input"
            tabIndex={-1}
            type="button"
          >
            <svg className="w-4 h-4 text-[#888]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
            </svg>
          </button>

          {/* Waveform / send button — dark circle, matches image */}
          <button
            onClick={submit}
            disabled={!canSend && !isLoading}
            aria-label="Send message"
            type="button"
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all bg-[#2e2e2e] hover:bg-[#3a3a3a] border border-[#404040]"
          >
            {isLoading ? (
              <svg className="w-3.5 h-3.5 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : canSend ? (
              /* Arrow up when there's text */
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            ) : (
              /* Waveform bars when idle */
              <svg className="w-4 h-4 text-[#666]" viewBox="0 0 24 24" fill="currentColor">
                <rect x="2" y="9" width="2" height="6" rx="1" />
                <rect x="6" y="6" width="2" height="12" rx="1" />
                <rect x="10" y="4" width="2" height="16" rx="1" />
                <rect x="14" y="6" width="2" height="12" rx="1" />
                <rect x="18" y="9" width="2" height="6" rx="1" />
              </svg>
            )}
          </button>
        </div>

        <p className="text-center text-[11px] text-[#2a2a2a] mt-2.5">
          Evaluate prototype — evaluates every response before you act on it
        </p>
      </div>
    </div>
  );
}
