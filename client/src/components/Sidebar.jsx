import { useState } from 'react';
import ChatGPTLogo from './ChatGPTLogo';

function ConversationItem({ conv, isActive, onSelect, onDelete }) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div
      className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors relative text-sm ${
        isActive ? 'bg-[#1a1a1a]' : 'hover:bg-[#141414]'
      }`}
      onClick={onSelect}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <span className="flex-1 text-[#ececec] truncate leading-relaxed">{conv.title}</span>
      {showDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
          aria-label="Delete conversation"
        >
          <svg className="w-3 h-3 text-[#666]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function Sidebar({ conversations, currentId, onSelect, onNew, onDelete, isOpen }) {
  return (
    <>
      {/* Overlay on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-10 md:hidden"
          onClick={() => onNew()}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed md:relative z-20 flex flex-col h-screen w-[260px]
          bg-[#0a0a0a] text-[#ECECEC]
          transition-transform duration-200
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Top bar — logo + sidebar toggle icon */}
        <div className="flex items-center justify-between px-3 pt-3 pb-1 flex-shrink-0">
          {/* ChatGPT logo */}
          <div className="flex items-center gap-2 px-1">
            <ChatGPTLogo size={24} />
          </div>
          {/* Edit / new chat icon */}
          <button
            onClick={onNew}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1a1a1a] transition-colors"
            aria-label="New chat"
          >
            <svg className="w-4 h-4 text-[#8e8ea0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </div>

        {/* New chat button — pill highlight style */}
        <div className="px-2 pb-1 flex-shrink-0">
          <button
            onClick={onNew}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#ececec] bg-[#1a1a1a] hover:bg-[#212121] transition-colors"
          >
            <svg className="w-3.5 h-3.5 text-[#8e8ea0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[13px]">New chat</span>
          </button>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto px-2 pb-2 mt-2">
          {conversations.length > 0 && (
            <p className="px-2 py-1.5 text-[11px] font-semibold text-[#555] uppercase tracking-wider mb-1">
              Recents
            </p>
          )}
          {conversations.length === 0 ? (
            <p className="px-2 py-2 text-xs text-[#444]">No conversations yet</p>
          ) : (
            <div className="space-y-0.5">
              {conversations.map((conv) => (
                <ConversationItem
                  key={conv._id}
                  conv={conv}
                  isActive={conv._id === currentId}
                  onSelect={() => onSelect(conv._id)}
                  onDelete={() => onDelete(conv._id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Signal badge at bottom */}
        <div className="px-3 py-3 flex-shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-[#141414] transition-colors cursor-default">
            <div className="w-7 h-7 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#ececec]">Signal</p>
              <p className="text-[11px] text-[#444] leading-tight">Evaluate-to-Continue</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
