import PlaceholderPage from './PlaceholderPage.jsx'

const checkoutRules = [
  'Checkout is at 11:00 AM. Please remove all trash and place it in the bin at the front of the main house, by the carport and front porch.',
  'Please leave towels and linens on the floor by the kitchen sink.',
  'Please do not lock the Schlage lock.',
  'If you have keys, leave them on the coffee table and text a timestamped picture a few minutes before you leave.',
  'After you move your items out of the unit, please take pictures of the space.',
  'There are cameras on the exterior of the property.',
]

function CheckoutRules() {
  return (
    <PlaceholderPage
      heading="Checkout Rules"
      paragraphs={checkoutRules}
      placeholder={false}
    />
  )
}

export default CheckoutRules
