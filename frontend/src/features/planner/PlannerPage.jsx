import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  Calendar,
  Repeat,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  todayISO,
  addDays,
  weekDays,
  monthGrid,
  monthLabel,
  parseISO,
  toISO,
} from '@/lib/date'
import { TaskTimeline } from '@/features/tasks/components/TaskTimeline'
import { RoutinesPanel } from '@/features/recurring/RoutinesPanel'
import { useTasksRange } from './hooks'
import { WeekGrid } from './WeekGrid'
import { MonthGrid } from './MonthGrid'

export function PlannerPage() {
  const [view, setView] = useState('week')
  const [anchor, setAnchor] = useState(() => todayISO())

  // Compute the inclusive date range to fetch for the active view.
  const { from, to } = useMemo(() => {
    if (view === 'day') return { from: anchor, to: anchor }
    if (view === 'week') {
      const days = weekDays(anchor)
      return { from: days[0], to: days[6] }
    }
    if (view === 'month') {
      const cells = monthGrid(anchor)
      return { from: cells[0].iso, to: cells[41].iso }
    }
    return { from: null, to: null }
  }, [view, anchor])

  const { data: tasks = [], isLoading } = useTasksRange(from, to)

  const shift = (dir) => {
    if (view === 'day') setAnchor(addDays(anchor, dir))
    else if (view === 'week') setAnchor(addDays(anchor, dir * 7))
    else if (view === 'month') {
      const d = parseISO(anchor)
      d.setMonth(d.getMonth() + dir)
      setAnchor(toISO(d))
    }
  }

  const heading = useMemo(() => {
    if (view === 'day')
      return parseISO(anchor).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })
    if (view === 'week') {
      const days = weekDays(anchor)
      const a = parseISO(days[0]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const b = parseISO(days[6]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      return `${a} – ${b}`
    }
    if (view === 'month') return monthLabel(anchor)
    return 'Routines'
  }, [view, anchor])

  const selectDay = (iso) => {
    setAnchor(iso)
    setView('day')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Planner</h2>
          <p className="text-muted-foreground">{heading}</p>
        </div>
        {view !== 'routines' && (
          <div className="flex items-center rounded-lg border">
            <Button variant="ghost" size="icon" onClick={() => shift(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setAnchor(todayISO())}>
              Today
            </Button>
            <Button variant="ghost" size="icon" onClick={() => shift(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </div>

      <Tabs value={view} onValueChange={setView}>
        <TabsList>
          <TabsTrigger value="day"><CalendarDays /> Day</TabsTrigger>
          <TabsTrigger value="week"><CalendarRange /> Week</TabsTrigger>
          <TabsTrigger value="month"><Calendar /> Month</TabsTrigger>
          <TabsTrigger value="routines"><Repeat /> Routines</TabsTrigger>
        </TabsList>

        {view !== 'routines' && isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <TabsContent value="day">
              <TaskTimeline tasks={tasks} date={anchor} />
            </TabsContent>
            <TabsContent value="week">
              <p className="mb-3 text-xs text-muted-foreground">
                Tip: drag a task to another day to reschedule it.
              </p>
              <WeekGrid anchorIso={anchor} rangeFrom={from} rangeTo={to} tasks={tasks} />
            </TabsContent>
            <TabsContent value="month">
              <MonthGrid anchorIso={anchor} tasks={tasks} onSelectDay={selectDay} />
            </TabsContent>
          </>
        )}

        <TabsContent value="routines">
          <RoutinesPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}
