// Public numbers from the GitHub GraphQL API. Private repositories are never requested.

const QUERY = `query($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes { name isFork isArchived pushedAt primaryLanguage { name } }
    }
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }
  }
}`

export function shape(login, user, unlisted = []) {
  const own = user.repositories.nodes.filter((r) => !r.isFork && r.name !== login)
  const latest = own.find((r) => !r.isArchived && !unlisted.includes(r.name))
  const calendar = user.contributionsCollection.contributionCalendar
  return {
    repos: user.repositories.totalCount,
    contributions: calendar.totalContributions,
    days: calendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ count: d.contributionCount })),
    languages: own.flatMap((r) => r.primaryLanguage?.name ?? []),
    latest: latest && { name: latest.name, pushedAt: latest.pushedAt },
  }
}

export async function fetchStats(login, token, unlisted) {
  if (!token) throw new Error('GITHUB_TOKEN is not set')
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-panels' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
    signal: AbortSignal.timeout(20_000),
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok || payload?.errors || !payload?.data?.user) {
    throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(payload?.errors ?? payload?.message ?? null)}`)
  }
  return shape(login, payload.data.user, unlisted)
}
