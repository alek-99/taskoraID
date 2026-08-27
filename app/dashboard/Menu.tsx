import React from 'react'
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  CircleHelp,
  Sparkles,
  User,
  ArrowUpRight,
} from 'lucide-react'
import Link from 'next/link'

interface MenuItem {
  title: string
  href: string
  icon: React.ElementType
  gradient: string
  glowColor: string
}

const menuItems: MenuItem[] = [
  {
    title: 'Tugas',
    href: '/dashboard/tugas',
    icon: BookOpen,
    gradient: 'from-emerald-500 to-teal-600',
    glowColor: 'group-hover:bg-emerald-500/10',
  },
  {
    title: 'AI Assistant',
    href: '/dashboard/ai',
    icon: Sparkles,
    gradient: 'from-rose-500 to-orange-500',
    glowColor: 'group-hover:bg-rose-500/10',
  },
  {
    title: 'Jadwal',
    href: '/dashboard/jadwal',
    icon: CalendarDays,
    gradient: 'from-blue-600 to-indigo-600',
    glowColor: 'group-hover:bg-blue-500/10',
  },
  {
    title: 'Mata Kuliah',
    href: '/dashboard/mata-kuliah',
    icon: GraduationCap,
    gradient: 'from-violet-600 to-purple-600',
    glowColor: 'group-hover:bg-violet-500/10',
  },
  {
    title: 'Profil',
    href: '/dashboard/profile',
    icon: User,
    gradient: 'from-cyan-500 to-blue-600',
    glowColor: 'group-hover:bg-cyan-500/10',
  },
  {
    title: 'Bantuan',
    href: '/dashboard/bantuan',
    icon: CircleHelp,
    gradient: 'from-amber-500 to-orange-600',
    glowColor: 'group-hover:bg-amber-500/10',
  },
]

export function Menu() {
  return (
    <section className="w-full">
      {/* Section Header */}
      <div className="mb-3.5 flex items-center justify-between px-1">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Menu Utama
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">
            Akses fitur Taskora dengan cepat
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {menuItems.length} Fitur
        </span>
      </div>

      {/* Menu Grid - 3 Kolom di Mobile, 6 Kolom di Desktop (Presisi & Simetris) */}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                group relative flex flex-col items-center justify-between
                min-h-[105px] sm:min-h-[120px] p-3 rounded-2xl
                border border-slate-200/80 dark:border-slate-800/80
                bg-white dark:bg-slate-900 shadow-sm
                transition-all duration-300
                hover:-translate-y-1 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700
                active:scale-95
                overflow-hidden
              `}
            >
              {/* Subtle Background Glow */}
              <div className={`absolute inset-0 transition-colors duration-300 ${item.glowColor}`} />

              {/* Arrow Indicator */}
              <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
              </div>

              {/* Icon Container */}
              <div className={`relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-md shadow-indigo-500/5 transition-transform duration-300 group-hover:scale-110`}>
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
              </div>

              {/* Label */}
              <span className="relative z-10 mt-2 max-w-full truncate px-1 text-center text-[11px] sm:text-xs font-semibold tracking-tight text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                {item.title}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default Menu