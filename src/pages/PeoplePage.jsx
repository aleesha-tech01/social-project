import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import useFriends from '../hooks/useFriends';
import FriendRequestCard from '../components/friends/FriendRequestCard';

export function PeoplePage() {
  const { currentUser } = useAuth();
  const {
    getPeopleSuggestions,
    getPendingRequestBetween,
    getMutualFriendsCount,
    sendRequest,
    acceptRequest,
    rejectRequest,
  } = useFriends();
  const [, forceRefresh] = useState(0);

  const people = getPeopleSuggestions(currentUser.id);

  function refresh() {
    forceRefresh((n) => n + 1);
  }

  function actionTypeFor(personId) {
    const req = getPendingRequestBetween(currentUser.id, personId);
    if (!req) return 'add';
    return req.fromUserId === personId ? 'incoming' : 'sent';
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        People you may know
      </h1>
      <p className="mb-6 text-sm text-ink/50 dark:text-ink-dark/50">
        Connect with people on SocialApp.
      </p>

      {people.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center text-sm text-ink/50 dark:border-white/10 dark:text-ink-dark/50">
          No suggestions right now — you're connected with everyone!
        </div>
      ) : (
        <div className="space-y-3">
          {people.map((person) => {
            const actionType = actionTypeFor(person.id);
            const req = getPendingRequestBetween(currentUser.id, person.id);
            return (
              <FriendRequestCard
                key={person.id}
                user={person}
                actionType={actionType}
                mutualCount={getMutualFriendsCount(currentUser.id, person.id)}
                onAdd={() => {
                  sendRequest(currentUser.id, person.id);
                  refresh();
                }}
                onAccept={() => {
                  acceptRequest(req.id);
                  refresh();
                }}
                onReject={() => {
                  rejectRequest(req.id);
                  refresh();
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PeoplePage;
