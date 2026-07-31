import { useState, useEffect, useCallback } from 'react';
import storage, { generateId } from '../utils/storage';
import { getConversationId, getMessagesBetween, getConversationsFor, markConversationRead } from '../utils/chatHelpers';

/**
 * Messages + conversations for one currentUser, kept live across browser
 * tabs via the "storage" event (this is what makes chat feel real-time
 * without a backend).
 */
export function useChat(currentUserId) {
  const [messages, setMessages] = useState(() => storage.getMessages());

  const refresh = useCallback(() => {
    setMessages(storage.getMessages());
  }, []);

  useEffect(() => {
    function handleStorage(event) {
      // Another tab wrote to localStorage — if it touched messages, re-read.
      if (event.key === 'messages') {
        refresh();
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage); // cleanup!
  }, [refresh]);

  const sendMessage = useCallback(
    ({ receiverId, type = 'text', content, aiGenerated = false }) => {
      const message = {
        id: generateId('msg'),
        conversationId: getConversationId(currentUserId, receiverId),
        senderId: currentUserId,
        receiverId,
        type,
        content,
        timestamp: new Date().toISOString(),
        read: false,
        aiGenerated,
      };
      const next = [...storage.getMessages(), message];
      storage.setMessages(next);
      setMessages(next);
      return message;
    },
    [currentUserId]
  );

  const toggleReaction = useCallback(
    (messageId, emoji, userId) => {
      const next = storage.getMessages().map((m) => {
        if (m.id !== messageId) return m;
        const reactions = m.reactions || {};
        const users = reactions[emoji] || [];
        const already = users.includes(userId);
        const nextUsers = already ? users.filter((id) => id !== userId) : [...users, userId];
        const nextReactions = { ...reactions };
        if (nextUsers.length > 0) {
          nextReactions[emoji] = nextUsers;
        } else {
          delete nextReactions[emoji];
        }
        return { ...m, reactions: nextReactions };
      });
      storage.setMessages(next);
      setMessages(next);
    },
    []
  );

  const openConversation = useCallback(
    (friendId) => {
      markConversationRead(currentUserId, friendId);
      refresh();
    },
    [currentUserId, refresh]
  );

  const conversationWith = useCallback(
    (friendId) => getMessagesBetween(currentUserId, friendId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUserId, messages]
  );

  const conversations = getConversationsFor(currentUserId);

  return {
    messages,
    conversations,
    sendMessage,
    openConversation,
    conversationWith,
    toggleReaction,
    refresh,
  };
}

export default useChat;
