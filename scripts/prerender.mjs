// Writes the page markup into index.html so content is readable before JS runs.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { render } from '../dist-ssr/entry-server.js'

const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('Prerender marker not found')
writeFileSync(file, html.replace('<!--app-->', () => render()))
rmSync('dist-ssr', { recursive: true, force: true })
