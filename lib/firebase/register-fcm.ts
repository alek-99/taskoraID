'use client'

import { getToken } from 'firebase/messaging'
import { getFirebaseMessaging } from './client'

export async function registerFCM() {
  try {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator)
    ) {
      console.warn('Browser tidak mendukung FCM Web')
      return null
    }

    // 1. Request permission
    const permission =
      await Notification.requestPermission()

    if (permission !== 'granted') {
      console.warn(
        'Permission notifikasi tidak diberikan'
      )

      return null
    }

    // 2. Ambil Firebase Messaging
    const messaging =
      await getFirebaseMessaging()

    if (!messaging) {
      console.warn(
        'Firebase Messaging tidak didukung browser'
      )

      return null
    }

    // 3. Register Firebase Service Worker
    const registration =
      await navigator.serviceWorker.register(
        '/firebase-messaging-sw.js',
        {
          scope: '/',
        }
      )

    console.log(
      'Service Worker berhasil diregister:',
      registration
    )

    // 4. Tunggu sampai Service Worker AKTIF
    const activeRegistration =
      await navigator.serviceWorker.ready

    console.log(
      'Service Worker sudah aktif:',
      activeRegistration
    )

    // 5. Pastikan Service Worker yang digunakan
    // adalah Firebase Service Worker
    if (
      !activeRegistration.active
    ) {
      throw new Error(
        'Firebase Service Worker belum aktif'
      )
    }

    // 6. Generate FCM Token
    const token = await getToken(
      messaging,
      {
        vapidKey:
          process.env
            .NEXT_PUBLIC_FIREBASE_VAPID_KEY,

        serviceWorkerRegistration:
          activeRegistration,
      }
    )

    if (!token) {
      console.warn(
        'FCM token tidak berhasil dibuat'
      )

      return null
    }

    console.log(
      'FCM Token:',
      token
    )

    // 7. Device ID
    let deviceId =
      localStorage.getItem(
        'fcm_device_id'
      )

    if (!deviceId) {
      deviceId =
        crypto.randomUUID()

      localStorage.setItem(
        'fcm_device_id',
        deviceId
      )
    }

    // 8. Device name
    const deviceName =
      navigator.userAgent.substring(
        0,
        100
      )

    // 9. Simpan token ke Supabase
    const response =
      await fetch(
        '/api/fcm/register',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            token,
            deviceId,
            deviceName,
            platform: 'web',
          }),
        }
      )

    const result =
      await response.json()

    if (!response.ok) {
      throw new Error(
        result.message ||
          'Gagal menyimpan FCM token'
      )
    }

    console.log(
      'FCM berhasil didaftarkan:',
      result
    )

    return token
  } catch (error) {
    console.error(
      'Register FCM error:',
      error
    )

    return null
  }
}