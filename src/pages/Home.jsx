import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bot,
  ChevronDown,
  LoaderCircle,
  LogOut,
  Plus,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react'
import { logout } from '@/features/auth'
import { getAgents } from '@/features/agent'
import { sendGeneralChatMessage } from '@/features/chat'
import { clearUser, selectUser, setAuthError } from '@/redux/userSlice'

function Home() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const [agents, setAgents] = useState([])
  const [isLoadingAgents, setIsLoadingAgents] = useState(true)
  const [agentsError, setAgentsError] = useState('')
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const initial = user?.name?.trim().charAt(0) || user?.email?.charAt(0) || 'A'

  useEffect(() => {
    let isMounted = true

    getAgents()
      .then((response) => {
        if (!Array.isArray(response.agents)) {
          throw new Error('The server returned an invalid agents response.')
        }
        if (isMounted) setAgents(response.agents)
      })
      .catch((error) => {
        if (isMounted) {
          setAgentsError(
            error instanceof Error ? error.message : 'Unable to load agents.',
          )
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingAgents(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleAgentChange = (event) => {
    const agentId = event.target.value
    if (agentId) navigate(`/agents/${encodeURIComponent(agentId)}/chat`)
  }

  const handleSendMessage = async (event) => {
    event.preventDefault()
    const content = message.trim()

    if (!content || isSending) {
      return
    }

    const previousMessages = messages
    const messagesWithUserInput = [
      ...previousMessages,
      { role: 'user', content },
    ]

    setMessages(messagesWithUserInput)
    setMessage('')
    setChatError('')
    setIsSending(true)

    try {
      const response = await sendGeneralChatMessage(content, previousMessages)
      const reply =
        typeof response?.reply === 'string'
          ? response.reply
          : Array.isArray(response?.reply)
            ? response.reply
                .map((part) =>
                  typeof part === 'string'
                    ? part
                    : typeof part?.text === 'string'
                      ? part.text
                      : '',
                )
                .join('')
            : ''

      if (!reply.trim()) {
        throw new Error('The assistant returned an empty response. Please try again.')
      }

      setMessages([
        ...messagesWithUserInput,
        { role: 'assistant', content: reply },
      ])
    } catch (error) {
      setMessages(previousMessages)
      setMessage(content)
      setChatError(
        error instanceof Error
          ? error.message
          : 'Unable to get a response. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleLogout = async () => {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      dispatch(clearUser())
      navigate('/login', { replace: true })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to log out. Please try again.'
      setLogoutError(message)
      dispatch(setAuthError(message))
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#111317] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(75,81,94,0.18),transparent_58%),linear-gradient(145deg,#191c21_0%,#111317_65%)]"
        aria-hidden="true"
      />

      <header className="relative z-10 flex h-[72px] items-center justify-between border-b border-white/[0.06] px-5 sm:px-8">
        <Link
          to="/home"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label="Automate AI home"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-white text-[#17191d]">
            <Workflow className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-[13px] font-medium tracking-wide text-slate-100">
            Automate AI
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div
            className="relative after:absolute after:left-0 after:right-0 after:top-full after:h-2 after:content-['']"
            onMouseEnter={() => setWorkspaceMenuOpen(true)}
            onMouseLeave={() => setWorkspaceMenuOpen(false)}
            onFocus={() => setWorkspaceMenuOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setWorkspaceMenuOpen(false)
              }
            }}
          >
            <button
              type="button"
              onClick={() => setWorkspaceMenuOpen((open) => !open)}
              className="grid size-9 place-items-center rounded-lg border border-white/[0.04] bg-[#202329] text-slate-300 transition hover:bg-[#292d35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Open workspace menu"
              aria-expanded={workspaceMenuOpen}
              aria-haspopup="menu"
            >
              <Workflow className="size-[17px]" aria-hidden="true" />
            </button>

            {workspaceMenuOpen && (
              <nav
                className="absolute right-0 top-11 z-20 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#202329] p-1.5 shadow-2xl shadow-black/50"
                aria-label="Workspace"
              >
                <Link
                  to="/agents"
                  onClick={() => setWorkspaceMenuOpen(false)}
                  className="group flex h-11 items-center gap-3 rounded-lg px-3 text-sm text-slate-200 transition-colors hover:bg-white hover:text-[#17191d] focus-visible:bg-white focus-visible:text-[#17191d] focus-visible:outline-none"
                >
                  <Bot className="size-4 text-slate-400 group-hover:text-[#17191d] group-focus-visible:text-[#17191d]" aria-hidden="true" />
                  My Agents
                </Link>
                <Link
                  to="/agents/new"
                  onClick={() => setWorkspaceMenuOpen(false)}
                  className="group flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-slate-200 transition-colors hover:bg-white hover:text-[#17191d] focus-visible:bg-white focus-visible:text-[#17191d] focus-visible:outline-none"
                >
                  <Plus className="size-4 text-slate-400 group-hover:text-[#17191d] group-focus-visible:text-[#17191d]" aria-hidden="true" />
                  Create New Agent
                </Link>
                <div className="mx-2 my-1 border-t border-white/[0.08]" />
                <Link
                  to="/integration"
                  onClick={() => setWorkspaceMenuOpen(false)}
                  className="group flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-slate-200 transition-colors hover:bg-white hover:text-[#17191d] focus-visible:bg-white focus-visible:text-[#17191d] focus-visible:outline-none"
                >
                  <SlidersHorizontal className="size-4 text-slate-400 group-hover:text-[#17191d] group-focus-visible:text-[#17191d]" aria-hidden="true" />
                  Integration
                </Link>
              </nav>
            )}
          </div>

          <div
            className="relative after:absolute after:left-0 after:right-0 after:top-full after:h-3 after:content-['']"
            onMouseEnter={() => setAccountMenuOpen(true)}
            onMouseLeave={() => setAccountMenuOpen(false)}
            onFocus={() => setAccountMenuOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setAccountMenuOpen(false)
              }
            }}
          >
            <button
              type="button"
              onClick={() => setAccountMenuOpen((open) => !open)}
              className="grid size-[34px] place-items-center rounded-full bg-[#f4511e] text-sm font-medium text-white shadow-sm transition hover:bg-[#ff5a24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Open account menu"
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
            >
              {initial.toUpperCase()}
            </button>

            {accountMenuOpen && (
              <div
                className="absolute right-0 top-11 z-20 w-64 rounded-xl border border-white/10 bg-[#202329] p-2 shadow-2xl shadow-black/50"
                role="menu"
              >
                <div className="border-b border-white/[0.08] px-3 py-2.5">
                  <p className="truncate text-sm font-medium text-white">
                    {user?.name || 'Automate AI user'}
                  </p>
                  {user?.email && (
                    <p className="mt-1 truncate text-xs text-slate-400">{user.email}</p>
                  )}
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition hover:bg-white hover:text-rose-700 focus-visible:bg-white focus-visible:text-rose-700 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  {isLoggingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {logoutError && (
        <p
          className="absolute right-5 top-20 z-10 max-w-sm rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300 sm:right-8"
          role="alert"
        >
          {logoutError}
        </p>
      )}

      <section
        className="relative z-10 mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-5xl flex-col px-4 sm:px-8"
        aria-label="Workspace home"
      >
        <div className="flex flex-1 items-center justify-center pb-24 pt-12 text-center">
          <div className="flex w-full max-w-2xl flex-col items-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-[#17191d] shadow-lg shadow-black/20">
              <Workflow className="size-7" aria-hidden="true" />
            </span>
            <p className="mt-6 text-sm font-medium text-violet-300">
              Hi, {user?.name?.trim() || 'there'}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Can I help you with anything?
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
              Ask a question or describe what you need. Choose an agent to get started.
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl shrink-0 pb-6 sm:pb-8">
          {agentsError && (
            <p className="mb-3 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">
              {agentsError}
            </p>
          )}
          {messages.length > 0 && (
            <div
              className="mb-3 max-h-56 overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#191b1f] px-5 py-4"
              aria-live="polite"
            >
              <div className="flex flex-col gap-3">
                {messages.map((chatMessage, index) => (
                  <p
                    key={`${chatMessage.role}-${index}`}
                    className={
                      chatMessage.role === 'user'
                        ? 'ml-auto max-w-[85%] whitespace-pre-wrap rounded-xl bg-white/[0.08] px-3 py-2 text-sm text-slate-100'
                        : 'max-w-[85%] whitespace-pre-wrap text-sm leading-6 text-slate-200'
                    }
                  >
                    {chatMessage.content}
                  </p>
                ))}
                {isSending && (
                  <p className="text-sm text-slate-400">Thinking…</p>
                )}
              </div>
            </div>
          )}
          {chatError && (
            <p
              className="mb-3 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-300"
              role="alert"
            >
              {chatError}
            </p>
          )}
          <form
            onSubmit={handleSendMessage}
            className="rounded-2xl border border-white/[0.08] bg-[#191b1f] px-5 pb-3 pt-4 shadow-xl shadow-black/20"
          >
            <label htmlFor="home-message" className="sr-only">Message your agent</label>
            <textarea
              id="home-message"
              disabled={isSending}
              maxLength={4000}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
              placeholder="Ask me anything..."
              rows={2}
              value={message}
              className="max-h-40 min-h-12 w-full resize-y bg-transparent py-1 text-sm leading-6 text-white outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
            />
            <div className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
              <label className="relative inline-flex max-w-[70%] items-center">
                <span className="sr-only">Choose an agent</span>
                <Bot className="pointer-events-none absolute left-2.5 size-3.5 text-slate-300" aria-hidden="true" />
                <select
                  aria-label="Choose an agent"
                  className="max-w-full appearance-none rounded-lg bg-white/[0.06] py-1.5 pl-8 pr-8 text-xs text-slate-200 outline-none transition hover:bg-white/[0.1] focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isLoadingAgents || agents.length === 0}
                  onChange={handleAgentChange}
                  value=""
                >
                  <option value="">
                    {isLoadingAgents ? 'Loading agents…' : agents.length ? 'Select agent' : 'No agents available'}
                  </option>
                  {agents.map((agent) => (
                    <option key={agent._id} value={agent._id}>{agent.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-slate-400" aria-hidden="true" />
              </label>
              <button
                type="submit"
                disabled={!message.trim() || isSending}
                aria-label="Send message"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <span aria-hidden="true">↑</span>}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

export default Home
