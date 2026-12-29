import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import Babel from '@babel/standalone'
import { build } from 'esbuild'

const ADDRESS = 'https://hamproductions.github.io/ear-trainer/drills/'
const SITE = ['app.css', 'tailwind.css', 'icon.svg', 'og.jpg', 'licenses.txt', 'lib']
const PRESETS = ['react', ['env', { modules: false }]]

rmSync('dist', { recursive: true, force: true })
for (const file of SITE) cpSync(file, `dist/${file}`, { recursive: true })

const { code } = Babel.transform(readFileSync('app.jsx', 'utf8'), { presets: PRESETS, filename: 'app.jsx' })
await build({ stdin: { contents: code, resolveDir: '.', sourcefile: 'app.js' }, bundle: true, minify: true, format: 'iife', target: 'es2015', charset: 'utf8', outfile: 'dist/app.js' })

const version = (file) => createHash('sha256').update(readFileSync(`dist/${file}`)).digest('hex').slice(0, 8)
const page = readFileSync('index.html', 'utf8').replace(/(src|href)="([\w./-]+\.(?:js|css))"/g, (_, attribute, file) => `${attribute}="${file}?v=${version(file)}"`)
writeFileSync('dist/index.html', page)

const files = [...page.matchAll(/(?:src|href)="([\w./-]+\.\w+)(?:\?v=\w+)?"/g)].map(([, file]) => file)
assert(files.length >= 7, 'the page names too few files')
for (const file of files) assert(existsSync(`dist/${file}`), `${file} is missing`)
for (const [url] of page.matchAll(/https:\/\/hamproductions\.github\.io[^"]*/g)) assert(url.startsWith(ADDRESS), `${url} is another address`)
console.log(`${files.length} files named by the page, all there, every address right`)
