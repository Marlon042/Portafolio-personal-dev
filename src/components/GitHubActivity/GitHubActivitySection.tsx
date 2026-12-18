'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import type { GitHubContributionCalendar } from '@/services/github'

interface ActivityResponse {
  enabled?: boolean
  username?: string
  calendar?: GitHubContributionCalendar
}

type LoadState = 'checking' | 'disabled' | 'ready' | 'error'

function contributionLevel(count: number) {
  if (count === 0) return 'bg-[#607b96]/20'
  if (count <= 2) return 'bg-[#0e4429]'
  if (count <= 5) return 'bg-[#006d32]'
  if (count <= 9) return 'bg-[#26a641]'
  return 'bg-[#39d353]'
}

export default function GitHubActivitySection() {
  const { t, lang } = useLanguage()
  const [state, setState] = useState<LoadState>('checking')
  const [username, setUsername] = useState('')
  const [calendar, setCalendar] = useState<GitHubContributionCalendar | null>(null)

  useEffect(() => {
    let active = true

    fetch('/api/github/contributions', { cache: 'no-store' })
      .then(async (response) => {
        const result = (await response.json()) as ActivityResponse
        if (active && result.username) setUsername(result.username)
        if (!response.ok) throw new Error('Failed to load GitHub activity')
        return result
      })
      .then((result) => {
        if (!active) return
        if (result.enabled !== true) {
          setState('disabled')
          return
        }
        if (!result.username || !result.calendar) {
          throw new Error('GitHub activity response is incomplete')
        }
        setUsername(result.username)
        setCalendar(result.calendar)
        setState('ready')
      })
      .catch(() => {
        if (active) setState('error')
      })

    return () => {
      active = false
    }
  }, [])

  if (state === 'checking' || state === 'disabled') return null

  const profileUrl = username ? `https://github.com/${username}` : 'https://github.com/Marlon042'
  const dateLocale = lang === 'es' ? 'es-CR' : lang

  return (
    <section
      aria-labelledby="github-activity-title"
      className="my-10 rounded-2xl border border-[#607b96]/25 bg-secondary/70 p-5 md:my-14 md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="github-activity-title" className="text-base font-semibold text-white md:text-lg">
            {t('githubActivity.title')}
          </h2>
          {state === 'ready' && calendar && (
            <p className="mt-1 text-sm text-primary-content">
              <span className="font-semibold text-accent">
                {calendar.totalContributions.toLocaleString(dateLocale)}
              </span>{' '}
              {t('githubActivity.contributionsLastYear')}
            </p>
          )}
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-accent/40 px-3 py-2 text-sm font-medium text-accent transition hover:border-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t('githubActivity.viewProfile')}
        </a>
      </div>

      {state === 'error' ? (
        <p role="status" className="text-sm text-[#607b96]">
          {t('githubActivity.unavailable')}
        </p>
      ) : (
        <div
          role="img"
          aria-label={t('githubActivity.calendarLabel')}
          className="flex gap-[3px] overflow-x-auto pb-1"
        >
          {calendar?.weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid shrink-0 grid-rows-7 gap-[3px]">
              {week.contributionDays.map((day) => {
                const formattedDate = new Date(`${day.date}T00:00:00Z`).toLocaleDateString(dateLocale, {
                  day: 'numeric',
                  month: 'short',
                  timeZone: 'UTC',
                })
                return (
                  <span
                    key={day.date}
                    title={`${formattedDate}: ${day.contributionCount} ${t('githubActivity.contributions')}`}
                    className={`size-2 rounded-[2px] ${contributionLevel(day.contributionCount)}`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
