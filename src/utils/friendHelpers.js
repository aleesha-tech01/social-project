import storage from './storage';

/** True if userId1 and userId2 have an accepted friend request between them. */
export function areFriends(userId1, userId2) {
  const requests = storage.getFriendRequests();
  return requests.some(
    (r) =>
      r.status === 'accepted' &&
      ((r.fromUserId === userId1 && r.toUserId === userId2) ||
        (r.fromUserId === userId2 && r.toUserId === userId1))
  );
}

/** The pending request between two users, in either direction, or null. */
export function getPendingRequestBetween(userId1, userId2) {
  const requests = storage.getFriendRequests();
  return (
    requests.find(
      (r) =>
        r.status === 'pending' &&
        ((r.fromUserId === userId1 && r.toUserId === userId2) ||
          (r.fromUserId === userId2 && r.toUserId === userId1))
    ) || null
  );
}

/** Returns the full user objects for every accepted friend of userId. */
export function getFriendsOf(userId) {
  const requests = storage.getFriendRequests();
  const users = storage.getUsers();
  const friendIds = requests
    .filter((r) => r.status === 'accepted' && (r.fromUserId === userId || r.toUserId === userId))
    .map((r) => (r.fromUserId === userId ? r.toUserId : r.fromUserId));
  return users.filter((u) => friendIds.includes(u.id));
}

/** Count of friends userA and userB have in common. */
export function getMutualFriendsCount(userIdA, userIdB) {
  const friendsA = new Set(getFriendsOf(userIdA).map((u) => u.id));
  const friendsB = getFriendsOf(userIdB);
  return friendsB.filter((u) => friendsA.has(u.id)).length;
}

/** Everyone who is not the current user and not already an accepted friend,
 *  ordered: (1) sent current user a request, (2) no connection, (3) current
 *  user already sent them a request. */
export function getPeopleSuggestions(currentUserId) {
  const users = storage.getUsers().filter((u) => u.id !== currentUserId);
  const requests = storage.getFriendRequests();

  function relationshipRank(otherId) {
    const req = requests.find(
      (r) =>
        r.status === 'pending' &&
        ((r.fromUserId === currentUserId && r.toUserId === otherId) ||
          (r.fromUserId === otherId && r.toUserId === currentUserId))
    );
    if (req && req.fromUserId === otherId) return 0; // they requested us -> Accept/Reject
    if (!req) return 1; // no connection -> Add Friend
    return 2; // we requested them -> Request Sent
  }

  return users
    .filter((u) => !areFriends(currentUserId, u.id))
    .map((u) => ({ user: u, rank: relationshipRank(u.id) }))
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.user);
}

/** Count of pending requests sent TO this user (for the navbar badge). */
export function getPendingReceivedCount(userId) {
  return storage.getFriendRequests().filter((r) => r.status === 'pending' && r.toUserId === userId)
    .length;
}
