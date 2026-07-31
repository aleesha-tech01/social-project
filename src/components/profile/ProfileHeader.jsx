import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/helpers';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export function ProfileHeader({ user, isOwner, relationship }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-card dark:bg-surface-dark dark:border-white/10">
      <div
        className="h-32 sm:h-44"
        style={
          user.coverImage
            ? { backgroundImage: `url(${user.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: 'linear-gradient(135deg, #2F4159 0%, #5B8C5A 55%, #E8A33D 100%)' }
        }
      />
      <div className="px-5 pb-5">
        <div className="-mt-10 flex items-end justify-between">
          <Avatar src={user.avatar} name={user.name} size="lg" className="ring-4 ring-white dark:ring-surface-dark" />

          {isOwner && (
            <Link to="/dashboard/settings">
              <Button variant="secondary" size="sm">Edit profile</Button>
            </Link>
          )}

          {relationship && (
            <div className="flex gap-2">
              {relationship.isFriend ? (
                <>
                  <Button size="sm" onClick={relationship.onMessage}>Message</Button>
                  <Button size="sm" variant="secondary" onClick={relationship.onUnfriend}>
                    Unfriend
                  </Button>
                </>
              ) : relationship.pendingRequest ? (
                relationship.pendingRequest.fromUserId === relationship.otherUser.id ? (
                  <>
                    <Button size="sm" onClick={() => relationship.onAccept(relationship.pendingRequest.id)}>
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => relationship.onReject(relationship.pendingRequest.id)}
                    >
                      Reject
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" disabled>
                    Request sent
                  </Button>
                )
              ) : (
                <Button size="sm" onClick={relationship.onAdd}>
                  Add friend
                </Button>
              )}
            </div>
          )}
        </div>

        <h1 className="mt-3 font-display text-xl font-semibold text-ink dark:text-ink-dark">
          {user.name}
        </h1>
        {user.bio && <p className="mt-1 text-sm text-ink/70 dark:text-ink-dark/70">{user.bio}</p>}

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/50 dark:text-ink-dark/50">
          {user.location && <span>📍 {user.location}</span>}
          <span>🗓 Joined {formatDate(user.joinedAt)}</span>
        </div>
      </div>
    </div>
  );
}

export default ProfileHeader;
