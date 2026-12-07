import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Clock, Trophy, Flame, Target, Sparkles } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import StatsGrid from '../components/dashboard/StatsGrid';
import RatingLineChart from '../components/charts/RatingLineChart';
import SubmissionHeatmap from '../components/charts/SubmissionHeatmap';
import TodayProblemCard from '../components/dashboard/TodayProblemCard';
import RecentSubmissionsTable from '../components/dashboard/RecentSubmissionsTable';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useSyncStatus } from '../hooks/useSyncStatus';
import { getDashboardOverview, getHeatmapData, getRecentSubmissions } from '../api/dashboardApi';
import { getTodayProblem, skipTodayProblem } from '../api/dailyProblemApi';
import { formatRelativeTime } from '../utils/formatDate';
import { getRatingColor } from '../utils/ratingColor';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { triggerSync, isSyncing, lastSyncedAt, syncError } = useSyncStatus();
  const queryClient = useQueryClient();

  const overviewQuery = useQuery({
    queryKey: ['dashboardOverview'],
    queryFn: getDashboardOverview,
  });

  const heatmapQuery = useQuery({
    queryKey: ['heatmap'],
    queryFn: getHeatmapData,
  });

  const recentQuery = useQuery({
    queryKey: ['recentSubmissions'],
    queryFn: () => getRecentSubmissions(20),
  });

  const todayProblemQuery = useQuery({
    queryKey: ['dailyProblem'],
    queryFn: getTodayProblem,
  });

  const skipMutation = useMutation({
    mutationFn: skipTodayProblem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dailyProblem'] });
    },
  });

  const verifiedHandle = user?.handles?.find((h) => h.verified)?.handle;
  const rankInfo = getRatingColor(user?.currentRating || 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070c18] dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={true} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Welcome Banner */}
          <div className="p-6 bg-gradient-to-r from-white via-slate-50 to-indigo-50/70 dark:from-[#0d1527] dark:via-slate-900 dark:to-indigo-950/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
            <div className="flex items-center space-x-4 z-10">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl border ${rankInfo.bg} ${rankInfo.text} ${rankInfo.border} shadow-sm dark:shadow-lg`}>
                {user?.name?.charAt(0).toUpperCase() || 'C'}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                    Welcome back, {user?.name || 'Coder'}! 👋
                  </h1>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Codeforces Handle: {verifiedHandle ? `@${verifiedHandle}` : 'Unlinked'}</span>
                  <span>• Last Synced: {formatRelativeTime(lastSyncedAt)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 z-10">
              <Button
                variant="primary"
                size="md"
                onClick={() => triggerSync()}
                isLoading={isSyncing}
                className="shadow-glow"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                Refresh Data
              </Button>
            </div>
          </div>

          {syncError && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl font-medium">
              {syncError}
            </div>
          )}

          {/* Stats Grid */}
          {overviewQuery.isLoading ? (
            <Spinner />
          ) : (
            <StatsGrid stats={overviewQuery.data?.stats || {}} />
          )}

          {/* Problem of the Day */}
          {todayProblemQuery.isLoading ? (
            <Spinner />
          ) : (
            <TodayProblemCard
              problem={todayProblemQuery.data?.dailyProblem}
              onSkip={() => skipMutation.mutate()}
              isSkipping={skipMutation.isPending}
            />
          )}

          {/* Submission Heatmap */}
          <Card title="Activity Heatmap" subtitle="Submission solve history over the last 12 months">
            {heatmapQuery.isLoading ? <Spinner /> : <SubmissionHeatmap days={heatmapQuery.data?.days || []} />}
          </Card>

          {/* Rating History Line Chart */}
          <Card title="Codeforces Rating History" subtitle="Your official contest rating progression">
            {overviewQuery.isLoading ? (
              <Spinner />
            ) : (
              <RatingLineChart data={overviewQuery.data?.ratingHistory || []} />
            )}
          </Card>

          {/* Recent Submissions Table */}
          <Card title="Recent Submissions" subtitle="Your latest submission activity synced from Codeforces">
            {recentQuery.isLoading ? (
              <Spinner />
            ) : (
              <RecentSubmissionsTable submissions={recentQuery.data?.submissions || []} />
            )}
          </Card>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
