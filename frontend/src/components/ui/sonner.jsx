import { Toaster as Sonner } from 'sonner'
import { useTheme } from '@/app/ThemeProvider'

/** Toast notifications, themed to match the app. */
export function Toaster(props) {
  const { theme } = useTheme()
  return (
    <Sonner
      theme={theme === 'dark' ? 'dark' : 'light'}
      position="top-right"
      richColors
      closeButton
      {...props}
    />
  )
}
