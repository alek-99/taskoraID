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

export default async function Header({
  profile: initialProfile,
}: HeaderProps) {
  let profile = initialProfile

  if (!profile) {
    const { profile: fetchedProfile } = await getUserProfile()
    profile = fetchedProfile
  }

  return (
    <header
      className="
        relative
        mb-5
        min-h-[205px]
        w-full
        overflow-hidden
        rounded-b-[38px]
        bg-gradient-to-br
        from-slate-900
        via-indigo-950
        to-slate-900
        px-5
        py-5
        shadow-xl
        shadow-indigo-950/20
        border-b
        border-slate-800
        sm:min-h-[215px]
        sm:px-8
        sm:py-6
        md:min-h-[225px]
        md:px-10
      "
    >
      {/* Background Glow */}
      <div
        className="
          pointer-events-none
          absolute
          -left-12
          -top-16
          h-40
          w-40
          rounded-full
          bg-indigo-500/20
          blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-16
          right-1/3
          h-40
          w-40
          rounded-full
          bg-teal-500/15
          blur-3xl
        "
      />

      {/* Grid Pattern */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]
          bg-[size:22px_22px]
        "
      />

      {/* Content */}
      <div className="relative z-10 flex min-h-[165px] items-center sm:min-h-[175px] md:min-h-[185px]">
        <div
          className="
            max-w-[63%]
            sm:max-w-[60%]
            md:max-w-[57%]
          "
        >
          {/* Greeting */}
          <h2
            className="
              text-xs
              font-semibold
              tracking-wide
              text-indigo-200/90
              sm:text-sm
              md:text-base
            "
          >
            Halo,{' '}
            <span className="font-bold text-white">
              {profile?.nama || 'Pengguna'}
            </span>
          </h2>

          {/* Title */}
          <h1
            className="
              mt-0.5
              text-xl
              font-black
              leading-tight
              tracking-tight
              text-white
              sm:text-2xl
              md:text-3xl
              lg:text-4xl
            "
          >
            Selamat Datang di{' '}
            <span
              className="
                bg-gradient-to-r
                from-teal-300
                via-emerald-300
                to-indigo-300
                bg-clip-text
                text-transparent
              "
            >
              Taskora
            </span>
          </h1>

          {/* Description */}
          <p
            className="
              mt-1.5
              max-w-[300px]
              text-[10px]
              leading-relaxed
              text-slate-300/80
              sm:text-xs
              md:text-sm
            "
          >
            Kelola dan atur jadwal tugas kuliahmu hari ini agar lebih
            terstruktur.
          </p>

          {/* CTA */}
          <Link
            href="dashboard/panduan"
            className="
              group
              mt-3
              inline-flex
              items-center
              gap-1.5
              rounded-lg
              bg-gradient-to-r
              from-indigo-600
              to-violet-600
              px-3
              py-2
              text-[10px]
              font-semibold
              text-white
              shadow-md
              shadow-indigo-500/25
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:from-indigo-500
              hover:to-violet-500
              hover:shadow-lg
              hover:shadow-indigo-500/35
              active:translate-y-0
              sm:rounded-xl
              sm:px-4
              sm:py-2
              sm:text-xs
              md:text-sm
            "
          >
            <span>Lihat Panduan</span>

            <ArrowUpRight
              className="
                h-3.5
                w-3.5
                transition-transform
                duration-300
                group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
                sm:h-4
                sm:w-4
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
          right-[-8px]
          h-[155px]
          w-[155px]
          sm:right-[5px]
          sm:h-[180px]
          sm:w-[180px]
          md:right-[20px]
          md:h-[205px]
          md:w-[205px]
        "
      >
      <Image
  src="/images/header.png"
  alt="Ilustrasi pengelolaan tugas"
  fill
  priority
  sizes="(max-width: 640px) 155px, (max-width: 768px) 180px, 205px"
  className="object-contain object-bottom drop-shadow-2xl"
/>
      </div>
    </header>
  )
}