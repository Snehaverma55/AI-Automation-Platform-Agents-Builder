import { useDispatch, useSelector } from 'react-redux'
import { Check, Workflow } from 'lucide-react'
import { LoginForm } from '@/components/login-form'
import { loginWithGoogle } from '@/features/auth'
import {
  selectAuthError,
  selectAuthLoading,
  selectUser,
  setAuthError,
  setAuthLoading,
  setUser,
} from '@/redux/userSlice'

function Login() {
  const dispatch = useDispatch()
  const isLoading = useSelector(selectAuthLoading)
  const errorMessage = useSelector(selectAuthError) || ''
  const user = useSelector(selectUser)

  const handleGoogleLogin = async () => {
    dispatch(setAuthError(null))
    dispatch(setAuthLoading(true))

    try {
      const currentUser = await loginWithGoogle()
      dispatch(setUser(currentUser))
    } catch (error) {
      if (error?.code === 'auth/popup-closed-by-user') {
        dispatch(setAuthError('The sign-in window was closed. Please try again.'))
      } else if (error?.code === 'auth/unauthorized-domain') {
        dispatch(setAuthError(
          'This address is not authorized by Firebase. Open the app at http://localhost:5173 or add this host under Firebase Authentication settings.',
        ))
      } else if (error?.code === 'auth/popup-blocked') {
        dispatch(setAuthError('Allow popups for this site, then try signing in again.'))
      } else if (error?.code === 'auth/operation-not-allowed') {
        dispatch(setAuthError(
          'Google sign-in is disabled for this Firebase project. Enable the Google provider in Firebase Authentication settings.',
        ))
      } else if (error instanceof TypeError) {
        dispatch(setAuthError(
          'Unable to reach the server. Check that the backend is running and try again.',
        ))
      } else {
        dispatch(setAuthError(
          error instanceof Error ? error.message : 'Unable to sign in. Please try again.',
        ))
      }
    } finally {
      dispatch(setAuthLoading(false))
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#17191d] px-4 py-10 text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(90,96,112,0.2),transparent_58%),linear-gradient(145deg,#1d2025_0%,#15171a_70%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/[0.04] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center">
        <a
          href="/"
          className="mb-8 flex flex-col items-center gap-3"
          aria-label="Automate AI home"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-white text-slate-950 shadow-lg shadow-black/20">
            <Workflow className="size-7" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium tracking-wide text-slate-200">
            Automate AI
          </span>
        </a>

        {user ? (
          <div className="w-full rounded-3xl border border-white/10 bg-gradient-to-b from-[#272a30] to-[#202227] px-6 py-8 text-center shadow-2xl shadow-black/30 sm:px-9">
            <span className="mx-auto mb-4 grid size-11 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
              <Check className="size-5" aria-hidden="true" />
            </span>
            <h1 className="text-xl font-semibold text-white">You&apos;re signed in</h1>
            <p className="mt-2 text-sm text-slate-400">
              Welcome to your Automate AI workspace.
            </p>
            <p className="mt-4 rounded-lg bg-white/[0.08] px-3 py-2 text-sm text-slate-200">
              {user.email}
            </p>
          </div>
        ) : (
          <LoginForm
            onGoogleLogin={handleGoogleLogin}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        )}
      </div>
    </main>
  )
}

export default Login
