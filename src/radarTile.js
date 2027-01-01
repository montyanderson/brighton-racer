// The rotating 500 × 328 radar can see up to one third of the cached
// tile in any direction. While the current tile still has a margin, draw
// its replacement in small steps. Never display a half-painted layer.
export function radarTile(create, paint, clock = () => performance.now()) {
  let front, back, work
  const distance = (tile, x, z) => Math.hypot(x - tile.x, z - tile.z)
  return function draw(g, x, z, span) {
    const travel = front?.span === span ? distance(front, x, z) / span : Infinity
    const urgent = travel > 0.14
    if (work && (back.span !== span || distance(back, x, z) > span * 0.1)) work = null
    if (!work && travel > 0.1) {
      back ??= { canvas: create() }
      back.x = x
      back.z = z
      back.span = span
      work = paint(back.canvas, x, z, span)
    }
    if (work) {
      const deadline = clock() + 0.75
      do {
        if (work.next().done) {
          const old = front
          front = back
          back = old
          work = null
          break
        }
      } while (urgent || clock() < deadline)
    }
    g.drawImage(front.canvas, front.x - span / 2, front.z - span / 2, span, span)
  }
}
