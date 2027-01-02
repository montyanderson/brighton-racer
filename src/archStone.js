import * as T from 'three'
import { masonry, flagstones } from './streetFinish.js'
import { illuminated } from './illumination.js'
import { edgePoint } from './piazzaPlan.js'

// Keep the coursing, grout and damp patches in metres across changes in
// height. Adjacent bays share one draw for each of brick, stone and paving.
let finishes
export function archStone(node) {
  if (!finishes) {
    const flags = flagstones()
    flags.vertexColors = true
    finishes = [illuminated(masonry('brick')), illuminated(masonry('stucco')), illuminated(flags)]
  }
  const tint = new T.Color()
  function batch(material, index) {
    const pos = [],
      uv = [],
      colors = [],
      indices = []
    function corner(u, d, y, tx, ty, tone, shade = 1) {
      const [x, z] = edgePoint(u, d)
      pos.push(x, y, z)
      uv.push(tx, ty)
      tint.set(tone)
      colors.push(tint.r * shade, tint.g * shade, tint.b * shade)
    }
    function face() {
      const k = pos.length / 3 - 4
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    // Linear jambs and sloped walls viewed from the promenade.
    function wall(tone, u, d, U, D, b, t, B = b, H = t, l = 0.68, h = 1) {
      const s = Math.hypot(U - u, D - d)
      const x = Math.abs(U - u) > Math.abs(D - d) ? u : d
      const v = (a, y) =>
        corner(a ? U : u, a ? D : d, y, (x + a * s) / 3.8, (y + 2.645) / 3.8, tone, y === (a ? B : b) ? l : h)
      v(0, b)
      v(1, B)
      v(1, H)
      v(0, t)
      face()
    }
    // Four [u,d,y] corners. UVs are tied to the promenade, including
    // the slope down from King's Road and the shallow fall to the sea.
    function surface(tone, a, b, c, d, shade = 1) {
      const m = index === 2 ? 3.41 : 3.8
      for (const v of [a, b, c, d]) corner(...v, v[0] / m, -v[1] / m, tone, shade)
      face()
    }
    function deck(tone, u, d, U, D, level, shade = 1) {
      const p = (a, b) => [a, b, level(a, b)]
      surface(tone, p(u, d), p(u, D), p(U, D), p(U, d), shade)
    }
    function finish() {
      if (!pos.length) return
      const g = new T.BufferGeometry()
      g.setIndex(indices)
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.computeVertexNormals()
      g.userData.local = true
      const art = new T.Mesh(g, material)
      art.castShadow = index !== 2
      art.receiveShadow = true
      node.add(art)
    }
    return { wall, surface, deck, finish }
  }
  const layers = finishes.map(batch)
  return {
    brick: layers[0],
    stone: layers[1],
    flags: layers[2],
    finish: () => layers.forEach((layer) => layer.finish()),
  }
}
