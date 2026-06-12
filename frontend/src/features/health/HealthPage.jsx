import { useState } from 'react'
import { Plus, Flame, Trophy, Check, Trash2, Loader2, HeartPulse } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { useHabits, useCreateHabit, useDeleteHabit, useLogHabit } from './hooks'

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function HabitCard({ habit, onToggleToday, onDelete }) {
  const done = habit.today.completed
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ backgroundColor: habit.color }} />
          <div>
            <p className="font-medium">{habit.name}</p>
            <p className="text-xs text-muted-foreground">
              Target: {habit.target_per_day}
              {habit.unit ? ` ${habit.unit}` : ''} / day
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => onDelete(habit)}>
          <Trash2 className="size-4" />
        </Button>
      </div>

      <div className="mt-3 flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1 font-medium text-orange-500">
          <Flame className="size-4" /> {habit.current_streak}
          <span className="text-xs font-normal text-muted-foreground">day streak</span>
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Trophy className="size-3" /> best {habit.longest_streak}
        </span>
      </div>

      {/* Weekly dots */}
      <div className="mt-3 flex items-center gap-1.5">
        {habit.week.map((d, i) => (
          <div key={d.date} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-[10px]',
                d.completed ? 'bg-success text-white' : 'border bg-muted/40 text-muted-foreground',
              )}
              title={d.date}
            >
              {d.completed ? <Check className="size-3" strokeWidth={3} /> : ''}
            </span>
            <span className="text-[9px] text-muted-foreground">{DOW[i]}</span>
          </div>
        ))}
      </div>

      <Button
        variant={done ? 'secondary' : 'default'}
        size="sm"
        className="mt-3 w-full"
        onClick={() => onToggleToday(habit)}
      >
        {done ? 'Completed today ✓' : 'Mark done today'}
      </Button>
    </div>
  )
}

export function HealthPage() {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const { data: habits = [], isLoading } = useHabits()
  const create = useCreateHabit()
  const del = useDeleteHabit()
  const log = useLogHabit()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', unit: '', target_per_day: '1' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    create.mutate(
      {
        name: form.name,
        unit: form.unit || null,
        target_per_day: Number(form.target_per_day) || 1,
      },
      { onSuccess: () => { setForm({ name: '', unit: '', target_per_day: '1' }); setOpen(false) } },
    )
  }

  const toggleToday = (habit) => {
    if (!habit.today.completed && soundEnabled) playSuccess()
    log.mutate({ id: habit.id }) // toggle
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Health &amp; Habits</h2>
          <p className="text-muted-foreground">Daily habits with streaks and weekly tracking.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New habit
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : habits.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <HeartPulse className="mx-auto mb-2 size-8 opacity-50" />
          No habits yet. Add running, gym, water intake and more.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {habits.map((h) => (
            <HabitCard key={h.id} habit={h} onToggleToday={toggleToday} onDelete={setConfirmDelete} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New habit</DialogTitle>
            <DialogDescription>Track a daily habit with an optional target.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="h-name">Name</Label>
              <Input id="h-name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Running" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="h-target">Target / day</Label>
                <Input id="h-target" type="number" min="1" value={form.target_per_day} onChange={(e) => set('target_per_day', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="h-unit">Unit (optional)</Label>
                <Input id="h-unit" value={form.unit} onChange={(e) => set('unit', e.target.value)} placeholder="km, glasses…" />
              </div>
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

      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete habit?</DialogTitle>
            <DialogDescription>"{confirmDelete?.name}" and its history will be removed.</DialogDescription>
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
