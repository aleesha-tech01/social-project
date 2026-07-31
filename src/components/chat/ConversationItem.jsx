import { Link } from 'react-router-dom';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import { formatRelativeTime } from '../../utils/helpers';

function preview(message) {
  if (message.type === 'text') {
    return message.content.length > 40 ? `${message.content.slice(0, 40)}…` : message.content;
  }
  return message.type === 'image' ? '📷 Photo' : '🎬 Video';
}

export function ConversationItem({ conversation, isActive }) {
  const { friend, lastMessage, unreadCount } = conversation;

  return (
    <Link
      to={`/chat/${friend.id}`}
      className={clsx(
        'flex items-center gap-3 border-l-4 px-3 py-3 transition-colors',
        isActive
          ? 'border-brand-600 bg-brand-50 dark:bg-white/5'
          : 'border-transparent hover:bg-ink/5 dark:hover:bg-white/5'
      )}
    >
      <Avatar src={friend.avatar} name={friend.name} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">{friend.name}</p>
          <span className="shrink-0 text-xs text-ink/40 dark:text-ink-dark/40">
            {formatRelativeTime(lastMessage.timestamp)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-ink/50 dark:text-ink-dark/50">{preview(lastMessage)}</p>
          {unreadCount > 0 && (
            <span className="shrink-0 min-w-[1.25rem] rounded-full bg-brand-600 px-2 py-0.5 text-center text-xs font-bold text-white">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ConversationItem;
