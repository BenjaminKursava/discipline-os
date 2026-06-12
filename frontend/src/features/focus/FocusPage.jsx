import { useState } from 'react'
import { Target, ShieldAlert } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { PomodoroPanel } from './PomodoroPanel'
import { DistractionsPanel } from './DistractionsPanel'

export function FocusPage() {
  const [tab, setTab] = useState('focus')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Focus Mode</h2>
        <p className="text-muted-foreground">
          Deep-work Pomodoro sessions and doomscrolling defense.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="focus"><Target /> Focus</TabsTrigger>
          <TabsTrigger value="distractions"><ShieldAlert /> Distractions</TabsTrigger>
        </TabsList>

        <TabsContent value="focus">
          <PomodoroPanel />
        </TabsContent>
        <TabsContent value="distractions">
          <DistractionsPanel onStartFocus={() => setTab('focus')} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
