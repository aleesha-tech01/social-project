import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

function truncate(text = '', max = 60) {
  return text.length > max ? `${text.slice(0, max).trim()}…` : text;
}

/**
 * actionType: 'add' | 'sent' | 'incoming'
 * mutualCount: optional number shown as "X mutual friends"
 */
export function FriendRequestCard({ user, actionType, mutualCount, onAdd, onAccept, onReject }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-card dark:bg-surface-dark dark:border-white/10">
      <Link to={`/profile/${user.id}`} className="shrink-0">
        <Avatar src={user.avatar} name={user.name} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={`/profile/${user.id}`}
          className="truncate font-semibold text-ink hover:underline dark:text-ink-dark"
        >
          {user.name}
        </Link>
        {user.bio && (
          <p className="truncate text-sm text-ink/60 dark:text-ink-dark/60">{truncate(user.bio)}</p>
        )}
        {typeof mutualCount === 'number' && (
          <p className="text-xs text-ink/40 dark:text-ink-dark/40">{mutualCount} mutual friends</p>
        )}
      </div>

      <div className="shrink-0">
        {actionType === 'add' && (
          <Button size="sm" onClick={onAdd}>
            Add friend
          </Button>
        )}
        {actionType === 'sent' && (
          <Button size="sm" variant="secondary" disabled>
            Request sent
          </Button>
        )}
        {actionType === 'incoming' && (
          <div className="flex gap-2">
            <Button size="sm" onClick={onAccept}>
              Accept
            </Button>
            <Button size="sm" variant="danger" onClick={onReject}>
              Reject
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default FriendRequestCard;
