import { Link } from 'react-router-dom'
import { ArrowLeft, Workflow } from 'lucide-react'

function WorkspacePage({ title, description, children }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#111317] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(75,81,94,0.18),transparent_58%),linear-gradient(145deg,#191c21_0%,#111317_65%)]"
        aria-hidden="true"
      />
      <header className="relative z-10 flex h-[72px] items-center border-b border-white/[0.06] px-5 sm:px-8">
        <Link
          to="/home"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-white text-[#17191d]">
            <Workflow className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="text-[13px] font-medium tracking-wide text-slate-100">
            Automate AI
          </span>
        </Link>
      </header>
      <section className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <Link
          to="/home"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to workspace
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          {description}
        </p>
        {children}
      </section>
    </main>
  )
}

export default WorkspacePage
