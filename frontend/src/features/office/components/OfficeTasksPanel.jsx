import { useState } from 'react'
import { Plus, Trash2, Loader2, UserCheck } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { playSuccess } from '@/lib/sound'
import { useAuth } from '@/features/auth/AuthProvider'
import { StatusBadge, PriorityBadge } from '@/features/tasks/components/TaskBadges'
import { PRIORITY_OPTIONS } from '@/features/tasks/constants'
import {
  useOfficeTasks,
  useCreateOfficeTask,
  useCompleteOfficeTask,
  useDeleteOfficeTask,
} from '../hooks'

const EMPTY = {
  title: '', department: '', priority: 'medium', deadline: '', estimated_hours: '', notes: '',
}

export function OfficeTasksPanel() {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const { data: tasks = [], isLoading } = useOfficeTasks()
  const create = useCreateOfficeTask()
  const complete = useCompleteOfficeTask()
  const del = useDeleteOfficeTask()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    create.mutate(
      {
        title: form.title,
        department: form.department || null,
        priority: form.priority,
        deadline: form.deadline || null,
        estimated_hours: form.estimated_hours ? Number(form.estimated_hours) : null,
        notes: form.notes || null,
      },
      {
        onSuccess: () => {
          setForm(EMPTY)
          setOpen(false)
        },
      },
    )
  }

  const onComplete = (task, checked) => {
    if (task.status === 'completed') return
    if (checked && soundEnabled) playSuccess()
    if (checked) complete.mutate(task.id)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Your office work items.</p>
        <Button onClick={() => { setForm(EMPTY); setOpen(true) }}>
          <Plus className="size-4" /> New office task
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          No office tasks yet.
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="w-28">Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Est. h</TableHead>
                <TableHead>Actual h</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => {
                const done = task.status === 'completed'
                return (
                  <TableRow key={task.id} className={cn(done && 'bg-success/5', task.is_overdue && 'bg-danger/5')}>
                    <TableCell>
                      <Checkbox checked={done} onCheckedChange={(c) => onComplete(task, c === true)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={cn('font-medium', done && 'line-through text-muted-foreground')}>
                          {task.title}
                        </span>
                        {task.assigned_by && (
                          <span title={`Assigned by ${task.assigned_by.name}`}>
                            <UserCheck className="size-3.5 text-primary" />
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{task.department || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{task.deadline || '—'}</TableCell>
                    <TableCell><PriorityBadge priority={task.priority} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={task.progress_pct} className="w-14" />
                        <span className="text-xs text-muted-foreground">{task.progress_pct}%</span>
                      </div>
                    </TableCell>
                    <TableCell><StatusBadge status={task.status} /></TableCell>
                    <TableCell className="text-sm">{task.estimated_hours ?? '—'}</TableCell>
                    <TableCell className="text-sm">{task.actual_hours}</TableCell>
                    <TableCell className="max-w-[120px] truncate text-sm text-muted-foreground" title={task.notes ?? ''}>
                      {task.notes || '—'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive"
                        onClick={() => del.mutate(task.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New office task</DialogTitle>
            <DialogDescription>Track a work item with hours and a deadline.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ot-title">Title</Label>
              <Input id="ot-title" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ot-dept">Department</Label>
                <Input id="ot-dept" value={form.department} onChange={(e) => set('department', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v) => set('priority', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ot-deadline">Deadline</Label>
                <Input id="ot-deadline" type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ot-est">Estimated hours</Label>
                <Input id="ot-est" type="number" step="0.5" min="0" value={form.estimated_hours} onChange={(e) => set('estimated_hours', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ot-notes">Notes</Label>
              <Textarea id="ot-notes" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="size-4 animate-spin" />}
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
