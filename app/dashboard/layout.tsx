import FCMInitializer from '@/components/notifications/FCMInitializer'
import Topbar from './Topbar'
import { BottomNavbar } from './BottomNavbar'
import LogoutButton from './Logout-button'
import { getUserProfile } from '@/lib/supabase/get-user'
import FCMListener from '../../components/notifications/FCMListener'
import AIAssistantButton from './AIAsistanButton'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { profile, error } = await getUserProfile()

  /**
   * =========================================================
   * PROFILE TIDAK DITEMUKAN
   * =========================================================
   */

  if (error === 'PROFILE_NOT_FOUND') {
    return (
      <main
        className="
          flex
          min-h-dvh
          items-center
          justify-center
          bg-slate-50
          px-6
          dark:bg-slate-950
        "
      >
        <div
          className="
            w-full
            max-w-md
            rounded-3xl
            border
            border-slate-200
            bg-white
            p-8
            text-center
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <h1
            className="
              text-lg
              font-semibold
              text-slate-900
              dark:text-white
            "
          >
            Profil Tidak Ditemukan
          </h1>

          <p
            className="
              mt-2
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Data profil akun belum ditemukan.
          </p>

          <div className="mt-6 flex justify-center">
            <LogoutButton />
          </div>
        </div>
      </main>
    )
  }

  /**
   * =========================================================
   * AKUN TIDAK AKTIF
   * =========================================================
   */

  if (error === 'INACTIVE_ACCOUNT') {
    return (
      <main
        className="
          flex
          min-h-dvh
          items-center
          justify-center
          bg-slate-50
          px-6
          dark:bg-slate-950
        "
      >
        <div
          className="
            w-full
            max-w-md
            rounded-3xl
            border
            border-slate-200
            bg-white
            p-8
            text-center
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <h1
            className="
              text-lg
              font-semibold
              text-slate-900
              dark:text-white
            "
          >
            Akun Dinonaktifkan
          </h1>

          <p
            className="
              mt-2
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Akun Anda dinonaktifkan oleh administrator.
          </p>

          <div className="mt-6 flex justify-center">
            <LogoutButton />
          </div>
        </div>
      </main>
    )
  }

  /**
   * =========================================================
   * DASHBOARD UTAMA
   * =========================================================
   */

  return (
    <main
      className="
        relative
        min-h-dvh
        overflow-x-hidden
        bg-slate-50
        transition-colors
        duration-300
        dark:bg-slate-950
      "
    >
      {/* ===================================================
          FIREBASE CLOUD MESSAGING
      ==================================================== */}

      <FCMInitializer />

      <FCMListener />

      {/* ===================================================
          TOPBAR
      ==================================================== */}

      <Topbar profile={profile} />

      {/* ===================================================
          MAIN CONTENT
      ==================================================== */}

      <div
        className="
          relative
          z-0
          mx-auto
          max-w-4xl
          space-y-7
          px-4
          pb-28
          pt-5
        "
      >
        {children}
        <AIAssistantButton />
      </div>

      {/* ===================================================
          BOTTOM NAVIGATION
      ==================================================== */}

      <BottomNavbar />
    </main>
  )
}