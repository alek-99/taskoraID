'use client'

import { useState } from 'react'

export default function TestChatPage() {
  const [message, setMessage] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  async function sendMessage() {
    if (!message.trim()) return

    setLoading(true)
    setResponse('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setResponse(data.message || 'Terjadi kesalahan.')
        return
      }

      setResponse(data.message)
    } catch (error) {
      console.error(error)

      setResponse('Tidak dapat terhubung ke server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Test Taskora AI
      </h1>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tulis pertanyaan..."
        className="min-h-[150px] w-full rounded-lg border p-4"
      />

      <button
        onClick={sendMessage}
        disabled={loading}
        className="mt-4 rounded-lg bg-black px-5 py-3 text-white disabled:opacity-50"
      >
        {loading ? 'AI sedang berpikir...' : 'Kirim'}
      </button>

      {response && (
        <div className="mt-6 rounded-lg border bg-gray-50 p-5">
          <h2 className="mb-2 font-semibold">
            Taskora AI
          </h2>

          <p className="whitespace-pre-wrap">
            {response}
          </p>
        </div>
      )}
    </main>
  )
}