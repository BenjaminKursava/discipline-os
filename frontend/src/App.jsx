import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/AppLayout'
import { ProtectedRoute, GuestRoute } from '@/features/auth/guards'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage'
import { ProfilePage } from '@/features/account/ProfilePage'
import { SettingsPage } from '@/features/account/SettingsPage'
import { TasksPage } from '@/features/tasks/TasksPage'
import { PlannerPage } from '@/features/planner/PlannerPage'
import { OfficePage } from '@/features/office/OfficePage'
import { HealthPage } from '@/features/health/HealthPage'
import { LearningPage } from '@/features/learning/LearningPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { FocusPage } from '@/features/focus/FocusPage'
import { ReportsPage } from '@/features/reports/ReportsPage'
import { CalendarPage } from '@/features/calendar/CalendarPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'

/** Placeholder shown for modules not yet built. */
function Placeholder({ title }) {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="text-muted-foreground">This module ships in a later phase.</p>
    </div>
  )
}

function App() {
  return (
    <Routes>
      {/* Guest-only auth pages */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Public auth pages reachable while logged in or out */}
      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
      </Route>

      {/* Protected app */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/office" element={<OfficePage />} />
          <Route path="/health" element={<HealthPage />} />
          <Route path="/learning" element={<LearningPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
