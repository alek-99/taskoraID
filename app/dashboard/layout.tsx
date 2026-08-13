import FCMInitializer from '@/components/notifications/FCMInitializer'
import Topbar from './Topbar'
import { BottomNavbar } from './BottomNavbar'
import LogoutButton from './Logout-button'
import { getUserProfile } from '@/lib/supabase/get-user'
import FCMListener from '../../components/notifications/FCMListener'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { profile, error } = await getUserProfile()

  // 1. Jika profil tidak ditemukan
  if (error === 'PROFILE_NOT_FOUND') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Profil Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-slate-500">Data profil akun belum ditemukan.</p>
          <div className="mt-6 flex justify-center">
            <LogoutButton />
          </div>
        </div>
      </main>
    )
  }

  // 2. Jika akun tidak aktif
  if (error === 'INACTIVE_ACCOUNT') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Akun Dinonaktifkan</h1>
          <p className="mt-2 text-sm text-slate-500">Akun Anda dinonaktifkan oleh administrator.</p>
          <div className="mt-6 flex justify-center">
            <LogoutButton />
          </div>
        </div>
      </main>
    )
  }

  // 3. Render Kerangka Utama Dashboard
  return (
    <main className="min-h-dvh bg-slate-50">
      <FCMInitializer />
      < FCMListener />
      <Topbar profile={profile} />
      
      <div className="mx-auto max-w-4xl space-y-7 px-4 pt-5 pb-28">
        {children}
      </div>

      <BottomNavbar />
    </main>
  )
}