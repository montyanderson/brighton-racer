import { relief } from '../grade.js'
import { wall } from '../streets.js'
import { frame } from './frame.js'
import { bookshop, department, northUnit } from './retail.js'
import { pizzeria } from './cafe.js'
import { hotel } from './hotel.js'
import { marketInn, knoops } from './lanes.js'
import { chocolate } from './plan.js'
import { presuming } from './coffeehouse.js'
import { jubilee } from './jubilee.js'

const draw = {
  presuming,
  'bank-wing': presuming,
  library: jubilee,
  pizzeria,
  hotel,
  books: bookshop,
  maxx: department,
  'north-unit': northUnit,
  'market-inn': marketInn,
  knoops,
}
export function chocolateEdge(A, B, height, surf, along, put, register) {
  if (A[0] !== chocolate.x || A[1] !== chocolate.z || B[0] !== -331.8 || B[1] !== 536.6) return false
  const h = height + surf.datum - relief(...chocolate.point(chocolate.door))
  centreBuilding({ ...chocolate, h }, null, surf, along, put, null, register)
  return true
}

export function centreBuilding(site, pts, surf, along, put, roof, register) {
  const build = draw[site.id]
  const previous = surf.datum
  const level = relief(...site.point(site.door))
  surf.datum = level
  const block = (...args) => {
    if (!register) return
    const edge = wall(...args)
    if (pts && args[2] >= 5) edge.plot = surf.plot
    return edge
  }
  build(frame(site, { surf, put, along, level, roof, block }), pts)
  surf.datum = previous
}
