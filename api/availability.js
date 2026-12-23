const AVAILABLE_FROM = '2026-12-28'
const MIN_NIGHTS = 31
const MAX_MONTHS_AHEAD = 6
const CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=600'
const FETCH_TIMEOUT_MS = 8000
const MAX_EVENT_NIGHTS = 800

function pad2(value) {
  return String(value).padStart(2, '0')
}

export function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + days))
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`
}

export function unfoldIcs(icsText) {
  return String(icsText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
}

export function parseIcsDateValue(value) {
  if (!value) return null
  const match = String(value).trim().match(/^(\d{4})(\d{2})(\d{2})/)
  if (!match) return null
  return `${match[1]}-${match[2]}-${match[3]}`
}

function readProperty(block, name) {
  const lines = block.split('\n')
  for (const line of lines) {
    if (line.startsWith(`${name}:`) || line.startsWith(`${name};`)) {
      const separator = line.indexOf(':')
      if (separator !== -1) {
        return line.slice(separator + 1).trim()
      }
    }
  }
  return null
}

function expandNights(start, end) {
  const nights = []
  let cursor = start
  let guard = 0
  while (cursor < end && guard < MAX_EVENT_NIGHTS) {
    nights.push(cursor)
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return nights
}

export function parseBookedDates(icsText) {
  const unfolded = unfoldIcs(icsText)
  const chunks = unfolded.split('BEGIN:VEVENT').slice(1)
  const booked = new Set()

  for (const chunk of chunks) {
    const block = chunk.split('END:VEVENT')[0] || ''
    const status = (readProperty(block, 'STATUS') || '').toUpperCase()
    if (status === 'CANCELLED') {
      continue
    }

    const start = parseIcsDateValue(readProperty(block, 'DTSTART'))
    if (!start) {
      continue
    }

    let end = parseIcsDateValue(readProperty(block, 'DTEND'))
    if (!end || end <= start) {
      end = addDays(start, 1)
    }

    for (const night of expandNights(start, end)) {
      booked.add(night)
    }
  }

  return Array.from(booked).sort()
}

export function fallbackAvailability() {
  return {
    availableFrom: AVAILABLE_FROM,
    minNights: MIN_NIGHTS,
    maxMonthsAhead: MAX_MONTHS_AHEAD,
    bookedDates: [],
    synced: false,
    updatedAt: new Date().toISOString(),
  }
}

function isUsableIcalUrl(value) {
  return typeof value === 'string' && value.startsWith('https://')
}

export async function loadAvailability() {
  const fallback = fallbackAvailability()
  const icalUrl = process.env.HOSPITABLE_ICAL_URL

  if (!isUsableIcalUrl(icalUrl)) {
    return fallback
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(icalUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/calendar, text/plain, */*',
      },
    })

    if (!response.ok) {
      return fallbackAvailability()
    }

    const icsText = await response.text()
    return {
      availableFrom: AVAILABLE_FROM,
      minNights: MIN_NIGHTS,
      maxMonthsAhead: MAX_MONTHS_AHEAD,
      bookedDates: parseBookedDates(icsText),
      synced: true,
      updatedAt: new Date().toISOString(),
    }
  } catch {
    return fallbackAvailability()
  } finally {
    clearTimeout(timeoutId)
  }
}

function sendJson(res, payload) {
  if (typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', CACHE_CONTROL)
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(200).json(payload)
    return
  }
  res.statusCode = 200
  res.end(JSON.stringify(payload))
}

export default async function handler(req, res) {
  const payload = await loadAvailability()
  sendJson(res, payload)
}
