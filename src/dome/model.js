import { concertHall } from './house.js'
import { foyer } from './foyer.js'
import { mason } from '../royal/mason.js'
import { sheet, regions } from './cells.js'
import { churchStreet } from './church.js'
import { concertGardens } from './garden.js'
import { studio } from './studio.js'
import { crowns } from './crowns.js'
export function buildEstate(compact) {
  const m = mason(compact, { sheet, regions })
  churchStreet(m)
  concertGardens(m)
  studio(m)
  crowns(m)
  const interior = mason(compact, { sheet, regions })
  foyer(interior)
  concertHall(interior)
  return [
    ...m.bake(),
    ...interior.bake().map((piece) => ({ ...piece, name: 'Inside the Dome · ' + piece.name, room: true })),
  ]
}
