import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Check, LoaderCircle } from 'lucide-react'
import { createAgent } from '@/features/agent'

const availableTools = [
  {
    id: 'calculator',
    name: 'Calculator',
    description: 'Perform mathematical calculations',
  },
  {
    id: 'web_search',
    name: 'Web Search',
    description: 'Search for information on the web',
  },
  {
    id: 'read_emails',
    name: 'Read Emails',
    description: 'Read and summarize emails',
  },
  {
    id: 'send_emails',
    name: 'Send Emails',
    description: 'Draft and send emails',
  },
]

function CreateAgent() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    instructions: '',
    knowledgeBase: '',
    tools: ['web_search', 'read_emails', 'send_emails'],
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleToolToggle = (toolId) => {
    setForm((current) => ({
      ...current,
      tools: current.tools.includes(toolId)
        ? current.tools.filter((tool) => tool !== toolId)
        : [...current.tools, toolId],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)

    try {
      await createAgent({
        name: form.name.trim(),
        instructions: form.instructions.trim(),
        knowledgeBase: form.knowledgeBase.trim(),
        tools: form.tools,
        isActive: false,
        status: 'draft',
      })
      navigate('/agents', { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create the agent.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const fieldClassName =
    'mt-2 w-full rounded-xl border border-white/[0.08] bg-[#2b2e33] px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-white/25 focus:ring-2 focus:ring-white/10'

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#111317] px-4 py-10 text-white sm:px-6">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_10%,rgba(75,81,94,0.2),transparent_58%),linear-gradient(145deg,#191c21_0%,#111317_65%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-[600px]">
        <div className="mb-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#17191d]">
            <Bot className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">
            Create an agent
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Configure your AI agent and define what it can do.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-white/[0.09] bg-[#1b1d21]/90 p-5 shadow-2xl shadow-black/20 sm:p-7"
        >
          {errorMessage && (
            <p
              className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <label className="block text-xs font-medium text-slate-200">
            Agent Name
            <input
              className={fieldClassName}
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={100}
              placeholder="e.g. Research Assistant"
              required
            />
          </label>

          <label className="block text-xs font-medium text-slate-200">
            Instructions
            <textarea
              className={`${fieldClassName} min-h-[44px] resize-y`}
              name="instructions"
              value={form.instructions}
              onChange={handleChange}
              placeholder="Instructions"
              required
            />
          </label>

          <label className="block text-xs font-medium text-slate-200">
            Knowledge Base
            <textarea
              className={`${fieldClassName} min-h-40 resize-y`}
              name="knowledgeBase"
              value={form.knowledgeBase}
              onChange={handleChange}
              placeholder="You are a helpful AI assistant. Your job is to..."
            />
          </label>

          <fieldset>
            <legend className="text-xs font-medium text-slate-200">Tools</legend>
            <p className="mt-1 text-xs text-slate-500">
              Select the capabilities available to your agent.
            </p>
            <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.04] bg-[#292c31]">
              {availableTools.map((tool, index) => {
                const selected = form.tools.includes(tool.id)

                return (
                  <label
                    key={tool.id}
                    className={`group flex min-h-[62px] cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-white hover:text-[#17191d] ${
                      index > 0 ? 'border-t border-white/[0.06]' : ''
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-medium">{tool.name}</span>
                      <span className="mt-1 block text-xs text-slate-400 transition-colors group-hover:text-slate-600">
                        {tool.description}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={selected}
                      onChange={() => handleToolToggle(tool.id)}
                    />
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${
                        selected
                          ? 'border-white bg-white text-[#17191d]'
                          : 'border-slate-500 text-transparent'
                      } peer-focus-visible:ring-2 peer-focus-visible:ring-white peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#292c31]`}
                      aria-hidden="true"
                    >
                      {selected && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              onClick={() => navigate('/agents')}
              className="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-5 text-sm font-medium text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              )}
              {isSaving ? 'Creating…' : 'Create Agent'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default CreateAgent
