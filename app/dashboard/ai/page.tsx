'use client'

import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Menu,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
  Zap,
} from 'lucide-react'
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

type Conversation = {
  id: string
  title: string
  created_at: string
  updated_at: string
}

type Message = {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
}

type Usage = {
  used: number
  limit: number
  remaining: number
  percentage: number
  promptTokens: number
  completionTokens: number
  requestCount: number
}

export default function TaskoraAIPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [usage, setUsage] = useState<Usage | null>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // =====================================================
  // LOAD CONVERSATIONS
  // =====================================================

  async function loadConversations() {
    try {
      const response = await fetch('/api/chat/conversations', {
        cache: 'no-store',
      })
      const data = await response.json()
      if (data.success) {
        setConversations(data.data || [])
      }
    } catch (error) {
      console.error(error)
    }
  }

  // =====================================================
  // LOAD USAGE
  // =====================================================

  async function loadUsage() {
    try {
      const response = await fetch('/api/chat/usage', {
        cache: 'no-store',
      })
      const data = await response.json()
      if (data.success) {
        setUsage(data.usage)
      }
    } catch (error) {
      console.error(error)
    }
  }

  // =====================================================
  // LOAD CONVERSATION
  // =====================================================

  async function loadConversation(id: string) {
    setLoadingHistory(true)
    try {
      const response = await fetch(`/api/chat/conversations/${id}`, {
        cache: 'no-store',
      })
      const data = await response.json()
      if (!data.success) return

      setActiveConversationId(id)
      setMessages(data.messages || [])
      setSidebarOpen(false)

      setTimeout(() => {
        textareaRef.current?.focus()
      }, 100)
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingHistory(false)
    }
  }

  // =====================================================
  // NEW CHAT
  // =====================================================

  function createNewChat() {
    setActiveConversationId(null)
    setMessages([])
    setInput('')
    setSidebarOpen(false)

    setTimeout(() => {
      textareaRef.current?.focus()
    }, 100)
  }

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  async function sendMessage() {
    const text = input.trim()
    if (!text || loading) return

    if (usage && usage.used >= usage.limit) {
      alert('Token AI harian Anda sudah habis.')
      return
    }

    const temporaryId = `temp-${Date.now()}`
    const userMessage: Message = {
      id: temporaryId,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId: activeConversationId,
          message: text,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.code === 'DAILY_TOKEN_LIMIT') {
          alert(data.message)
          setMessages((prev) => prev.filter((item) => item.id !== temporaryId))
          await loadUsage()
          return
        }
        throw new Error(data.message || 'Gagal mengirim pesan.')
      }

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        created_at: new Date().toISOString(),
      }

      setMessages((prev) => [
        ...prev.filter((item) => item.id !== temporaryId),
        userMessage,
        assistantMessage,
      ])

      setActiveConversationId(data.conversationId)
      await Promise.all([loadConversations(), loadUsage()])
    } catch (error) {
      console.error(error)
      setMessages((prev) => prev.filter((item) => item.id !== temporaryId))
      alert(error instanceof Error ? error.message : 'Terjadi kesalahan.')
    } finally {
      setLoading(false)
    }
  }

  // =====================================================
  // FORM
  // =====================================================

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    sendMessage()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadConversations()
    loadUsage()
  }, [])

  // =====================================================
  // AUTO SCROLL
  // =====================================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  // =====================================================
  // FORMAT TOKEN
  // =====================================================

  function formatNumber(number: number) {
    return new Intl.NumberFormat('id-ID').format(number)
  }

  const usagePercentage = usage?.percentage || 0

  return (
    <div className="flex h-[calc(100vh-0px)] min-h-[600px] overflow-hidden bg-[#f7f8fa] text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* ================================================= */}
      {/* MOBILE OVERLAY */}
      {/* ================================================= */}

      {sidebarOpen && (
        <button
          aria-label="Tutup sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 dark:bg-black/60 lg:hidden"
        />
      )}

      {/* ================================================= */}
      {/* SIDEBAR */}
      {/* ================================================= */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-40
          flex flex-col
          border-r border-neutral-200 dark:border-neutral-800
          bg-white dark:bg-neutral-900
          transition-all duration-300
          lg:static
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${sidebarCollapsed ? 'w-[76px]' : 'w-[300px]'}
        `}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950 shadow-sm">
                <Sparkles size={20} />
              </div>

              <div>
                <p className="text-sm font-bold text-neutral-950 dark:text-neutral-50">
                  Taskora AI
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Personal Assistant
                </p>
              </div>
            </div>
          )}

          {sidebarCollapsed && (
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950">
              <Sparkles size={20} />
            </div>
          )}

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* New Chat */}
        <div className="p-3">
          <button
            onClick={createNewChat}
            className={`
              flex w-full items-center justify-center gap-2
              rounded-xl bg-neutral-950 dark:bg-neutral-100
              px-4 py-3 text-sm font-semibold
              text-white dark:text-neutral-950 shadow-sm
              transition hover:bg-neutral-800 dark:hover:bg-neutral-200
            `}
          >
            <Plus size={18} />
            {!sidebarCollapsed && <span>Chat Baru</span>}
          </button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto px-3">
          {!sidebarCollapsed && (
            <div className="mb-2 flex items-center gap-2 px-2 py-2">
              <Clock3 size={15} className="text-neutral-400 dark:text-neutral-500" />
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                Riwayat Chat
              </span>
            </div>
          )}

          {conversations.length === 0 ? (
            !sidebarCollapsed && (
              <div className="rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 p-5 text-center">
                <MessageSquare
                  size={22}
                  className="mx-auto mb-2 text-neutral-300 dark:text-neutral-600"
                />
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Belum ada percakapan
                </p>
              </div>
            )
          ) : (
            <div className="space-y-1">
              {conversations.map((conversation) => {
                const active = activeConversationId === conversation.id

                return (
                  <button
                    key={conversation.id}
                    onClick={() => loadConversation(conversation.id)}
                    title={sidebarCollapsed ? conversation.title : undefined}
                    className={`
                      group flex w-full items-center gap-3
                      rounded-xl px-3 py-3 text-left transition
                      ${
                        active
                          ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50'
                          : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-800/50'
                      }
                    `}
                  >
                    <MessageSquare
                      size={17}
                      className={
                        active
                          ? 'shrink-0 text-neutral-950 dark:text-neutral-50'
                          : 'shrink-0 text-neutral-400 dark:text-neutral-500'
                      }
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate text-sm">
                        {conversation.title}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Token Usage */}
        {!sidebarCollapsed && usage && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 p-3">
            <div className="rounded-2xl bg-neutral-950 dark:bg-neutral-800/80 p-4 text-white">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-yellow-400" />
                  <span className="text-xs font-semibold">Token Hari Ini</span>
                </div>
                <span className="text-xs text-neutral-400">{usagePercentage}%</span>
              </div>

              <div className="mb-2 h-2 overflow-hidden rounded-full bg-white/10 dark:bg-neutral-700">
                <div
                  className="h-full rounded-full bg-white dark:bg-neutral-200 transition-all duration-500"
                  style={{ width: `${usagePercentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span>{formatNumber(usage.used)} digunakan</span>
                <span>{formatNumber(usage.limit)} limit</span>
              </div>

              <div className="mt-3 rounded-xl bg-white/5 dark:bg-neutral-900/50 p-2.5 text-center">
                <p className="text-xs text-neutral-400">Sisa token</p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {formatNumber(usage.remaining)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Collapse */}
        <div className="hidden border-t border-neutral-200 dark:border-neutral-800 p-3 lg:block">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="flex w-full items-center justify-center rounded-xl p-2.5 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </aside>

      {/* ================================================= */}
      {/* MAIN */}
      {/* ================================================= */}

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <h1 className="text-sm font-bold text-neutral-950 dark:text-neutral-50 sm:text-base">
                {activeConversationId
                  ? conversations.find((item) => item.id === activeConversationId)?.title ||
                    'Percakapan'
                  : 'Taskora AI'}
              </h1>

              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  AI Assistant aktif
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={createNewChat}
            className="flex items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 shadow-sm hover:bg-neutral-50 dark:hover:bg-neutral-700"
          >
            <Plus size={16} />
            <span className="hidden sm:block">Chat Baru</span>
          </button>
        </header>

        {/* ================================================= */}
        {/* CHAT CONTENT */}
        {/* ================================================= */}

        <div className="relative flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-4xl px-4 py-8 pb-36 sm:px-6">
              {messages.length === 0 && !loadingHistory && (
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950 shadow-xl">
                    <Bot size={36} />
                  </div>

                  <h2 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-3xl">
                    Ada yang bisa saya bantu?
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                    Saya adalah asisten AI Taskora. Saya bisa membantu Anda mengatur pekerjaan,
                    menentukan prioritas, dan membuat rencana.
                  </p>

                  <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                    {[
                      'Bantu saya membuat rencana hari ini',
                      'Bagaimana cara menentukan prioritas tugas?',
                      'Bantu saya memecah tugas besar',
                      'Buatkan jadwal kerja yang produktif',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          setInput(suggestion)
                          textareaRef.current?.focus()
                        }}
                        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 text-left text-sm text-neutral-600 dark:text-neutral-300 shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md"
                      >
                        <Sparkles
                          size={16}
                          className="mb-2 text-neutral-400 dark:text-neutral-500"
                        />
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loadingHistory && (
                <div className="flex min-h-[60vh] items-center justify-center">
                  <div className="flex items-center gap-3 text-sm text-neutral-500 dark:text-neutral-400">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-200 dark:border-neutral-700 border-t-neutral-900 dark:border-t-neutral-100" />
                    Membuka percakapan...
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="space-y-7">
                {messages.map((message) => {
                  const isUser = message.role === 'user'

                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950">
                          <Bot size={17} />
                        </div>
                      )}

                      <div
                        className={`
                          max-w-[85%] sm:max-w-[75%]
                          ${
                            isUser
                              ? 'rounded-2xl rounded-tr-md bg-neutral-950 dark:bg-neutral-100 px-4 py-3 text-white dark:text-neutral-950'
                              : 'rounded-2xl rounded-tl-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-3 text-neutral-800 dark:text-neutral-200 shadow-sm'
                          }
                        `}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-7">
                          {message.content}
                        </p>

                        <div
                          className={`
                            mt-2 text-[10px]
                            ${isUser ? 'text-neutral-400 dark:text-neutral-500' : 'text-neutral-400 dark:text-neutral-500'}
                          `}
                        >
                          {new Date(message.created_at).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>

                      {isUser && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                          <User size={17} />
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Loading */}
                {loading && (
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950">
                      <Bot size={17} />
                    </div>

                    <div className="rounded-2xl rounded-tl-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-5 py-4 shadow-sm">
                      <div className="flex gap-1.5">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500 [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500 [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500" />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>

          {/* ================================================= */}
          {/* INPUT */}
          {/* ================================================= */}

          <div className="pointer-events-none absolute inset-x-0 bottom-0">
            <div className="mx-auto max-w-4xl px-4 pb-4 sm:px-6">
              <div className="pointer-events-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 p-2 shadow-xl shadow-black/5 dark:shadow-black/40 backdrop-blur">
                <form onSubmit={handleSubmit}>
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={loading}
                      rows={1}
                      placeholder="Tulis pesan untuk Taskora AI..."
                      className="max-h-32 min-h-[48px] flex-1 resize-none border-0 bg-transparent px-3 py-3 text-sm text-neutral-900 dark:text-neutral-100 outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 disabled:opacity-50"
                    />

                    {input && !loading && (
                      <button
                        type="button"
                        onClick={() => setInput('')}
                        className="mb-1 rounded-xl p-2 text-neutral-400 hover:bg-neutral-100 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={
                        !input.trim() ||
                        loading ||
                        (!!usage && usage.used >= usage.limit)
                      }
                      className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-950 transition hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </form>

                <div className="px-3 pb-1 pt-1">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500">
                    Enter untuk mengirim • Shift + Enter untuk baris baru
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}