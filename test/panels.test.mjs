import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { projects } from '../scripts/content.mjs'
import { shape } from '../scripts/github.mjs'
import { activity, hero, numbers, projectCard, shortDate, topLanguages } from '../scripts/panels.mjs'
import { decode } from '../scripts/portrait.mjs'
import { readme } from '../scripts/readme.mjs'
import { CHAR, PHONE, WIDE, escape, wrap } from '../scripts/svg.mjs'

const days = (...counts) => counts.map((count) => ({ count }))
const stats = {
  repos: 36, contributions: 1506, days: days(1, 2, 0, 1), languages: ['Python', 'Python', 'Shell'],
  latest: { name: 'a<b>&"c"', pushedAt: '2026-12-31T01:00:00Z' },
}

test('activity counts active days and the longest run', () => {
  assert.deepEqual(activity([]), { active: 0, longest: 0 })
  assert.deepEqual(activity(days(1, 4, 1, 0, 1, 1)), { active: 5, longest: 3 })
  assert.deepEqual(activity(days(0, 0)), { active: 0, longest: 0 })
})

test('languages are ranked and the tail is folded', () => {
  assert.deepEqual(topLanguages(['B', 'A', 'B', 'C'], 2), [['B', 2], ['A', 1], ['outras', 1]])
  assert.deepEqual(topLanguages([]), [])
})

test('dates follow Brasília, not UTC', () => {
  assert.equal(shortDate('2026-12-31T01:00:00Z'), '30 dez')
})

test('forks, archives, unlisted repositories and the profile itself never become "agora"', () => {
  const node = (name, extra) => ({ name, isFork: false, isArchived: false, pushedAt: 'x', primaryLanguage: null, ...extra })
  const result = shape('me', {
    repositories: { totalCount: 5, nodes: [node('me'), node('f', { isFork: true }), node('old', { isArchived: true }), node('hidden'), node('app')] },
    contributionsCollection: { contributionCalendar: { totalContributions: 0, weeks: [] } },
  }, ['hidden'])
  assert.equal(result.latest.name, 'app')
})

test('text wraps within the limit and markup is escaped', () => {
  assert.ok(wrap('um dois três quatro cinco', 9).every((l) => l.length <= 9))
  assert.equal(escape(`<a b="c">&'`), '&lt;a b=&quot;c&quot;&gt;&amp;&#39;')
})

test('the portrait decodes to a full grid of known inks', () => {
  const data = JSON.parse(readFileSync(new URL('../data/portrait.json', import.meta.url), 'utf8'))
  const grid = decode(data)
  assert.equal(grid.length, data.rows)
  assert.ok(grid.every((r) => r.length === data.cols && r.every((v) => v >= 0 && v <= 3)))
})

test('panels are self-contained and survive hostile or missing data', () => {
  for (const format of [WIDE, PHONE]) {
    const svgs = [hero(format, stats), hero(format, { ...stats, latest: undefined }), numbers(format, stats), numbers(format, { ...stats, languages: [], days: [] }), ...projects.map((p) => projectCard(format, p))]
    for (const svg of svgs) {
      assert.doesNotMatch(svg, /undefined|NaN|<b>/)
      assert.doesNotMatch(svg.replace('http://www.w3.org/2000/svg', ''), /https?:\/\//)
    }
  }
})

test('project summaries fit one line on a phone', () => {
  const max = Math.floor((PHONE.width - 2 * PHONE.pad) / CHAR)
  for (const p of projects) assert.ok(p.text.length <= max, `${p.title}: ${p.text.length} > ${max}`)
})

test('every image in the README has a link and alt text', () => {
  const md = readme()
  assert.equal(md.match(/<a href=/g).length, projects.length + 2)
  assert.doesNotMatch(md, /alt=""/)
})
