import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  generateMainResponse,
  generateEvaluation,
  generateFollowUpResponse,
} from '../services/geminiService';

const ChatContext = createContext(null);

// ─── localStorage helpers ──────────────────────────────────────────────────────
const LS_KEY = 'signal_conversations';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(conversations) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(conversations));
  } catch {
    // storage full / disabled — silently ignore
  }
}

function makeId() {
  return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function makeMsgId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Boot: load conversations from localStorage ──
  const loadConversations = useCallback(() => {
    setConversations(loadFromStorage());
  }, []);

  // ── Load a specific conversation ──
  const loadConversation = useCallback(
    (id) => {
      const all = loadFromStorage();
      const conv = all.find((c) => c._id === id);
      if (!conv) return;
      setCurrentConversationId(id);
      setMessages(Array.isArray(conv.messages) ? conv.messages : []);
      setError(null);
    },
    []
  );

  // ── New conversation ──
  const newConversation = useCallback(() => {
    setCurrentConversationId(null);
    setMessages([]);
    setError(null);
  }, []);

  // ── Persist helper: update a conversation's messages in storage ──
  const persist = useCallback((convId, updatedMessages, title) => {
    setConversations((prev) => {
      const exists = prev.find((c) => c._id === convId);
      let next;
      if (exists) {
        next = prev.map((c) =>
          c._id === convId ? { ...c, messages: updatedMessages, title: title || c.title } : c
        );
      } else {
        next = [
          { _id: convId, title: title || 'New chat', messages: updatedMessages, createdAt: new Date().toISOString() },
          ...prev,
        ];
      }
      saveToStorage(next);
      return next;
    });
  }, []);

  // ── Send a message ──
  const sendMessage = useCallback(
    async (content) => {
      if (!content.trim()) return;

      const convId = currentConversationId || makeId();
      const userMsg = {
        _id: makeMsgId(),
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };

      // Optimistic: show user message immediately
      const messagesWithUser = [...messages, userMsg];
      setMessages(messagesWithUser);
      if (!currentConversationId) setCurrentConversationId(convId);
      setIsLoading(true);
      setError(null);

      try {
        // 1. Generate main AI response
        const aiText = await generateMainResponse(messagesWithUser);

        // 2. Generate evaluation in parallel (doesn't block rendering)
        const evaluation = await generateEvaluation(content, aiText);

        const assistantMsg = {
          _id: makeMsgId(),
          role: 'assistant',
          content: aiText,
          evaluation,
          createdAt: new Date().toISOString(),
        };

        const finalMessages = [...messagesWithUser, assistantMsg];
        setMessages(finalMessages);

        // Derive title from first user message (first 60 chars)
        const title = content.length > 60 ? content.slice(0, 57) + '…' : content;
        persist(convId, finalMessages, title);
      } catch (err) {
        const msg = err?.message || '';
        if (msg.includes('API_KEY') || msg.includes('API key')) {
          setError('Gemini API key missing or invalid. Set VITE_GEMINI_API_KEY and redeploy.');
        } else {
          setError('Failed to get a response. Check your API key and try again.');
        }
        // Remove optimistic user message on failure
        setMessages(messages);
      } finally {
        setIsLoading(false);
      }
    },
    [currentConversationId, messages, persist]
  );

  // ── Select a follow-up option ──
  const selectOption = useCallback(
    async (messageId, selectedOption) => {
      // Optimistic: mark option selected immediately
      const withOptimistic = messages.map((m) =>
        m._id === messageId
          ? { ...m, evaluation: { ...m.evaluation, selectedOption } }
          : m
      );
      setMessages(withOptimistic);
      setIsLoading(true);

      try {
        // Find the follow-up question from the evaluation
        const targetMsg = messages.find((m) => m._id === messageId);
        const followUpQuestion = targetMsg?.evaluation?.followUpQuestion || '';

        const aiText = await generateFollowUpResponse(
          withOptimistic,
          selectedOption,
          followUpQuestion
        );
        const evaluation = await generateEvaluation(selectedOption, aiText);

        const userFollowUp = {
          _id: makeMsgId(),
          role: 'user',
          content: selectedOption,
          isFollowUpResponse: true,
          createdAt: new Date().toISOString(),
        };
        const assistantMsg = {
          _id: makeMsgId(),
          role: 'assistant',
          content: aiText,
          evaluation,
          createdAt: new Date().toISOString(),
        };

        const finalMessages = [...withOptimistic, userFollowUp, assistantMsg];
        setMessages(finalMessages);
        if (currentConversationId) {
          persist(currentConversationId, finalMessages);
        }
      } catch (err) {
        setError(err?.message || 'Failed to process follow-up.');
        // Revert optimistic update
        setMessages(messages);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, currentConversationId, persist]
  );

  // ── Submit feedback (persisted locally) ──
  const submitFeedback = useCallback(
    (messageId, feedback) => {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m._id === messageId
            ? { ...m, evaluation: { ...m.evaluation, feedbackGiven: feedback } }
            : m
        );
        if (currentConversationId) persist(currentConversationId, updated);
        return updated;
      });
    },
    [currentConversationId, persist]
  );

  // ── Delete a conversation ──
  const deleteConversation = useCallback(
    (id) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c._id !== id);
        saveToStorage(next);
        return next;
      });
      if (currentConversationId === id) newConversation();
    },
    [currentConversationId, newConversation]
  );

  return (
    <ChatContext.Provider
      value={{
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
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within <ChatProvider>');
  return ctx;
}
