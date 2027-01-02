import outlines from './pier.json' with { type: 'json' }
import cliff from './foreshore.json' with { type: 'json' }

// Keep each surveyed line in a single layer. East Street and the broad
// Hove wall are mapped as outlines, not successive lengths of timber.
const undercliff = new Set(cliff.groynes.map((a) => a[0].join()))
export const field = outlines
  .filter(([kind]) => kind === 'groyne')
  .map(([, , line]) => {
    const first = line[0][0]
    const type =
      first === -251.6
        ? 'east'
        : first === -2763.1
          ? 'medina'
          : undercliff.has(line[0].join())
            ? 'chalk'
            : 'wood'
    return { type, line }
  })

export function timberRun(line, relief) {
  const points = []
  let seed = (Math.round(line[0][0] * 12543) + 901) >>> 0
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const lean = rand() * 0.18
  const reverse = line.at(-1)[1] < line[0][1]
  const trace = reverse ? line.slice().reverse() : line
  for (let i = 1; i < trace.length; i++) {
    const [x, z] = trace[i - 1],
      [X, Z] = trace[i]
    const angle = Math.atan2(Z - z, X - x)
    const len = Math.hypot(X - x, Z - z)
    const count = Math.max(1, Math.round(len / 2.287))
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const u = x + ((X - x) * j) / count,
        v = z + ((Z - z) * j) / count
      const h = relief(u, v)
      const end = i === trace.length - 1 ? Math.max(0, 1 - (count - j) / 5) : 0
      // A stepped end disappears under the last breakers at high water.
      const y = Math.max(h + 0.582 + 0.17 * rand(), -8.843 + lean - 0.579 * end) + 0.056 * rand()
      const top = y + 0.175 + 0.223 * rand()
      points.push({ x: u, y, z: v, top, angle, kick: rand() > 0.67 && end === 0 && j > 0 && y > -9.18 })
    }
  }
  return points
}
