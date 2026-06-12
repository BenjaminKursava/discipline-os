import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
  })
}

export function useAnalytics(days = 14) {
  return useQuery({
    queryKey: ['analytics', days],
    queryFn: () => api.get('/analytics', { params: { days } }).then((r) => r.data.series),
  })
}
