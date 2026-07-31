import { useState } from 'react';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import Modal from '../ui/Modal';

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢'];

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function highlight(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + query.length);
  const after = text.slice(idx + query.length);
  return (
    <>
      {before}
      <mark className="rounded bg-gold px-0.5 text-ink">{match}</mark>
      {after}
    </>
  );
}

export function MessageBubble({
  message,
  isOwn,
  friendAvatar,
  friendName,
  currentUserId,
  onToggleReaction,
  searchQuery = '',
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const reactions = message.reactions || {};
  const reactionEntries = Object.entries(reactions).filter(([, users]) => users.length > 0);

  return (
    <div
      className={clsx('group flex items-end gap-2', isOwn ? 'justify-end' : 'justify-start')}
      onMouseLeave={() => setPickerOpen(false)}
    >
      {!isOwn && <Avatar src={friendAvatar} name={friendName} size="sm" />}

      <div className={clsx('flex flex-col', isOwn ? 'items-end' : 'items-start')}>
        <div className="relative">
          {/* Hover emoji-reaction trigger */}
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className={clsx(
              'absolute top-1/2 -translate-y-1/2 hidden h-6 w-6 items-center justify-center rounded-full bg-white text-xs shadow-pop group-hover:flex dark:bg-surface-dark',
              isOwn ? '-left-7' : '-right-7'
            )}
            aria-label="React to message"
          >
            🙂
          </button>

          {pickerOpen && (
            <div
              className={clsx(
                'absolute z-10 -top-10 flex gap-1 rounded-full border border-ink/10 bg-white px-2 py-1 shadow-pop dark:bg-surface-dark dark:border-white/10',
                isOwn ? 'right-0' : 'left-0'
              )}
            >
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onToggleReaction?.(message.id, emoji);
                    setPickerOpen(false);
                  }}
                  className="rounded-full p-1 text-sm hover:bg-ink/5 dark:hover:bg-white/10"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <div
            className={clsx(
              'max-w-[70%] px-4 py-2 text-sm',
              isOwn
                ? 'ml-auto rounded-2xl rounded-br-sm bg-brand-600 text-white'
                : 'rounded-2xl rounded-bl-sm bg-slate2-soft text-ink dark:bg-white/10 dark:text-ink-dark'
            )}
          >
            {message.aiGenerated && (
              <span className="mr-1 text-xs" title="AI-generated message">✨</span>
            )}

            {message.type === 'text' && (
              <span className="whitespace-pre-line">{highlight(message.content, searchQuery)}</span>
            )}

            {message.type === 'image' && (
              <img
                src={message.content}
                alt=""
                onClick={() => setLightboxOpen(true)}
                className="max-h-56 cursor-pointer rounded-xl object-cover"
              />
            )}

            {message.type === 'video' && (
              <video src={message.content} controls className="max-h-56 rounded-xl" />
            )}
          </div>
        </div>

        {reactionEntries.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1 px-1">
            {reactionEntries.map(([emoji, users]) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onToggleReaction?.(message.id, emoji)}
                className={clsx(
                  'flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs',
                  users.includes(currentUserId)
                    ? 'border-brand-600 bg-brand-50 dark:bg-white/10'
                    : 'border-ink/10 bg-white dark:bg-surface-dark dark:border-white/10'
                )}
              >
                <span>{emoji}</span>
                <span className="text-ink/60 dark:text-ink-dark/60">{users.length}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-1 flex items-center gap-1 px-1 text-[11px] text-ink/40 dark:text-ink-dark/40">
          <span>{formatTime(message.timestamp)}</span>
          {isOwn && <span aria-label={message.read ? 'Read' : 'Delivered'}>{message.read ? '✓✓' : '✓'}</span>}
        </div>
      </div>

      {message.type === 'image' && (
        <Modal isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} title="Photo">
          <img src={message.content} alt="" className="max-h-[70vh] w-full rounded-xl object-contain" />
        </Modal>
      )}
    </div>
  );
}

export default MessageBubble;
