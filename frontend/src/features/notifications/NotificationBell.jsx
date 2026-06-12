import { useState } from 'react'
import { Bell, CheckCheck, Info, AlertTriangle, Clock, Loader2 } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useUnreadCount, useNotifications, useNotificationActions } from './hooks'

const LEVEL_ICON = {
  info: Info,
  warning: AlertTriangle,
  danger: AlertTriangle,
  success: CheckCheck,
}
const LEVEL_COLOR = {
  info: 'text-primary',
  warning: 'text-warning',
  danger: 'text-danger',
  success: 'text-success',
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { data: unread = 0 } = useUnreadCount()
  const { data, isLoading } = useNotifications(open)
  const { markRead, markAllRead } = useNotificationActions()

  const items = data?.notifications ?? []

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="text-sm font-semibold">Notifications</span>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => markAllRead.mutate()}>
              <CheckCheck className="size-3.5" /> Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">You&apos;re all caught up 🎉</p>
          ) : (
            items.map((n) => {
              const Icon = LEVEL_ICON[n.level] ?? Info
              return (
                <button
                  key={n.id}
                  onClick={() => !n.read && markRead.mutate(n.id)}
                  className={cn(
                    'flex w-full items-start gap-3 border-b px-3 py-2.5 text-left transition-colors hover:bg-accent/50',
                    !n.read && 'bg-primary/5',
                  )}
                >
                  <Icon className={cn('mt-0.5 size-4 shrink-0', LEVEL_COLOR[n.level])} />
                  <div className="min-w-0 flex-1">
                    <p className={cn('truncate text-sm', !n.read && 'font-medium')}>{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground/70">{timeAgo(n.created_at)}</p>
                  </div>
                  {!n.read && <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />}
                </button>
              )
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
