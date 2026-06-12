import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/api'
import { parseApiError } from '@/lib/errors'

const habitsApi = {
  list: () => api.get('/habits').then((r) => r.data.data),
  create: (payload) => api.post('/habits', payload).then((r) => r.data.habit),
  remove: (id) => api.delete(`/habits/${id}`).then((r) => r.data),
  log: ({ id, ...payload }) => api.post(`/habits/${id}/log`, payload).then((r) => r.data.habit),
}

export function useHabits() {
  return useQuery({ queryKey: ['habits'], queryFn: habitsApi.list })
}

export function useCreateHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: habitsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
      toast.success('Habit created')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useDeleteHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: habitsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] })
      toast.success('Habit deleted')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useLogHabit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: habitsApi.log,
    onSuccess: (habit) => {
      // Replace the single habit in the cached list.
      qc.setQueryData(['habits'], (old = []) =>
        old.map((h) => (h.id === habit.id ? habit : h)),
      )
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}
