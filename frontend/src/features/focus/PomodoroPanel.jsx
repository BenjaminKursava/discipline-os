import { useEffect, useRef, useState } from 'react'
import {
  Play, Pause, RotateCcw, Maximize, Minimize, Brain, CheckCircle2,
} from 'lucide-react'
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { playSuccess } from '@/lib/sound'
import { notify } from '@/lib/notifications'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTasks } from '@/features/tasks/hooks'
import { useFocusToday, useStartFocus, useStopFocus } from './hooks'

const WORK_MIN = 25
const BREAK_MIN = 5

const MOTIVATION = [
  'Deep work beats busy work.',
  'One task. Full attention.',
  'Discipline is choosing what you want most over what you want now.',
  'Small steps every day.',
  'Focus is a superpower.',
]

export function PomodoroPanel() {
  const { user } = useAuth()
  const soundEnabled = user?.settings?.sound_enabled ?? true
  const today = new Date().toISOString().slice(0, 10)
  const { data: tasks = [] } = useTasks(today)
  const { data: focusToday } = useFocusToday()
  const startFocus = useStartFocus()
  const stopFocus = useStopFocus()

  const [mode, setMode] = useState('work') // 'work' | 'break'
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(WORK_MIN * 60)
  const [taskId, setTaskId] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const containerRef = useRef(null)
  const tickRef = useRef(null)

  const totalForMode = (mode === 'work' ? WORK_MIN : BREAK_MIN) * 60
  const pendingTasks = tasks.filter((t) => t.status !== 'completed')
  const activeTask = pendingTasks.find((t) => String(t.id) === taskId)
  const motivation = MOTIVATION[Math.floor(remaining / 60) % MOTIVATION.length]

  // Countdown
  useEffect(() => {
    if (!running) return
    tickRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(tickRef.current)
          handleComplete()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(tickRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const handleComplete = () => {
    setRunning(false)
    if (soundEnabled) playSuccess()
    if (mode === 'work') {
      stopFocus.mutate({ completed: true })
      notify('Pomodoro complete 🎉', { body: 'Great focus! Take a short break.' })
      setMode('break')
      setRemaining(BREAK_MIN * 60)
    } else {
      notify('Break over ☕', { body: 'Back to work — start your next focus block.' })
      setMode('work')
      setRemaining(WORK_MIN * 60)
    }
  }

  const handleStartPause = () => {
    if (running) {
      setRunning(false)
      if (mode === 'work') stopFocus.mutate({ completed: false })
      return
    }
    if (mode === 'work') {
      startFocus.mutate({
        task_id: taskId ? Number(taskId) : null,
        planned_minutes: WORK_MIN,
        type: 'pomodoro',
      })
    }
    setRunning(true)
  }

  const handleReset = () => {
    setRunning(false)
    if (mode === 'work') stopFocus.mutate({ completed: false })
    setRemaining(totalForMode)
  }

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen?.()
      setFullscreen(true)
    } else {
      await document.exitFullscreen?.()
      setFullscreen(false)
    }
  }
  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  const progress = 1 - remaining / totalForMode

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex flex-col items-center gap-6',
        fullscreen && 'h-screen justify-center bg-background',
      )}
    >
      {/* Today stats */}
      <div className="flex gap-6 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><Brain className="size-4" /> {focusToday?.total_minutes ?? 0}m focused today</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="size-4" /> {focusToday?.completed_pomodoros ?? 0} pomodoros</span>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className={cn(mode === 'break' && 'text-success')}>
              {mode === 'work' ? 'Focus' : 'Break'}
            </span>
            <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
              {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          {/* Circular timer */}
          <div className="relative flex size-56 items-center justify-center">
            <svg className="absolute size-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted" />
              <circle
                cx="50" cy="50" r="45" fill="none"
                stroke="currentColor" strokeWidth="6" strokeLinecap="round"
                className={mode === 'work' ? 'text-primary' : 'text-success'}
                strokeDasharray={2 * Math.PI * 45}
                strokeDashoffset={2 * Math.PI * 45 * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="text-center">
              <div className="font-mono text-5xl font-bold tabular-nums">{mm}:{ss}</div>
              {activeTask && mode === 'work' && (
                <div className="mt-1 max-w-[10rem] truncate text-xs text-muted-foreground">{activeTask.title}</div>
              )}
            </div>
          </div>

          <p className="text-center text-sm italic text-muted-foreground">&ldquo;{motivation}&rdquo;</p>

          {/* Task selector (work mode, idle) */}
          {mode === 'work' && !running && (
            <div className="w-full max-w-xs">
              <Select value={taskId} onValueChange={setTaskId}>
                <SelectTrigger>
                  <SelectValue placeholder="Focus on a task (optional)…" />
                </SelectTrigger>
                <SelectContent>
                  {pendingTasks.length === 0 && (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No pending tasks today</div>
                  )}
                  {pendingTasks.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>{t.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex gap-2">
            <Button size="lg" onClick={handleStartPause}>
              {running ? <><Pause className="size-4" /> Pause</> : <><Play className="size-4" /> Start</>}
            </Button>
            <Button size="lg" variant="outline" onClick={handleReset}>
              <RotateCcw className="size-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
