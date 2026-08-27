'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'

export default function WelcomePopup() {
  const [show, setShow] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkLoginAndShowPopup = async () => {
      // 1. Ambil data user yang sedang aktif
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        // 2. Buat key unik berdasarkan ID user
        const popupKey = `welcome-popup-shown-${user.id}`
        const alreadyShown = localStorage.getItem(popupKey)

        // 3. Jika belum pernah ditampilkan untuk user ini, tampilkan popup
        if (!alreadyShown) {
          setShow(true)
          localStorage.setItem(popupKey, 'true')
        }
      }
    }

    checkLoginAndShowPopup()
  }, [supabase])

  const handleClose = () => {
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Tombol close */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-xl text-gray-700 transition hover:bg-black/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          aria-label="Tutup"
        >
          ×
        </button>

        {/* Gambar */}
        <div className="flex justify-center px-8 pt-8">
          <div className="relative h-48 w-48">
            <Image
              src="/images/welcome.png"
              alt="Selamat datang"
              fill
              sizes="(max-width: 768px) 100vw, 192px"
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* Konten */}
        <div className="px-6 pb-8 pt-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Selamat Datang!
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            Senang melihat Anda kembali.
            <br />
            Selamat datang di dashboard Taskora.
          </p>

          <button
            type="button"
            onClick={handleClose}
            className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98]"
          >
            Mulai Sekarang
          </button>
        </div>
      </div>
    </div>
  )
}