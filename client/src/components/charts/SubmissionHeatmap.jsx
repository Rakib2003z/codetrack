import React from 'react';

export const SubmissionHeatmap = ({ days = [] }) => {
  const dayMap = new Map();
  days.forEach((d) => dayMap.set(d.date, d.count));

  // Generate days for last 52 weeks (364 days)
  const today = new Date();
  const calendarDays = [];

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const count = dayMap.get(dateStr) || 0;
    calendarDays.push({ date: dateStr, count });
  }

  const getColorClass = (count) => {
    if (count === 0) return 'bg-slate-200/80 dark:bg-slate-800/60';
    if (count <= 2) return 'bg-emerald-200 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/40';
    if (count <= 5) return 'bg-emerald-400 dark:bg-emerald-700 text-white';
    if (count <= 8) return 'bg-emerald-500 text-white';
    return 'bg-emerald-600 dark:bg-emerald-400 text-white dark:text-slate-950 font-bold';
  };

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[700px]">
        <div className="grid grid-flow-col grid-rows-7 gap-1.5">
          {calendarDays.map((day) => (
            <div
              key={day.date}
              title={`${day.date}: ${day.count} solves`}
              className={`w-3.5 h-3.5 rounded-sm transition-all hover:scale-125 cursor-pointer ${getColorClass(day.count)}`}
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <span>12 months ago</span>
          <div className="flex items-center space-x-1.5">
            <span>Less</span>
            <div className="w-3 h-3 rounded-sm bg-slate-200/80 dark:bg-slate-800/60" />
            <div className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800/40" />
            <div className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-700" />
            <div className="w-3 h-3 rounded-sm bg-emerald-500" />
            <div className="w-3 h-3 rounded-sm bg-emerald-600 dark:bg-emerald-400" />
            <span>More</span>
          </div>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
};

export default SubmissionHeatmap;
