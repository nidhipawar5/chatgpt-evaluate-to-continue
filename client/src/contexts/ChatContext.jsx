import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.getConversations();
      setConversations(Array.isArray(data) ? data : []);
    } catch {
      // silent — sidebar just shows empty
    }
  }, []);

  const loadConversation = useCallback(async (id) => {
    try {
      setIsLoading(true);
      setError(null);
      const { data } = await api.getConversation(id);
      setCurrentConversationId(id);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch {
      setError('Failed to load conversation.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const newConversation = useCallback(() => {
    setCurrentConversationId(null);
    setMessages([]);
    setError(null);
  }, []);

  const sendMessage = useCallback(
    async (content) => {
      if (!content.trim()) return;
      const tempId = `temp_${Date.now()}`;
      const tempUserMsg = { _id: tempId, role: 'user', content, createdAt: new Date().toISOString() };
      setMessages((prev) => [...prev, tempUserMsg]);
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await api.sendMessage(currentConversationId, content);
        const userMsg = data?.userMessage;
        const assistantMsg = data?.assistantMessage;
        const conversation = data?.conversation;
        if (userMsg && assistantMsg) {
          setMessages((prev) =>
            prev.filter((m) => m._id !== tempId).concat([userMsg, assistantMsg])
          );
        }
        if (conversation?.isNew) {
          setCurrentConversationId(conversation._id);
          setConversations((prev) => [conversation, ...prev]);
        } else if (conversation) {
          setConversations((prev) =>
            prev.map((c) => (c._id === conversation._id ? conversation : c))
          );
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to send. Check your API key and server.');
        setMessages((prev) => prev.filter((m) => m._id !== tempId));
      } finally {
        setIsLoading(false);
      }
    },
    [currentConversationId]
  );

  const selectOption = useCallback(async (messageId, selectedOption) => {
    // Optimistic: mark option selected so buttons disappear immediately
    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId ? { ...m, evaluation: { ...m.evaluation, selectedOption } } : m
      )
    );
    setIsLoading(true);
    try {
      const { data } = await api.handleFollowUp(messageId, selectedOption);
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process follow-up.');
      // Revert the optimistic update
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, evaluation: { ...m.evaluation, selectedOption: null } } : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submitFeedback = useCallback(async (messageId, feedback) => {
    // Optimistic update
    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId ? { ...m, evaluation: { ...m.evaluation, feedbackGiven: feedback } } : m
      )
    );
    try {
      await api.submitFeedback(messageId, feedback);
    } catch {
      // Silently revert
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, evaluation: { ...m.evaluation, feedbackGiven: null } } : m
        )
      );
    }
  }, []);

  const deleteConversation = useCallback(
    async (id) => {
      try {
        await api.deleteConversation(id);
        setConversations((prev) => prev.filter((c) => c._id !== id));
        if (currentConversationId === id) newConversation();
      } catch {
        setError('Failed to delete conversation.');
      }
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
