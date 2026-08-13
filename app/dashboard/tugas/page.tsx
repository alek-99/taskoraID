"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { createClient } from "@/lib/supabase/client";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock3,
  AlertCircle,
  BookOpen,
  CalendarDays,
  Loader2,
  ClipboardList,
  Circle,
  CircleCheck,
  CircleDot,
  ChevronDown,
  Filter,
  Paperclip,
  FileText,
  Eye,
  Download,
  Image as ImageIcon,
  FileArchive,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface MataKuliah {
  id: string;
  kode: string;
  nama: string;
  sks: number;
}

interface Tugas {
  id: string;
  pengguna_id: string;
  mata_kuliah_id: string | null;

  judul: string;
  deskripsi: string | null;

  status: "belum" | "dikerjakan" | "selesai";

  prioritas: "rendah" | "sedang" | "tinggi";

  deadline: string | null;

  catatan: string | null;

  file_path: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;

  is_active: boolean;

  created_at: string;
  updated_at: string;
}

interface FormData {
  mata_kuliah_id: string;

  judul: string;
  deskripsi: string;

  status: "belum" | "dikerjakan" | "selesai";

  prioritas: "rendah" | "sedang" | "tinggi";

  deadline: string;

  catatan: string;
}

const initialForm: FormData = {
  mata_kuliah_id: "",

  judul: "",
  deskripsi: "",

  status: "belum",

  prioritas: "sedang",

  deadline: "",

  catatan: "",
};

/* =========================================================
   FILE CONFIG
========================================================= */

const STORAGE_BUCKET = "tugas-files";
/* =========================================================
   NOTIFICATION API
========================================================= */

type TaskNotificationEvent = "tugas_baru" | "tugas_selesai";

async function sendTaskNotification(
  event: TaskNotificationEvent,
  tugasId: string,
) {
  try {
    const response = await fetch("/api/notifications/tugas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tugasId,
        event,
      }),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);

      console.warn(
        `Notifikasi ${event} gagal:`,
        result?.error || response.statusText,
      );

      return false;
    }

    return true;
  } catch (error) {
    /*
     * Notifikasi tidak boleh membuat
     * CRUD tugas gagal.
     */
    console.warn(`Gagal mengirim notifikasi ${event}:`, error);

    return false;
  }
}
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",

  "pdf",

  "doc",
  "docx",

  "ppt",
  "pptx",

  "xls",
  "xlsx",

  "zip",
];

/* =========================================================
   PAGE
========================================================= */

export default function TugasPage() {
  const supabase = useMemo(() => createClient(), []);

  /* =======================================================
     STATE
  ======================================================= */

  const [tugas, setTugas] = useState<Tugas[]>([]);

  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [uploadingFile, setUploadingFile] = useState(false);

  const [showModal, setShowModal] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<FormData>(initialForm);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [existingFile, setExistingFile] = useState<{
    path: string;
    name: string | null;
    type: string | null;
  } | null>(null);

  const [removeExistingFile, setRemoveExistingFile] = useState(false);

  const [search, setSearch] = useState("");

  const [filterStatus, setFilterStatus] = useState("semua");

  const [filterPrioritas, setFilterPrioritas] = useState("semua");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /* =======================================================
     LOAD DATA
  ======================================================= */

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Anda belum login.");
        return;
      }

      const [tugasResult, mataKuliahResult] = await Promise.all([
        supabase.from("tugas").select("*").order("deadline", {
          ascending: true,
          nullsFirst: false,
        }),

        supabase
          .from("mata_kuliah")
          .select("id, kode, nama, sks")
          .order("nama", {
            ascending: true,
          }),
      ]);

      if (tugasResult.error) {
        throw tugasResult.error;
      }

      if (mataKuliahResult.error) {
        throw mataKuliahResult.error;
      }

      setTugas((tugasResult.data || []) as Tugas[]);

      setMataKuliah((mataKuliahResult.data || []) as MataKuliah[]);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Gagal mengambil data tugas."));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  /* =======================================================
     MODAL
  ======================================================= */

  const openCreateModal = () => {
    setEditingId(null);

    setForm({
      ...initialForm,
    });

    setSelectedFile(null);

    setExistingFile(null);

    setRemoveExistingFile(false);

    setError("");

    setShowModal(true);
  };

  const openEditModal = (item: Tugas) => {
    setEditingId(item.id);

    setForm({
      mata_kuliah_id: item.mata_kuliah_id || "",

      judul: item.judul,

      deskripsi: item.deskripsi || "",

      status: item.status,

      prioritas: item.prioritas,

      deadline: item.deadline ? formatDateTimeLocal(item.deadline) : "",

      catatan: item.catatan || "",
    });

    setSelectedFile(null);

    setExistingFile(
      item.file_path
        ? {
            path: item.file_path,
            name: item.file_name,
            type: item.file_type,
          }
        : null,
    );

    setRemoveExistingFile(false);

    setError("");

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);

    setEditingId(null);

    setForm({
      ...initialForm,
    });

    setSelectedFile(null);

    setExistingFile(null);

    setRemoveExistingFile(false);

    setError("");
  };

  /* =======================================================
     FORM CHANGE
  ======================================================= */

  const handleChange = (
    e:
      | ChangeEvent<HTMLInputElement>
      | ChangeEvent<HTMLSelectElement>
      | ChangeEvent<HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =======================================================
     FILE CHANGE
  ======================================================= */

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    /* ---------------------------------------------
       SIZE
    --------------------------------------------- */

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 10 MB.");

      e.target.value = "";

      return;
    }

    /* ---------------------------------------------
       EXTENSION
    --------------------------------------------- */

    const extension = getFileExtension(file.name);

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError(
        "Format file tidak didukung. Gunakan JPG, PNG, WEBP, PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, atau ZIP.",
      );

      e.target.value = "";

      return;
    }

    setSelectedFile(file);

    /*
     * Jika user memilih file baru,
     * file lama akan diganti ketika submit.
     */
    setRemoveExistingFile(!!existingFile);
  };

  /* =======================================================
     REMOVE SELECTED FILE
  ======================================================= */

  const clearSelectedFile = () => {
    setSelectedFile(null);

    setRemoveExistingFile(false);
  };

  /* =======================================================
     REMOVE EXISTING FILE
  ======================================================= */

  const markExistingFileForRemoval = () => {
    setRemoveExistingFile(true);

    setExistingFile(null);
  };

  /* =======================================================
     CREATE / UPDATE
  ======================================================= */

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      setError("");
      setSuccess("");

      /* ---------------------------------------------
         VALIDATION
      --------------------------------------------- */

      if (!form.judul.trim()) {
        setError("Judul tugas wajib diisi.");

        return;
      }

      if (form.judul.trim().length < 3) {
        setError("Judul tugas minimal terdiri dari 3 karakter.");

        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Sesi login tidak ditemukan.");

        return;
      }

      /* ---------------------------------------------
         UPDATE
      --------------------------------------------- */

      if (editingId) {
        await updateTask(user.id, editingId);

        setSuccess("Tugas berhasil diperbarui.");
      } else {

      /* ---------------------------------------------
         CREATE
      --------------------------------------------- */
        await createTask(user.id);

        setSuccess("Tugas berhasil ditambahkan.");
      }

      closeModal();

      await loadData();

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Terjadi kesalahan saat menyimpan tugas."));
    } finally {
      setSaving(false);

      setUploadingFile(false);
    }
  };

  /* =======================================================
     CREATE TASK
  ======================================================= */

  const createTask = async (userId: string) => {
    /* ---------------------------------------------
       INSERT TASK
    --------------------------------------------- */

    const payload = {
      pengguna_id: userId,

      mata_kuliah_id: form.mata_kuliah_id || null,

      judul: form.judul.trim(),

      deskripsi: form.deskripsi.trim() || null,

      status: form.status,

      prioritas: form.prioritas,

      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,

      catatan: form.catatan.trim() || null,
    };

    const { data: insertedTask, error: insertError } = await supabase
      .from("tugas")
      .insert(payload)
      .select("id")
      .single();

    if (insertError) {
      throw insertError;
    }

    if (!insertedTask) {
      throw new Error("Tugas gagal dibuat.");
    }

    /* ---------------------------------------------
       UPLOAD FILE
    --------------------------------------------- */

    if (selectedFile) {
      try {
        setUploadingFile(true);

        const filePath = buildFilePath(userId, insertedTask.id, selectedFile);

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, selectedFile, {
            cacheControl: "3600",

            upsert: false,

            contentType: selectedFile.type || undefined,
          });

        if (uploadError) {
          throw uploadError;
        }

        /* -----------------------------------------
           SAVE FILE METADATA
        ----------------------------------------- */

        const { error: updateError } = await supabase
          .from("tugas")
          .update({
            file_path: filePath,

            file_name: selectedFile.name,

            file_type: selectedFile.type || null,

            file_size: selectedFile.size,
          })
          .eq("id", insertedTask.id);

        if (updateError) {
          /*
           * Rollback storage jika
           * metadata gagal disimpan.
           */

          await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);

          throw updateError;
        }
      } catch (error) {
        /*
         * Jika upload gagal,
         * hapus tugas yang baru dibuat.
         */

        await supabase.from("tugas").delete().eq("id", insertedTask.id);

        throw error;
      } finally {
        setUploadingFile(false);
      }

    }

    // Notifikasi tugas baru tidak bergantung pada ada/tidaknya file.
    if (form.status !== "selesai") {
      await sendTaskNotification("tugas_baru", insertedTask.id);
    }
  };

  /* =======================================================
     UPDATE TASK
  ======================================================= */

 const updateTask = async (
  userId: string,
  taskId: string,
) => {
    /*
     * Ambil data tugas lama.
     * Digunakan untuk mendapatkan file_path
     * lama.
     */

    const { data: oldTask, error: oldTaskError } = await supabase
      .from("tugas")
      .select("id, file_path, file_name, file_type, file_size, status, is_active")
      .eq("id", taskId)
      .single();

    if (oldTaskError) {
      throw oldTaskError;
    }

    const oldFilePath = oldTask?.file_path || null;

    /* ---------------------------------------------
       DATA TASK
    --------------------------------------------- */

    const payload = {
      mata_kuliah_id: form.mata_kuliah_id || null,

      judul: form.judul.trim(),

      deskripsi: form.deskripsi.trim() || null,

      status: form.status,

      prioritas: form.prioritas,

      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,

      catatan: form.catatan.trim() || null,
    };

    /*
     * Jika user memilih file baru,
     * upload dulu sebelum menghapus file lama.
     */

    let newFilePath: string | null = null;

    if (selectedFile) {
      try {
        setUploadingFile(true);

        newFilePath = buildFilePath(userId, taskId, selectedFile);

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(newFilePath, selectedFile, {
            cacheControl: "3600",

            upsert: false,

            contentType: selectedFile.type || undefined,
          });

        if (uploadError) {
          throw uploadError;
        }
      } catch (error) {
        /*
         * Jika upload file baru gagal,
         * file lama tetap aman.
         */

        throw error;
      } finally {
        setUploadingFile(false);
      }
    }

    /* ---------------------------------------------
       UPDATE DATABASE
    --------------------------------------------- */

    const updatePayload: Record<string, unknown> = {
      ...payload,
    };

    if (selectedFile && newFilePath) {
      updatePayload.file_path = newFilePath;

      updatePayload.file_name = selectedFile.name;

      updatePayload.file_type = selectedFile.type || null;

      updatePayload.file_size = selectedFile.size;
    } else if (removeExistingFile && !selectedFile) {
      updatePayload.file_path = null;

      updatePayload.file_name = null;

      updatePayload.file_type = null;

      updatePayload.file_size = null;
    }

    const { error: updateError } = await supabase
      .from("tugas")
      .update(updatePayload)
      .eq("id", taskId);

    if (updateError) {
      /*
       * Jika database gagal update,
       * hapus file baru yang tadi diupload.
       */

      if (newFilePath) {
        await supabase.storage.from(STORAGE_BUCKET).remove([newFilePath]);
      }

      throw updateError;
    }

    /* ---------------------------------------------
   NOTIFIKASI PERUBAHAN STATUS
--------------------------------------------- */

const previousStatus = oldTask.status;
const newStatus = form.status;

if (
  previousStatus !== "selesai" &&
  newStatus === "selesai" &&
  oldTask.is_active !== false
) {
  await sendTaskNotification(
    "tugas_selesai",
    taskId,
  );
}

    /* ---------------------------------------------
       HAPUS FILE LAMA
    --------------------------------------------- */

    if (oldFilePath && (selectedFile || removeExistingFile)) {
      const { error: removeError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([oldFilePath]);

      /*
       * Jangan menggagalkan update database
       * jika file lama gagal dihapus.
       */

      if (removeError) {
        console.warn("File lama gagal dihapus:", removeError.message);
      }
    }
  };

  /* =======================================================
     DELETE TASK
  ======================================================= */

  const handleDelete = async (item: Tugas) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus tugas "${item.judul}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      /*
       * Hapus file dari Storage terlebih dahulu.
       */

      if (item.file_path) {
        const { error: fileError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .remove([item.file_path]);

        if (fileError) {
          console.warn("File gagal dihapus:", fileError.message);
        }
      }

      /*
       * Hapus record tugas.
       */

      const { error: deleteError } = await supabase
        .from("tugas")
        .delete()
        .eq("id", item.id);

      if (deleteError) {
        throw deleteError;
      }

      setSuccess("Tugas berhasil dihapus.");

      await loadData();

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Gagal menghapus tugas."));
    }
  };

  /* =======================================================
     QUICK STATUS
  ======================================================= */

const updateStatus = async (
  id: string,
  status: Tugas["status"],
) => {
  try {
    setError("");

    /*
     * Ambil tugas lama terlebih dahulu.
     * Kita membutuhkan status sebelumnya untuk
     * mengetahui apakah benar-benar terjadi
     * perubahan menjadi selesai.
     */
    const { data: oldTask, error: oldTaskError } = await supabase
      .from("tugas")
      .select("id, status, is_active")
      .eq("id", id)
      .single();

    if (oldTaskError) {
      throw oldTaskError;
    }

    if (!oldTask) {
      throw new Error("Tugas tidak ditemukan.");
    }

    const previousStatus = oldTask.status;

    /*
     * Tidak perlu melakukan update jika status
     * memang sudah sama.
     */
    if (previousStatus === status) {
      return;
    }

    /* ---------------------------------------------
       UPDATE STATUS
    --------------------------------------------- */

    const { error: updateError } = await supabase
      .from("tugas")
      .update({
        status,
      })
      .eq("id", id);

    if (updateError) {
      throw updateError;
    }

    /* ---------------------------------------------
       UPDATE UI
    --------------------------------------------- */

    setTugas((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
            }
          : item,
      ),
    );

    /* ---------------------------------------------
       NOTIFIKASI SELESAI
    --------------------------------------------- */

    /*
     * Hanya kirim ketika:
     *
     * sebelumnya bukan selesai
     * DAN sekarang selesai
     *
     * is_active juga dicek.
     */
    if (
      previousStatus !== "selesai" &&
      status === "selesai" &&
      oldTask.is_active !== false
    ) {
      await sendTaskNotification(
        "tugas_selesai",
        id,
      );
    }
  } catch (err: unknown) {
    setError(
      getErrorMessage(
        err,
        "Gagal mengubah status tugas.",
      ),
    );
  }
};

  /* =======================================================
     FILTER
  ======================================================= */
  const filteredTugas = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tugas.filter((item) => {
      const matkul = getMataKuliah(item.mata_kuliah_id, mataKuliah);

      const matchesSearch =
        !keyword ||
        item.judul.toLowerCase().includes(keyword) ||
        item.deskripsi?.toLowerCase().includes(keyword) ||
        matkul?.kode.toLowerCase().includes(keyword) ||
        matkul?.nama.toLowerCase().includes(keyword);

      const matchesStatus =
        filterStatus === "semua" || item.status === filterStatus;

      const matchesPrioritas =
        filterPrioritas === "semua" || item.prioritas === filterPrioritas;

      return matchesSearch && matchesStatus && matchesPrioritas;
    });
  }, [tugas, search, filterStatus, filterPrioritas, mataKuliah]);

  /* =======================================================
     STATISTICS
  ======================================================= */

  const totalTugas = tugas.length;

  const tugasBelum = tugas.filter((item) => item.status === "belum").length;

  const tugasDikerjakan = tugas.filter(
    (item) => item.status === "dikerjakan",
  ).length;

  const tugasSelesai = tugas.filter((item) => item.status === "selesai").length;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
              <ClipboardList className="h-4 w-4" />
              Akademik
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Tugas
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Kelola tugas, dokumen, dan deadline kuliah Anda.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Tambah Tugas
          </button>
        </div>

        {/* =================================================
            ALERT SUCCESS
        ================================================= */}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />

            {success}
          </div>
        )}

        {/* =================================================
            ALERT ERROR
        ================================================= */}

        {error && !showModal && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* =================================================
            STATISTICS
        ================================================= */}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            label="Total Tugas"
            value={totalTugas}
            icon={<ClipboardList className="h-5 w-5" />}
          />

          <StatCard
            label="Belum"
            value={tugasBelum}
            icon={<Circle className="h-5 w-5" />}
          />

          <StatCard
            label="Dikerjakan"
            value={tugasDikerjakan}
            icon={<CircleDot className="h-5 w-5" />}
          />

          <StatCard
            label="Selesai"
            value={tugasSelesai}
            icon={<CircleCheck className="h-5 w-5" />}
          />
        </div>

        {/* =================================================
            SEARCH & FILTER
        ================================================= */}

        <div className="rounded-2xl border border-slate-200 bg-white p-3 md:p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            {/* SEARCH */}

            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari tugas atau mata kuliah..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* FILTER */}

            <div className="grid grid-cols-2 gap-3 lg:w-[360px]">
              {/* STATUS */}

              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-8 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="semua">Semua Status</option>

                  <option value="belum">Belum</option>

                  <option value="dikerjakan">Dikerjakan</option>

                  <option value="selesai">Selesai</option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              {/* PRIORITY */}

              <div className="relative">
                <select
                  value={filterPrioritas}
                  onChange={(e) => setFilterPrioritas(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 pr-8 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="semua">Semua Prioritas</option>

                  <option value="rendah">Rendah</option>

                  <option value="sedang">Sedang</option>

                  <option value="tinggi">Tinggi</option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        {loading ? (
          <LoadingState />
        ) : filteredTugas.length === 0 ? (
          <EmptyState hasTasks={tugas.length > 0} onAdd={openCreateModal} />
        ) : (
          <>
            {/* =============================================
                DESKTOP TABLE
            ============================================= */}

            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className="px-5 py-4 font-semibold text-slate-600">
                        Tugas
                      </th>

                      <th className="px-5 py-4 font-semibold text-slate-600">
                        Mata Kuliah
                      </th>

                      <th className="px-5 py-4 font-semibold text-slate-600">
                        Deadline
                      </th>

                      <th className="px-5 py-4 font-semibold text-slate-600">
                        Prioritas
                      </th>

                      <th className="px-5 py-4 font-semibold text-slate-600">
                        Status
                      </th>

                      <th className="px-5 py-4 text-right font-semibold text-slate-600">
                        Aksi
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredTugas.map((item) => {
                      const matkul = getMataKuliah(item.mata_kuliah_id, mataKuliah);

                      const overdue = isOverdue(item);

                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >
                          {/* TUGAS */}

                          <td className="max-w-[320px] px-5 py-4">
                            <div className="flex gap-3">
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900">
                                  {item.judul}
                                </p>

                                {item.deskripsi && (
                                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                    {item.deskripsi}
                                  </p>
                                )}

                                {item.file_path && (
                                  <TaskFileBadge
                                    fileName={item.file_name}
                                    fileType={item.file_type}
                                  />
                                )}
                              </div>
                            </div>
                          </td>

                          {/* MATKUL */}

                          <td className="px-5 py-4">
                            {matkul ? (
                              <div>
                                <span className="text-xs font-bold text-blue-600">
                                  {matkul.kode}
                                </span>

                                <p className="mt-0.5 text-sm text-slate-700">
                                  {matkul.nama}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400">Umum</span>
                            )}
                          </td>

                          {/* DEADLINE */}

                          <td className="px-5 py-4">
                            <div
                              className={`flex items-center gap-2 ${
                                overdue ? "text-red-600" : "text-slate-600"
                              }`}
                            >
                              <CalendarDays className="h-4 w-4" />

                              <div>
                                <p className="text-xs">
                                  {formatDeadline(item.deadline)}
                                </p>

                                {overdue && (
                                  <p className="mt-0.5 text-[11px] font-semibold">
                                    Terlambat
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* PRIORITAS */}

                          <td className="px-5 py-4">
                            <PriorityBadge priority={item.prioritas} />
                          </td>

                          {/* STATUS */}

                          <td className="px-5 py-4">
                            <StatusBadge status={item.status} />
                          </td>

                          {/* ACTION */}

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => openEditModal(item)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                                title="Edit"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>

                              <button
                                onClick={() => handleDelete(item)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                title="Hapus"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =============================================
                MOBILE CARDS
            ============================================= */}

            <div className="grid gap-3 md:hidden">
              {filteredTugas.map((item) => {
                const matkul = getMataKuliah(item.mata_kuliah_id, mataKuliah);

                const overdue = isOverdue(item);

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <PriorityBadge priority={item.prioritas} />

                          {overdue && (
                            <span className="rounded-full bg-red-50 px-2 py-1 text-[10px] font-bold text-red-600">
                              Terlambat
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 font-semibold text-slate-900">
                          {item.judul}
                        </h3>

                        {matkul && (
                          <div className="mt-1 flex items-center gap-1.5 text-xs text-blue-600">
                            <BookOpen className="h-3.5 w-3.5" />

                            {matkul.kode}

                            {" · "}

                            {matkul.nama}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {item.deskripsi && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        {item.deskripsi}
                      </p>
                    )}

                    {/* FILE */}

                    {item.file_path && (
                      <TaskFile
                        filePath={item.file_path}
                        fileName={item.file_name}
                        fileType={item.file_type}
                      />
                    )}

                    {/* INFO */}

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-[11px] text-slate-400">Deadline</p>

                        <div
                          className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${
                            overdue ? "text-red-600" : "text-slate-700"
                          }`}
                        >
                          <Clock3 className="h-3.5 w-3.5" />

                          {formatDeadline(item.deadline)}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400">Status</p>

                        <div className="mt-1">
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                    </div>

                    {/* QUICK STATUS */}

                    <div className="mt-4 flex gap-2">
                      {item.status === "belum" && (
                        <button
                          onClick={() => updateStatus(item.id, "dikerjakan")}
                          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Kerjakan
                        </button>
                      )}

                      {item.status !== "selesai" && (
                        <button
                          onClick={() => updateStatus(item.id, "selesai")}
                          className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Tandai Selesai
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* =====================================================
          MODAL
      ===================================================== */}

      {showModal && (
        <div className="fixed inset-0 z-60 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Tugas" : "Tambah Tugas"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Lengkapi informasi tugas dan deadline.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* ERROR */}

            {error && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* JUDUL */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Judul Tugas
                </label>

                <input
                  type="text"
                  name="judul"
                  value={form.judul}
                  onChange={handleChange}
                  placeholder="Contoh: Membuat Website Portfolio"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* MATA KULIAH */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Mata Kuliah
                  <span className="ml-1 font-normal text-slate-400">
                    (opsional)
                  </span>
                </label>

                <select
                  name="mata_kuliah_id"
                  value={form.mata_kuliah_id}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="">Tugas umum / tanpa mata kuliah</option>

                  {mataKuliah.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.kode}

                      {" - "}

                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* DESKRIPSI */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Deskripsi
                </label>

                <textarea
                  name="deskripsi"
                  value={form.deskripsi}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Jelaskan tugas yang harus dikerjakan..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* =================================================
                  FILE
              ================================================= */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Foto / Dokument Tugas
                  <span className="ml-1 font-normal text-slate-400">
                    (opsional)
                  </span>
                </label>

                {/* EXISTING FILE */}

                {existingFile && !removeExistingFile && (
                  <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white">
                        {isImageFile(existingFile.type, existingFile.name) ? (
                          <ImageIcon className="h-5 w-5 text-blue-500" />
                        ) : (
                          <FileText className="h-5 w-5 text-blue-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {existingFile.name || "Dokumen tugas"}
                        </p>

                        <p className="text-xs text-slate-400">File saat ini</p>
                      </div>

                      <button
                        type="button"
                        onClick={markExistingFileForRemoval}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Hapus file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SELECTED NEW FILE */}

                {selectedFile ? (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white">
                        {isImageFile(selectedFile.type, selectedFile.name) ? (
                          <ImageIcon className="h-5 w-5 text-blue-500" />
                        ) : (
                          <FileText className="h-5 w-5 text-blue-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {selectedFile.name}
                        </p>

                        <p className="text-xs text-slate-400">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* UPLOAD */

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50/50">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                      <Paperclip className="h-5 w-5 text-slate-500" />
                    </div>

                    <span className="text-sm font-semibold text-slate-700">
                      Pilih file tugas
                    </span>

                    <span className="mt-1 text-xs text-slate-400">
                      JPG, PNG, WEBP, PDF, DOCX, PPTX, XLSX, ZIP
                    </span>

                    <span className="mt-1 text-xs text-slate-400">
                      Maksimal 10 MB
                    </span>

                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip"
                    />
                  </label>
                )}

                {/* REMOVE OLD FILE MESSAGE */}

                {removeExistingFile && !selectedFile && (
                  <div className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                    File lama akan dihapus ketika tugas disimpan.
                  </div>
                )}
              </div>

              {/* STATUS + PRIORITAS */}

              <div className="grid grid-cols-2 gap-4">
                {/* STATUS */}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="belum">Belum</option>

                    <option value="dikerjakan">Dikerjakan</option>

                    <option value="selesai">Selesai</option>
                  </select>
                </div>

                {/* PRIORITAS */}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Prioritas
                  </label>

                  <select
                    name="prioritas"
                    value={form.prioritas}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="rendah">Rendah</option>

                    <option value="sedang">Sedang</option>

                    <option value="tinggi">Tinggi</option>
                  </select>
                </div>
              </div>

              {/* DEADLINE */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Deadline
                </label>

                <input
                  type="datetime-local"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Kosongkan jika tugas tidak memiliki deadline.
                </p>
              </div>

              {/* CATATAN */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Catatan
                </label>

                <textarea
                  name="catatan"
                  value={form.catatan}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Catatan tambahan..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* ACTION */}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingFile}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving || uploadingFile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />

                      {uploadingFile ? "Upload..." : "Menyimpan..."}
                    </>
                  ) : editingId ? (
                    "Simpan Perubahan"
                  ) : (
                    "Tambah Tugas"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

/* =========================================================
   TASK FILE
========================================================= */

function TaskFile({
  filePath,
  fileName,
  fileType,
}: {
  filePath: string;
  fileName: string | null;
  fileType: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [url, setUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadFile = async () => {
      try {
        setLoading(true);

        const { data, error: signedUrlError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .createSignedUrl(filePath, 60 * 15);

        if (signedUrlError || !data?.signedUrl) {
          throw signedUrlError || new Error("Signed URL tidak tersedia.");
        }

        if (active) {
          setUrl(data.signedUrl);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadFile();

    return () => {
      active = false;
    };
  }, [filePath, supabase]);

  if (loading) {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        Memuat file...
      </div>
    );
  }

  if (error || !url) {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
        <AlertCircle className="h-4 w-4" />
        File tidak dapat diakses.
      </div>
    );
  }

  const image = isImageFile(fileType, fileName);

  if (image) {
    return (
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <img
            src={url}
            alt={fileName || "Foto tugas"}
            className="max-h-72 w-full object-contain bg-white"
          />
        </a>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-3">
          <div className="flex min-w-0 items-center gap-2">
            <ImageIcon className="h-4 w-4 shrink-0 text-blue-500" />

            <span className="truncate text-xs font-medium text-slate-600">
              {fileName || "Foto tugas"}
            </span>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-white hover:text-blue-600"
            title="Lihat"
          >
            <Eye className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white">
          {isZipFile(fileType, fileName) ? (
            <FileArchive className="h-5 w-5 text-amber-500" />
          ) : (
            <FileText className="h-5 w-5 text-blue-500" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-700">
            {fileName || "Dokumen tugas"}
          </p>

          <p className="text-xs text-slate-400">Dokumen tugas</p>
        </div>

        <div className="flex gap-1">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-blue-600"
            title="Lihat"
          >
            <Eye className="h-4 w-4" />
          </a>

          <a
            href={url}
            download={fileName || "dokumen-tugas"}
            className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-emerald-600"
            title="Download"
          >
            <Download className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   TASK FILE BADGE
========================================================= */

function TaskFileBadge({
  fileName,
  fileType,
}: {
  fileName: string | null;
  fileType: string | null;
}) {
  const image = isImageFile(fileType, fileName);

  return (
    <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
      {image ? (
        <ImageIcon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Paperclip className="h-3.5 w-3.5 shrink-0" />
      )}

      <span className="max-w-[180px] truncate">{fileName || "Lampiran"}</span>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="text-slate-400">{icon}</div>

        <span className="text-2xl font-bold text-slate-900">{value}</span>
      </div>

      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }: { status: Tugas["status"] }) {
  const config = {
    belum: {
      label: "Belum",

      className: "bg-slate-100 text-slate-600",

      icon: Circle,
    },

    dikerjakan: {
      label: "Dikerjakan",

      className: "bg-blue-50 text-blue-600",

      icon: CircleDot,
    },

    selesai: {
      label: "Selesai",

      className: "bg-emerald-50 text-emerald-600",

      icon: CheckCircle2,
    },
  };

  const item = config[status];

  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${item.className}`}
    >
      <Icon className="h-3.5 w-3.5" />

      {item.label}
    </span>
  );
}

/* =========================================================
   PRIORITY BADGE
========================================================= */

function PriorityBadge({ priority }: { priority: Tugas["prioritas"] }) {
  const config = {
    rendah: {
      label: "Rendah",

      className: "bg-slate-100 text-slate-600",
    },

    sedang: {
      label: "Sedang",

      className: "bg-amber-50 text-amber-600",
    },

    tinggi: {
      label: "Tinggi",

      className: "bg-red-50 text-red-600",
    },
  };

  const item = config[priority];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.className}`}
    >
      {item.label}
    </span>
  );
}

/* =========================================================
   LOADING STATE
========================================================= */

function LoadingState() {
  return (
    <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        Memuat tugas...
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  hasTasks,
  onAdd,
}: {
  hasTasks: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <ClipboardList className="h-7 w-7 text-slate-500" />
      </div>

      <h3 className="font-semibold text-slate-900">Tidak ada tugas</h3>

      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {hasTasks
          ? "Tidak ada tugas yang sesuai dengan pencarian atau filter Anda."
          : "Belum ada tugas yang ditambahkan."}
      </p>

      {!hasTasks && (
        <button
          onClick={onAdd}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Tambah Tugas
        </button>
      )}
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getMataKuliah(
  id: string | null,
  mataKuliah: MataKuliah[],
): MataKuliah | null {
  if (!id) {
    return null;
  }

  return mataKuliah.find((item) => item.id === id) ?? null;
}

/* =========================================================
   FORMAT DATETIME
========================================================= */

function formatDateTimeLocal(date: string) {
  const d = new Date(date);

  const year = d.getFullYear();

  const month = String(d.getMonth() + 1).padStart(2, "0");

  const day = String(d.getDate()).padStart(2, "0");

  const hours = String(d.getHours()).padStart(2, "0");

  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/* =========================================================
   FORMAT DEADLINE
========================================================= */

function formatDeadline(deadline: string | null) {
  if (!deadline) {
    return "Tidak ada deadline";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",

    month: "short",

    year: "numeric",

    hour: "2-digit",

    minute: "2-digit",
  }).format(new Date(deadline));
}

/* =========================================================
   OVERDUE
========================================================= */

function isOverdue(item: Tugas) {
  if (!item.deadline || item.status === "selesai") {
    return false;
  }

  return new Date(item.deadline).getTime() < Date.now();
}

/* =========================================================
   FILE PATH
========================================================= */

function buildFilePath(userId: string, taskId: string, file: File) {
  const extension = getFileExtension(file.name);

  return `${userId}/${taskId}/${crypto.randomUUID()}.${extension}`;
}

/* =========================================================
   EXTENSION
========================================================= */

function getFileExtension(filename: string) {
  return filename.split(".").pop()?.toLowerCase() || "";
}

/* =========================================================
   IMAGE
========================================================= */

function isImageFile(type: string | null, name: string | null) {
  if (type?.startsWith("image/")) {
    return true;
  }

  const extension = name ? getFileExtension(name) : "";

  return ["jpg", "jpeg", "png", "webp"].includes(extension);
}

/* =========================================================
   ZIP
========================================================= */

function isZipFile(type: string | null, name: string | null) {
  if (type === "application/zip" || type === "application/x-zip-compressed") {
    return true;
  }

  const extension = name ? getFileExtension(name) : "";

  return extension === "zip";
}

/* =========================================================
   FILE SIZE
========================================================= */

function formatFileSize(bytes: number) {
  if (bytes === 0) {
    return "0 Bytes";
  }

  const units = ["Bytes", "KB", "MB", "GB"];

  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${parseFloat(
    (bytes / Math.pow(1024, index)).toFixed(2),
  )} ${units[index]}`;
}

/* =========================================================
   ERROR
========================================================= */

function getErrorMessage(error: unknown, fallback: string) {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (
      error as {
        message?: unknown;
      }
    ).message === "string"
  ) {
    return (
      error as {
        message: string;
      }
    ).message;
  }

  return fallback;
}
