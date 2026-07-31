import { useParams, Link, Navigate } from 'react-router-dom';
import storage from '../utils/storage';
import { formatDate } from '../utils/helpers';
import usePosts from '../hooks/usePosts';
import Avatar from '../components/ui/Avatar';
import PostActions from '../components/post/PostActions';
import CommentSection from '../components/post/CommentSection';

export function PostDetailPage() {
  const { postId } = useParams();
  const { getPostById } = usePosts();
  const post = getPostById(postId);

  if (!post) {
    return <Navigate to="/404" replace />;
  }

  const author = storage.getUsers().find((u) => u.id === post.authorId);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <article className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card dark:bg-surface-dark dark:border-white/10">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${post.authorId}`}>
            <Avatar src={author?.avatar} name={author?.name || 'Unknown'} />
          </Link>
          <div>
            <Link
              to={`/profile/${post.authorId}`}
              className="font-semibold text-ink hover:underline dark:text-ink-dark"
            >
              {author?.name || 'Unknown user'}
            </Link>
            <p className="text-xs text-ink/50 dark:text-ink-dark/50">{formatDate(post.createdAt)}</p>
          </div>
        </div>

        <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/90 dark:text-ink-dark/90">
          {post.description}
        </p>

        {post.image && (
          <img src={post.image} alt="" className="mt-4 w-full rounded-xl object-cover" />
        )}

        <div className="mt-4 border-t border-ink/10 pt-4 dark:border-white/10">
          <PostActions post={post} />
        </div>

        <CommentSection postId={post.id} postDescription={post.description} />
      </article>
    </div>
  );
}

export default PostDetailPage;
