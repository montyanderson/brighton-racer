import { pierKit, porcelain, night, gold, light, bulb, navy } from './pierKit.js'
import { mobile, safe } from './device.js'
import { locatePier, deckLevel } from './palacePlan.js'
import { pierPoint } from './pierPlan.js'
import { lantern } from './illumination.js'
import mariners from './pier.json' with { type: 'json' }
const edge = mariners.find((p) => p[1] === 'Brighton Pier')[2].map((p) => locatePier(...p))
export function rail(side, v) {
  let best = 0
  for (let i = 1; i < edge.length; i++) {
    const [u, z] = edge[i - 1],
      [x, Z] = edge[i]
    if (z > v !== Z > v) best = Math.max(best, side * (u + ((x - u) * (v - z)) / (Z - z)))
  }
  return side * best
}

export function pierLighting(scene) {
  for (const side of [-1, 1]) {
    for (const [begin, end, steps] of [
      [10, 54, 4],
      [59, 91, 3],
      [96, 113, 2],
      [116, 152, 3],
      [165, 181, 2],
      [208, 229, 2],
      [232, 259, 2],
      [269, 302, 3],
      [314, 358, 4],
    ]) {
      const kit = pierKit(scene, mobile ? 69 : 136)
      const { post, form, beam, globe } = kit
      let prev
      for (let j = 0; j <= steps; j++) {
        const v = begin + ((end - begin) * j) / steps
        const x = rail(side, v) - side * 0.196
        post(night, x, 1.886, v, 0.082, 3.771)
        post(porcelain, x, 1.126, v, 0.166, 2.297)
        for (const [y, w, h, c] of [
          [0.124, 0.247, 0.242, navy],
          [0.289, 0.22, 0.109, gold],
          [2.262, 0.187, 0.104, gold],
          [3.744, 0.31, 0.147, navy],
          [3.841, 0.386, 0.06, gold],
        ])
          post(c, x, y, v, w, h)
        globe(light, x, 4.04, v, 0.426)
        if (j % 2 === 0) lantern(...pierPoint(x, v), deckLevel, 4.02, 2)
        if (prev) {
          let last = prev
          for (let i = 1; i <= 12; i++) {
            const t = i / 12
            const pt = [prev[0] + (x - prev[0]) * t, 3.648 - 1.764 * t * (1 - t), prev[2] + (v - prev[2]) * t]
            if (!safe || i % 2 === 0) {
              beam(night, last, pt, 0.023)
              last = pt
              if (i < 12) {
                form(bulb, light, pt[0], pt[1] - 0.095, pt[2], 0.081, 0.127, 0.081, 0, 0, 0, false)
                if (!mobile) post(night, pt[0], pt[1] - 0.035, pt[2], 0.055, 0.08)
              }
            }
          }
        }
        prev = [x, 3.648, v]
      }
      kit.finish()
    }
  }
}
