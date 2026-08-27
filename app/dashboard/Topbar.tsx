'use client'

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bell, Moon, Sun } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface TopbarProps {
  profile?: {
    nama?: string | null
    foto_url?: string | null
  } | null
  notificationCount?: number
  onNotificationClick?: () => void
}

type Theme = 'light' | 'dark'

export default function Topbar({
  profile,
  notificationCount: initialNotificationCount = 0,
  onNotificationClick,
}: TopbarProps) {
  const supabase = useMemo(() => createClient(), [])

  const [notificationCount, setNotificationCount] = useState(
    initialNotificationCount
  )

  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(false)

  // Sinkronkan state lokal jika prop initialNotificationCount berubah dari parent
  useEffect(() => {
    setNotificationCount(initialNotificationCount)
  }, [initialNotificationCount])

  /* =========================================================
     THEME INITIALIZATION
  ========================================================= */

  useEffect(() => {
    setMounted(true)

    const savedTheme = localStorage.getItem(
      'taskora-theme'
    ) as Theme | null

    let activeTheme: Theme

    if (
      savedTheme === 'dark' ||
      savedTheme === 'light'
    ) {
      activeTheme = savedTheme
    } else {
      activeTheme = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches
        ? 'dark'
        : 'light'
    }

    const dark = activeTheme === 'dark'

    document.documentElement.classList.toggle(
      'dark',
      dark
    )

    document.documentElement.style.colorScheme =
      activeTheme

    setIsDark(dark)
  }, [])

  /* =========================================================
     TOGGLE THEME
  ========================================================= */

  const toggleTheme = () => {
    const nextIsDark = !isDark

    const nextTheme: Theme = nextIsDark
      ? 'dark'
      : 'light'

    document.documentElement.classList.toggle(
      'dark',
      nextIsDark
    )

    document.documentElement.style.colorScheme =
      nextTheme

    localStorage.setItem(
      'taskora-theme',
      nextTheme
    )

    setIsDark(nextIsDark)
  }

  /* =========================================================
     INITIAL AVATAR
  ========================================================= */

  const initialName = profile?.nama
    ? profile.nama.charAt(0).toUpperCase()
    : 'U'

  /* =========================================================
     NOTIFICATION COUNT
  ========================================================= */

  const fetchNotificationCount = useCallback(
    async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError || !user) {
          if (!user) {
            setNotificationCount(0)
          }
          return
        }

        // Mengambil HANYA notifikasi yang BELUM DIBACA (is_read = false)
        const { count, error } = await supabase
          .from('notifikasi')
          .select('id', {
            count: 'exact',
            head: true,
          })
          .eq('pengguna_id', user.id)
          .eq('is_read', false)

        if (error) {
          console.error(
            'Gagal mengambil jumlah notifikasi:',
            error
          )
          return
        }

        setNotificationCount(count ?? 0)
      } catch (error) {
        console.error(
          'Notification count error:',
          error
        )
      }
    },
    [supabase]
  )

  useEffect(() => {
    fetchNotificationCount()
  }, [fetchNotificationCount])

  /* =========================================================
     REALTIME NOTIFICATION
  ========================================================= */

  useEffect(() => {
    let isMounted = true

    let channel:
      | ReturnType<typeof supabase.channel>
      | null = null

    const setupRealtime = async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser()

        if (
          error ||
          !user ||
          !isMounted
        ) {
          return
        }

        channel = supabase
          .channel(`topbar-notifikasi-${user.id}`)
          .on(
            'postgres_changes',
            {
              event: '*', // Menangkap INSERT, UPDATE (misal status is_read berubah), DELETE
              schema: 'public',
              table: 'notifikasi',
              filter: `pengguna_id=eq.${user.id}`,
            },
            async () => {
              if (isMounted) {
                await fetchNotificationCount()
              }
            }
          )

        channel.subscribe()
      } catch (error) {
        console.error(
          'Realtime notification error:',
          error
        )
      }
    }

    setupRealtime()

    return () => {
      isMounted = false

      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [
    supabase,
    fetchNotificationCount,
  ])

  /* =========================================================
     HANDLE CLICK NOTIFICATION
  ========================================================= */

  const handleNotificationClick = () => {
    // Panggil callback props dari parent jika ada
    if (onNotificationClick) {
      onNotificationClick()
    }
  }

  return (
    <header
      className="
        sticky
        top-0
        z-[9999]
        w-full
        border-b
        border-slate-200/80
        bg-white/80
        px-4
        py-3
        backdrop-blur-xl
        transition-colors
        duration-300
        dark:border-slate-800/80
        dark:bg-slate-900/80
        sm:px-6
        pt-[calc(env(safe-area-inset-top)+0.75rem)]
      "
    >
      <div
        className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
        "
      >
        {/* LOGO */}
        <Link
          href="/dashboard"
          className="
            group
            flex
            items-center
            gap-2.5
            rounded-2xl
            p-1.5
            transition-all
            hover:bg-slate-100/80
            dark:hover:bg-slate-800/60
          "
        >
          <div
            className="
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              overflow-hidden
              rounded-xl
              bg-gradient-to-tr
              from-indigo-600
              to-violet-500
              p-0.5
              shadow-md
              sm:h-11
              sm:w-11
            "
          >
            <div
              className="
                flex
                h-full
                w-full
                items-center
                justify-center
                rounded-[10px]
                bg-white
                p-1
                dark:bg-slate-900
              "
            >
              <Image
                src="/images/logo.png"
                alt="Logo Taskora"
                width={36}
                height={36}
                className="h-full w-full object-contain"
                priority
              />
            </div>
          </div>

          <span
            className="
              text-base
              font-bold
              tracking-tight
              text-slate-900
              transition-colors
              dark:text-white
              sm:text-lg
            "
          >
            Taskora
          </span>
        </Link>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* THEME BUTTON */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark
                ? 'Aktifkan mode terang'
                : 'Aktifkan mode gelap'
            }
            title={
              isDark
                ? 'Mode terang'
                : 'Mode gelap'
            }
            className="
              group
              relative
              z-[10000]
              flex
              h-10
              w-10
              cursor-pointer
              items-center
              justify-center
              rounded-full
              border
              border-slate-200/80
              bg-slate-50/80
              text-slate-600
              shadow-sm
              transition-all
              duration-200
              hover:bg-slate-100
              hover:text-slate-900
              active:scale-95
              dark:border-slate-800/80
              dark:bg-slate-950/80
              dark:text-slate-300
              dark:hover:bg-slate-800
              dark:hover:text-white
              sm:h-11
              sm:w-11
            "
          >
            {!mounted ? (
              <Moon className="h-5 w-5" />
            ) : isDark ? (
              <Sun
                className="
                  h-5
                  w-5
                  text-amber-400
                  transition-transform
                  duration-300
                  group-hover:rotate-45
                "
              />
            ) : (
              <Moon
                className="
                  h-5
                  w-5
                  text-slate-700
                  transition-transform
                  duration-300
                  group-hover:-rotate-12
                  dark:text-slate-200
                "
              />
            )}
          </button>

          {/* NOTIFICATION BUTTON */}
          <Link
            href="/dashboard/notifikasi"
            onClick={handleNotificationClick}
            aria-label={
              notificationCount > 0
                ? `Notifikasi, ${notificationCount} belum dibaca`
                : 'Notifikasi'
            }
            className="
              group
              relative
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              border
              border-slate-200/80
              bg-slate-50/80
              text-slate-600
              shadow-sm
              transition-all
              duration-200
              hover:bg-slate-100
              hover:text-slate-900
              active:scale-95
              dark:border-slate-800/80
              dark:bg-slate-950/80
              dark:text-slate-300
              dark:hover:bg-slate-800
              dark:hover:text-white
              sm:h-11
              sm:w-11
            "
          >
            <Bell
              className="
                h-5
                w-5
                transition-transform
                duration-300
                group-hover:rotate-12
              "
              strokeWidth={2}
            />

            {/* BADGE NOTIFIKASI: Hanya tampil jika notificationCount > 0 */}
            {notificationCount > 0 && (
              <span
                className="
                  absolute
                  -right-0.5
                  -top-0.5
                  flex
                  h-5
                  min-w-[20px]
                  items-center
                  justify-center
                "
              >
                <span
                  className="
                    absolute
                    h-full
                    w-full
                    animate-ping
                    rounded-full
                    bg-rose-400
                    opacity-75
                  "
                />

                <span
                  className="
                    relative
                    flex
                    h-5
                    min-w-[20px]
                    items-center
                    justify-center
                    rounded-full
                    bg-rose-500
                    px-1
                    text-[10px]
                    font-bold
                    text-white
                    ring-2
                    ring-white
                    dark:ring-slate-900
                  "
                >
                  {notificationCount > 99
                    ? '99+'
                    : notificationCount}
                </span>
              </span>
            )}
          </Link>

          {/* DIVIDER */}
          <div
            className="
              hidden
              h-6
              w-px
              bg-slate-200
              dark:bg-slate-800
              sm:block
            "
          />

          {/* PROFILE */}
          <Link
            href="/dashboard/profile"
            className="
              group
              flex
              items-center
              gap-3
              rounded-full
              p-1
              transition-all
              hover:bg-slate-100/80
              dark:hover:bg-slate-800/60
            "
          >
            <div
              className="
                relative
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-full
                bg-gradient-to-tr
                from-indigo-500
                to-violet-500
                text-sm
                font-semibold
                text-white
                shadow-md
                sm:h-11
                sm:w-11
              "
            >
              {profile?.foto_url ? (
                <Image
                  src={profile.foto_url}
                  alt={
                    profile.nama ||
                    'Foto Profil'
                  }
                  fill
                  sizes="(max-width: 640px) 40px, 44px"
                  className="object-cover"
                />
              ) : (
                <span>{initialName}</span>
              )}

              <span
                className="
                  absolute
                  bottom-0
                  right-0
                  h-3
                  w-3
                  rounded-full
                  bg-emerald-500
                  ring-2
                  ring-white
                  dark:ring-slate-900
                "
              />
            </div>

            {profile?.nama && (
              <div
                className="
                  hidden
                  flex-col
                  pr-2
                  text-left
                  lg:flex
                "
              >
                <span
                  className="
                    line-clamp-1
                    text-sm
                    font-semibold
                    text-slate-800
                    dark:text-slate-100
                  "
                >
                  {profile.nama}
                </span>

                <span
                  className="
                    text-[11px]
                    font-medium
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Akun Saya
                </span>
              </div>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}