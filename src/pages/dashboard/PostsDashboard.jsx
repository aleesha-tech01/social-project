import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import usePosts from '../../hooks/usePosts';
import { formatDate } from '../../utils/helpers';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

export function PostsDashboard() {
  const { currentUser } = useAuth();
  const { getUserPosts, deletePost, toggleVisibility, publishDraft, getLikeCount, getCommentCount } =
    usePosts();
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [, forceRefresh] = useState(0);

  const posts = getUserPosts(currentUser.id);

  function refresh() {
    forceRefresh((n) => n + 1);
  }

  function statusOf(post) {
    if (post.isDraft) return 'draft';
    return post.isPublic ? 'public' : 'private';
  }

  function confirmDelete() {
    deletePost(pendingDeleteId);
    setPendingDeleteId(null);
    refresh();
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-ink-dark">My posts</h1>
        <Link to="/dashboard/create">
          <Button size="sm">New post</Button>
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center text-sm text-ink/50 dark:border-white/10 dark:text-ink-dark/50">
          You haven't created any posts yet. Create your first post!
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border border-ink/10 bg-white p-4 shadow-card dark:bg-surface-dark dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink/90 dark:text-ink-dark/90">{post.description}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink/50 dark:text-ink-dark/50">
                    <Badge variant={statusOf(post)} />
                    <span>♥ {getLikeCount(post.id)}</span>
                    <span>💬 {getCommentCount(post.id)}</span>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/dashboard/edit/${post.id}`}>
                  <Button variant="secondary" size="sm">Edit</Button>
                </Link>
                <Button variant="danger" size="sm" onClick={() => setPendingDeleteId(post.id)}>
                  Delete
                </Button>
                {!post.isDraft && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      toggleVisibility(post.id);
                      refresh();
                    }}
                  >
                    Make {post.isPublic ? 'private' : 'public'}
                  </Button>
                )}
                {post.isDraft && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      publishDraft(post.id);
                      refresh();
                    }}
                  >
                    Publish
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!pendingDeleteId} onClose={() => setPendingDeleteId(null)} title="Delete this post?">
        <p className="text-sm text-ink/70 dark:text-ink-dark/70">
          This can't be undone. The post's likes and comments will be removed too.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default PostsDashboard;
