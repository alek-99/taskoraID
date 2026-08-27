'use client'

import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  Bell,
  BellRing,
  CalendarClock,
  Check,
  ChevronDown,
  Eye,
  Loader2,
  RefreshCw,
  Settings2,
  Volume2,
} from 'lucide-react'

/* =========================================================
   TYPES
========================================================= */

type Pengaturan = {
  id: string
  pengguna_id: string

  notifikasi_tugas_baru: boolean
  notifikasi_deadline_mendekat: boolean
  notifikasi_deadline_hari_ini: boolean
  notifikasi_tugas_terlambat: boolean
  notifikasi_tugas_selesai: boolean

  push_notification: boolean

  pengingat_deadline:
    | '3_hari'
    | '2_hari'
    | '1_hari'
    | '12_jam'
    | '6_jam'
    | '3_jam'
    | '1_jam'

  tampilkan_tugas_dashboard: boolean
}

/* =========================================================
   REMINDER OPTIONS
========================================================= */

const reminderOptions = [
  {
    value: '3_hari',
    label: '3 hari sebelum deadline',
  },
  {
    value: '2_hari',
    label: '2 hari sebelum deadline',
  },
  {
    value: '1_hari',
    label: '1 hari sebelum deadline',
  },
  {
    value: '12_jam',
    label: '12 jam sebelum deadline',
  },
  {
    value: '6_jam',
    label: '6 jam sebelum deadline',
  },
  {
    value: '3_jam',
    label: '3 jam sebelum deadline',
  },
  {
    value: '1_jam',
    label: '1 jam sebelum deadline',
  },
]

/* =========================================================
   NOTIFICATION ITEMS
========================================================= */

const notificationItems = [
  {
    key: 'notifikasi_tugas_baru' as const,
    title: 'Tugas baru',
    description:
      'Dapatkan notifikasi ketika tugas baru ditambahkan.',
    icon: Bell,
  },

  {
    key: 'notifikasi_deadline_mendekat' as const,
    title: 'Deadline mendekat',
    description:
      'Ingatkan ketika deadline tugas sudah semakin dekat.',
    icon: CalendarClock,
  },

  {
    key: 'notifikasi_deadline_hari_ini' as const,
    title: 'Deadline hari ini',
    description:
      'Dapatkan pengingat ketika tugas memiliki deadline hari ini.',
    icon: BellRing,
  },

  {
    key: 'notifikasi_tugas_terlambat' as const,
    title: 'Tugas terlambat',
    description:
      'Berikan notifikasi ketika deadline tugas sudah terlewati.',
    icon: Volume2,
  },

  {
    key: 'notifikasi_tugas_selesai' as const,
    title: 'Tugas selesai',
    description:
      'Tampilkan notifikasi ketika tugas berhasil diselesaikan.',
    icon: Check,
  },
]

/* =========================================================
   PAGE
========================================================= */

export default function SettingsPage() {
  /* =======================================================
     STATE
  ======================================================= */

  const [settings, setSettings] =
    useState<Pengaturan | null>(null)

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState<string | null>(null)

  const [error, setError] =
    useState<string | null>(null)

  const [success, setSuccess] =
    useState<string | null>(null)

  /* =======================================================
     LOAD SETTINGS
  ======================================================= */

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        '/api/pengaturan',
        {
          method: 'GET',
          cache: 'no-store',
        }
      )

      const result = await response.json()

      if (
        !response.ok ||
        !result.success
      ) {
        throw new Error(
          result.message ||
            'Gagal mengambil pengaturan.'
        )
      }

      setSettings(
        result.data as Pengaturan
      )
    } catch (err) {
      console.error(
        'Gagal mengambil pengaturan:',
        err
      )

      setError(
        err instanceof Error
          ? err.message
          : 'Gagal mengambil pengaturan.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  /* =======================================================
     UPDATE SETTING
  ======================================================= */

  async function updateSetting(
    field: keyof Pengaturan,
    value: unknown
  ) {
    if (!settings) return

    const previousValue =
      settings[field]

    /* Optimistic update */
    setSettings((current) =>
      current
        ? {
            ...current,
            [field]: value,
          }
        : current
    )

    setSaving(field)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(
        '/api/pengaturan',
        {
          method: 'PATCH',
          headers: {
            'Content-Type':
              'application/json',
          },
          body: JSON.stringify({
            [field]: value,
          }),
        }
      )

      const result =
        await response.json()

      if (
        !response.ok ||
        !result.success
      ) {
        throw new Error(
          result.message ||
            'Gagal menyimpan pengaturan.'
        )
      }

      setSettings(
        result.data as Pengaturan
      )

      setSuccess(
        'Pengaturan berhasil disimpan.'
      )

      window.setTimeout(() => {
        setSuccess(null)
      }, 2000)
    } catch (err) {
      console.error(
        'Gagal menyimpan pengaturan:',
        err
      )

      /* Rollback */
      setSettings((current) =>
        current
          ? {
              ...current,
              [field]: previousValue,
            }
          : current
      )

      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan.'
      )
    } finally {
      setSaving(null)
    }
  }

  /* =======================================================
     TOGGLE SETTING
  ======================================================= */

  function toggleSetting(
    field: keyof Pengaturan
  ) {
    if (!settings) return

    const currentValue =
      settings[field]

    if (
      typeof currentValue !==
      'boolean'
    ) {
      return
    }

    updateSetting(
      field,
      !currentValue
    )
  }

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <main
        className="
          min-h-screen
          bg-slate-50
          px-4
          py-6
          sm:px-6
          lg:px-8
          dark:bg-slate-950
        "
      >
        <div
          className="
            mx-auto
            max-w-3xl
            animate-pulse
          "
        >
          {/* Header skeleton */}

          <div
            className="
              mb-7
              flex
              items-start
              gap-4
            "
          >
            <div
              className="
                h-11
                w-11
                shrink-0
                rounded-xl
                bg-slate-200
                dark:bg-slate-800
              "
            />

            <div className="space-y-2">
              <div
                className="
                  h-6
                  w-48
                  rounded-md
                  bg-slate-200
                  dark:bg-slate-800
                "
              />

              <div
                className="
                  h-4
                  w-72
                  rounded-md
                  bg-slate-200
                  dark:bg-slate-800
                "
              />
            </div>
          </div>

          {/* Skeleton sections */}

          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="
                  mb-5
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  dark:border-slate-800
                  dark:bg-slate-900
                "
              >
                <div
                  className="
                    border-b
                    border-slate-100
                    px-5
                    py-4
                    dark:border-slate-800
                  "
                >
                  <div
                    className="
                      h-5
                      w-40
                      rounded
                      bg-slate-200
                      dark:bg-slate-800
                    "
                  />
                </div>

                <div className="space-y-4 p-5">
                  {[1, 2, 3].map(
                    (row) => (
                      <div
                        key={row}
                        className="
                          flex
                          items-center
                          justify-between
                        "
                      >
                        <div className="space-y-2">
                          <div
                            className="
                              h-4
                              w-36
                              rounded
                              bg-slate-200
                              dark:bg-slate-800
                            "
                          />

                          <div
                            className="
                              h-3
                              w-56
                              rounded
                              bg-slate-200
                              dark:bg-slate-800
                            "
                          />
                        </div>

                        <div
                          className="
                            h-6
                            w-11
                            rounded-full
                            bg-slate-200
                            dark:bg-slate-800
                          "
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            )
          )}
        </div>
      </main>
    )
  }

  /* =======================================================
     ERROR / NO DATA
  ======================================================= */

  if (!settings) {
    return (
      <main
        className="
          min-h-screen
          bg-slate-50
          px-4
          py-6
          dark:bg-slate-950
        "
      >
        <div
          className="
            mx-auto
            max-w-3xl
          "
        >
          <div
            className="
              rounded-2xl
              border
              border-red-200
              bg-white
              p-6
              text-center
              shadow-sm
              dark:border-red-900/50
              dark:bg-slate-900
            "
          >
            <div
              className="
                mx-auto
                mb-4
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-full
                bg-red-50
                text-red-600
                dark:bg-red-950/40
                dark:text-red-400
              "
            >
              <Settings2 className="h-5 w-5" />
            </div>

            <h2
              className="
                text-base
                font-semibold
                text-slate-900
                dark:text-white
              "
            >
              Pengaturan tidak tersedia
            </h2>

            <p
              className="
                mt-1
                text-sm
                text-red-600
                dark:text-red-400
              "
            >
              {error ||
                'Gagal mengambil data pengaturan.'}
            </p>

            <button
              type="button"
              onClick={loadSettings}
              className="
                mt-5
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-slate-900
                px-4
                py-2.5
                text-sm
                font-medium
                text-white
                transition
                hover:bg-slate-800
                dark:bg-white
                dark:text-slate-900
                dark:hover:bg-slate-200
              "
            >
              <RefreshCw className="h-4 w-4" />

              Coba lagi
            </button>
          </div>
        </div>
      </main>
    )
  }

  /* =======================================================
     MAIN
  ======================================================= */

  return (
    <main
      className="
        min-h-screen
        bg-slate-50
        px-4
        py-6
        sm:px-6
        lg:px-8
        dark:bg-slate-950
      "
    >
      <div
        className="
          mx-auto
          max-w-3xl
        "
      >
        {/* =================================================
            HEADER
        ================================================== */}

        <header className="mb-7">
          <div
            className="
              flex
              items-start
              gap-4
            "
          >
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-slate-900
                text-white
                shadow-sm
                dark:bg-white
                dark:text-slate-900
              "
            >
              <Settings2 className="h-5 w-5" />
            </div>

            <div>
              <h1
                className="
                  text-2xl
                  font-bold
                  tracking-tight
                  text-slate-900
                  dark:text-white
                "
              >
                Pengaturan Sistem
              </h1>

              <p
                className="
                  mt-1
                  text-sm
                  leading-6
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Kelola preferensi
                notifikasi, pengingat
                tugas, dan tampilan
                dashboard.
              </p>
            </div>
          </div>
        </header>

        {/* =================================================
            FEEDBACK
        ================================================== */}

        {(error || success) && (
          <div
            className={`
              mb-5
              flex
              items-center
              justify-between
              rounded-xl
              border
              px-4
              py-3
              text-sm

              ${
                error
                  ? `
                    border-red-200
                    bg-red-50
                    text-red-700
                    dark:border-red-900/50
                    dark:bg-red-950/30
                    dark:text-red-400
                  `
                  : `
                    border-emerald-200
                    bg-emerald-50
                    text-emerald-700
                    dark:border-emerald-900/50
                    dark:bg-emerald-950/30
                    dark:text-emerald-400
                  `
              }
            `}
          >
            <span>
              {error || success}
            </span>

            {error && (
              <button
                type="button"
                onClick={() =>
                  setError(null)
                }
                className="
                  ml-4
                  text-xs
                  font-medium
                  underline
                  underline-offset-2
                "
              >
                Tutup
              </button>
            )}
          </div>
        )}

        <div className="space-y-5">
          {/* =================================================
              NOTIFIKASI TUGAS
          ================================================== */}

          <section
            className="
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                border-b
                border-slate-100
                px-5
                py-4
                dark:border-slate-800
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    bg-slate-100
                    text-slate-700
                    dark:bg-slate-800
                    dark:text-slate-200
                  "
                >
                  <Bell className="h-4 w-4" />
                </div>

                <div>
                  <h2
                    className="
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    Notifikasi Tugas
                  </h2>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Pilih jenis aktivitas
                    tugas yang ingin
                    diberitahukan.
                  </p>
                </div>
              </div>
            </div>

            <div
              className="
                divide-y
                divide-slate-100
                dark:divide-slate-800
              "
            >
              {notificationItems.map(
                (item) => {
                  const Icon =
                    item.icon

                  const enabled =
                    settings[item.key]

                  return (
                    <div
                      key={item.key}
                      className="
                        flex
                        items-center
                        justify-between
                        gap-4
                        px-5
                        py-4
                      "
                    >
                      <div
                        className="
                          flex
                          min-w-0
                          items-center
                          gap-3
                        "
                      >
                        <div
                          className="
                            hidden
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            bg-slate-50
                            text-slate-500
                            sm:flex
                            dark:bg-slate-800/70
                            dark:text-slate-400
                          "
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div
                          className="
                            min-w-0
                          "
                        >
                          <p
                            className="
                              text-sm
                              font-medium
                              text-slate-800
                              dark:text-slate-100
                            "
                          >
                            {item.title}
                          </p>

                          <p
                            className="
                              mt-0.5
                              text-xs
                              leading-5
                              text-slate-500
                              dark:text-slate-400
                            "
                          >
                            {
                              item.description
                            }
                          </p>
                        </div>
                      </div>

                      <Toggle
                        checked={enabled}
                        loading={
                          saving ===
                          item.key
                        }
                        onClick={() =>
                          toggleSetting(
                            item.key
                          )
                        }
                      />
                    </div>
                  )
                }
              )}
            </div>
          </section>

          {/* =================================================
              PUSH NOTIFICATION
          ================================================== */}

          <section
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                px-5
                py-5
              "
            >
              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-slate-100
                    text-slate-700
                    dark:bg-slate-800
                    dark:text-slate-200
                  "
                >
                  <BellRing className="h-5 w-5" />
                </div>

                <div>
                  <h2
                    className="
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    Push Notification
                  </h2>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Izinkan aplikasi
                    mengirim notifikasi
                    ke perangkat Anda.
                  </p>
                </div>
              </div>

              <Toggle
                checked={
                  settings.push_notification
                }
                loading={
                  saving ===
                  'push_notification'
                }
                onClick={() =>
                  toggleSetting(
                    'push_notification'
                  )
                }
              />
            </div>
          </section>

          {/* =================================================
              PENGINGAT DEADLINE
          ================================================== */}

          <section
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                border-b
                border-slate-100
                px-5
                py-4
                dark:border-slate-800
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    bg-slate-100
                    text-slate-700
                    dark:bg-slate-800
                    dark:text-slate-200
                  "
                >
                  <CalendarClock className="h-4 w-4" />
                </div>

                <div>
                  <h2
                    className="
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    Pengingat Deadline
                  </h2>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Tentukan kapan
                    pengingat deadline
                    dikirim.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-5">
              <label
                htmlFor="deadline-reminder"
                className="
                  mb-2
                  block
                  text-sm
                  font-medium
                  text-slate-700
                  dark:text-slate-200
                "
              >
                Ingatkan saya
              </label>

              <div className="relative">
                <select
                  id="deadline-reminder"
                  value={
                    settings.pengingat_deadline
                  }
                  disabled={
                    saving ===
                    'pengingat_deadline'
                  }
                  onChange={(event) =>
                    updateSetting(
                      'pengingat_deadline',
                      event.target.value
                    )
                  }
                  className="
                    w-full
                    appearance-none
                    rounded-xl
                    border
                    border-slate-200
                    bg-slate-50
                    px-4
                    py-3
                    pr-10
                    text-sm
                    text-slate-700
                    outline-none
                    transition

                    focus:border-slate-400
                    focus:ring-2
                    focus:ring-slate-200

                    disabled:cursor-not-allowed
                    disabled:opacity-60

                    dark:border-slate-700
                    dark:bg-slate-800
                    dark:text-slate-200
                    dark:focus:border-slate-500
                    dark:focus:ring-slate-700
                  "
                >
                  {reminderOptions.map(
                    (option) => (
                      <option
                        key={
                          option.value
                        }
                        value={
                          option.value
                        }
                      >
                        {option.label}
                      </option>
                    )
                  )}
                </select>

                {saving ===
                'pengingat_deadline' ? (
                  <Loader2
                    className="
                      pointer-events-none
                      absolute
                      right-3
                      top-1/2
                      h-4
                      w-4
                      -translate-y-1/2
                      animate-spin
                      text-slate-400
                    "
                  />
                ) : (
                  <ChevronDown
                    className="
                      pointer-events-none
                      absolute
                      right-3
                      top-1/2
                      h-4
                      w-4
                      -translate-y-1/2
                      text-slate-400
                    "
                  />
                )}
              </div>
            </div>
          </section>

          {/* =================================================
              DASHBOARD
          ================================================== */}

          <section
            className="
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                border-b
                border-slate-100
                px-5
                py-4
                dark:border-slate-800
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    bg-slate-100
                    text-slate-700
                    dark:bg-slate-800
                    dark:text-slate-200
                  "
                >
                  <Eye className="h-4 w-4" />
                </div>

                <div>
                  <h2
                    className="
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    Dashboard
                  </h2>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Atur informasi yang
                    ditampilkan pada
                    dashboard.
                  </p>
                </div>
              </div>
            </div>

            <div
              className="
                divide-y
                divide-slate-100
                dark:divide-slate-800
              "
            >
              <SettingRow
                title="Tampilkan tugas pada dashboard"
                description="Menampilkan ringkasan statistik dan deadline tugas pada dashboard."
                checked={
                  settings.tampilkan_tugas_dashboard
                }
                loading={
                  saving ===
                  'tampilkan_tugas_dashboard'
                }
                onClick={() =>
                  toggleSetting(
                    'tampilkan_tugas_dashboard'
                  )
                }
              />
            </div>
          </section>

          {/* =================================================
              FOOTER
          ================================================== */}

          <div
            className="
              flex
              items-center
              justify-center
              gap-2
              py-3
              text-xs
              text-slate-400
              dark:text-slate-500
            "
          >
            <Check className="h-3.5 w-3.5" />

            Perubahan disimpan otomatis
          </div>
        </div>
      </div>
    </main>
  )
}

/* =========================================================
   TOGGLE
========================================================= */

interface ToggleProps {
  checked: boolean
  loading?: boolean
  onClick: () => void
}

function Toggle({
  checked,
  loading = false,
  onClick,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={loading}
      onClick={onClick}
      className={`
        relative
        inline-flex
        h-6
        w-11
        shrink-0
        cursor-pointer
        items-center
        rounded-full
        p-0.5
        transition-all
        duration-200

        focus:outline-none
        focus:ring-2
        focus:ring-slate-300
        focus:ring-offset-2

        disabled:cursor-not-allowed
        disabled:opacity-60

        dark:focus:ring-slate-700
        dark:focus:ring-offset-slate-900

        ${
          checked
            ? `
              bg-slate-900
              dark:bg-white
            `
            : `
              bg-slate-200
              dark:bg-slate-700
            `
        }
      `}
    >
      {loading ? (
        <Loader2
          className={`
            absolute
            left-1/2
            top-1/2
            h-3.5
            w-3.5
            -translate-x-1/2
            -translate-y-1/2
            animate-spin

            ${
              checked
                ? `
                  text-white
                  dark:text-slate-900
                `
                : `
                  text-slate-500
                  dark:text-slate-300
                `
            }
          `}
        />
      ) : (
        <span
          className={`
            block
            h-5
            w-5
            rounded-full
            bg-white
            shadow-sm
            transition-transform
            duration-200

            ${
              checked
                ? 'translate-x-5'
                : 'translate-x-0'
            }
          `}
        />
      )}
    </button>
  )
}

/* =========================================================
   SETTING ROW
========================================================= */

interface SettingRowProps {
  title: string
  description: string
  checked: boolean
  loading?: boolean
  onClick: () => void
}

function SettingRow({
  title,
  description,
  checked,
  loading = false,
  onClick,
}: SettingRowProps) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
        px-5
        py-4
      "
    >
      <div className="min-w-0">
        <p
          className="
            text-sm
            font-medium
            text-slate-800
            dark:text-slate-100
          "
        >
          {title}
        </p>

        <p
          className="
            mt-0.5
            text-xs
            leading-5
            text-slate-500
            dark:text-slate-400
          "
        >
          {description}
        </p>
      </div>

      <Toggle
        checked={checked}
        loading={loading}
        onClick={onClick}
      />
    </div>
  )
}