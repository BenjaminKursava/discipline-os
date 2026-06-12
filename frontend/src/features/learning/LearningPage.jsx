import { useState } from 'react'
import { Plus, Flame, Clock, Trash2, Loader2, GraduationCap, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useLearningItems, useCreateLearning, useDeleteLearning, useLogLearning } from './hooks'

const QUICK = [15, 30, 60]

function LearningCard({ item, onLog, onDelete, logging }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium">{item.topic}</p>
          {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
        </div>
        <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => onDelete(item)}>
          <Trash2 className="size-4" />
        </Button>
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="size-3" /> {item.hours_spent}h{item.goal_hours ? ` / ${item.goal_hours}h` : ''}</span>
          <span className="flex items-center gap-1 text-orange-500"><Flame className="size-3" /> {item.current_streak}d</span>
        </div>
        <Progress value={item.progress_pct} indicatorClassName="bg-chart-4" />
        <p className="text-right text-xs text-muted-foreground">{item.progress_pct}%</p>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Log:</span>
        {QUICK.map((m) => (
          <Button key={m} variant="outline" size="sm" className="h-7 px-2 text-xs" disabled={logging} onClick={() => onLog(item, m)}>
            +{m}m
          </Button>
        ))}
      </div>
    </div>
  )
}

export function LearningPage() {
  const { data: items = [], isLoading } = useLearningItems()
  const create = useCreateLearning()
  const del = useDeleteLearning()
  const log = useLogLearning()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ topic: '', goal_hours: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    create.mutate(
      { topic: form.topic, goal_hours: form.goal_hours ? Number(form.goal_hours) : null },
      { onSuccess: () => { setForm({ topic: '', goal_hours: '' }); setOpen(false) } },
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Learning</h2>
          <p className="text-muted-foreground">Track learning hours, progress and streaks.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New goal
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <GraduationCap className="mx-auto mb-2 size-8 opacity-50" />
          No learning goals yet. Add React, Laravel, ERPNext and more.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <LearningCard
              key={item.id}
              item={item}
              logging={log.isPending}
              onLog={(it, m) => log.mutate({ id: it.id, minutes: m })}
              onDelete={setConfirmDelete}
            />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New learning goal</DialogTitle>
            <DialogDescription>Set a topic and an optional hours goal.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="l-topic">Topic</Label>
              <Input id="l-topic" value={form.topic} onChange={(e) => set('topic', e.target.value)} placeholder="e.g. React" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-goal">Goal hours (optional)</Label>
              <Input id="l-goal" type="number" min="0" step="0.5" value={form.goal_hours} onChange={(e) => set('goal_hours', e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="size-4 animate-spin" />}
                <Timer className="size-4" /> Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete learning goal?</DialogTitle>
            <DialogDescription>"{confirmDelete?.topic}" and its logs will be removed.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { del.mutate(confirmDelete.id); setConfirmDelete(null) }}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
