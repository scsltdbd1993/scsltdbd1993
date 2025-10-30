import { Outlet, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuditPanel } from '../pages/AuditPanel';
import { useState } from 'react';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/users', label: 'Users' },
  { to: '/templates', label: 'Templates' },
  { to: '/roles', label: 'Roles' },
  { to: '/clients', label: 'Clients' },
  { to: '/org', label: 'Org Settings' }
];

export function Layout() {
  const [showAudit, setShowAudit] = useState(true);
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-slate-900 border-b border-slate-700">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-semibold">Genesys Ops Control Center</h1>
            <p className="text-sm text-slate-400">Real-time operations dashboard</p>
          </div>
          <nav className="flex gap-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded px-2 py-1 text-sm ${isActive ? 'bg-primary/20 text-primary' : 'text-slate-300 hover:text-white'}`
                }
                end
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6 lg:flex-row">
        <motion.main
          layout
          className="flex-1 rounded-lg border border-slate-800 bg-slate-900/80 p-4 shadow-lg"
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        >
          <Outlet />
        </motion.main>
        <aside className="w-full max-w-md space-y-4 lg:w-96">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
            <button
              className="mb-2 text-sm text-accent"
              onClick={() => setShowAudit((prev) => !prev)}
              type="button"
            >
              {showAudit ? 'Hide' : 'Show'} audit stream
            </button>
            {showAudit && <AuditPanel />}
          </div>
        </aside>
      </div>
    </div>
  );
}
