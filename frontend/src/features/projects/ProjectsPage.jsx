import { useState } from 'react'
import {
  Plus, Trash2, Loader2, Rocket, CalendarClock, Check, AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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
import {
  useProjects, useCreateProject, useDeleteProject,
  useAddMilestone, useToggleMilestone, useDeleteMilestone,
} from './hooks'

const TYPE_LABEL = { side: 'Side project', freelance: 'Freelance', startup: 'Startup', personal: 'Personal' }
const STATUS_VARIANT = { active: 'default', paused: 'warning', completed: 'success' }

function ProjectCard({ project, onDelete }) {
  const addMilestone = useAddMilestone()
  const toggleMilestone = useToggleMilestone()
  const deleteMilestone = useDeleteMilestone()
  const [newTitle, setNewTitle] = useState('')

  const submitMilestone = (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    addMilestone.mutate(
      { projectId: project.id, title: newTitle },
      { onSuccess: () => setNewTitle('') },
    )
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          <Rocket className="mt-0.5 size-4 text-chart-3" />
          <div>
            <p className="font-medium">{project.name}</p>
            <p className="text-xs text-muted-foreground">{TYPE_LABEL[project.type]}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant={STATUS_VARIANT[project.status]}>{project.status}</Badge>
          <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => onDelete(project)}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {project.deadline && (
        <p className={cn('mt-2 flex items-center gap-1 text-xs', project.is_overdue ? 'text-danger' : 'text-muted-foreground')}>
          {project.is_overdue ? <AlertTriangle className="size-3" /> : <CalendarClock className="size-3" />}
          Due {project.deadline}
        </p>
      )}

      <div className="mt-3 space-y-1">
        <Progress value={project.progress_pct} indicatorClassName="bg-chart-3" />
        <p className="text-right text-xs text-muted-foreground">{project.progress_pct}% complete</p>
      </div>

      {/* Milestones */}
      <div className="mt-3 space-y-1">
        {project.milestones?.map((m) => (
          <div key={m.id} className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={m.completed}
              onCheckedChange={() => toggleMilestone.mutate({ projectId: project.id, milestoneId: m.id })}
            />
            <span className={cn('flex-1', m.completed && 'text-muted-foreground line-through')}>{m.title}</span>
            {m.due_date && <span className="text-xs text-muted-foreground">{m.due_date}</span>}
            <Button
              variant="ghost"
              size="icon"
              className="size-6 text-muted-foreground"
              onClick={() => deleteMilestone.mutate({ projectId: project.id, milestoneId: m.id })}
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>

      <form onSubmit={submitMilestone} className="mt-2 flex gap-2">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add milestone…"
          className="h-8 text-sm"
        />
        <Button type="submit" size="sm" variant="outline" className="h-8" disabled={addMilestone.isPending}>
          <Plus className="size-4" />
        </Button>
      </form>
    </div>
  )
}

export function ProjectsPage() {
  const { data: projects = [], isLoading } = useProjects()
  const create = useCreateProject()
  const del = useDeleteProject()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'side', deadline: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    create.mutate(
      { name: form.name, type: form.type, deadline: form.deadline || null },
      { onSuccess: () => { setForm({ name: '', type: 'side', deadline: '' }); setOpen(false) } },
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Personal Projects</h2>
          <p className="text-muted-foreground">Side projects, freelance and startups with milestones.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New project
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : projects.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <Rocket className="mx-auto mb-2 size-8 opacity-50" />
          No projects yet. Track side projects and freelance work here.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} onDelete={setConfirmDelete} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New project</DialogTitle>
            <DialogDescription>Create a project and add milestones to track progress.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="p-name">Name</Label>
              <Input id="p-name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => set('type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_LABEL).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-deadline">Deadline</Label>
                <Input id="p-deadline" type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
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
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>"{confirmDelete?.name}" and its milestones will be removed.</DialogDescription>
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
