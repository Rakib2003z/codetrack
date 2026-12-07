import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import TopicRadarChart from '../components/charts/TopicRadarChart';
import TopicTable from '../components/topics/TopicTable';
import TopicDetailDrawer from '../components/topics/TopicDetailDrawer';
import MasteryLegend from '../components/topics/MasteryLegend';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import { getTopicMastery } from '../api/topicsApi';

export const TopicsPage = () => {
  const [selectedTopic, setSelectedTopic] = useState(null);

  const topicQuery = useQuery({
    queryKey: ['topicMastery'],
    queryFn: getTopicMastery,
  });

  const topics = topicQuery.data?.topics || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={true} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Topic Mastery Breakdown</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Numeric skill scores computed per tag using solve volume, problem difficulty, recency, and accuracy.
            </p>
          </div>

          <MasteryLegend />

          {topicQuery.isLoading ? (
            <Spinner size="lg" />
          ) : (
            <>
              {/* Radar Chart */}
              <Card title="Skill Radar Overview" subtitle="Top 8 topic mastery scores visual representation">
                <TopicRadarChart data={topics} />
              </Card>

              {/* Topic Table */}
              <Card title="All Topic Tags" subtitle="Click any topic row to view detailed breakdown & coach tips">
                <TopicTable topics={topics} onSelectTopic={(t) => setSelectedTopic(t)} />
              </Card>
            </>
          )}

          {/* Drawer */}
          <TopicDetailDrawer
            topic={selectedTopic}
            isOpen={Boolean(selectedTopic)}
            onClose={() => setSelectedTopic(null)}
          />
        </main>
      </div>
    </div>
  );
};

export default TopicsPage;
