import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTheme } from '@/app/ThemeProvider'
import { useSettings, useUpdateSettings } from './hooks'

const NOTIF_LABELS = {
  email_reminders: 'Email reminders',
  browser_notifications: 'Browser notifications',
  task_start_reminder: 'Task start reminders',
  missed_task_warning: 'Missed task warnings',
  doomscrolling_warning: 'Doomscrolling warnings',
  inactivity_reminder: 'Inactivity reminders',
}

export function SettingsPage() {
  const { data: settings, isLoading } = useSettings()
  const updateSettings = useUpdateSettings()
  const { setTheme } = useTheme()
  const [form, setForm] = useState(null)

  useEffect(() => {
    if (settings) setForm(structuredClone(settings))
  }, [settings])

  if (isLoading || !form) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const setNotif = (key, value) =>
    setForm((f) => ({
      ...f,
      notification_prefs: { ...f.notification_prefs, [key]: value },
    }))

  const onSave = () => {
    // Reflect the chosen theme in the live UI immediately.
    if (form.theme === 'light' || form.theme === 'dark') setTheme(form.theme)
    updateSettings.mutate(form)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Preferences that drive scheduling, goals and notifications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Working hours &amp; goals</CardTitle>
          <CardDescription>Used by the planner and productivity scoring.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="whs">Work start</Label>
            <Input
              id="whs"
              type="time"
              value={form.working_hours_start}
              onChange={(e) => set('working_hours_start', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whe">Work end</Label>
            <Input
              id="whe"
              type="time"
              value={form.working_hours_end}
              onChange={(e) => set('working_hours_end', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal">Daily goal (minutes)</Label>
            <Input
              id="goal"
              type="number"
              min={0}
              max={1440}
              value={form.daily_goal_minutes}
              onChange={(e) => set('daily_goal_minutes', Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="target">Productivity target (%)</Label>
            <Input
              id="target"
              type="number"
              min={0}
              max={100}
              value={form.productivity_target_pct}
              onChange={(e) => set('productivity_target_pct', Number(e.target.value))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="theme">Theme</Label>
            <div className="w-40">
              <Select value={form.theme} onValueChange={(v) => set('theme', v)}>
                <SelectTrigger id="theme">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Sound alerts</Label>
              <p className="text-xs text-muted-foreground">
                Play sounds on task completion and warnings.
              </p>
            </div>
            <Switch
              checked={form.sound_enabled}
              onCheckedChange={(v) => set('sound_enabled', v)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Choose which reminders you receive.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {Object.entries(NOTIF_LABELS).map(([key, label], i, arr) => (
            <div key={key}>
              <div className="flex items-center justify-between py-2">
                <Label>{label}</Label>
                <Switch
                  checked={!!form.notification_prefs?.[key]}
                  onCheckedChange={(v) => setNotif(key, v)}
                />
              </div>
              {i < arr.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onSave} disabled={updateSettings.isPending}>
          {updateSettings.isPending && <Loader2 className="size-4 animate-spin" />}
          Save settings
        </Button>
      </div>
    </div>
  )
}
