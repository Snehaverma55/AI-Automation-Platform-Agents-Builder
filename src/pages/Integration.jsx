import { Link } from 'react-router-dom'
import { ArrowUpRight, Blocks, Workflow } from 'lucide-react'
import WorkspacePage from '@/pages/WorkspacePage'

function Integration() {
  return (
    <WorkspacePage
      title="Integrations"
      description="Connect the tools your agents need to work with."
    >
      <section className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-xl bg-indigo-400/10 text-indigo-200">
          <Blocks className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-medium text-white">
          No integrations connected
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Integration connections are not available yet. You can create and
          manage your agents while this workspace feature is being set up.
        </p>
        <Link
          to="/agents"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm text-slate-200 transition hover:bg-white/[0.08]"
        >
          <Workflow className="size-4" aria-hidden="true" />
          View my agents
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </WorkspacePage>
  )
}

export default Integration