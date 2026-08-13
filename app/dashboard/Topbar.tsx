'use client'

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface TopbarProps {
  profile?: {
    nama?: string | null
    foto_url?: string | null
  } | null

  /**
   * Optional.
   * Jika tidak diberikan, jumlah akan diambil
   * langsung dari tabel notifikasi.
   */
  notificationCount?: number

  onNotificationClick?: () => void
}

export default function Topbar({
  profile,
  notificationCount: initialNotificationCount = 0,
  onNotificationClick,
}: TopbarProps) {
  /**
   * Buat Supabase client hanya sekali.
   */
  const supabase = useMemo(() => createClient(), [])

  const [notificationCount, setNotificationCount] = useState(
    initialNotificationCount
  )

  const initialName = profile?.nama
    ? profile.nama.charAt(0).toUpperCase()
    : 'U'

  /**
   * =========================================================
   * AMBIL JUMLAH NOTIFIKASI BELUM DIBACA
   * =========================================================
   */
  const fetchNotificationCount = useCallback(async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) {
        console.error(
          'Gagal mendapatkan user:',
          userError
        )

        return
      }

      /**
       * Belum login
       */
      if (!user) {
        setNotificationCount(0)
        return
      }

      /**
       * Hitung notifikasi yang belum dibaca
       */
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
  }, [supabase])

  /**
   * =========================================================
   * INITIAL FETCH
   * =========================================================
   */
  useEffect(() => {
    fetchNotificationCount()
  }, [fetchNotificationCount])

  /**
   * =========================================================
   * SUPABASE REALTIME
   * =========================================================
   *
   * Channel dibuat SATU KALI.
   *
   * Jangan membuat channel di dalam
   * fetchNotificationCount().
   */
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

      if (error) {
        console.error(
          'Gagal mendapatkan user untuk Realtime:',
          error
        )
        return
      }

      if (!user || !isMounted) {
        return
      }

      const channelName =
        `topbar-notifikasi-${user.id}`

      channel = supabase
        .channel(channelName)

        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifikasi',
            filter: `pengguna_id=eq.${user.id}`,
          },
          async () => {
            if (!isMounted) return

            console.log(
              'Notifikasi baru masuk'
            )

            await fetchNotificationCount()
          }
        )

        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'notifikasi',
            filter: `pengguna_id=eq.${user.id}`,
          },
          async () => {
            if (!isMounted) return

            console.log(
              'Notifikasi diperbarui'
            )

            await fetchNotificationCount()
          }
        )

        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'notifikasi',
            filter: `pengguna_id=eq.${user.id}`,
          },
          async () => {
            if (!isMounted) return

            console.log(
              'Notifikasi dihapus'
            )

            await fetchNotificationCount()
          }
        )

      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(
            'Realtime notifikasi Topbar aktif'
          )
        }

        if (status === 'CHANNEL_ERROR') {
          console.error(
            'Realtime notifikasi Topbar mengalami error'
          )
        }

        if (status === 'TIMED_OUT') {
          console.error(
            'Realtime notifikasi Topbar timeout'
          )
        }
      })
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
      channel = null
    }
  }
}, [
  supabase,
  fetchNotificationCount,
])
  /**
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">

        {/* =====================================================
            LOGO TASKORA
        ====================================================== */}

        <Link
          href="/dashboard"
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-slate-100"
        >
          <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl shadow-sm">
            <Image
              src="/images/logo.png"
              alt="Logo Taskora"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-contain"
              priority
            />
          </div>

          <span className="text-base font-bold tracking-tight text-slate-900">
            Taskora
          </span>
        </Link>

        {/* =====================================================
            NOTIFIKASI & PROFILE
        ====================================================== */}

        <div className="flex items-center gap-3">

          {/* =================================================
              NOTIFIKASI
          ================================================= */}

          <Link
            href="/dashboard/notifikasi"
            onClick={onNotificationClick}
            aria-label={
              notificationCount > 0
                ? `Notifikasi, ${notificationCount} belum dibaca`
                : 'Notifikasi'
            }
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 transition-all hover:bg-slate-100 active:scale-95"
          >
            <Bell
              className="h-5 w-5 text-slate-600"
              strokeWidth={2}
            />

            {/* BADGE */}
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-semibold text-white ring-2 ring-white">
                {notificationCount > 99
                  ? '99+'
                  : notificationCount}
              </span>
            )}
          </Link>

          {/* =================================================
              PROFILE
          ================================================= */}

          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-slate-100"
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-base font-semibold text-indigo-700 shadow-sm">
              {profile?.foto_url ? (
                <Image
                  src={profile.foto_url}
                  alt={
                    profile?.nama || 'Foto Profil'
                  }
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                <span>{initialName}</span>
              )}
            </div>
          </Link>

        </div>
      </div>
    </header>
  )
}