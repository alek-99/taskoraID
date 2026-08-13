'use client';

import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  BookOpen,
  GraduationCap,
  Clock3,
  Loader2,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';

interface StatItem {
  id: string;
  label: string;
  value: number | string;
  icon: React.ElementType;
  gradient: string;
  borderAccent: string;
  badgeBg: string;
  badgeText: string;
  iconBg: string;
  iconColor: string;
  glowColor: string;
}

interface MataKuliah {
  id: string;
  pengguna_id: string;
  kode: string;
  nama: string;
  sks: number | null;
  semester: number | null;
  dosen: string | null;
  kelas: string | null;
  is_active: boolean | null;
}

interface Jadwal {
  id: string;
  pengguna_id: string;
  mata_kuliah_id: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  ruangan: string | null;
  catatan: string | null;
  is_active: boolean | null;
}

export const Stats: React.FC = () => {
  const supabase = createClient();

  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([]);
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchStats = async () => {
      try {
        setLoading(true);

        // Ambil user yang sedang login
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          console.error('Gagal mendapatkan user:', userError);
          return;
        }

        if (!user) {
          console.warn('User belum login.');
          return;
        }

        /*
         * Ambil mata kuliah aktif milik user
         */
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
          });

        if (mataKuliahError) {
          console.error(
            'Gagal mengambil data mata kuliah:',
            mataKuliahError
          );
        }

        /*
         * Ambil seluruh jadwal aktif milik user
         */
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
          });

        if (jadwalError) {
          console.error(
            'Gagal mengambil data jadwal:',
            jadwalError
          );
        }

        if (mounted) {
          setMataKuliah(mataKuliahData ?? []);
          setJadwal(jadwalData ?? []);
        }
      } catch (error) {
        console.error('Terjadi kesalahan:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      mounted = false;
    };
  }, [supabase]);

  /*
   * Total mata kuliah aktif
   */
  const totalMataKuliah = mataKuliah.length;

  /*
   * Total SKS
   */
  const totalSKS = mataKuliah.reduce(
    (total, item) => total + Number(item.sks ?? 0),
    0
  );

  /*
   * Total seluruh jadwal aktif
   */
  const totalJadwal = jadwal.length;

  /*
   * Mendapatkan nama hari sekarang
   *
   * JavaScript:
   * 0 = Minggu
   * 1 = Senin
   * 2 = Selasa
   * 3 = Rabu
   * 4 = Kamis
   * 5 = Jumat
   * 6 = Sabtu
   */
  const namaHari = [
    'Minggu',
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
  ];

  const hariIni = namaHari[new Date().getDay()];

  /*
   * Jumlah jadwal pada hari ini
   */
  const jadwalHariIni = jadwal.filter(
    (item) => item.hari === hariIni
  ).length;

  const statsData: StatItem[] = [
    {
      id: 'schedule',
      label: 'Total Jadwal',
      value: loading ? '...' : totalJadwal,
      icon: CalendarDays,
      gradient:
        'from-orange-500/15 via-amber-500/5 to-transparent',
      borderAccent:
        'border-orange-200 dark:border-orange-800/60',
      badgeBg:
        'bg-orange-500/10 dark:bg-orange-500/20',
      badgeText:
        'text-orange-700 dark:text-orange-300',
      iconBg:
        'bg-gradient-to-tr from-orange-500 to-amber-400',
      iconColor: 'text-white',
      glowColor: 'shadow-orange-500/20',
    },
    {
      id: 'courses',
      label: 'Mata Kuliah',
      value: loading ? '...' : totalMataKuliah,
      icon: BookOpen,
      gradient:
        'from-blue-500/15 via-indigo-500/5 to-transparent',
      borderAccent:
        'border-blue-200 dark:border-blue-800/60',
      badgeBg:
        'bg-blue-500/10 dark:bg-blue-500/20',
      badgeText:
        'text-blue-700 dark:text-blue-300',
      iconBg:
        'bg-gradient-to-tr from-blue-600 to-cyan-400',
      iconColor: 'text-white',
      glowColor: 'shadow-blue-500/20',
    },
    {
      id: 'sks',
      label: 'Total SKS',
      value: loading ? '...' : totalSKS,
      icon: GraduationCap,
      gradient:
        'from-purple-500/15 via-violet-500/5 to-transparent',
      borderAccent:
        'border-purple-200 dark:border-purple-800/60',
      badgeBg:
        'bg-purple-500/10 dark:bg-purple-500/20',
      badgeText:
        'text-purple-700 dark:text-purple-300',
      iconBg:
        'bg-gradient-to-tr from-purple-600 to-pink-500',
      iconColor: 'text-white',
      glowColor: 'shadow-purple-500/20',
    },
    {
      id: 'today',
      label: 'Jadwal Hari Ini',
      value: loading ? '...' : jadwalHariIni,
      icon: Clock3,
      gradient:
        'from-emerald-500/15 via-teal-500/5 to-transparent',
      borderAccent:
        'border-emerald-200 dark:border-emerald-800/60',
      badgeBg:
        'bg-emerald-500/10 dark:bg-emerald-500/20',
      badgeText:
        'text-emerald-700 dark:text-emerald-300',
      iconBg:
        'bg-gradient-to-tr from-emerald-500 to-teal-400',
      iconColor: 'text-white',
      glowColor: 'shadow-emerald-500/20',
    },
  ];

  return (
    <section className="w-full">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
        {statsData.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.id}
              className={`
                group relative overflow-hidden
                rounded-2xl border
                ${stat.borderAccent}
                bg-white p-3 sm:p-4
                shadow-xs
                transition-all duration-300
                hover:-translate-y-0.5
                hover:shadow-lg
                ${stat.glowColor}
                dark:bg-slate-900
              `}
            >
              {/* Background Gradient */}
              <div
                className={`
                  pointer-events-none
                  absolute inset-0
                  bg-gradient-to-br
                  ${stat.gradient}
                  opacity-80
                  transition-opacity
                  group-hover:opacity-100
                `}
              />

              <div
                className="
                  relative flex flex-col
                  items-center justify-between
                  gap-2 text-center
                  sm:gap-3
                "
              >
                {/* Icon */}
                <div
                  className={`
                    flex h-11 w-11
                    sm:h-12 sm:w-12
                    items-center justify-center
                    rounded-2xl
                    ${stat.iconBg}
                    ${stat.iconColor}
                    shadow-md
                    transition-transform
                    duration-300
                    group-hover:scale-110
                  `}
                >
                  {loading ? (
                    <Loader2
                      className="
                        h-5 w-5
                        animate-spin
                        sm:h-6 sm:w-6
                      "
                    />
                  ) : (
                    <Icon
                      className="
                        h-5 w-5
                        stroke-[2.2]
                        sm:h-6 sm:w-6
                      "
                    />
                  )}
                </div>

                {/* Content */}
                <div className="w-full">
                  <p
                    className="
                      text-xl
                      font-extrabold
                      tracking-tight
                      text-slate-900
                      sm:text-2xl
                      dark:text-white
                    "
                  >
                    {stat.value}
                  </p>

                  <div
                    className={`
                      mt-1 inline-block
                      rounded-full
                      px-2 py-0.5
                      text-[10px]
                      font-semibold
                      sm:text-xs
                      ${stat.badgeBg}
                      ${stat.badgeText}
                    `}
                  >
                    {stat.label}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Stats;