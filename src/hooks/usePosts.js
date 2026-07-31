import { useState, useCallback, useEffect } from 'react';
import storage, { generateId } from '../utils/storage';

/**
 * Central place for every post/like/comment read + write.
 * Keeps its own `posts` state in sync with localStorage so
 * components re-render immediately after a mutation.
 */
export function usePosts() {
  const [posts, setPosts] = useState(() => storage.getPosts());

  const refresh = useCallback(() => {
    setPosts(storage.getPosts());
  }, []);

  useEffect(() => {
    function handleStorage(e) {
      if (e.key === 'posts') refresh();
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refresh]);

  const persist = useCallback((next) => {
    storage.setPosts(next);
    setPosts(next);
  }, []);

  // ---- Reads ----
  const getPublicPosts = useCallback(() => {
    return storage
      .getPosts()
      .filter((p) => p.isPublic && !p.isDraft)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, []);

  const getUserPosts = useCallback((userId) => {
    return storage
      .getPosts()
      .filter((p) => p.authorId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, []);

  const getUserPublicPosts = useCallback((userId) => {
    return storage
      .getPosts()
      .filter((p) => p.authorId === userId && p.isPublic && !p.isDraft)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, []);

  const getPostById = useCallback((postId) => {
    return storage.getPosts().find((p) => p.id === postId) || null;
  }, []);

  // ---- Writes ----
  const createPost = useCallback(
    ({ authorId, description, image, isPublic, isDraft }) => {
      const now = new Date().toISOString();
      const newPost = {
        id: generateId('post'),
        authorId,
        description,
        image: image || null,
        isPublic: !!isPublic,
        isDraft: !!isDraft,
        createdAt: now,
        updatedAt: now,
      };
      const next = [...storage.getPosts(), newPost];
      persist(next);
      return newPost;
    },
    [persist]
  );

  const updatePost = useCallback(
    (postId, updates) => {
      const next = storage.getPosts().map((p) =>
        p.id === postId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      );
      persist(next);
    },
    [persist]
  );

  const deletePost = useCallback(
    (postId) => {
      const next = storage.getPosts().filter((p) => p.id !== postId);
      persist(next);
      // clean up dependent data
      storage.setComments(storage.getComments().filter((c) => c.postId !== postId));
      storage.setLikes(storage.getLikes().filter((l) => l.postId !== postId));
    },
    [persist]
  );

  const toggleVisibility = useCallback(
    (postId) => {
      const next = storage.getPosts().map((p) =>
        p.id === postId ? { ...p, isPublic: !p.isPublic, updatedAt: new Date().toISOString() } : p
      );
      persist(next);
    },
    [persist]
  );

  const publishDraft = useCallback(
    (postId) => {
      const next = storage.getPosts().map((p) =>
        p.id === postId
          ? { ...p, isDraft: false, isPublic: true, updatedAt: new Date().toISOString() }
          : p
      );
      persist(next);
    },
    [persist]
  );

  // ---- Likes ----
  const getLikeCount = useCallback((postId) => {
    return storage.getLikes().filter((l) => l.postId === postId).length;
  }, []);

  const isLikedBy = useCallback((postId, userId) => {
    if (!userId) return false;
    return storage.getLikes().some((l) => l.postId === postId && l.userId === userId);
  }, []);

  const toggleLike = useCallback((postId, userId) => {
    const likes = storage.getLikes();
    const existing = likes.find((l) => l.postId === postId && l.userId === userId);
    if (existing) {
      storage.setLikes(likes.filter((l) => l.id !== existing.id));
      return false;
    }
    storage.setLikes([
      ...likes,
      { id: generateId('like'), postId, userId, createdAt: new Date().toISOString() },
    ]);
    return true;
  }, []);

  // ---- Comments ----
  const getComments = useCallback((postId) => {
    return storage
      .getComments()
      .filter((c) => c.postId === postId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, []);

  const getCommentCount = useCallback((postId) => {
    return storage.getComments().filter((c) => c.postId === postId).length;
  }, []);

  const addComment = useCallback((postId, authorId, text) => {
    const comment = {
      id: generateId('cmt'),
      postId,
      authorId,
      text,
      createdAt: new Date().toISOString(),
    };
    storage.setComments([...storage.getComments(), comment]);
    return comment;
  }, []);

  const deleteComment = useCallback((commentId) => {
    storage.setComments(storage.getComments().filter((c) => c.id !== commentId));
  }, []);

  return {
    posts,
    refresh,
    getPublicPosts,
    getUserPosts,
    getUserPublicPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    toggleVisibility,
    publishDraft,
    getLikeCount,
    isLikedBy,
    toggleLike,
    getComments,
    getCommentCount,
    addComment,
    deleteComment,
  };
}

export default usePosts;
