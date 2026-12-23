import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function hiddenPlaceholderPages() {
  const rewrite = (req, _res, next) => {
    const url = req.url?.split('?')[0]
    if (url === '/house-rules' || url === '/house-rules/') {
      req.url = '/house-rules/index.html'
    } else if (url === '/checkout-rules' || url === '/checkout-rules/') {
      req.url = '/checkout-rules/index.html'
    }
    next()
  }

  return {
    name: 'hidden-placeholder-pages',
    configurePreviewServer(server) {
      server.middlewares.use(rewrite)
    }
  }
}

function availabilityApi() {
  const serveApi = async (req, res, next) => {
    const url = req.url?.split('?')[0]
    if (url === '/api/availability') {
      try {
        const { loadAvailability } = await import('./api/availability.js')
        const payload = await loadAvailability()
        res.statusCode = 200
        res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(payload))
      } catch {
        res.statusCode = 200
        res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({
          availableFrom: '2026-12-28',
          minNights: 31,
          maxMonthsAhead: 6,
          bookedDates: [],
          synced: false,
          updatedAt: new Date().toISOString(),
        }))
      }
      return
    }

    if (url === '/api/request-dates') {
      try {
        const { default: handler } = await import('./api/request-dates.js')
        await handler(req, res)
      } catch {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ ok: false, error: 'Unable to process the date request.' }))
      }
      return
    }

    next()
  }

  return {
    name: 'availability-api',
    configureServer(server) {
      server.middlewares.use(serveApi)
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveApi)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    hiddenPlaceholderPages(),
    availabilityApi(),
  ],
})
