import { renderToString } from 'react-dom/server'
import Root from './Root.jsx'

export function render(url = '/') {
  return renderToString(<Root pathname={url} />)
}
