import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const distDir = path.resolve('dist')
const templatePath = path.join(distDir, 'index.html')
const serverEntry = path.join(distDir, 'server', 'entry-server.js')

const template = fs.readFileSync(templatePath, 'utf8')
const { render } = await import(pathToFileURL(serverEntry).href)
const appHtml = render()

if (!appHtml || !appHtml.includes('Furnished Studio Cottage in Historic College Park')) {
  throw new Error('Prerendered HTML is missing the homepage content.')
}

const html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

if (html === template) {
  throw new Error('Could not find an empty #root element to prerender into.')
}

fs.writeFileSync(templatePath, html)
fs.rmSync(path.join(distDir, 'server'), { recursive: true, force: true })
console.log(`Prerendered homepage HTML (${html.length} bytes).`)
