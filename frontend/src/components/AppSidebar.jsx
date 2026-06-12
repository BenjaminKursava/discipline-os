import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  ListChecks,
  Briefcase,
  HeartPulse,
  GraduationCap,
  Rocket,
  Target,
  CalendarRange,
  FileBarChart,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Primary navigation. Routes are placeholders for now — each lights up
 * as its module ships in later phases.
 */
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Daily Planner', icon: CalendarDays },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/office', label: 'Office Work', icon: Briefcase },
  { to: '/health', label: 'Health', icon: HeartPulse },
  { to: '/learning', label: 'Learning', icon: GraduationCap },
  { to: '/projects', label: 'Projects', icon: Rocket },
  { to: '/focus', label: 'Focus Mode', icon: Target },
  { to: '/calendar', label: 'Calendar', icon: CalendarRange },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
          D
        </div>
        <span className="text-lg font-semibold tracking-tight">
          Discipline&nbsp;OS
        </span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t p-4 text-xs text-muted-foreground">
        v0.1 · Phase 0
      </div>
    </aside>
  )
}
