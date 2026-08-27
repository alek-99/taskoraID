"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleCheck,
  Clock3,
  Filter,
  HelpCircle,
  ListTodo,
  MessageCircle,
  Pencil,
  Search,
  Settings2,
  Sparkles,
  Target,
  Trash2,
  User,
} from "lucide-react";

const sections = [
  {
    id: "mulai",
    number: "01",
    title: "Mulai Menggunakan Taskora",
    description:
      "Kenali fungsi utama Taskora dan bagaimana aplikasi membantu mengatur tugasmu.",
    icon: Sparkles,
  },
  {
    id: "tambah-tugas",
    number: "02",
    title: "Membuat Tugas",
    description:
      "Pelajari cara menambahkan tugas baru lengkap dengan deadline dan prioritas.",
    icon: ListTodo,
  },
  {
    id: "deadline",
    number: "03",
    title: "Mengatur Deadline",
    description:
      "Gunakan deadline untuk memastikan setiap tugas selesai tepat waktu.",
    icon: CalendarDays,
  },
  {
    id: "prioritas",
    number: "04",
    title: "Mengatur Prioritas",
    description:
      "Tentukan tingkat kepentingan tugas agar kamu tahu mana yang harus dikerjakan terlebih dahulu.",
    icon: Target,
  },
  {
    id: "notifikasi",
    number: "05",
    title: "Notifikasi Pengingat",
    description:
      "Atur pengingat agar Taskora membantu mengingatkan tugas yang mendekati deadline.",
    icon: Bell,
  },
  {
    id: "kelola",
    number: "06",
    title: "Mengelola Tugas",
    description:
      "Edit, tandai selesai, atau hapus tugas yang sudah tidak diperlukan.",
    icon: Settings2,
  },
];

const quickFaq = [
  {
    question: "Apakah tugas bisa diedit?",
    answer:
      "Bisa. Buka halaman Tugas, cari tugas yang ingin diubah, kemudian pilih tombol Edit. Setelah melakukan perubahan, simpan kembali tugas tersebut.",
  },
  {
    question: "Apakah tugas yang sudah selesai bisa ditandai?",
    answer:
      "Bisa. Gunakan aksi Selesai pada tugas untuk mengubah status tugas menjadi selesai.",
  },
  {
    question: "Kenapa saya tidak menerima notifikasi?",
    answer:
      "Pastikan izin notifikasi browser sudah diberikan, perangkat memiliki koneksi internet, dan notifikasi Taskora tidak diblokir oleh browser maupun sistem operasi.",
  },
  {
    question: "Apakah Taskora bisa digunakan melalui HP?",
    answer:
      "Ya. Taskora dirancang responsif sehingga dapat digunakan melalui smartphone, tablet, maupun komputer.",
  },
];

function StepCard({
  number,
  title,
  description,
  icon: Icon,
}: {
  number: string;
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex gap-4">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
          <Icon className="h-5 w-5" />

          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
            {number}
          </span>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PanduanPage() {
  const [activeSection, setActiveSection] = useState("mulai");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const scrollToSection = (id: string) => {
    setActiveSection(id);

    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 transition-colors dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* =====================================================
            HERO
        ====================================================== */}
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-400">
                <BookOpen className="h-4 w-4" />
                Panduan Taskora
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
                Pelajari cara menggunakan{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Taskora
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Panduan lengkap untuk membantu kamu mengatur tugas, deadline,
                prioritas, dan notifikasi agar pekerjaan lebih terorganisir.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/dashboard/tugas"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
                >
                  <ListTodo className="h-4 w-4" />
                  Mulai Kelola Tugas
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/dashboard/bantuan"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <HelpCircle className="h-4 w-4" />
                  Pusat Bantuan
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            QUICK NAVIGATION
        ====================================================== */}
        <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
              <BookOpen className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Daftar Panduan
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih bagian yang ingin kamu pelajari
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={`group flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                    active
                      ? "border-indigo-200 bg-indigo-50 dark:border-indigo-900/50 dark:bg-indigo-950/30"
                      : "border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-white dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-indigo-600 text-white"
                        : "bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-bold ${
                        active
                          ? "text-indigo-700 dark:text-indigo-400"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {section.number}. {section.title}
                    </p>

                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {section.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            CONTENT
        ====================================================== */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-6">
            {/* =================================================
                01 MULAI
            ================================================== */}
            <section
              id="mulai"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
                  <Sparkles className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    01 · Dasar
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Mulai Menggunakan Taskora
                  </h2>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/50">
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
                  Taskora membantu kamu mengelola berbagai tugas dalam satu
                  tempat. Setiap tugas dapat diberikan deadline, prioritas,
                  status, dan pengingat sehingga kamu dapat mengetahui apa
                  yang harus dikerjakan dan kapan harus menyelesaikannya.
                </p>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <StepCard
                  number="1"
                  title="Catat Tugas"
                  description="Masukkan tugas yang perlu kamu selesaikan."
                  icon={ListTodo}
                />

                <StepCard
                  number="2"
                  title="Atur Deadline"
                  description="Tentukan batas waktu penyelesaian tugas."
                  icon={CalendarDays}
                />

                <StepCard
                  number="3"
                  title="Selesaikan"
                  description="Kerjakan dan tandai tugas setelah selesai."
                  icon={CircleCheck}
                />
              </div>
            </section>

            {/* =================================================
                02 TAMBAH TUGAS
            ================================================== */}
            <section
              id="tambah-tugas"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                  <ListTodo className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    02 · Tugas
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Membuat Tugas Baru
                  </h2>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                Untuk membuat tugas baru, buka halaman{" "}
                <strong className="text-slate-700 dark:text-slate-300">
                  Tugas
                </strong>{" "}
                kemudian tekan tombol{" "}
                <strong className="text-slate-700 dark:text-slate-300">
                  Tambah Tugas
                </strong>
                .
              </p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    title: "1. Masukkan judul tugas",
                    text: "Gunakan judul yang jelas agar tugas mudah dikenali.",
                  },
                  {
                    title: "2. Tentukan deadline",
                    text: "Pilih tanggal dan waktu batas penyelesaian tugas.",
                  },
                  {
                    title: "3. Pilih prioritas",
                    text: "Tentukan tingkat prioritas sesuai tingkat kepentingan tugas.",
                  },
                  {
                    title: "4. Tambahkan catatan",
                    text: "Gunakan catatan jika ada informasi tambahan yang perlu diingat.",
                  },
                  {
                    title: "5. Simpan tugas",
                    text: "Tekan tombol Simpan untuk menambahkan tugas ke daftar.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" />

                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* =================================================
                03 DEADLINE
            ================================================== */}
            <section
              id="deadline"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                  <CalendarDays className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    03 · Waktu
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Mengatur Deadline
                  </h2>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 dark:border-amber-900/30 dark:bg-amber-950/20">
                <div className="flex gap-3">
                  <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

                  <div>
                    <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                      Deadline membantu menjaga fokus
                    </h3>

                    <p className="mt-1 text-xs leading-6 text-amber-700 dark:text-amber-400">
                      Selalu gunakan deadline yang realistis. Taskora dapat
                      menggunakan deadline tersebut sebagai dasar untuk
                      memberikan pengingat.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <StepCard
                  number="1"
                  title="Pilih Tanggal"
                  description="Tentukan kapan tugas harus selesai."
                  icon={CalendarDays}
                />

                <StepCard
                  number="2"
                  title="Perhatikan Waktu"
                  description="Jika tersedia, tentukan waktu penyelesaian yang sesuai."
                  icon={Clock3}
                />
              </div>
            </section>

            {/* =================================================
                04 PRIORITAS
            ================================================== */}
            <section
              id="prioritas"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
                  <Target className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                    04 · Prioritas
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Mengatur Prioritas Tugas
                  </h2>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                Prioritas membantu kamu menentukan tugas mana yang perlu
                mendapatkan perhatian lebih dahulu.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-red-500" />

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Tinggi
                    </h3>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Gunakan untuk tugas yang penting dan harus segera
                    diselesaikan.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-amber-500" />

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Sedang
                    </h3>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Cocok untuk tugas yang penting tetapi masih memiliki waktu
                    pengerjaan.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Rendah
                    </h3>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Gunakan untuk tugas yang tidak terlalu mendesak.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-slate-400" />

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Normal
                    </h3>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Gunakan sebagai pilihan standar untuk tugas sehari-hari.
                  </p>
                </div>
              </div>
            </section>

            {/* =================================================
                05 NOTIFIKASI
            ================================================== */}
            <section
              id="notifikasi"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                  <Bell className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    05 · Pengingat
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Menggunakan Notifikasi
                  </h2>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                Notifikasi Taskora dirancang untuk membantu mengingatkan kamu
                terhadap tugas yang mendekati deadline.
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex gap-3 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/20">
                  <Bell className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />

                  <div>
                    <h3 className="text-sm font-bold text-blue-800 dark:text-blue-300">
                      Aktifkan izin notifikasi
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-400">
                      Pastikan browser mengizinkan Taskora mengirimkan
                      notifikasi.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                  <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />

                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      Atur waktu pengingat
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      Pilih waktu pengingat sesuai kebutuhan agar kamu memiliki
                      cukup waktu untuk menyelesaikan tugas.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* =================================================
                06 KELOLA
            ================================================== */}
            <section
              id="kelola"
              className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <Settings2 className="h-6 w-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                    06 · Pengelolaan
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    Mengelola Tugas
                  </h2>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                    <Pencil className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                    Edit Tugas
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Perbarui judul, deadline, prioritas, atau informasi lain
                    pada tugas.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                    Tandai Selesai
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Setelah tugas selesai dikerjakan, ubah status tugas menjadi
                    selesai.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                    <Trash2 className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                    Hapus Tugas
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Hapus tugas yang sudah tidak diperlukan. Pastikan sebelum
                    menghapus data.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
                    <Search className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                    Cari & Filter
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Gunakan pencarian dan filter untuk menemukan tugas dengan
                    lebih cepat.
                  </p>
                </div>
              </div>
            </section>

            {/* =================================================
                FAQ
            ================================================== */}
            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-100 p-6 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                    <HelpCircle className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white">
                      Pertanyaan Singkat
                    </h2>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Beberapa pertanyaan yang sering ditanyakan
                    </p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {quickFaq.map((faq, index) => {
                  const isOpen = openFaq === index;

                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaq(isOpen ? null : index)
                        }
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {faq.question}
                        </span>

                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                            isOpen ? "rotate-180 text-indigo-500" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-6 pb-5">
                          <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* =================================================
                BANTUAN
            ================================================== */}
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 shadow-xl shadow-indigo-600/20 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <MessageCircle className="h-5 w-5 text-white" />
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-white">
                    Masih mengalami kendala?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-indigo-100">
                    Jika panduan ini belum menjawab masalahmu, silakan
                    hubungi admin Taskora melalui halaman Bantuan.
                  </p>
                </div>

                <Link
                  href="/dashboard/bantuan"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi Admin
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          </div>

          {/* ===================================================
              SIDEBAR DESKTOP
          ==================================================== */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                    <BookOpen className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Navigasi
                    </p>

                    <p className="text-xs text-slate-400">
                      Panduan Taskora
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-1">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    const active = activeSection === section.id;

                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => scrollToSection(section.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                          active
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">
                          {section.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <Filter className="h-5 w-5 text-violet-500" />

                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Tips
                  </p>
                </div>

                <p className="mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  Catat tugas segera setelah kamu mendapatkannya. Jangan
                  menunggu sampai mendekati deadline.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}
        <footer className="py-8 text-center">
          <p className="text-xs text-slate-400">
            Taskora · Ingat Tugas, Selesai Tepat Waktu
          </p>
        </footer>
      </div>
    </main>
  );
}