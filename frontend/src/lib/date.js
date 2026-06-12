/** Date helpers for the planner. All ISO strings are local-date "YYYY-MM-DD". */

export function toISO(d) {
  // Local date (avoids UTC off-by-one from toISOString()).
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISO(iso) {
  return new Date(iso + 'T00:00:00')
}

export function addDays(iso, n) {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export function todayISO() {
  return toISO(new Date())
}

/** Monday-based start of the week containing `iso`. */
export function startOfWeek(iso) {
  const d = parseISO(iso)
  const dow = (d.getDay() + 6) % 7 // 0 = Monday
  d.setDate(d.getDate() - dow)
  return toISO(d)
}

/** The 7 ISO dates of the week containing `iso` (Mon..Sun). */
export function weekDays(iso) {
  const start = startOfWeek(iso)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

/**
 * The calendar grid (6 weeks × 7) for the month containing `iso`.
 * Returns array of { iso, inMonth, isToday } cells.
 */
export function monthGrid(iso) {
  const d = parseISO(iso)
  const month = d.getMonth()
  const first = new Date(d.getFullYear(), month, 1)
  const gridStart = parseISO(startOfWeek(toISO(first)))
  const today = todayISO()

  return Array.from({ length: 42 }, (_, i) => {
    const cell = new Date(gridStart)
    cell.setDate(gridStart.getDate() + i)
    const cellIso = toISO(cell)
    return {
      iso: cellIso,
      inMonth: cell.getMonth() === month,
      isToday: cellIso === today,
      day: cell.getDate(),
    }
  })
}

export function monthLabel(iso) {
  return parseISO(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

export function weekdayShort(iso) {
  return parseISO(iso).toLocaleDateString(undefined, { weekday: 'short' })
}

export function dayNum(iso) {
  return parseISO(iso).getDate()
}
