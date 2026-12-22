export function normalizePathname(pathname = '/') {
  const path = String(pathname).split('?')[0].split('#')[0]
  if (!path || path === '/') return '/'
  return path.endsWith('/') ? path.slice(0, -1) : path
}

export function getPage(pathname) {
  const path = normalizePathname(pathname)
  if (path === '/house-rules') return 'house-rules'
  if (path === '/checkout-rules') return 'checkout-rules'
  return 'home'
}
