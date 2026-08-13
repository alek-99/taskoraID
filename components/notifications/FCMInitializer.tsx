'use client'

import { useEffect } from 'react'
import { registerFCM } from '@/lib/firebase/register-fcm'

export default function FCMInitializer() {
  useEffect(() => {
    registerFCM()
  }, [])

  return null
}