'use client'

import React, { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Home, User, Plus, Settings, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface NavItem {
  id: string
  label: string
  icon: React.ElementType
  path?: string
  isAction?: boolean
}

export function BottomNavbar() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const navItems: NavItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      path: '/dashboard',
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      path: '/dashboard/profile',
    },
    {
      id: 'add',
      label: 'Create',
      icon: Plus,
      isAction: true,
    },
    {
      id: 'settings',
      label: 'Setting',
      icon: Settings,
      path: '/dashboard/settings', // PERBAIKAN: Ditambahkan '/' di awal
    },
    {
      id: 'logout',
      label: 'Logout',
      icon: LogOut,
    },
  ]

  const handleNavClick = async (item: NavItem) => {
    // Create
    if (item.isAction) {
      router.push('/dashboard/tugas')
      return
    }

    // Logout
    if (item.id === 'logout') {
      const confirmLogout = window.confirm(
        'Apakah Anda yakin ingin keluar?'
      )

      if (!confirmLogout) return

      setIsLoggingOut(true)

      await supabase.auth.signOut()

      router.push('/login')
      router.refresh()

      return
    }

    // Navigation
    if (item.path) {
      router.push(item.path)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 w-full pointer-events-none">
      <nav
        className="
          pointer-events-auto
          relative
          w-full
          h-16
          flex
          items-center
          justify-around
          px-3
          bg-white/95 dark:bg-slate-900/95
          backdrop-blur-xl
          border-t
          border-slate-200 dark:border-slate-800
          shadow-[0_-8px_30px_rgba(15,23,42,0.08)]
          dark:shadow-[0_-8px_30px_rgba(0,0,0,0.4)]
          pb-[env(safe-area-inset-bottom)]
        "
      >
        {navItems.map((item) => {
          const Icon = item.icon

          const isActive = item.path
            ? pathname === item.path ||
              (item.path !== '/dashboard' &&
                pathname.startsWith(`${item.path}/`))
            : false

          // =========================
          // CREATE BUTTON
          // =========================
          if (item.isAction) {
            return (
              <div
                key={item.id}
                className="relative -top-6 flex items-center justify-center"
              >
                <button
                  onClick={() => handleNavClick(item)}
                  type="button"
                  aria-label={item.label}
                  className="
                    group
                    flex
                    items-center
                    justify-center
                    w-14
                    h-14
                    rounded-full
                    bg-gradient-to-tr
                    from-indigo-600
                    to-indigo-500
                    text-white
                    shadow-lg
                    shadow-indigo-500/30
                    hover:shadow-indigo-500/50
                    hover:scale-105
                    active:scale-95
                    transition-all
                    duration-300
                    border-4
                    border-white
                  "
                >
                  <Icon
                    className="
                      w-7
                      h-7
                      stroke-[2.5]
                      group-hover:rotate-90
                      transition-transform
                      duration-300
                    "
                  />
                </button>
              </div>
            )
          }

          // =========================
          // NAVIGATION ITEM
          // =========================
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              disabled={isLoggingOut && item.id === 'logout'}
              type="button"
              className={`
                relative
                flex
                flex-col
                items-center
                justify-center
                h-full
                min-w-[60px]
                px-2
                transition-all
                duration-300
                group

                ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              {/* Active Background */}
              {isActive && (
                <span
                  className="
                    absolute
                    top-1/2
                    -translate-y-1/2
                    w-14
                    h-12
                    rounded-2xl
                    bg-indigo-50 dark:bg-indigo-500/10
                    -z-10
                  "
                />
              )}

              {/* Icon */}
              <Icon
                className={`
                  w-5
                  h-5
                  transition-all
                  duration-300

                  ${
                    isActive
                      ? 'scale-110 -translate-y-0.5 text-indigo-600 dark:text-indigo-400 stroke-[2.5]'
                      : 'group-hover:scale-105'
                  }
                `}
              />

              {/* Label */}
              <span
                className={`
                  text-[10px]
                  mt-1
                  tracking-tight
                  transition-all
                  duration-300

                  ${
                    isActive
                      ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                      : 'font-medium'
                  }
                `}
              >
                {item.id === 'logout' && isLoggingOut
                  ? '...'
                  : item.label}
              </span>

              {/* Active Indicator */}
              {isActive && (
                <span
                  className="
                    absolute
                    bottom-1
                    w-1
                    h-1
                    rounded-full
                    bg-indigo-600
                  "
                />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}