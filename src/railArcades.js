import * as T from 'three'
import { sheds, stationDeck, westArcade } from './trainShedPlan.js'

// The blind arches in the western screen wall and red-dressed
// windows on the east side share a sheet of yellow stock brick.
export function railArcades({ root, b, bar, strip, spot, block, arcades }) {
  const ivory = 0xe0d3bc,
    red = 0x9b5b41,
    slate = 0x636260
  const face = strip(root, new T.MeshLambertMaterial({ map: arcades, side: T.DoubleSide }))
  const detail = strip(root, new T.MeshLambertMaterial({ color: slate, side: T.DoubleSide }))
  function wall(a, c, y, plot, blind = false) {
    const raised = (a, h) => [a[0], h, a[2]]
    const A = raised(a, y),
      C = raised(c, y)
    face.panel(a, c, C, A, blind ? 0.502 : 0.002, 0, blind ? 0.998 : 0.498, 1)
    bar(0x675345, raised(a, -6.4), raised(c, -6.4), 13, 0.38)
    block(a, c, -12.5, y, plot)
    for (const [Y, h, d, col] of [
      [0.33, 0.63, 0.41, slate],
      [0.74, 0.133, 0.43, ivory],
      [y - 0.48, 0.2, 0.39, red],
      [y - 0.108, 0.214, 0.54, ivory],
    ])
      bar(col, raised(a, Y), raised(c, Y), h, d)
    b(blind ? 0xbb9d76 : red, a[0], y * 0.5, a[2], 0.44, y - 0.05, 0.43)
    b(ivory, a[0], y * 0.41, a[2], 0.52, 0.237, 0.52)
  }
  function extension(start, end, outer, inner, h, id) {
    const edge = (i, y) => spot(i, Array.isArray(outer) ? outer[i] : outer, y)
    for (let i = start; i < end; i++) {
      wall(edge(i, 0), edge(i + 1, 0), h, id)
      detail.panel(edge(i, h), spot(i, inner, h), spot(i + 1, inner, h), edge(i + 1, h), 0, 0, 1, 1)
      bar(0x3b464b, edge(i, h), spot(i, inner, h), 0.079, 0.11)
      // The low roof meets a solid upstand below the outer gutter.
      const high = sheds[0].eave
      detail.panel(
        spot(i, inner, h),
        spot(i + 1, inner, h),
        spot(i + 1, inner, high),
        spot(i, inner, high),
        0,
        0,
        1,
        1,
      )
      block(spot(i, inner, 0), spot(i + 1, inner, 0), h - 0.23, high, stationDeck)
    }
    for (const i of [start, end]) wall(spot(i, inner, 0), edge(i, 0), h, id, true)
  }
  const [west, east, half] = sheds
  extension(0, westArcade.length - 1, westArcade, west.left, 9.63, stationDeck - 7)
  extension(0, half.from, half.right, east.right, 8.28, stationDeck - 8)
  for (let i = westArcade.length - 1; i < 19; i++)
    wall(spot(i, west.left, 0), spot(i + 1, west.left, 0), west.eave, stationDeck, true)
  for (let i = half.from; i < half.to; i++)
    wall(spot(i, half.right, 0), spot(i + 1, half.right, 0), half.eave, stationDeck - 1)
  // Connect the station offices with the concourse, leaving the
  // doorways on Queen's Road open at street level.
  for (const d of [-1, 1]) {
    const x = d < 0 ? -36.08 : 46.08
    for (let i = 0; i < 2; i++) wall([x, 0, -9 - i * 7.5], [x, 0, -16.5 - i * 7.5], 10.77, stationDeck - 2)
  }
  face.finish()
  detail.finish()
}
