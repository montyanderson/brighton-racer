import * as T from 'three'
import { pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { dressArch } from './archInteriors.js'
import { openAir } from './archCafe.js'
import { archBoards } from './archBoards.js'
import { archTenants, bayU, widthOfBay, terraceY } from './piazzaPlan.js'

const cream = 0xeee5d4,
  iron = 0x1e2427,
  base = -2.65
const halo = new T.TorusGeometry(0.5, 0.064, mobile ? 4 : 7, mobile ? 10 : 24)
const disk = new T.CircleGeometry(0.5, mobile ? 12 : 24)
const glass = new T.MeshPhongMaterial({
  color: 0x6a8a96,
  specular: 0xebf9ff,
  shininess: 28,
  transparent: true,
  opacity: 0.246,
  depthWrite: false,
})
const filament = new T.MeshBasicMaterial({ color: 0xffefb9 })
function door(f, n, i, shop, signs) {
  const u = bayU(n),
    isOpen = n === shop?.door
  const inside = i >= 0
  signs.number(n, u, base + 2.861)
  if (i === 1 && n !== shop.door) {
    signs.poster(n - 77, u, base + 1.144)
    f.block(0x234482, u, -0.173, base + 1.17, 1.805, 2.331, 0.031)
  }
  const solid = !inside
  f.block(cream, u, -0.256, base + 2.309, 1.883, 0.368, 0.122)
  for (const side of [-1, 1]) {
    const a = u + side * 0.889
    f.block(cream, a, -0.22, base + 1.084, 0.119, 2.21, 0.24)
    if (!safe) f.block(0xa79071, a + side * 0.056, -0.092, base + 1.27, 0.016, 1.822, 0.031)
    if (isOpen) {
      f.block(0xb9ad92, u + side * 0.823, -0.646, base + 1.045, 0.092, 2.16, 0.889)
      f.block(cream, u + side * 0.809, -0.641, base + 0.608, 0.118, 1.181, 0.833)
      f.block(0x735633, u + side * 0.739, -0.901, base + 0.891, 0.071, 0.284, 0.05)
      continue
    }
    const k = u + side * 0.429
    f.block(cream, k, -0.272, base + 0.582, 0.83, 1.16, 0.095)
    f.block(0xc7bba6, k, -0.241, base + 0.483, 0.708, 0.811, 0.057)
    f.block(0xe2d5bd, k, -0.212, base + 0.483, 0.655, 0.759, 0.034)
    f.block(cream, k, -0.234, base + 1.152, 0.841, 0.094, 0.127)
    f.block(cream, u + side * 0.032, -0.248, base + 1.637, 0.056, 1.021, 0.087)
    if (!safe || !inside) {
      f.make(disk, 0xd3c5ab, k, -0.178, base + 1.115, 0.451, 0.451, 1)
      f.make(halo, cream, k, -0.176, base + 1.115, 0.462, 0.462, 0.521)
    }
    if (!inside) f.block(0xddd0b9, k, -0.253, base + 1.654, 0.778, 0.968, 0.079)
  }
  if (inside && !isOpen && i !== 1) f.block(glass, u, -0.281, base + 1.676, 1.772, 0.958, 0.026, 0, 0, false)
  if (!solid || n % 3 !== 0) return
  f.block(iron, u, -0.094, base + 1.061, 0.149, 0.136, 0.036)
}
function bracket(f, u, idx, signs) {
  const y = base + 2.494
  f.block(iron, u, 0.162, y + 0.152, 0.106, 0.591, 0.08)
  f.block(iron, u, 0.676, y + 0.369, 0.065, 0.07, 1.137)
  f.block(iron, u, 0.351, y + 0.193, 0.042, 0.048, 0.51, 0, -0.795)
  for (const d of [0.344, 0.942]) f.block(iron, u, d, y + 0.287, 0.025, 0.184, 0.025)
  f.make(orb, iron, u, 1.244, y + 0.363, 0.113, 0.111, 0.111)
  signs.blade(idx, u, y)
}
export function archRooms(f, node) {
  const signs = archBoards(node)
  for (let n = 73; n <= 105; n++) {
    const i = archTenants.findIndex((t) => n >= t.first && n <= t.last)
    const shop = archTenants[i]
    door(f, n, i, shop, signs)
    if (shop?.door === n || n === 80) bracket(f, bayU(n - 0.5), i, signs)
  }
  for (const [i, t] of archTenants.entries()) {
    const u = bayU((t.first + t.last) * 0.5),
      w = (t.last - t.first + 1) * widthOfBay
    const y = terraceY(u, -2)
    f.block(0xd5ccc0, u, -1.927, base + 2.673, w, 0.21, 3.651)
    f.block(i === 1 ? 0x386184 : 0xcfbca4, u, -3.739, y + 1.385, w - 0.118, 2.752, 0.146)
    for (let a = bayU(t.first); a < u + w * 0.5; a += widthOfBay) {
      f.block(0x9d8970, a, -1.932, base + 2.57, 0.098, 0.168, 3.52)
      f.block(iron, a, -1.679, base + 2.443, 0.023, 0.239, 0.024)
      f.make(orb, filament, a, -1.679, base + 2.278, 0.136, 0.195, 0.136, 0, 0, false)
    }
    dressArch(f, t, i)
    signs.banner(i, bayU(t.door), -3.636, y + 1.622, i === 0 ? 2.429 : 1.7, i === 0 ? 0.497 : 0.884)
    if (i === 0) signs.banner(0, u, 0.196, 1.129, 4.792, 0.737)
  }
  openAir(f, signs)
  signs.finish()
}
