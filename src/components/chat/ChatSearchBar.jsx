import { useEffect, useRef } from 'react';

/**
 * Search bar shown below the chat header. Filtering happens in the parent
 * (ChatPage) via array .filter() on the messages array — no AI, no library.
 */
export function ChatSearchBar({ query, onQueryChange, matchCount, onClose }) {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleKeyDown(e) {
    if (e.key === 'Escape') onClose();
  }

  return (
    <div className="flex items-center gap-2 border-b border-ink/10 bg-paper px-4 py-2 dark:bg-white/5 dark:border-white/10">
      <span className="text-ink/40 dark:text-ink-dark/40">🔍</span>
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search in this conversation..."
        className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/40 dark:text-ink-dark dark:placeholder:text-ink-dark/40"
      />
      {query && (
        <span className="shrink-0 text-xs text-ink/40 dark:text-ink-dark/40">
          {matchCount} {matchCount === 1 ? 'match' : 'matches'}
        </span>
      )}
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 rounded-lg px-2 py-1 text-xs text-ink/50 hover:bg-ink/5 dark:text-ink-dark/50 dark:hover:bg-white/5"
        aria-label="Close search"
      >
        ✕
      </button>
    </div>
  );
}

export default ChatSearchBar;
