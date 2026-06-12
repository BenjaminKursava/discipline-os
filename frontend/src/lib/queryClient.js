import { QueryClient } from '@tanstack/react-query'

/**
 * Shared React Query client. Sensible defaults for a productivity app:
 * data stays fresh for 30s, retries once, and refetches on window focus
 * so the dashboard reflects reality when the user returns to the tab.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0,
    },
  },
})
