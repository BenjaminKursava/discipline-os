import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Copy,
  CalendarPlus,
  Archive,
  Trash2,
  AlertTriangle,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { playSuccess } from '@/lib/sound'
import { useAuth } from '@/features/auth/AuthProvider'
import { StatusBadge, PriorityBadge, CategoryBadge } from './TaskBadges'
import { formatDuration } from '../constants'
import { useToggleComplete, useDeleteTask, useTaskAction } from '../hooks'

export function TaskTable({ tasks, date, onEdit }) {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const toggle = useToggleComplete(date)
  const del = useDeleteTask(date)
  const actions = useTaskAction(date)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const handleToggle = (task, checked) => {
    if (checked && soundEnabled) playSuccess()
    toggle.mutate({ id: task.id, complete: checked })
  }

  if (!tasks?.length) {
    return (
      <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
        No tasks scheduled for this day.
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Task</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>End</TableHead>
              <TableHead>Est.</TableHead>
              <TableHead>Actual</TableHead>
              <TableHead className="w-32">Progress</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence initial={false}>
              {tasks.map((task) => {
                const done = task.status === 'completed'
                return (
                  <motion.tr
                    key={task.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      'border-b transition-colors hover:bg-muted/50',
                      done && 'bg-success/5',
                      task.is_overdue && 'bg-danger/5',
                    )}
                  >
                    <TableCell>
                      <Checkbox
                        checked={done}
                        onCheckedChange={(c) => handleToggle(task, c === true)}
                        aria-label="Complete task"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={cn('font-medium', done && 'text-muted-foreground line-through')}>
                          {task.title}
                        </span>
                        {task.is_overdue && (
                          <AlertTriangle className="size-3.5 text-danger" title="Overdue" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell><CategoryBadge category={task.category} /></TableCell>
                    <TableCell><PriorityBadge priority={task.priority} /></TableCell>
                    <TableCell><StatusBadge status={task.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {task.scheduled_start && task.scheduled_end
                        ? `${task.scheduled_start}–${task.scheduled_end}`
                        : task.scheduled_start || '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {task.started_at ? new Date(task.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {task.ended_at ? new Date(task.ended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </TableCell>
                    <TableCell className="text-sm">{formatDuration(task.estimated_minutes)}</TableCell>
                    <TableCell className="text-sm">{formatDuration(task.actual_minutes)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={task.progress_pct} className="w-16" />
                        <span className="text-xs text-muted-foreground">{task.progress_pct}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[140px] truncate text-sm text-muted-foreground" title={task.notes ?? ''}>
                      {task.notes || '—'}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEdit(task)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toggle.mutate({ id: task.id, complete: false })}>
                            <RotateCcw /> Reset
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => actions.duplicate.mutate(task.id)}>
                            <Copy /> Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => actions.moveTomorrow.mutate(task.id)}>
                            <CalendarPlus /> Move to tomorrow
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => actions.archive.mutate(task.id)}>
                            <Archive /> Archive
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setConfirmDelete(task)}
                          >
                            <Trash2 /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                )
              })}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>

      {/* Delete confirmation */}
      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>
              "{confirmDelete?.title}" will be permanently removed. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                del.mutate(confirmDelete.id)
                setConfirmDelete(null)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
