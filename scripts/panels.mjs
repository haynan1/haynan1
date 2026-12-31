// The three kinds of panel: hero, project card, numbers.
import { about, login, name, projects, tagline } from './content.mjs'
import { portrait, portraitCss } from './portrait.mjs'
import { CHAR, INK, TEXT, WIDE, command, escape, panel, text, wrap } from './svg.mjs'

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const LINE = 21

/** A cover slides off the line one character at a time; without motion the line is simply there. */
function typed(x, y, value) {
  const span = (value.length * CHAR).toFixed(1)
  return {
    css: `.cover{transform:translateX(${span}px);animation:type 2.2s steps(${value.length}) .9s both}
@keyframes type{from{transform:none}}
.caret{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}`,
    body: `${text(x, y, value, { cls: 'gold' })}
<g class="cover"><rect x="${x}" y="${y - TEXT}" width="${span}" height="${TEXT + 6}" fill="${INK.ground}"/><rect class="caret" x="${x + 2}" y="${y - TEXT + 1}" width="7" height="${TEXT + 3}" fill="${INK.gold}"/></g>`,
  }
}

export function hero(format, stats) {
  const wide = format === WIDE
  const x = wide ? 400 : format.pad
  const right = format.width - format.pad
  const top = wide ? 44 : 560
  const keyWidth = 10 * CHAR
  const max = Math.floor((right - x - keyWidth) / CHAR)

  const rows = [...about, ...(stats.latest ? [['agora', `${stats.latest.name}, ${shortDate(stats.latest.pushedAt)}`]] : [])]
  const title = typed(x, top + 190, tagline)
  let y = top + 239
  const facts = rows.map(([key, value], i) => {
    const delay = 700 + i * 90
    const lines = wrap(value, max).map((l, j) => text(x + keyWidth, y + j * LINE, l, { delay }))
    const out = [text(x, y, key, { cls: 'leaf', delay }), ...lines].join('\n')
    y += lines.length * LINE + 5
    return out
  })

  const height = wide ? 472 : y + 8
  const body = `${portrait(wide ? { x: 0, y: 0, cell: 2 } : { x: 0, y: 0, cell: format.width / 184 })}
${command(x, top, 'whoami')}
${text(x + 1, top + 72, name[0], { cls: 'display', size: 78, delay: 150 })}
${text(x + 1, top + 148, name[1], { cls: 'display', size: 78, delay: 260 })}
${title.body}
<path d="M${x} ${top + 211}.5H${right}" stroke="${INK.hairline}"/>
${facts.join('\n')}`

  return panel({
    ...format, height, gap: 8, body,
    title: `${name.join(' ')}. ${tagline} ${rows.map(([k, v]) => `${k}: ${v}`).join('. ')}`,
    faces: ['mono', 'strong', 'display'],
    css: `${portraitCss}\n${title.css}`,
  })
}

export function projectCard(format, { title, text: summary, tag }) {
  const { width, pad } = format
  const wide = format === WIDE
  const body = wide
    ? `${text(pad, 34, title, { cls: 'display', size: 22 })}
${text(256, 33, summary, { cls: 'muted' })}
${text(width - pad, 33, tag, { cls: 'leaf', anchor: 'end' })}`
    : `${text(pad, 38, title, { cls: 'display', size: 25 })}
${text(width - pad, 36, tag, { cls: 'leaf', anchor: 'end' })}
${text(pad, 62, summary, { cls: 'muted' })}`
  return panel({ width, height: wide ? 54 : 82, gap: 8, title: `${title}: ${summary}. ${tag}`, faces: ['mono', 'display'], body })
}

/** Days with a contribution, and the longest unbroken run of them. */
export function activity(days) {
  let active = 0
  let longest = 0
  let run = 0
  for (const { count } of days) {
    run = count > 0 ? run + 1 : 0
    active += count > 0 ? 1 : 0
    longest = Math.max(longest, run)
  }
  return { active, longest }
}

/** The most used languages, with the tail folded into "outras". */
export function topLanguages(names, keep = 4) {
  const counts = new Map()
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1)
  const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const rest = sorted.slice(keep).reduce((sum, [, n]) => sum + n, 0)
  return [...sorted.slice(0, keep), ...(rest ? [['outras', rest]] : [])]
}

export function shortDate(iso) {
  // The runner is in UTC; the reader is in Brasília.
  const d = new Date(new Date(iso).getTime() - 3 * 3600_000)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/** One period in numbers: the last 12 months, or a calendar year when `stats.year` is set. */
export function numbers(format, stats) {
  const { width, pad } = format
  const wide = format === WIDE
  const inner = width - 2 * pad
  const { active, longest } = activity(stats.days)
  const unit = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`
  const figures = [
    [stats.contributions.toLocaleString('pt-BR'), stats.contributions === 1 ? 'contribuição' : 'contribuições'],
    [stats.repos.toLocaleString('pt-BR'), stats.year ? (stats.repos === 1 ? 'repositório criado' : 'repositórios criados') : 'repositórios públicos'],
    [unit(active), 'com código'],
    [unit(longest), 'maior sequência'],
  ]
  const perRow = wide ? 4 : 2
  const blocks = figures.map(([value, label], i) => {
    const x = pad + (i % perRow) * (inner / perRow)
    const y = 112 + Math.floor(i / perRow) * 92
    return `${text(x - 1, y, value, { cls: 'display', size: 44, delay: 150 + i * 90 })}\n${text(x, y + 24, label, { cls: 'muted', delay: 150 + i * 90 })}`
  })

  const period = stats.year ? `ano ${stats.year}` : 'últimos 12 meses'
  const bar = wide ? 172 : 264
  const languages = topLanguages(stats.languages)
  const total = languages.reduce((sum, [, n]) => sum + n, 0)
  const inks = [INK.gold, INK.bone, INK.leaf, INK.wall, INK.rest]
  const gapX = 3
  const usable = inner - gapX * (languages.length - 1)
  let x = pad
  const segments = languages.map(([, n], i) => {
    const w = (n / total) * usable
    const out = `<rect x="${x.toFixed(1)}" y="${bar}" width="${w.toFixed(1)}" height="10" fill="${inks[i]}"/>`
    x += w + gapX
    return out
  })

  let lx = pad
  let ly = bar + 36
  const legend = languages.map(([label, n], i) => {
    const w = 16 + `${label} ${n}`.length * CHAR
    if (lx + w > width - pad) {
      lx = pad
      ly += LINE + 2
    }
    const out = `<rect x="${lx}" y="${ly - 9}" width="9" height="9" fill="${inks[i]}"/><text x="${lx + 16}" y="${ly}">${escape(label)} <tspan class="muted">${n}</tspan></text>`
    lx += w + 22
    return out
  })

  return panel({
    ...format, height: languages.length ? ly + 26 : bar - 8,
    title: `GitHub de ${login}, ${period}: ${figures.map(([v, l]) => `${v} ${l}`).join(', ')}${languages.length ? `. Linguagem principal por repositório: ${languages.map(([l, n]) => `${l} ${n}`).join(', ')}` : ''}`,
    faces: ['mono', 'strong', 'display'],
    body: [command(pad, 44, stats.year ? `stats --ano ${stats.year}` : 'stats --12-meses'), ...blocks, ...segments, ...legend].join('\n'),
  })
}

export { projects }
