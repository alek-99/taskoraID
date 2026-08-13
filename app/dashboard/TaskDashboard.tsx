'use client'

import { useEffect, useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  AlertCircle,
  BookOpen,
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

export default function TaskDashboard() {
  const [
    setting,
    setSetting,
  ] = useState<DashboardSetting | null>(null)

  const [
    tugas,
    setTugas,
  ] = useState<Tugas[]>([])

  const [
    loadingSetting,
    setLoadingSetting,
  ] = useState(true)

  const [
    loadingTugas,
    setLoadingTugas,
  ] = useState(false)

  const [
    error,
    setError,
  ] = useState<string | null>(null)

  /*
   * =========================================================
   * 1. AMBIL SETTING
   * =========================================================
   */
  useEffect(() => {
    let cancelled = false

    async function loadSetting() {
      try {
        setLoadingSetting(true)
        setError(null)

        const response = await fetch(
          '/api/pengaturan',
          {
            method: 'GET',
            cache: 'no-store',
          }
        )

        if (!response.ok) {
          throw new Error(
            `Gagal mengambil setting (${response.status})`
          )
        }

        const result =
          await response.json()

        if (
          !result.success
        ) {
          throw new Error(
            result.message ||
              'Gagal mengambil pengaturan.'
          )
        }

        if (cancelled) {
          return
        }

        /*
         * =====================================================
         * PENTING
         *
         * API mengembalikan:
         *
         * {
         *   success: true,
         *   data: {
         *     tampilkan_tugas_dashboard: true
         *   }
         * }
         *
         * Jadi harus membaca:
         *
         * result.data.tampilkan_tugas_dashboard
         * =====================================================
         */
        setSetting({
          enabled:
            result.data
              ?.tampilkan_tugas_dashboard ===
            true,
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

          /*
           * Jika setting gagal diambil,
           * jangan request /api/tugas.
           */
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

  /*
   * =========================================================
   * 2. FETCH TUGAS
   *
   * HANYA jika:
   *
   * loadingSetting === false
   * DAN
   * setting.enabled === true
   * =========================================================
   */
  useEffect(() => {
    if (loadingSetting) {
      return
    }

    /*
     * SETTING OFF
     *
     * Jangan request /api/tugas.
     */
    if (
      !setting?.enabled
    ) {
      setTugas([])
      setLoadingTugas(false)

      return
    }

    let cancelled = false

    async function loadTugas() {
      try {
        setLoadingTugas(true)
        setError(null)

        const response = await fetch(
          '/api/tugas',
          {
            method: 'GET',
            cache: 'no-store',
          }
        )

        if (!response.ok) {
          throw new Error(
            `Gagal mengambil tugas (${response.status})`
          )
        }

        const result =
          await response.json()

        if (cancelled) {
          return
        }

        /*
         * Mendukung beberapa kemungkinan
         * struktur response API.
         */
        let tugasData: Tugas[] = []

        if (
          Array.isArray(result)
        ) {
          tugasData = result
        } else if (
          Array.isArray(
            result.data
          )
        ) {
          tugasData = result.data
        } else if (
          Array.isArray(
            result.tugas
          )
        ) {
          tugasData = result.tugas
        } else if (
          Array.isArray(
            result.data?.tugas
          )
        ) {
          tugasData =
            result.data.tugas
        }

        setTugas(
          tugasData
        )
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
  }, [
    loadingSetting,
    setting?.enabled,
  ])

  /*
   * =========================================================
   * 3. LOADING SETTING
   *
   * Jangan render apa pun dulu.
   * =========================================================
   */
  if (loadingSetting) {
    return null
  }

  /*
   * =========================================================
   * 4. SETTING OFF
   *
   * Komponen benar-benar hilang.
   *
   * Effect sebelumnya juga TIDAK melakukan
   * request /api/tugas.
   * =========================================================
   */
  if (
    !setting?.enabled
  ) {
    return null
  }

  /*
   * =========================================================
   * 5. FILTER DATA
   * =========================================================
   */

  const tugasAktif =
    tugas.filter(
      (item) =>
        item.is_active !== false
    )

  const tugasSelesai =
    tugasAktif.filter(
      (item) => {
        const status =
          item.status
            ?.toLowerCase()
            .trim()

        return (
          status ===
            'selesai' ||
          status ===
            'completed'
        )
      }
    )

  const tugasBelumSelesai =
    tugasAktif.filter(
      (item) => {
        const status =
          item.status
            ?.toLowerCase()
            .trim()

        return (
          status !==
            'selesai' &&
          status !==
            'completed'
        )
      }
    )

  /*
   * =========================================================
   * DEADLINE TERDEKAT
   * =========================================================
   */
  const tugasDeadline =
    [...tugasBelumSelesai]
      .filter(
        (item) =>
          Boolean(
            item.deadline
          )
      )
      .sort(
        (a, b) =>
          new Date(
            a.deadline!
          ).getTime() -
          new Date(
            b.deadline!
          ).getTime()
      )
      .slice(0, 5)

  /*
   * =========================================================
   * FORMAT DEADLINE
   * =========================================================
   */
  function formatDeadline(
    deadline: string
  ) {
    return new Intl.DateTimeFormat(
      'id-ID',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    ).format(
      new Date(deadline)
    )
  }

  /*
   * =========================================================
   * STATUS DEADLINE
   * =========================================================
   */
  function getDeadlineStatus(
    deadline: string
  ) {
    const now =
      new Date()

    const date =
      new Date(deadline)

    const diff =
      date.getTime() -
      now.getTime()

    const hours =
      diff /
      (1000 * 60 * 60)

    /*
     * Sudah lewat.
     */
    if (diff < 0) {
      return {
        label: 'Terlambat',

        className:
          'bg-red-50 text-red-600',

        icon: AlertCircle,
      }
    }

    /*
     * Kurang dari / sama dengan 24 jam.
     */
    if (hours <= 24) {
      return {
        label: 'Hari ini',

        className:
          'bg-amber-50 text-amber-600',

        icon: Clock3,
      }
    }

    /*
     * Masih mendatang.
     */
    return {
      label: 'Mendatang',

      className:
        'bg-emerald-50 text-emerald-600',

      icon: CalendarClock,
    }
  }

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <section className="space-y-5">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Ringkasan Tugas
          </h2>

          <p className="text-sm text-slate-500">
            Pantau tugas dan deadline Anda.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />

          Aktif
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* =====================================================
          STATISTIK
      ====================================================== */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {/* TOTAL */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Tugas
            </p>

            <BookOpen className="h-5 w-5 text-slate-400" />
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loadingTugas
              ? '—'
              : tugasAktif.length}
          </p>
        </div>

        {/* BELUM SELESAI */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Belum Selesai
            </p>

            <Clock3 className="h-5 w-5 text-amber-500" />
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loadingTugas
              ? '—'
              : tugasBelumSelesai.length}
          </p>
        </div>

        {/* SELESAI */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Selesai
            </p>

            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loadingTugas
              ? '—'
              : tugasSelesai.length}
          </p>
        </div>

        {/* DEADLINE */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Deadline
            </p>

            <CalendarClock className="h-5 w-5 text-red-500" />
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loadingTugas
              ? '—'
              : tugasDeadline.length}
          </p>
        </div>

      </div>

      {/* =====================================================
          DEADLINE TERDEKAT
      ====================================================== */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

        <div className="mb-4">
          <h3 className="font-semibold text-slate-900">
            Deadline Terdekat
          </h3>

          <p className="text-sm text-slate-500">
            Tugas yang perlu segera diselesaikan.
          </p>
        </div>

        {loadingTugas ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Memuat tugas...
          </div>
        ) : tugasDeadline.length === 0 ? (
          <div className="py-8 text-center">

            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />

            <p className="mt-2 text-sm font-medium text-slate-700">
              Tidak ada deadline terdekat
            </p>

            <p className="text-xs text-slate-400">
              Semua tugas Anda dalam kondisi aman.
            </p>

          </div>
        ) : (
          <div className="space-y-3">

            {tugasDeadline.map(
              (item) => {
                const deadlineStatus =
                  getDeadlineStatus(
                    item.deadline!
                  )

                const Icon =
                  deadlineStatus.icon

                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50"
                  >

                    {/* ICON */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                      <BookOpen className="h-5 w-5 text-slate-600" />
                    </div>

                    {/* INFO */}
                    <div className="min-w-0 flex-1">

                      <h4 className="truncate font-medium text-slate-900">
                        {item.judul}
                      </h4>

                      {item
                        .mata_kuliah
                        ?.nama && (
                        <p className="truncate text-xs text-slate-500">
                          {
                            item
                              .mata_kuliah
                              .nama
                          }
                        </p>
                      )}

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDeadline(
                          item.deadline!
                        )}
                      </p>

                    </div>

                    {/* STATUS */}
                    <div
                      className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${deadlineStatus.className}`}
                    >
                      <Icon className="h-3.5 w-3.5" />

                      <span className="hidden sm:inline">
                        {
                          deadlineStatus.label
                        }
                      </span>
                    </div>

                  </div>
                )
              }
            )}

          </div>
        )}

      </div>

    </section>
  )
}