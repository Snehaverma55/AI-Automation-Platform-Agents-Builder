import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
      <path
        fill="#FFC107"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
      />
      <path
        fill="#FF3D00"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#4CAF50"
        d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"
      />
      <path
        fill="#1976D2"
        d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"
      />
    </svg>
  )
}

export function LoginForm({
  className,
  onGoogleLogin,
  isLoading = false,
  errorMessage = '',
  ...props
}) {
  return (
    <div className={cn('flex flex-col', className)} {...props}>
      <Card className="gap-6 rounded-3xl border border-white/10 bg-gradient-to-b from-[#272a30] to-[#202227] py-8 text-white shadow-2xl shadow-black/30">
        <CardHeader className="gap-3 px-6 text-center sm:px-9">
          <CardTitle className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Welcome to Automate AI
          </CardTitle>
          <CardDescription className="text-sm text-slate-400">
            Sign in to build and manage your AI agents.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 sm:px-9">
          <div className="flex flex-col gap-4">
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full rounded-xl border-white/10 bg-white/[0.08] text-sm font-medium text-white shadow-inner shadow-white/[0.03] transition hover:border-white/20 hover:bg-white/[0.12]"
              onClick={onGoogleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <GoogleMark />
              )}
              {isLoading ? 'Signing in…' : 'Login with Google'}
            </Button>

            {errorMessage && (
              <p
                className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-300"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <p className="pt-1 text-center text-xs text-slate-500">
              Secure sign-in powered by Google
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
