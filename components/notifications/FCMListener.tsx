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
        (payload) => {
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

          // Opsional:
          // tampilkan toast di sini

          if (
            Notification.permission ===
            'granted'
          ) {
            new Notification(
              title,
              {
                body,
                icon:
                  '/icons/icon-192.png',
              }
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