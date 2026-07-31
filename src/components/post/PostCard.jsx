import { useNavigate } from 'react-router-dom';
import storage from '../../utils/storage';
import { formatRelativeTime } from '../../utils/helpers';
import Avatar from '../ui/Avatar';
import PostActions from './PostActions';

/**
 * Renders a single post the way it appears in a feed/profile list:
 * author strip, optional image, description preview, like/comment row.
 * The whole card opens the post detail page; the author strip opens
 * their profile without also triggering the card navigation.
 */
export function PostCard({ post }) {
  const navigate = useNavigate();
  const author = storage.getUsers().find((u) => u.id === post.authorId);

  function goToPost() {
    navigate(`/posts/${post.id}`);
  }

  function goToProfile(e) {
    e.stopPropagation();
    navigate(`/profile/${post.authorId}`);
  }

  return (
    <article
      onClick={goToPost}
      className="cursor-pointer rounded-2xl border border-ink/10 bg-white p-4 shadow-card transition hover:shadow-pop dark:bg-surface-dark dark:border-white/10 relative overflow-hidden"
    >
      {/* signature: colored status stripe */}
      <span
        className="absolute left-0 top-0 h-full w-1"
        style={{ backgroundColor: post.isDraft ? '#8B8D98' : post.isPublic ? '#5B8C5A' : '#D9634B' }}
        aria-hidden="true"
      />

      <div className="flex items-center gap-3 pl-2">
        <button type="button" onClick={goToProfile} className="shrink-0">
          <Avatar src={author?.avatar} name={author?.name || 'Unknown'} size="sm" />
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={goToProfile}
            className="truncate text-sm font-semibold text-ink hover:underline dark:text-ink-dark"
          >
            {author?.name || 'Unknown user'}
          </button>
          <p className="text-xs text-ink/50 dark:text-ink-dark/50">
            {formatRelativeTime(post.createdAt)}
          </p>
        </div>
      </div>

      <p className="mt-3 whitespace-pre-line pl-2 text-sm text-ink/90 line-clamp-3 dark:text-ink-dark/90">
        {post.description}
      </p>

      {post.image && (
        <img
          src={post.image}
          alt=""
          className="mt-3 max-h-96 w-full rounded-xl object-cover"
        />
      )}

      <div className="mt-3 pl-2" onClick={(e) => e.stopPropagation()}>
        <PostActions post={post} stopPropagation />
      </div>
    </article>
  );
}

export default PostCard;
