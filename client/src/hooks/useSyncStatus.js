import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSyncStatus, triggerSyncRefresh } from '../api/dashboardApi';

export const useSyncStatus = () => {
  const queryClient = useQueryClient();

  const statusQuery = useQuery({
    queryKey: ['syncStatus'],
    queryFn: getSyncStatus,
    refetchInterval: 30000,
  });

  const syncMutation = useMutation({
    mutationFn: triggerSyncRefresh,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['syncStatus'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardOverview'] });
      queryClient.invalidateQueries({ queryKey: ['heatmap'] });
      queryClient.invalidateQueries({ queryKey: ['recentSubmissions'] });
      queryClient.invalidateQueries({ queryKey: ['topicMastery'] });
      queryClient.invalidateQueries({ queryKey: ['roadmap'] });
      queryClient.invalidateQueries({ queryKey: ['dailyProblem'] });
    },
  });

  return {
    syncStatus: statusQuery.data?.status || 'idle',
    lastSyncedAt: statusQuery.data?.lastSyncedAt,
    isLoading: statusQuery.isLoading,
    triggerSync: syncMutation.mutate,
    isSyncing: syncMutation.isPending,
    syncError: syncMutation.error?.response?.data?.error?.message,
  };
};
