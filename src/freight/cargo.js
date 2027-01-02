import * as T from 'three'
import { weld, iron, black, amber, zinc, rim } from './fabricate.js'
const sides = [-1, 1]
const timber = [0xb18a58, 0xd3b487, 0xbe985e, 0xe0c194, 0xb48344]
const wood = (i) => timber[((i % 5) + 5) % 5]

function stillage({ b, post }) {
  for (const d of [-1, 0, 1]) {
    b(wood(d), 0.527 * d, 0.014, 0, 0.131, 0.028, 1.041)
    for (const k of [-1, 0, 1]) {
      b(wood(k + d), 0.527 * d, 0.074, 0.438 * k, 0.124, 0.091, 0.143)
      b(wood(k + d + 2), 0.527 * d, 0.102, 0.436 * k, 0.135, 0.019, 0.148)
    }
    b(wood(d + 2), 0.527 * d, 0.132, 0, 0.136, 0.026, 1.039)
  }
  for (let j = 0; j < 7; j++) {
    const z = (j - 3) * 0.154
    b(wood(j), 0, 0.157, z, 1.192, 0.029, 0.127)
    for (const d of sides) post(rim, d * 0.514, 0.173, z, 0.018, 0.004)
  }
}
function cartons({ b, text }) {
  for (const s of sides)
    for (const d of sides)
      for (let j = 0; j < 3; j++) {
        const x = s * 0.283,
          z = d * 0.242,
          y = 0.317 + j * 0.29
        const shade = [0xb58149, 0xc69a65, 0xd0ac73, 0xb99154][(s + 2 * d + 7 + j) % 4]
        b(shade, x, y, z, 0.556, 0.284, 0.472)
        b(0xe4bb76, x, y + 0.122, z, 0.054, 0.048, 0.474)
        b(0xdab276, x, y + 0.143, z, 0.054, 0.002, 0.473)
        b(0xf2ebd9, x - 0.13, y, z + d * 0.237, 0.138, 0.073, 0.006)
        b(ink, x - 0.13, y, z + d * 0.241, 0.104, 0.026, 0.005)
        for (const u of [-1, 1]) b(0x453129, x + s * 0.279, y + 0.035, z + u * 0.018, 0.005, 0.042, 0.017)
      }
  for (const s of sides) {
    b(0x106347, 0.491 * s, 0.603, 0, 0.032, 0.882, 0.99)
    for (const d of sides) {
      b(zinc, 0.491 * s, 0.71, d * 0.497, 0.042, 0.068, 0.011)
      b(0x106347, 0.571 * s, 0.603, d * 0.417, 0.012, 0.882, 0.029)
    }
    text('BOOKS', '#fcf3d5', '#341b17', 0, 0.702, s * 0.511, 0.489, 0.167, s < 0 ? Math.PI : 0)
  }
}
const ink = 0x23303a
function drums({ b, round, post, text }) {
  for (const s of sides)
    for (const d of sides) {
      const x = 0.274 * s,
        z = 0.246 * d
      round(0x125497, x, 0.619, z, 0.477, 0.89)
      for (const y of [0.201, 0.443, 0.789, 1.064]) {
        round(y === 0.443 ? 0xc4d3d4 : 0x122d48, x, y, z, 0.489, 0.032)
        round(0x306aa3, x, y + 0.019, z, 0.484, 0.009)
      }
      round(0xa5c3e4, x, 1.079, z, 0.394, 0.008)
      post(zinc, x + 0.133, 1.09, z, 0.052, 0.026)
      post(0xd85620, x - 0.133, 1.095, z, 0.063, 0.029)
    }
  for (const s of sides) {
    b(amber, 0, 0.492, 0.493 * s, 1.071, 0.047, 0.024)
    b(amber, 0.526 * s, 0.492, 0, 0.022, 0.047, 0.982)
    text('WATER', '#fbf9ed', '#17334e', 0.272 * s, 0.628, 0.494 * s, 0.206, 0.111, s < 0 ? Math.PI : 0)
  }
}
function nursery({ b, post, ball, text }) {
  const foliage = [0x325730, 0x497336, 0x639339, 0x345e36]
  const petals = [0xe8ca47, 0xcf313b, 0xe77894, 0xf5d393]
  for (const x of [-0.519, 0.519])
    for (const z of [-0.453, 0.453]) b(wood(2), x, 0.635, z, 0.072, 0.92, 0.052)
  for (const y of [0.253, 0.384, 0.921])
    for (const s of sides) {
      b(wood(s), 0, y, 0.489 * s, 1.149, 0.098, 0.035)
      b(wood(2 * s), 0.565 * s, y, 0, 0.035, 0.098, 0.983)
    }
  for (let j = 0; j < 6; j++) {
    const x = ((j % 3) - 1) * 0.321,
      z = j > 2 ? 0.241 : -0.241
    const y = 1.01 + Math.sin(j * 7.9) * 0.168
    post(0x9f492c, x, 0.378, z, 0.262, 0.397)
    post(0xe67f54, x, 0.548, z, 0.306, 0.065)
    post(0x211e14, x, 0.591, z, 0.259, 0.033)
    post(0x404f25, x, 0.771, z, 0.027, 0.426)
    for (let k = 0; k < 5; k++) {
      const X = x + 0.115 * Math.cos(k * 2.51 + j)
      const Z = z + 0.127 * Math.sin(k * 2.51 + j)
      ball(foliage[(k + j) % 4], X, y - 0.126 + 0.05 * k, Z, 0.248 - 0.012 * k)
      ball(petals[j % 4], X, y + 0.083 + 0.035 * k, Z, 0.101)
    }
  }
  for (const s of sides)
    text('GROWERS', '#f1dea8', '#1d3c22', 0, 0.502, 0.524 * s, 0.801, 0.151, s < 0 ? Math.PI : 0)
}

export function pallet(parent, kind) {
  const build = [null, cartons, drums, nursery][kind]
  return weld(parent, 'Freight pallet ' + kind, (k) => {
    stillage(k)
    build(k)
  })
}
// A peer borrows the same asset as the player. Only the cargo type travels
// over the wire. Its position follows the local truck rig.
export function carry(root, kind) {
  const rig = root.carriage
  if (!rig || rig.kind === kind) return
  if (rig.guide) rig.guide.visible = false
  rig.cargo?.removeFromParent()
  rig.kind = kind
  rig.cargo = kind ? pallet(rig.loadPoint, kind) : null
}
// The down-looking work camera shows the pallet footprint and the two
// real tines through the load. Never change another driver's model.
export function loadView(root, aligning) {
  const rig = root.carriage
  if (!rig?.cargo) return
  rig.cargo.visible = !aligning
  if (aligning && !rig.guide) {
    rig.guide = weld(rig.loadPoint, 'Pallet sight', ({ b }) => {
      for (const s of sides) {
        b(0xffcb4c, 0.583 * s, 0.124, 0, 0.032, 0.012, 1.053)
        b(0xffcb4c, 0, 0.124, 0.505 * s, 1.16, 0.012, 0.026)
        for (const d of sides) {
          b(0xfff6d9, 0.581 * s, 0.138, 0.416 * d, 0.059, 0.011, 0.222)
          b(0xfff6d9, 0.493 * s, 0.138, 0.507 * d, 0.22, 0.011, 0.051)
        }
      }
      b(0xfff6d9, 0, 0.135, 0, 0.152, 0.01, 0.021)
      b(0xfff6d9, 0, 0.135, 0, 0.021, 0.01, 0.152)
    })
    for (const shape of rig.guide.children) shape.castShadow = false
  }
  if (rig.guide) rig.guide.visible = aligning
}
export function trestle(parent, height) {
  return weld(parent, 'Pallet stand ' + height, ({ b }) => {
    for (const s of sides) {
      for (const d of sides) {
        b(iron, 0.664 * s, height / 2, 0.533 * d, 0.092, height, 0.095)
        b(black, 0.664 * s, 0.036, 0.533 * d, 0.166, 0.072, 0.145)
      }
      b(amber, 0.674 * s, height - 0.083, 0, 0.134, 0.16, 1.229)
      if (height > 0.7) {
        const depth = Math.sqrt((height - 0.218) ** 2 + 0.988 ** 2)
        for (const d of sides)
          b(rim, 0.676 * s, height / 2, 0, 0.049, depth, 0.049).rotation.x =
            d * Math.atan2(0.988, height - 0.218)
      }
    }
    b(rim, 0, height - 0.053, 0, 1.511, 0.101, 1.244)
    for (let j = -7; j <= 7; j++)
      b(j % 2 === 0 ? amber : black, j * 0.093, height - 0.055, 0.63, 0.096, 0.099, 0.039)
  })
}
export function targetMarker(parent) {
  const group = new T.Group()
  group.name = 'Freight position'
  const ring = new T.BufferGeometry()
  const positions = []
  const bar = (x, z, w, l) => {
    const left = x - w * 0.5,
      right = left + w,
      near = z + l * 0.5,
      far = near - l
    positions.push(left, 0, near, right, 0, near, right, 0, far, right, 0, far, left, 0, far, left, 0, near)
  }
  for (const s of sides)
    for (const d of sides) {
      bar(0.718 * s, 0.747 * d, 0.53, 0.064)
      bar(0.954 * s, 0.504 * d, 0.063, 0.516)
    }
  for (const d of sides) bar(0.302 * d, 1.212, 0.046, 0.65)
  ring.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const mat = new T.MeshBasicMaterial({ color: 0xffce2e, side: T.DoubleSide, toneMapped: false })
  const floor = new T.Mesh(ring, mat)
  group.add(floor)
  const arrow = new T.Mesh(new T.ConeGeometry(0.204, 0.255, 4), mat)
  arrow.rotation.z = Math.PI
  group.add(arrow)
  parent.add(group)
  return {
    group,
    pose(point, level, height, put, ready, t) {
      group.position.set(point.x, level + 0.048, point.z)
      group.rotation.y = -point.a
      mat.color.setHex(ready ? 0x53ffd2 : put ? 0x389eff : 0xffc027).multiplyScalar(1.45)
      arrow.visible = !ready
      arrow.position.y = height + 0.32 + Math.sin(t * 3.6) * 0.063
      arrow.rotation.y = 0.86 * t
    },
    dispose() {
      group.removeFromParent()
      arrow.geometry.dispose()
      ring.dispose()
      mat.dispose()
    },
  }
}
