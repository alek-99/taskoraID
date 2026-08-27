import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

type Props = {
  params: Promise<{
    id: string
  }>
}

export async function GET(
  request: Request,
  { params }: Props
) {
  try {
    const { id } = await params

    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 }
      )
    }

    const {
      data: conversation,
      error: conversationError,
    } =
      await supabase
        .from('chat_conversations')
        .select(
          'id, title, created_at, updated_at'
        )
        .eq('id', id)
        .eq('pengguna_id', user.id)
        .single()

    if (
      conversationError ||
      !conversation
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Percakapan tidak ditemukan.',
        },
        { status: 404 }
      )
    }

    const {
      data: messages,
      error: messagesError,
    } = await supabase
      .from('chat_messages')
      .select(
        'id, role, content, created_at'
      )
      .eq('conversation_id', id)
      .eq('pengguna_id', user.id)
      .order('created_at', {
        ascending: true,
      })

    if (messagesError) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal mengambil pesan.',
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      conversation,
      messages: messages || [],
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan server.',
      },
      { status: 500 }
    )
  }
}