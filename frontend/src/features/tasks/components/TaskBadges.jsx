import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { STATUS_META, PRIORITY_META } from '../constants'

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META.pending
  return (
    <Badge variant={meta.variant} className="gap-1.5">
      <span className={cn('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </Badge>
  )
}

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] ?? PRIORITY_META.medium
  return <Badge variant={meta.variant}>{meta.label}</Badge>
}

export function CategoryBadge({ category }) {
  if (!category) return <span className="text-muted-foreground">—</span>
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <span
        className="size-2.5 rounded-full"
        style={{ backgroundColor: category.color }}
      />
      {category.name}
    </span>
  )
}
