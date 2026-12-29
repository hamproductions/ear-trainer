import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs'

const ADDRESS = 'https://hamproductions.github.io/ear-trainer/'
const SITE = ['index.html', 'app.css', 'app.js', 'tailwind.css', 'icon.svg', 'og.jpg', 'licenses.txt', 'lib']
const page = readFileSync('index.html', 'utf8')
const version = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)

const files = [...page.matchAll(/(?:src|href)="([\w./-]+\.\w+)(?:\?v=(\w+))?"/g)]
assert(files.length >= 7, 'the page names too few files')
for (const [, file, stamp] of files) {
  assert(existsSync(file), `${file} is missing`)
  if (stamp) assert.equal(stamp, version(file), `${file} has changed, its ?v= in index.html has not`)
}
for (const [url] of page.matchAll(/https:\/\/hamproductions\.github\.io[^"]*/g)) assert(url.startsWith(ADDRESS), `${url} is another address`)

rmSync('dist', { recursive: true, force: true })
for (const file of SITE) cpSync(file, `dist/${file}`, { recursive: true })
console.log(`${files.length} files named by the page, all there, every address right`)
