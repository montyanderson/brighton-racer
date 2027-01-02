import { piazzaFloor } from './piazzaPlan.js'
import { groyneHeight } from './groynePlan.js'
import { deckHeight } from './harbourPlan.js'
import { cliffHeight } from './cliffPlan.js'
import { deck, hoveDeck } from './stationPlan.js'
import { locatePier, forecourtHeight } from './palacePlan.js'
import { onPier, deckY } from './pier.js'
import { relief } from './grade.js'
export function terrain(x, z) {
  const square = piazzaFloor(x, z)
  if (square != null) return square
  const walk = groyneHeight(x, z)
  if (walk != null) return walk
  const pier = deckHeight(x, z)
  if (pier != null) return Math.max(pier, relief(x, z))
  if (x >= 3040 && z >= 1496) return cliffHeight(x, z, relief) ?? relief(x, z)
  if (onPier(x, z)) return deckY + (z < 790 ? forecourtHeight(locatePier(x, z)[1]) : 0)
  return deck(x, z, relief) ?? hoveDeck(x, z, relief) ?? relief(x, z)
}
