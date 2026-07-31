import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export function FriendCard({ user, onUnfriend }) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card dark:bg-surface-dark dark:border-white/10">
      <Link to={`/profile/${user.id}`} className="flex items-center gap-3">
        <Avatar src={user.avatar} name={user.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink hover:underline dark:text-ink-dark">
            {user.name}
          </p>
          {user.bio && (
            <p className="truncate text-sm text-ink/60 dark:text-ink-dark/60">{user.bio}</p>
          )}
        </div>
      </Link>

      <div className="mt-3 flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => navigate(`/chat/${user.id}`)}>
          Message
        </Button>
        <Button size="sm" variant="secondary" onClick={onUnfriend}>
          Unfriend
        </Button>
      </div>
    </div>
  );
}

export default FriendCard;
