import { LogIn, LogOut, Coffee, Play, Loader2, Clock, AlertTriangle } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDuration } from '@/features/tasks/constants'
import {
  useAttendanceToday,
  useCheckIn,
  useCheckOut,
  useStartBreak,
  useStopBreak,
} from '../hooks'

const STATUS_LABEL = {
  not_checked_in: 'Not checked in',
  working: 'Working',
  on_break: 'On break',
  checked_out: 'Checked out',
}

const STATUS_VARIANT = {
  not_checked_in: 'secondary',
  working: 'success',
  on_break: 'warning',
  checked_out: 'secondary',
}

function timeStr(iso) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'
}

export function AttendanceCard() {
  const { data: attendance, isLoading } = useAttendanceToday()
  const checkIn = useCheckIn()
  const checkOut = useCheckOut()
  const startBreak = useStartBreak()
  const stopBreak = useStopBreak()

  const status = attendance?.status ?? 'not_checked_in'
  const busy =
    checkIn.isPending || checkOut.isPending || startBreak.isPending || stopBreak.isPending

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Attendance</CardTitle>
            <CardDescription>Today&apos;s work session</CardDescription>
          </div>
          <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <Stat label="Check in" value={timeStr(attendance?.check_in)} />
              <Stat label="Check out" value={timeStr(attendance?.check_out)} />
              <Stat label="Worked" value={formatDuration(attendance?.total_work_minutes)} icon={Clock} />
              <Stat label="Breaks" value={formatDuration(attendance?.total_break_minutes)} icon={Coffee} />
            </div>

            {attendance?.late && (
              <div className="flex items-center gap-2 text-sm text-warning">
                <AlertTriangle className="size-4" /> Checked in late
              </div>
            )}

            {attendance?.active_break && (
              <div className="rounded-md border border-warning/40 bg-warning/5 p-2 text-sm">
                On a <span className="font-medium">{attendance.active_break.type}</span> break since{' '}
                {timeStr(attendance.active_break.started_at)}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {status === 'not_checked_in' && (
                <Button onClick={() => checkIn.mutate()} disabled={busy}>
                  <LogIn className="size-4" /> Check in
                </Button>
              )}

              {status === 'working' && (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" disabled={busy}>
                        <Coffee className="size-4" /> Take a break
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {['tea', 'lunch', 'idle'].map((t) => (
                        <DropdownMenuItem key={t} onClick={() => startBreak.mutate(t)}>
                          <Coffee /> {t[0].toUpperCase() + t.slice(1)}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button variant="destructive" onClick={() => checkOut.mutate()} disabled={busy}>
                    <LogOut className="size-4" /> Check out
                  </Button>
                </>
              )}

              {status === 'on_break' && (
                <Button onClick={() => stopBreak.mutate()} disabled={busy}>
                  <Play className="size-4" /> End break
                </Button>
              )}

              {status === 'checked_out' && (
                <p className="text-sm text-muted-foreground">
                  Done for today — {formatDuration(attendance?.total_work_minutes)} worked.
                </p>
              )}
            </div>

            {attendance?.breaks?.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Breaks today</p>
                <div className="space-y-1">
                  {attendance.breaks.map((b) => (
                    <div key={b.id} className="flex items-center justify-between text-xs">
                      <span className="capitalize">{b.type}</span>
                      <span className="text-muted-foreground">
                        {timeStr(b.started_at)}–{b.ended_at ? timeStr(b.ended_at) : 'now'} ·{' '}
                        {formatDuration(b.duration_minutes)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-lg border p-2">
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        {Icon && <Icon className="size-3" />} {label}
      </p>
      <p className="font-semibold">{value}</p>
    </div>
  )
}
