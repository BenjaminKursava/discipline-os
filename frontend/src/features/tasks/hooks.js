import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { tasksApi, categoriesApi } from './api'
import { parseApiError } from '@/lib/errors'

const tasksKey = (date) => ['tasks', date]

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
    staleTime: 60 * 60 * 1000, // categories rarely change
  })
}

export function useTasks(date) {
  return useQuery({
    queryKey: tasksKey(date),
    queryFn: () => tasksApi.list({ date }),
  })
}

export function useCreateTask(date) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tasksKey(date) })
      toast.success('Task created')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useUpdateTask(date) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tasksApi.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tasksKey(date) })
      toast.success('Task updated')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useDeleteTask(date) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tasksApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tasksKey(date) })
      toast.success('Task deleted')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

/**
 * Optimistic complete/reset toggle. Patches the cached task immediately so
 * the checkbox + dashboard feel instant, then reconciles with the server.
 */
export function useToggleComplete(date) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, complete }) =>
      complete ? tasksApi.complete(id) : tasksApi.reset(id),
    onMutate: async ({ id, complete }) => {
      await qc.cancelQueries({ queryKey: tasksKey(date) })
      const prev = qc.getQueryData(tasksKey(date))
      qc.setQueryData(tasksKey(date), (old = []) =>
        old.map((t) =>
          t.id === id
            ? {
                ...t,
                status: complete ? 'completed' : 'pending',
                progress_pct: complete ? 100 : 0,
              }
            : t,
        ),
      )
      return { prev }
    },
    onError: (err, _vars, context) => {
      if (context?.prev) qc.setQueryData(tasksKey(date), context.prev)
      toast.error(parseApiError(err).message)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: tasksKey(date) }),
  })
}

export function useTaskAction(date) {
  const qc = useQueryClient()
  const refresh = () => qc.invalidateQueries({ queryKey: tasksKey(date) })

  return {
    duplicate: useMutation({
      mutationFn: tasksApi.duplicate,
      onSuccess: () => {
        refresh()
        toast.success('Task duplicated')
      },
      onError: (err) => toast.error(parseApiError(err).message),
    }),
    moveTomorrow: useMutation({
      mutationFn: tasksApi.moveTomorrow,
      onSuccess: () => {
        refresh()
        toast.success('Moved to tomorrow')
      },
      onError: (err) => toast.error(parseApiError(err).message),
    }),
    archive: useMutation({
      mutationFn: tasksApi.archive,
      onSuccess: () => {
        refresh()
        toast.success('Task archived')
      },
      onError: (err) => toast.error(parseApiError(err).message),
    }),
    updateProgress: useMutation({
      mutationFn: tasksApi.updateProgress,
      onSuccess: () => refresh(),
      onError: (err) => toast.error(parseApiError(err).message),
    }),
  }
}
