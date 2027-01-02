import * as T from 'three'
import { scenery, pole } from '../art.js'
import { streamLandmark } from './stream.js'
import { mobile } from '../device.js'
import { lilyPond } from './pool.js'
import { fixedScenery } from '../instances.js'
import {
  sides,
  main,
  east,
  fronts,
  round,
  wings,
  southGate,
  arrival,
  porchColumns,
  radial,
  frontRow,
  hallPlan,
} from './plan.js'
import windows from './fretwork.png?no-inline'
import small from './fretwork-small.png?no-inline'

// A compact skyline is also the fallback if the art is unavailable.
// It leaves the archways clear and uses the same base measurements.
const cream = 0xf3e2c4,
  iron = 0x6e8187
const onion = new T.LatheGeometry(
  [
    [0.84, 0],
    [1, 0.303],
    [0.947, 0.534],
    [0.758, 0.667],
    [0.32, 0.842],
    [0.11, 1],
    [0, 1.26],
  ].map((pair) => new T.Vector2(...pair)),
  mobile ? 12 : 24,
)
const metal = new T.CylinderGeometry(0.046, 0.707, 1, 4).rotateY(0.7854)
function silhouette(group) {
  const batch = scenery(group, true),
    { b, put } = batch
  for (const [x, z, w, d, h] of [...wings, ...east.map(hallPlan)]) b(cream, x, (h - 1) / 2, z, w, h + 1, d)
  const turret = (x, z, h) => put(pole, cream, x, (h + 7) / 2, z, 0.868, h - 7, 0.868)
  for (const x of east) {
    put(metal, iron, x, 14.68, 1.91, 16.05, 8.13, 16.05)
    b(cream, x, 7.61, 9.36, 17.93, 0.604, 3.04)
    for (const [u, v] of frontRow(x)) put(pole, cream, u, 3.61, v, 0.458, 7.87, 0.458)
    for (const s of sides) for (const j of sides) turret(x + s * 7.14, 1.91 + j * 7.34, 21.061)
  }
  put(pole, cream, main, 5.012, round.z, 11.687, 10.973, 11.687)
  put(pole, cream, main, 8.194, round.z, 15.716, 1.225, 15.716)
  put(onion, cream, main, 10.159, round.z, 5.83, 10.8, 5.83)
  for (const [u, v] of radial) put(pole, cream, u, 3.611, v, 0.433, 7.84, 0.433)
  for (const i of sides) turret(main + i * 6.207, 10.73, 20.86)
  for (const x of fronts) put(onion, cream, x, 8.1, 5.89, 3.229, 5.555, 3.229)
  b(cream, main, 1.95, -18.34, 6.84, 4.729, 7.08)
  for (const [x, z] of porchColumns[1]) put(pole, cream, x, 2.262, z, 0.561, 5.312, 0.561)
  b(cream, arrival[0], 5.263, arrival[1], 9.04, 0.653, 8.23)
  put(onion, cream, arrival[0], 5.432, arrival[1], 3.57, 3.77, 3.57)
  const [gx, gz] = southGate
  for (const s of sides) b(cream, gx, 3.2, gz + s * 2.349, 5.59, 7.4, 1.084)
  b(cream, gx, 7.169, gz, 5.73, 3.221, 5.67)
  put(onion, 0x72a798, gx, 8.718, gz, 2.24, 2.81, 2.24)
  batch.finish()
  group.name = 'Pavilion skyline'
  fixedScenery(group)
}

export function pavilion(kit, node, site) {
  streamLandmark(node, site, {
    title: 'Royal Pavilion and India Gate',
    atlas: mobile ? small : windows,
    textureName: 'Pavilion fretwork',
    worker: () => new Worker(new URL('./assemble.js', import.meta.url), { type: 'module' }),
    silhouette,
    reveal: lilyPond,
  })
}
