import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  firebaseAdminMessaging,
} from '@/lib/firebase/admin'

export const dynamic = 'force-dynamic'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/**
 * =========================================================
 * DEFAULT PENGATURAN
 * =========================================================
 *
 * Digunakan apabila user belum mempunyai
 * record pengaturan_pengguna.
 */

const DEFAULT_SETTINGS = {
  notifikasi_tugas_baru: true,
  notifikasi_deadline_mendekat: true,
  notifikasi_deadline_hari_ini: true,
  notifikasi_tugas_terlambat: true,
  notifikasi_tugas_selesai: true,

  push_notification: true,

  pengingat_deadline: '1_hari',

  tampilkan_deadline_dashboard: true,
  tampilkan_tugas_selesai: true,

  tema: 'system',
}

/**
 * =========================================================
 * TIPE PENGATURAN
 * =========================================================
 */

type PengaturanPengguna = {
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

  tampilkan_deadline_dashboard: boolean
  tampilkan_tugas_selesai: boolean

  tema: 'light' | 'dark' | 'system'
}

/**
 * =========================================================
 * TIPE REMINDER
 * =========================================================
 */

const REMINDER_MILLISECONDS: Record<
  PengaturanPengguna['pengingat_deadline'],
  number
> = {
  '3_hari':
    3 * 24 * 60 * 60 * 1000,

  '2_hari':
    2 * 24 * 60 * 60 * 1000,

  '1_hari':
    1 * 24 * 60 * 60 * 1000,

  '12_jam':
    12 * 60 * 60 * 1000,

  '6_jam':
    6 * 60 * 60 * 1000,

  '3_jam':
    3 * 60 * 60 * 1000,

  '1_jam':
    1 * 60 * 60 * 1000,
}

/**
 * =========================================================
 * FORMAT SISA WAKTU
 * =========================================================
 */

function formatRemaining(
  milliseconds: number
) {
  const totalMinutes = Math.max(
    0,
    Math.floor(
      milliseconds / 60000
    )
  )

  const days = Math.floor(
    totalMinutes / 1440
  )

  const hours = Math.floor(
    (totalMinutes % 1440) / 60
  )

  const minutes =
    totalMinutes % 60

  if (days > 0) {
    return `${days} hari ${hours} jam`
  }

  if (hours > 0) {
    return `${hours} jam ${minutes} menit`
  }

  return `${minutes} menit`
}

/**
 * =========================================================
 * CEK HARI YANG SAMA BERDASARKAN WIB
 * =========================================================
 */

function isTodayWIB(
  deadline: Date,
  now: Date
) {
  const formatter =
    new Intl.DateTimeFormat(
      'en-CA',
      {
        timeZone:
          'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }
    )

  return (
    formatter.format(deadline) ===
    formatter.format(now)
  )
}

/**
 * =========================================================
 * GET CONTENT NOTIFIKASI
 * =========================================================
 */

function getNotificationContent(
  type: string,
  judul: string,
  remaining: number
) {
  const waktu =
    formatRemaining(remaining)

  switch (type) {
    case 'deadline_mendekat':
      return {
        judul: 'Deadline Mendekat',
        pesan: `Tugas "${judul}" memiliki deadline dalam ${waktu}.`,
      }

    case 'deadline_hari_ini':
      return {
        judul: 'Deadline Hari Ini',
        pesan: `Tugas "${judul}" harus segera diselesaikan karena deadline hari ini.`,
      }

    case 'deadline_terlambat':
      return {
        judul: 'Tugas Terlambat',
        pesan: `Deadline tugas "${judul}" sudah terlewat.`,
      }

    default:
      return {
        judul: 'Pengingat Tugas',
        pesan: `Tugas "${judul}" memiliki deadline dalam ${waktu}.`,
      }
  }
}

/**
 * =========================================================
 * CEK APAKAH SUDAH MASUK WAKTU REMINDER
 * =========================================================
 *
 * Contoh:
 *
 * User memilih 1_hari
 *
 * Deadline:
 * besok 13:00
 *
 * Sekarang:
 * hari ini 12:00
 *
 * remaining = 25 jam
 *
 * Belum waktunya.
 *
 * Ketika remaining <= 24 jam:
 * → kirim deadline_mendekat
 */

function isReminderReached(
  remaining: number,
  reminder:
    PengaturanPengguna['pengingat_deadline']
) {
  const threshold =
    REMINDER_MILLISECONDS[
      reminder
    ]

  return (
    remaining > 0 &&
    remaining <= threshold
  )
}

/**
 * =========================================================
 * MAIN POST
 * =========================================================
 */

export async function POST(
  request: Request
) {
  try {
    /**
     * =====================================================
     * SECURITY CRON
     * =====================================================
     */

    const cronSecret =
      request.headers.get(
        'x-cron-secret'
      )

    if (
      !cronSecret ||
      cronSecret !==
        process.env.CRON_SECRET
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        {
          status: 401,
        }
      )
    }

    const now = new Date()

    /**
     * =====================================================
     * AMBIL TUGAS MAKSIMAL 3 HARI KE DEPAN
     * =====================================================
     *
     * 3 hari adalah pilihan reminder terbesar.
     */

    const maxDeadline =
      new Date(
        now.getTime() +
          3 *
            24 *
            60 *
            60 *
            1000
      )

    /**
     * =====================================================
     * AMBIL TUGAS
     * =====================================================
     */

    const {
      data: tugas,
      error: tugasError,
    } = await supabaseAdmin
      .from('tugas')
      .select(`
        id,
        pengguna_id,
        mata_kuliah_id,
        judul,
        deskripsi,
        status,
        prioritas,
        deadline,
        catatan,
        is_active
      `)
      .eq(
        'is_active',
        true
      )
      .neq(
        'status',
        'selesai'
      )
      .not(
        'deadline',
        'is',
        null
      )
      .lte(
        'deadline',
        maxDeadline.toISOString()
      )

    if (tugasError) {
      console.error(
        'Gagal mengambil tugas:',
        tugasError
      )

      throw tugasError
    }

    /**
     * =====================================================
     * STATISTIK
     * =====================================================
     */

    let notificationsCreated = 0
    let notificationsSkipped = 0
    let notificationsFailed = 0

    const tasksChecked =
      tugas?.length ?? 0

    /**
     * =====================================================
     * CACHE PENGATURAN USER
     * =====================================================
     *
     * Supaya tidak query pengaturan berkali-kali
     * untuk user yang sama.
     */

    const settingsCache =
      new Map<
        string,
        PengaturanPengguna
      >()

    /**
     * =====================================================
     * LOOP TUGAS
     * =====================================================
     */

    for (
      const task of tugas ?? []
    ) {
      if (!task.deadline) {
        continue
      }

      /**
       * ===================================================
       * CEK STATUS TERBARU
       * ===================================================
       *
       * Sangat penting.
       *
       * Misalnya:
       *
       * Cron mengambil tugas jam 12:00
       * User menyelesaikan tugas jam 12:01
       * Cron memproses tugas jam 12:02
       *
       * Maka tugas tidak boleh dikirim notifikasi.
       */

      const {
        data: latestTask,
        error:
          latestTaskError,
      } = await supabaseAdmin
        .from('tugas')
        .select(`
          status,
          is_active,
          deadline
        `)
        .eq(
          'id',
          task.id
        )
        .maybeSingle()

      if (latestTaskError) {
        console.error(
          `Gagal mengecek status terbaru tugas ${task.id}:`,
          latestTaskError
        )

        notificationsFailed++
        continue
      }

      /**
       * Tugas sudah dihapus
       */

      if (!latestTask) {
        notificationsSkipped++
        continue
      }

      /**
       * Tugas sudah tidak aktif
       */

      if (!latestTask.is_active) {
        notificationsSkipped++
        continue
      }

      /**
       * TUGAS SUDAH SELESAI
       *
       * Jangan kirim apapun.
       */

      if (
        latestTask.status ===
        'selesai'
      ) {
        console.log(
          `Skip: tugas ${task.id} sudah selesai`
        )

        notificationsSkipped++
        continue
      }

      /**
       * Gunakan deadline terbaru
       */

      const deadline =
        new Date(
          latestTask.deadline ??
            task.deadline
        )

      const remaining =
        deadline.getTime() -
        now.getTime()

      /**
       * ===================================================
       * AMBIL PENGATURAN USER
       * ===================================================
       */

      let settings =
        settingsCache.get(
          task.pengguna_id
        )

      if (!settings) {
        const {
          data:
            userSettings,
          error:
            settingsError,
        } = await supabaseAdmin
          .from(
            'pengaturan_pengguna'
          )
          .select(`
            pengguna_id,

            notifikasi_tugas_baru,
            notifikasi_deadline_mendekat,
            notifikasi_deadline_hari_ini,
            notifikasi_tugas_terlambat,
            notifikasi_tugas_selesai,

            push_notification,

            pengingat_deadline,

            tampilkan_deadline_dashboard,
            tampilkan_tugas_selesai,

            tema
          `)
          .eq(
            'pengguna_id',
            task.pengguna_id
          )
          .maybeSingle()

        if (settingsError) {
          console.error(
            `Gagal mengambil pengaturan user ${task.pengguna_id}:`,
            settingsError
          )

          notificationsFailed++
          continue
        }

        /**
         * Jika user belum mempunyai setting,
         * gunakan default.
         */

        settings =
          userSettings ??
          ({
            pengguna_id:
              task.pengguna_id,
            ...DEFAULT_SETTINGS,
          } as PengaturanPengguna)

        settingsCache.set(
          task.pengguna_id,
          settings
        )
      }

      /**
       * ===================================================
       * PUSH NOTIFICATION OFF
       * ===================================================
       *
       * Jika user mematikan push notification,
       * jangan kirim FCM.
       */

      if (
        !settings.push_notification
      ) {
        console.log(
          `Push notification OFF untuk user ${task.pengguna_id}`
        )

        notificationsSkipped++
        continue
      }

      /**
       * ===================================================
       * TENTUKAN TIPE NOTIFIKASI
       * ===================================================
       */

      let notificationType:
        | 'deadline_mendekat'
        | 'deadline_hari_ini'
        | 'deadline_terlambat'
        | null = null

      /**
       * ================================================
       * 1. DEADLINE SUDAH TERLAMBAT
       * ================================================
       */

      if (remaining <= 0) {
        if (
          settings.notifikasi_tugas_terlambat
        ) {
          notificationType =
            'deadline_terlambat'
        }
      }

      /**
       * ================================================
       * 2. DEADLINE HARI INI
       * ================================================
       */

      else if (
        isTodayWIB(
          deadline,
          now
        )
      ) {
        if (
          settings.notifikasi_deadline_hari_ini
        ) {
          notificationType =
            'deadline_hari_ini'
        }
      }

      /**
       * ================================================
       * 3. DEADLINE MENDEKAT
       * ================================================
       */

      else if (
        settings.notifikasi_deadline_mendekat &&
        isReminderReached(
          remaining,
          settings.pengingat_deadline
        )
      ) {
        notificationType =
          'deadline_mendekat'
      }

      /**
       * Tidak ada notifikasi
       */

      if (!notificationType) {
        notificationsSkipped++
        continue
      }

      /**
       * ===================================================
       * DEDUPE KEY
       * ===================================================
       *
       * Satu tugas + satu tipe notifikasi
       * hanya dikirim satu kali.
       */

      const dedupeKey =
        `${task.id}:${notificationType}`

      /**
       * ===================================================
       * CEK APAKAH SUDAH PERNAH DIKIRIM
       * ===================================================
       */

      const {
        data: existing,
        error:
          existingError,
      } = await supabaseAdmin
        .from('notifikasi')
        .select(
          'id, sent_at'
        )
        .eq(
          'dedupe_key',
          dedupeKey
        )
        .maybeSingle()

      if (existingError) {
        console.error(
          'Gagal mengecek notifikasi:',
          existingError
        )

        notificationsFailed++
        continue
      }

      /**
       * Sudah pernah dikirim.
       */

      if (
        existing?.sent_at
      ) {
        notificationsSkipped++
        continue
      }

      /**
       * ===================================================
       * AMBIL FCM TOKEN
       * ===================================================
       */

      const {
        data: tokens,
        error:
          tokensError,
      } = await supabaseAdmin
        .from('fcm_tokens')
        .select(`
          id,
          token,
          device_id,
          device_name,
          platform
        `)
        .eq(
          'pengguna_id',
          task.pengguna_id
        )
        .eq(
          'is_active',
          true
        )

      if (tokensError) {
        console.error(
          'Gagal mengambil FCM token:',
          tokensError
        )

        notificationsFailed++
        continue
      }

      /**
       * User tidak mempunyai device.
       */

      if (
        !tokens ||
        tokens.length === 0
      ) {
        console.log(
          `User ${task.pengguna_id} tidak memiliki FCM token`
        )

        notificationsSkipped++
        continue
      }

      /**
       * ===================================================
       * CONTENT
       * ===================================================
       */

      const content =
        getNotificationContent(
          notificationType,
          task.judul,
          remaining
        )

      /**
       * ===================================================
       * DATA FCM
       * ===================================================
       */

      const fcmData = {
        tugas_id:
          task.id,

        pengguna_id:
          task.pengguna_id,

        tipe:
          notificationType,

        title:
          content.judul,

        body:
          content.pesan,

        deadline:
          task.deadline,

        prioritas:
          task.prioritas,

        status:
          task.status,

        url:
          `/dashboard/tugas/${task.id}`,
      }

      /**
       * ===================================================
       * KIRIM KE SEMUA DEVICE
       * ===================================================
       */

      let successfulSends = 0

      for (
        const tokenData of tokens
      ) {
        try {
          await firebaseAdminMessaging.send(
            {
              token:
                tokenData.token,

              notification: {
                title:
                  content.judul,

                body:
                  content.pesan,
              },

              data:
                Object.fromEntries(
                  Object.entries(
                    fcmData
                  ).map(
                    ([
                      key,
                      value,
                    ]) => [
                      key,
                      String(value),
                    ]
                  )
                ),

              webpush: {
                fcmOptions: {
                  link:
                    `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/tugas/${task.id}`,
                },
              },
            }
          )

          successfulSends++

          /**
           * Update penggunaan token
           */

          await supabaseAdmin
            .from('fcm_tokens')
            .update({
              last_used_at:
                new Date().toISOString(),
            })
            .eq(
              'id',
              tokenData.id
            )
        } catch (
          sendError: unknown
        ) {
          console.error(
            `FCM gagal untuk token ${tokenData.id}:`,
            sendError
          )

          const errorCode =
            typeof sendError === 'object' && sendError !== null && 'code' in sendError
              ? (sendError as { code?: string }).code
              : undefined

          /**
           * Token sudah invalid.
           */

          if (
            errorCode ===
              'messaging/registration-token-not-registered' ||
            errorCode ===
              'messaging/invalid-registration-token'
          ) {
            await supabaseAdmin
              .from('fcm_tokens')
              .update({
                is_active:
                  false,
              })
              .eq(
                'id',
                tokenData.id
              )
          }
        }
      }

      /**
       * ===================================================
       * SIMPAN NOTIFIKASI
       * ===================================================
       */

      if (
        successfulSends > 0
      ) {
        const {
          error:
            insertError,
        } = await supabaseAdmin
          .from('notifikasi')
          .insert({
            pengguna_id:
              task.pengguna_id,

            tugas_id:
              task.id,

            tipe:
              notificationType,

            judul:
              content.judul,

            pesan:
              content.pesan,

            data:
              fcmData,

            is_read:
              false,

            sent_at:
              new Date().toISOString(),

            dedupe_key:
              dedupeKey,
          })

        /**
         * Duplicate tidak dianggap
         * sebagai error fatal.
         */

        if (
          insertError
        ) {
          if (
            insertError.code ===
            '23505'
          ) {
            notificationsSkipped++
            continue
          }

          console.error(
            'Gagal menyimpan notifikasi:',
            insertError
          )

          notificationsFailed++
          continue
        }

        notificationsCreated++
      } else {
        console.log(
          `Tidak ada device yang berhasil menerima FCM untuk tugas ${task.id}`
        )

        notificationsFailed++
      }
    }

    /**
     * =====================================================
     * RESPONSE
     * =====================================================
     */

    return NextResponse.json({
      success: true,

      message:
        'Deadline berhasil diperiksa',

      tasksChecked,

      notificationsCreated,

      notificationsSkipped,

      notificationsFailed,

      checkedAt:
        now.toISOString(),
    })
  } catch (error) {
    console.error(
      'Deadline notification error:',
      error
    )

    return NextResponse.json(
      {
        success: false,

        message:
          'Gagal memproses deadline',

        error:
          error instanceof Error
            ? error.message
            : 'Unknown error',
      },
      {
        status: 500,
      }
    )
  }
}