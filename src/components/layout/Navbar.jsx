import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { getPendingReceivedCount } from '../../utils/friendHelpers';
import { getTotalUnreadCount } from '../../utils/chatHelpers';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import RequestBadge from '../friends/RequestBadge';

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return [isDark, setIsDark];
}

export function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useDarkMode();
  const [, forceRefresh] = useState(0);

  // Re-check badge counts periodically and whenever another tab writes data.
  useEffect(() => {
    if (!isAuthenticated) return;
    function refresh() {
      forceRefresh((n) => n + 1);
    }
    const interval = setInterval(refresh, 5000);
    window.addEventListener('storage', refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', refresh);
    };
  }, [isAuthenticated]);

  function handleLogout() {
    logout();
    navigate('/');
  }

  const pendingRequests = isAuthenticated ? getPendingReceivedCount(currentUser.id) : 0;
  const unreadMessages = isAuthenticated ? getTotalUnreadCount(currentUser.id) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/90 backdrop-blur dark:bg-surface-dark/90 dark:border-white/10">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight shrink-0">
          <span className="relative inline-flex h-6 w-9 items-center">
            <span className="absolute left-0 h-5 w-5 rounded-full border-2 border-brand-600" />
            <span className="absolute right-0 h-5 w-5 rounded-full border-2 border-gold" />
          </span>
          <span className="hidden sm:inline">SocialApp</span>
        </Link>

        {isAuthenticated && (
          <nav className="flex items-center gap-1 text-ink/60 dark:text-ink-dark/60">
            <Link to="/people" className="rounded-lg px-2 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5" title="People">
              People
            </Link>
            <Link to="/requests" className="relative rounded-lg px-2 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5" title="Requests">
              🔔
              <RequestBadge count={pendingRequests} />
            </Link>
            <Link to="/friends" className="rounded-lg px-2 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5" title="Friends">
              Friends
            </Link>
            <Link to="/chat" className="relative rounded-lg px-2 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5" title="Chat">
              💬
              <RequestBadge count={unreadMessages} />
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="rounded-lg p-2 text-ink/60 hover:bg-ink/5 dark:text-ink-dark/60 dark:hover:bg-white/5"
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard/posts"
                className="hidden sm:inline text-sm font-medium text-ink/70 hover:text-ink dark:text-ink-dark/70 dark:hover:text-ink-dark"
              >
                Dashboard
              </Link>
              <Link to={`/profile/${currentUser.id}`} className="flex items-center gap-2">
                <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
