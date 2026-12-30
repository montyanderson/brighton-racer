import { beachRacers } from './beachRacers.js'
import { civicFleet } from './civicFleet.js'
import { cityFleet } from './cityFleet.js'
import { highStreet } from './highStreet.js'
import { veteran } from './veteranCars.js'
import { speedway } from './speedway.js'
export function promenade(k) {
  if (k.spec.slot <= 80) speedway(k)
  else if (k.spec.slot <= 83) veteran(k)
  else if (k.spec.slot <= 88) highStreet(k)
  else if (k.spec.slot <= 95) cityFleet(k)
  else if (k.spec.slot <= 97) civicFleet(k)
  else beachRacers(k)
}
