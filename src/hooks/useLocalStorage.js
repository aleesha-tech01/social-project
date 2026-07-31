import { useState, useEffect, useCallback } from 'react';

/**
 * Generic React state that stays synced to a localStorage key.
 * Reads once on mount, writes on every change, and updates
 * across tabs via the "storage" event.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`useLocalStorage: failed to persist "${key}"`, err);
    }
  }, [key, value]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== key) return;
      try {
        setValue(event.newValue !== null ? JSON.parse(event.newValue) : initialValue);
      } catch {
        // ignore malformed external writes
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, initialValue]);

  const update = useCallback((next) => {
    setValue((prev) => (typeof next === 'function' ? next(prev) : next));
  }, []);

  return [value, update];
}

export default useLocalStorage;
