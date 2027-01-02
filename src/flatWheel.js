// Hub space keeps the compressed patch against the ground while the alloy
// and spokes rotate. Only clone the rubber on the damaged corner. The
// catalogue, other cars and the full-pressure wheel all share the originals.
function tread(hub, rim) {
  const parts = []
  for (const source of rim.children) {
    if (!source.material?.userData?.tyre) continue
    source.updateMatrix()
    const rubber = source.clone(false)
    rubber.position.set(0, 0, 0)
    rubber.rotation.set(0, 0, 0)
    rubber.scale.set(1, 1, 1)
    rubber.geometry = source.geometry.clone().applyMatrix4(source.matrix)
    const rest = rubber.geometry.attributes.position.array.slice()
    source.visible = false
    hub.add(rubber)
    parts.push({ source, rubber, rest })
  }
  return { parts, pressure: -1, roll: 0, distance: null }
}

function compress(flat, radius, depth) {
  for (const { rubber, rest } of flat.parts) {
    const attr = rubber.geometry.attributes.position
    const v = attr.array
    for (let j = 0; j < v.length; j += 3) {
      // Roll the sidewall out at the shoulders of the contact patch.
      const y = rest[j + 1]
      const sag = Math.max(0, -y - radius + depth)
      const bulge = Math.min(1, Math.max(0, (-y / radius - 0.59) * 3.5))
      v[j] = rest[j] * (1 + ((1.53 * depth) / radius) * bulge)
      v[j + 1] = y + sag
      v[j + 2] = rest[j + 2]
    }
    attr.needsUpdate = true
  }
}

function restore(w) {
  for (const { source, rubber } of w.patch.parts) {
    source.visible = true
    rubber.removeFromParent()
    rubber.geometry.dispose()
  }
  w.patch = null
}
export function cleanWheels(wheels) {
  for (const w of wheels) if (w.patch) restore(w)
}
export function poseTyres(car, p, job) {
  if (car.serviceWheel) {
    car.serviceWheel.hub.position.x = car.serviceWheel.x
    car.serviceWheel = null
  }
  const t = car.wear.tyres
  if (!t && !car.lowTyre && !job) return
  car.lowTyre = !!t
  let drop = 0,
    pitch = 0,
    bank = 0
  for (let i = 0; i < car.wheels.length; i++) {
    const w = car.wheels[i],
      { hub, rim } = w
    const lifting = job?.i === i
    const lost = t?.flat[i] || 0
    if (!lost && w.patch) restore(w)
    if (!lost && !lifting) continue
    const r = car.spec.bus ? 0.468 : (w.radius ?? car.spec.radius ?? 0.354)
    const squash = r * ((w.sidewall ?? 0.217) + (w.sidewall ? 0.004 : 0.031) * (t?.abrasion[i] || 0)) * lost
    // The actual diameter of the rubber is in unscaled hub coordinates.
    if (lost) {
      const flat = (w.patch ??= tread(hub, rim))
      const bin = Math.round((212 * squash) / r)
      if (flat.pressure !== bin) {
        flat.pressure = bin
        compress(flat, r / hub.scale.y, squash / hub.scale.y)
      }
      const dist = p.dist + (i % 2 ? p.spinDist || 0 : 0)
      if (flat.distance !== null && Math.abs(dist - flat.distance) < 9)
        flat.roll = (flat.roll - (dist - flat.distance) * (1 / (r - squash * 0.73) - 1 / r)) % (2 * Math.PI)
      flat.distance = dist
      rim.rotation.x += flat.roll
    }
    const depth = squash - (lifting ? job.lift : 0)
    hub.position.y -= depth
    drop += depth
    pitch += depth / hub.position.z
    bank -= depth / hub.position.x
    if (lifting && job.out) {
      car.serviceWheel = job.pulled ??= { hub, x: hub.position.x }
      hub.position.x += Math.sign(hub.position.x) * job.out
    }
  }
  car.body.position.y -= 0.25 * drop
  car.body.rotation.x += 0.25 * pitch
  car.body.rotation.z += 0.25 * bank
}
