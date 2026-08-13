'use client'

import React, { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  ListTodo,
  CalendarClock,
  CircleDot,
  PlayCircle,
} from 'lucide-react'

type TaskStatus =
  | 'belum'
  | 'pending'
  | 'dikerjakan'
  | 'proses'
  | 'selesai'
  | 'completed'
  | 'terlambat'

export interface DashboardTask {
  id: string
  judul: string
  deadline: string | null
  status: TaskStatus
}

interface TaskDeadlineStatsProps {
  tugas: DashboardTask[]

  tampilkanDeadline?: boolean
  tampilkanTugasSelesai?: boolean

  maxDeadline?: number
}

function normalizeStatus(
  status: TaskStatus
): 'belum' | 'proses' | 'selesai' | 'terlambat' {
  switch (status) {
    case 'selesai':
    case 'completed':
      return 'selesai'

    case 'dikerjakan':
    case 'proses':
      return 'proses'

    case 'terlambat':
      return 'terlambat'

    default:
      return 'belum'
  }
}

function getDeadlineStatus(
  deadline: string | null,
  status: TaskStatus,
  nowTimestamp: number
) {
  if (!deadline) {
    return {
      type: 'none' as const,
      label: 'Tidak ada deadline',
      className:
        'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    }
  }

  if (
    status === 'selesai' ||
    status === 'completed'
  ) {
    return {
      type: 'done' as const,
      label: 'Selesai',
      className:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
    }
  }

  const deadlineDate = new Date(deadline)

  const difference =
    deadlineDate.getTime() - nowTimestamp

  if (difference < 0) {
    return {
      type: 'late' as const,
      label: 'Terlambat',
      className:
        'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400',
    }
  }

  const oneHour = 1000 * 60 * 60
  const oneDay = oneHour * 24

  if (difference <= oneHour) {
    return {
      type: 'urgent' as const,
      label: 'Kurang dari 1 jam',
      className:
        'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400',
    }
  }

  if (difference <= oneDay) {
    return {
      type: 'today' as const,
      label: 'Hari ini',
      className:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
    }
  }

  if (difference <= oneDay * 3) {
    return {
      type: 'soon' as const,
      label: 'Segera',
      className:
        'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400',
    }
  }

  return {
    type: 'normal' as const,
    label: 'Aman',
    className:
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  }
}

function formatDeadline(
  deadline: string
) {
  const date = new Date(deadline)

  return new Intl.DateTimeFormat(
    'id-ID',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  ).format(date)
}

function getRemainingTime(
  deadline: string,
  nowTimestamp: number
) {
  const deadlineDate = new Date(deadline)

  const difference =
    deadlineDate.getTime() - nowTimestamp

  if (difference <= 0) {
    return 'Deadline telah lewat'
  }

  const minutes = Math.floor(
    difference / (1000 * 60)
  )

  const hours = Math.floor(
    minutes / 60
  )

  const days = Math.floor(
    hours / 24
  )

  if (days > 0) {
    return `${days} hari lagi`
  }

  if (hours > 0) {
    return `${hours} jam lagi`
  }

  return `${minutes} menit lagi`
}

function getStatusLabel(
  status: TaskStatus
) {
  const normalized =
    normalizeStatus(status)

  switch (normalized) {
    case 'selesai':
      return 'Selesai'

    case 'proses':
      return 'Dikerjakan'

    case 'terlambat':
      return 'Terlambat'

    default:
      return 'Belum dikerjakan'
  }
}

export default function TaskDeadlineStats({
  tugas,
  tampilkanDeadline = true,
  tampilkanTugasSelesai = true,
  maxDeadline = 5,
}: TaskDeadlineStatsProps) {
  // Inisialisasi timestamp yang konsisten & murni selama render
  const [nowTimestamp] = useState(() => Date.now())

  /*
   * Jika setting "tampilkan tugas selesai" mati,
   * tugas selesai tidak dimasukkan ke statistik
   * maupun daftar deadline.
   */
  const visibleTasks =
    tampilkanTugasSelesai
      ? tugas
      : tugas.filter(
          (task) =>
            normalizeStatus(
              task.status
            ) !== 'selesai'
        )

  const total =
    visibleTasks.length

  const selesai =
    visibleTasks.filter(
      (task) =>
        normalizeStatus(
          task.status
        ) === 'selesai'
    ).length

  const proses =
    visibleTasks.filter(
      (task) =>
        normalizeStatus(
          task.status
        ) === 'proses'
    ).length

  const terlambat =
    visibleTasks.filter(
      (task) => {
        if (
          normalizeStatus(
            task.status
          ) === 'selesai'
        ) {
          return false
        }

        if (!task.deadline) {
          return false
        }

        return (
          new Date(task.deadline).getTime() <
          nowTimestamp
        )
      }
    ).length

  const belum =
    visibleTasks.filter(
      (task) =>
        normalizeStatus(
          task.status
        ) === 'belum'
    ).length

  /*
   * Deadline hanya mengambil tugas yang:
   * - mempunyai deadline
   * - belum selesai
   * - diurutkan dari deadline terdekat
   */
  const deadlineTasks =
    visibleTasks
      .filter(
        (task) =>
          task.deadline &&
          normalizeStatus(
            task.status
          ) !== 'selesai'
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
      .slice(0, maxDeadline)

  return (
    <div className="space-y-5">
      {/* ================================
          STATISTIK
      ================================= */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <ListTodo className="h-4 w-4" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Statistik Tugas
              </h2>

              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Ringkasan progres tugas Anda.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
          {/* Total */}
          <StatCard
            icon={ListTodo}
            label="Total"
            value={total}
          />

          {/* Belum */}
          <StatCard
            icon={CircleDot}
            label="Belum"
            value={belum}
          />

          {/* Proses */}
          <StatCard
            icon={PlayCircle}
            label="Dikerjakan"
            value={proses}
          />

          {/* Selesai */}
          <StatCard
            icon={CheckCircle2}
            label="Selesai"
            value={selesai}
          />
        </div>

        {/* Terlambat */}
        {terlambat > 0 && (
          <div className="mx-5 mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />

            <div>
              <p className="text-sm font-medium text-red-700 dark:text-red-400">
                {terlambat} tugas terlambat
              </p>

              <p className="text-xs text-red-600/80 dark:text-red-400/70">
                Segera selesaikan tugas yang
                melewati deadline.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ================================
          DEADLINE
      ================================= */}
      {tampilkanDeadline && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <CalendarClock className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    Deadline Terdekat
                  </h2>

                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Tugas yang harus segera diselesaikan.
                  </p>
                </div>
              </div>

              {deadlineTasks.length > 0 && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {deadlineTasks.length} tugas
                </span>
              )}
            </div>
          </div>

          {deadlineTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>

              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                Tidak ada deadline terdekat
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Semua tugas Anda aman untuk saat ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {deadlineTasks.map(
                (task) => {
                  const deadlineStatus =
                    getDeadlineStatus(
                      task.deadline,
                      task.status,
                      nowTimestamp
                    )

                  return (
                    <div
                      key={task.id}
                      className="px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-medium text-slate-900 dark:text-white">
                            {task.judul}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-medium ${deadlineStatus.className}`}
                            >
                              {deadlineStatus.label}
                            </span>

                            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Clock3 className="h-3.5 w-3.5" />

                              {getStatusLabel(
                                task.status
                              )}
                            </span>
                          </div>
                        </div>

                        {task.deadline && (
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                              {getRemainingTime(
                                task.deadline,
                                nowTimestamp
                              )}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                              {formatDeadline(
                                task.deadline
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                }
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

/* =========================================
    STAT CARD
========================================= */

interface StatCardProps {
  icon: React.ComponentType<{
    className?: string
  }>
  label: string
  value: number
}

function StatCard({
  icon: Icon,
  label,
  value,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>

      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  )
}