import * as T from 'three'
import { scenery } from '../art.js'
import { mobile, safe } from '../device.js'
import { corners, roofs } from './plan.js'
import { surface } from './stonework.js'
import { lightSheet } from './lights.js'
import { streetFurniture } from './square.js'
import { tower } from './tower.js'
import { nave } from './nave.js'
import { ash, lead, weathered } from './gothic.js'

// Keep the tower and roof breaks visible over the rooftops with one
// inexpensive group. Generate the masonry only as the player approaches.
const needle = new T.ConeGeometry(0.5, 1, 6)
function outline({ b, put }) {
  b(ash, 0, 8, -7.35, 15.8, 16.6, 14.7)
  b(0xe7ddcd, 0, 24.5, -7.35, 8.35, 17.3, 8.35)
  b(0x716059, 0, 6, 0.025, 4.82, 12.29, 0.12)
  for (const i of corners) {
    b(0x3d3a35, 0, 26.46, -7.35 + i * 4.18, 2.92, 7.2, 0.14)
    b(0x3d3a35, i * 4.18, 26.46, -7.35, 0.14, 7.2, 2.92)
    for (const j of corners) {
      b(ash, i * 4, 25, -7.35 + j * 4, 1.39, 18.328, 1.391)
      put(needle, weathered, i * 4, 36.1, -7.35 + j * 4, 1.611, 4.5, 1.617)
      b(ash, i * 7.5, 9, -7.35 + j * 7.02, 1.812, j === 1 ? 20.78 : 22, 1.811)
    }
    for (let j = 0; j < 6; j++) b(ash, i * 11.72 - 0.75, 8.3, -15 - j * 5.023, 0.968, 18.819, 0.91)
  }
  b(0xd3c6b2, -0.61, 7.237, -27.495, 23.4, 16.183, 25.57)
  b(0xc3b7a3, -0.61, 5, -49.24, 23.26, 12.015, 18.012)
  b(0xd3c6b2, -0.52, 7.99, -39.1, 12, 17.399, 49.61)
  b(lead, -0.52, 16.71, -39.1, 12.05, 1.156, 49.69)
  b(0xc2b7a4, -16.62, 3, -52.9, 10.5, roofs.hall, 24.6)
}
export function church(kit, node, site) {
  const far = new T.Group()
  const silhouette = scenery(far, true)
  outline(silhouette)
  silhouette.finish()
  node.add(far)
  let near
  function model() {
    near = new T.Group()
    near.name = 'St Peter’s · Valley Gardens'
    const fittings = scenery(near, true)
    const surf = surface(near, fittings, lightSheet)
    tower(surf, fittings)
    nave(surf, fittings)
    streetFurniture(fittings)
    surf.finish()
    fittings.finish()
    node.add(near)
  }
  const radius = safe ? 116 : mobile ? 165 : 302
  node.userData.update = (p) => {
    const d = Math.hypot(p.x - site.x, p.z - site.z + 28)
    const close = d < radius + (near?.visible ? 36 : 0)
    if (close && !near) model()
    far.visible = !close
    if (near) near.visible = close
  }
}
