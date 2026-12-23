import nodemailer from 'nodemailer'
import { loadAvailability } from './availability.js'

const AVAILABLE_FROM = '2026-12-28'
const MIN_NIGHTS = 31
const TO_ADDRESS = 'info@hcpcottage.com'

function pad2(value) {
  return String(value).padStart(2, '0')
}

function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + days))
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`
}

function nightsBetween(moveIn, moveOut) {
  const start = Date.UTC(...moveIn.split('-').map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))))
  const end = Date.UTC(...moveOut.split('-').map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))))
  return Math.round((end - start) / 86400000)
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function trimText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function rangeContainsBookedNight(moveIn, moveOut, bookedDates) {
  const booked = new Set(bookedDates || [])
  let cursor = moveIn
  while (cursor < moveOut) {
    if (booked.has(cursor)) return true
    cursor = addDays(cursor, 1)
  }
  return false
}

export function parseRequestBody(body) {
  if (!body) return {}
  if (typeof body === 'string') {
    try {
      return JSON.parse(body)
    } catch {
      return {}
    }
  }
  if (typeof body === 'object') return body
  return {}
}

export function validateDateRequest(payload) {
  const fullName = trimText(payload.fullName)
  const email = trimText(payload.email)
  const phone = trimText(payload.phone)
  const moveIn = trimText(payload.moveIn)
  const moveOut = trimText(payload.moveOut)
  const guests = Number(payload.guests)
  const secondAdultEmail = trimText(payload.secondAdultEmail)
  const notes = trimText(payload.notes)
  const honeypot = trimText(payload.company || payload.website)

  if (honeypot) {
    return { honeypot: true }
  }

  const errors = []
  if (!fullName) errors.push('Full name is required.')
  if (!isEmail(email)) errors.push('A valid email address is required.')
  if (!phone) errors.push('Phone number is required.')
  if (!isIsoDate(moveIn)) errors.push('Move-in date is required.')
  if (!isIsoDate(moveOut)) errors.push('Move-out date is required.')
  if (guests !== 1 && guests !== 2) errors.push('Number of guests must be 1 or 2.')
  if (secondAdultEmail && !isEmail(secondAdultEmail)) errors.push('Second adult email must be valid.')

  if (isIsoDate(moveIn) && moveIn < AVAILABLE_FROM) {
    errors.push('Move-in must be on or after December 28, 2026.')
  }

  let nights = 0
  if (isIsoDate(moveIn) && isIsoDate(moveOut)) {
    nights = nightsBetween(moveIn, moveOut)
    if (nights < MIN_NIGHTS) {
      errors.push('Stays must be at least 31 nights.')
    }
  }

  return {
    honeypot: false,
    errors,
    value: {
      fullName,
      email,
      phone,
      moveIn,
      moveOut,
      nights,
      guests,
      secondAdultEmail,
      notes,
    },
  }
}

function buildEmailBody(value) {
  return [
    'New date request for HCP Cottage',
    '',
    `Full name: ${value.fullName}`,
    `Email: ${value.email}`,
    `Phone: ${value.phone}`,
    `Move-in: ${value.moveIn}`,
    `Move-out: ${value.moveOut}`,
    `Nights: ${value.nights}`,
    `Guests: ${value.guests}`,
    `Second adult's email: ${value.secondAdultEmail || '—'}`,
    `Notes: ${value.notes || '—'}`,
  ].join('\n')
}

async function readJsonBody(req) {
  if (req.body !== undefined) {
    return parseRequestBody(req.body)
  }

  const chunks = []
  for await (const chunk of req) {
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks.map((chunk) => (Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))).toString('utf8')
  return parseRequestBody(raw)
}

function sendJson(res, status, payload) {
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(status).json(payload)
    return
  }
  res.statusCode = status
  res.end(JSON.stringify(payload))
}

export async function handleDateRequest(payload) {
  const parsed = validateDateRequest(payload || {})
  if (parsed.honeypot) {
    return { status: 200, body: { ok: true } }
  }
  if (parsed.errors.length > 0) {
    return { status: 400, body: { ok: false, error: parsed.errors[0] } }
  }

  try {
    const availability = await loadAvailability()
    if (availability.synced && rangeContainsBookedNight(parsed.value.moveIn, parsed.value.moveOut, availability.bookedDates)) {
      return { status: 400, body: { ok: false, error: 'Those dates include unavailable nights.' } }
    }
  } catch {
    // Availability lookup failures should not block a date request.
  }

  if (!process.env.SMTP_PASS) {
    return {
      status: 503,
      body: { ok: false, configured: false, error: 'Email delivery is not configured yet.' },
    }
  }

  const port = Number(process.env.SMTP_PORT || 465)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER || 'info@hcpcottage.com',
      pass: process.env.SMTP_PASS,
    },
  })

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER || 'info@hcpcottage.com',
      to: TO_ADDRESS,
      replyTo: parsed.value.email,
      subject: `Date Request: ${parsed.value.fullName} (${parsed.value.moveIn} to ${parsed.value.moveOut}, ${parsed.value.nights} nights)`,
      text: buildEmailBody(parsed.value),
    })
    return { status: 200, body: { ok: true } }
  } catch {
    return { status: 502, body: { ok: false, error: 'Unable to send the date request right now.' } }
  }
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' })
    return
  }

  try {
    const payload = await readJsonBody(req)
    const result = await handleDateRequest(payload)
    sendJson(res, result.status, result.body)
  } catch {
    sendJson(res, 500, { ok: false, error: 'Unable to process the date request.' })
  }
}
