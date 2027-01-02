import * as T from 'three'
import { roomMaterial, showLights, openHouse } from './dome/show.js'
import { mobile } from './device.js'
import { scenery, pole } from './art.js'
import { streamLandmark } from './royal/stream.js'
import { fixedScenery } from './instances.js'
import { copper, drum, volumes, octagon, entrance, gap, columns } from './dome/plan.js'
import { ashlars } from './dome/structure.js'
import glazing from './dome/church-street.png?no-inline'
import small from './dome/church-street-small.png?no-inline'

const canopy = new T.LatheGeometry(
  Array.from({ length: 8 }, (_, i) => {
    const r = Math.cos((i * Math.PI) / 14) * drum.r
    return new T.Vector2(r, ashlars(r))
  }),
  mobile ? 14 : 24,
)
const onion = new T.LatheGeometry(
  [
    [2.77, 0],
    [3.43, 1.59],
    [3.37, 2.836],
    [2.14, 4.39],
    [0.73, 5.23],
    [0, 6.484],
  ].map((p) => new T.Vector2(...p)),
  mobile ? 8 : 14,
)
function silhouette(group) {
  const batch = scenery(group, true),
    { b, put } = batch
  const ochre = 0xdbc5a3
  function span([l, r, f, k, y], bottom = -1.747, tone = ochre) {
    b(tone, (l + r) * 0.5, (bottom + y) * 0.5, (f + k) * 0.5, r - l, y - bottom, k - f)
  }
  for (const rect of Object.values(volumes)) span(rect)
  span([-61.69, -20.518, -14.01, 0.271, 11.73])
  span([-48.58, -23.29, -55.528, -13.85, 10.71])
  span([-53.12, -48.48, -54.58, -46.14, 4.68], 3.82)
  for (const z of columns) put(pole, ochre, -52.731, 1.57, z, 0.524, 5.161, 0.524)
  span([-20.52, entrance - gap, -13.951, 0, 11.636])
  span([entrance + gap, 19.553, -13.951, 0, 10.613])
  span([entrance - gap, entrance + gap, -13.951, 0, 10.602], 4.99)
  span([-23.359, 19.45, -52.91, -13.95, 9.64], 8.547)
  span([-18.22, 6.13, -61.642, -49.86, 9.69], 8.526)
  span([-23.369, -21.911, -38.45, -13.32, 9.66])
  span([14.128, 19.379, -53.82, -13.32, 9.66])
  for (let j = 1; j < octagon.length; j++) {
    const [x, z] = octagon[j - 1],
      [u, v] = octagon[j]
    b(
      ochre,
      (x + u) / 2,
      4.419,
      (z + v) / 2,
      Math.hypot(u - x, v - z),
      11.828,
      1.07,
      Math.atan2(z - v, u - x),
    )
  }
  put(canopy, 0xb5b0a6, drum.x, 0, drum.z, 1, 1, 1)
  put(onion, 0x61998b, drum.x, 18.159, drum.z, 0.726, 0.633, 0.726)
  for (const x of copper) put(onion, 0x79ac9a, x, 11.628, -5.002, 1, 1, 1)
  for (const x of [-60.77, -41.49, -20.509, -12.061, -1.319, 6.817, 14.46, 20.64, 29.68, 37.455])
    put(pole, ochre, x, 7.447, 0.053, 0.961, 14.37, 0.961)
  batch.finish()
  group.name = 'Dome skyline'
  fixedScenery(group)
}
export function concertHall(kit, node, site) {
  streamLandmark(node, site, {
    title: 'Brighton Dome, Corn Exchange & Museum',
    atlas: mobile ? small : glazing,
    textureName: 'Church Street lettering and leaded lights',
    worker: () => new Worker(new URL('./dome/assemble.js', import.meta.url), { type: 'module' }),
    silhouette,
    room: roomMaterial,
    eyes: showLights,
    reveal: openHouse,
  })
}
