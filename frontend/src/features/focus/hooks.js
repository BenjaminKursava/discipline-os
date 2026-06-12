import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { distractionsApi, focusApi } from './api'
import { parseApiError } from '@/lib/errors'

const onErr = (err) => toast.error(parseApiError(err).message)

/* Distractions ----------------------------------------------------------- */

export function useDistractions() {
  return useQuery({ queryKey: ['distractions'], queryFn: distractionsApi.list })
}

export function useDistractionReport() {
  return useQuery({ queryKey: ['distractions', 'report'], queryFn: distractionsApi.report })
}

function useDistractionMutation(fn, msg) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['distractions'] })
      if (msg) toast.success(msg)
    },
    onError: onErr,
  })
}

export const useStartDistraction = () => useDistractionMutation(distractionsApi.start)
export const useStopDistraction = () => useDistractionMutation(distractionsApi.stop)
export const useManualDistraction = () => useDistractionMutation(distractionsApi.manual, 'Logged')
export const useDeleteDistraction = () => useDistractionMutation(distractionsApi.remove)

/* Focus ------------------------------------------------------------------ */

export function useFocusCurrent() {
  return useQuery({ queryKey: ['focus', 'current'], queryFn: focusApi.current })
}

export function useFocusToday() {
  return useQuery({ queryKey: ['focus', 'today'], queryFn: focusApi.today })
}

export function useStartFocus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: focusApi.start,
    onSuccess: (session) => qc.setQueryData(['focus', 'current'], session),
    onError: onErr,
  })
}

export function useStopFocus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: focusApi.stop,
    onSuccess: () => {
      qc.setQueryData(['focus', 'current'], null)
      qc.invalidateQueries({ queryKey: ['focus', 'today'] })
    },
    onError: onErr,
  })
}
