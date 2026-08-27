'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Loader2,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react'

interface MataKuliah {
  id: string
  pengguna_id: string
  kode: string
  nama: string
  sks: number
  semester: number | null
  dosen: string | null
  kelas: string | null
  is_active: boolean
  created_at: string
}

interface FormData {
  kode: string
  nama: string
  sks: string
  semester: string
  dosen: string
  kelas: string
}

const initialForm: FormData = {
  kode: '',
  nama: '',
  sks: '2',
  semester: '',
  dosen: '',
  kelas: '',
}

export default function MataKuliahPage() {
  const supabase = createClient()

  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [form, setForm] = useState<FormData>(initialForm)

  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const triggerSuccess = (message: string) => {
    setSuccess(message)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setSuccess('')
    }, 3000)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const fetchMataKuliah = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError('Anda belum login.')
        return
      }

      const { data, error } = await supabase
        .from('mata_kuliah')
        .select('*')
        .order('semester', { ascending: true })
        .order('nama', { ascending: true })

      if (error) throw error

      setMataKuliah(data || [])
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal mengambil data mata kuliah.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    fetchMataKuliah()
  }, [fetchMataKuliah])

  // Menutup modal dengan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModal && !saving) {
        closeModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showModal, saving])

  const openCreateModal = () => {
    setEditingId(null)
    setForm(initialForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (item: MataKuliah) => {
    setEditingId(item.id)
    setForm({
      kode: item.kode,
      nama: item.nama,
      sks: String(item.sks),
      semester: item.semester ? String(item.semester) : '',
      dosen: item.dosen || '',
      kelas: item.kelas || '',
    })
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return
    setShowModal(false)
    setEditingId(null)
    setForm(initialForm)
    setError('')
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validasi Sederhana Sebelum Set Saving State
    if (!form.kode.trim()) {
      setError('Kode mata kuliah wajib diisi.')
      return
    }

    if (!form.nama.trim()) {
      setError('Nama mata kuliah wajib diisi.')
      return
    }

    const sks = Number(form.sks)
    const semester = form.semester ? Number(form.semester) : null

    if (sks < 1 || sks > 10) {
      setError('SKS harus berada di antara 1 sampai 10.')
      return
    }

    if (semester !== null && (semester < 1 || semester > 14)) {
      setError('Semester harus berada di antara 1 sampai 14.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError('Sesi login tidak ditemukan.')
        return
      }

      const payload = {
        pengguna_id: user.id,
        kode: form.kode.trim().toUpperCase(),
        nama: form.nama.trim(),
        sks,
        semester,
        dosen: form.dosen.trim() || null,
        kelas: form.kelas.trim() || null,
      }

      if (editingId) {
        const { error } = await supabase
          .from('mata_kuliah')
          .update(payload)
          .eq('id', editingId)

        if (error) throw error
        triggerSuccess('Mata kuliah berhasil diperbarui.')
      } else {
        const { error } = await supabase
          .from('mata_kuliah')
          .insert(payload)

        if (error) throw error
        triggerSuccess('Mata kuliah berhasil ditambahkan.')
      }

      closeModal()
      await fetchMataKuliah()
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        err.code === '23505'
      ) {
        setError('Kode mata kuliah tersebut sudah digunakan.')
      } else {
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat menyimpan data.'
        setError(errorMessage)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menghapus mata kuliah ini? Jadwal yang terkait juga dapat ikut terhapus.'
    )

    if (!confirmed) return

    try {
      setError('')

      const { error } = await supabase
        .from('mata_kuliah')
        .delete()
        .eq('id', id)

      if (error) throw error

      triggerSuccess('Mata kuliah berhasil dihapus.')
      await fetchMataKuliah()
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal menghapus mata kuliah.'
      setError(errorMessage)
    }
  }

  const filteredData = mataKuliah.filter((item) => {
    const keyword = search.toLowerCase()

    return (
      item.kode.toLowerCase().includes(keyword) ||
      item.nama.toLowerCase().includes(keyword) ||
      item.dosen?.toLowerCase().includes(keyword) ||
      item.kelas?.toLowerCase().includes(keyword)
    )
  })

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-6 transition-colors">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              <BookOpen className="h-4 w-4" />
              Akademik
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Mata Kuliah
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Kelola daftar mata kuliah yang Anda ambil.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-3 text-sm font-semibold text-white dark:text-slate-900 shadow-sm transition hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Tambah Mata Kuliah
          </button>
        </div>

        {/* ALERT */}
        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            {success}
          </div>
        )}

        {error && !showModal && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {/* SEARCH */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />

          <input
            type="text"
            placeholder="Cari kode, nama, dosen, atau kelas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-11 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              Memuat mata kuliah...
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <GraduationCap className="h-7 w-7 text-slate-500 dark:text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-900 dark:text-white">
              Belum ada mata kuliah
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Tambah mata kuliah yang sedang Anda ambil untuk mulai mengatur jadwal.
            </p>

            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900"
            >
              <Plus className="h-4 w-4" />
              Tambah Mata Kuliah
            </button>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                    <tr>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        Kode
                      </th>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        Mata Kuliah
                      </th>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        SKS
                      </th>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        Semester
                      </th>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        Dosen
                      </th>
                      <th className="px-5 py-4 font-semibold text-slate-600 dark:text-slate-300">
                        Kelas
                      </th>
                      <th className="px-5 py-4 text-right font-semibold text-slate-600 dark:text-slate-300">
                        Aksi
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredData.map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                      >
                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-500/20">
                            {item.kode}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {item.nama}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                          {item.sks} SKS
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                          {item.semester || '-'}
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                          {item.dosen || '-'}
                        </td>

                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                          {item.kelas || '-'}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              className="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              className="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE CARD */}
            <div className="grid gap-3 md:hidden">
              {filteredData.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-block rounded-lg bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-500/20">
                        {item.kode}
                      </span>

                      <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">
                        {item.nama}
                      </h3>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => openEditModal(item)}
                        className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">SKS</p>
                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {item.sks} SKS
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Semester</p>
                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {item.semester || '-'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Dosen</p>
                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {item.dosen || '-'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Kelas</p>
                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {item.kelas || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* MODAL */}
   {/* MODAL */}
{showModal && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/50 dark:bg-black/80 p-4 backdrop-blur-sm sm:items-center">
    <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-2xl sm:p-6 mb-16 sm:mb-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Lengkapi informasi mata kuliah.
          </p>
        </div>

        <button
          onClick={closeModal}
          className="rounded-xl p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Kode
            </label>

            <input
              name="kode"
              value={form.kode}
              onChange={handleChange}
              placeholder="IF101"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              SKS
            </label>

            <select
              name="sks"
              value={form.sks}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              {[1, 2, 3, 4, 5, 6].map((sks) => (
                <option key={sks} value={sks} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {sks} SKS
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Nama Mata Kuliah
          </label>

          <input
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Pemrograman Web"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Semester
            </label>

            <select
              name="semester"
              value={form.semester}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                Pilih
              </option>

              {Array.from({ length: 14 }, (_, i) => i + 1).map(
                (semester) => (
                  <option key={semester} value={semester} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    Semester {semester}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Kelas
            </label>

            <input
              name="kelas"
              value={form.kelas}
              onChange={handleChange}
              placeholder="TI-3A"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Dosen
          </label>

          <input
            name="dosen"
            value={form.dosen}
            onChange={handleChange}
            placeholder="Nama dosen"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-3 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editingId ? 'Simpan Perubahan' : 'Tambah'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
    </main>
  )
}