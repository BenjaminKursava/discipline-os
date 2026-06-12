import { useState } from 'react'
import { Plus, Trash2, Loader2, Video, MapPin, Users, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useMeetings, useCreateMeeting, useDeleteMeeting } from '../hooks'

const EMPTY = {
  title: '', scheduled_at: '', duration_minutes: '30', location: '', attendees: '',
}

export function MeetingsPanel() {
  const { data: meetings = [], isLoading } = useMeetings()
  const create = useCreateMeeting()
  const del = useDeleteMeeting()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    create.mutate(
      {
        title: form.title,
        scheduled_at: form.scheduled_at.replace('T', ' ') + ':00',
        duration_minutes: Number(form.duration_minutes) || 30,
        location: form.location || null,
        attendees: form.attendees
          ? form.attendees.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      },
      { onSuccess: () => { setForm(EMPTY); setOpen(false) } },
    )
  }

  const fmt = (iso) =>
    new Date(iso).toLocaleString([], {
      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Scheduled meetings, notes and follow-ups.</p>
        <Button onClick={() => { setForm(EMPTY); setOpen(true) }}>
          <Plus className="size-4" /> Schedule meeting
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : meetings.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          No meetings scheduled.
        </div>
      ) : (
        <div className="space-y-2">
          {meetings.map((m) => (
            <div key={m.id} className="flex items-start justify-between gap-3 rounded-lg border p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{m.title}</p>
                  {m.is_past && <Badge variant="secondary">Past</Badge>}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="size-3" /> {fmt(m.scheduled_at)} · {m.duration_minutes}m</span>
                  {m.location && <span className="flex items-center gap-1"><MapPin className="size-3" /> {m.location}</span>}
                  {m.meeting_link && <span className="flex items-center gap-1"><Video className="size-3" /> link</span>}
                  {m.attendees?.length > 0 && (
                    <span className="flex items-center gap-1"><Users className="size-3" /> {m.attendees.join(', ')}</span>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="size-8 text-destructive" onClick={() => del.mutate(m.id)}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule meeting</DialogTitle>
            <DialogDescription>Add a meeting with attendees.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="m-title">Title</Label>
              <Input id="m-title" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="m-when">When</Label>
                <Input id="m-when" type="datetime-local" value={form.scheduled_at} onChange={(e) => set('scheduled_at', e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-dur">Duration (mins)</Label>
                <Input id="m-dur" type="number" min="5" value={form.duration_minutes} onChange={(e) => set('duration_minutes', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-loc">Location</Label>
              <Input id="m-loc" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Room / link" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-att">Attendees (comma-separated)</Label>
              <Input id="m-att" value={form.attendees} onChange={(e) => set('attendees', e.target.value)} placeholder="Alice, Bob" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="size-4 animate-spin" />}
                Schedule
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
