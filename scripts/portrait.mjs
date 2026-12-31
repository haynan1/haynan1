// Draws the three-ink bitmap made by tools/portrait.py as a handful of compact paths.
import { readFileSync } from 'node:fs'
import { INK } from './svg.mjs'

const BONE = 1
const GOLD = 2
const WALL = 3
const FLAMES = 4

export function decode({ cols, rows, ink }) {
  const packed = Buffer.from(ink, 'base64')
  return Array.from({ length: rows }, (_, y) =>
    Array.from({ length: cols }, (_, x) => {
      const i = y * cols + x
      return (packed[i >> 2] >> ((i & 3) * 2)) & 3
    }),
  )
}

/** Horizontal runs of one ink, as strokes one cell high. `pick` splits an ink into groups. */
function strokes(grid, ink, pick) {
  const groups = new Map()
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== ink) continue
      const key = pick(x, y)
      let end = x + 1
      while (row[end] === ink && pick(end, y) === key) end++
      groups.set(key, `${groups.get(key) ?? ''}M${x} ${y}.5h${end - x}`)
      x = end - 1
    }
  })
  return [...groups].sort(([a], [b]) => a - b)
}

/** Neighbouring lights share a flame, so clusters flicker together rather than as noise. */
const flame = (x, y) => (Math.floor(x / 9) * 7 + Math.floor(y / 9) * 13) % FLAMES

export function portrait({ x, y, cell }) {
  const grid = decode(JSON.parse(readFileSync(new URL('../data/portrait.json', import.meta.url), 'utf8')))
  const wall = strokes(grid, WALL, () => 0).map(([, d]) => `<path class="wall" d="${d}"/>`)
  const lights = strokes(grid, GOLD, flame).map(([k, d]) => `<path class="flame f${k}" d="${d}"/>`)
  const figure = strokes(grid, BONE, () => 0).map(([, d]) => `<path class="figure" d="${d}"/>`)
  // A hair over one cell high, so scaled rows overlap instead of showing seams.
  return `<g stroke-width="1.04" transform="translate(${x} ${y}) scale(${cell})" fill="none">\n${[...wall, ...lights, ...figure].join('\n')}\n</g>`
}

export const portraitCss = `.wall{stroke:${INK.wall}}.figure{stroke:${INK.bone};animation:develop 1.8s ease-out .3s both}
.flame{stroke:${INK.gold};animation:flicker 5s ease-in-out infinite}
.f1{animation-duration:6.7s;animation-delay:-2s}.f2{animation-duration:4.3s;animation-delay:-3s}.f3{animation-duration:7.9s;animation-delay:-5s}
@keyframes develop{from{opacity:0}}
@keyframes flicker{0%,100%{opacity:1}35%{opacity:.62}50%{opacity:.86}70%{opacity:.7}}`
