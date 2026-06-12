import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

/** Calls GET /api/v1/health to confirm the backend is reachable. */
async function fetchHealth() {
  const { data } = await api.get('/health')
  return data
}

export function HealthCheckCard() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
  })

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>API Connectivity</CardTitle>
        <CardDescription>
          Frontend &rarr; Laravel backend round-trip check.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Checking&hellip;
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2 text-danger">
            <XCircle className="size-4" />
            <span>
              Backend unreachable
              {error?.message ? ` — ${error.message}` : ''}
            </span>
          </div>
        )}

        {data && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="size-4" />
              <span className="font-medium">Connected</span>
            </div>
            <pre className="rounded-md bg-muted p-3 text-xs">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}

        <Button onClick={() => refetch()} disabled={isFetching} size="sm">
          {isFetching ? 'Re-checking…' : 'Re-check'}
        </Button>
      </CardContent>
    </Card>
  )
}
