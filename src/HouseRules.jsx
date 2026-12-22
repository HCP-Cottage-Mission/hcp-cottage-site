import PlaceholderPage from './PlaceholderPage.jsx'

const houseRules = [
  'Please do not remove the furniture on the covered deck. During pollen season, keep the deck furniture covered when it is not in use.',
  'Please use the black hand towels for makeup removal.',
  'A starter supply of paper towels, toilet tissue, dish detergent, and washing powder may be available. Housekeeping is available upon request.',
  'There is no smoking anywhere on the property.',
  'No pets are allowed.',
  'No guests under 21 is preferred.',
  'Outdoor noise must be kept to a minimum, such as soft talking voices, from 10 PM to 10 AM daily.',
  'Two guests are allowed to stay overnight and full-time. No more than 6 guests may be present at any time, including visitors.',
  'Please meet your guests at the gate. You may leave the gate open if you are expecting several guests. Otherwise, the gate should remain locked.',
  'Please take trash to the area by the carport and porch. All trash must be in a trash bag, and the bag must be tied.',
  'Please do not go on the porch at the front of the house unless you are picking up a delivery package. Packages are mostly left on the front porch of the main house, depending on the delivery service.',
  'The mini HVAC unit takes a few minutes to come on when you switch modes.',
  'Please keep the TV and mini-split remotes in the area of the coffee table.',
  'There are cameras on the exterior of the property.',
]

function HouseRules() {
  return (
    <PlaceholderPage
      heading="House Rules"
      paragraphs={houseRules}
      placeholder={false}
    />
  )
}

export default HouseRules
