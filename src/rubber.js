import * as T from 'three'

// Two strips share one fixed geometry. A segment expires after 14 seconds.
// Restart both trails at gaps so changing streets or cars never draws a chord.
export function tyreMarks(scene, level) {
  const size = 192
  const geom = new T.BufferGeometry()
  const vertices = new T.BufferAttribute(new Float32Array(size * 8 * 3), 3).setUsage(T.DynamicDrawUsage)
  const colors = new T.BufferAttribute(new Float32Array(size * 8 * 4), 4).setUsage(T.DynamicDrawUsage)
  const index = []
  for (let i = 0; i < size * 8; i += 4) index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  geom.setIndex(index)
  geom.setAttribute('position', vertices)
  geom.setAttribute('color', colors)
  const strips = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      vertexColors: true,
      side: T.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      forceSinglePass: true,
    }),
  )
  strips.userData.drivingEffect = true
  scene.add(strips)
  strips.frustumCulled = false
  strips.visible = false
  const times = new Float32Array(size).fill(-100)
  const strengths = new Float32Array(size)
  let head = 0,
    previous = null,
    until = 0,
    nextFade = 0
  return (p, bus, now, epoch, rain) => {
    if (p.walk || p.air || p.speed < 4 || p.skid < 1.7 || p.afloat || p.loose >= 0.5 || p.spec?.boat)
      previous = null
    else {
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle),
        rear = bus ? 3 : (p.spec?.axle ?? 1.39)
      const x = p.x - s * rear,
        z = p.z + c * rear
      const dist = previous ? Math.hypot(previous.x - x, previous.z - z) : Infinity
      if (dist > 0.21) {
        const ends = []
        for (const side of [-1, 1])
          for (const edge of [-1, 1]) {
            const d = side * (bus ? 0.98 : (p.spec?.track ?? 0.8)) + edge * (bus ? 0.14 : 0.11)
            const X = x + c * d,
              Z = z + s * d
            ends.push([X, level(X, Z) + 0.033, Z])
          }
        if (dist < 3.2 && epoch === previous.epoch) {
          const a = Math.min(0.59, 0.14 + p.skid * 0.049) * (rain ? 0.55 : 1)
          for (let j = 0; j < 8; j++) {
            const k = head * 8 + j,
              point = (j % 4 < 2 ? previous.ends : ends)[(j >> 2) * 2 + (j % 2)]
            vertices.setXYZ(k, ...point)
            colors.setXYZW(k, 0.009, 0.012, 0.016, a)
          }
          times[head] = now
          strengths[head] = a
          head = (head + 1) % size
          vertices.needsUpdate = colors.needsUpdate = true
          until = now + 14
        }
        previous = { x, z, ends, epoch }
      }
    }
    strips.visible = now < until
    if (!strips.visible || now < nextFade) return
    nextFade = now + 0.16
    for (let i = 0; i < size; i++) {
      const age = now - times[i]
      if (age < 7 || !strengths[i]) continue
      const a = strengths[i] * Math.max(0, (14 - age) / 7)
      for (let j = 0; j < 8; j++) colors.setW(i * 8 + j, a)
      if (!a) strengths[i] = 0
      colors.needsUpdate = true
    }
  }
}
