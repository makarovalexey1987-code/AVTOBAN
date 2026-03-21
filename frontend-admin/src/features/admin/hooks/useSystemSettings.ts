import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSystemSettings, updateSystemSetting, getAdminStats } from '../api';

const SYSTEM_SETTINGS_KEY = 'admin-system-settings';
const ADMIN_STATS_KEY = 'admin-stats';

export function useSystemSettings() {
  return useQuery({
    queryKey: [SYSTEM_SETTINGS_KEY],
    queryFn: getSystemSettings,
  });
}

export function useUpdateSystemSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: unknown }) =>
      updateSystemSetting(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SYSTEM_SETTINGS_KEY] });
    },
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: [ADMIN_STATS_KEY],
    queryFn: getAdminStats,
    refetchInterval: 60000,
  });
}
