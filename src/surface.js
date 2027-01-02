import { bayFloor } from './valet/plan.js'
import { domeFloor } from './dome/plan.js'
import { piazzaFloor } from './piazzaPlan.js'
import { yard, rise } from './freshfield/plan.js'
import { turfAt } from './turfPlan.js'
import { campusFloor } from './marinePlan.js'
import { inBay } from './hospitalPlan.js'
import { serviceYard } from './workshopPlan.js'
import { sportsFloor } from './volleyPlan.js'
import { inHall } from './firePlan.js'
import { upperLip } from './terracePlan.js'
import { parkingArea } from './lotPlan.js'
import { plaza } from './leisurePlan.js'
import { parkingFloor } from './deckPlan.js'
import { bridgeHeight, inTunnel } from './viaductPlan.js'
import { shelter, deckHeight } from './harbourPlan.js'
import { esplanadeHeight } from './esplanadePlan.js'
import { platformHeight } from './excursionPlan.js'
import { skateHeight } from './skatePlan.js'
import { inPool } from './lidoPlan.js'
import { onPitch } from './falmerPlan.js'
import { groyneHeight } from './groynePlan.js'
import { terrain } from './hills.js'
import { relief } from './grade.js'
import { onPier } from './pier.js'
import { gardenHeight } from './park.js'
import { foreshore } from './channel.js'
import { shingleIndex } from './tyres.js'
import { cliffHeight } from './cliffPlan.js'
import { survey, roadMargin } from './streets.js'
import { inMarket } from './marketPlan.js'
import { jumpHeight } from './jumps.js'
import { gardenFloor, palace } from './royal/plan.js'
import { squareHeight } from './valley/plan.js'
import { across, along } from './gardnerPlan.js'

const beach = shingleIndex(survey.land, foreshore())
export function shingleAt(x, z) {
  if (
    !beach(x, z) ||
    piazzaFloor(x, z) != null ||
    onPier(x, z) ||
    deckHeight(x, z) != null ||
    groyneHeight(x, z) != null ||
    jumpHeight(x, z) > 0 ||
    skateHeight(x, z) != null
  )
    return false
  if (x > 1960 && x < 2026 && z > 1393 && z < 1443 && bayFloor(x, z, relief) != null) return false
  if (x >= 3040 && z >= 1496 && cliffHeight(x, z, relief) != null) return false
  return roadMargin(x, z) > 0.16
}
// Terrain is the road surface in the centre. Paving and the road ribbons in
// the outer districts are raised above the triangulated landscape.
export function grade(x, z) {
  const spray = bayFloor(x, z, relief)
  if (spray != null) return spray
  if (yard(x, z)) return relief(x, z) + rise(x, z)
  const campus = campusFloor(x, z, relief)
  if (campus != null) return campus
  const club = sportsFloor(x, z)
  if (club != null) return club
  const lip = upperLip(x, z)
  if (lip != null) return lip
  const deckY = esplanadeHeight(x, z)
  if (deckY != null) return deckY
  const station = platformHeight(x, z, relief)
  if (station != null) return station
  const pad = skateHeight(x, z)
  if (pad != null) return relief(x, z) + pad
  if (inMarket(x, z)) return 0.105
  const y = terrain(x, z)
  if (deckHeight(x, z) != null || groyneHeight(x, z) != null) return y
  if (inPool(x, z)) return y - 0.05
  if (onPitch(x, z)) return y + 0.078
  if (turfAt(x, z)) return y + 0.153
  if (inBay(x, z)) return relief(x, z) + 0.19
  if (inHall(x, z) || serviceYard(x, z) || parkingArea(x, z)) return Math.max(y, relief(x, z) + 0.177)
  if (y < -5 || onPier(x, z)) return y
  const auditorium = domeFloor(x, z, relief)
  if (auditorium != null) return auditorium
  if (x > -174 && x < -90 && z > 377 && z < 480) {
    const floor = gardenFloor(x, z, relief(palace.x, palace.z))
    if (floor != null) return floor
  }
  if (x > 8 && x < 60 && z > -275 && z < -150) {
    const height = squareHeight(x, z)
    if (height) return y + height
  }
  const outer = x < -2250 || x > 2670 || z < -897 || z > 1590
  if (x > -310 && x < -250 && z > 57 && z < 200) {
    const u = Math.abs(across(x, z)),
      v = along(x, z)
    if (v > 4 && v < 145 && u < 6) return y + (u > 2.67 ? 0.132 : 0.008)
  }
  const edge = roadMargin(x, z)
  if (edge < 0) return y + (outer ? 0.091 : 0.008)
  if (edge < 1.75) return y + (outer ? 0.066 : 0.095)
  return y + gardenHeight(x, z)
}
// Match the phases used by the channel vertex shader.
export function swell(x, z, t, rain) {
  return (
    -9.16 +
    (rain ? 1.64 : 1) *
      (1 - 0.81 * shelter(x, z)) *
      (0.18 * Math.sin((-0.28 * x + 0.96 * z) * 0.31 + t * 1.7) +
        0.095 * Math.sin((0.26 * x + 0.966 * z) * 0.67 + t * 2.56) +
        0.052 * Math.sin((-0.55 * x + 0.84 * z) * 1.04 + t * 3.21))
  )
}
export function drivingSurface(x, z, t, rain, below = false, prior, heading) {
  const square = piazzaFloor(x, z, prior)
  if (square != null) return square
  const carPark = parkingFloor(x, z, prior)
  if (carPark != null) return carPark
  let y = below && onPier(x, z) ? relief(x, z) : grade(x, z)
  const bridge = bridgeHeight(x, z, prior, heading)
  if (bridge != null) y = Math.max(y, bridge)
  if (plaza(x, z)) y = Math.max(y, relief(x, z) + 0.193)
  if (inTunnel(x, z)) y = Math.max(y, relief(x, z) + 0.186)
  return y < -8.8 ? Math.max(y, swell(x, z, t, rain) - 0.43) : y + jumpHeight(x, z)
}
