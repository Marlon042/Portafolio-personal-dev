'use server'

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { getSupabaseServer } from '@/lib/supabase-server'

const GITHUB_USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/

export async function saveGitHubActivitySettings(
  accessToken: string,
  settings: { enabled: boolean; username: string },
) {
  if (typeof accessToken !== 'string' || !accessToken) {
    throw new Error('Authentication is required to save GitHub settings')
  }
  if (!settings || typeof settings !== 'object') throw new Error('Invalid GitHub settings')
  if (typeof settings.enabled !== 'boolean') throw new Error('Invalid enabled setting')
  if (typeof settings.username !== 'string') throw new Error('Enter a valid GitHub username')

  const username = settings.username.trim()
  if (!GITHUB_USERNAME_PATTERN.test(username)) {
    throw new Error('Enter a valid GitHub username')
  }

  const { data, error: authError } = await getSupabaseServer().auth.getUser(accessToken)
  if (authError || !data.user) {
    throw new Error('Your admin session is invalid. Sign in again and retry.')
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('site_config').upsert(
    [
      { key: 'github_activity_enabled', value: settings.enabled },
      { key: 'github_username', value: username },
    ],
    { onConflict: 'key' },
  )

  if (error) throw new Error(error.message)
}
