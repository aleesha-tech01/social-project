import { useState, useCallback, useEffect } from 'react';
import storage, { generateId } from '../utils/storage';
import { AuthContext } from './AuthContextObject';

function touchLastSeen(userId) {
  const users = storage.getUsers();
  storage.setUsers(
    users.map((u) => (u.id === userId ? { ...u, lastSeen: new Date().toISOString() } : u))
  );
}

export function AuthProvider({ children }) {
  // Initialise straight from localStorage so a refresh doesn't log anyone out.
  const [currentUser, setCurrentUser] = useState(() => storage.getCurrentUser());

  const signup = useCallback(({ name, email, password }) => {
    const users = storage.getUsers();
    const emailTaken = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (emailTaken) {
      throw new Error('Email already registered');
    }

    const newUser = {
      id: generateId('usr'),
      name,
      email,
      password,
      bio: '',
      location: '',
      avatar: null,
      coverImage: null,
      joinedAt: new Date().toISOString(),
    };

    storage.setUsers([...users, newUser]);
    return newUser;
  }, []);

  const login = useCallback(({ email, password }) => {
    const users = storage.getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('Invalid email or password');
    }
    const { password: _pw, ...safeUser } = found;
    storage.setCurrentUser(safeUser);
    setCurrentUser(safeUser);
    touchLastSeen(safeUser.id);
    return safeUser;
  }, []);

  // Heartbeat: keep lastSeen fresh every 60s while the tab is open and logged in.
  useEffect(() => {
    if (!currentUser) return;
    touchLastSeen(currentUser.id);
    const interval = setInterval(() => touchLastSeen(currentUser.id), 60_000);
    return () => clearInterval(interval);
    // Only re-run when the logged-in user's id actually changes, not on every
    // currentUser update (e.g. profile edits), to avoid resetting the interval.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  const logout = useCallback(() => {
    storage.clearCurrentUser();
    setCurrentUser(null);
  }, []);

  const updateCurrentUser = useCallback(
    (updatedData) => {
      if (!currentUser) return;
      const merged = { ...currentUser, ...updatedData };
      setCurrentUser(merged);
      storage.setCurrentUser(merged);

      // keep the users table (which still holds the password) in sync too
      const users = storage.getUsers();
      const nextUsers = users.map((u) => (u.id === merged.id ? { ...u, ...updatedData } : u));
      storage.setUsers(nextUsers);
    },
    [currentUser]
  );

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    signup,
    login,
    logout,
    updateCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
