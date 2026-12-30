import * as T from 'three'
import { group, mesh, scenery, orb, pole } from './art.js'
import { swell } from './surface.js'

// A pair of port and starboard race marks. Each follows the local wave
// independently, including when a finish line spans several wavelengths.
export function buoy(parent, side) {
  const g = group(parent)
  const { put, finish } = scenery(g, true)
  const shell = side < 0 ? 0xf3321d : 0x04a76a
  const rubber = 0x172635
  const can = new T.CylinderGeometry(0.5, 0.53, 1, 20)
  const pale = 0xfff5d9
  const paint = new T.MeshBasicMaterial({ color: side < 0 ? 0xff4928 : 0x27fd90 })
  const lamp = new T.MeshBasicMaterial({ color: 0xfffee1 })
  const drum = (m, y, w, h) => put(can, m, 0, y, 0, w, h, w, 0, 0, 0, false)
  drum(rubber, 0.02, 2.03, 0.34)
  drum(shell, 0.41, 1.82, 0.63)
  drum(rubber, 0.78, 1.93, 0.13)
  drum(pale, 0.965, 1.61, 0.27)
  drum(shell, 1.31, 1.47, 0.49)
  drum(paint, 1.69, 1.39, 0.27)
  drum(shell, 1.96, 1.31, 0.29)
  put(orb, shell, 0, 2.09, 0, 1.32, 0.68, 1.32, 0, 0, 0, false)
  put(pole, rubber, 0, 3.7, 0, 0.132, 3.67, 0.132, 0, 0, 0, false)
  drum(paint, 2.652, 0.479, 0.442)
  drum(lamp, 3.033, 0.365, 0.401)
  drum(shell, 3.358, 0.479, 0.201)
  put(orb, paint, 0, 5.533, 0, 0.291, 0.291, 0.291, 0, 0, 0, false)
  finish()
  const flag = new T.Shape()
  flag.moveTo(0, 0)
  flag.lineTo(0, 1.421)
  flag.lineTo(2.019, 0.711)
  flag.closePath()
  const cloth = new T.MeshBasicMaterial({ color: paint.color, side: T.DoubleSide })
  const pennant = mesh(g, new T.ShapeGeometry(flag), cloth, 0, 3.956, 0, -side, 1, 1, false)
  return (x, z, t, rain) => {
    g.position.y = swell(x, z, t, rain) + 9.16
    g.rotation.z = 0.053 * Math.sin(t * 2.098 + z)
    g.rotation.x = 0.044 * Math.cos(t * 1.084 + x)
    pennant.rotation.y = 0.193 * Math.sin(t * 6 + x) + 0.128 * Math.cos(t * 11 + z)
  }
}
