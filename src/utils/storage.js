// utils/storage.js
// Single source of truth for every read/write against localStorage.
// No component should ever call localStorage directly — always go through
// this module so the data shape stays consistent everywhere.

const KEYS = {
  users: 'users',
  posts: 'posts',
  comments: 'comments',
  likes: 'likes',
  currentUser: 'currentUser',
  friendRequests: 'friendRequests',
  messages: 'messages',
  aiSettings: 'aiSettings',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`storage: failed to read "${key}"`, err);
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`storage: failed to write "${key}"`, err);
    return false;
  }
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const storage = {
  // ---- Users ----
  getUsers() {
    return read(KEYS.users, []);
  },
  setUsers(users) {
    return write(KEYS.users, users);
  },

  // ---- Posts ----
  getPosts() {
    return read(KEYS.posts, []);
  },
  setPosts(posts) {
    return write(KEYS.posts, posts);
  },

  // ---- Comments ----
  getComments() {
    return read(KEYS.comments, []);
  },
  setComments(comments) {
    return write(KEYS.comments, comments);
  },

  // ---- Likes ----
  getLikes() {
    return read(KEYS.likes, []);
  },
  setLikes(likes) {
    return write(KEYS.likes, likes);
  },

  // ---- Current session user ----
  getCurrentUser() {
    return read(KEYS.currentUser, null);
  },
  setCurrentUser(user) {
    return write(KEYS.currentUser, user);
  },
  clearCurrentUser() {
    localStorage.removeItem(KEYS.currentUser);
  },

  // ---- Friend requests (Assignment 2) ----
  getFriendRequests() {
    return read(KEYS.friendRequests, []);
  },
  setFriendRequests(requests) {
    return write(KEYS.friendRequests, requests);
  },

  // ---- Messages (Assignment 2) ----
  getMessages() {
    return read(KEYS.messages, []);
  },
  setMessages(messages) {
    return write(KEYS.messages, messages);
  },

  // ---- Per-user AI settings (Assignment 2) ----
  getAiSettings() {
    return read(KEYS.aiSettings, {});
  },
  setAiSettings(settings) {
    return write(KEYS.aiSettings, settings);
  },
};

export default storage;
