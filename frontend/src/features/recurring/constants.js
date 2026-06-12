/** ISO weekdays (1=Mon … 7=Sun) for the weekly/custom day picker. */
export const WEEKDAYS = [
  { value: 1, short: 'Mon' },
  { value: 2, short: 'Tue' },
  { value: 3, short: 'Wed' },
  { value: 4, short: 'Thu' },
  { value: 5, short: 'Fri' },
  { value: 6, short: 'Sat' },
  { value: 7, short: 'Sun' },
]

export const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'custom', label: 'Custom days' },
]

/** Human description of a rule's recurrence, e.g. "Weekly · Mon, Wed, Fri". */
export function describeRecurrence(rule) {
  if (rule.frequency === 'daily') return 'Every day'
  if (rule.frequency === 'monthly') return `Monthly · day ${rule.day_of_month}`
  const days = (rule.days_of_week ?? [])
    .map((d) => WEEKDAYS.find((w) => w.value === d)?.short)
    .filter(Boolean)
    .join(', ')
  const label = rule.frequency === 'custom' ? 'Custom' : 'Weekly'
  return `${label} · ${days || '—'}`
}
