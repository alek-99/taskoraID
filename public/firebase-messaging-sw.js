importScripts(
  'https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js'
)

importScripts(
  'https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js'
)

firebase.initializeApp({
  apiKey: 'AIzaSyBO4tJSAxiES7i0b8DkblpzEjoa0-s8Bps',
  authDomain: 'taskora-bca6f.firebaseapp.com',
  projectId: 'taskora-bca6f',
  storageBucket: 'taskora-bca6f.firebasestorage.app',
  messagingSenderId: '624412405468',
  appId: '1:624412405468:web:bfe2307eec2181bd84ce19',
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  console.log(
    '[firebase-messaging-sw.js] Background message:',
    payload
  )

  const notificationTitle =
    payload.notification?.title ||
    payload.data?.title ||
    'Taskora'

  const notificationOptions = {
    body:
      payload.notification?.body ||
      payload.data?.body ||
      'Ada notifikasi baru.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: {
      url:
        payload.data?.url ||
        '/dashboard/notifikasi',
    },
  }

  self.registration.showNotification(
    notificationTitle,
    notificationOptions
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const url =
    event.notification?.data?.url ||
    '/dashboard/notifikasi'

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(url)
      }
    })
  )
})