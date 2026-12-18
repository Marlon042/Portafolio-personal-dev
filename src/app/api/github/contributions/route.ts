import { NextResponse } from 'next/server'
import { getGitHubContributionCalendar } from '@/services/github'
import { getSupabaseServer } from '@/lib/supabase-server'

const DEFAULT_GITHUB_USERNAME = 'Marlon042'
const GITHUB_USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/

export async function GET(request: Request) {
  const currentYear = new Date().getUTCFullYear()
  const requestedYear = new URL(request.url).searchParams.get('year')
  const year = requestedYear === null ? currentYear : Number(requestedYear)

  if (
    (requestedYear !== null && !/^\d{4}$/.test(requestedYear)) ||
    !Number.isInteger(year) ||
    year < currentYear - 3 ||
    year > currentYear
  ) {
    return NextResponse.json({ error: 'Invalid contribution year' }, { status: 400 })
  }

  const supabase = getSupabaseServer()
  const { data: rawSettings, error } = await supabase
    .from('site_config')
    .select('key, value')
    .in('key', ['github_activity_enabled', 'github_username'])

  if (error) {
    console.error('Failed to load GitHub activity settings', error)
    return NextResponse.json({ error: 'Unable to load GitHub activity settings' }, { status: 500 })
  }

  const settings: { key: string; value: unknown }[] = rawSettings ?? []
  const config: Record<string, unknown> = {}
  for (const setting of settings) config[setting.key] = setting.value
  if (config.github_activity_enabled !== true) {
    return NextResponse.json({ enabled: false })
  }

  const configuredUsername = config.github_username
  const username =
    typeof configuredUsername === 'string' && configuredUsername.trim()
      ? configuredUsername.trim()
      : DEFAULT_GITHUB_USERNAME

  if (!GITHUB_USERNAME_PATTERN.test(username)) {
    console.error('Invalid GitHub username configured for the activity section')
    return NextResponse.json({ error: 'Invalid GitHub username configuration' }, { status: 500 })
  }

  try {
    const calendar = await getGitHubContributionCalendar(username, year)
    return NextResponse.json({ enabled: true, username, year, calendar })
  } catch (error) {
    console.error('Failed to load GitHub contribution calendar', error)
    return NextResponse.json(
      { error: 'GitHub activity is temporarily unavailable', username },
      { status: 503 },
    )
  }
}
