import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';

const LINKS = [
  { to: '/dashboard/posts', label: 'My posts', icon: '📝' },
  { to: '/dashboard/create', label: 'Create post', icon: '➕' },
  { to: '/dashboard/settings', label: 'Profile settings', icon: '⚙️' },
];

export function DashboardLayout() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[180px_1fr]">
        <aside className="sm:sticky sm:top-20 sm:self-start">
          <nav className="flex gap-2 overflow-x-auto sm:flex-col sm:overflow-visible">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-ink/70 hover:bg-ink/5 dark:text-ink-dark/70 dark:hover:bg-white/5'
                  )
                }
              >
                <span aria-hidden="true">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
