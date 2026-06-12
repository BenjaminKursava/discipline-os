import { cn } from '@/lib/utils'

/** Compact metric card with an icon, value and label. */
export function StatCard({ icon: Icon, value, label, accent = 'text-foreground', hint }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {Icon && <Icon className={cn('size-4', accent)} />}
      </div>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', accent)}>{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
