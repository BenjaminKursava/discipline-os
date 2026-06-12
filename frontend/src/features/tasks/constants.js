/** Status metadata: label + badge variant + dot color. */
export const STATUS_META = {
  pending: { label: 'Pending', variant: 'secondary', dot: 'bg-muted-foreground' },
  in_progress: { label: 'In Progress', variant: 'default', dot: 'bg-primary' },
  completed: { label: 'Completed', variant: 'success', dot: 'bg-success' },
  blocked: { label: 'Blocked', variant: 'danger', dot: 'bg-danger' },
  delayed: { label: 'Delayed', variant: 'warning', dot: 'bg-warning' },
  missed: { label: 'Missed', variant: 'danger', dot: 'bg-danger' },
}

export const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, m]) => ({
  value,
  label: m.label,
}))

/** Priority metadata. */
export const PRIORITY_META = {
  low: { label: 'Low', variant: 'secondary' },
  medium: { label: 'Medium', variant: 'outline' },
  high: { label: 'High', variant: 'warning' },
  critical: { label: 'Critical', variant: 'danger' },
}

export const PRIORITY_OPTIONS = Object.entries(PRIORITY_META).map(([value, m]) => ({
  value,
  label: m.label,
}))

/** Format minutes as "1h 20m" / "45m". */
export function formatDuration(minutes) {
  if (!minutes) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h && m) return `${h}h ${m}m`
  if (h) return `${h}h`
  return `${m}m`
}
