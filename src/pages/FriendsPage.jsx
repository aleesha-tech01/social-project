import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFriends from '../hooks/useFriends';
import FriendCard from '../components/friends/FriendCard';

export function FriendsPage() {
  const { currentUser } = useAuth();
  const { getFriendsOf, unfriend } = useFriends();
  const [, forceRefresh] = useState(0);
  const location = useLocation();

  const friends = getFriendsOf(currentUser.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      {location.state?.error && (
        <div className="mb-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm text-coral">
          {location.state.error}
        </div>
      )}
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Friends
      </h1>
      <p className="mb-6 text-sm text-ink/50 dark:text-ink-dark/50">
        {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
      </p>

      {friends.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center text-sm text-ink/50 dark:border-white/10 dark:text-ink-dark/50">
          No friends yet — go to{' '}
          <Link to="/people" className="font-medium text-brand-600 hover:underline">
            People
          </Link>{' '}
          to connect
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {friends.map((friend) => (
            <FriendCard
              key={friend.id}
              user={friend}
              onUnfriend={() => {
                unfriend(currentUser.id, friend.id);
                forceRefresh((n) => n + 1);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default FriendsPage;
