import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Check, Workflow } from 'lucide-react'
import { logout } from '@/features/auth'
import { clearUser, selectUser, setAuthError } from '@/redux/userSlice'

function Me() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)

  const handleLogout = async () => {
    try {
      await logout()
      dispatch(clearUser())
      navigate('/login', { replace: true })
    } catch (error) {
      dispatch(
        setAuthError(
          error instanceof Error
            ? error.message
            : 'Unable to log out. Please try again.',
        ),
      )
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#17191d] px-4 py-10 text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(90,96,112,0.2),transparent_58%),linear-gradient(145deg,#1d2025_0%,#15171a_70%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[520px] rounded-3xl border border-white/10 bg-gradient-to-b from-[#272a30] to-[#202227] px-6 py-8 text-center shadow-2xl shadow-black/30 sm:px-9">
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-white text-slate-950 shadow-lg shadow-black/20">
          <Workflow className="size-7" aria-hidden="true" />
        </span>
        <span className="mx-auto mb-4 grid size-11 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold text-white">You&apos;re signed in</h1>
        <p className="mt-2 text-sm text-slate-400">
          Welcome to your Automate AI workspace.
        </p>
        {user?.email && (
          <p className="mt-4 rounded-lg bg-white/[0.08] px-3 py-2 text-sm text-slate-200">
            {user.email}
          </p>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.08] text-sm font-medium text-white transition hover:bg-white/[0.12]"
        >
          Log out
        </button>
      </div>
    </main>
  )
}

export default Me
