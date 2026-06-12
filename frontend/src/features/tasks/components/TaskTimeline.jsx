import { motion } from 'motion/react'
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { playSuccess } from '@/lib/sound'
import { useAuth } from '@/features/auth/AuthProvider'
import { StatusBadge, PriorityBadge } from './TaskBadges'
import { formatDuration } from '../constants'
import { useToggleComplete } from '../hooks'

/** Is `task` the activity happening right now (today + within its window)? */
function isCurrent(task, isToday) {
  if (!isToday || !task.scheduled_start) return false
  const now = new Date()
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const end = task.scheduled_end || task.scheduled_start
  return task.scheduled_start <= hhmm && hhmm <= end && task.status !== 'completed'
}

export function TaskTimeline({ tasks, date }) {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const toggle = useToggleComplete(date)
  const isToday = date === new Date().toISOString().slice(0, 10)

  const handleToggle = (task, checked) => {
    if (checked && soundEnabled) playSuccess()
    toggle.mutate({ id: task.id, complete: checked })
  }

  // Timed tasks form the timeline; untimed ones are listed after.
  const timed = tasks.filter((t) => t.scheduled_start)
  const untimed = tasks.filter((t) => !t.scheduled_start)

  if (!tasks.length) {
    return (
      <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
        Nothing scheduled. Add a task to build your day.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <ol className="relative space-y-4 border-l pl-6">
        {timed.map((task) => {
          const current = isCurrent(task, isToday)
          const done = task.status === 'completed'
          return (
            <motion.li
              key={task.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative"
            >
              {/* timeline dot */}
              <span
                className={cn(
                  'absolute -left-[31px] top-1.5 flex size-3 items-center justify-center rounded-full ring-4 ring-background',
                  done ? 'bg-success' : current ? 'bg-primary' : 'bg-muted-foreground/40',
                  current && 'animate-pulse',
                )}
              />
              <div
                className={cn(
                  'rounded-lg border p-4 transition-colors',
                  current && 'border-primary bg-primary/5',
                  task.is_overdue && !done && 'border-danger/40 bg-danger/5',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={done}
                      onCheckedChange={(c) => handleToggle(task, c === true)}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={cn('font-medium', done && 'text-muted-foreground line-through')}>
                          {task.title}
                        </span>
                        {current && (
                          <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                            NOW
                          </span>
                        )}
                        {task.is_overdue && !done && (
                          <AlertTriangle className="size-3.5 text-danger" title="Overdue" />
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {task.scheduled_start}
                        {task.scheduled_end && `–${task.scheduled_end}`}
                        {task.estimated_minutes ? ` · ${formatDuration(task.estimated_minutes)}` : ''}
                      </div>
                      {task.category && (
                        <span className="mt-2 inline-flex items-center gap-1.5 text-xs">
                          <span className="size-2 rounded-full" style={{ backgroundColor: task.category.color }} />
                          {task.category.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
                {task.progress_pct > 0 && !done && (
                  <Progress value={task.progress_pct} className="mt-3" />
                )}
              </div>
            </motion.li>
          )
        })}
      </ol>

      {untimed.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium text-muted-foreground">Unscheduled</h4>
          <div className="space-y-2">
            {untimed.map((task) => {
              const done = task.status === 'completed'
              return (
                <div key={task.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox checked={done} onCheckedChange={(c) => handleToggle(task, c === true)} />
                  <span className={cn('flex-1 font-medium', done && 'text-muted-foreground line-through')}>
                    {task.title}
                  </span>
                  <PriorityBadge priority={task.priority} />
                  {done && <CheckCircle2 className="size-4 text-success" />}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
