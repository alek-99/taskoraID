import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims()

    if (claimsError || !claimsData?.claims) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 }
      )
    }

    const userId = claimsData.claims.sub as string

    const body = await request.json()

    const {
      token,
      deviceId,
      deviceName,
      platform = 'web',
    } = body

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'FCM token wajib diisi',
        },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('fcm_tokens')
      .upsert(
        {
          pengguna_id: userId,
          token,
          device_id: deviceId || null,
          device_name: deviceName || null,
          platform,
          is_active: true,
          last_used_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'token',
        }
      )

    if (error) {
      console.error('FCM token error:', error)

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
      message: 'FCM token berhasil disimpan',
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    )
  }
}