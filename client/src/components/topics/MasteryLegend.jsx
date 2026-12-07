import React from 'react';

export const MasteryLegend = () => {
  const levels = [
    { range: '0-24', label: 'Not Started / Very Weak', bg: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' },
    { range: '25-49', label: 'Weak', bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' },
    { range: '50-74', label: 'Developing', bg: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30' },
    { range: '75-100', label: 'Strong', bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-white/90 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
      <span className="font-semibold text-slate-600 dark:text-slate-400">Mastery Levels:</span>
      {levels.map((lvl, index) => (
        <span key={index} className={`px-2.5 py-1 rounded-md border font-medium ${lvl.bg}`}>
          {lvl.range}: {lvl.label}
        </span>
      ))}
    </div>
  );
};

export default MasteryLegend;
