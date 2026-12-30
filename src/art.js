import { illuminated } from './illumination.js'
import { mobile, safe } from './device.js'
import * as T from 'three'
export const v = (...args) => new T.Vector3(...args),
  clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp,
  tau = 2 * Math.PI
let seed = 712581
export const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export const pick = (a) => a[Math.floor(rand() * a.length)]
export function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  // Draw in original logical coordinates. Keep the same transform for delayed logo paints.
  const scale = mobile ? Math.min(safe ? 0.28 : 0.425, (safe ? 1024 : 1536) / Math.max(w, h)) : 1
  c.width = Math.max(1, Math.floor(w * scale))
  c.height = Math.max(1, Math.floor(h * scale))
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('Unable to allocate texture canvas')
  ctx.scale(c.width / w, c.height / h)
  draw(ctx, w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = mobile ? 2 : 8
  return map
}
export const cube = new T.BoxGeometry(),
  pole = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  orb = new T.SphereGeometry(0.5, 12, 8),
  tile = new T.PlaneGeometry().rotateX(-Math.PI / 2)
const materials = new Map()
export function mat(c) {
  if (c?.isMaterial) return c
  if (!materials.has(c)) materials.set(c, new T.MeshLambertMaterial({ color: c }))
  return materials.get(c)
}
export function mesh(parent, geo, c, x, y, z, w = 1, h = 1, d = 1, cast = true) {
  const m = new T.Mesh(geo, mat(c))
  m.scale.set(w, h, d)
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = true
  parent.add(m)
  return m
}
export const box = (p, c, ...a) => mesh(p, cube, c, ...a)
export const group = (p, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  return g
}
export function label(text, bg, fill, font = '900 76px Arial', w = 512, h = 128) {
  return new T.MeshBasicMaterial({
    map: canvas(w, h, (ctx, w, h) => {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = font
      ctx.fillStyle = fill
      ctx.fillText(text, w / 2, h * 0.54, w * 0.9)
    }),
  })
}
export const blob = new T.MeshBasicMaterial({
  map: canvas(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#09041aff')
    g.addColorStop(0.58, '#120827bb')
    g.addColorStop(1, '#12082200')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
})
export function shadow(g, w, d) {
  return mesh(g, tile, blob, 0, 0.025, 0, w, 1, d, false)
}
// A finished district has only fixed geometry, expressed in world metres.
// Resolve each transform once, before it can be rendered or reflected.
export function fixedScenery(group) {
  group.updateMatrixWorld(true)
  group.traverse((o) => {
    o.matrixAutoUpdate = false
  })
}
// Batch scenery by material and district, with colors per instance.
const scenicWhite = illuminated(new T.MeshLambertMaterial({ color: 0xffffff }))
export function scenery(scene, singleCell = false) {
  const batches = new Map(),
    obj = new T.Object3D(),
    col = new T.Color(),
    white = scenicWhite
  function put(geo, c, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0, cast = true) {
    const m = c?.isMaterial ? c : white,
      span = geo.userData.range || (geo === cube && m === white) ? 72 : 200,
      k = singleCell
        ? [geo.id, m.id, cast].join()
        : [geo.id, m.id, cast, Math.round(x / span), Math.round(z / span)].join()
    if (!batches.has(k)) batches.set(k, { geo, m, cast, data: [] })
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.updateMatrix()
    batches.get(k).data.push(obj.matrix.clone(), col.set(m === white ? c : 0xffffff).clone())
  }
  function finish() {
    for (const { geo, m, cast, data } of batches.values()) {
      let b = new T.InstancedMesh(geo, m, data.length / 2)
      // Positions are baked into the instance buffer in world space.
      if (scene.isScene) b.matrixAutoUpdate = false
      b.castShadow = cast
      b.receiveShadow = true
      for (let i = 0; i < data.length; i += 2) {
        b.setMatrixAt(i / 2, data[i])
        b.setColorAt(i / 2, data[i + 1])
      }
      b.computeBoundingSphere()
      if (geo.userData.range || (geo === cube && m === white)) {
        const { center, radius } = b.boundingSphere
        b.userData.viewRange = { x: center.x, z: center.z, r: radius + (geo.userData.range || 158) }
      }
      scene.add(b)
    }
    batches.clear()
  }
  return { put, b: (...a) => put(cube, ...a), finish }
}
