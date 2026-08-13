import React from 'react';
import {
  BookOpen,
  CalendarDays,
  Settings,
  UserRound,
  CircleHelp,
} from 'lucide-react';
import Link from 'next/link';

interface MenuItem {
  title: string;
  href: string;
  icon: React.ElementType;
  gradient: string;
  iconBg: string;
  iconColor: string;
  borderHover: string;
}

const menuItems: MenuItem[] = [
  {
    title: 'Profil',
    href: '/dashboard/profile',
    icon: UserRound,
    gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
    iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-400',
    iconColor: 'text-white',
    borderHover: 'hover:border-amber-300 dark:hover:border-amber-700',
  },
  {
    title: 'Tugas',
    href: '/dashboard/tugas',
    icon: BookOpen,
    gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    iconBg: 'bg-gradient-to-tr from-emerald-500 to-teal-400',
    iconColor: 'text-white',
    borderHover: 'hover:border-emerald-300 dark:hover:border-emerald-700',
  },
  {
    title: 'Jadwal',
    href: '/dashboard/jadwal',
    icon: CalendarDays,
    gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    iconBg: 'bg-gradient-to-tr from-blue-600 to-indigo-500',
    iconColor: 'text-white',
    borderHover: 'hover:border-blue-300 dark:hover:border-blue-700',
  },
   {
    title: 'Mata Kuliah',
    href: '/dashboard/mata-kuliah',
    icon: CalendarDays,
    gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    iconBg: 'bg-gradient-to-tr from-blue-600 to-indigo-500',
    iconColor: 'text-white',
    borderHover: 'hover:border-blue-300 dark:hover:border-blue-700',
  },
  {
    title: 'Bantuan',
    href: '/dashboard/help',
    icon: CircleHelp,
    gradient: 'from-purple-500/10 via-violet-500/5 to-transparent',
    iconBg: 'bg-gradient-to-tr from-purple-500 to-violet-400',
    iconColor: 'text-white',
    borderHover: 'hover:border-purple-300 dark:hover:border-purple-700',
  }
];

export function Menu() {
  return (
    <section className="w-full">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base dark:text-slate-200">
          Menu
        </h2>
      </div>

      {/* Grid Layout: Fits mobile (4-5 col) cleanly */}
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 sm:gap-3.5">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                group relative flex flex-col items-center justify-center
                overflow-hidden rounded-2xl border border-slate-200/80 bg-white
                p-2.5 sm:p-3.5 text-slate-700 shadow-xs
                transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md
                ${item.borderHover} dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300
              `}
            >
              {/* Soft Gradient Background Effect */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none`}
              />

              {/* Icon Box with Soft Shadow */}
              <div
                className={`
                  mb-1.5 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center
                  rounded-xl ${item.iconBg} ${item.iconColor} shadow-xs
                  transition-transform duration-300 group-hover:scale-110
                `}
              >
                <Icon className="h-5 w-5 stroke-[2]" />
              </div>

              {/* Label */}
              <span
                className="
                  text-center text-[11px] font-semibold tracking-tight text-slate-600
                  transition-colors group-hover:text-slate-900 sm:text-xs dark:text-slate-400 dark:group-hover:text-white
                "
              >
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default Menu;