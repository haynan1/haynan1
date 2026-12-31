// Palette, type and the frame every panel shares.
import { readFileSync } from 'node:fs'

export const INK = {
  ground: '#0b100d',
  bone: '#ece8da',
  muted: '#93a094',
  gold: '#f2b866',
  leaf: '#7fc79a',
  wall: '#2f6b4a',
  hairline: '#243029',
  rest: '#56655b',
}

/** Commit Mono advances 0.6 em for every glyph. */
export const MONO_ADVANCE = 0.6
export const TEXT = 13
export const CHAR = TEXT * MONO_ADVANCE

/** Desktop and phone get separate drawings: one scaled-down image would be unreadable on a phone. */
export const WIDE = { name: 'wide', width: 840, pad: 28 }
export const PHONE = { name: 'phone', width: 420, pad: 24 }

const FACES = {
  mono: ['mono', 400, 'commit-mono-latin-400-normal.woff2'],
  strong: ['mono', 600, 'commit-mono-latin-600-normal.woff2'],
  display: ['display', 400, 'redaction-50-latin-400-normal.woff2'],
}

/** GitHub serves these as images, which cannot fetch anything, so the fonts travel inside. */
function fontFace(key) {
  const [family, weight, file] = FACES[key]
  const data = readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString('base64')
  return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${data})format("woff2")}`
}

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c])

export function text(x, y, value, { cls = '', size, delay, anchor } = {}) {
  const style = [size && `font-size:${size}px`, delay !== undefined && `animation-delay:${delay}ms`].filter(Boolean).join(';')
  const classes = [cls, delay !== undefined && 'enter'].filter(Boolean).join(' ')
  return `<text x="${x}" y="${y}"${classes && ` class="${classes}"`}${style && ` style="${style}"`}${anchor ? ` text-anchor="${anchor}"` : ''}>${escape(value)}</text>`
}

export function command(x, y, value) {
  return `<text x="${x}" y="${y}" class="strong"><tspan class="leaf">haynan@github:~$ </tspan>${escape(value)}</text>`
}

/** Greedy wrap by character count, which is exact in a monospaced face. */
export function wrap(value, max) {
  const lines = ['']
  for (const word of value.split(' ')) {
    const last = lines.at(-1)
    if (last && last.length + 1 + word.length > max) lines.push(word)
    else lines[lines.length - 1] = last ? `${last} ${word}` : word
  }
  return lines
}

/** `gap` is transparent space under the card, so stacked images keep an even rhythm. */
export function panel({ width, height, title, faces, css = '', body, gap = 0 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height + gap}" viewBox="0 0 ${width} ${height + gap}" role="img" aria-label="${escape(title)}">
<title>${escape(title)}</title>
<style>${faces.map(fontFace).join('')}
text{font:400 ${TEXT}px mono,ui-monospace,Consolas,monospace;fill:${INK.bone}}
.strong{font-weight:600}.muted{fill:${INK.muted}}.gold{fill:${INK.gold}}.leaf{fill:${INK.leaf}}
.display{font-family:display,Georgia,serif}
.enter{animation:enter .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes enter{from{opacity:0;transform:translateY(5px)}}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<clipPath id="card"><rect width="${width}" height="${height}" rx="14"/></clipPath>
<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="${INK.ground}"/>
${body}
</g>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="13.5" fill="none" stroke="${INK.hairline}"/>
</svg>
`
}
