import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { bind } from '../src/pedestrians/pattern.js'
import { apron, cuts, dress } from '../src/pedestrians/wardrobe.js'
import { walkCycle, attend } from '../src/pedestrians/motion.js'
import { figure } from '../src/pedestrians/figure.js'
import { accessory } from '../src/pedestrians/carry.js'
import { streamPeople } from '../src/pedestrians/stream.js'
import { skeleton } from '../src/pedestrians/rig.js'
import { counterTeam } from '../src/pedestrians/counter.js'

const look = (n) => dress(n, 0xbd825d, 0x47241e, 0x1a2334, 0xd9d6c2, 0xe1e2e4, 1)
const compare = (x, y, t = 0.0001) => assert(Math.abs(x - y) <= t, x + ' ≠ ' + y)
const profile = Array.from({ length: 2533 }, (_, i) => look(i))
assert.equal(new Set(profile.map((p) => p.index)).size, apron)
assert.deepEqual(look(2), look(2))
assert(profile.every((p) => p.palette.length === 96 && p.palette.every(Number.isFinite)))

function examine(g) {
  const { position, cut, color, normal } = g.attributes
  const n = position.count
  assert(position.isFloat16BufferAttribute && color.normalized && normal.normalized)
  assert.equal(cut.count, n)
  assert.equal(g.index.count % 3, 0)
  assert(g.index.array.every((i) => i < n))
  assert(Number.isFinite(g.boundingSphere.radius) && g.boundingSphere.radius < 1.6)
  for (let i = 0; i < n; i++) {
    assert(cut.getX(i) < bind.length && cut.getY(i) < bind.length)
    assert(cut.getW(i) % 32 < 24)
    assert(Number.isFinite(position.getX(i) + position.getY(i) + position.getZ(i)))
  }
  return g.index.count / 3
}
for (const i of cuts.keys()) {
  const [a, b, c] = [0, 1, 2].map((l) => examine(figure(i, l)))
  assert(a < 14500 && b < 4800 && c < 1350)
  assert(a > b * 2 && b > c * 2)
}
for (let i = 1; i <= 4; i++) for (let lod = 0; lod < 2; lod++) assert(examine(accessory(i, lod)) < 1500)

function person(n = 0) {
  const p = skeleton()
  p.outfit = look(n)
  p.animate = walkCycle(p, 0.3, p.outfit)
  return p
}
const v = new Vector3()
let contacts = 0
for (const slope of [-0.207, 0, 0.211])
  for (const speed of [0, 1.26, 2.54, 5.21]) {
    const p = person()
    for (let i = 0; i < 180; i++) {
      p.animate(speed / 60, 1 / 60, slope, 0.032)
      p.g.updateMatrixWorld(true)
      for (const l of p.limbs) {
        l.foot.getWorldPosition(v)
        assert(Number.isFinite(v.y))
        if (l.raise) continue
        compare(v.y, l.level, 0.002)
        compare(v.z, l.plant, 0.002)
        // Heel + toe meet the tangent plane, even with an uphill stride.
        for (const z of [-0.162, 0.041]) {
          v.set(0, -0.074, z).applyMatrix4(l.foot.matrixWorld)
          compare(v.y, v.z * slope + v.x * 0.032, 0.007)
        }
        contacts++
      }
    }
  }
assert(contacts > 1300)
const p = person(17)
p.outfit.seed = 8107
const focus = { x: 2, y: 0, z: -3 }
attend(p, focus, 1, true)
assert.equal(p.carry, 1)
assert(p.head.rotation.y < -0.07)
p.fall = { bend: 1 }
p.animate(0, 1 / 60)
attend(p, focus, 1 / 60, true)
assert.equal(p.carry, 0)
assert(p.limbs[0].shoulder.rotation.z < -0.86)
p.fall = null
const pose = p.outfit.clock
p.animate(0, 0)
attend(p, focus, 0, true)
assert.equal(pose, p.outfit.clock)

// Adversarial camera cut. All visible walkers share a skeleton. The
// instancing table grows twice, keeps the old rows and then empties.
const scene = new Scene()
const stream = streamPeople(scene, { mobile: true, safe: true })
stream.start()
for (let i = 0; i < 167; i++) {
  p.g.position.set(i * 2 - 10, 3.137, 1.25)
  p.g.updateMatrixWorld(true)
  p.outfit = profile[i]
  p.carry = i % 5
  stream.add(p, 3)
}
stream.finish()
assert.deepEqual(stream.counts, [167, 0, 0])
const rows = []
let poses
for (const mesh of scene.children) {
  const info = mesh.geometry
  if (!info.name.includes('/')) continue
  const a = info.attributes.walker
  rows.push(...a.array.slice(0, info.instanceCount))
  const shader = { uniforms: {}, vertexShader: '' }
  mesh.material.onBeforeCompile(shader)
  poses = shader.uniforms.wardrobe.value.image.data
}
assert.deepEqual(
  rows.sort((a, b) => a - b),
  Array.from({ length: 167 }, (_, i) => i),
)
for (const row of rows) {
  const start = row * 64 * 4
  compare(poses[start + 3], row * 2 - 10 + p.hips.position.x)
  compare(poses[start + 7], 3.137 + p.hips.position.y)
  compare(poses[start + 11], 1.25)
  assert.deepEqual(poses.slice(start + 160, start + 256), profile[row].palette)
}
stream.start()
stream.finish()
assert(scene.children.every((m) => !m.visible))
stream.dispose()
assert.equal(scene.children.length, 0)
const team = counterTeam(scene, 'Market')
team.add(0, 1, 0xf1eedc)
team.update(1 / 60, focus)
assert(scene.children.some((m) => m.visible))
team.dispose()
assert.equal(scene.children.length, 0)
console.log(
  'Checked street clothes, uniforms, props, ' + contacts + ' foot contacts, pose rows, culling and disposal',
)
