import { cn } from '@/lib/utils'
import { monthGrid } from '@/lib/date'

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Month calendar. Each cell shows the day number, up to two task chips and a
 * "+N more" overflow. Clicking a day calls onSelectDay(iso).
 */
export function MonthGrid({ anchorIso, tasks, onSelectDay }) {
  const cells = monthGrid(anchorIso)

  const byDay = tasks.reduce((acc, t) => {
    ;(acc[t.scheduled_date] ??= []).push(t)
    return acc
  }, {})

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="grid grid-cols-7 border-b bg-muted/50">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell) => {
          const dayTasks = byDay[cell.iso] ?? []
          const done = dayTasks.filter((t) => t.status === 'completed').length
          return (
            <button
              type="button"
              key={cell.iso}
              onClick={() => onSelectDay(cell.iso)}
              className={cn(
                'flex min-h-24 flex-col gap-1 border-b border-r p-1.5 text-left transition-colors hover:bg-accent/50',
                !cell.inMonth && 'bg-muted/30 text-muted-foreground/50',
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full text-xs font-medium',
                    cell.isToday && 'bg-primary text-primary-foreground',
                  )}
                >
                  {cell.day}
                </span>
                {dayTasks.length > 0 && (
                  <span className="text-[10px] text-muted-foreground">
                    {done}/{dayTasks.length}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-0.5">
                {dayTasks.slice(0, 2).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-1 truncate rounded bg-muted px-1 py-0.5 text-[10px]"
                  >
                    {t.category && (
                      <span
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: t.category.color }}
                      />
                    )}
                    <span className={cn('truncate', t.status === 'completed' && 'line-through')}>
                      {t.title}
                    </span>
                  </div>
                ))}
                {dayTasks.length > 2 && (
                  <span className="px-1 text-[10px] text-muted-foreground">
                    +{dayTasks.length - 2} more
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
