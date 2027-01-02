import * as T from 'three'
import { drape, relief } from '../grade.js'
import { lantern, illuminated } from '../illumination.js'
import { padLift, wizard } from './plan.js'
import { slab } from './kit.js'

// Cut the approach at the same grid boundaries and terrain diagonals
// used for wheel heights, including the drop under the Marina ramps.
export function* pave(k, root) {
  const { site } = k
  const {
    apron: { left, right, start },
    lanes,
    pitch,
  } = site
  const positions = [],
    uvs = [],
    colours = []
  function vertex([x, z]) {
    const [u, v] = site.local(x, z)
    positions.push(u, relief(x, z) - site.level + padLift(site, u, v) - 0.004, v)
    uvs.push((u - lanes[0]) / pitch + 0.5, -v / 9.625)
    const wash = Math.max(0.74, Math.min(1.162, 1.17 + v * 0.027))
    colours.push(wash * 0.961, wash, wash * 1.017)
  }
  const lines = [left, left + 1, ...lanes.slice(1).map((x) => x - pitch * 0.5), right - 1, right]
  const depth = [start, start + 1 / 0.61, 0]
  for (let j = 1; j < lines.length; j++) {
    for (let i = 1; i < depth.length; i++) {
      const x = lines[j - 1],
        X = lines[j],
        z = depth[i - 1],
        Z = depth[i]
      const polygon = [site.point(x, z), site.point(x, Z), site.point(X, Z), site.point(X, z)]
      for (const poly of drape(polygon)) {
        for (let k = 2; k < poly.length; k++) {
          vertex(poly[0])
          vertex(poly[k - 1])
          vertex(poly[k])
        }
      }
    }
    yield
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  g.computeVertexNormals()
  const mat = illuminated(
    new T.MeshStandardMaterial({
      map: slab().map,
      color: 0xf3f4ed,
      roughness: 0.519,
      metalness: 0.062,
      vertexColors: true,
    }),
  )
  const m = new T.Mesh(g, mat)
  m.receiveShadow = true
  root.add(m)
  for (const u of lanes) {
    for (const v of site === wizard ? [1.48, 4.219] : [1.36, 5.06, 8.62, 12.628]) {
      const [x, z] = site.point(u, v)
      lantern(x, z, site.ground(v), site.clearance, 2)
    }
  }
  if (site === wizard) {
    for (const u of [-11.63, -6.83])
      for (const v of [-14.23, -8.16, -2.41]) {
        const [x, z] = site.point(u, v)
        lantern(x, z, relief(x, z), 3.8, 2)
      }
  }
}
