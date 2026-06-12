import { useState } from 'react'
import { cn } from '@/lib/utils'
import { weekDays, weekdayShort, dayNum, todayISO } from '@/lib/date'
import { PriorityBadge } from '@/features/tasks/components/TaskBadges'
import { useMoveTaskToDate } from './hooks'

/** A draggable task chip used inside the week/month grids. */
function TaskChip({ task, onDragStart }) {
  const done = task.status === 'completed'
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      className={cn(
        'cursor-grab rounded-md border bg-card p-2 text-xs shadow-sm active:cursor-grabbing',
        done && 'opacity-60',
        task.is_overdue && !done && 'border-danger/40',
      )}
    >
      <div className="flex items-center gap-1.5">
        {task.category && (
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: task.category.color }} />
        )}
        <span className={cn('truncate font-medium', done && 'line-through text-muted-foreground')}>
          {task.title}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{task.scheduled_start || '—'}</span>
        <PriorityBadge priority={task.priority} />
      </div>
    </div>
  )
}

export function WeekGrid({ anchorIso, rangeFrom, rangeTo, tasks }) {
  const days = weekDays(anchorIso)
  const move = useMoveTaskToDate(rangeFrom, rangeTo)
  const [dragOver, setDragOver] = useState(null)
  const today = todayISO()

  const byDay = days.reduce((acc, iso) => {
    acc[iso] = tasks.filter((t) => t.scheduled_date === iso)
    return acc
  }, {})

  const onDragStart = (e, task) => {
    e.dataTransfer.setData('text/plain', String(task.id))
    e.dataTransfer.effectAllowed = 'move'
  }
  const onDrop = (e, iso) => {
    e.preventDefault()
    setDragOver(null)
    const id = Number(e.dataTransfer.getData('text/plain'))
    const task = tasks.find((t) => t.id === id)
    if (id && task && task.scheduled_date !== iso) {
      move.mutate({ id, date: iso })
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-7">
      {days.map((iso) => (
        <div
          key={iso}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(iso)
          }}
          onDragLeave={() => setDragOver((d) => (d === iso ? null : d))}
          onDrop={(e) => onDrop(e, iso)}
          className={cn(
            'flex min-h-48 flex-col rounded-lg border p-2 transition-colors',
            iso === today && 'border-primary/50 bg-primary/5',
            dragOver === iso && 'border-primary bg-primary/10 ring-1 ring-primary',
          )}
        >
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-medium text-muted-foreground">{weekdayShort(iso)}</span>
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-xs font-semibold',
                iso === today && 'bg-primary text-primary-foreground',
              )}
            >
              {dayNum(iso)}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            {byDay[iso].map((task) => (
              <TaskChip key={task.id} task={task} onDragStart={onDragStart} />
            ))}
            {byDay[iso].length === 0 && (
              <span className="px-1 text-[10px] text-muted-foreground/60">—</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
