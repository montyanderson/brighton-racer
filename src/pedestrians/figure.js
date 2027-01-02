import { pattern } from './pattern.js'
import { cuts } from './wardrobe.js'
import { portrait } from './portrait.js'
import { trousers } from './trousers.js'
import { jacket } from './jackets.js'

export function figure(index, lod) {
  const style = cuts[index]
  const m = pattern(lod)
  portrait(m, style)
  trousers(m, style)
  jacket(m, style)
  const geometry = m.finish()
  geometry.name = style.coat + ' / ' + lod
  return geometry
}
