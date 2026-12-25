import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUp,
  Bot,
  ChevronDown,
  LoaderCircle,
  Workflow,
} from 'lucide-react'
import { getAgents } from '@/features/agent'
import { sendChatMessage } from '@/features/chat'
import { useSelector } from 'react-redux'
import { selectUser } from '@/redux/userSlice'

const getReplyText = (reply) => {
  if (typeof reply === 'string') {
    return reply
  }

  if (Array.isArray(reply)) {
    return reply
      .map((part) =>
        typeof part === 'string'
          ? part
          : typeof part?.text === 'string'
            ? part.text
            : '',
      )
      .join('')
  }

  return ''
}

function AgentChat() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const [agent, setAgent] = useState(null)
  const [agents, setAgents] = useState([])
  const [isLoadingAgent, setIsLoadingAgent] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    let isMounted = true

    const loadAgent = async () => {
      try {
        const response = await getAgents()
        if (!Array.isArray(response.agents)) {
          throw new Error('The server returned an invalid agents response.')
        }
        const availableAgents = response.agents
        const selectedAgent = availableAgents.find(
          (availableAgent) => availableAgent._id === id,
        )
        if (!selectedAgent) {
          throw new Error('Agent not found in your workspace.')
        }

        if (isMounted) {
          setAgents(availableAgents)
          setAgent(selectedAgent)
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load this agent.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoadingAgent(false)
        }
      }
    }

    loadAgent()

    return () => {
      isMounted = false
    }
  }, [id])

  const handleAgentChange = (event) => {
    const nextAgentId = event.target.value
    if (!nextAgentId || nextAgentId === id) {
      return
    }

    setAgent(null)
    setIsLoadingAgent(true)
    setLoadError('')
    setMessages([])
    setMessage('')
    setChatError('')
    navigate(`/agents/${encodeURIComponent(nextAgentId)}/chat`)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  const handleSendMessage = async (event) => {
    event.preventDefault()
    const content = message.trim()

    if (!content || !agent || isSending) {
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
      const response = await sendChatMessage(agent._id, content, previousMessages)
      const reply = getReplyText(response?.reply)

      if (!reply.trim()) {
        throw new Error('The agent returned an empty response. Please try again.')
      }

      setMessages([...messagesWithUserInput, { role: 'assistant', content: reply }])
    } catch (error) {
      setMessages(previousMessages)
      setMessage(content)
      setChatError(
        error instanceof Error
          ? error.message
          : 'Unable to get a response from this agent.',
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="relative flex h-dvh min-h-[480px] flex-col overflow-hidden bg-[#101114] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(75,81,94,0.18),transparent_58%)]"
        aria-hidden="true"
      />
      <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.04] px-4 sm:px-6">
        <Link
          to="/home"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label="Automate AI home"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-white text-[#17191d]">
            <Workflow className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium tracking-wide text-slate-100">
            Automate AI
          </span>
        </Link>
        <button
          type="button"
          onClick={() => navigate('/agents')}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          My agents
        </button>
      </header>

      <section
        aria-label="Agent conversation"
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-4 sm:px-6"
      >
        <div className="flex-1 overflow-y-auto">
          <div
            aria-live="polite"
            className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-end gap-6 py-8"
          >
            {isLoadingAgent && (
              <div className="m-auto flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Loading agent…
              </div>
            )}

            {!isLoadingAgent && !loadError && agent && messages.length === 0 && (
              <div className="m-auto flex w-full max-w-xl flex-col items-center px-4 pb-8 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#17191d] shadow-lg shadow-black/20">
                  <Workflow className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-5 text-sm font-medium text-violet-300">
                  Hi, {user?.name?.trim() || 'there'}
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Can I help you with anything?
                </h1>
                <p className="mt-3 max-w-md text-xs leading-5 text-slate-400 sm:text-sm">
                  Ask a question or describe what you need. {agent.name} is ready
                  to help.
                </p>
              </div>
            )}

            {loadError && (
              <div
                className="mx-auto max-w-lg rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                role="alert"
              >
                {loadError}
              </div>
            )}

            {messages.map((chatMessage, index) =>
              chatMessage.role === 'user' ? (
                <div
                  key={`user-${index}`}
                  className="flex justify-end"
                >
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md border border-white/[0.05] bg-[#202227] px-4 py-3 text-sm leading-6 text-slate-100">
                    {chatMessage.content}
                  </p>
                </div>
              ) : (
                <div
                  key={`assistant-${index}`}
                  className="flex items-start gap-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-[#17191d]">
                    <Workflow className="size-4" aria-hidden="true" />
                  </span>
                  <p className="max-w-[85%] whitespace-pre-wrap py-1 text-sm leading-6 text-slate-200">
                    {chatMessage.content}
                  </p>
                </div>
              ),
            )}

            {isSending && (
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-[#17191d]">
                  <Workflow className="size-4" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Thinking…
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="mx-auto w-full max-w-2xl shrink-0 pb-5 pt-3 sm:pb-7">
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
            className="rounded-2xl border border-white/[0.08] bg-[#191b1f] px-4 pb-3 pt-3 shadow-xl shadow-black/20 focus-within:border-white/15"
          >
            <label htmlFor="agent-message" className="sr-only">
              Message {agent?.name || 'your agent'}
            </label>
            <textarea
              id="agent-message"
              autoFocus
              disabled={!agent || isSending}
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
                <Bot
                  className="pointer-events-none absolute left-2.5 size-3.5 text-slate-300"
                  aria-hidden="true"
                />
                <select
                  aria-label="Choose an agent"
                  className="max-w-full appearance-none rounded-lg bg-white/[0.06] py-1.5 pl-8 pr-8 text-xs text-slate-200 outline-none transition hover:bg-white/[0.1] focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isLoadingAgent || isSending || agents.length === 0}
                  onChange={handleAgentChange}
                  value={agent?._id || ''}
                >
                  {agents.length === 0 && (
                    <option value="">
                      {isLoadingAgent ? 'Loading agents…' : 'No agents available'}
                    </option>
                  )}
                  {agents.map((availableAgent) => (
                    <option key={availableAgent._id} value={availableAgent._id}>
                      {availableAgent.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2 size-3.5 text-slate-400"
                  aria-hidden="true"
                />
              </label>
              <button
                type="submit"
                disabled={!agent || !message.trim() || isSending}
                aria-label="Send message"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUp className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

export default AgentChat
