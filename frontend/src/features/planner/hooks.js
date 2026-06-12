import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { tasksApi } from '@/features/tasks/api'
import { parseApiError } from '@/lib/errors'

/** Tasks within an inclusive date range, keyed for the planner. */
export function useTasksRange(from, to) {
  return useQuery({
    queryKey: ['tasks', 'range', from, to],
    queryFn: () => tasksApi.list({ date_from: from, date_to: to }),
    enabled: !!from && !!to,
  })
}

/**
 * Move a task to a new date (drag-and-drop between planner days).
 * Optimistically patches the cached range so the card jumps instantly.
 */
export function useMoveTaskToDate(from, to) {
  const qc = useQueryClient()
  const key = ['tasks', 'range', from, to]
  return useMutation({
    mutationFn: ({ id, date }) => tasksApi.update({ id, scheduled_date: date }),
    onMutate: async ({ id, date }) => {
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData(key)
      qc.setQueryData(key, (old = []) =>
        old.map((t) => (t.id === id ? { ...t, scheduled_date: date } : t)),
      )
      return { prev }
    },
    onError: (err, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev)
      toast.error(parseApiError(err).message)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
