import {
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app'

import {
  getMessaging,
} from 'firebase-admin/messaging'

function getPrivateKey() {
  const key = process.env.FIREBASE_PRIVATE_KEY
  if (!key) return undefined
  
  // Menghilangkan tanda kutip ganda melingkup di awal/akhir jika ada
  const unquotedKey = key.replace(/^"(.*)"$/, '$1')
  // Mengubah literal \n menjadi newlines yang valid
  return unquotedKey.replace(/\\n/g, '\n')
}

const firebaseAdminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: getPrivateKey(),
        }),
      })

export const firebaseAdminMessaging =
  getMessaging(firebaseAdminApp)