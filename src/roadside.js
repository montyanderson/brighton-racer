import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bounds, networkBody } from '../worker/vehicles.mjs'
import { dimensions } from './contacts.js'
import { cyclePosts } from './seaCyclePlan.js'
import { relief } from './grade.js'
import { breakaway } from './breakaway.js'
import { mobile } from './device.js'

function bollard() {
  const parts = []
  function band(y, h, b, t, c) {
    const g = new T.CylinderGeometry(t, b, h, mobile ? 6 : 10, 1, true)
    g.translate(0, y - 0.223, 0)
    const colour = new T.Color(c),
      vertices = g.getAttribute('position').count
    const array = new Float32Array(vertices * 3)
    for (let i = 0; i < vertices; i++) colour.toArray(array, 3 * i)
    g.setAttribute('color', new T.BufferAttribute(array, 3))
    parts.push(g)
  }
  // A single coloured profile and instance buffer for the whole row.
  const iron = 0x1d2a2e
  band(0.111, 0.001, 0, 0.128, iron)
  band(0.24, 0.26, 0.129, 0.086, iron)
  band(0.391, 0.046, 0.101, 0.101, 0x2f3e43)
  band(0.65, 0.484, 0.078, 0.075, iron)
  band(0.948, 0.115, 0.076, 0.075, 0xebe8dd)
  band(1.059, 0.111, 0.075, 0.081, iron)
  band(1.141, 0.058, 0.102, 0.102, 0x323c3d)
  band(1.19, 0.046, 0.102, 0.07, iron)
  band(1.229, 0.04, 0.07, 0, 0x465453)
  const result = mergeGeometries(parts)
  for (const p of parts) p.dispose()
  return result
}

// Simulate a roadside object locally. Only feed impulses back into
// the local player's car. Remote motion remains owned by that driver.
export function strikeProps(sim, state, impact, x, z, w, d) {
  const p = state.P
  if (!p.walk && !p.spec.boat && !state.live?.hold) sim.strike(p, bounds(p.spec), impact)
  function local(t) {
    if (
      Math.abs(t.x - x) > w ||
      Math.abs(t.z - z) > d ||
      !Number.isFinite(t.vx + t.vz) ||
      Math.abs(t.vx) + Math.abs(t.vz) < 0.15
    )
      return
    sim.strike(t, bounds(dimensions(t)))
  }
  if (state.nearbyCars) for (const t of state.nearbyCars) if (!t.detour && !t.train) local(t)
  for (const t of state.patrol) if (t.active) local(t)
  if (state.peers?.size)
    for (const peer of state.peers.values()) {
      if (peer.kind >= -1 && peer.motion?.speed > 0.2) sim.strike(peer.motion, networkBody(peer.kind))
    }
}

// Local, cosmetic debris. Other drivers' interpolated vehicles can hit the
// same posts, but never feed forces back into a remote pose or the room.
export function roadside(scene, state, impact) {
  let mesh,
    sim,
    dirty = false
  const matrix = new T.Object3D(),
    axis = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function render({ i, lower: a, upper: b }) {
    matrix.position.set(a.x, a.y, a.z)
    axis.set(b.x - a.x, b.y - a.y, b.z - a.z)
    matrix.quaternion.setFromUnitVectors(up, axis.normalize())
    matrix.updateMatrix()
    mesh.setMatrixAt(i, matrix.matrix)
    dirty = true
  }
  function start() {
    mesh = new T.InstancedMesh(
      bollard(),
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
      cyclePosts.length,
    )
    mesh.name = 'Madeira Drive · breakaway posts'
    // Use the same instanced depth program as the rest of the street.
    // The small colour variation models wear on the weatherproof finish.
    const tint = new T.Color()
    for (let i = 0; i < cyclePosts.length; i++)
      mesh.setColorAt(i, tint.setScalar(0.94 + 0.077 * Math.sin(i * 5.71)))
    mesh.userData.drivingEffect = true
    mesh.matrixAutoUpdate = false
    mesh.boundingBox = new T.Box3(new T.Vector3(-66, -13, 731), new T.Vector3(275, 10, 835))
    mesh.receiveShadow = true
    mesh.castShadow = !mobile
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere = new T.Sphere(new T.Vector3(105, -1, 783), 206)
    sim = breakaway(cyclePosts, relief, render)
    scene.add(mesh)
  }
  start()
  function update(dt, focus) {
    const near = focus.x > -170 && focus.x < 375 && focus.z > 605 && focus.z < 945
    if (!near && !sim.awake.size) return
    if (near) strikeProps(sim, state, impact, 105, 782, 149, 32)
    if (sim.awake.size) sim.tick(dt, focus)
    if (dirty) {
      mesh.instanceMatrix.needsUpdate = true
      dirty = false
    }
  }
  return update
}
