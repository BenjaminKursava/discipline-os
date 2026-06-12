import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarClock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { monthGrid, monthLabel, todayISO, toISO, parseISO } from '@/lib/date'
import { useTasksRange } from '@/features/planner/hooks'
import { useMeetings } from '@/features/office/hooks'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function CalendarPage() {
  const [anchor, setAnchor] = useState(() => todayISO())
  const cells = useMemo(() => monthGrid(anchor), [anchor])
  const from = cells[0].iso
  const to = cells[41].iso

  const { data: tasks = [], isLoading } = useTasksRange(from, to)
  const { data: meetings = [] } = useMeetings()

  const tasksByDay = useMemo(() => {
    const map = {}
    for (const t of tasks) (map[t.scheduled_date] ??= []).push(t)
    return map
  }, [tasks])

  const meetingsByDay = useMemo(() => {
    const map = {}
    for (const m of meetings) {
      const day = toISO(new Date(m.scheduled_at))
      ;(map[day] ??= []).push(m)
    }
    return map
  }, [meetings])

  const shiftMonth = (dir) => {
    const d = parseISO(anchor)
    d.setMonth(d.getMonth() + dir)
    setAnchor(toISO(d))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Calendar</h2>
          <p className="text-muted-foreground">{monthLabel(anchor)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" /> Tasks
            <span className="ml-2 size-2 rounded-full bg-chart-3" /> Meetings
          </span>
          <div className="flex items-center rounded-lg border">
            <Button variant="ghost" size="icon" onClick={() => shiftMonth(-1)}><ChevronLeft className="size-4" /></Button>
            <Button variant="ghost" size="sm" onClick={() => setAnchor(todayISO())}>Today</Button>
            <Button variant="ghost" size="icon" onClick={() => shiftMonth(1)}><ChevronRight className="size-4" /></Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <div className="grid grid-cols-7 border-b bg-muted/50">
            {WEEKDAYS.map((d) => (
              <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((cell) => {
              const dayTasks = tasksByDay[cell.iso] ?? []
              const dayMeetings = meetingsByDay[cell.iso] ?? []
              return (
                <div
                  key={cell.iso}
                  className={cn(
                    'flex min-h-28 flex-col gap-1 border-b border-r p-1.5',
                    !cell.inMonth && 'bg-muted/30 text-muted-foreground/50',
                  )}
                >
                  <span className={cn(
                    'flex size-6 items-center justify-center rounded-full text-xs font-medium',
                    cell.isToday && 'bg-primary text-primary-foreground',
                  )}>
                    {cell.day}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    {dayMeetings.slice(0, 2).map((m) => (
                      <div key={`m${m.id}`} className="flex items-center gap-1 truncate rounded bg-chart-3/15 px-1 py-0.5 text-[10px] text-chart-3">
                        <CalendarClock className="size-2.5 shrink-0" />
                        <span className="truncate">{m.title}</span>
                      </div>
                    ))}
                    {dayTasks.slice(0, 3 - Math.min(2, dayMeetings.length)).map((t) => (
                      <div key={`t${t.id}`} className="flex items-center gap-1 truncate rounded bg-muted px-1 py-0.5 text-[10px]">
                        {t.category && <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: t.category.color }} />}
                        <span className={cn('truncate', t.status === 'completed' && 'line-through')}>{t.title}</span>
                      </div>
                    ))}
                    {dayTasks.length + dayMeetings.length > 3 && (
                      <span className="px-1 text-[10px] text-muted-foreground">
                        +{dayTasks.length + dayMeetings.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
