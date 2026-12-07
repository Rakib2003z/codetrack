import React, { useState } from 'react';
import { ArrowUpDown, ChevronRight } from 'lucide-react';
import Badge from '../common/Badge';

export const TopicTable = ({ topics = [], onSelectTopic }) => {
  const [sortField, setSortField] = useState('masteryScore');
  const [sortOrder, setSortOrder] = useState('asc'); // default asc to highlight weak topics
  const [filterClass, setFilterClass] = useState('all');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  let filtered = topics;
  if (filterClass !== 'all') {
    filtered = topics.filter((t) => t.classification === filterClass);
  }

  const sortedTopics = [...filtered].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (typeof valA === 'string') {
      return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortOrder === 'asc' ? valA - valB : valB - valA;
  });

  const getScoreBar = (score) => {
    let barColor = 'bg-rose-500';
    let textColor = 'text-rose-600 dark:text-rose-400';

    if (score >= 75) {
      barColor = 'bg-emerald-500';
      textColor = 'text-emerald-600 dark:text-emerald-400';
    } else if (score >= 50) {
      barColor = 'bg-yellow-500';
      textColor = 'text-yellow-700 dark:text-yellow-400';
    } else if (score >= 25) {
      barColor = 'bg-amber-500';
      textColor = 'text-amber-700 dark:text-amber-400';
    }

    return (
      <div className="flex items-center space-x-3 max-w-[180px]">
        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className={`h-full ${barColor} transition-all duration-500 rounded-full`} style={{ width: `${score}%` }} />
        </div>
        <span className={`text-xs font-bold ${textColor} w-10 text-right`}>{score}/100</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Filter Status:</span>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="all">All Topics ({topics.length})</option>
            <option value="Not Started / Very Weak">Not Started / Very Weak</option>
            <option value="Weak">Weak</option>
            <option value="Developing">Developing</option>
            <option value="Strong">Strong</option>
          </select>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Showing {sortedTopics.length} topic tags</span>
      </div>

      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-white/70 dark:bg-slate-900/40">
        <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
          <thead className="bg-slate-100 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800/80 font-bold">
            <tr>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => handleSort('topic')}>
                <div className="flex items-center space-x-1">
                  <span>Topic Tag</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => handleSort('masteryScore')}>
                <div className="flex items-center space-x-1">
                  <span>Mastery Score</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => handleSort('solvedCount')}>
                <div className="flex items-center space-x-1">
                  <span>Solved Problems</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200" onClick={() => handleSort('avgRatingSolved')}>
                <div className="flex items-center space-x-1">
                  <span>Avg Rating Solved</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
            {sortedTopics.map((topic) => (
              <tr
                key={topic.topic}
                onClick={() => onSelectTopic(topic)}
                className="hover:bg-indigo-50/70 dark:hover:bg-indigo-600/10 cursor-pointer transition-colors group"
              >
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100 capitalize">{topic.topic}</td>
                <td className="py-3.5 px-4">{getScoreBar(topic.masteryScore)}</td>
                <td className="py-3.5 px-4 text-xs font-semibold">
                  <span className="text-emerald-600 dark:text-emerald-400">{topic.solvedCount}</span>
                  <span className="text-slate-500"> / {topic.attemptedCount}</span>
                </td>
                <td className="py-3.5 px-4 text-xs font-bold text-amber-700 dark:text-amber-300">
                  {topic.avgRatingSolved || 0}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button className="text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 p-1 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TopicTable;
