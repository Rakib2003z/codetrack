import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Award, Target, HelpCircle, Lock, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import TrendAreaChart from '../components/charts/TrendAreaChart';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';
import { getProgressHistory } from '../api/progressApi';

export const ProgressHistoryPage = () => {
  const [range, setRange] = useState('month');

  const progressQuery = useQuery({
    queryKey: ['progressHistory', range],
    queryFn: () => getProgressHistory(range),
  });

  const milestones = progressQuery.data?.milestones || [];
  const projection = progressQuery.data?.projection;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={true} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Long-term Progress & Analytics</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Track your rating trends, solve velocity over time, milestone achievements, and target rating projections.
              </p>
            </div>

            {/* Range Toggle */}
            <div className="flex items-center space-x-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
              {['week', 'month', 'year'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                    range === r ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Projection Callout Box */}
          {projection && (
            <div className="p-5 bg-gradient-to-r from-blue-50 via-white to-indigo-50 dark:from-blue-950/40 dark:via-slate-900 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-xl">
              <div className="flex items-start space-x-3">
                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Rating Growth Projection</h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    Estimated Target Rating:{' '}
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{projection.targetRating}</span> in ~
                    <span className="font-bold text-amber-700 dark:text-amber-300 text-sm">{projection.estimatedWeeks} weeks</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">
                    *Rough estimate based on your recent solve pace and topic mastery progression.
                  </p>
                </div>
              </div>
            </div>
          )}

          {progressQuery.isLoading ? (
            <Spinner size="lg" />
          ) : (
            <>
              {/* Trend Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Solves Over Time" subtitle={`Volume of accepted submissions (${range})`}>
                  <TrendAreaChart data={progressQuery.data?.solvedOverTime || []} dataKey="count" strokeColor="#10b981" fillColor="#10b981" />
                </Card>

                <Card title="Rating Over Time" subtitle={`Contest rating trajectory (${range})`}>
                  <TrendAreaChart data={progressQuery.data?.ratingOverTime || []} dataKey="rating" strokeColor="#3b82f6" fillColor="#3b82f6" />
                </Card>
              </div>

              {/* Milestones Grid */}
              <Card title="Milestones & Achievements" subtitle="Badges unlocked as you advance in Codeforces">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                  {milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className={`p-4 rounded-xl border flex items-start space-x-3 transition-all ${
                        ms.achieved
                          ? 'bg-emerald-50/70 dark:bg-slate-800/80 border-emerald-300 dark:border-emerald-500/30'
                          : 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70 dark:opacity-60'
                      }`}
                    >
                      <div
                        className={`p-2.5 rounded-lg ${
                          ms.achieved ? 'bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {ms.achieved ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ms.name}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{ms.description}</p>
                        <span className={`text-[10px] mt-2 inline-block font-semibold ${ms.achieved ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                          {ms.achieved ? 'UNLOCKED' : 'LOCKED'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProgressHistoryPage;
