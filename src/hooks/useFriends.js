import { useState, useCallback } from 'react';
import storage, { generateId } from '../utils/storage';
import {
  areFriends,
  getPendingRequestBetween,
  getFriendsOf,
  getPeopleSuggestions,
  getPendingReceivedCount,
  getMutualFriendsCount,
} from '../utils/friendHelpers';

/**
 * All friend-request reads/writes in one place. Keeps a `version` counter
 * so components using this hook re-render right after a mutation.
 */
export function useFriends() {
  const [, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const sendRequest = useCallback(
    (fromUserId, toUserId) => {
      const requests = storage.getFriendRequests();
      const already = requests.find(
        (r) =>
          (r.fromUserId === fromUserId && r.toUserId === toUserId) ||
          (r.fromUserId === toUserId && r.toUserId === fromUserId)
      );
      if (already) return already;

      const request = {
        id: generateId('req'),
        fromUserId,
        toUserId,
        status: 'pending',
        sentAt: new Date().toISOString(),
        respondedAt: null,
      };
      storage.setFriendRequests([...requests, request]);
      bump();
      return request;
    },
    [bump]
  );

  const acceptRequest = useCallback(
    (requestId) => {
      const next = storage.getFriendRequests().map((r) =>
        r.id === requestId ? { ...r, status: 'accepted', respondedAt: new Date().toISOString() } : r
      );
      storage.setFriendRequests(next);
      bump();
    },
    [bump]
  );

  const rejectRequest = useCallback(
    (requestId) => {
      const next = storage.getFriendRequests().map((r) =>
        r.id === requestId ? { ...r, status: 'rejected', respondedAt: new Date().toISOString() } : r
      );
      storage.setFriendRequests(next);
      bump();
    },
    [bump]
  );

  const cancelRequest = useCallback(
    (requestId) => {
      storage.setFriendRequests(storage.getFriendRequests().filter((r) => r.id !== requestId));
      bump();
    },
    [bump]
  );

  const unfriend = useCallback(
    (userId1, userId2) => {
      const next = storage.getFriendRequests().filter(
        (r) =>
          !(
            r.status === 'accepted' &&
            ((r.fromUserId === userId1 && r.toUserId === userId2) ||
              (r.fromUserId === userId2 && r.toUserId === userId1))
          )
      );
      storage.setFriendRequests(next);
      bump();
    },
    [bump]
  );

  const getReceivedRequests = useCallback((userId) => {
    const users = storage.getUsers();
    return storage
      .getFriendRequests()
      .filter((r) => r.status === 'pending' && r.toUserId === userId)
      .map((r) => ({ ...r, otherUser: users.find((u) => u.id === r.fromUserId) }))
      .filter((r) => r.otherUser);
  }, []);

  const getSentRequests = useCallback((userId) => {
    const users = storage.getUsers();
    return storage
      .getFriendRequests()
      .filter((r) => r.status === 'pending' && r.fromUserId === userId)
      .map((r) => ({ ...r, otherUser: users.find((u) => u.id === r.toUserId) }))
      .filter((r) => r.otherUser);
  }, []);

  return {
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    unfriend,
    getReceivedRequests,
    getSentRequests,
    areFriends,
    getPendingRequestBetween,
    getFriendsOf,
    getPeopleSuggestions,
    getPendingReceivedCount,
    getMutualFriendsCount,
  };
}

export default useFriends;
