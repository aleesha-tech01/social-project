import { useState } from 'react';
import { Link } from 'react-router-dom';
import storage from '../../utils/storage';
import { formatRelativeTime } from '../../utils/helpers';
import useAuth from '../../hooks/useAuth';
import usePosts from '../../hooks/usePosts';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import AICommentSuggest from '../ai/AICommentSuggest';

function CommentRow({ comment, canDelete, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const author = storage.getUsers().find((u) => u.id === comment.authorId);

  return (
    <div className="flex gap-3 py-3">
      <Link to={`/profile/${comment.authorId}`} className="shrink-0">
        <Avatar src={author?.avatar} name={author?.name || 'Unknown'} size="sm" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="rounded-xl bg-paper px-3 py-2 dark:bg-white/5">
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/profile/${comment.authorId}`}
              className="text-sm font-semibold text-ink hover:underline dark:text-ink-dark"
            >
              {author?.name || 'Unknown user'}
            </Link>
            <span className="text-xs text-ink/40 dark:text-ink-dark/40">
              {formatRelativeTime(comment.createdAt)}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-ink/90 dark:text-ink-dark/90">{comment.text}</p>
        </div>

        {canDelete && (
          <div className="mt-1 pl-1">
            {confirming ? (
              <span className="text-xs text-ink/60 dark:text-ink-dark/60">
                Are you sure?{' '}
                <button className="font-medium text-coral hover:underline" onClick={onDelete}>
                  Yes
                </button>{' '}
                /{' '}
                <button className="font-medium hover:underline" onClick={() => setConfirming(false)}>
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="text-xs text-ink/40 hover:text-coral dark:text-ink-dark/40"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function CommentSection({ postId, postDescription }) {
  const { currentUser, isAuthenticated } = useAuth();
  const { getComments, addComment, deleteComment } = usePosts();
  const [text, setText] = useState('');
  const [, forceRefresh] = useState(0);

  const comments = getComments(postId);

  function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    addComment(postId, currentUser.id, trimmed);
    setText('');
    forceRefresh((n) => n + 1);
  }

  function handleDelete(commentId) {
    deleteComment(commentId);
    forceRefresh((n) => n + 1);
  }

  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-semibold text-ink dark:text-ink-dark">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h2>

      <div className="divide-y divide-ink/5 dark:divide-white/5">
        {comments.map((c) => (
          <CommentRow
            key={c.id}
            comment={c}
            canDelete={isAuthenticated && c.authorId === currentUser.id}
            onDelete={() => handleDelete(c.id)}
          />
        ))}
      </div>

      {isAuthenticated ? (
        <>
          <AICommentSuggest postDescription={postDescription} onSuggestion={setText} />
          <form onSubmit={handleAdd} className="mt-2 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:bg-surface-dark dark:border-white/10 dark:text-ink-dark"
          />
          <Button type="submit" size="md">Post</Button>
        </form>
        </>
      ) : (
        <p className="mt-3 text-sm text-ink/50 dark:text-ink-dark/50">
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Login
          </Link>{' '}
          to comment
        </p>
      )}
    </section>
  );
}

export default CommentSection;
