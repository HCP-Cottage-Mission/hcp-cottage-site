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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    hiddenPlaceholderPages(),
  ],
})
