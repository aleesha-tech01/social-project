import { Link } from 'react-router-dom';
import ConversationItem from './ConversationItem';

export function ConversationList({ conversations, activeFriendId, hasFriends }) {
  if (!hasFriends) {
    return (
      <div className="p-6 text-center text-sm text-ink/50 dark:text-ink-dark/50">
        You have no friends yet —{' '}
        <Link to="/people" className="font-medium text-brand-600 hover:underline">
          go to People
        </Link>{' '}
        to connect
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-ink/50 dark:text-ink-dark/50">
        No conversations yet. Say hi to a friend from{' '}
        <Link to="/friends" className="font-medium text-brand-600 hover:underline">
          Friends
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="divide-y divide-ink/5 dark:divide-white/5">
      {conversations.map((c) => (
        <ConversationItem key={c.conversationId} conversation={c} isActive={c.friend.id === activeFriendId} />
      ))}
    </div>
  );
}

export default ConversationList;
