import { cliffHeight } from './cliffPlan.js'
import { deck, hoveDeck } from './stationPlan.js'
import { onPier, deckY } from './pier.js'
import { relief } from './grade.js'
export function terrain(x, z) {
  if (x >= 3040 && z >= 1496) return cliffHeight(x, z, relief) ?? relief(x, z)
  return onPier(x, z) ? deckY : (deck(x, z, relief) ?? hoveDeck(x, z, relief) ?? relief(x, z))
}
