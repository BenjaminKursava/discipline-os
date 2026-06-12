import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import {
  Camera, Film, ThumbsUp, Tv, Globe, Users, MoreHorizontal,
  Square, AlertTriangle, Plus, Loader2, Timer,
} from 'lucide-react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { playWarning } from '@/lib/sound'
import { notify } from '@/lib/notifications'
import { useAuth } from '@/features/auth/AuthProvider'
import {
  useDistractions, useDistractionReport,
  useStartDistraction, useStopDistraction, useManualDistraction,
} from './hooks'
import { SOURCE_LABELS } from './api'

const SOURCES = [
  { key: 'instagram', icon: Camera, color: '#ec4899' },
  { key: 'youtube_shorts', icon: Film, color: '#ef4444' },
  { key: 'facebook', icon: ThumbsUp, color: '#3b82f6' },
  { key: 'netflix', icon: Tv, color: '#dc2626' },
  { key: 'browsing', icon: Globe, color: '#64748b' },
  { key: 'social_media', icon: Users, color: '#a855f7' },
  { key: 'other', icon: MoreHorizontal, color: '#94a3b8' },
]

function fmtClock(totalSec) {
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
function fmtMins(totalSec) {
  const m = Math.round(totalSec / 60)
  if (m < 60) return `${m}m`
  return `${Math.floor(m / 60)}h ${m % 60}m`
}

export function DistractionsPanel({ onStartFocus }) {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const { data: distractions = [] } = useDistractions()
  const { data: report } = useDistractionReport()
  const start = useStartDistraction()
  const stop = useStopDistraction()
  const manual = useManualDistraction()

  const active = distractions.find((d) => d.is_active)
  const [elapsed, setElapsed] = useState(0)
  const [alertOpen, setAlertOpen] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualForm, setManualForm] = useState({ source: 'instagram', minutes: '' })
  const firedRef = useRef({ ten: false, thirty: false })

  // Tick the live elapsed timer once per second while a distraction is active.
  useEffect(() => {
    if (!active) {
      setElapsed(0)
      firedRef.current = { ten: false, thirty: false }
      return
    }
    const startMs = new Date(active.started_at).getTime()
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [active])

  // Threshold reminders at 10 and 30 minutes.
  useEffect(() => {
    if (!active) return
    if (elapsed >= 600 && !firedRef.current.ten) {
      firedRef.current.ten = true
      if (soundEnabled) playWarning()
      notify('Still scrolling? ⏰', { body: `${fmtMins(elapsed)} on ${SOURCE_LABELS[active.source]}. Time to refocus.` })
    }
    if (elapsed >= 1800 && !firedRef.current.thirty) {
      firedRef.current.thirty = true
      if (soundEnabled) playWarning()
      notify('30+ minutes wasted 🔴', { body: 'That is a big chunk of your day. Stop now.' })
    }
  }, [elapsed, active, soundEnabled])

  const over10 = elapsed >= 600
  const over30 = elapsed >= 1800

  const beginDistraction = (source) => {
    start.mutate(source, {
      onSuccess: () => {
        if (soundEnabled) playWarning()
        notify('Focus Alert ⚠', { body: 'You marked a doomscrolling activity.' })
        setAlertOpen(true)
      },
    })
  }

  const submitManual = (e) => {
    e.preventDefault()
    manual.mutate(
      { source: manualForm.source, minutes: Number(manualForm.minutes) },
      { onSuccess: () => { setManualForm({ source: 'instagram', minutes: '' }); setManualOpen(false) } },
    )
  }

  const trendData = useMemo(
    () => (report?.trend ?? []).map((d) => ({
      day: new Date(d.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }),
      minutes: d.minutes,
    })),
    [report],
  )

  const bySource = report?.by_source ?? {}

  return (
    <div className="space-y-6">
      {/* Active timer or source picker */}
      {active ? (
        <Card className={cn(over30 ? 'border-danger' : over10 ? 'border-warning' : 'border-primary')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {(over10) && <AlertTriangle className={cn('size-5', over30 ? 'text-danger' : 'text-warning')} />}
              Tracking: {SOURCE_LABELS[active.source]}
            </CardTitle>
            <CardDescription>
              {over30 ? 'Over 30 minutes — stop now.' : over10 ? 'Over 10 minutes — wrap it up.' : 'Distraction timer running.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className={cn('font-mono text-4xl font-bold tabular-nums', over30 ? 'text-danger' : over10 ? 'text-warning' : '')}>
              {fmtClock(elapsed)}
            </span>
            <Button variant="destructive" onClick={() => stop.mutate()} disabled={stop.isPending}>
              <Square className="size-4" /> Stop &amp; refocus
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Distraction tracker</CardTitle>
            <CardDescription>Tap a source to start a timer, or log time manually.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SOURCES.map(({ key, icon: Icon, color }) => (
                <button
                  key={key}
                  onClick={() => beginDistraction(key)}
                  className="flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors hover:bg-accent"
                >
                  <Icon className="size-5" style={{ color }} />
                  {SOURCE_LABELS[key]}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setManualOpen(true)}>
              <Plus className="size-4" /> Log manually
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Daily report */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s wasted time</CardTitle>
            <CardDescription>
              Total:{' '}
              <span className="font-semibold text-danger">{fmtMins(report?.today_total_seconds ?? 0)}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.keys(bySource).length === 0 ? (
              <p className="text-sm text-muted-foreground">No distractions logged today. 🎉</p>
            ) : (
              Object.entries(bySource)
                .sort((a, b) => b[1] - a[1])
                .map(([source, seconds]) => {
                  const total = report?.today_total_seconds || 1
                  const pct = Math.round((seconds / total) * 100)
                  return (
                    <div key={source}>
                      <div className="flex justify-between text-sm">
                        <span>{SOURCE_LABELS[source] ?? source}</span>
                        <span className="text-muted-foreground">{fmtMins(seconds)}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-danger" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This week</CardTitle>
            <CardDescription>Daily wasted minutes · total {fmtMins(report?.week_total_seconds ?? 0)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(v) => [`${v} min`, 'Wasted']}
                  />
                  <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                    {trendData.map((d, i) => (
                      <Cell key={i} fill={d.minutes >= 60 ? '#ef4444' : '#f59e0b'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Focus Alert popup */}
      <Dialog open={alertOpen} onOpenChange={setAlertOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="size-5" /> Focus Alert
            </DialogTitle>
            <DialogDescription>
              You marked a doomscrolling activity. Return to work?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:flex-col sm:gap-2">
            <Button
              className="w-full"
              onClick={() => { stop.mutate(); setAlertOpen(false) }}
            >
              Resume work
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => { stop.mutate(); setAlertOpen(false); onStartFocus?.() }}
            >
              <Timer className="size-4" /> Start Focus Mode
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => setAlertOpen(false)}>
              Ignore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual log dialog */}
      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log distraction</DialogTitle>
            <DialogDescription>Record time you already spent.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitManual} className="space-y-4">
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={manualForm.source} onValueChange={(v) => setManualForm((f) => ({ ...f, source: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SOURCES.map(({ key }) => (
                    <SelectItem key={key} value={key}>{SOURCE_LABELS[key]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-min">Minutes</Label>
              <Input id="d-min" type="number" min="1" value={manualForm.minutes} onChange={(e) => setManualForm((f) => ({ ...f, minutes: e.target.value }))} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setManualOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={manual.isPending}>
                {manual.isPending && <Loader2 className="size-4 animate-spin" />}
                Log
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
