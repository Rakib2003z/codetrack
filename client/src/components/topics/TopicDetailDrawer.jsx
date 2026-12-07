import React from 'react';
import { X, CheckCircle, BarChart2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';

export const TopicDetailDrawer = ({ topic, isOpen, onClose }) => {
  if (!isOpen || !topic) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-xs" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 shadow-2xl overflow-y-auto flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 capitalize">{topic.topic}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Topic Mastery Breakdown</p>
              </div>
              <button
                onClick={onClose}
                className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div className="p-4 bg-slate-100/80 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Mastery Score</span>
                  <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{topic.masteryScore} / 100</div>
                </div>
                <Badge variant="info">{topic.classification}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-slate-100/70 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Solved Count</span>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{topic.solvedCount}</div>
                </div>
                <div className="p-3 bg-slate-100/70 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Avg Rating Solved</span>
                  <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">{topic.avgRatingSolved || 0}</div>
                </div>
              </div>

              <div className="p-4 bg-slate-100/70 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Coach Guidance</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {topic.masteryScore < 50
                    ? `Your mastery in ${topic.topic} is currently low. Focus on solving 800-1200 rated problems in this topic to build your foundation.`
                    : `You have a good grasp on ${topic.topic}. Try pushing your limit by solving problems rated 200+ points above your current rating.`}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" className="w-full" onClick={onClose}>
              Close Drawer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicDetailDrawer;
