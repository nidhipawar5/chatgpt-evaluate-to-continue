import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import LoadingDots from './LoadingDots';

const EmptyState = ({ onPromptClick }) => (
  <div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0a] px-4">
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Greeting */}
      <h1 className="text-3xl font-semibold text-white mb-8 tracking-tight">
        What's on the agenda today?
      </h1>

      {/* Input area placeholder — visual only, real one is below */}
      {/* Starter prompt pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
        {[
          { icon: '✦', label: 'What did Einstein say about the definition of insanity?' },
          { icon: '✎', label: 'Help me write a cover letter for a PM role' },
          { icon: '⊕', label: "Is it better to pay off my student debt or invest in an index fund right now?" },
          { icon: '◈', label: 'Is drinking coffee every day good or bad for you?' },
        ].map(({ icon, label }) => (
          <button
            key={label}
            onClick={() => onPromptClick(label)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2a2a2a] text-sm text-[#aaa] hover:border-[#444] hover:text-white hover:bg-[#141414] active:scale-[0.97] cursor-pointer transition-all"
          >
            <span className="text-[#555] text-xs">{icon}</span>
            {label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

export default function ChatWindow({ messages, isLoading, onSelectOption, onFeedback, onPromptClick }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!messages.length && !isLoading) return <EmptyState onPromptClick={onPromptClick} />;

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0a]">
      <div className="max-w-3xl mx-auto pb-8 pt-2">
        {messages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg}
            onSelectOption={onSelectOption}
            onFeedback={onFeedback}
            isLoading={isLoading}
          />
        ))}
        {isLoading && <LoadingDots />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
