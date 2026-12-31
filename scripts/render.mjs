// Draws every panel and the README. Usage: GITHUB_TOKEN=... node scripts/render.mjs
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { login, unlisted } from './content.mjs'
import { fetchStats } from './github.mjs'
import { hero, numbers, projectCard, projects } from './panels.mjs'
import { readme } from './readme.mjs'
import { PHONE, WIDE } from './svg.mjs'

const root = new URL('../', import.meta.url)
const stats = await fetchStats(login, process.env.GITHUB_TOKEN, unlisted)

for (const format of [WIDE, PHONE]) {
  const dir = new URL(`assets/${format.name}/`, root)
  await rm(dir, { recursive: true, force: true }) // drops cards of removed projects
  await mkdir(dir, { recursive: true })
  const files = { hero: hero(format, stats), numbers: numbers(format, stats) }
  for (const year of stats.years) files[`ano-${year.year}`] = numbers(format, year)
  for (const project of projects) files[project.id] = projectCard(format, project)
  await Promise.all(Object.entries(files).map(([id, svg]) => writeFile(new URL(`${id}.svg`, dir), svg)))
  const size = Object.values(files).reduce((sum, svg) => sum + svg.length, 0)
  console.log(`${format.name}: ${Object.keys(files).length} panels, ${(size / 1024).toFixed(0)} KiB`)
}
await writeFile(new URL('README.md', root), readme(stats))
