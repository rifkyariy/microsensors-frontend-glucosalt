import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { healthApi, usersApi, bmiApi, dietApi } from '@/lib/api/client';

// Health Metrics Hooks
export function useHealthMetrics(userId: string, params?: { start?: string; end?: string; interval?: string }) {
  return useQuery({
    queryKey: ['health-metrics', userId, params],
    queryFn: () => healthApi.getMetrics(userId, params).then(res => res.data),
    enabled: !!userId,
  });
}

export function useHealthStats(userId: string, params?: { start?: string; end?: string }) {
  return useQuery({
    queryKey: ['health-stats', userId, params],
    queryFn: () => healthApi.getStats(userId, params).then(res => res.data),
    enabled: !!userId,
  });
}

// Users Hooks
export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll().then(res => res.data),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => usersApi.getOne(id).then(res => res.data),
    enabled: !!id,
  });
}

// BMI Hooks
export function useBMIHistory(userId: string, limit = 30) {
  return useQuery({
    queryKey: ['bmi-history', userId, limit],
    queryFn: () => bmiApi.getHistory(userId, limit).then(res => res.data),
    enabled: !!userId,
  });
}

export function useLatestBMI(userId: string) {
  return useQuery({
    queryKey: ['bmi-latest', userId],
    queryFn: () => bmiApi.getLatest(userId).then(res => res.data),
    enabled: !!userId,
  });
}

export function useCreateBMI() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { user_id: string; weight: number }) =>
      bmiApi.create(data).then(res => res.data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bmi-history', variables.user_id] });
      queryClient.invalidateQueries({ queryKey: ['bmi-latest', variables.user_id] });
    },
  });
}

// Diet Hooks
export function useDietRecords(userId: string, params?: { date?: string; meal_type?: string }) {
  return useQuery({
    queryKey: ['diet-records', userId, params],
    queryFn: () => dietApi.getRecords(userId, params).then(res => res.data),
    enabled: !!userId,
  });
}

export function useDailySummary(userId: string, date?: string) {
  return useQuery({
    queryKey: ['diet-daily', userId, date],
    queryFn: () => dietApi.getDailySummary(userId, date).then(res => res.data),
    enabled: !!userId,
  });
}

export function useFoodSearch(query: string) {
  return useQuery({
    queryKey: ['food-search', query],
    queryFn: () => dietApi.searchFood(query).then(res => res.data),
    enabled: query.length > 2,
  });
}

export function useCreateDiet() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => dietApi.create(data).then(res => res.data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['diet-records', variables.user_id] });
      queryClient.invalidateQueries({ queryKey: ['diet-daily', variables.user_id] });
    },
  });
}
