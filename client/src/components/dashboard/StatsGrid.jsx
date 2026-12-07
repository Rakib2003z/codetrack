import React from 'react';
import { Award, Flame, CheckCircle, Percent, Trophy, Zap } from 'lucide-react';
import Card from '../common/Card';
import { getRatingColor } from '../../utils/ratingColor';

export const StatsGrid = ({ stats = {} }) => {
  const rankInfo = getRatingColor(stats.currentRating);

  const items = [
    {
      title: 'Current Rating',
      value: stats.currentRating || 0,
      badge: stats.rank || 'Unrated',
      icon: Trophy,
      color: rankInfo.text,
      badgeClass: rankInfo.bg,
    },
    {
      title: 'Max Rating',
      value: stats.maxRating || 0,
      icon: Award,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      title: 'Problems Solved',
      value: stats.totalSolved || 0,
      subtitle: `out of ${stats.totalSubmissions || 0} submissions`,
      icon: CheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Acceptance Rate',
      value: `${stats.acceptanceRate || 0}%`,
      icon: Percent,
      color: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      title: 'Current Streak',
      value: `${stats.currentStreak || 0} days`,
      icon: Flame,
      color: 'text-orange-600 dark:text-orange-400',
    },
    {
      title: 'Longest Streak',
      value: `${stats.longestStreak || 0} days`,
      icon: Zap,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {items.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Card key={index} className="p-4 relative overflow-hidden glass-card-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{item.title}</span>
              <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                <IconComponent className={`w-4 h-4 ${item.color}`} />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{item.value}</span>
              {item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${item.badgeClass} ${item.color}`}>
                  {item.badge}
                </span>
              )}
            </div>
            {item.subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{item.subtitle}</p>}
          </Card>
        );
      })}
    </div>
  );
};

export default StatsGrid;
