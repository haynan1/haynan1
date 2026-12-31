// Public numbers from the GitHub GraphQL API. Private repositories are never requested.

const QUERY = `query($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes { name isFork isArchived createdAt pushedAt primaryLanguage { name } }
    }
    contributionsCollection {
      contributionYears
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }
  }
}`

/** The API answers for at most a year at a time, so each year is its own field. */
const yearsQuery = (years) => `query($login: String!) {
  user(login: $login) {
    ${years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }`).join('\n    ')}
  }
}`

const readCalendar = ({ contributionCalendar: c }) => ({
  contributions: c.totalContributions,
  days: c.weeks.flatMap((w) => w.contributionDays).map((d) => ({ count: d.contributionCount })),
})
const languagesOf = (repos) => repos.flatMap((r) => r.primaryLanguage?.name ?? [])

export function shape(login, user, unlisted = [], byYear = {}) {
  const own = user.repositories.nodes.filter((r) => !r.isFork && r.name !== login)
  const latest = own.find((r) => !r.isArchived && !unlisted.includes(r.name))
  return {
    repos: user.repositories.totalCount,
    ...readCalendar(user.contributionsCollection),
    languages: languagesOf(own),
    latest: latest && { name: latest.name, pushedAt: latest.pushedAt },
    years: Object.entries(byYear)
      .map(([key, collection]) => {
        const year = Number(key.slice(1))
        const created = own.filter((r) => new Date(r.createdAt).getUTCFullYear() === year)
        return { year, ...readCalendar(collection), repos: created.length, languages: languagesOf(created) }
      })
      .filter((y) => y.contributions > 0)
      .sort((a, b) => b.year - a.year),
  }
}

async function ask(query, login, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-panels' },
    body: JSON.stringify({ query, variables: { login } }),
    signal: AbortSignal.timeout(20_000),
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok || payload?.errors || !payload?.data?.user) {
    throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(payload?.errors ?? payload?.message ?? null)}`)
  }
  return payload.data.user
}

export async function fetchStats(login, token, unlisted) {
  if (!token) throw new Error('GITHUB_TOKEN is not set')
  const user = await ask(QUERY, login, token)
  const years = user.contributionsCollection.contributionYears
  return shape(login, user, unlisted, years.length ? await ask(yearsQuery(years), login, token) : {})
}
