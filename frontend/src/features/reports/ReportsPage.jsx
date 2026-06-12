import { useState } from 'react'
import {
  FileText, FileSpreadsheet, Download, Loader2, Gauge, Briefcase,
  GraduationCap, ShieldAlert, Flame, CheckCircle2,
} from 'lucide-react'
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { useReportPreview, useGeneratedReports, useGenerateReport, downloadReport } from './hooks'

function Stat({ icon: Icon, label, value, accent }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="size-3" /> {label}
      </p>
      <p className={`mt-0.5 text-lg font-bold ${accent ?? ''}`}>{value}</p>
    </div>
  )
}

export function ReportsPage() {
  const [type, setType] = useState('weekly')
  const { data: report, isLoading } = useReportPreview(type)
  const { data: generated = [] } = useGeneratedReports()
  const generate = useGenerateReport()

  const s = report?.summary
  const t = report?.tasks

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Reports</h2>
          <p className="text-muted-foreground">Daily, weekly and monthly summaries with export.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => generate.mutate({ type, format: 'pdf' })} disabled={generate.isPending}>
            {generate.isPending ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
            Export PDF
          </Button>
          <Button variant="outline" onClick={() => generate.mutate({ type, format: 'xlsx' })} disabled={generate.isPending}>
            <FileSpreadsheet className="size-4" /> Export Excel
          </Button>
        </div>
      </div>

      <Tabs value={type} onValueChange={setType}>
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading || !s ? (
        <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>{report.period.label}</CardTitle>
              <CardDescription>{type[0].toUpperCase() + type.slice(1)} summary</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <Stat icon={Gauge} label="Productivity" value={`${s.productivity_score}%`} accent="text-primary" />
                <Stat icon={Briefcase} label="Work" value={`${s.work_hours}h`} />
                <Stat icon={GraduationCap} label="Learning" value={`${s.learning_hours}h`} accent="text-chart-3" />
                <Stat icon={CheckCircle2} label="Focus" value={`${s.focus_minutes}m`} accent="text-chart-4" />
                <Stat icon={ShieldAlert} label="Doomscroll" value={`${s.doomscrolling_minutes}m`} accent="text-danger" />
                <Stat icon={Flame} label="Streak" value={`${s.running_streak}d`} accent="text-orange-500" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-sm font-medium">Tasks</p>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{t.total} total</Badge>
                    <Badge variant="success">{t.completed} done</Badge>
                    <Badge variant="warning">{t.pending} pending</Badge>
                    <Badge variant="danger">{t.missed} missed</Badge>
                  </div>
                </div>
                {report.habits.length > 0 && (
                  <div>
                    <p className="mb-1 text-sm font-medium">Habits</p>
                    <div className="space-y-1">
                      {report.habits.map((h) => (
                        <div key={h.name} className="flex justify-between text-sm">
                          <span>{h.name}</span>
                          <span className="text-muted-foreground">{h.completed_days}d · 🔥{h.current_streak}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {generated.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Generated files</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {generated.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="capitalize">{r.type}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.period_start} → {r.period_end}</TableCell>
                        <TableCell><Badge variant="outline" className="uppercase">{r.format}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => downloadReport(r.id, r.type, r.format)}>
                            <Download className="size-4" /> Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
