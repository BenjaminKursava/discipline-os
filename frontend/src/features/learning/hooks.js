import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/api'
import { parseApiError } from '@/lib/errors'

const learningApi = {
  list: () => api.get('/learning').then((r) => r.data.data),
  create: (payload) => api.post('/learning', payload).then((r) => r.data.item),
  remove: (id) => api.delete(`/learning/${id}`).then((r) => r.data),
  log: ({ id, ...payload }) => api.post(`/learning/${id}/log`, payload).then((r) => r.data.item),
}

export function useLearningItems() {
  return useQuery({ queryKey: ['learning'], queryFn: learningApi.list })
}

export function useCreateLearning() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: learningApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning'] })
      toast.success('Learning goal added')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useDeleteLearning() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: learningApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning'] })
      toast.success('Removed')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useLogLearning() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: learningApi.log,
    onSuccess: (item) => {
      qc.setQueryData(['learning'], (old = []) => old.map((i) => (i.id === item.id ? item : i)))
      toast.success('Time logged')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}
