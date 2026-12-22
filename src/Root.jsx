import App from './App.jsx'
import HouseRules from './HouseRules.jsx'
import CheckoutRules from './CheckoutRules.jsx'
import { getPage } from './routes.js'

function Root({ pathname }) {
  const page = getPage(pathname)

  if (page === 'house-rules') {
    return <HouseRules />
  }

  if (page === 'checkout-rules') {
    return <CheckoutRules />
  }

  return <App />
}

export default Root
