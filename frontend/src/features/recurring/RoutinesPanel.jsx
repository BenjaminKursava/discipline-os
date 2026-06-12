import { useState } from 'react'
import { Plus, Repeat, Pencil, Trash2, Sparkles, Clock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { PriorityBadge } from '@/features/tasks/components/TaskBadges'
import { useCategories } from '@/features/tasks/hooks'
import { RuleFormDialog } from './RuleFormDialog'
import { describeRecurrence } from './constants'
import {
  useRecurringRules,
  useSaveRecurringRule,
  useDeleteRecurringRule,
  useGenerateRecurring,
} from './hooks'

export function RoutinesPanel() {
  const { data: rules = [], isLoading } = useRecurringRules()
  const { data: categories = [] } = useCategories()
  const save = useSaveRecurringRule()
  const del = useDeleteRecurringRule()
  const generate = useGenerateRecurring()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }
  const openEdit = (rule) => {
    setEditing(rule)
    setDialogOpen(true)
  }

  const handleSubmit = (payload) =>
    save.mutate(payload, { onSuccess: () => setDialogOpen(false) })

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Routines auto-generate tasks every day at 00:05. You can also generate now.
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => generate.mutate(today)}
            disabled={generate.isPending}
          >
            {generate.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            Generate today
          </Button>
          <Button onClick={openCreate}>
            <Plus className="size-4" /> New routine
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : rules.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          No routines yet. Create one to auto-schedule your day.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rules.map((rule) => (
            <div key={rule.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div
                    className="mt-0.5 flex size-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: (rule.category?.color ?? '#3b82f6') + '22' }}
                  >
                    <Repeat className="size-4" style={{ color: rule.category?.color ?? '#3b82f6' }} />
                  </div>
                  <div>
                    <p className="font-medium">{rule.title}</p>
                    <p className="text-xs text-muted-foreground">{describeRecurrence(rule)}</p>
                    {rule.start_time && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {rule.start_time}
                        {rule.end_time && `–${rule.end_time}`}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <PriorityBadge priority={rule.priority} />
                  {!rule.active && <Badge variant="secondary">Paused</Badge>}
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-1">
                <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(rule)}>
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  onClick={() => setConfirmDelete(rule)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <RuleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        rule={editing}
        categories={categories}
        onSubmit={handleSubmit}
        isPending={save.isPending}
      />

      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete routine?</DialogTitle>
            <DialogDescription>
              "{confirmDelete?.title}" will stop generating tasks. Existing tasks stay.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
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
    </div>
  )
}
