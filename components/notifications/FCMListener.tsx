'use client'

import { useEffect } from 'react'
import {
  onMessage,
} from 'firebase/messaging'

import {
  getFirebaseMessaging,
} from '@/lib/firebase/client'

export default function FCMListener() {
  useEffect(() => {
    let unsubscribe:
      | (() => void)
      | undefined

    async function init() {
      const messaging =
        await getFirebaseMessaging()

      if (!messaging) {
        return
      }

      unsubscribe = onMessage(
        messaging,
        async (payload) => {
          console.log(
            'FCM foreground:',
            payload
          )

          const title =
            payload.notification?.title ||
            payload.data?.title ||
            'Taskora'

          const body =
            payload.notification?.body ||
            payload.data?.body ||
            'Ada notifikasi baru.'

          const url =
            payload.data?.url ||
            '/dashboard/notifikasi'

          // Opsional:
          // tampilkan toast di sini

          if (
            Notification.permission !==
            'granted'
          ) {
            return
          }

          try {
            const registration =
              await navigator.serviceWorker
                .ready

            await registration.showNotification(
              title,
              {
                body,
                icon:
                  '/icons/icon-192.png',
                badge:
                  '/icons/icon-192.png',
                tag: 'taskora-notification',
                data: {
                  url,
                },
              }
            )
          } catch (err) {
            console.error(
              'Gagal menampilkan notifikasi foreground:',
              err
            )
          }
        }
      )
    }

    init()

    return () => {
      unsubscribe?.()
    }
  }, [])

  return null
}