import Image from "next/image";
import Link from "next/link";
import { MessageCircleQuestion, HelpCircle } from "lucide-react";

export default function Home() {
  // Ganti dengan nomor WhatsApp Admin Anda (sertakan kode negara, tanpa '+' atau '-')
  const adminPhoneNumber = "6281234567890"; 
  const waMessage = encodeURIComponent("Halo Admin Taskora, saya butuh bantuan.");

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4 font-sans dark:bg-black">
      <main className="flex w-full max-w-md flex-col items-center rounded-lg bg-white p-10 shadow-lg dark:bg-zinc-950">
        
        {/* LOGO */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-zinc-200 bg-white p-1 shadow-inner dark:border-zinc-800 dark:bg-zinc-900">
          <Image
            src="/images/logo.png" 
            alt="Logo Taskora"
            width={80} 
            height={80}
            className="object-contain"
            priority
          />
        </div>

        {/* HEADER & DESKRIPSI */}
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-black dark:text-zinc-50">
            SELAMAT DATANG DI TASKORA
          </h1>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            WebApp Pengingat tugas kuliah Anda dengan notifikasi realtime.
          </p>
        </div>

        {/* TOMBOL AKSI (LOGIN & REGISTER) */}
        <div className="flex w-full flex-col gap-3">
          {/* Tombol ke Halaman Login */}
          <Link
            href="/login"
            className="flex h-12 w-full items-center justify-center rounded bg-[#3b82f6] text-base font-semibold text-white transition-colors hover:bg-[#3476e1]"
          >
            LOGIN
          </Link>

          {/* Tombol ke Halaman Register */}
          <Link
            href="/register"
            className="flex h-12 w-full items-center justify-center rounded bg-[#e1e1e1] text-base font-semibold text-[#555] transition-colors hover:bg-[#d4d4d4] dark:bg-[#1a1a1a] dark:text-[#a0a0a0] dark:hover:bg-[#2a2a2a]"
          >
            REGISTER
          </Link>
        </div>

        {/* BANTUAN / REDIRECT WHATSAPP */}
        <div className="mt-10 pt-6 text-center border-t border-zinc-200 dark:border-zinc-800 w-full">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Butuh bantuan?
          </p>
          <a
            href={`https://wa.me/${adminPhoneNumber}?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#25D366] hover:underline"
          >
            <MessageCircleQuestion className="h-4 w-4" />
            Hubungi Admin
          </a>
        </div>

      </main>
    </div>
  );
}