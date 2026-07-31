import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import clsx from 'clsx';
import useAuth from '../../hooks/useAuth';
import usePosts from '../../hooks/usePosts';

/**
 * Like + comment-count row. Used on both the feed card and the
 * post detail page. Guests can see counts but get redirected to
 * /login (with a message) the moment they try to interact.
 */
export function PostActions({ post, onChange, stopPropagation = false }) {
  const { currentUser, isAuthenticated } = useAuth();
  const { toggleLike, getLikeCount, isLikedBy, getCommentCount } = usePosts();
  const navigate = useNavigate();
  const [, forceRefresh] = useState(0);

  const likeCount = getLikeCount(post.id);
  const commentCount = getCommentCount(post.id);
  const liked = isLikedBy(post.id, currentUser?.id);

  function handleLike(e) {
    if (stopPropagation) e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please login to interact' } });
      return;
    }
    toggleLike(post.id, currentUser.id);
    forceRefresh((n) => n + 1);
    onChange?.();
  }

  function handleCommentClick(e) {
    if (stopPropagation) e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please login to interact' } });
    }
  }

  return (
    <div className="flex items-center gap-4 text-sm text-ink/60 dark:text-ink-dark/60">
      <button
        type="button"
        onClick={handleLike}
        className={clsx(
          'flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-coral-soft',
          liked && 'text-coral font-medium'
        )}
      >
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
        {likeCount}
      </button>
      <button
        type="button"
        onClick={handleCommentClick}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-brand-50 dark:hover:bg-white/5"
      >
        <span aria-hidden="true">💬</span>
        {commentCount}
      </button>
    </div>
  );
}

export default PostActions;
