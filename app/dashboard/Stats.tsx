'use client'

import React, { useEffect, useState } from 'react'
import {
  CalendarDays,
  BookOpen,
  GraduationCap,
  Clock3,
  Loader2,
  ArrowUpRight,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

interface StatItem {
  id: string
  label: string
  value: number | string
  icon: React.ElementType
  iconBg: string
  iconColor: string
  accent: string
  glow: string
  badgeBg: string
  badgeText: string
}

interface MataKuliah {
  id: string
  pengguna_id: string
  kode: string
  nama: string
  sks: number | null
  semester: number | null
  dosen: string | null
  kelas: string | null
  is_active: boolean | null
}

interface Jadwal {
  id: string
  pengguna_id: string
  mata_kuliah_id: string
  hari: string
  jam_mulai: string
  jam_selesai: string
  ruangan: string | null
  catatan: string | null
  is_active: boolean | null
}

export const Stats: React.FC = () => {
  const supabase = createClient()

  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([])
  const [jadwal, setJadwal] = useState<Jadwal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const fetchStats = async () => {
      try {
        setLoading(true)

        // Ambil user yang sedang login
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError) {
          console.error('Gagal mendapatkan user:', userError)
          return
        }

        if (!user) {
          console.warn('User belum login.')
          return
        }

        // Ambil mata kuliah aktif milik user
        const {
          data: mataKuliahData,
          error: mataKuliahError,
        } = await supabase
          .from('mata_kuliah')
          .select(`
            id,
            pengguna_id,
            kode,
            nama,
            sks,
            semester,
            dosen,
            kelas,
            is_active
          `)
          .eq('pengguna_id', user.id)
          .eq('is_active', true)
          .order('semester', {
            ascending: true,
          })
          .order('nama', {
            ascending: true,
          })

        if (mataKuliahError) {
          console.error(
            'Gagal mengambil data mata kuliah:',
            mataKuliahError
          )
        }

        // Ambil seluruh jadwal aktif milik user
        const {
          data: jadwalData,
          error: jadwalError,
        } = await supabase
          .from('jadwal')
          .select(`
            id,
            pengguna_id,
            mata_kuliah_id,
            hari,
            jam_mulai,
            jam_selesai,
            ruangan,
            catatan,
            is_active
          `)
          .eq('pengguna_id', user.id)
          .eq('is_active', true)
          .order('hari', {
            ascending: true,
          })
          .order('jam_mulai', {
            ascending: true,
          })

        if (jadwalError) {
          console.error(
            'Gagal mengambil data jadwal:',
            jadwalError
          )
        }

        if (mounted) {
          setMataKuliah(mataKuliahData ?? [])
          setJadwal(jadwalData ?? [])
        }
      } catch (error) {
        console.error('Terjadi kesalahan:', error)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    fetchStats()

    return () => {
      mounted = false
    }
  }, [supabase])

  // Total mata kuliah aktif
  const totalMataKuliah = mataKuliah.length

  // Total SKS
  const totalSKS = mataKuliah.reduce(
    (total, item) => total + Number(item.sks ?? 0),
    0
  )

  // Total jadwal aktif
  const totalJadwal = jadwal.length

  // Nama hari sekarang
  const namaHari = [
    'Minggu',
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
  ]

  const hariIni = namaHari[new Date().getDay()]

  // Jumlah jadwal hari ini
  const jadwalHariIni = jadwal.filter(
    (item) => item.hari === hariIni
  ).length

  const statsData: StatItem[] = [
    {
      id: 'schedule',
      label: 'Total Jadwal',
      value: loading ? '...' : totalJadwal,
      icon: CalendarDays,
      iconBg: 'bg-gradient-to-br from-orange-500 to-amber-400',
      iconColor: 'text-white',
      accent: 'group-hover:text-orange-600 dark:group-hover:text-orange-400',
      glow: 'bg-orange-400/20',
      badgeBg: 'bg-orange-500/10 dark:bg-orange-500/15',
      badgeText: 'text-orange-700 dark:text-orange-300',
    },
    {
      id: 'courses',
      label: 'Mata Kuliah',
      value: loading ? '...' : totalMataKuliah,
      icon: BookOpen,
      iconBg: 'bg-gradient-to-br from-blue-600 to-indigo-500',
      iconColor: 'text-white',
      accent: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
      glow: 'bg-blue-400/20',
      badgeBg: 'bg-blue-500/10 dark:bg-blue-500/15',
      badgeText: 'text-blue-700 dark:text-blue-300',
    },
    {
      id: 'sks',
      label: 'Total SKS',
      value: loading ? '...' : totalSKS,
      icon: GraduationCap,
      iconBg: 'bg-gradient-to-br from-violet-600 to-purple-500',
      iconColor: 'text-white',
      accent:
        'group-hover:text-violet-600 dark:group-hover:text-violet-400',
      glow: 'bg-violet-400/20',
      badgeBg: 'bg-violet-500/10 dark:bg-violet-500/15',
      badgeText: 'text-violet-700 dark:text-violet-300',
    },
    {
      id: 'today',
      label: 'Jadwal Hari Ini',
      value: loading ? '...' : jadwalHariIni,
      icon: Clock3,
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-400',
      iconColor: 'text-white',
      accent:
        'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
      glow: 'bg-emerald-400/20',
      badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      badgeText: 'text-emerald-700 dark:text-emerald-300',
    },
  ]

  return (
    <section className="w-full">
      {/* Section Header */}
      <div className="mb-4 flex items-end justify-between px-1">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Ringkasan
          </h2>

          <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
            Gambaran aktivitas perkuliahanmu
          </p>
        </div>

        <div className="hidden rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-500 sm:block dark:bg-slate-800 dark:text-slate-400">
          {hariIni}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {statsData.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.id}
              className="
                group
                relative
                min-h-[142px]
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
                sm:min-h-[155px]
                sm:p-4
              "
            >
              {/* Background Glow */}
              <div
                className={`
                  pointer-events-none
                  absolute
                  -right-8
                  -top-8
                  h-24
                  w-24
                  rounded-full
                  blur-2xl
                  opacity-0
                  transition-opacity
                  duration-500
                  group-hover:opacity-100
                  ${stat.glow}
                `}
              />

              {/* Bottom Gradient */}
              <div
                className="
                  pointer-events-none
                  absolute
                  inset-x-0
                  bottom-0
                  h-20
                  bg-gradient-to-t
                  from-slate-50
                  to-transparent
                  opacity-60
                  dark:from-slate-800/50
                "
              />

              {/* Top Row */}
              <div className="relative z-10 flex items-start justify-between">
                {/* Icon */}
                <div
                  className={`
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
                    ${stat.iconBg}
                    ${stat.iconColor}
                  `}
                >
                  {loading ? (
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      strokeWidth={2.2}
                    />
                  ) : (
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={2.2}
                    />
                  )}
                </div>

                {/* Arrow */}
                <div
                  className="
                    flex
                    h-6
                    w-6
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-100
                    text-slate-400
                    opacity-0
                    transition-all
                    duration-300
                    group-hover:translate-x-0.5
                    group-hover:opacity-100
                    dark:bg-slate-800
                    dark:text-slate-500
                  "
                >
                  <ArrowUpRight
                    className="h-3.5 w-3.5"
                    strokeWidth={2.5}
                  />
                </div>
              </div>

              {/* Value & Label */}
              <div className="relative z-10 mt-4">
                <p
                  className={`
                    text-2xl
                    font-black
                    tracking-tight
                    text-slate-900
                    transition-colors
                    duration-300
                    dark:text-white
                    sm:text-3xl
                    ${stat.accent}
                  `}
                >
                  {stat.value}
                </p>

                <div
                  className={`
                    mt-1.5
                    inline-flex
                    items-center
                    rounded-full
                    px-2
                    py-0.5
                    text-[9px]
                    font-bold
                    sm:text-[10px]
                    ${stat.badgeBg}
                    ${stat.badgeText}
                  `}
                >
                  {stat.label}
                </div>
              </div>

              {/* Bottom Indicator */}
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
                  group-hover:w-10
                  dark:bg-slate-600
                "
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default Stats