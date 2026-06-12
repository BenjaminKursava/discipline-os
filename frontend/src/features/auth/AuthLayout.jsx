import { Outlet } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle'

/** Centered card layout shared by all auth pages. */
export function AuthLayout() {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
            D
          </div>
          <span className="text-xl font-semibold tracking-tight">
            Discipline&nbsp;OS
          </span>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
