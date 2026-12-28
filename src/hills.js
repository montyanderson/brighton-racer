import { deck, hoveDeck } from './stationPlan.js'
import { onPier, deckY } from './pier.js'
import { relief } from './grade.js'
export function terrain(x, z) {
  return onPier(x, z) ? deckY : (deck(x, z, relief) ?? hoveDeck(x, z, relief) ?? relief(x, z))
}
