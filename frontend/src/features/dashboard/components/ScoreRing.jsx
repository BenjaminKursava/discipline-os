import { cn } from '@/lib/utils'

/** Circular score gauge (0–100) with a label underneath. */
export function ScoreRing({ value = 0, label, colorClass = 'text-primary', icon: Icon }) {
  const r = 36
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - value / 100)

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4">
      <div className="relative flex size-24 items-center justify-center">
        <svg className="absolute size-full -rotate-90" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r={r} fill="none" strokeWidth="7" className="stroke-muted" />
          <circle
            cx="44" cy="44" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
            className={cn('stroke-current transition-all duration-700', colorClass)}
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="flex flex-col items-center">
          {Icon && <Icon className={cn('size-4', colorClass)} />}
          <span className="text-xl font-bold tabular-nums">{value}%</span>
        </div>
      </div>
      <span className="text-center text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  )
}
