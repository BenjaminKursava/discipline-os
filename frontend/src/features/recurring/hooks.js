import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { recurringApi } from './api'
import { parseApiError } from '@/lib/errors'

export function useRecurringRules() {
  return useQuery({
    queryKey: ['recurring-rules'],
    queryFn: recurringApi.list,
  })
}

export function useSaveRecurringRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) =>
      payload.id ? recurringApi.update(payload) : recurringApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['recurring-rules'] })
      toast.success('Routine saved')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useDeleteRecurringRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: recurringApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['recurring-rules'] })
      toast.success('Routine deleted')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useGenerateRecurring() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: recurringApi.generate,
    onSuccess: (data) => {
      // Refresh any task lists so generated tasks show up immediately.
      qc.invalidateQueries({ queryKey: ['tasks'] })
      toast.success(
        data.created > 0
          ? `Generated ${data.created} task(s) for ${data.date}`
          : `No new tasks for ${data.date} (already up to date)`,
      )
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}
