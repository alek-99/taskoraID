"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  User,
  Phone,
  Mail,
  Camera,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  Activity,
  Settings,
} from "lucide-react";

interface Pengguna {
  id: string;
  nama: string | null;
  email: string;
  role: string | null;
  foto_url: string | null;
  jurusan: string | null;
  prodi: string | null;
  no_wa: string | null;
  is_active: boolean;
}

interface ProfileFormProps {
  initialProfile: Pengguna | null;
  userEmail: string;
}

export default function ProfileForm({
  initialProfile,
  userEmail,
}: ProfileFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [nama, setNama] = useState(initialProfile?.nama || "");
  const [noWa, setNoWa] = useState(initialProfile?.no_wa || "");
  const [fotoUrl, setFotoUrl] = useState(initialProfile?.foto_url || "");
  const [jurusan, setJurusan] = useState(initialProfile?.jurusan || "");
  const [prodi, setProdi] = useState(initialProfile?.prodi || "");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isDirty =
    nama !== (initialProfile?.nama || "") ||
    noWa !== (initialProfile?.no_wa || "") ||
    fotoUrl !== (initialProfile?.foto_url || "") ||
    jurusan !== (initialProfile?.jurusan || "") ||
    prodi !== (initialProfile?.prodi || "");

  // Ambil inisial nama untuk Avatar Fallback
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Upload Foto Profile ke Supabase Storage (Bucket: avatars)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setMessage(null);
      setImageError(false);

      const file = e.target.files?.[0];
      if (!file) return;

      // Validasi ukuran file (misal max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        throw new Error("Ukuran file maksimal 2MB");
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("User tidak ditemukan");

      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload file ke bucket 'avatars'
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Dapatkan Public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      setFotoUrl(publicUrl);
      setMessage({
        type: "success",
        text: "Foto berhasil diunggah! Jangan lupa klik Simpan Perubahan.",
      });
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Gagal mengunggah foto";
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setUploading(false);
    }
  };

  // Update Data Profile ke Tabel 'pengguna'
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("User tidak authenticated");

      const updates = {
        id: user.id,
        nama: nama.trim(),
        email: userEmail,
        no_wa: noWa.trim(),
        foto_url: fotoUrl,
      };

      const { error } = await supabase.from("pengguna").upsert(updates);

      if (error) throw error;

      setMessage({ type: "success", text: "Profil berhasil diperbarui!" });

      // Refresh Server Components agar Topbar/Header ikut memperbarui nama & foto
      router.refresh();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Gagal memperbarui profil";
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  // Batalkan perubahan yang belum disimpan, kembalikan ke data awal
  const handleCancel = () => {
    setNama(initialProfile?.nama || "");
    setNoWa(initialProfile?.no_wa || "");
    setFotoUrl(initialProfile?.foto_url || "");
    setJurusan(initialProfile?.jurusan || "");
    setProdi(initialProfile?.prodi || "");
    setImageError(false);
    setMessage(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast / Alert Feedback Notification */}
      {message && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-900"
              : "border-rose-200 bg-rose-50 dark:bg-rose-500/10 text-rose-900"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-400" />
          )}
          <p className="flex-1 font-medium leading-relaxed">{message.text}</p>
        </div>
      )}

      {/* Main Grid Layout: Desktop 2-column (1:2 ratio) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start lg:gap-8">
        {/* Left Column: Hero Profile Summary + Account Info */}
        <div className="space-y-6 lg:sticky lg:top-6">
          {/* Hero Profile Summary Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              {/* Avatar Container */}
              <div className="relative mb-4">
                <div className="relative flex size-24 items-center justify-center overflow-hidden rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 sm:size-28">
                  {fotoUrl && !imageError ? (
                    <Image
                      src={fotoUrl}
                      alt={nama || "Foto Profil"}
                      fill
                      sizes="112px"
                      className="object-cover"
                      onError={() => {
                        setImageError(true);
                        setMessage({
                          type: "error",
                          text: "Gagal memuat gambar. Pastikan domain Supabase sudah didaftarkan di next.config.ts",
                        });
                      }}
                    />
                  ) : (
                    <span className="text-xl font-semibold tracking-wide text-slate-500 dark:text-slate-400 sm:text-2xl">
                      {getInitials(nama)}
                    </span>
                  )}
                </div>

                {/* Upload Button */}
                <label
                  htmlFor="avatar-upload"
                  aria-label="Ubah foto profil"
                  className="absolute bottom-0 right-0 flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-white dark:border-slate-900 bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm transition hover:bg-slate-700 dark:hover:bg-slate-200 focus-within:outline-none focus-within:ring-2 focus-within:ring-slate-900 focus-within:ring-offset-2"
                >
                  {uploading ? (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Camera className="size-3.5" aria-hidden="true" />
                  )}
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Profile Brief info */}
              <h2 className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
                {nama || "Pengguna"}
              </h2>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {userEmail}
              </p>
            </div>

            {/* Badges */}
            <div className="mt-5 flex flex-wrap justify-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  initialProfile?.is_active
                    ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400"
                }`}
              >
                <Activity className="size-3.5" aria-hidden="true" />
                {initialProfile?.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>
          </div>

          {/* Account Info Card (read-only) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Settings className="size-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Informasi Akun
              </h3>
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">ID Pengguna</dt>
                <dd
                  className="truncate font-medium text-slate-700 dark:text-slate-200"
                  title={initialProfile?.id}
                >
                  {initialProfile?.id
                    ? `${initialProfile.id.slice(0, 8)}…`
                    : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">WhatsApp</dt>
                <dd className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {initialProfile?.no_wa || "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="font-medium text-slate-700 dark:text-slate-200">
                  {initialProfile?.is_active ? "Aktif" : "Nonaktif"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Column: Form Settings */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sm:p-8"
          >
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Informasi Pribadi
              </h3>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Perbarui detail profil akun dan kontak Anda.
              </p>
            </div>

            <div className="space-y-5">
              {/* Field: Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="nama"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="nama"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              {/* Field: Email (Read Only) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Alamat Email
                  </label>
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                    Tidak dapat diubah
                  </span>
                </div>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    type="email"
                    value={userEmail}
                    disabled
                    readOnly
                    className="h-11 w-full cursor-not-allowed rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 text-sm font-medium text-slate-500 dark:text-slate-400 outline-none"
                  />
                </div>
              </div>

              {/* Field: WhatsApp */}
              <div className="space-y-1.5">
                <label
                  htmlFor="no_wa"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Nomor WhatsApp
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="no_wa"
                    type="text"
                    inputMode="tel"
                    value={noWa}
                    onChange={(e) => setNoWa(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="jurusan"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Jurusan
                </label>
                <input
                  type="text"
                  id="jurusan"
                  value={jurusan}
                  onChange={(e) => setJurusan(e.target.value)}
                  placeholder="Masukkan jurusan"
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-3 pr-4 text-sm
                 text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500
                  hover:border-slate-300 dark:hover:border-slate-600 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prodi"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Program Studi
                </label>
                <input
                  type="text"
                  id="prodi"
                  value={prodi}
                  onChange={(e) => setProdi(e.target.value)}
                  placeholder="Masukkan program studi"
                  className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-3 pr-4 text-sm
                   text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500
                    hover:border-slate-300 dark:hover:border-slate-600 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 dark:border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading || uploading || !isDirty}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 px-6 text-sm font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading || uploading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-6 text-sm font-medium text-white dark:text-slate-900 shadow-sm transition hover:bg-slate-800 dark:hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-600 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden="true" />
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
