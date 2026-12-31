// README.md is generated so links, alt text and images can never drift from content.mjs.
import { login, name, projects, tagline } from './content.mjs'
import { escape } from './svg.mjs'

const picture = (id, alt) =>
  `<picture><source media="(max-width: 600px)" srcset="assets/phone/${id}.svg"><img src="assets/wide/${id}.svg" width="100%" align="top" alt="${escape(alt)}"></picture>`
const link = (href, inner) => `<a href="${escape(href)}">${inner}</a>`

const option = (summary, inner, open) =>
  `<details name="periodo"${open ? ' open' : ''}><summary>${escape(summary)}</summary>${inner}</details>`

/** A README cannot run scripts. Details that share a name close each other, which makes a selector. */
function periods(stats) {
  const profile = `https://github.com/${login}`
  return [
    option('Últimos 12 meses', link(profile, picture('numbers', `Números do GitHub de ${login} nos últimos 12 meses`)), true),
    ...stats.years.map(({ year }) =>
      option(String(year), link(`${profile}?tab=overview&from=${year}-01-01&to=${year}-12-31`, picture(`ano-${year}`, `Números do GitHub de ${login} em ${year}`)))),
  ].join('\n')
}

export function readme(stats) {
  // No whitespace between images: GitHub would turn it into uneven gaps.
  const blocks = [
    link(`https://github.com/${login}?tab=repositories`, picture('hero', `${name.join(' ')}. ${tagline}`)),
    ...projects.map((p) => link(p.url, picture(p.id, `${p.title}: ${p.text}`))),
  ]
  return `<!-- Gerado por scripts/render.mjs. Edite scripts/content.mjs. -->\n<p>${blocks.join('')}</p>\n\n${periods(stats)}\n`
}
