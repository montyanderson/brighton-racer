import * as T from 'three'
import { canvas } from './art.js'
import { mobile } from './device.js'

const flat = new T.PlaneGeometry()
const netting = []
function texture(kind) {
  if (netting[kind]) return netting[kind]
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = kind === 2 ? '#fffcdf' : kind === 1 ? '#15181c' : '#1e453d'
    g.strokeStyle = g.fillStyle
    g.lineWidth = mobile ? 4 : 2
    const dx = kind === 2 ? 16 : kind === 1 ? 10 : 12,
      dy = kind === 2 ? 26 : kind === 1 ? 18 : 10
    for (let j = 0; j <= dx; j++) {
      g.beginPath()
      g.moveTo((j * w) / dx, 0)
      g.lineTo((j * w) / dx, h)
      g.stroke()
    }
    for (let j = 0; j <= dy; j++) {
      g.beginPath()
      g.moveTo(0, (j * h) / dy)
      g.lineTo(w, (j * h) / dy)
      g.stroke()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, kind === 1 ? 1 : 2)
  const material = new T.MeshLambertMaterial({
    map,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    opacity: kind === 1 ? 0.91 : 0.8,
  })
  material.forceSinglePass = true
  netting[kind] = material
  return material
}
export function meshPanel({ put }, x, y, z, X, Y, Z, h, kind = 0) {
  const length = Math.hypot(X - x, Z - z)
  put(
    flat,
    texture(kind),
    (X + x) / 2,
    (Y + y + h) / 2,
    (Z + z) / 2,
    Math.hypot(length, Y - y),
    h,
    1,
    -Math.atan2(Z - z, X - x),
    Math.atan2(Y - y, length),
    0,
    false,
  )
}
