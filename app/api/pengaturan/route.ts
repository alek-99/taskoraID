import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const DEFAULT_SETTINGS = {
  notifikasi_tugas_baru: true,
  notifikasi_deadline_mendekat: true,
  notifikasi_deadline_hari_ini: true,
  notifikasi_tugas_terlambat: true,
  notifikasi_tugas_selesai: true,

  push_notification: true,

  pengingat_deadline: '1_hari',

  // Master ON/OFF TaskDashboard
  tampilkan_tugas_dashboard: true,

  // Pengaturan tampilan dashboard
  tampilkan_deadline_dashboard: true,
  tampilkan_tugas_selesai: true,

  tema: 'system',
}

const ALLOWED_REMINDER_VALUES = [
  '3_hari',
  '2_hari',
  '1_hari',
  '12_jam',
  '6_jam',
  '3_jam',
  '1_jam',
]

const ALLOWED_THEMES = [
  'light',
  'dark',
  'system',
]

/**
 * GET
 *
 * Mengambil pengaturan pengguna yang sedang login.
 *
 * Jika belum memiliki pengaturan,
 * otomatis dibuat menggunakan nilai default.
 */
export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims()

    if (
      claimsError ||
      !claimsData?.claims?.sub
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

    const penggunaId =
      claimsData.claims.sub as string

    /**
     * Ambil pengaturan pengguna.
     */
    const {
      data: existingSettings,
      error: selectError,
    } = await supabase
      .from('pengaturan_pengguna')
      .select('*')
      .eq('pengguna_id', penggunaId)
      .maybeSingle()

    if (selectError) {
      console.error(
        'Gagal mengambil pengaturan:',
        selectError
      )

      return NextResponse.json(
        {
          success: false,
          message: selectError.message,
        },
        {
          status: 500,
        }
      )
    }

    /**
     * Jika sudah ada, langsung kembalikan.
     */
    if (existingSettings) {
      return NextResponse.json({
        success: true,
        data: existingSettings,
      })
    }

    /**
     * Jika belum ada, buat default.
     */
    const {
      data: createdSettings,
      error: insertError,
    } = await supabase
      .from('pengaturan_pengguna')
      .insert({
        pengguna_id: penggunaId,
        ...DEFAULT_SETTINGS,
      })
      .select('*')
      .single()

    /**
     * Jika duplicate key,
     * kemungkinan request lain sudah membuat data.
     */
    if (
      insertError?.code === '23505'
    ) {
      const {
        data: retrySettings,
        error: retryError,
      } = await supabase
        .from('pengaturan_pengguna')
        .select('*')
        .eq(
          'pengguna_id',
          penggunaId
        )
        .single()

      if (retryError) {
        console.error(
          'Gagal mengambil pengaturan setelah duplicate:',
          retryError
        )

        return NextResponse.json(
          {
            success: false,
            message:
              retryError.message,
          },
          {
            status: 500,
          }
        )
      }

      return NextResponse.json({
        success: true,
        data: retrySettings,
      })
    }

    /**
     * Error insert lainnya.
     */
    if (insertError) {
      console.error(
        'Gagal membuat pengaturan:',
        insertError
      )

      return NextResponse.json(
        {
          success: false,
          message: insertError.message,
        },
        {
          status: 500,
        }
      )
    }

    return NextResponse.json({
      success: true,
      data: createdSettings,
    })
  } catch (error) {
    console.error(
      'GET /api/pengaturan error:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      {
        status: 500,
      }
    )
  }
}

/**
 * POST
 *
 * Membuat pengaturan pengguna.
 */
export async function POST(
  request: Request
) {
  try {
    const supabase = await createClient()

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims()

    if (
      claimsError ||
      !claimsData?.claims?.sub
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

    const penggunaId =
      claimsData.claims.sub as string

    const body = await request.json()

    const settings = {
      pengguna_id: penggunaId,

      notifikasi_tugas_baru:
        body.notifikasi_tugas_baru ??
        DEFAULT_SETTINGS.notifikasi_tugas_baru,

      notifikasi_deadline_mendekat:
        body.notifikasi_deadline_mendekat ??
        DEFAULT_SETTINGS.notifikasi_deadline_mendekat,

      notifikasi_deadline_hari_ini:
        body.notifikasi_deadline_hari_ini ??
        DEFAULT_SETTINGS.notifikasi_deadline_hari_ini,

      notifikasi_tugas_terlambat:
        body.notifikasi_tugas_terlambat ??
        DEFAULT_SETTINGS.notifikasi_tugas_terlambat,

      notifikasi_tugas_selesai:
        body.notifikasi_tugas_selesai ??
        DEFAULT_SETTINGS.notifikasi_tugas_selesai,

      push_notification:
        body.push_notification ??
        DEFAULT_SETTINGS.push_notification,

      pengingat_deadline:
        body.pengingat_deadline ??
        DEFAULT_SETTINGS.pengingat_deadline,

      tampilkan_tugas_dashboard:
        body.tampilkan_tugas_dashboard ??
        DEFAULT_SETTINGS.tampilkan_tugas_dashboard,

      tampilkan_deadline_dashboard:
        body.tampilkan_deadline_dashboard ??
        DEFAULT_SETTINGS.tampilkan_deadline_dashboard,

      tampilkan_tugas_selesai:
        body.tampilkan_tugas_selesai ??
        DEFAULT_SETTINGS.tampilkan_tugas_selesai,

      tema:
        body.tema ??
        DEFAULT_SETTINGS.tema,
    }

    /**
     * Validasi reminder.
     */
    if (
      !ALLOWED_REMINDER_VALUES.includes(
        settings.pengingat_deadline
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Nilai pengingat deadline tidak valid',
        },
        {
          status: 400,
        }
      )
    }

    /**
     * Validasi tema.
     */
    if (
      !ALLOWED_THEMES.includes(
        settings.tema
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Tema tidak valid',
        },
        {
          status: 400,
        }
      )
    }

    const {
      data,
      error,
    } = await supabase
      .from('pengaturan_pengguna')
      .insert(settings)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          {
            success: false,
            message:
              'Pengaturan pengguna sudah tersedia',
          },
          {
            status: 409,
          }
        )
      }

      console.error(
        'Gagal membuat pengaturan:',
        error
      )

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: 500,
        }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message:
          'Pengaturan berhasil dibuat',
        data,
      },
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error(
      'POST /api/pengaturan error:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      {
        status: 500,
      }
    )
  }
}

/**
 * PATCH
 *
 * Mengubah sebagian pengaturan pengguna.
 */
export async function PATCH(
  request: Request
) {
  try {
    const supabase = await createClient()

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims()

    if (
      claimsError ||
      !claimsData?.claims?.sub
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

    const penggunaId =
      claimsData.claims.sub as string

    const body = await request.json()

    const updateData: Record<
      string,
      unknown
    > = {}

    /**
     * Semua field boolean.
     */
    const booleanFields = [
      'notifikasi_tugas_baru',
      'notifikasi_deadline_mendekat',
      'notifikasi_deadline_hari_ini',
      'notifikasi_tugas_terlambat',
      'notifikasi_tugas_selesai',

      'push_notification',

      // Master TaskDashboard
      'tampilkan_tugas_dashboard',

      // Tampilan dashboard
      'tampilkan_deadline_dashboard',
      'tampilkan_tugas_selesai',
    ]

    for (const field of booleanFields) {
      if (
        body[field] !== undefined
      ) {
        if (
          typeof body[field] !==
          'boolean'
        ) {
          return NextResponse.json(
            {
              success: false,
              message: `${field} harus berupa boolean`,
            },
            {
              status: 400,
            }
          )
        }

        updateData[field] =
          body[field]
      }
    }

    /**
     * Reminder deadline.
     */
    if (
      body.pengingat_deadline !==
      undefined
    ) {
      if (
        !ALLOWED_REMINDER_VALUES.includes(
          body.pengingat_deadline
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Nilai pengingat deadline tidak valid',
          },
          {
            status: 400,
          }
        )
      }

      updateData.pengingat_deadline =
        body.pengingat_deadline
    }

    /**
     * Tema.
     */
    if (
      body.tema !== undefined
    ) {
      if (
        !ALLOWED_THEMES.includes(
          body.tema
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Tema tidak valid',
          },
          {
            status: 400,
          }
        )
      }

      updateData.tema =
        body.tema
    }

    /**
     * Tidak ada data.
     */
    if (
      Object.keys(updateData).length ===
      0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Tidak ada pengaturan yang diubah',
        },
        {
          status: 400,
        }
      )
    }

    updateData.updated_at =
      new Date().toISOString()

    /**
     * Update.
     */
    const {
      data,
      error,
    } = await supabase
      .from('pengaturan_pengguna')
      .update(updateData)
      .eq(
        'pengguna_id',
        penggunaId
      )
      .select()
      .single()

    if (error) {
      console.error(
        'Gagal mengubah pengaturan:',
        error
      )

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: 500,
        }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        'Pengaturan berhasil diperbarui',
      data,
    })
  } catch (error) {
    console.error(
      'PATCH /api/pengaturan error:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      {
        status: 500,
      }
    )
  }
}

/**
 * DELETE
 */
export async function DELETE() {
  try {
    const supabase = await createClient()

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims()

    if (
      claimsError ||
      !claimsData?.claims?.sub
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

    const penggunaId =
      claimsData.claims.sub as string

    const {
      error,
    } = await supabase
      .from('pengaturan_pengguna')
      .delete()
      .eq(
        'pengguna_id',
        penggunaId
      )

    if (error) {
      console.error(
        'Gagal menghapus pengaturan:',
        error
      )

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: 500,
        }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        'Pengaturan berhasil dihapus',
    })
  } catch (error) {
    console.error(
      'DELETE /api/pengaturan error:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      {
        status: 500,
      }
    )
  }
}