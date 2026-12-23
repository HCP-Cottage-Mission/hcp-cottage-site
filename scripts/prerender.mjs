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
if (!homepageHtml.includes('id="booking"')) {
  throw new Error('Prerendered HTML is missing the #booking section.')
}
if (
  !homepageHtml.includes('id="availability-calendar"') ||
  !homepageHtml.includes('31-night minimum stay: select a check-in date, then use the arrow to advance to the next month to check your checkout date.')
) {
  throw new Error('Prerendered HTML is missing the availability calendar.')
}
if (
  !homepageHtml.includes('id="request-dates"') ||
  !homepageHtml.includes('Request Dates') ||
  !homepageHtml.includes('No payment required now.')
) {
  throw new Error('Prerendered HTML is missing the Request Dates form.')
}
if (
  homepageHtml.includes('cdn.hsptb.com') ||
  homepageHtml.includes('booking.hospitable.com') ||
  homepageHtml.includes('direct-booking-widget')
) {
  throw new Error('Prerendered HTML still includes the Hospitable booking widget.')
}

const html = injectRoot(template, homepageHtml)
fs.writeFileSync(templatePath, html)

const hiddenPages = [
  {
    path: '/house-rules',
    dir: 'house-rules',
    title: 'House Rules | HCP Cottage',
    description: 'Please do not remove the furniture on the covered deck. During pollen season, keep the deck furniture covered when it is not in use.',
    mustInclude: [
      'House Rules',
      'Please do not remove the furniture on the covered deck. During pollen season, keep the deck furniture covered when it is not in use.',
      'Please use the black hand towels for makeup removal.',
      'A starter supply of paper towels, toilet tissue, dish detergent, and washing powder may be available. Housekeeping is available upon request.',
      'There is no smoking anywhere on the property.',
      'No pets are allowed.',
      'No guests under 21 is preferred.',
      'Outdoor noise must be kept to a minimum, such as soft talking voices, from 10 PM to 10 AM daily.',
      'Two guests are allowed to stay overnight and full-time. No more than 6 guests may be present at any time, including visitors.',
      'Please meet your guests at the gate. You may leave the gate open if you are expecting several guests. Otherwise, the gate should remain locked.',
      'Gate and cottage door codes are strictly for registered guests and must not be shared with visitors or non-registered guests.',
      'Physical items issued at check-in (1 cottage key card, 1 gate key card, 1 emergency key for the cottage door top Schlage lock, and 1 mailbox key) must all be returned at checkout.',
      'Lost or unreturned items are subject to replacement and rekeying fees: $100 per lost key card (cottage or gate), $150 for the cottage door top Schlage emergency key, and $75 for the mailbox key.',
      'Street parking only (up to 2 vehicles). The driveway cannot be blocked at any time. The turnaround in front of the house may be used for loading and unloading only, for up to 60 minutes.',
      'Please take trash to the area by the carport and porch. All trash must be in a trash bag, and the bag must be tied.',
      'Please do not go on the porch at the front of the house unless you are picking up a delivery package. Packages are mostly left on the front porch of the main house, depending on the delivery service.',
      'The mini HVAC unit takes a few minutes to come on when you switch modes.',
      'Please keep the TV and mini-split remotes in the area of the coffee table.',
      'There are cameras on the exterior of the property.',
    ],
    mustExclude: [
      'House rules will be posted here.',
      'Placeholder — not guest-facing rules',
      'This page is a placeholder only. Approved guest wording has not been posted.',
      'Placeholder',
    ]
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
  if ((page.path === '/checkout-rules' || page.path === '/house-rules') && pageHtml.includes('Placeholder')) {
    throw new Error(`${page.path} HTML must not include placeholder wording.`)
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
