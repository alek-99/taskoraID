// components/Header.tsx
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getUserProfile } from '@/lib/supabase/get-user'

export interface ProfileProps {
  id: string
  nama: string | null
  email: string | null
  role: string | null
  foto_url: string | null
  is_active: boolean
  created_at: string
}

interface HeaderProps {
  profile?: ProfileProps | null
}

export default async function Header({ profile: initialProfile }: HeaderProps) {
  // Jika profile tidak di-pass sebagai props, ambil dari cache helper
  let profile = initialProfile

  if (!profile) {
    const { profile: fetchedProfile } = await getUserProfile()
    profile = fetchedProfile
  }

  return (
    <header
      className="
        relative
        mb-6
        min-h-[260px]
        overflow-hidden
        rounded-3xl
        bg-gradient-to-br
        from-slate-900
        via-indigo-950
        to-slate-900
        p-6
        sm:p-8
        md:p-10
        shadow-xl
        shadow-indigo-950/20
        border
        border-slate-800
      "
    >
      {/* Background Glowing Circles / Decorative Orbs */}
      <div className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 right-1/3 h-48 w-48 rounded-full bg-teal-500/15 blur-3xl" />

      {/* Grid Pattern Accent Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px]" />

      {/* Content Container */}
      <div className="relative z-10 flex min-h-[220px] items-center">
        <div className="max-w-[62%] sm:max-w-[58%] md:max-w-[55%]">
          
          {/* User Subheading */}
          <h2 className="text-sm font-semibold tracking-wide text-indigo-200/90 sm:text-base">
            Halo, <span className="text-white font-bold">{profile?.nama || 'Pengguna'}</span> 
          </h2>

          {/* Main Title: Selamat Datang di Taskora */}
          <h1
            className="
              mt-1
              text-2xl
              font-black
              tracking-tight
              text-white
              sm:text-3xl
              md:text-4xl
              lg:text-5xl
            "
          >
            Selamat Datang di{' '}
            <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-indigo-300 bg-clip-text text-transparent">
              Taskora
            </span>
          </h1>

          {/* Description */}
          <p
            className="
              mt-2.5
              max-w-[320px]
              text-xs
              font-normal
              leading-relaxed
              text-slate-300/80
              sm:text-sm
            "
          >
            Kelola dan atur jadwal tugas kuliahmu hari ini agar lebih terstruktur.
          </p>

          {/* Call to Action Button */}
          <Link
            href="#panduan"
            className="
              group
              mt-5
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-gradient-to-r
              from-indigo-600
              to-violet-600
              px-4
              py-2.5
              text-xs
              font-semibold
              text-white
              shadow-md
              shadow-indigo-500/25
              transition-all
              duration-300
              hover:from-indigo-500
              hover:to-violet-500
              hover:shadow-lg
              hover:shadow-indigo-500/35
              hover:-translate-y-0.5
              active:translate-y-0
              sm:px-5
              sm:py-2.5
              sm:text-sm
            "
          >
            <span>Lihat Panduan</span>

            <ArrowUpRight
              className="
                h-4
                w-4
                text-white
                transition-transform
                duration-300
                group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
              "
              strokeWidth={2.5}
            />
          </Link>
        </div>
      </div>

      {/* Illustration */}
      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          right-[-10px]
          h-[200px]
          w-[200px]
          sm:right-[10px]
          sm:h-[250px]
          sm:w-[250px]
          md:right-[25px]
          md:h-[290px]
          md:w-[290px]
        "
      >
        <Image
          src="/images/header.png"
          alt="Ilustrasi pengelolaan tugas"
          fill
          priority
          sizes="(max-width: 640px) 200px, (max-width: 768px) 250px, 290px"
          className="object-contain object-bottom drop-shadow-2xl"
        />
      </div>
    </header>
  )
}