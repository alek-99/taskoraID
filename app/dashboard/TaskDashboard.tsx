'use client'

import { useEffect, useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  AlertCircle,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react'

interface Tugas {
  id: string
  pengguna_id: string
  mata_kuliah_id: string | null
  judul: string
  deskripsi: string | null
  status: string | null
  prioritas: string | null
  deadline: string | null
  catatan: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  file_path: string | null
  file_name: string | null
  file_type: string | null
  file_size: number | null

  mata_kuliah?: {
    nama: string | null
  } | null
}

interface DashboardSetting {
  enabled: boolean
}

interface DeadlineStatus {
  label: string
  className: string
  icon: typeof AlertCircle
}

export default function TaskDashboard() {
  const [setting, setSetting] =
    useState<DashboardSetting | null>(null)

  const [tugas, setTugas] = useState<Tugas[]>([])

  const [loadingSetting, setLoadingSetting] =
    useState(true)

  const [loadingTugas, setLoadingTugas] =
    useState(false)

  const [error, setError] =
    useState<string | null>(null)

  /* =========================================================
     LOAD DASHBOARD SETTING
  ========================================================= */

  useEffect(() => {
    let cancelled = false

    const loadSetting = async () => {
      try {
        setLoadingSetting(true)
        setError(null)

        const response = await fetch('/api/pengaturan', {
          method: 'GET',
          cache: 'no-store',
        })

        if (!response.ok) {
          throw new Error(
            `Gagal mengambil setting (${response.status})`
          )
        }

        const result = await response.json()

        if (!result.success) {
          throw new Error(
            result.message ||
              'Gagal mengambil pengaturan.'
          )
        }

        if (cancelled) return

        setSetting({
          enabled:
            result.data?.tampilkan_tugas_dashboard === true,
        })
      } catch (err) {
        console.error(
          'Gagal mengambil setting dashboard:',
          err
        )

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal mengambil pengaturan dashboard.'
          )

          setSetting({
            enabled: false,
          })
        }
      } finally {
        if (!cancelled) {
          setLoadingSetting(false)
        }
      }
    }

    loadSetting()

    return () => {
      cancelled = true
    }
  }, [])

  /* =========================================================
     LOAD TUGAS
  ========================================================= */

  useEffect(() => {
    if (loadingSetting) return

    if (!setting?.enabled) {
      setTugas([])
      setLoadingTugas(false)
      return
    }

    let cancelled = false

    const loadTugas = async () => {
      try {
        setLoadingTugas(true)
        setError(null)

        const response = await fetch('/api/tugas', {
          method: 'GET',
          cache: 'no-store',
        })

        if (!response.ok) {
          throw new Error(
            `Gagal mengambil tugas (${response.status})`
          )
        }

        const result = await response.json()

        if (cancelled) return

        let tugasData: Tugas[] = []

        if (Array.isArray(result)) {
          tugasData = result
        } else if (Array.isArray(result.data)) {
          tugasData = result.data
        } else if (Array.isArray(result.tugas)) {
          tugasData = result.tugas
        } else if (
          Array.isArray(result.data?.tugas)
        ) {
          tugasData = result.data.tugas
        }

        setTugas(tugasData)
      } catch (err) {
        console.error(
          'Gagal mengambil data tugas:',
          err
        )

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal mengambil data tugas.'
          )

          setTugas([])
        }
      } finally {
        if (!cancelled) {
          setLoadingTugas(false)
        }
      }
    }

    loadTugas()

    return () => {
      cancelled = true
    }
  }, [loadingSetting, setting?.enabled])

  /* =========================================================
     CONDITION
  ========================================================= */

  if (loadingSetting) {
    return null
  }

  if (!setting?.enabled) {
    return null
  }

  /* =========================================================
     FILTER DATA
  ========================================================= */

  const tugasAktif = tugas.filter(
    (item) => item.is_active !== false
  )

  const tugasSelesai = tugasAktif.filter((item) => {
    const status = item.status?.toLowerCase().trim()

    return (
      status === 'selesai' ||
      status === 'completed'
    )
  })

  const tugasBelumSelesai = tugasAktif.filter(
    (item) => {
      const status = item.status?.toLowerCase().trim()

      return (
        status !== 'selesai' &&
        status !== 'completed'
      )
    }
  )

  /* =========================================================
     DEADLINE TERDEKAT
  ========================================================= */

  const tugasDeadline = [...tugasBelumSelesai]
    .filter((item) => Boolean(item.deadline))
    .sort(
      (a, b) =>
        new Date(a.deadline!).getTime() -
        new Date(b.deadline!).getTime()
    )
    .slice(0, 5)

  /* =========================================================
     HELPERS
  ========================================================= */

  const formatDeadline = (deadline: string) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(deadline))
  }

  const getDeadlineStatus = (
    deadline: string
  ): DeadlineStatus => {
    const now = new Date()
    const date = new Date(deadline)

    const difference =
      date.getTime() - now.getTime()

    const hours =
      difference / (1000 * 60 * 60)

    if (difference < 0) {
      return {
        label: 'Terlambat',
        className:
          'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
        icon: AlertCircle,
      }
    }

    if (hours <= 24) {
      return {
        label: 'Hari ini',
        className:
          'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
        icon: Clock3,
      }
    }

    return {
      label: 'Mendatang',
      className:
        'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
      icon: CalendarClock,
    }
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section className="w-full space-y-5">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex items-end justify-between px-1">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
            Ringkasan Tugas
          </h2>

          <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
            Pantau tugas dan deadline kuliahmu.
          </p>
        </div>

        <div
          className="
            flex
            items-center
            gap-1.5
            rounded-full
            bg-emerald-50
            px-2.5
            py-1
            text-[10px]
            font-bold
            text-emerald-600
            dark:bg-emerald-500/10
            dark:text-emerald-400
            sm:px-3
            sm:py-1.5
            sm:text-xs
          "
        >
          <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />

          Aktif
        </div>
      </div>

      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && (
        <div
          className="
            rounded-xl
            border
            border-red-100
            bg-red-50
            px-4
            py-3
            text-xs
            font-medium
            text-red-600
            dark:border-red-900/40
            dark:bg-red-500/10
            dark:text-red-400
            sm:text-sm
          "
        >
          {error}
        </div>
      )}

      {/* =====================================================
          STATISTICS
      ====================================================== */}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">

        {/* TOTAL */}
        <StatCard
          label="Total Tugas"
          value={
            loadingTugas
              ? '—'
              : tugasAktif.length
          }
          icon={BookOpen}
          iconBg="bg-gradient-to-br from-blue-600 to-indigo-500"
          iconColor="text-white"
          glow="bg-blue-400/20"
        />

        {/* BELUM SELESAI */}
        <StatCard
          label="Belum Selesai"
          value={
            loadingTugas
              ? '—'
              : tugasBelumSelesai.length
          }
          icon={Clock3}
          iconBg="bg-gradient-to-br from-orange-500 to-amber-400"
          iconColor="text-white"
          glow="bg-orange-400/20"
        />

        {/* SELESAI */}
        <StatCard
          label="Selesai"
          value={
            loadingTugas
              ? '—'
              : tugasSelesai.length
          }
          icon={CheckCircle2}
          iconBg="bg-gradient-to-br from-emerald-500 to-teal-400"
          iconColor="text-white"
          glow="bg-emerald-400/20"
        />

        {/* DEADLINE */}
        <StatCard
          label="Deadline"
          value={
            loadingTugas
              ? '—'
              : tugasDeadline.length
          }
          icon={CalendarClock}
          iconBg="bg-gradient-to-br from-red-500 to-rose-400"
          iconColor="text-white"
          glow="bg-red-400/20"
        />

      </div>

      {/* =====================================================
          DEADLINE TERDEKAT
      ====================================================== */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-slate-200/80
          bg-white
          shadow-sm
          dark:border-slate-800
          dark:bg-slate-900
        "
      >

        {/* Header */}
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-100
            px-4
            py-4
            dark:border-slate-800
            sm:px-5
          "
        >
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              Deadline Terdekat
            </h3>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
              Tugas yang perlu segera diselesaikan.
            </p>
          </div>

          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-xl
              bg-slate-100
              text-slate-500
              dark:bg-slate-800
              dark:text-slate-400
            "
          >
            <CalendarClock className="h-4 w-4" />
          </div>
        </div>

        {/* Content */}

        {loadingTugas ? (
          <div className="px-5 py-10 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
              <Clock3 className="h-5 w-5 animate-pulse text-slate-400" />
            </div>

            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              Memuat tugas...
            </p>
          </div>
        ) : tugasDeadline.length === 0 ? (
          <div className="px-5 py-10 text-center">

            <div
              className="
                mx-auto
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                bg-emerald-50
                dark:bg-emerald-500/10
              "
            >
              <CheckCircle2 className="h-6 w-6 text-emerald-500 dark:text-emerald-400" />
            </div>

            <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
              Semua aman!
            </p>

            <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
              Tidak ada deadline tugas terdekat.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">

            {tugasDeadline.map((item) => {
              const deadlineStatus =
                getDeadlineStatus(
                  item.deadline!
                )

              const Icon =
                deadlineStatus.icon

              return (
                <div
                  key={item.id}
                  className="
                    group
                    relative
                    flex
                    items-center
                    gap-3
                    px-4
                    py-3.5
                    transition-colors
                    hover:bg-slate-50
                    dark:hover:bg-slate-800/50
                    sm:gap-4
                    sm:px-5
                  "
                >

                  {/* Icon */}
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-slate-100
                      text-slate-500
                      transition-transform
                      duration-300
                      group-hover:scale-105
                      dark:bg-slate-800
                      dark:text-slate-300
                    "
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">

                    <h4
                      className="
                        truncate
                        text-xs
                        font-bold
                        text-slate-800
                        dark:text-white
                        sm:text-sm
                      "
                    >
                      {item.judul}
                    </h4>

                    {item.mata_kuliah?.nama && (
                      <p
                        className="
                          mt-0.5
                          truncate
                          text-[10px]
                          text-slate-400
                          sm:text-xs
                        "
                      >
                        {item.mata_kuliah.nama}
                      </p>
                    )}

                    <p
                      className="
                        mt-1
                        text-[9px]
                        text-slate-400
                        dark:text-slate-500
                        sm:text-[10px]
                      "
                    >
                      {formatDeadline(
                        item.deadline!
                      )}
                    </p>

                  </div>

                  {/* Status */}
                  <div
                    className={`
                      flex
                      shrink-0
                      items-center
                      gap-1
                      rounded-full
                      px-2
                      py-1
                      text-[9px]
                      font-bold
                      sm:px-2.5
                      sm:text-[10px]
                      ${deadlineStatus.className}
                    `}
                  >
                    <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />

                    <span className="hidden sm:inline">
                      {deadlineStatus.label}
                    </span>
                  </div>

                  {/* Arrow */}
                  <ArrowUpRight
                    className="
                      hidden
                      h-4
                      w-4
                      text-slate-300
                      transition-transform
                      duration-300
                      group-hover:translate-x-0.5
                      sm:block
                      dark:text-slate-600
                    "
                  />

                </div>
              )
            })}

          </div>
        )}

      </div>
    </section>
  )
}

/* =========================================================
   STAT CARD
========================================================= */

interface StatCardProps {
  label: string
  value: number | string
  icon: React.ElementType
  iconBg: string
  iconColor: string
  glow: string
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  glow,
}: StatCardProps) {
  return (
    <div
      className="
        group
        relative
        min-h-[128px]
        overflow-hidden
        rounded-2xl
        border
        border-slate-200/80
        bg-white
        p-3
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-lg
        active:scale-[0.98]
        dark:border-slate-800
        dark:bg-slate-900
        sm:min-h-[140px]
        sm:p-4
      "
    >

      {/* Glow */}
      <div
        className={`
          pointer-events-none
          absolute
          -right-6
          -top-6
          h-20
          w-20
          rounded-full
          blur-2xl
          opacity-0
          transition-opacity
          duration-500
          group-hover:opacity-100
          ${glow}
        `}
      />

      {/* Bottom Gradient */}
      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          bottom-0
          h-16
          bg-gradient-to-t
          from-slate-50
          to-transparent
          opacity-70
          dark:from-slate-800/40
        "
      />

      {/* Icon */}
      <div
        className={`
          relative
          z-10
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          shadow-md
          transition-all
          duration-300
          group-hover:scale-110
          group-hover:rotate-1
          sm:h-11
          sm:w-11
          ${iconBg}
          ${iconColor}
        `}
      >
        <Icon
          className="h-5 w-5"
          strokeWidth={2.2}
        />
      </div>

      {/* Value */}
      <div className="relative z-10 mt-3">

        <p
          className="
            text-2xl
            font-black
            tracking-tight
            text-slate-900
            dark:text-white
            sm:text-3xl
          "
        >
          {value}
        </p>

        <p
          className="
            mt-0.5
            text-[10px]
            font-semibold
            text-slate-400
            sm:text-xs
          "
        >
          {label}
        </p>

      </div>

      {/* Indicator */}
      <div
        className="
          absolute
          bottom-0
          left-1/2
          h-0.5
          w-0
          -translate-x-1/2
          rounded-full
          bg-slate-300
          transition-all
          duration-300
          group-hover:w-8
          dark:bg-slate-600
        "
      />

    </div>
  )
}