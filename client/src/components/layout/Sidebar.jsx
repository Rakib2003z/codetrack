import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Compass, TrendingUp, Settings, Zap } from 'lucide-react';

export const Sidebar = ({ isOpen }) => {
  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Topic Mastery', icon: BookOpen, path: '/topics' },
    { label: 'Improvement Roadmap', icon: Compass, path: '/roadmap' },
    { label: 'Progress History', icon: TrendingUp, path: '/progress' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <aside
      className={`w-64 bg-white/90 dark:bg-[#070c18]/90 border-r border-slate-200 dark:border-slate-800/80 flex flex-col justify-between transition-all duration-300 z-30 ${
        isOpen ? 'block' : 'hidden md:block'
      }`}
    >
      <div className="p-4 space-y-1">
        <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Navigation</span>
        <nav className="mt-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600/10 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 font-semibold shadow-glow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800/80">
        <div className="p-3.5 bg-gradient-to-br from-indigo-50 to-slate-100 dark:from-indigo-950/40 dark:to-slate-900 rounded-xl border border-indigo-200 dark:border-indigo-500/20 text-xs relative overflow-hidden">
          <div className="flex items-center space-x-1.5 text-indigo-600 dark:text-indigo-400 font-bold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>CP Coach AI</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Smart topic mastery algorithms & personalized problem recommendations.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
