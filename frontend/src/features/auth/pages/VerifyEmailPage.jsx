import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

const STATES = {
  success: {
    variant: 'success',
    Icon: CheckCircle2,
    title: 'Email verified',
    message: 'Your email has been verified. You can now sign in.',
  },
  already: {
    variant: 'default',
    Icon: Info,
    title: 'Already verified',
    message: 'This email was already verified.',
  },
  invalid: {
    variant: 'destructive',
    Icon: AlertCircle,
    title: 'Invalid link',
    message: 'This verification link is invalid or has expired.',
  },
}

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const state = STATES[params.get('status')] || STATES.invalid
  const { variant, Icon, title, message } = state

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant={variant}>
          <Icon className="size-4" />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
        <Button asChild className="w-full">
          <Link to="/login">Continue to sign in</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
