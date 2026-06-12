import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Table as TableIcon,
  GanttChartSquare,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { TaskTable } from './components/TaskTable'
import { TaskTimeline } from './components/TaskTimeline'
import { TaskFormDialog } from './components/TaskFormDialog'
import { useTasks, useCategories, useCreateTask, useUpdateTask } from './hooks'

function toISO(d) {
  return d.toISOString().slice(0, 10)
}

function humanDate(iso) {
  const d = new Date(iso + 'T00:00:00')
  const today = toISO(new Date())
  const tomorrow = toISO(new Date(Date.now() + 86400000))
  const yesterday = toISO(new Date(Date.now() - 86400000))
  const label =
    iso === today ? 'Today' : iso === tomorrow ? 'Tomorrow' : iso === yesterday ? 'Yesterday' : ''
  const full = d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
  return label ? `${label} · ${full}` : full
}

export function TasksPage() {
  const [date, setDate] = useState(() => toISO(new Date()))
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const { data: tasks = [], isLoading } = useTasks(date)
  const { data: categories = [] } = useCategories()
  const createTask = useCreateTask(date)
  const updateTask = useUpdateTask(date)

  const shiftDate = (days) => {
    const d = new Date(date + 'T00:00:00')
    d.setDate(d.getDate() + days)
    setDate(toISO(d))
  }

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }
  const openEdit = (task) => {
    setEditing(task)
    setDialogOpen(true)
  }

  const handleSubmit = (payload) => {
    if (editing) {
      updateTask.mutate(
        { id: editing.id, ...payload },
        { onSuccess: () => setDialogOpen(false) },
      )
    } else {
      createTask.mutate(payload, { onSuccess: () => setDialogOpen(false) })
    }
  }

  const completed = tasks.filter((t) => t.status === 'completed').length
  const total = tasks.length
  const pct = total ? Math.round((completed / total) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Tasks</h2>
          <p className="text-muted-foreground">{humanDate(date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border">
            <Button variant="ghost" size="icon" onClick={() => shiftDate(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDate(toISO(new Date()))}>
              Today
            </Button>
            <Button variant="ghost" size="icon" onClick={() => shiftDate(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <Button onClick={openCreate}>
            <Plus className="size-4" /> New task
          </Button>
        </div>
      </div>

      {/* Day progress summary */}
      <div className="flex items-center gap-4 rounded-lg border bg-card p-4 text-sm">
        <span className="font-medium">
          {completed}/{total} completed
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-success transition-all" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-muted-foreground">{pct}%</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <Tabs defaultValue="table">
          <TabsList>
            <TabsTrigger value="table">
              <TableIcon /> Table
            </TabsTrigger>
            <TabsTrigger value="timeline">
              <GanttChartSquare /> Timeline
            </TabsTrigger>
          </TabsList>
          <TabsContent value="table">
            <TaskTable tasks={tasks} date={date} onEdit={openEdit} />
          </TabsContent>
          <TabsContent value="timeline">
            <TaskTimeline tasks={tasks} date={date} />
          </TabsContent>
        </Tabs>
      )}

      <TaskFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editing}
        categories={categories}
        date={date}
        onSubmit={handleSubmit}
        isPending={createTask.isPending || updateTask.isPending}
      />
    </div>
  )
}
