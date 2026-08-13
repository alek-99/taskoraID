import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { firebaseAdminMessaging } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

type NotificationEvent =
  | "tugas_baru"
  | "tugas_selesai";

export async function POST(request: Request) {
  try {
    /* =====================================================
       REQUEST
    ===================================================== */

    const body = await request.json();

    const tugasId = body?.tugasId as string | undefined;

    const event = body?.event as NotificationEvent | undefined;

    if (!tugasId || !event) {
      return NextResponse.json(
        {
          success: false,
          error: "tugasId dan event wajib diisi.",
        },
        {
          status: 400,
        },
      );
    }

    if (
      event !== "tugas_baru" &&
      event !== "tugas_selesai"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Event notifikasi tidak valid.",
        },
        {
          status: 400,
        },
      );
    }

    /* =====================================================
       AMBIL TUGAS
    ===================================================== */

    const { data: tugas, error: tugasError } =
      await supabaseAdmin
        .from("tugas")
        .select(`
          id,
          pengguna_id,
          judul,
          deskripsi,
          status,
          prioritas,
          deadline,
          is_active
        `)
        .eq("id", tugasId)
        .single();

    if (tugasError || !tugas) {
      console.error(
        "Gagal mengambil tugas:",
        tugasError,
      );

      return NextResponse.json(
        {
          success: false,
          error: "Tugas tidak ditemukan.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       CEK ACTIVE
    ===================================================== */

    if (tugas.is_active === false) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: "Tugas tidak aktif.",
      });
    }

    /* =====================================================
       CEK EVENT SELESAI
    ===================================================== */

    if (
      event === "tugas_selesai" &&
      tugas.status !== "selesai"
    ) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: "Status tugas belum selesai.",
      });
    }

    /* =====================================================
       AMBIL PENGATURAN NOTIFIKASI
    ===================================================== */

    /*
     * PENTING: tabel pengaturan notifikasi user
     * disimpan di "pengaturan_pengguna"
     * (dibuat & dikelola oleh /api/pengaturan/route.ts),
     * BUKAN "pengaturan_notifikasi".
     *
     * Sebelumnya route ini query ke tabel yang salah
     * sehingga `settings` selalu null dan notifikasi
     * SELALU di-skip untuk semua user, terlepas dari
     * pengaturan yang sebenarnya mereka pilih.
     */

    const { data: settings, error: settingsError } =
      await supabaseAdmin
        .from("pengaturan_pengguna")
        .select(
          "push_notification, notifikasi_tugas_baru, notifikasi_tugas_selesai",
        )
        .eq("pengguna_id", tugas.pengguna_id)
        .maybeSingle();

    if (settingsError) {
      console.error(
        "Gagal mengambil pengaturan notifikasi:",
        settingsError,
      );

      return NextResponse.json(
        {
          success: false,
          error: settingsError.message,
        },
        {
          status: 500,
        },
      );
    }

    /*
     * Jika belum ada pengaturan tersimpan,
     * fallback ke default aktif (sesuai DEFAULT_SETTINGS
     * di /api/pengaturan), karena GET /api/pengaturan
     * otomatis membuat baris default untuk user baru.
     * Baris ini seharusnya jarang tereksekusi, tapi
     * dipertahankan sebagai jaring pengaman.
     */
    const effectiveSettings = settings ?? {
      push_notification: true,
      notifikasi_tugas_baru: true,
      notifikasi_tugas_selesai: true,
    };

    /* =====================================================
       CEK MASTER PUSH
    ===================================================== */

    if (effectiveSettings.push_notification !== true) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason:
          "Push notification dinonaktifkan.",
      });
    }

    /* =====================================================
       CEK PENGATURAN EVENT
    ===================================================== */

    if (
      event === "tugas_baru" &&
      effectiveSettings.notifikasi_tugas_baru !== true
    ) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason:
          "Notifikasi tugas baru dinonaktifkan.",
      });
    }

    if (
      event === "tugas_selesai" &&
      effectiveSettings.notifikasi_tugas_selesai !== true
    ) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason:
          "Notifikasi tugas selesai dinonaktifkan.",
      });
    }

    /* =====================================================
       AMBIL FCM TOKEN
    ===================================================== */

    const { data: tokens, error: tokenError } =
      await supabaseAdmin
        .from("fcm_tokens")
        .select(`
          id,
          token,
          device_id,
          device_name,
          platform
        `)
        .eq("pengguna_id", tugas.pengguna_id)
        .eq("is_active", true);

    if (tokenError) {
      console.error(
        "Gagal mengambil FCM token:",
        tokenError,
      );

      return NextResponse.json(
        {
          success: false,
          error: tokenError.message,
        },
        {
          status: 500,
        },
      );
    }

    if (!tokens || tokens.length === 0) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason:
          "User belum memiliki FCM token aktif.",
      });
    }

    /* =====================================================
       CONTENT
    ===================================================== */

    let title = "";
    let message = "";

    if (event === "tugas_baru") {
      title = "Tugas Baru ";

      message = `Tugas "${tugas.judul}" berhasil ditambahkan.`;
    }

    if (event === "tugas_selesai") {
      title = "Tugas Selesai";

      message = `Tugas "${tugas.judul}" telah selesai.`;
    }

    /* =====================================================
       FCM DATA
    ===================================================== */

    const fcmData = {
      tugas_id: tugas.id,
      pengguna_id: tugas.pengguna_id,
      tipe: event,
      title,
      body: message,
      deadline: tugas.deadline ?? "",
      prioritas: tugas.prioritas,
      status: tugas.status,
      url: `/dashboard/tugas`,
    };

    /* =====================================================
       KIRIM FCM
    ===================================================== */

    let successfulSends = 0;
    let failedSends = 0;

    for (const tokenData of tokens) {
      try {
        await firebaseAdminMessaging.send({
          token: tokenData.token,

          notification: {
            title,
            body: message,
          },

          data: Object.fromEntries(
            Object.entries(fcmData).map(
              ([key, value]) => [
                key,
                String(value),
              ],
            ),
          ),

          webpush: {
            fcmOptions: {
              link:
                `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/tugas`,
            },
          },
        });

        successfulSends++;

        await supabaseAdmin
          .from("fcm_tokens")
          .update({
            last_used_at:
              new Date().toISOString(),
          })
          .eq("id", tokenData.id);

      } catch (sendError: unknown) {
        failedSends++;

        console.error(
          `FCM gagal untuk token ${tokenData.id}:`,
          sendError,
        );

        const errorCode =
          (sendError as { code?: string })?.code

        if (
          errorCode ===
            "messaging/registration-token-not-registered" ||
          errorCode ===
            "messaging/invalid-registration-token"
        ) {
          await supabaseAdmin
            .from("fcm_tokens")
            .update({
              is_active: false,
            })
            .eq("id", tokenData.id);
        }
      }
    }

    /* =====================================================
       SIMPAN NOTIFIKASI
    ===================================================== */

    if (successfulSends > 0) {
      const dedupeKey =
        `${tugas.id}:${event}`;

      const { error: insertError } =
        await supabaseAdmin
          .from("notifikasi")
          .insert({
            pengguna_id: tugas.pengguna_id,

            tugas_id: tugas.id,

            tipe: event,

            judul: title,

            pesan: message,

            data: fcmData,

            is_read: false,

            sent_at:
              new Date().toISOString(),

            dedupe_key: dedupeKey,
          });

      if (insertError) {
        console.error(
          "Gagal menyimpan notifikasi:",
          insertError,
        );
      }
    }

    /* =====================================================
       RESPONSE
    ===================================================== */

    return NextResponse.json({
      success: successfulSends > 0,

      event,

      tugasId,

      successfulSends,

      failedSends,

      message:
        successfulSends > 0
          ? "Notifikasi berhasil dikirim."
          : "Tidak ada notifikasi yang berhasil dikirim.",
    });

  } catch (error) {
    console.error(
      "Task notification error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      {
        status: 500,
      },
    );
  }
}