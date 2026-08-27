'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Clock3,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'

interface MataKuliah {
  id: string
  kode: string
  nama: string
  sks: number
}

interface Jadwal {
  id: string
  pengguna_id: string
  mata_kuliah_id: string
  hari: string
  jam_mulai: string
  jam_selesai: string
  ruangan: string | null
  catatan: string | null
  is_active: boolean
}

interface FormData {
  mata_kuliah_id: string
  hari: string
  jam_mulai: string
  jam_selesai: string
  ruangan: string
  catatan: string
}

const days = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
]

const initialForm: FormData = {
  mata_kuliah_id: '',
  hari: 'Senin',
  jam_mulai: '',
  jam_selesai: '',
  ruangan: '',
  catatan: '',
}

export default function JadwalPage() {
  const supabase = createClient()

  const [jadwal, setJadwal] = useState<Jadwal[]>([])
  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [form, setForm] = useState<FormData>(initialForm)

  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = useCallback(async () => {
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

      const [jadwalResult, mataKuliahResult] = await Promise.all([
        supabase
          .from('jadwal')
          .select('*')
          .eq('pengguna_id', user.id)
          .order('jam_mulai', { ascending: true }),

        supabase
          .from('mata_kuliah')
          .select('id, kode, nama, sks')
          .eq('pengguna_id', user.id)
          .order('nama', { ascending: true }),
      ])

      if (jadwalResult.error) throw jadwalResult.error
      if (mataKuliahResult.error) throw mataKuliahResult.error

      setJadwal(jadwalResult.data || [])
      setMataKuliah(mataKuliahResult.data || [])
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal mengambil data jadwal.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Map untuk lookup mata kuliah secara instan O(1)
  const mataKuliahMap = useMemo(() => {
    return new Map(mataKuliah.map((item) => [item.id, item]))
  }, [mataKuliah])

  const openCreateModal = () => {
    setEditingId(null)

    setForm({
      ...initialForm,
      mata_kuliah_id: mataKuliah[0]?.id || '',
    })

    setError('')
    setShowModal(true)
  }

  const openEditModal = (item: Jadwal) => {
    setEditingId(item.id)

    setForm({
      mata_kuliah_id: item.mata_kuliah_id,
      hari: item.hari,
      jam_mulai: item.jam_mulai.slice(0, 5),
      jam_selesai: item.jam_selesai.slice(0, 5),
      ruangan: item.ruangan || '',
      catatan: item.catatan || '',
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
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.mata_kuliah_id) {
      setError('Silakan pilih mata kuliah.')
      return
    }

    if (!form.jam_mulai || !form.jam_selesai) {
      setError('Jam mulai dan jam selesai wajib diisi.')
      return
    }

    if (form.jam_selesai <= form.jam_mulai) {
      setError('Jam selesai harus lebih besar dari jam mulai.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError('Sesi login tidak ditemukan.')
        return
      }

      const payload = {
        pengguna_id: user.id,
        mata_kuliah_id: form.mata_kuliah_id,
        hari: form.hari,
        jam_mulai: form.jam_mulai,
        jam_selesai: form.jam_selesai,
        ruangan: form.ruangan.trim() || null,
        catatan: form.catatan.trim() || null,
      }

      if (editingId) {
        const { error } = await supabase
          .from('jadwal')
          .update(payload)
          .eq('id', editingId)

        if (error) throw error

        setSuccess('Jadwal berhasil diperbarui.')
      } else {
        const { error } = await supabase.from('jadwal').insert(payload)

        if (error) throw error

        setSuccess('Jadwal berhasil ditambahkan.')
      }

      closeModal()
      await loadData()

      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan jadwal.'
      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin menghapus jadwal ini?'
    )

    if (!confirmed) return

    try {
      setError('')

      const { error } = await supabase
        .from('jadwal')
        .delete()
        .eq('id', id)

      if (error) throw error

      setSuccess('Jadwal berhasil dihapus.')

      await loadData()

      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal menghapus jadwal.'
      setError(errorMessage)
    }
  }

  const filteredJadwal = useMemo(() => {
    const keyword = search.toLowerCase()
    return jadwal.filter((item) => {
      const matkul = mataKuliahMap.get(item.mata_kuliah_id)

      return (
        item.hari.toLowerCase().includes(keyword) ||
        item.ruangan?.toLowerCase().includes(keyword) ||
        matkul?.kode.toLowerCase().includes(keyword) ||
        matkul?.nama.toLowerCase().includes(keyword)
      )
    })
  }, [jadwal, search, mataKuliahMap])

  const groupedJadwal = useMemo(() => {
    return days.map((hari) => ({
      hari,
      data: filteredJadwal
        .filter((item) => item.hari === hari)
        .sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai)),
    }))
  }, [filteredJadwal])

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-6 text-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              <CalendarDays className="h-4 w-4" />
              Akademik
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Jadwal Kuliah
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Atur jadwal kuliah Anda berdasarkan hari dan waktu.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            disabled={mataKuliah.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-3 text-sm font-semibold text-white dark:text-slate-900 shadow-sm transition hover:bg-slate-800 dark:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Tambah Jadwal
          </button>
        </div>

        {/* ALERT SUCCESS */}
        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            {success}
          </div>
        )}

        {/* ALERT ERROR */}
        {error && !showModal && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            {error}
          </div>
        )}

        {/* INFO JIKA BELUM ADA MATA KULIAH */}
        {!loading && mataKuliah.length === 0 && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

              <div>
                <h3 className="font-semibold text-amber-900 dark:text-amber-200">
                  Belum ada mata kuliah
                </h3>

                <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                  Tambahkan mata kuliah terlebih dahulu sebelum membuat jadwal.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SEARCH */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />

          <input
            type="text"
            placeholder="Cari mata kuliah, hari, atau ruangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-11 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-75 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              Memuat jadwal...
            </div>
          </div>
        ) : filteredJadwal.length === 0 ? (
          <div className="flex min-h-75 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <CalendarDays className="h-7 w-7 text-slate-500 dark:text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-900 dark:text-white">Belum ada jadwal</h3>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Tambahkan jadwal kuliah Anda untuk mengatur aktivitas mingguan.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedJadwal
              .filter((group) => group.data.length > 0)
              .map((group) => (
                <section key={group.hari}>
                  <div className="mb-3 flex items-center gap-3">
                    <h2 className="font-bold text-slate-900 dark:text-white">
                      {group.hari}
                    </h2>

                    <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                      {group.data.length} jadwal
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {group.data.map((item) => {
                      const matkul = mataKuliahMap.get(item.mata_kuliah_id)

                      return (
                        <div
                          key={item.id}
                          className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                              </div>

                              <div className="min-w-0">
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                  {matkul?.kode || '-'}
                                </span>

                                <h3 className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white">
                                  {matkul?.nama ||
                                    'Mata kuliah tidak ditemukan'}
                                </h3>
                              </div>
                            </div>

                            <div className="flex shrink-0 gap-1">
                              <button
                                onClick={() => openEditModal(item)}
                                className="rounded-lg p-2 text-slate-400 dark:text-slate-400 transition hover:bg-blue-50 dark:hover:bg-blue-500/20 hover:text-blue-600 dark:hover:text-blue-400"
                                title="Edit"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>

                              <button
                                onClick={() => handleDelete(item.id)}
                                className="rounded-lg p-2 text-slate-400 dark:text-slate-400 transition hover:bg-red-50 dark:hover:bg-red-500/20 hover:text-red-600 dark:hover:text-red-400"
                                title="Hapus"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <Clock3 className="h-4 w-4 text-slate-400 dark:text-slate-500" />

                              <span>
                                {item.jam_mulai.slice(0, 5)}
                                {' - '}
                                {item.jam_selesai.slice(0, 5)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <MapPin className="h-4 w-4 text-slate-400 dark:text-slate-500" />

                              <span>
                                {item.ruangan || 'Ruangan belum ditentukan'}
                              </span>
                            </div>

                            {item.catatan && (
                              <p className="pt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {item.catatan}
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 dark:bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl bg-white dark:bg-slate-900 p-5 shadow-2xl sm:rounded-2xl sm:p-6 border border-transparent dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingId ? 'Edit Jadwal' : 'Tambah Jadwal'}
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Tentukan mata kuliah, hari, dan waktu kuliah.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl p-2 text-slate-400 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* MATA KULIAH */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Mata Kuliah
                </label>

                <select
                  name="mata_kuliah_id"
                  value={form.mata_kuliah_id}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="" className="dark:bg-slate-900">Pilih mata kuliah</option>

                  {mataKuliah.map((item) => (
                    <option key={item.id} value={item.id} className="dark:bg-slate-900">
                      {item.kode} - {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* HARI */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Hari
                </label>

                <select
                  name="hari"
                  value={form.hari}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  {days.map((day) => (
                    <option key={day} value={day} className="dark:bg-slate-900">
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              {/* JAM */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Jam Mulai
                  </label>

                  <input
                    type="time"
                    name="jam_mulai"
                    value={form.jam_mulai}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:[color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Jam Selesai
                  </label>

                  <input
                    type="time"
                    name="jam_selesai"
                    value={form.jam_selesai}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:[color-scheme:dark]"
                  />
                </div>
              </div>

              {/* RUANGAN */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Ruangan
                </label>

                <input
                  type="text"
                  name="ruangan"
                  value={form.ruangan}
                  onChange={handleChange}
                  placeholder="Contoh: Lab Komputer 1"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* CATATAN */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Catatan
                </label>

                <textarea
                  name="catatan"
                  value={form.catatan}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Catatan tambahan..."
                  className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* ACTION */}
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