import { unstable_cache } from 'next/cache'

export interface GitHubContributionDay {
  date: string
  contributionCount: number
}

export interface GitHubContributionCalendar {
  totalContributions: number
  weeks: { contributionDays: GitHubContributionDay[] }[]
}

interface GitHubGraphQLResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: GitHubContributionCalendar
      }
    } | null
  }
  errors?: { message: string }[]
}

const contributionQuery = `
  query ContributionCalendar($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`

export async function getGitHubContributionCalendar(
  username: string,
  year: number,
): Promise<GitHubContributionCalendar> {
  const loadCalendar = unstable_cache(
    async () => {
      const token = process.env.GITHUB_TOKEN
      if (!token) {
        throw new Error('GITHUB_TOKEN is not configured')
      }

      const currentYear = new Date().getUTCFullYear()
      const from = new Date(Date.UTC(year, 0, 1))
      const to =
        year === currentYear
          ? new Date()
          : new Date(Date.UTC(year, 11, 31, 23, 59, 59))

      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: contributionQuery,
          variables: {
            login: username,
            from: from.toISOString(),
            to: to.toISOString(),
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`GitHub API request failed with status ${response.status}`)
      }

      const result = (await response.json()) as GitHubGraphQLResponse
      if (result.errors?.length) {
        const messages = result.errors.map((error) => error.message).join('; ')
        throw new Error(`GitHub GraphQL error: ${messages}`)
      }

      const calendar = result.data?.user?.contributionsCollection?.contributionCalendar
      if (!calendar) {
        throw new Error(`GitHub contribution calendar is unavailable for ${username}`)
      }

      return calendar
    },
    ['github-contribution-calendar', username, String(year)],
    { revalidate: 21600 },
  )

  return loadCalendar()
}
