'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  Trash2,
  CalendarDays,
  AlertTriangle,
  Flame,
  Info,
  Loader2,
  RefreshCw,
  ChevronRight,
  Inbox,
  X,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

/* =========================================================
   TYPES
========================================================= */

interface Tugas {
  id: string
  judul: string | null
  deadline: string | null
  status: string | null
}

interface Notifikasi {
  id: string
  pengguna_id: string
  tugas_id: string | null
  tipe: string
  judul: string
  pesan: string
  data: Record<string, unknown> | null
  is_read: boolean
  sent_at: string | null
  created_at: string

  tugas?: Tugas | null
}

type FilterType = 'semua' | 'belum_dibaca'

/* =========================================================
   HELPERS
========================================================= */

function getNotificationIcon(tipe: string) {
  switch (tipe) {
    case 'deadline_3_hari':
      return CalendarDays

    case 'deadline_2_hari':
      return CalendarDays

    case 'deadline_1_hari':
      return AlertTriangle

    case 'deadline_hari_ini':
      return Flame

    case 'deadline_24_jam':
      return Clock

    case 'deadline_6_jam':
      return Clock

    case 'deadline_3_jam':
      return BellRing

    case 'deadline_1_jam':
      return Flame

    case 'deadline_lewat':
      return AlertTriangle

    case 'tugas_baru':
      return Bell

    case 'tugas_diubah':
      return Info

    case 'tugas_selesai':
      return CheckCheck

    default:
      return Bell
  }
}

function getNotificationStyle(tipe: string) {
  switch (tipe) {
    case 'deadline_3_hari':
    case 'deadline_2_hari':
      return {
        icon: 'bg-blue-100 text-blue-600',
        badge: 'bg-blue-50 text-blue-700',
      }

    case 'deadline_1_hari':
      return {
        icon: 'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700',
      }

    case 'deadline_hari_ini':
    case 'deadline_24_jam':
      return {
        icon: 'bg-orange-100 text-orange-600',
        badge: 'bg-orange-50 text-orange-700',
      }

    case 'deadline_6_jam':
    case 'deadline_3_jam':
      return {
        icon: 'bg-red-100 text-red-600 dark:text-red-400',
        badge: 'bg-red-50 dark:bg-red-500/10 text-red-700',
      }

    case 'deadline_1_jam':
      return {
        icon: 'bg-red-100 text-red-600 dark:text-red-400',
        badge: 'bg-red-50 dark:bg-red-500/10 text-red-700',
      }

    case 'deadline_lewat':
      return {
        icon: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
        badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
      }

    case 'tugas_selesai':
      return {
        icon: 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
        badge: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700',
      }

    default:
      return {
        icon: 'bg-violet-100 text-violet-600',
        badge: 'bg-violet-50 text-violet-700',
      }
  }
}

function getNotificationLabel(tipe: string) {
  switch (tipe) {
    case 'deadline_3_hari':
      return '3 hari lagi'

    case 'deadline_2_hari':
      return '2 hari lagi'

    case 'deadline_1_hari':
      return 'Besok'

    case 'deadline_hari_ini':
      return 'Hari ini'

    case 'deadline_24_jam':
      return '24 jam lagi'

    case 'deadline_6_jam':
      return '6 jam lagi'

    case 'deadline_3_jam':
      return '3 jam lagi'

    case 'deadline_1_jam':
      return '1 jam lagi'

    case 'deadline_lewat':
      return 'Terlewat'

    case 'tugas_baru':
      return 'Tugas baru'

    case 'tugas_diubah':
      return 'Tugas diubah'

    case 'tugas_selesai':
      return 'Tugas selesai'

    default:
      return 'Notifikasi'
  }
}

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()

  const diff = now.getTime() - date.getTime()

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) {
    return 'Baru saja'
  }

  if (minutes < 60) {
    return `${minutes} menit lalu`
  }

  if (hours < 24) {
    return `${hours} jam lalu`
  }

  if (days < 7) {
    return `${days} hari lalu`
  }

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDeadline(deadline: string | null) {
  if (!deadline) return null

  return new Date(deadline).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* =========================================================
   PAGE
========================================================= */

export default function NotifikasiPage() {
  const supabase = useMemo(() => createClient(), [])

  const [notifications, setNotifications] = useState<Notifikasi[]>([])
  const [filter, setFilter] = useState<FilterType>('semua')

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [processingId, setProcessingId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)

  const [error, setError] = useState<string | null>(null)

  /* =======================================================
     FETCH NOTIFICATIONS
  ======================================================= */

  const fetchNotifications = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true)
        } else {
          setLoading(true)
        }

        setError(null)

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError) {
          throw userError
        }

        if (!user) {
          setError('Sesi login tidak ditemukan.')
          return
        }

        const { data, error: notificationError } = await supabase
          .from('notifikasi')
          .select(
            `
              id,
              pengguna_id,
              tugas_id,
              tipe,
              judul,
              pesan,
              data,
              is_read,
              sent_at,
              created_at,
              tugas:tugas_id (
                id,
                judul,
                deadline,
                status
              )
            `
          )
          .eq('pengguna_id', user.id)
          .order('created_at', {
            ascending: false,
          })

        if (notificationError) {
          throw notificationError
        }

        const normalizedData = (data ?? []).map((item) => ({
          ...item,
          tugas: Array.isArray(item.tugas)
            ? item.tugas[0] ?? null
            : item.tugas ?? null,
        })) as Notifikasi[]

        setNotifications(normalizedData)
      } catch (err) {
        console.error('Fetch notification error:', err)

        setError(
          err instanceof Error
            ? err.message
            : 'Gagal mengambil data notifikasi.'
        )
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [supabase]
  )

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  /* =======================================================
     REALTIME
  ======================================================= */

 /* =======================================================
     REALTIME
  ======================================================= */

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null
    let isMounted = true

    const setupRealtime = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user || !isMounted) return

      const channelName = `notifikasi-${user.id}`

      // Hapus channel lama jika ada di instance Supabase client
      const existingChannel = supabase.getChannels().find(
        (c) => c.topic === `realtime:${channelName}`
      )
      if (existingChannel) {
        await supabase.removeChannel(existingChannel)
      }

      if (!isMounted) return

      // Buat & subscribe channel baru
      channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifikasi',
            filter: `pengguna_id=eq.${user.id}`,
          },
          () => {
            fetchNotifications(true)
          }
        )
        .subscribe()
    }

    setupRealtime()

    return () => {
      isMounted = false
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [supabase, fetchNotifications])
  /* =======================================================
     MARK AS READ
  ======================================================= */

  const markAsRead = async (id: string) => {
    try {
      setProcessingId(id)

      const { error } = await supabase
        .from('notifikasi')
        .update({
          is_read: true,
        })
        .eq('id', id)

      if (error) {
        throw error
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? {
                ...notification,
                is_read: true,
              }
            : notification
        )
      )
    } catch (err) {
      console.error('Mark notification as read error:', err)
    } finally {
      setProcessingId(null)
    }
  }

  /* =======================================================
     MARK ALL AS READ
  ======================================================= */

  const markAllAsRead = async () => {
    try {
      setMarkingAll(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { error } = await supabase
        .from('notifikasi')
        .update({
          is_read: true,
        })
        .eq('pengguna_id', user.id)
        .eq('is_read', false)

      if (error) {
        throw error
      }

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      )
    } catch (err) {
      console.error('Mark all notification error:', err)
    } finally {
      setMarkingAll(false)
    }
  }

  /* =======================================================
     DELETE NOTIFICATION
  ======================================================= */

  const deleteNotification = async (id: string) => {
    try {
      setProcessingId(id)

      const { error } = await supabase
        .from('notifikasi')
        .delete()
        .eq('id', id)

      if (error) {
        throw error
      }

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      )
    } catch (err) {
      console.error('Delete notification error:', err)
    } finally {
      setProcessingId(null)
    }
  }

  /* =======================================================
     FILTER
  ======================================================= */

  const filteredNotifications = useMemo(() => {
    if (filter === 'belum_dibaca') {
      return notifications.filter(
        (notification) => !notification.is_read
      )
    }

    return notifications
  }, [notifications, filter])

  const unreadCount = useMemo(() => {
    return notifications.filter(
      (notification) => !notification.is_read
    ).length
  }, [notifications])

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-72 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="flex gap-4">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />

                  <div className="flex-1">
                    <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />

                    <div className="mt-3 h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />

                    <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    )
  }

  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-4xl px-4 py-6 pb-24 sm:px-6 lg:px-8">
        {/* =================================================
            HEADER
        ================================================= */}

        <header className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm">
                  <Bell size={21} strokeWidth={2} />
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    Notifikasi
                  </h1>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Semua pengingat dan aktivitas tugas kamu.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchNotifications(true)}
              disabled={refreshing}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={refreshing ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </header>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-500/10 p-4 text-red-700">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0"
            />

            <div className="flex-1">
              <p className="font-semibold">
                Gagal memuat notifikasi
              </p>

              <p className="mt-1 text-sm">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setError(null)}
              className="rounded-lg p-1 transition hover:bg-red-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* =================================================
            SUMMARY
        ================================================= */}

        <section className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Bell size={19} />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total
                </p>

                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {notifications.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400">
                <BellRing size={19} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Belum dibaca
                </p>

                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {unreadCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            TOOLBAR
        ================================================= */}

        <section className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setFilter('semua')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === 'semua'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua
            </button>

            <button
              type="button"
              onClick={() => setFilter('belum_dibaca')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === 'belum_dibaca'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Belum dibaca

              {unreadCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600 dark:text-red-400">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={markingAll}
              className="flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CheckCheck size={16} />
              )}

              Tandai semua dibaca
            </button>
          )}
        </section>

        {/* =================================================
            NOTIFICATION LIST
        ================================================= */}

        {filteredNotifications.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
              <Inbox size={28} />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">
              {filter === 'belum_dibaca'
                ? 'Tidak ada notifikasi baru'
                : 'Belum ada notifikasi'}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              {filter === 'belum_dibaca'
                ? 'Semua notifikasi kamu sudah dibaca. Kamu akan mendapatkan pengingat ketika ada aktivitas baru.'
                : 'Notifikasi pengingat deadline dan aktivitas tugas akan muncul di sini.'}
            </p>

            {filter === 'belum_dibaca' && unreadCount === 0 && (
              <button
                type="button"
                onClick={() => setFilter('semua')}
                className="mt-5 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900 transition hover:bg-slate-800 dark:hover:bg-slate-100"
              >
                Lihat semua notifikasi
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => {
              const Icon = getNotificationIcon(
                notification.tipe
              )

              const styles = getNotificationStyle(
                notification.tipe
              )

              const label = getNotificationLabel(
                notification.tipe
              )

              const deadline = formatDeadline(
                notification.tugas?.deadline ?? null
              )

              const isProcessing =
                processingId === notification.id

              const taskHref = notification.tugas_id
                ? `/dashboard/tugas?id=${notification.tugas_id}`
                : null

              const content = (
                <div
                  className={`group relative rounded-2xl border p-4 transition ${
                    notification.is_read
                      ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm'
                  }`}
                >
                  {!notification.is_read && (
                    <span className="absolute left-0 top-4 h-10 w-1 rounded-r-full bg-slate-900 dark:bg-white" />
                  )}

                  <div className="flex gap-3 sm:gap-4">
                    {/* ICON */}

                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
                    >
                      <Icon size={20} strokeWidth={2} />
                    </div>

                    {/* CONTENT */}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm font-semibold ${
                                notification.is_read
                                  ? 'text-slate-700 dark:text-slate-200'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {notification.judul}
                            </h3>

                            {!notification.is_read && (
                              <span className="h-2 w-2 rounded-full bg-red-500" />
                            )}
                          </div>

                          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                            {notification.pesan}
                          </p>
                        </div>

                        <span
                          className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.badge}`}
                        >
                          {label}
                        </span>
                      </div>

                      {/* TASK INFO */}

                      {notification.tugas && (
                        <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5 text-slate-400 dark:text-slate-500">
                              <CalendarDays size={16} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                                {notification.tugas.judul ||
                                  'Tugas'}
                              </p>

                              {deadline && (
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  Deadline: {deadline}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* FOOTER */}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {formatRelativeTime(
                            notification.created_at
                          )}
                        </span>

                        <div
                          className="flex items-center gap-1"
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                        >
                          {!notification.is_read && (
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() =>
                                markAsRead(
                                  notification.id
                                )
                              }
                              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Loader2
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : (
                                <Check size={14} />
                              )}

                              <span className="hidden sm:inline">
                                Tandai dibaca
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              deleteNotification(
                                notification.id
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            title="Hapus notifikasi"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )

              if (taskHref) {
                return (
                  <Link
                    key={notification.id}
                    href={taskHref}
                    onClick={() => {
                      if (!notification.is_read) {
                        markAsRead(notification.id)
                      }
                    }}
                    className="block"
                  >
                    {content}
                  </Link>
                )
              }

              return (
                <div key={notification.id}>
                  {content}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}