import * as T from 'three'
import { box, mesh, cube, pole, orb, label } from '../art.js'
import { rigidPanels } from '../trafficTrim.js'

// A kit of welded parts. Share their geometry between garage previews,
// the player's truck, loose freight, traffic and other players in the room.
const metal = new Map()
function finish(c) {
  if (!metal.has(c))
    metal.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: c === zinc ? 0.249 : 0.639,
        metalness: c === zinc ? 0.731 : 0.113,
      }),
    )
  return metal.get(c)
}

export const iron = 0x243039,
  black = 0x141b20,
  rim = 0x45515d,
  zinc = 0xbcc6c8,
  amber = 0xffb422
const shapes = new Map()
const disc = new T.CylinderGeometry(0.5, 0.5, 1, 28)
export function weld(parent, name, draw) {
  let parts = shapes.get(name)
  if (!parts) {
    const group = new T.Group()
    const solid = (g, c, ...a) => mesh(group, g, finish(c), ...a)
    const b = (c, ...a) => solid(cube, c, ...a)
    const post = (c, x, y, z, d, h) => solid(pole, c, x, y, z, d, h, d)
    const round = (c, x, y, z, d, h) => solid(disc, c, x, y, z, d, h, d)
    const ball = (c, x, y, z, d) => solid(orb, c, x, y, z, d, d, d)
    const text = (title, bg, ink, x, y, z, w, h, angle = 0) => {
      const plate = label(title, bg, ink, '900 86px Arial', Math.ceil(Math.min(1024, (112 * w) / h)), 112)
      const sign = box(group, plate, x, y, z, w, h, 0.009)
      sign.rotation.y = angle
      return sign
    }
    draw({ b, post, round, ball, text })
    parts = rigidPanels(group.children, null)
    shapes.set(name, parts)
  }
  const node = new T.Group()
  node.name = name
  for (const [mat, geo] of parts) mesh(node, geo, mat, 0, 0, 0)
  parent.add(node)
  return node
}
