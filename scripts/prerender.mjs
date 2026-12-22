import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const distDir = path.resolve('dist')
const templatePath = path.join(distDir, 'index.html')
const serverEntry = path.join(distDir, 'server', 'entry-server.js')

const template = fs.readFileSync(templatePath, 'utf8')
const { render } = await import(pathToFileURL(serverEntry).href)

function injectRoot(html, appHtml) {
  const next = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
  if (next === html) {
    throw new Error('Could not find an empty #root element to prerender into.')
  }
  return next
}

function hiddenPageHtml(appHtml, { title, description }) {
  let html = template
  html = html.replace(
    '<title>Monthly Furnished Studio near Atlanta Airport | HCP Cottage</title>',
    `<title>${title}</title>`
  )
  html = html.replace(
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${description}" />\n    <meta name="robots" content="noindex, nofollow" />`
  )
  html = html.replace(/\s*<link rel="canonical" href="https:\/\/hcpcottage.com\/" \/>/, '')
  html = html.replace(/\s*<meta property="og:[^"]+" content="[^"]*" \/>/g, '')
  html = html.replace(/\s*<meta name="twitter:[^"]+" content="[^"]*" \/>/g, '')
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
  html = injectRoot(html, appHtml)

  if (!html.includes('<meta name="robots" content="noindex, nofollow" />')) {
    throw new Error('Hidden page HTML is missing robots noindex, nofollow.')
  }
  if (html.includes('2000 Rugby')) {
    throw new Error('Hidden page HTML must not include the street address.')
  }

  return html
}

const homepageHtml = render('/')

if (!homepageHtml || !homepageHtml.includes('Furnished Studio Cottage in Historic College Park')) {
  throw new Error('Prerendered HTML is missing the homepage content.')
}

const html = injectRoot(template, homepageHtml)
fs.writeFileSync(templatePath, html)

const hiddenPages = [
  {
    path: '/house-rules',
    dir: 'house-rules',
    title: 'House Rules Placeholder | HCP Cottage',
    description: 'Placeholder page. House rules will be posted here.',
    mustInclude: ['House Rules', 'House rules will be posted here.', 'Placeholder — not guest-facing rules']
  },
  {
    path: '/checkout-rules',
    dir: 'checkout-rules',
    title: 'Checkout Rules | HCP Cottage',
    description: 'Checkout is at 11:00 AM. Please remove all trash and place it in the bin at the front of the main house, by the carport and front porch.',
    mustInclude: [
      'Checkout Rules',
      'Checkout is at 11:00 AM. Please remove all trash and place it in the bin at the front of the main house, by the carport and front porch.',
      'Please leave towels and linens on the floor by the kitchen sink.',
      'Please do not lock the Schlage lock.',
      'If you have keys, leave them on the coffee table and text a timestamped picture a few minutes before you leave.',
      'After you move your items out of the unit, please take pictures of the space.',
      'There are cameras on the exterior of the property.',
    ],
    mustExclude: [
      'Checkout rules will be posted here.',
      'Placeholder — not guest-facing rules',
      'This page is a placeholder only. Approved guest wording has not been posted.',
      'Placeholder',
    ]
  }
]

for (const page of hiddenPages) {
  const appHtml = render(page.path)
  for (const snippet of page.mustInclude) {
    if (!appHtml.includes(snippet)) {
      throw new Error(`Prerendered ${page.path} is missing: ${snippet}`)
    }
  }
  for (const snippet of page.mustExclude || []) {
    if (appHtml.includes(snippet)) {
      throw new Error(`Prerendered ${page.path} still includes: ${snippet}`)
    }
  }

  const pageHtml = hiddenPageHtml(appHtml, page)
  if (page.path === '/checkout-rules' && pageHtml.includes('Placeholder')) {
    throw new Error('Checkout rules HTML must not include placeholder wording.')
  }
  const outDir = path.join(distDir, page.dir)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml)
}

const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8')
if (sitemap.includes('house-rules') || sitemap.includes('checkout-rules')) {
  throw new Error('sitemap.xml must not include hidden placeholder pages.')
}

const homepage = fs.readFileSync(templatePath, 'utf8')
if (homepage.includes('href="/house-rules"') || homepage.includes('href="/checkout-rules"')) {
  throw new Error('Homepage HTML must not link to hidden placeholder pages.')
}
if (!homepage.includes('<title>Monthly Furnished Studio near Atlanta Airport | HCP Cottage</title>')) {
  throw new Error('Homepage title changed unexpectedly.')
}

fs.rmSync(path.join(distDir, 'server'), { recursive: true, force: true })
console.log(`Prerendered homepage HTML (${html.length} bytes).`)
console.log('Prerendered hidden placeholder pages: /house-rules, /checkout-rules.')
