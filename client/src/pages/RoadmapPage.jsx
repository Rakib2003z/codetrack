import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Compass, RefreshCw, Calendar, Sparkles } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import RoadmapTimeline from '../components/roadmap/RoadmapTimeline';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import { getRoadmap, regenerateRoadmap } from '../api/roadmapApi';
import { formatDate } from '../utils/formatDate';

export const RoadmapPage = () => {
  const queryClient = useQueryClient();
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const roadmapQuery = useQuery({
    queryKey: ['roadmap'],
    queryFn: getRoadmap,
  });

  const regenMutation = useMutation({
    mutationFn: regenerateRoadmap,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap'] });
      setConfirmModalOpen(false);
    },
  });

  const roadmap = roadmapQuery.data?.roadmap;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={true} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center space-x-2">
                <Compass className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Personalized Improvement Roadmap</h1>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  Generated on {formatDate(roadmap?.generatedAt)} • Auto-refreshes weekly based on your latest solves
                </span>
              </p>
            </div>

            <Button variant="primary" onClick={() => setConfirmModalOpen(true)} isLoading={regenMutation.isPending}>
              <Sparkles className="w-4 h-4 mr-2" />
              Regenerate Roadmap
            </Button>
          </div>

          {roadmapQuery.isLoading ? (
            <Spinner size="lg" />
          ) : (
            <RoadmapTimeline focusTopics={roadmap?.focusTopics || []} />
          )}

          {/* Confirmation Modal */}
          <Modal
            isOpen={confirmModalOpen}
            onClose={() => setConfirmModalOpen(false)}
            title="Regenerate Personalized Roadmap"
          >
            <div className="space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Are you sure you want to regenerate your roadmap now? This will analyze your current Topic Mastery scores and generate 3-5 fresh focus topics with new recommended practice problems.
              </p>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => regenMutation.mutate()} isLoading={regenMutation.isPending}>
                  Confirm Regenerate
                </Button>
              </div>
            </div>
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default RoadmapPage;
