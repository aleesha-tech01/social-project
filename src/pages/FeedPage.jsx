import { useState } from 'react';
import usePosts from '../hooks/usePosts';
import PostCard from '../components/post/PostCard';

export function FeedPage() {
  const { getPublicPosts } = usePosts();
  const [query, setQuery] = useState('');

  const posts = getPublicPosts();
  const filtered = query.trim()
    ? posts.filter((p) => p.description.toLowerCase().includes(query.trim().toLowerCase()))
    : posts;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
          What's looping
        </h1>
        <p className="text-sm text-ink/50 dark:text-ink-dark/50">Fresh posts from everyone, newest first.</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search posts..."
        className="mb-6 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:bg-surface-dark dark:border-white/10 dark:text-ink-dark"
      />

      {posts.length === 0 ? (
        <EmptyState message="No posts yet — be the first to share!" />
      ) : filtered.length === 0 ? (
        <EmptyState message={`No results found for "${query}"`} />
      ) : (
        <div className="space-y-4">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center text-sm text-ink/50 dark:border-white/10 dark:text-ink-dark/50">
      {message}
    </div>
  );
}

export default FeedPage;
