// lib/get-user.ts (atau src/lib/get-user.ts)
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const getUserProfile = cache(async () => {
  const supabase = await createClient()

  // Ambil JWT claims dari session Supabase
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims()
  const claims = claimsData?.claims

  if (claimsError || !claims?.sub) {
    redirect('/login')
  }

  const userId = claims.sub

  // Ambil data profil dari database
  const { data: profile, error: profileError } = await supabase
    .from('pengguna')
    .select(`
      id,
      nama,
      email,
      role,
      foto_url,
      jurusan,
      prodi,
      is_active,
      no_wa,
      created_at
    `)
    .eq('id', userId)
    .single()

  if (profileError || !profile) {
    return { profile: null, error: 'PROFILE_NOT_FOUND' }
  }

  if (!profile.is_active) {
    return { profile: null, error: 'INACTIVE_ACCOUNT' }
  }

  return { profile, error: null }
})