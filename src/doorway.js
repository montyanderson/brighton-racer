import { bounds, networkBody } from '../worker/vehicles.mjs'
import { dimensions } from './contacts.js'

// A low wall below street level still separates a door from the beach.
// Respect the local deck height, but ignore camera fences, kerbs, and
// walls on a different floor. A valid endpoint alone can cross a thin wall.
export function acrossWall(from, to, walls, base) {
  const dx = to.x - from.x,
    dz = to.z - from.z
  const y = from.y
  for (const w of walls) {
    if (w.cameraOnly || w.vehicleOnly) continue
    const floor = w.fixed ? 0 : base
    if (y + 0.18 > w.h + floor || y + 1.64 < w.min + floor) continue
    const denom = dx * w.s - dz * w.c
    if (Math.abs(denom) < 0.00001) continue
    const ox = w.x - from.x,
      oz = w.z - from.z
    const t = (ox * w.s - oz * w.c) / denom
    if (t <= 0 || t > 1) continue
    const u = (ox * dz - oz * dx) / denom
    if (u >= 0 && u <= w.length) return true
  }
  return false
}

export function occupiedBy(p, t, size) {
  const dx = p.x - t.x,
    dz = p.z - t.z
  if (Math.abs(dx) > 8 || Math.abs(dz) > 8 || t.detour || Math.abs(t.y - p.y) > 1.52) return false
  const { w, l } = size || bounds(dimensions(t))
  const angle = t.angle ?? t.a ?? 0,
    c = Math.cos(angle),
    s = Math.sin(angle)
  const u = Math.max(0, Math.abs(dx * c + dz * s) - w)
  const v = Math.max(0, Math.abs(dz * c - dx * s) - l)
  return u * u + v * v < 0.364 ** 2
}

export function noRoom(p, traffic, state) {
  for (const t of traffic) if (occupiedBy(p, t)) return true
  for (const cop of state.patrol) if (cop.active && occupiedBy(p, cop)) return true
  for (const peer of state.peers.values()) {
    if (peer.kind >= -2 && occupiedBy(p, peer, networkBody(peer.kind))) return true
  }
  return false
}

// Try either door first. A narrow post can be avoided by moving within
// the door opening. Do not jump over a wall or into the other lane.
const exits = [
  [-1, 0],
  [1, 0],
  [-1, -0.79],
  [1, -0.79],
  [-1, 0.59],
  [1, 0.59],
]
export function findExit(p, spec, pos, world) {
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const width = spec.halfWidth ?? (spec.bus ? 1.23 : 1.04)
  const offset = Math.max(width + 0.525, spec.bike ? 1.27 : 1.72)
  for (const [side, f] of exits) {
    pos.set(p.x + c * side * offset + s * f, p.y, p.z + s * side * offset - c * f)
    world.resolve(pos, 0.36)
    const x = pos.x - p.x,
      z = pos.z - p.z
    const out = side * (x * c + z * s)
    if (out < width + 0.367 || out > offset + 0.208 || Math.abs(x * s - z * c - f) > 0.281) continue
    const top = p.roof ? world.support(pos.x, pos.z, p.y) : null
    if (p.roof && !top) continue
    const y = top ? world.roofHeight(top, pos.x, pos.z) + 0.017 : world.floor(pos.x, pos.z, p.y)
    if (!Number.isFinite(y) || Math.abs(y - p.y) > 1.17 || y < -8.97) continue
    pos.y = y
    if (world.blocked(p, pos) || world.occupied(pos)) continue
    return true
  }
  return false
}
