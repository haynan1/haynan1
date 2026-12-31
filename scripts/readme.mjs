// README.md is generated so links, alt text and images can never drift from content.mjs.
import { login, name, projects, tagline } from './content.mjs'
import { escape } from './svg.mjs'

const picture = (id, alt) =>
  `<picture><source media="(max-width: 600px)" srcset="assets/phone/${id}.svg"><img src="assets/wide/${id}.svg" width="100%" align="top" alt="${escape(alt)}"></picture>`
const link = (href, inner) => `<a href="${escape(href)}">${inner}</a>`

export function readme() {
  // No whitespace between images: GitHub would turn it into uneven gaps.
  const blocks = [
    link(`https://github.com/${login}?tab=repositories`, picture('hero', `${name.join(' ')}. ${tagline}`)),
    ...projects.map((p) => link(p.url, picture(p.id, `${p.title}: ${p.text}`))),
    link(`https://github.com/${login}`, picture('numbers', `Números do GitHub de ${login}`)),
  ]
  return `<!-- Gerado por scripts/render.mjs. Edite scripts/content.mjs. -->\n<p>${blocks.join('')}</p>\n`
}
