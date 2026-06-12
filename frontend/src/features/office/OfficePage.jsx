import { Clock, ClipboardList, CalendarClock, Users } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/AuthProvider'
import { AttendanceCard } from './components/AttendanceCard'
import { OfficeTasksPanel } from './components/OfficeTasksPanel'
import { MeetingsPanel } from './components/MeetingsPanel'
import { TeamPanel } from './components/TeamPanel'

export function OfficePage() {
  const { user } = useAuth()
  const isManager = user?.role === 'manager' || user?.role === 'admin'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Office Work</h2>
        <p className="text-muted-foreground">Attendance, tasks, meetings and team tracking.</p>
      </div>

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance"><Clock /> Attendance</TabsTrigger>
          <TabsTrigger value="tasks"><ClipboardList /> Tasks</TabsTrigger>
          <TabsTrigger value="meetings"><CalendarClock /> Meetings</TabsTrigger>
          {isManager && <TabsTrigger value="team"><Users /> Team</TabsTrigger>}
        </TabsList>

        <TabsContent value="attendance">
          <div className="max-w-2xl">
            <AttendanceCard />
          </div>
        </TabsContent>
        <TabsContent value="tasks">
          <OfficeTasksPanel />
        </TabsContent>
        <TabsContent value="meetings">
          <MeetingsPanel />
        </TabsContent>
        {isManager && (
          <TabsContent value="team">
            <TeamPanel />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
