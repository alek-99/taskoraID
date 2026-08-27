import { ChevronRight } from 'lucide-react'
import { getUserProfile } from '@/lib/supabase/get-user'
import ProfileForm from './ProfileForm'

export default async function ProfilePage() {
  // Ambil data profil dari helper cache yang sama dengan layout
  const { profile } = await getUserProfile()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header & Breadcrumb Section */}
      <div className="mb-8 space-y-2">
     
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Profil Pengguna
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Kelola informasi pribadi, identitas akun, dan preferensi kontak Anda di sini.
          </p>
        </div>
      </div>

      {/* Main Profile Content */}
      <ProfileForm initialProfile={profile} userEmail={profile?.email || ''} />
    </div>
  )
}