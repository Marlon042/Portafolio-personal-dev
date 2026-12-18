'use client'

import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import type { GitHubContributionCalendar } from '@/services/github'
import { GithubIcon } from '@/utils/icons'

interface ActivityResponse {
  enabled?: boolean
  username?: string
  year?: number
  calendar?: GitHubContributionCalendar
}

type LoadState = 'checking' | 'disabled' | 'ready' | 'error'

interface ContributionTooltip {
  text: string
  x: number
  y: number
  placement: 'above' | 'below'
}

function contributionLevel(count: number) {
  if (count === 0) return 'bg-[#607b96]/20'
  if (count <= 2) return 'bg-[#0e4429]'
  if (count <= 5) return 'bg-[#006d32]'
  if (count <= 9) return 'bg-[#26a641]'
  return 'bg-[#39d353]'
}

function getMonthLabels(calendar: GitHubContributionCalendar, locale: string) {
  const firstWeekByMonth = new Map<string, { weekIndex: number; date: string }>()

  calendar.weeks.forEach((week, weekIndex) => {
    week.contributionDays.forEach((day) => {
      const month = day.date.slice(0, 7)
      if (!firstWeekByMonth.has(month)) firstWeekByMonth.set(month, { weekIndex, date: day.date })
    })
  })

  return Array.from(firstWeekByMonth.values()).map(({ weekIndex, date }) => ({
    weekIndex,
    label: new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
      month: 'short',
      timeZone: 'UTC',
    }),
  }))
}

const contributionLegend = [
  'bg-[#607b96]/20',
  'bg-[#0e4429]',
  'bg-[#006d32]',
  'bg-[#26a641]',
  'bg-[#39d353]',
]

export default function GitHubActivitySection() {
  const { t, lang } = useLanguage()
  const [state, setState] = useState<LoadState>('checking')
  const [year, setYear] = useState(() => new Date().getUTCFullYear())
  const [isLoadingYear, setIsLoadingYear] = useState(false)
  const [username, setUsername] = useState('')
  const [calendar, setCalendar] = useState<GitHubContributionCalendar | null>(null)
  const [tooltip, setTooltip] = useState<ContributionTooltip | null>(null)

  useEffect(() => {
    let active = true
    setIsLoadingYear(true)

    fetch(`/api/github/contributions?year=${year}`, { cache: 'no-store' })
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
        if (!result.username || !result.calendar || result.year !== year) {
          throw new Error('GitHub activity response is incomplete')
        }
        setUsername(result.username)
        setCalendar(result.calendar)
        setState('ready')
      })
      .catch(() => {
        if (active) setState('error')
      })
      .finally(() => {
        if (active) setIsLoadingYear(false)
      })

    return () => {
      active = false
    }
  }, [year])

  if (state === 'checking' || state === 'disabled') return null

  const profileUrl = username ? `https://github.com/${username}` : 'https://github.com/Marlon042'
  const dateLocale = lang === 'es' ? 'es-CR' : lang
  const yearOptions = Array.from({ length: 4 }, (_, index) => new Date().getUTCFullYear() - index)
  const monthLabels = calendar ? getMonthLabels(calendar, dateLocale) : []

  const showTooltip = (event: MouseEvent<HTMLSpanElement>, text: string) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    setTooltip({
      text,
      x: Math.max(100, Math.min(bounds.left + bounds.width / 2, window.innerWidth - 100)),
      y: bounds.top > 72 ? bounds.top - 8 : bounds.bottom + 8,
      placement: bounds.top > 72 ? 'above' : 'below',
    })
  }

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
              {t('githubActivity.contributionsInYear')} {year}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <GithubIcon aria-hidden="true" className="size-7 text-accent" />
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-accent/40 px-3 py-2 text-sm font-medium text-accent transition hover:border-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {t('githubActivity.viewProfile')}
          </a>
        </div>
      </div>

      <div className="rounded-xl border border-[#607b96]/20 bg-primary/40 p-3 sm:p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <div className="min-w-0 flex-1">
            {state === 'error' ? (
              <p role="status" className="text-sm text-[#607b96]">
                {t('githubActivity.unavailable')}
              </p>
            ) : (
              <>
                <div className="overflow-x-auto pb-1">
                  <div
                    role="img"
                    aria-label={t('githubActivity.calendarLabel')}
                    aria-busy={isLoadingYear}
                    className={`w-max transition-opacity duration-200 ${isLoadingYear ? 'opacity-50' : ''}`}
                  >
                    <div
                      aria-hidden="true"
                      className="mb-2 grid h-4 text-[10px] leading-4 text-primary-content/70"
                      style={{
                        gridTemplateColumns: `repeat(${calendar?.weeks.length ?? 53}, 8px)`,
                        columnGap: '3px',
                      }}
                    >
                      {monthLabels.map(({ weekIndex, label }) => (
                        <span
                          key={`${weekIndex}-${label}`}
                          className="whitespace-nowrap capitalize"
                          style={{ gridColumnStart: weekIndex + 1 }}
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-[3px]">
                      {calendar?.weeks.map((week, weekIndex) => (
                        <div key={weekIndex} className="grid shrink-0 grid-rows-7 gap-[3px]">
                          {week.contributionDays.map((day) => {
                            const formattedDate = new Date(`${day.date}T00:00:00Z`).toLocaleDateString(dateLocale, {
                              day: 'numeric',
                              month: 'short',
                              timeZone: 'UTC',
                            })
                            const tooltipText = `${formattedDate}: ${day.contributionCount} ${t('githubActivity.contributions')}`
                            return (
                              <span
                                key={day.date}
                                aria-label={tooltipText}
                                onMouseEnter={(event) => showTooltip(event, tooltipText)}
                                onMouseLeave={() => setTooltip(null)}
                                className={`relative size-2 cursor-pointer rounded-[2px] transition duration-150 ease-out hover:z-10 hover:scale-150 hover:ring-1 hover:ring-accent ${contributionLevel(day.contributionCount)}`}
                              />
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 text-[10px] text-primary-content/70">
                  <span>{t('githubActivity.less')}</span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {contributionLegend.map((level, index) => (
                      <span key={index} className={`size-2.5 rounded-[3px] ${level}`} />
                    ))}
                  </div>
                  <span>{t('githubActivity.more')}</span>
                </div>
              </>
            )}
          </div>

          <nav
            aria-label={t('githubActivity.selectYear')}
            className="flex shrink-0 gap-2 overflow-x-auto md:w-20 md:flex-col md:gap-1"
          >
            {yearOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={year === option}
                disabled={isLoadingYear}
                onClick={() => {
                  setTooltip(null)
                  setYear(option)
                }}
                className={`min-w-16 rounded-md px-3 py-2 text-sm transition-colors disabled:cursor-wait disabled:opacity-70 md:w-full ${
                  year === option
                    ? 'bg-[#5565e8] font-semibold text-white'
                    : 'text-primary-content hover:bg-secondary hover:text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </nav>
          {isLoadingYear && state === 'ready' && (
            <span className="sr-only" role="status">
              {t('githubActivity.loadingYear')}
            </span>
          )}
        </div>
      </div>
      {tooltip && (
        <div
          role="tooltip"
          className={`pointer-events-none fixed z-50 -translate-x-1/2 rounded-md border border-accent/30 bg-[#0d1a3b] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg shadow-black/30 ${
            tooltip.placement === 'above' ? '-translate-y-full' : ''
          }`}
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.text}
        </div>
      )}
    </section>
  )
}
