// One indexed mesh per toy, shared by the cabinets, hook pond and
// dashboard. Face details are solid parts, visible from either camera.
import * as T from 'three'
import { collection } from './arcadePlan.js'
import { mobile } from './device.js'
const cache = []
const white = 0xfff6da,
  eye = 0x221d34,
  peach = 0xd77f4a,
  orange = 0xff8221
const black = 0x142239,
  blue = 0x478788,
  aqua = 0x60d2c3,
  navy = 0x2d425d
const ball = new T.SphereGeometry(0.5, mobile ? 9 : 14, mobile ? 6 : 10)
const band = new T.TorusGeometry(0.5, 0.086, 5, 15)
const pin = new T.CylinderGeometry(0.5, 0.5, 1, 22)
const beak = new T.ConeGeometry(0.5, 1, 12)
const material = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x0a0910 })
function build(i) {
  const positions = [],
    normals = [],
    tints = [],
    faces = []
  const transform = new T.Matrix4(),
    normal = new T.Matrix3(),
    xyz = new T.Vector3(),
    rgb = new T.Color()
  function add(g, col, x, y, z, w, h = w, d = w, rx = 0, rz = 0, ry = 0) {
    transform.makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    transform.scale(xyz.set(w, h, d))
    transform.setPosition(x, y, z)
    normal.getNormalMatrix(transform)
    const start = positions.length / 3
    const { position, normal: n } = g.attributes
    rgb.set(col)
    for (let j = 0; j < position.count; j++) {
      xyz.fromBufferAttribute(position, j).applyMatrix4(transform)
      positions.push(xyz.x, xyz.y, xyz.z)
      xyz.fromBufferAttribute(n, j).applyNormalMatrix(normal)
      normals.push(xyz.x, xyz.y, xyz.z)
      tints.push(rgb.r, rgb.g, rgb.b)
    }
    for (const p of g.index.array) faces.push(start + p)
  }
  const oval = (...args) => add(ball, ...args)
  const sides = [-1, 1]
  function bead(x, y, z, d = 0.026) {
    oval(eye, x, y, z, d, d * 1.186, d * 0.82)
    oval(0xfffff4, x - d * 0.126, y + d * 0.211, z + d * 0.327, d * 0.322)
  }
  function tie(tone, atY, atZ) {
    for (const t of sides) oval(tone, t * 0.026, atY, atZ, 0.043, 0.048, 0.026, 0, t * 0.393)
    oval(white, 0, atY, atZ + 0.011, 0.022)
  }
  if (i === 0) {
    // Herring gull with a tiny striped sailor cap.
    oval(white, 0, -0.038, -0.019, 0.237, 0.217, 0.259)
    oval(0xfff7e8, 0, 0.055, 0.041, 0.197, 0.177, 0.197)
    for (const t of sides) {
      oval(0x8597a8, t * 0.095, -0.039, -0.037, 0.072, 0.128, 0.19, -0.318)
      oval(navy, t * 0.101, -0.067, -0.094, 0.047, 0.073, 0.094, -0.552)
      oval(orange, t * 0.049, -0.139, 0.014, 0.087, 0.029, 0.099)
      bead(0.045 * t, 0.068, 0.127, 0.026)
    }
    oval(orange, 0, 0.026, 0.146, 0.079, 0.044, 0.094)
    oval(0xffac2c, 0, 0.039, 0.151, 0.084, 0.032, 0.097)
    add(pin, navy, 0, 0.131, 0.035, 0.127, 0.025, 0.126)
    oval(white, 0, 0.151, 0.035, 0.157, 0.048, 0.157)
    oval(0xd54036, 0, 0.174, 0.035, 0.036)
    tie(0xd54036, -0.011, 0.108)
  } else if (i === 1) {
    const orchid = 0xb885e1
    oval(orchid, 0, 0.01, 0, 0.258, 0.257, 0.251)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      oval(0xeaa6cb, 0.105 * Math.sin(a), -0.098, 0.105 * Math.cos(a), 0.111, 0.091, 0.113)
      oval(orchid, 0.101 * Math.sin(a), -0.087, 0.101 * Math.cos(a), 0.12, 0.088, 0.118)
    }
    for (const t of sides) {
      bead(t * 0.055, 0.024, 0.113, 0.035)
      oval(0xf2849f, t * 0.082, -0.001, 0.09, 0.045, 0.022, 0.021)
    }
    oval(eye, 0, -0.002, 0.121, 0.024, 0.018, 0.015)
    oval(orchid, 0, 0.005, 0.127, 0.03, 0.013, 0.017)
    tie(0x53cece, 0.124, 0.076)
  } else if (i === 2) {
    const plush = 0xc48052,
      belly = 0xf3cc99
    oval(plush, 0, -0.058, -0.018, 0.214, 0.183, 0.189)
    oval(belly, 0, -0.069, 0.045, 0.155, 0.132, 0.107)
    oval(plush, 0, 0.041, 0, 0.231, 0.211, 0.22)
    for (const t of sides) {
      oval(plush, t * 0.087, 0.109, 0, 0.102, 0.1, 0.084)
      oval(peach, t * 0.087, 0.11, 0.029, 0.06)
      oval(plush, t * 0.108, -0.041, 0.013, 0.083, 0.128, 0.085, 0, t * 0.448)
      oval(plush, t * 0.067, -0.118, 0.046, 0.099, 0.094, 0.148)
      oval(belly, t * 0.067, -0.121, 0.102, 0.066, 0.055, 0.041)
      bead(0.046 * t, 0.057, 0.102)
    }
    oval(belly, 0, 0.018, 0.091, 0.106, 0.083, 0.09)
    oval(eye, 0, 0.03, 0.135, 0.041, 0.028, 0.021)
    tie(0x197d73, -0.031, 0.104)
  } else if (i === 3) {
    add(pin, 0xe39230, 0, 0, 0, 0.26, 0.051, 0.26, Math.PI * 0.5)
    add(band, 0xffc866, 0, 0, 0.023, 0.242, 0.242, 0.124)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.39996
      oval(white, 0.098 * Math.sin(a), 0.098 * Math.cos(a), 0.028, 0.01)
    }
    oval(0xffce69, 0, -0.021, 0.031, 0.156, 0.115, 0.046)
    oval(0xffce69, 0.037, 0.023, 0.046, 0.079, 0.082, 0.054)
    oval(orange, 0.075, 0.016, 0.065, 0.054, 0.019, 0.021)
    bead(0.038, 0.03, 0.074, 0.014)
  } else if (i === 4) {
    add(beak, 0xd39757, 0, -0.052, 0, 0.143, 0.213, 0.143, Math.PI)
    for (let j = 0; j < 5; j++)
      oval(
        j % 2 ? white : 0xffbbbd,
        0.016 * Math.sin(j * 3),
        0.035 + 0.027 * j,
        0,
        0.185 - 0.021 * j,
        0.092,
        0.179 - 0.02 * j,
      )
    add(pin, 0x752d25, 0.074, 0.083, 0, 0.025, 0.173, 0.025, 0, -0.358)
    for (const t of sides) bead(t * 0.034, 0.044, 0.082, 0.022)
  } else if (i === 5) {
    oval(blue, 0, 0, 0, 0.268, 0.161, 0.126)
    oval(aqua, -0.026, -0.018, 0.019, 0.213, 0.112, 0.115)
    for (const t of sides) oval(blue, -0.124, t * 0.035, 0, 0.072, 0.119, 0.058, 0, t * 0.688)
    for (let j = 0; j < 4; j++) oval(navy, -0.061 + j * 0.032, 0.042, 0.043, 0.013, 0.064, 0.021, 0, -0.412)
    oval(white, 0.063, 0.018, 0.052, 0.053)
    bead(0.069, 0.023, 0.076, 0.029)
  } else {
    const shade = [0xe74765, 0x40c08d, 0xffbd16][i - 6]
    oval(shade, 0, -0.067, -0.019, 0.279, 0.169, 0.326)
    oval(shade, 0, 0.019, 0.056, 0.212, 0.202, 0.218)
    oval(orange, 0, -0.012, 0.17, 0.142, 0.045, 0.106)
    oval(0xff963c, 0, 0.002, 0.171, 0.154, 0.041, 0.118)
    for (const t of sides) {
      bead(t * 0.051, 0.043, 0.148, 0.028)
      oval(
        i === 8 ? 0xffdf39 : i === 6 ? 0xf8868b : 0x68e2a5,
        t * 0.127,
        -0.059,
        -0.016,
        0.058,
        0.091,
        0.152,
        -0.175,
      )
    }
    add(band, 0xffdc63, 0, 0.162, 0.052, 0.123, 0.128, 0.159)
    add(pin, black, 0, 0.116, 0.051, 0.051, 0.026, 0.049)
  }
  const geo = new T.BufferGeometry()
  for (const [name, array] of [
    ['position', positions],
    ['normal', normals],
    ['color', tints],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(array, 3))
  geo.setIndex(faces)
  return geo
}
export const prizeGeo = (i) => (cache[i] ??= build(i))
export function trophy(i) {
  return new T.Mesh(prizeGeo(i), material)
}
export const prizeFabric = material

export function dashboardToy(cab, metal) {
  const pedestal = new T.Group()
  pedestal.name = 'Palace Pier souvenir'
  const foot = new T.Mesh(pin, metal)
  foot.scale.set(0.106, 0.014, 0.106)
  pedestal.add(foot)
  cab.add(pedestal)
  let last = -1,
    toy
  return (p) => {
    const { pin } = collection()
    pedestal.visible = pin >= 0
    if (pin < 0) return
    if (last !== pin) {
      if (toy) pedestal.remove(toy)
      toy = trophy(pin)
      toy.scale.setScalar(0.368)
      toy.position.set(0, 0.064, 0)
      last = pin
      pedestal.add(toy)
    }
    const narrow = innerWidth / innerHeight < 0.685
    pedestal.position.set(narrow ? 0.211 : 0.361, narrow ? -0.117 : -0.244, -0.733)
    toy.rotation.y = -0.388
    toy.rotation.z = T.MathUtils.clamp(-p.yaw * 0.203 - p.bank * 0.48, -0.373, 0.373)
    toy.rotation.x = T.MathUtils.clamp(-p.springSpeed * 0.126, -0.264, 0.264)
  }
}
