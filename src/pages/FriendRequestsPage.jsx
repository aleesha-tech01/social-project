import { useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import useAuth from '../hooks/useAuth';
import useFriends from '../hooks/useFriends';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';

export function FriendRequestsPage() {
  const { currentUser } = useAuth();
  const { getReceivedRequests, getSentRequests, acceptRequest, rejectRequest, cancelRequest } =
    useFriends();
  const [tab, setTab] = useState('received');
  const [, forceRefresh] = useState(0);

  function refresh() {
    forceRefresh((n) => n + 1);
  }

  const received = getReceivedRequests(currentUser.id);
  const sent = getSentRequests(currentUser.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-4 font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Friend requests
      </h1>

      <div className="mb-5 flex gap-2 border-b border-ink/10 dark:border-white/10">
        {['received', 'sent'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-4 py-2 text-sm font-medium capitalize -mb-px border-b-2 transition-colors',
              tab === t
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink/50 hover:text-ink dark:text-ink-dark/50'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'received' && (
        <div className="space-y-3">
          {received.length === 0 ? (
            <EmptyState message="No incoming friend requests" />
          ) : (
            received.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-card dark:bg-surface-dark dark:border-white/10"
              >
                <Link to={`/profile/${r.otherUser.id}`}>
                  <Avatar src={r.otherUser.avatar} name={r.otherUser.name} />
                </Link>
                <Link
                  to={`/profile/${r.otherUser.id}`}
                  className="flex-1 truncate font-semibold text-ink hover:underline dark:text-ink-dark"
                >
                  {r.otherUser.name}
                </Link>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      acceptRequest(r.id);
                      refresh();
                    }}
                  >
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      rejectRequest(r.id);
                      refresh();
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sent' && (
        <div className="space-y-3">
          {sent.length === 0 ? (
            <EmptyState message="You haven't sent any requests" />
          ) : (
            sent.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-card dark:bg-surface-dark dark:border-white/10"
              >
                <Link to={`/profile/${r.otherUser.id}`}>
                  <Avatar src={r.otherUser.avatar} name={r.otherUser.name} />
                </Link>
                <Link
                  to={`/profile/${r.otherUser.id}`}
                  className="flex-1 truncate font-semibold text-ink hover:underline dark:text-ink-dark"
                >
                  {r.otherUser.name}
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    cancelRequest(r.id);
                    refresh();
                  }}
                >
                  Cancel request
                </Button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center text-sm text-ink/50 dark:border-white/10 dark:text-ink-dark/50">
      {message}
    </div>
  );
}

export default FriendRequestsPage;
