import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PRIORITY_OPTIONS } from '../constants'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  category_id: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  scheduled_start: z.string().optional(),
  scheduled_end: z.string().optional(),
  estimated_minutes: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
})

const EMPTY = {
  title: '',
  category_id: '',
  priority: 'medium',
  scheduled_start: '',
  scheduled_end: '',
  estimated_minutes: '',
  description: '',
  notes: '',
}

/**
 * Create or edit a task. `task` null => create mode.
 * `onSubmit` receives a normalized payload (numbers/nulls coerced).
 */
export function TaskFormDialog({ open, onOpenChange, task, categories, date, onSubmit, isPending }) {
  const isEdit = !!task

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (open) {
      reset(
        task
          ? {
              title: task.title ?? '',
              category_id: task.category_id ? String(task.category_id) : '',
              priority: task.priority ?? 'medium',
              scheduled_start: task.scheduled_start ?? '',
              scheduled_end: task.scheduled_end ?? '',
              estimated_minutes: task.estimated_minutes ? String(task.estimated_minutes) : '',
              description: task.description ?? '',
              notes: task.notes ?? '',
            }
          : EMPTY,
      )
    }
  }, [open, task, reset])

  const submit = (values) => {
    onSubmit({
      title: values.title,
      category_id: values.category_id ? Number(values.category_id) : null,
      priority: values.priority,
      scheduled_date: date,
      scheduled_start: values.scheduled_start || null,
      scheduled_end: values.scheduled_end || null,
      estimated_minutes: values.estimated_minutes ? Number(values.estimated_minutes) : null,
      description: values.description || null,
      notes: values.notes || null,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit task' : 'New task'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the task details.' : 'Schedule a new activity for the day.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register('title')} placeholder="e.g. Morning run" />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Controller
                control={control}
                name="category_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start">Start</Label>
              <Input id="start" type="time" {...register('scheduled_start')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">End</Label>
              <Input id="end" type="time" {...register('scheduled_end')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="est">Est. mins</Label>
              <Input id="est" type="number" min={0} {...register('estimated_minutes')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={2} {...register('description')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" rows={2} {...register('notes')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
