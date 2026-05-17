import { useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import { useChat } from './contexts/ChatContext';

export default function App() {
  const {
    conversations,
    currentConversationId,
    messages,
    isLoading,
    error,
    setError,
    loadConversations,
    loadConversation,
    newConversation,
    sendMessage,
    selectOption,
    submitFeedback,
    deleteConversation,
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSelect = (id) => {
    loadConversation(id);
    setSidebarOpen(false);
  };

  const handleNew = () => {
    newConversation();
    setSidebarOpen(false);
  };

  const handlePromptClick = (prompt) => {
    setInputValue(prompt);
    // Focus the textarea after the state update renders
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentId={currentConversationId}
        onSelect={handleSelect}
        onNew={handleNew}
        onDelete={deleteConversation}
        isOpen={sidebarOpen}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 h-full">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 bg-[#0a0a0a] flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#141414] transition-colors"
            aria-label="Open sidebar"
          >
            <svg className="w-5 h-5 text-[#ECECEC]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-[#ECECEC]">ChatGPT</span>
            <svg className="w-3.5 h-3.5 text-[#666]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <button
            onClick={handleNew}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#141414] transition-colors"
            aria-label="New chat"
          >
            <svg className="w-4 h-4 text-[#ECECEC]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </header>

        {/* Error banner */}
        {error && (
          <div className="flex items-center justify-between px-4 py-2 bg-red-950/30 border-b border-red-900/20 flex-shrink-0">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-300 transition-colors ml-4"
              aria-label="Dismiss error"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Desktop header with ChatGPT title */}
        <div className="hidden md:flex items-center justify-center h-12 flex-shrink-0 relative">
          <button className="flex items-center gap-1.5 text-[15px] font-semibold text-white hover:text-[#ccc] transition-colors">
            ChatGPT
            <svg className="w-3.5 h-3.5 text-[#666]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Chat messages area */}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          onSelectOption={selectOption}
          onFeedback={submitFeedback}
          onPromptClick={handlePromptClick}
        />

        {/* Input */}
        <InputBar
          onSend={sendMessage}
          isLoading={isLoading}
          value={inputValue}
          onChange={setInputValue}
          inputRef={inputRef}
        />
      </div>
    </div>
  );
}
