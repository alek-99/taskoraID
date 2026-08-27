import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const DAILY_TOKEN_LIMIT = Number(
  process.env.AI_DAILY_TOKEN_LIMIT || 10000
)

export async function GET() {
  try {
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

    const today = new Date()
      .toISOString()
      .split('T')[0]

    const { data, error } =
      await supabase
        .from('ai_usage_daily')
        .select(
          'total_tokens, prompt_tokens, completion_tokens, request_count'
        )
        .eq('pengguna_id', user.id)
        .eq('usage_date', today)
        .maybeSingle()

    if (error) {
      console.error(error)

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal mengambil penggunaan token.',
        },
        { status: 500 }
      )
    }

    const used = data?.total_tokens || 0

    return NextResponse.json({
      success: true,

      usage: {
        used,

        limit:
          DAILY_TOKEN_LIMIT,

        remaining: Math.max(
          0,
          DAILY_TOKEN_LIMIT - used
        ),

        percentage: Math.min(
          100,
          Math.round(
            (used /
              DAILY_TOKEN_LIMIT) *
              100
          )
        ),

        promptTokens:
          data?.prompt_tokens || 0,

        completionTokens:
          data?.completion_tokens || 0,

        requestCount:
          data?.request_count || 0,
      },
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