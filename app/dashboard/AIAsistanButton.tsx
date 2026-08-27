'use client'

import Link from 'next/link'
import { Sparkles } from 'lucide-react'

export default function AIAssistantButton() {
  return (
    <Link
      href="/dashboard/ai"
      aria-label="Buka AI Assistant"
      className="group fixed bottom-20 right-6 z-50"
    >
      <div className="relative">

        {/* Glow */}
        <div className="absolute inset-0 rounded-full bg-blue-500/40 blur-xl transition-all duration-300 group-hover:bg-blue-500/60" />

        {/* Button */}
        <div
          className="
            relative flex h-14 w-14 items-center justify-center
            rounded-full
            bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600
            text-white
            shadow-lg shadow-blue-500/30
            transition-all duration-300
            group-hover:scale-110
            group-hover:shadow-xl
            group-active:scale-95
          "
        >
          <Sparkles
            size={25}
            strokeWidth={2}
            className="transition-transform duration-300 group-hover:rotate-12"
          />

          {/* Online indicator */}
          <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-gray-900" />
        </div>

        {/* Tooltip */}
        <div
          className="
            pointer-events-none absolute right-[calc(100%+12px)] top-1/2
            -translate-y-1/2
            whitespace-nowrap
            rounded-lg
            bg-gray-900
            px-3 py-2
            text-xs font-medium text-white
            opacity-0
            shadow-lg
            transition-all duration-200
            group-hover:translate-x-0
            group-hover:opacity-100
            translate-x-2
          "
        >
          AI Assistant
          
          {/* Arrow */}
          <span
            className="
              absolute -right-1.5 top-1/2
              h-3 w-3
              -translate-y-1/2 rotate-45
              bg-gray-900
            "
          />
        </div>

      </div>
    </Link>
  )
}