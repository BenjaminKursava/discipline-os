import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { PRIORITY_OPTIONS } from '@/features/tasks/constants'
import { WEEKDAYS, FREQUENCY_OPTIONS } from './constants'

const EMPTY = {
  title: '',
  category_id: '',
  priority: 'medium',
  frequency: 'daily',
  days_of_week: [],
  day_of_month: '',
  start_time: '',
  end_time: '',
  estimated_minutes: '',
}

/** Create / edit a recurring routine. `rule` null => create mode. */
export function RuleFormDialog({ open, onOpenChange, rule, categories, onSubmit, isPending }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(
      rule
        ? {
            title: rule.title ?? '',
            category_id: rule.category_id ? String(rule.category_id) : '',
            priority: rule.priority ?? 'medium',
            frequency: rule.frequency ?? 'daily',
            days_of_week: rule.days_of_week ?? [],
            day_of_month: rule.day_of_month ? String(rule.day_of_month) : '',
            start_time: rule.start_time ?? '',
            end_time: rule.end_time ?? '',
            estimated_minutes: rule.estimated_minutes ? String(rule.estimated_minutes) : '',
          }
        : EMPTY,
    )
  }, [open, rule])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleDay = (d) =>
    setForm((f) => ({
      ...f,
      days_of_week: f.days_of_week.includes(d)
        ? f.days_of_week.filter((x) => x !== d)
        : [...f.days_of_week, d].sort((a, b) => a - b),
    }))

  const needsDays = form.frequency === 'weekly' || form.frequency === 'custom'
  const needsDom = form.frequency === 'monthly'

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('Title is required.')
    if (needsDays && form.days_of_week.length === 0)
      return setError('Select at least one day.')
    if (needsDom && !form.day_of_month) return setError('Day of month is required.')

    onSubmit({
      id: rule?.id,
      title: form.title,
      category_id: form.category_id ? Number(form.category_id) : null,
      priority: form.priority,
      frequency: form.frequency,
      days_of_week: needsDays ? form.days_of_week : null,
      day_of_month: needsDom ? Number(form.day_of_month) : null,
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      estimated_minutes: form.estimated_minutes ? Number(form.estimated_minutes) : null,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{rule ? 'Edit routine' : 'New routine'}</DialogTitle>
          <DialogDescription>
            Define a recurring activity. Tasks are generated automatically each day.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="space-y-2">
            <Label htmlFor="r-title">Title</Label>
            <Input id="r-title" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Wake up" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category_id} onValueChange={(v) => set('category_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
          </div>

          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={form.frequency} onValueChange={(v) => set('frequency', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {needsDays && (
            <div className="space-y-2">
              <Label>Days</Label>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((d) => (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() => toggleDay(d.value)}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      form.days_of_week.includes(d.value)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'hover:bg-accent',
                    )}
                  >
                    {d.short}
                  </button>
                ))}
              </div>
            </div>
          )}

          {needsDom && (
            <div className="space-y-2">
              <Label htmlFor="dom">Day of month</Label>
              <Input
                id="dom"
                type="number"
                min={1}
                max={31}
                value={form.day_of_month}
                onChange={(e) => set('day_of_month', e.target.value)}
                className="w-28"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="r-start">Start</Label>
              <Input id="r-start" type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-end">End</Label>
              <Input id="r-end" type="time" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-est">Est. mins</Label>
              <Input id="r-est" type="number" min={0} value={form.estimated_minutes} onChange={(e) => set('estimated_minutes', e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {rule ? 'Save changes' : 'Create routine'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
