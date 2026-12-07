import React from 'react';
import { RefreshCw, LogOut, Menu, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSyncStatus } from '../../hooks/useSyncStatus';
import ThemeToggle from './ThemeToggle';

export const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { triggerSync, isSyncing } = useSyncStatus();

  const verifiedHandle = user?.handles?.find((h) => h.verified)?.handle;

  return (
    <header className="h-16 bg-white/85 dark:bg-[#070c18]/80 border-b border-slate-200 dark:border-slate-800/80 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between shadow-sm dark:shadow-lg transition-colors">
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          className="md:hidden text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-3 cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-glow">
            CP
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              CP Coach
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-bold uppercase tracking-wider">
                PRO
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        {verifiedHandle && (
          <button
            onClick={() => triggerSync()}
            disabled={isSyncing}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'Syncing CF...' : 'Sync Codeforces'}</span>
          </button>
        )}

        <ThemeToggle />

        {user && (
          <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-800">
            <div className="text-right hidden sm:block">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">{user.name}</span>
              <span className="block text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                {verifiedHandle ? `@${verifiedHandle}` : 'No handle'}
              </span>
            </div>

            <button
              onClick={logout}
              title="Logout"
              className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
