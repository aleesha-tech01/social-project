import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import clsx from 'clsx';
import storage from '../utils/storage';
import useAuth from '../hooks/useAuth';
import useFriends from '../hooks/useFriends';
import useChat from '../hooks/useChat';
import useAI from '../hooks/useAI';
import { formatRecentMessages } from '../utils/chatHelpers';
import Avatar from '../components/ui/Avatar';
import ConversationList from '../components/chat/ConversationList';
import MessageBubble from '../components/chat/MessageBubble';
import MessageInput from '../components/chat/MessageInput';
import AISuggestionChips from '../components/chat/AISuggestionChips';
import AIChatBanner from '../components/chat/AIChatBanner';
import TypingIndicator from '../components/chat/TypingIndicator';
import ChatSearchBar from '../components/chat/ChatSearchBar';

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

const PERSONALITIES = [
  { id: 'friendly', label: 'Friendly' },
  { id: 'professional', label: 'Professional' },
  { id: 'casual', label: 'Casual' },
  { id: 'funny', label: 'Funny' },
];

function isOnline(user) {
  if (!user?.lastSeen) return false;
  return Date.now() - new Date(user.lastSeen).getTime() < ONLINE_WINDOW_MS;
}

export function ChatPage() {
  const { userId: friendId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { areFriends, getFriendsOf } = useFriends();
  const { conversations, sendMessage, openConversation, conversationWith, toggleReaction } = useChat(
    currentUser.id
  );
  const { suggestChatReplies, generateAutoReply } = useAI();

  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [aiThinking, setAiThinking] = useState(false);
  const [toast, setToast] = useState('');
  const [pendingInputText, setPendingInputText] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const lastProcessedRef = useRef(null);
  const bottomRef = useRef(null);

  const friend = friendId ? storage.getUsers().find((u) => u.id === friendId) : null;
  const messages = friendId ? conversationWith(friendId) : [];
  const aiSettings = storage.getAiSettings();
  const myAiSettings = aiSettings[currentUser.id] || { aiChatEnabled: false, aiPersonality: 'friendly' };

  const visibleMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => m.type === 'text' && m.content.toLowerCase().includes(q));
  }, [messages, searchQuery]);

  // Guard: can only chat with friends.
  useEffect(() => {
    if (friendId && friend && !areFriends(currentUser.id, friendId)) {
      navigate('/friends', { state: { error: 'You can only chat with friends' } });
    }
  }, [friendId, friend, currentUser.id, areFriends, navigate]);

  // Reset search whenever the conversation changes.
  useEffect(() => {
    setSearchOpen(false);
    setSearchQuery('');
  }, [friendId]);

  // Mark conversation read + scroll to bottom whenever it opens or grows.
  useEffect(() => {
    if (!friendId) return;
    openConversation(friendId);
  }, [friendId, openConversation, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // React to a new incoming message from the friend: generate Mode 1 chips,
  // and Mode 2 auto-reply if the user has explicitly enabled it.
  useEffect(() => {
    if (!friendId || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.senderId !== friendId) return; // only react to the friend's messages
    if (lastProcessedRef.current === last.id) return;
    lastProcessedRef.current = last.id;

    const recent = formatRecentMessages(currentUser.id, friendId, 5);

    // Mode 1: suggestion chips (fail silently).
    suggestChatReplies({
      userName: currentUser.name,
      friendName: friend?.name || 'Friend',
      recentMessages: recent,
      personality: myAiSettings.aiPersonality,
    }).then(({ suggestions: s }) => setSuggestions(s));

    // Mode 2: auto-reply, only if explicitly enabled.
    if (myAiSettings.aiChatEnabled) {
      setAiThinking(true);
      const delay = 1000 + Math.random() * 1000;
      setTimeout(async () => {
        const { reply, error } = await generateAutoReply({
          userName: currentUser.name,
          friendName: friend?.name || 'Friend',
          recentMessages: recent,
          personality: myAiSettings.aiPersonality,
        });
        setAiThinking(false);
        if (error || !reply) {
          setToast('AI reply failed — please reply manually');
          setTimeout(() => setToast(''), 4000);
          return;
        }
        sendMessage({ receiverId: friendId, type: 'text', content: reply, aiGenerated: true });
      }, delay);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, friendId]);

  const setMyAiSettings = useCallback(
    (updates) => {
      const all = storage.getAiSettings();
      const next = { ...all, [currentUser.id]: { ...myAiSettings, ...updates } };
      storage.setAiSettings(next);
    },
    [currentUser.id, myAiSettings]
  );

  function handleSend({ type, content }) {
    setSuggestions([]);
    sendMessage({ receiverId: friendId, type, content });
  }

  const hasFriends = getFriendsOf(currentUser.id).length > 0;
  const personalityLabel = PERSONALITIES.find((p) => p.id === myAiSettings.aiPersonality)?.label || 'Friendly';

  return (
    <div className="mx-auto h-[calc(100vh-57px)] max-w-4xl">
      <div className="grid h-full grid-cols-1 sm:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside
          className={clsx(
            'overflow-y-auto border-r border-ink/10 dark:border-white/10',
            friendId && 'hidden sm:block'
          )}
        >
          <div className="border-b border-ink/10 px-4 py-3 dark:border-white/10">
            <h1 className="font-display text-lg font-semibold text-ink dark:text-ink-dark">Chats</h1>
          </div>
          <ConversationList conversations={conversations} activeFriendId={friendId} hasFriends={hasFriends} />
        </aside>

        {/* Right panel */}
        <section className={clsx('flex h-full flex-col', !friendId && 'hidden sm:flex')}>
          {!friend ? (
            <div className="flex flex-1 items-center justify-center text-sm text-ink/40 dark:text-ink-dark/40">
              Select a conversation to start chatting
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 dark:border-white/10">
                <button onClick={() => navigate('/chat')} className="sm:hidden text-ink/60 dark:text-ink-dark/60">
                  ←
                </button>
                <Link to={`/profile/${friend.id}`} className="relative shrink-0">
                  <Avatar src={friend.avatar} name={friend.name} size="sm" />
                  {isOnline(friend) && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-sage dark:border-surface-dark" />
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/profile/${friend.id}`}
                    className="truncate font-semibold text-ink hover:underline dark:text-ink-dark"
                  >
                    {friend.name}
                  </Link>
                  <p className="text-xs text-ink/40 dark:text-ink-dark/40">
                    {isOnline(friend) ? 'Online' : 'Offline'}
                    {myAiSettings.aiChatEnabled && ` · AI (${personalityLabel})`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSearchOpen((o) => !o)}
                  className="rounded-lg px-2 py-1.5 text-sm text-ink/60 hover:bg-ink/5 dark:text-ink-dark/60 dark:hover:bg-white/5"
                  aria-label="Search messages"
                >
                  🔍
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAiMenuOpen((o) => !o)}
                    className="rounded-lg px-2 py-1 text-sm text-ink/60 hover:bg-ink/5 dark:text-ink-dark/60 dark:hover:bg-white/5"
                  >
                    ✨ AI
                  </button>
                  {aiMenuOpen && (
                    <div className="absolute right-0 z-10 mt-1 w-56 rounded-xl border border-ink/10 bg-white p-1 shadow-pop dark:bg-surface-dark dark:border-white/10">
                      <button
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 dark:hover:bg-white/5"
                        onClick={() => {
                          setMyAiSettings({ aiChatEnabled: false });
                          setAiMenuOpen(false);
                        }}
                      >
                        Suggest replies only
                      </button>
                      <button
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 dark:hover:bg-white/5"
                        onClick={() => {
                          setMyAiSettings({ aiChatEnabled: true });
                          setAiMenuOpen(false);
                        }}
                      >
                        Let AI reply for me
                      </button>
                      <button
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 dark:hover:bg-white/5"
                        onClick={() => {
                          setMyAiSettings({ aiChatEnabled: false });
                          setAiMenuOpen(false);
                        }}
                      >
                        Turn off AI
                      </button>

                      <div className="my-1 border-t border-ink/10 dark:border-white/10" />
                      <p className="px-3 pt-1 pb-0.5 text-[11px] font-medium uppercase tracking-wide text-ink/40 dark:text-ink-dark/40">
                        AI personality
                      </p>
                      {PERSONALITIES.map((p) => (
                        <button
                          key={p.id}
                          className={clsx(
                            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 dark:hover:bg-white/5',
                            myAiSettings.aiPersonality === p.id && 'font-semibold text-brand-600'
                          )}
                          onClick={() => setMyAiSettings({ aiPersonality: p.id })}
                        >
                          {p.label}
                          {myAiSettings.aiPersonality === p.id && <span>✓</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {searchOpen && (
                <ChatSearchBar
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  matchCount={visibleMessages.length}
                  onClose={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                />
              )}

              {myAiSettings.aiChatEnabled && (
                <AIChatBanner onDisable={() => setMyAiSettings({ aiChatEnabled: false })} />
              )}

              {toast && (
                <div className="bg-coral-soft px-4 py-2 text-center text-xs font-medium text-coral">{toast}</div>
              )}

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {visibleMessages.length === 0 && searchQuery.trim() ? (
                  <div className="flex h-full items-center justify-center text-sm text-ink/40 dark:text-ink-dark/40">
                    No messages match "{searchQuery}"
                  </div>
                ) : (
                  visibleMessages.map((m, i) => {
                    const isLast = i === visibleMessages.length - 1;
                    return (
                      <div key={m.id} className="space-y-2">
                        <MessageBubble
                          message={m}
                          isOwn={m.senderId === currentUser.id}
                          friendAvatar={friend.avatar}
                          friendName={friend.name}
                          currentUserId={currentUser.id}
                          onToggleReaction={(messageId, emoji) => toggleReaction(messageId, emoji, currentUser.id)}
                          searchQuery={searchQuery.trim()}
                        />
                        {!searchQuery.trim() && isLast && m.senderId === friendId && suggestions.length > 0 && (
                          <AISuggestionChips
                            suggestions={suggestions}
                            onPick={(s) => setPendingInputText(s)}
                          />
                        )}
                      </div>
                    );
                  })
                )}
                {aiThinking && <TypingIndicator />}
                <div ref={bottomRef} />
              </div>

              <MessageInputWithPrefill
                key={pendingInputText}
                prefill={pendingInputText}
                onSend={handleSend}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

// Thin wrapper so a suggestion chip can prefill the (otherwise self-contained)
// MessageInput without lifting its whole text state up to ChatPage.
function MessageInputWithPrefill({ prefill, onSend }) {
  return <MessageInput initialText={prefill} onSend={onSend} />;
}

export default ChatPage;
