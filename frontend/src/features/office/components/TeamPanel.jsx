import { useState } from 'react'
import { Loader2, ClipboardList, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { formatDuration } from '@/features/tasks/constants'
import { PRIORITY_OPTIONS } from '@/features/tasks/constants'
import { useTeam, useTeamReport, useAssignTask } from '../hooks'

const ATT_VARIANT = {
  not_checked_in: 'secondary',
  working: 'success',
  on_break: 'warning',
  checked_out: 'secondary',
}
const ATT_LABEL = {
  not_checked_in: 'Absent',
  working: 'Working',
  on_break: 'On break',
  checked_out: 'Done',
}

export function TeamPanel() {
  const { data: members = [], isLoading } = useTeam()
  const { data: report = [] } = useTeamReport()
  const assign = useAssignTask()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ user_id: '', title: '', priority: 'medium', deadline: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const openAssign = (userId) => {
    setForm({ user_id: String(userId ?? ''), title: '', priority: 'medium', deadline: '' })
    setOpen(true)
  }

  const submit = (e) => {
    e.preventDefault()
    assign.mutate(
      {
        user_id: Number(form.user_id),
        title: form.title,
        priority: form.priority,
        deadline: form.deadline || null,
      },
      { onSuccess: () => setOpen(false) },
    )
  }

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Your direct reports — attendance and workload.</p>
        <Button onClick={() => openAssign('')}>
          <Plus className="size-4" /> Assign task
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => {
          const pct = m.tasks.total ? Math.round((m.tasks.completed / m.tasks.total) * 100) : 0
          return (
            <div key={m.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
                </div>
                <Badge variant={ATT_VARIANT[m.attendance.status]}>{ATT_LABEL[m.attendance.status]}</Badge>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Worked today</span>
                  <span>{formatDuration(m.attendance.work_minutes)}{m.attendance.late ? ' · late' : ''}</span>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-muted-foreground">
                    <span>Tasks</span>
                    <span>{m.tasks.completed}/{m.tasks.total}</span>
                  </div>
                  <Progress value={pct} />
                </div>
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => openAssign(m.id)}>
                <ClipboardList className="size-4" /> Assign task
              </Button>
            </div>
          )
        })}
        {members.length === 0 && (
          <p className="col-span-full rounded-lg border border-dashed py-12 text-center text-muted-foreground">
            No direct reports.
          </p>
        )}
      </div>

      {report.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium">Productivity report (30 days)</h4>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Days present</TableHead>
                  <TableHead>Days late</TableHead>
                  <TableHead>Avg work hrs</TableHead>
                  <TableHead>Task completion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.days_present}</TableCell>
                    <TableCell>{r.days_late}</TableCell>
                    <TableCell>{r.avg_work_hours}h</TableCell>
                    <TableCell>{r.task_completion_pct}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign task</DialogTitle>
            <DialogDescription>Create an office task for a team member.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label>Assign to</Label>
              <Select value={form.user_id} onValueChange={(v) => set('user_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select member…" /></SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="a-title">Title</Label>
              <Input id="a-title" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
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
                <Label htmlFor="a-deadline">Deadline</Label>
                <Input id="a-deadline" type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={assign.isPending || !form.user_id}>
                {assign.isPending && <Loader2 className="size-4 animate-spin" />}
                Assign
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
