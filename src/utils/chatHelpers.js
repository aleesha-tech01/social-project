import storage from './storage';

/** Deterministic conversation id: same both ways regardless of who opens it. */
export function getConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
}

/** All messages between two users, oldest first. */
export function getMessagesBetween(userId1, userId2) {
  const conversationId = getConversationId(userId1, userId2);
  return storage
    .getMessages()
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

/** Every conversation the user is part of, newest message first, with the
 *  friend's user object, the last message, and an unread count attached. */
export function getConversationsFor(userId) {
  const allMessages = storage.getMessages();
  const users = storage.getUsers();

  const byConversation = new Map();
  for (const m of allMessages) {
    if (m.senderId !== userId && m.receiverId !== userId) continue;
    const existing = byConversation.get(m.conversationId);
    if (!existing || new Date(m.timestamp) > new Date(existing.timestamp)) {
      byConversation.set(m.conversationId, m);
    }
  }

  const conversations = [];
  for (const [conversationId, lastMessage] of byConversation.entries()) {
    const friendId = lastMessage.senderId === userId ? lastMessage.receiverId : lastMessage.senderId;
    const friend = users.find((u) => u.id === friendId);
    if (!friend) continue;
    const unreadCount = allMessages.filter(
      (m) => m.conversationId === conversationId && m.receiverId === userId && !m.read
    ).length;
    conversations.push({ conversationId, friend, lastMessage, unreadCount });
  }

  return conversations.sort(
    (a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp)
  );
}

/** Total unread messages across every conversation (for the navbar badge). */
export function getTotalUnreadCount(userId) {
  return storage
    .getMessages()
    .filter((m) => m.receiverId === userId && !m.read).length;
}

/** Mark every message in a conversation addressed to userId as read. */
export function markConversationRead(userId, friendId) {
  const conversationId = getConversationId(userId, friendId);
  const next = storage.getMessages().map((m) =>
    m.conversationId === conversationId && m.receiverId === userId ? { ...m, read: true } : m
  );
  storage.setMessages(next);
}

/** The last N messages of a conversation, formatted as "Name: text" lines,
 *  used as context for AI prompts. Media messages are described, not embedded. */
export function formatRecentMessages(userId1, userId2, count = 5) {
  const users = storage.getUsers();
  const messages = getMessagesBetween(userId1, userId2).slice(-count);
  return messages
    .map((m) => {
      const sender = users.find((u) => u.id === m.senderId);
      const label = sender?.name || 'Unknown';
      const text = m.type === 'text' ? m.content : `[sent a ${m.type}]`;
      return `${label}: ${text}`;
    })
    .join('\n');
}
