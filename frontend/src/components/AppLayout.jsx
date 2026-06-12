import { Outlet } from 'react-router-dom'
import { AppSidebar } from './AppSidebar'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'
import { NotificationBell } from '@/features/notifications/NotificationBell'

/** App shell: persistent sidebar + top bar + routed content area (Outlet). */
export function AppLayout() {
  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b px-6">
          <h1 className="text-sm font-medium text-muted-foreground">
            Personal Productivity &amp; Discipline Tracker
          </h1>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
