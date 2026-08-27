import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // ============================================
    // CEK USER
    // ============================================

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError) {
      console.error(
        'Auth error:',
        authError
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal memeriksa autentikasi.',
        },
        { status: 401 }
      )
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Anda belum login.',
        },
        { status: 401 }
      )
    }

    // ============================================
    // AMBIL CONVERSATIONS
    // ============================================

    const {
      data,
      error,
    } = await supabase
      .from('chat_conversations')
      .select(
        `
          id,
          title,
          created_at,
          updated_at
        `
      )
      .eq(
        'pengguna_id',
        user.id
      )
      .order('updated_at', {
        ascending: false,
        nullsFirst: false,
      })

    if (error) {
      console.error(
        'Get conversations error:',
        error
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal mengambil riwayat chat.',
          error:
            error.message,
        },
        { status: 500 }
      )
    }

    console.log(
      'Chat conversations:',
      data
    )

    // ============================================
    // RESPONSE
    // ============================================

    return NextResponse.json({
      success: true,
      data: data || [],
    })
  } catch (error) {
    console.error(
      'Conversation API error:',
      error
    )

    return NextResponse.json(
      {
        success: false,
        message:
          'Terjadi kesalahan pada server.',
      },
      { status: 500 }
    )
  }
}