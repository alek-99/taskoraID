import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Ambil user yang sedang login
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError) {
      console.error('Auth error:', userError)

      return NextResponse.json(
        {
          success: false,
          message: 'Gagal mendapatkan user',
        },
        { status: 401 }
      )
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Belum login',
        },
        { status: 401 }
      )
    }

    // Ambil tugas milik user
    const { data, error } = await supabase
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
        is_active,
        created_at,
        updated_at,
        file_path,
        file_name,
        file_type,
        file_size
      `)
      .eq('pengguna_id', user.id)
      .eq('is_active', true)
      .order('deadline', {
        ascending: true,
        nullsFirst: false,
      })

    if (error) {
      console.error('Supabase tugas error:', error)

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data ?? [],
    })
  } catch (error) {
    console.error('GET /api/tugas error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan server',
      },
      { status: 500 }
    )
  }
}