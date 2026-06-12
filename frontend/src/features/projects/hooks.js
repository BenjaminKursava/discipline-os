import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/api'
import { parseApiError } from '@/lib/errors'

const projectsApi = {
  list: () => api.get('/projects').then((r) => r.data.data),
  create: (payload) => api.post('/projects', payload).then((r) => r.data.project),
  remove: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
  addMilestone: ({ projectId, ...payload }) =>
    api.post(`/projects/${projectId}/milestones`, payload).then((r) => r.data.project),
  toggleMilestone: ({ projectId, milestoneId }) =>
    api.post(`/projects/${projectId}/milestones/${milestoneId}/toggle`).then((r) => r.data.project),
  deleteMilestone: ({ projectId, milestoneId }) =>
    api.delete(`/projects/${projectId}/milestones/${milestoneId}`).then((r) => r.data.project),
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: projectsApi.list })
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project created')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useDeleteProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

/** Milestone mutations all return the updated project; patch it in cache. */
function useMilestoneMutation(fn) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (project) => {
      qc.setQueryData(['projects'], (old = []) =>
        old.map((p) => (p.id === project.id ? project : p)),
      )
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export const useAddMilestone = () => useMilestoneMutation(projectsApi.addMilestone)
export const useToggleMilestone = () => useMilestoneMutation(projectsApi.toggleMilestone)
export const useDeleteMilestone = () => useMilestoneMutation(projectsApi.deleteMilestone)
