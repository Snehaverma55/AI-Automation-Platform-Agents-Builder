import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bot,
  CircleAlert,
  LoaderCircle,
  MessageCircle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { deleteAgent, getAgents } from '@/features/agent'
import WorkspacePage from '@/pages/WorkspacePage'

const formatUpdatedDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString()
}

function Agents() {
  const navigate = useNavigate()
  const [agents, setAgents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [pendingAgentId, setPendingAgentId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [search, setSearch] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    const loadAgents = async () => {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const response = await getAgents()
        if (!Array.isArray(response.agents)) {
          throw new Error('The server returned an invalid agents response.')
        }
        if (isMounted) {
          setAgents(response.agents)
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error ? error.message : 'Unable to load agents.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadAgents()

    return () => {
      isMounted = false
    }
  }, [reloadKey])

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return agents.filter((agent) => {
      const matchesSearch =
        !query ||
        agent.name?.toLowerCase().includes(query) ||
        agent.description?.toLowerCase().includes(query)
      return matchesSearch
    })
  }, [agents, search])

  const handleUseAgent = (agent) => {
    navigate(`/agents/${encodeURIComponent(agent._id)}/chat`)
  }

  const handleDelete = async (agent) => {
    if (!window.confirm(`Delete "${agent.name}"? This cannot be undone.`)) {
      return
    }

    setErrorMessage('')
    setPendingAgentId(agent._id)

    try {
      await deleteAgent(agent._id)
      setAgents((currentAgents) =>
        currentAgents.filter((current) => current._id !== agent._id),
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to delete this agent.',
      )
    } finally {
      setPendingAgentId(null)
    }
  }

  return (
    <WorkspacePage
      title="My Agents"
      description="View and manage the AI agents in your workspace."
    >
      <div className="mt-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block w-full sm:max-w-sm">
              <span className="sr-only">Search agents</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agents..."
                className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-white/25"
              />
            </label>
            <p className="text-xs text-slate-500">
              {agents.length} {agents.length === 1 ? 'agent' : 'agents'}
            </p>
          </div>
          <Link
            to="/agents/new"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create agent
          </Link>
        </div>

        {errorMessage && (
          <div
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            role="alert"
          >
            <span className="inline-flex items-center gap-2">
              <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
              {errorMessage}
            </span>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="font-medium text-white underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading agents…
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-xl bg-white/[0.07] text-slate-300">
              <Bot className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-medium text-white">
              {agents.length === 0 ? 'No agents yet' : 'No matching agents'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {agents.length === 0
                ? 'Create your first agent to start automating a task.'
                : 'Try changing your search.'}
            </p>
            {agents.length === 0 && (
              <Link
                to="/agents/new"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
              >
                <Plus className="size-4" aria-hidden="true" />
                Create your first agent
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredAgents.map((agent) => {
              const isPending = pendingAgentId === agent._id

              return (
                <article
                  key={agent._id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-white/20"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-400/10 text-indigo-200">
                        <Bot className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate font-medium text-white">
                          {agent.name}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 min-h-10 text-sm leading-5 text-slate-400">
                    {agent.description || 'No description provided.'}
                  </p>

                  {Array.isArray(agent.tools) && agent.tools.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {agent.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-slate-400"
                        >
                          {tool.replaceAll('_', ' ')}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <span className="text-xs text-slate-500">
                      {formatUpdatedDate(agent.updatedAt)
                        ? `Updated ${formatUpdatedDate(agent.updatedAt)}`
                        : 'Recently created'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUseAgent(agent)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-xs font-medium text-slate-950 transition hover:bg-slate-200"
                      >
                        <MessageCircle className="size-3.5" aria-hidden="true" />
                        Use agent
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(agent)}
                        disabled={isPending}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-400/20 px-3 text-xs text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

      </div>
    </WorkspacePage>
  )
}

export default Agents
