import { NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { createClient } from '@/lib/supabase/server'

// =====================================================
// GEMINI
// =====================================================

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

// =====================================================
// CONFIG
// =====================================================

const DAILY_TOKEN_LIMIT = Number(
  process.env.AI_DAILY_TOKEN_LIMIT || 10000
)

const MAX_MESSAGE_LENGTH = 4000
const MAX_HISTORY = 30

// =====================================================
// POST /api/chat
// =====================================================

export async function POST(request: Request) {
  try {
    // ===================================================
    // 1. CEK GEMINI API KEY
    // ===================================================

    if (!process.env.GEMINI_API_KEY) {
      console.error(
        'GEMINI_API_KEY belum dikonfigurasi.'
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gemini API Key belum dikonfigurasi di server.',
        },
        { status: 500 }
      )
    }

    // ===================================================
    // 2. SUPABASE
    // ===================================================

    const supabase = await createClient()

    // ===================================================
    // 3. CEK USER LOGIN
    // ===================================================

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError) {
      console.error(
        'Supabase auth error:',
        userError
      )
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Anda harus login terlebih dahulu.',
        },
        { status: 401 }
      )
    }

    // ===================================================
    // 4. AMBIL REQUEST BODY
    // ===================================================

    let body: {
      conversationId?: string | null
      message?: string
    }

    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            'Request body tidak valid.',
        },
        { status: 400 }
      )
    }

    const conversationId =
      typeof body.conversationId === 'string' &&
      body.conversationId.trim() !== ''
        ? body.conversationId
        : null

    const message =
      typeof body.message === 'string'
        ? body.message.trim()
        : ''

    // ===================================================
    // 5. VALIDASI MESSAGE
    // ===================================================

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Pesan tidak boleh kosong.',
        },
        { status: 400 }
      )
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: `Pesan terlalu panjang. Maksimal ${MAX_MESSAGE_LENGTH} karakter.`,
        },
        { status: 400 }
      )
    }

    // ===================================================
    // 6. CEK TOKEN HARIAN
    // ===================================================

    const today = new Date()
      .toISOString()
      .split('T')[0]

    const {
      data: todayUsage,
      error: usageError,
    } = await supabase
      .from('ai_usage_daily')
      .select(
        `
          total_tokens,
          prompt_tokens,
          completion_tokens,
          request_count
        `
      )
      .eq('pengguna_id', user.id)
      .eq('usage_date', today)
      .maybeSingle()

    if (usageError) {
      console.error(
        'Usage check error:',
        usageError
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal memeriksa penggunaan token.',
        },
        { status: 500 }
      )
    }

    const usedTokens =
      todayUsage?.total_tokens || 0

    const remainingTokens = Math.max(
      0,
      DAILY_TOKEN_LIMIT - usedTokens
    )

    // ===================================================
    // 7. TOKEN HABIS
    // ===================================================

    if (
      usedTokens >=
      DAILY_TOKEN_LIMIT
    ) {
      return NextResponse.json(
        {
          success: false,

          code: 'DAILY_TOKEN_LIMIT',

          message:
            'Token AI harian Anda sudah habis. Silakan coba lagi besok.',

          usage: {
            used: usedTokens,
            limit: DAILY_TOKEN_LIMIT,
            remaining: 0,
            percentage: 100,
          },
        },
        { status: 429 }
      )
    }

    // ===================================================
    // 8. CEK / BUAT CONVERSATION
    // ===================================================

    let activeConversationId =
      conversationId

    // ---------------------------------------------------
    // Jika conversationId diberikan
    // ---------------------------------------------------

    if (activeConversationId) {
      const {
        data: conversation,
        error: conversationError,
      } = await supabase
        .from('chat_conversations')
        .select('id')
        .eq(
          'id',
          activeConversationId
        )
        .eq(
          'pengguna_id',
          user.id
        )
        .maybeSingle()

      if (
        conversationError
      ) {
        console.error(
          'Conversation check error:',
          conversationError
        )

        return NextResponse.json(
          {
            success: false,
            message:
              'Gagal memeriksa percakapan.',
          },
          { status: 500 }
        )
      }

      if (!conversation) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Percakapan tidak ditemukan.',
          },
          { status: 404 }
        )
      }
    }

    // ---------------------------------------------------
    // Jika belum ada conversation
    // ---------------------------------------------------

    if (!activeConversationId) {
      const title =
        message.length > 60
          ? `${message.substring(
              0,
              60
            )}...`
          : message

      const {
        data: newConversation,
        error:
          createConversationError,
      } = await supabase
        .from('chat_conversations')
        .insert({
          pengguna_id: user.id,
          title,
        })
        .select('id')
        .single()

      if (
        createConversationError ||
        !newConversation
      ) {
        console.error(
          'Create conversation error:',
          createConversationError
        )

        return NextResponse.json(
          {
            success: false,
            message:
              'Gagal membuat percakapan baru.',
          },
          { status: 500 }
        )
      }

      activeConversationId =
        newConversation.id
    }

    // ===================================================
    // 9. AMBIL HISTORY SEBELUM PESAN BARU
    // ===================================================

    const {
      data: history,
      error: historyError,
    } = await supabase
      .from('chat_messages')
      .select(
        `
          role,
          content
        `
      )
      .eq(
        'conversation_id',
        activeConversationId
      )
      .eq(
        'pengguna_id',
        user.id
      )
      .order('created_at', {
        ascending: true,
      })
      .limit(MAX_HISTORY)

    if (historyError) {
      console.error(
        'History error:',
        historyError
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal mengambil riwayat percakapan.',
        },
        { status: 500 }
      )
    }

    // ===================================================
    // 10. SIMPAN PESAN USER
    // ===================================================

    const {
      error:
        insertUserMessageError,
    } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id:
          activeConversationId,
        pengguna_id: user.id,
        role: 'user',
        content: message,
      })

    if (insertUserMessageError) {
      console.error(
        'Insert user message error:',
        insertUserMessageError
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gagal menyimpan pesan Anda.',
        },
        { status: 500 }
      )
    }

    // ===================================================
    // 11. BENTUK CONTENTS GEMINI
    // ===================================================

    const contents = (
      history || []
    )
      .filter(
        (item) =>
          (
            item.role ===
              'user' ||
            item.role ===
              'assistant'
          ) &&
          typeof item.content ===
            'string' &&
          item.content.trim() !== ''
      )
      .map((item) => ({
        role:
          item.role ===
          'assistant'
            ? 'model'
            : 'user',

        parts: [
          {
            text: item.content,
          },
        ],
      }))

    // ===================================================
    // 12. TAMBAHKAN PESAN USER TERBARU
    // ===================================================

    contents.push({
      role: 'user',

      parts: [
        {
          text: message,
        },
      ],
    })

    // ===================================================
    // 13. PENGAMAN CONTENTS
    // ===================================================

    if (
      !Array.isArray(contents) ||
      contents.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Pesan tidak dapat diproses.',
        },
        { status: 400 }
      )
    }

    // ===================================================
    // 14. SYSTEM INSTRUCTION
    // ===================================================

    const systemInstruction = `
Kamu adalah Taskora AI Assistant.

Taskora adalah aplikasi manajemen tugas pribadi.

Tugas utama kamu:
- Membantu pengguna mengelola tugas.
- Membantu pengguna membuat rencana pekerjaan.
- Membantu menentukan prioritas.
- Membantu memecah pekerjaan besar menjadi langkah kecil.
- Membantu meningkatkan produktivitas.
- Membantu membuat jadwal.
- Menjawab pertanyaan pengguna dengan jelas.
- Menggunakan bahasa Indonesia kecuali pengguna meminta bahasa lain.

Aturan:
- Bersikap ramah, profesional, dan membantu.
- Jawaban harus mudah dipahami.
- Jangan mengarang data pengguna.
- Jangan mengklaim mengetahui data pengguna jika data tersebut belum diberikan.
- Jangan mengarang tugas, deadline, atau informasi pribadi.
- Jangan memberikan informasi milik pengguna lain.
- Percakapan pengguna bersifat pribadi.
- Jika informasi tidak tersedia, katakan dengan jujur bahwa informasi tersebut belum tersedia.
- Untuk pertanyaan sederhana, berikan jawaban singkat.
- Jika pengguna meminta rencana, gunakan format yang terstruktur.
`.trim()

    // ===================================================
    // 15. DEBUG
    // ===================================================

    console.log(
      '===================================='
    )

    console.log(
      'Taskora AI Request'
    )

    console.log(
      'User:',
      user.id
    )

    console.log(
      'Conversation:',
      activeConversationId
    )

    console.log(
      'History:',
      history?.length || 0
    )

    console.log(
      'Contents:',
      contents.length
    )

    console.log(
      'Token used today:',
      usedTokens
    )

    console.log(
      'Token remaining:',
      remainingTokens
    )

    console.log(
      '===================================='
    )

    // ===================================================
    // 16. PANGGIL GEMINI
    // ===================================================

    const response =
      await ai.models.generateContent({
        model:
          'gemini-3.5-flash',

        contents,

        config: {
          systemInstruction,

          temperature: 0.7,

          maxOutputTokens: 1000,
        },
      })

    // ===================================================
    // 17. AMBIL RESPONSE AI
    // ===================================================

    const assistantMessage =
      response.text?.trim()

    if (!assistantMessage) {
      console.error(
        'Gemini response kosong:',
        response
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Gemini tidak memberikan jawaban.',
        },
        { status: 500 }
      )
    }

    // ===================================================
    // 18. AMBIL TOKEN USAGE
    // ===================================================

    const usageMetadata =
      response.usageMetadata

    const promptTokens =
      usageMetadata
        ?.promptTokenCount || 0

    const completionTokens =
      usageMetadata
        ?.candidatesTokenCount || 0

    const totalTokens =
      usageMetadata
        ?.totalTokenCount ||
      promptTokens +
        completionTokens

    // ===================================================
    // 19. CEK ULANG TOKEN
    // ===================================================

    const newTotalTokens =
      usedTokens + totalTokens

    // ===================================================
    // 20. SIMPAN RESPONSE AI
    // ===================================================

    const {
      error:
        insertAssistantError,
    } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id:
          activeConversationId,

        pengguna_id: user.id,

        role: 'assistant',

        content:
          assistantMessage,
      })

    if (insertAssistantError) {
      console.error(
        'Insert assistant message error:',
        insertAssistantError
      )

      return NextResponse.json(
        {
          success: false,
          message:
            'Jawaban AI gagal disimpan.',
        },
        { status: 500 }
      )
    }

    // ===================================================
    // 21. CATAT TOKEN USAGE
    // ===================================================

    const {
      data: updatedUsage,
      error:
        saveUsageError,
    } = await supabase.rpc(
      'increment_ai_usage',
      {
        p_pengguna_id:
          user.id,

        p_usage_date:
          today,

        p_prompt_tokens:
          promptTokens,

        p_completion_tokens:
          completionTokens,

        p_total_tokens:
          totalTokens,
      }
    )

    if (saveUsageError) {
      console.error(
        'Save AI usage error:',
        saveUsageError
      )
    }

    // ===================================================
    // 22. UPDATE CONVERSATION
    // ===================================================

    const {
      error:
        updateConversationError,
    } = await supabase
      .from('chat_conversations')
      .update({
        updated_at:
          new Date().toISOString(),
      })
      .eq(
        'id',
        activeConversationId
      )
      .eq(
        'pengguna_id',
        user.id
      )

    if (updateConversationError) {
      console.error(
        'Update conversation error:',
        updateConversationError
      )
    }

    // ===================================================
    // 23. HITUNG USAGE FINAL
    // ===================================================

    const finalUsed =
      updatedUsage?.total_tokens ??
      newTotalTokens

    const finalRemaining =
      Math.max(
        0,
        DAILY_TOKEN_LIMIT -
          finalUsed
      )

    const finalPercentage =
      Math.min(
        100,
        Math.round(
          (finalUsed /
            DAILY_TOKEN_LIMIT) *
            100
        )
      )

    const finalRequestCount =
      updatedUsage?.request_count ??
      (todayUsage?.request_count ||
        0) +
        1

    // ===================================================
    // 24. RESPONSE SUCCESS
    // ===================================================

    return NextResponse.json({
      success: true,

      conversationId:
        activeConversationId,

      message:
        assistantMessage,

      usage: {
        promptTokens,

        completionTokens,

        totalTokens,

        used: finalUsed,

        limit:
          DAILY_TOKEN_LIMIT,

        remaining:
          finalRemaining,

        percentage:
          finalPercentage,

        requestCount:
          finalRequestCount,
      },
    })
  } catch (error: any) {
    // ===================================================
    // GLOBAL ERROR
    // ===================================================

    console.error(
      'Chat API error:',
      error
    )

    // ===================================================
    // GEMINI RATE LIMIT
    // ===================================================

    if (
      error?.status === 429 ||
      error?.code === 429 ||
      error?.message?.includes(
        'RESOURCE_EXHAUSTED'
      ) ||
      error?.message?.includes(
        'quota'
      )
    ) {
      return NextResponse.json(
        {
          success: false,

          code: 'GEMINI_RATE_LIMIT',

          message:
            'Batas penggunaan Gemini tercapai. Silakan coba lagi nanti.',
        },
        { status: 429 }
      )
    }

    // ===================================================
    // GEMINI INVALID REQUEST
    // ===================================================

    if (
      error?.status === 400 ||
      error?.code === 400
    ) {
      return NextResponse.json(
        {
          success: false,

          code: 'GEMINI_BAD_REQUEST',

          message:
            error?.message ||
            'Request ke Gemini tidak valid.',
        },
        { status: 400 }
      )
    }

    // ===================================================
    // ERROR LAINNYA
    // ===================================================

    return NextResponse.json(
      {
        success: false,

        message:
          error?.message ||
          'Terjadi kesalahan pada server.',
      },
      { status: 500 }
    )
  }
}