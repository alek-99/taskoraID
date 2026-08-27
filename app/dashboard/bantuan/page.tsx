"use client";

import { FormEvent, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Send,
  ShieldCheck,
  User,
  Mail,
  FileText,
  Tag,
  Clock3,
} from "lucide-react";

const WHATSAPP_NUMBER = "6285127912663";

const faqs = [
  {
    question: "Apa itu Taskora?",
    answer:
      "Taskora adalah aplikasi manajemen tugas yang membantu kamu mencatat, mengatur, memantau, dan menyelesaikan tugas tepat waktu.",
  },
  {
    question: "Bagaimana cara menambahkan tugas?",
    answer:
      "Masuk ke halaman Tugas, kemudian tekan tombol Tambah Tugas. Isi judul tugas, deadline, prioritas, dan informasi lainnya. Setelah itu tekan Simpan.",
  },
  {
    question: "Bagaimana sistem notifikasi deadline bekerja?",
    answer:
      "Taskora akan memberikan notifikasi berdasarkan pengaturan pengingat yang kamu pilih. Misalnya, jika pengingat diatur 3 hari sebelum deadline, sistem akan mencoba memberikan pengingat ketika waktu tersebut tercapai.",
  },
  {
    question: "Kenapa saya tidak menerima notifikasi?",
    answer:
      "Pastikan izin notifikasi browser sudah diberikan, perangkat terhubung dengan internet, dan notifikasi Taskora tidak diblokir oleh browser atau sistem operasi perangkat.",
  },
  {
    question: "Apakah Taskora bisa digunakan di HP?",
    answer:
      "Ya. Taskora dirancang responsif sehingga dapat digunakan melalui smartphone, tablet, maupun komputer.",
  },
  {
    question: "Bagaimana cara mengubah data tugas?",
    answer:
      "Buka halaman Tugas, pilih tugas yang ingin diubah, kemudian tekan tombol Edit. Setelah melakukan perubahan, simpan kembali tugas tersebut.",
  },
  {
    question: "Bagaimana cara menghapus tugas?",
    answer:
      "Pada halaman Tugas, pilih tugas yang ingin dihapus kemudian tekan tombol Hapus. Pastikan kamu sudah yakin karena data yang dihapus dapat tidak dapat dikembalikan.",
  },
  {
    question: "Bagaimana jika saya menemukan bug?",
    answer:
      "Kamu dapat mengirimkan pengaduan melalui formulir di halaman Bantuan. Jelaskan masalah secara detail agar admin dapat membantu melakukan pemeriksaan.",
  },
];

const categories = [
  "Masalah Tugas",
  "Masalah Deadline",
  "Masalah Notifikasi",
  "Masalah Akun",
  "Masalah Tampilan",
  "Bug / Error",
  "Lainnya",
];

const priorities = ["Rendah", "Normal", "Tinggi", "Darurat"];

export default function BantuanPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [form, setForm] = useState({
    nama: "",
    email: "",
    kategori: "",
    subjek: "",
    prioritas: "Normal",
    pesan: "",
  });

  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!form.nama.trim()) {
      setError("Nama wajib diisi.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email wajib diisi.");
      return;
    }

    if (!form.email.includes("@")) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!form.kategori) {
      setError("Silakan pilih kategori pengaduan.");
      return;
    }

    if (!form.subjek.trim()) {
      setError("Subjek pengaduan wajib diisi.");
      return;
    }

    if (!form.pesan.trim()) {
      setError("Deskripsi pengaduan wajib diisi.");
      return;
    }

    if (form.pesan.trim().length < 10) {
      setError("Deskripsi pengaduan minimal 10 karakter.");
      return;
    }

    const message = `Halo Admin Taskora 👋

Saya ingin menyampaikan pengaduan/kendala terkait aplikasi Taskora.

━━━━━━━━━━━━━━━━━━
📋 DATA PENGADUAN
━━━━━━━━━━━━━━━━━━

👤 Nama:
${form.nama.trim()}

📧 Email:
${form.email.trim()}

🏷️ Kategori:
${form.kategori}

⚡ Prioritas:
${form.prioritas}

📝 Subjek:
${form.subjek.trim()}

💬 Deskripsi/Kronologi:
${form.pesan.trim()}

━━━━━━━━━━━━━━━━━━
Pesan ini dikirim melalui fitur Bantuan Taskora.
`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 transition-colors dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* =====================================================
            HERO
        ====================================================== */}
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          {/* Background decoration */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-400">
                <HelpCircle className="h-4 w-4" />
                Pusat Bantuan
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Ada yang bisa kami bantu?
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Temukan jawaban dari pertanyaan yang sering ditanyakan atau
                kirimkan pengaduan kepada admin Taskora jika kamu mengalami
                kendala.
              </p>
            </div>

            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20 sm:flex">
              <HelpCircle className="h-12 w-12 text-white" />
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
          {/* =====================================================
              FAQ
          ====================================================== */}
          <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                  <HelpCircle className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">
                    Pertanyaan Umum
                  </h2>

                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Temukan jawaban atas pertanyaanmu
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;

                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaq(isOpen ? null : index)
                      }
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 sm:px-6"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm font-semibold leading-5 text-slate-800 dark:text-slate-200">
                        {faq.question}
                      </span>

                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-indigo-500" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 sm:px-6">
                        <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
                          {faq.answer}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* =====================================================
              FORM PENGADUAN
          ====================================================== */}
          <section
            id="pengaduan"
            className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <MessageCircle className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">
                    Kirim Pengaduan
                  </h2>

                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Pengaduan akan dikirim langsung melalui WhatsApp
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6">
              {/* INFO */}
              <div className="mb-6 flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />

                <div>
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    Hubungi Admin Taskora
                  </p>

                  <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-400">
                    Setelah formulir dikirim, WhatsApp akan terbuka dengan
                    pesan pengaduan yang sudah disiapkan secara otomatis.
                  </p>
                </div>
              </div>

              {/* NAMA & EMAIL */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nama"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Nama
                  </label>

                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      id="nama"
                      name="nama"
                      type="text"
                      value={form.nama}
                      onChange={handleChange}
                      placeholder="Nama kamu"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email
                  </label>

                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="email@example.com"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* KATEGORI & PRIORITAS */}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="kategori"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Kategori
                  </label>

                  <div className="relative">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <select
                      id="kategori"
                      name="kategori"
                      value={form.kategori}
                      onChange={handleChange}
                      className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="">Pilih kategori</option>

                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prioritas"
                    className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Prioritas
                  </label>

                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <select
                      id="prioritas"
                      name="prioritas"
                      value={form.prioritas}
                      onChange={handleChange}
                      className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      {priorities.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* SUBJEK */}
              <div className="mt-4">
                <label
                  htmlFor="subjek"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Subjek Pengaduan
                </label>

                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id="subjek"
                    name="subjek"
                    type="text"
                    value={form.subjek}
                    onChange={handleChange}
                    placeholder="Contoh: Notifikasi deadline tidak muncul"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              {/* PESAN */}
              <div className="mt-4">
                <label
                  htmlFor="pesan"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Deskripsi / Kronologi
                </label>

                <textarea
                  id="pesan"
                  name="pesan"
                  value={form.pesan}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Jelaskan kendala yang kamu alami secara detail..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />

                <p className="mt-1.5 text-right text-xs text-slate-400">
                  {form.pesan.length} karakter
                </p>
              </div>

              {/* ERROR */}
              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99]"
              >
                <Send className="h-4 w-4" />
                Kirim Pengaduan via WhatsApp
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                WhatsApp akan dibuka pada tab baru dengan pesan pengaduan yang
                sudah terisi.
              </p>
            </form>
          </section>
        </div>

        {/* =====================================================
            CONTACT CARD
        ====================================================== */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />

                <h3 className="font-bold text-slate-900 dark:text-white">
                  Butuh bantuan lebih lanjut?
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Tim admin Taskora siap membantu menangani kendala yang kamu
                alami.
              </p>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Halo Admin Taskora, saya ingin meminta bantuan mengenai aplikasi Taskora."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Chat WhatsApp
            </a>
          </div>
        </section>

        {/* FOOTER */}
        <div className="py-8 text-center">
          <p className="text-xs text-slate-400">
            Taskora · Ingat Tugas, Selesai Tepat Waktu
          </p>
        </div>
      </div>
    </main>
  );
}