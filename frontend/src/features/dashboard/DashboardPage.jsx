import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Legend,
} from 'recharts'
import {
  Gauge, Brain, HeartPulse, GraduationCap, Scale,
  ListTodo, CheckCircle2, Clock4, AlertTriangle, Timer, Briefcase, Flame, Loader2,
} from 'lucide-react'
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthProvider'
import { ScoreRing } from './components/ScoreRing'
import { StatCard } from './components/StatCard'
import { useDashboard, useAnalytics } from './hooks'

const RANGES = [7, 14, 30]

export function DashboardPage() {
  const { user } = useAuth()
  const [days, setDays] = useState(14)
  const { data, isLoading } = useDashboard()
  const { data: series = [] } = useAnalytics(days)

  const scores = data?.scores
  const w = data?.widgets

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-muted-foreground">Your productivity and discipline at a glance.</p>
      </div>

      {isLoading || !scores ? (
        <div className="flex justify-center py-20"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <>
          {/* Score rings */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <ScoreRing value={scores.productivity} label="Productivity" colorClass="text-primary" icon={Gauge} />
            <ScoreRing value={scores.focus} label="Focus" colorClass="text-chart-4" icon={Brain} />
            <ScoreRing value={scores.health} label="Health" colorClass="text-success" icon={HeartPulse} />
            <ScoreRing value={scores.learning} label="Learning" colorClass="text-chart-3" icon={GraduationCap} />
            <ScoreRing value={scores.work_life_balance} label="Work-Life Balance" colorClass="text-chart-5" icon={Scale} />
          </div>

          {/* Widget stats */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard icon={ListTodo} value={w.today_tasks} label="Today's tasks" />
            <StatCard icon={CheckCircle2} value={w.completed_tasks} label="Completed" accent="text-success" />
            <StatCard icon={Clock4} value={w.pending_tasks} label="Pending" accent="text-warning" />
            <StatCard icon={AlertTriangle} value={w.overdue_tasks} label="Overdue" accent="text-danger" />
            <StatCard icon={Briefcase} value={`${w.hours_worked}h`} label="Hours worked" />
            <StatCard icon={Timer} value={`${w.focus_minutes}m`} label="Focus time" accent="text-chart-4" />
            <StatCard icon={AlertTriangle} value={`${w.wasted_minutes}m`} label="Hours wasted" accent="text-danger" />
            <StatCard icon={Flame} value={w.longest_streak} label="Best streak" accent="text-orange-500" hint="days" />
          </div>

          {/* Range selector */}
          <div className="flex items-center justify-end gap-1">
            {RANGES.map((r) => (
              <Button key={r} size="sm" variant={days === r ? 'default' : 'outline'} onClick={() => setDays(r)}>
                {r}d
              </Button>
            ))}
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Productivity &amp; Habits</CardTitle></CardHeader>
              <CardContent>
                <ChartFrame>
                  <AreaChart data={series}>
                    <defs>
                      <linearGradient id="gProd" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gHab" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(142.1 76.2% 36.3%)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(142.1 76.2% 36.3%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} domain={[0, 100]} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="productivity" name="Productivity %" stroke="hsl(221.2 83.2% 53.3%)" fill="url(#gProd)" />
                    <Area type="monotone" dataKey="habits" name="Habits %" stroke="hsl(142.1 76.2% 36.3%)" fill="url(#gHab)" />
                  </AreaChart>
                </ChartFrame>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Focus vs Distraction (minutes)</CardTitle></CardHeader>
              <CardContent>
                <ChartFrame>
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="focus_minutes" name="Focus" fill="hsl(280 65% 60%)" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="wasted_minutes" name="Wasted" fill="hsl(0 84.2% 60.2%)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ChartFrame>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Learning minutes</CardTitle></CardHeader>
              <CardContent>
                <ChartFrame height={180}>
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v) => [`${v} min`, 'Learning']} />
                    <Bar dataKey="learning_minutes" fill="hsl(38 92% 50%)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ChartFrame>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function ChartFrame({ children, height = 220 }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}
