import { illuminated } from './illumination.js'
import { SceneryBatch, placementBox } from './instances.js'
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
// Let large venues upload their newly painted boards one at a time.
export function* prepareCanvases(root, renderer) {
  if (!renderer) return
  const maps = new Set()
  root.traverse((o) => {
    if (o.material?.map?.isCanvasTexture) maps.add(o.material.map)
  })
  for (const map of maps) {
    yield
    renderer.initTexture(map)
  }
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
export { fixedScenery } from './instances.js'
// Batch scenery by material and district, with colors per instance.
// Standard prop batches keep their established distances, regardless of
// the import order or the visibility settings of a particular prop.
const boxRange = safe ? 49 : mobile ? 83 : 131
const scenicWhite = illuminated(new T.MeshLambertMaterial({ color: 0xffffff }))
export function scenery(scene, singleCell = false) {
  const batches = new Map(),
    obj = new T.Object3D(),
    col = new T.Color(),
    white = scenicWhite
  let last
  function put(geo, c, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0, cast = true) {
    const m = c?.isMaterial ? c : white,
      span = geo.userData.range || geo === cube ? 72 : 200,
      i = singleCell ? 0 : Math.round(x / span),
      j = singleCell ? 0 : Math.round(z / span)
    if (!last || last.geo !== geo || last.m !== m || last.cast !== cast || last.i !== i || last.j !== j) {
      const key = [geo.id, m.id, cast, i, j].join()
      last = batches.get(key)
      if (!last) batches.set(key, (last = new SceneryBatch(geo, m, cast, i, j)))
    }
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.updateMatrix()
    last.add(obj.matrix, col.set(m === white ? c : 0xffffff))
  }
  function* assemble() {
    last = null
    for (const batch of batches.values()) {
      const { geo, m } = batch
      const b = batch.mesh()
      // Positions are baked into the instance buffer in world space.
      if (scene.isScene) b.matrixAutoUpdate = false
      b.computeBoundingSphere()
      if (!mobile && b.castShadow && b.count >= 32) b.boundingBox = placementBox(b)
      if (geo.userData.range || geo === cube) {
        const { center, radius } = b.boundingSphere
        b.userData.viewRange = { x: center.x, z: center.z, r: radius + (geo.userData.range || boxRange) }
      }
      scene.add(b)
      yield
    }
    batches.clear()
  }
  function finish() {
    const steps = assemble()
    while (!steps.next().done) {}
  }
  return { put, b: (...a) => put(cube, ...a), finish, assemble }
}
