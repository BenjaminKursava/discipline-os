import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { accountApi } from './api'
import { parseApiError } from '@/lib/errors'

/** Keep the cached /auth/me user in sync after profile changes. */
function useSyncUser() {
  const queryClient = useQueryClient()
  return (user) => queryClient.setQueryData(['auth', 'me'], user)
}

export function useUpdateProfile() {
  const syncUser = useSyncUser()
  return useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: (user) => {
      syncUser(user)
      toast.success('Profile updated')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useUploadAvatar() {
  const syncUser = useSyncUser()
  return useMutation({
    mutationFn: accountApi.uploadAvatar,
    onSuccess: (user) => {
      syncUser(user)
      toast.success('Avatar updated')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: accountApi.getSettings,
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountApi.updateSettings,
    onSuccess: (settings) => {
      queryClient.setQueryData(['settings'], settings)
      toast.success('Settings saved')
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}
