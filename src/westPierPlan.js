// The pier head in pier.json spans about 61 by 76 metres. Local +U runs
// east along the seafront and +V points out to sea. Heights here are
// relative to mean water, independent of the rolling wave surface.
export const westHead = { x: -1161, z: 801, angle: 0.27, y: -9.16 }
const c = Math.cos(westHead.angle),
  s = Math.sin(westHead.angle)
export function westPoint(u, v) {
  return [westHead.x + c * u - s * v, westHead.z + s * u + c * v]
}

export const channelCircuit = [
  [-205, 799],
  [-235, 877],
  [-399, 885],
  [-691, 823],
  [-950, 773],
  // Leave a clear line round the surviving east deck. Keep the
  // original distance and the same number of splits for saved ghosts.
  [-1118, 837],
  [-1225.4, 896],
  [-1002, 985],
  [-696, 980],
  [-492, 926],
  [-252, 919],
  [-205, 847],
]

// Assemble the iron pavilion, the two separated side decks and remnants
// of the approach. The post-storm gaps are deliberate. Rib spacing, paint,
// damaged members and individual castings are visual estimates.
export function ironwork(member, post, detail = 2) {
  const dark = 0x2f2623,
    red = 0x834a30,
    oxide = 0x57382c,
    brown = 0x49332a,
    salt = 0x836e5c
  const pair = [-1, 1]
  let seed = 2003
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function bar(a, b, w, col = oxide, lod = 0, d = w) {
    if (lod <= detail) member(a, b, w, col, lod, d)
  }
  function girder(a, b, w = 0.18, col = brown, lod = 0) {
    bar(a, b, w, col, lod, w * 1.4)
    const [x, y, z] = a,
      dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z
    const len = Math.hypot(dx, dz)
    if (detail < 1 || len < 1.1) return
    const point = (t, h) => [x + dx * t, y + dy * t + h, z + dz * t]
    const drop = w * 3.3
    bar(point(0, -drop), point(1, -drop), w * 0.56, dark, 1)
    if (detail < 2) return
    const n = Math.ceil(len / 0.9)
    for (let i = 0; i < n; i++) {
      const r = point((i + 0.5) / n, -drop)
      bar(point(i / n, 0), r, w * 0.34, red, 2)
      bar(r, point((i + 1) / n, 0), w * 0.35, dark, 2)
    }
  }
  function cross(a, b, low, high, w = 0.107, lod = 1) {
    const [x, z] = a,
      [u, v] = b
    bar([x, low, z], [u, high, v], w, brown, lod)
    bar([u, low, v], [x, high, z], w, dark, lod)
  }
  function pile(x, z, h, r = 0.356, lean = 0) {
    post(x, z, h, r, lean)
    for (const y of [1.39, h - 0.8]) {
      bar(
        [x + (lean * y) / h, y - 0.08, z],
        [x + (lean * y) / h, y + 0.08, z],
        r * 1.389,
        y < 2 ? dark : red,
        1,
      )
    }
  }
  // The lower deck sits on paired cross-braced screw piles.
  const joists = [-8.1, -2.72, 2.72, 8.1]
  for (let i = -4; i <= 4; i++) {
    const z = i * 5.2
    for (const x of joists) {
      pile(x, z, 8.34, 0.351)
      if (i < 4) {
        girder([x, 8.24, z], [x, 8.24, z + 5.2], 0.21)
        if (Math.abs(x) > 7) cross([x, z], [x, z + 5.2], 0.7, 7.82, 0.131, 0)
      }
    }
    girder([-11.87, 8.372, z], [11.87, 8.372, z], 0.176, dark)
    for (let j = 1; j < joists.length; j++) {
      const a = joists[j - 1],
        b = joists[j]
      cross([a, z], [b, z], 0.61, 7.91, 0.108, i % 2 === 0 ? 0 : 1)
      bar([a, 1.18, z], [b, 1.18, z], 0.131, dark, 1)
    }
  }
  // Upper cage, gallery and curved outer ribs. Use real depth around the
  // corners instead of drawing the same arch across every elevation.
  const roof = 18.25
  function bend(at, d, r, y, start = 0, end = Math.PI * 0.5) {
    const point = (angle) => at(d + r * Math.cos(angle), y + r * Math.sin(angle))
    for (let j = 0; j < 6; j++)
      bar(
        point(start + ((end - start) * j) / 6),
        point(start + ((end - start) * (j + 1)) / 6),
        0.203,
        brown,
        0,
        0.284,
      )
  }
  for (let i = -6; i <= 6; i++) {
    const z = 3.45 * i
    const edge = Math.abs(i) === 6
    for (const dir of pair) {
      const x = dir * 11.82
      const at = (u, y) => [dir * u, y, z]
      bar(at(8.1, 8.129), at(8.1, roof), 0.216, oxide)
      if (!(dir === -1 && i === -4)) bar(at(11.82, 11.52), at(11.82, 15.25), 0.183, brown)
      bar(at(8.1, 8.48), at(11.82, 11.53), 0.134, red, 1)
      bend(at, 8.82, 3.0, 15.25)
      girder(at(0, roof), at(8.87, roof), 0.169, i % 3 ? brown : red, 1)
      girder(at(0, 11.561), at(11.93, 11.561), 0.164, dark, edge ? 0 : 1)
      if (i < 6) {
        const d = z + 3.45
        bar(at(8.1, 8.41), [dir * 8.1, 8.41, d], 0.184, dark)
        bar(at(8.1, roof), [dir * 8.1, roof, d], 0.201, red)
        girder(at(11.82, 15.33), [x, 15.33, d], 0.146, oxide)
        if (!(dir < 0 && i === -4)) girder(at(11.82, 11.59), [x, 11.59, d], 0.21)
        for (const y of [8.67, 11.62, 13.54, 16.36]) {
          bar(at(8.1, y), [dir * 8.1, y, d], 0.096, brown, 1)
        }
        if (i % 3 === 0) cross([8.1 * dir, z], [8.1 * dir, d], 8.46, 15.25, 0.085)
        if (i % 2 === 0)
          bar(at(11.81, 11.52), [x + dir * (rnd() - 0.5), 10.46 - rnd() * 1.9, z + 0.46], 0.085, red, 1)
      }
      if (edge) {
        cross([dir * 4.05, z], [dir * 8.1, z], 8.5, 11.44, 0.13, 0)
        bar(at(4.05, 8.411), at(4.05, roof), 0.19, red)
        bar(at(0, 11.61), at(11.82, 15.12), 0.102, oxide, 1)
        bar(at(4, 11.63), at(8, 15.27), 0.143, dark, 1)
        girder(at(0, 15.3), at(11.82, 15.3), 0.161)
        bar(at(0, roof), at(8.86, roof), 0.225, dark)
      }
    }
  }
  // The narrow arched lantern over the main roof.
  for (let i = -4; i <= 4; i++) {
    const z = i * 3.45
    for (const dir of pair) {
      const at = (u, y) => [dir * u, y, z]
      bend(at, 3.29, 2.23, 18.25)
      bar(at(0, 20.48), at(3.34, 20.48), 0.226, oxide)
      if (i < 4) {
        bar(at(3.31, 20.48), [dir * 3.31, 20.48, z + 3.45], 0.172, brown)
        bar(at(5.51, 18.25), [dir * 5.51, 18.25, z + 3.45], 0.163, oxide)
        bar(at(0.8, 20.56), [dir * 0.8, 20.56, z + 3.45], 0.109, red, 1)
      }
    }
  }
  for (const dir of pair) {
    // The east wing is intact along its outer edge. The west side has
    // dropped into the surf and retains only the landward and outer ribs.
    const deck = dir > 0 ? 8.21 : 7.97
    const outer = dir * 29.88,
      inner = dir * 20.12
    const span = 8.57
    for (let i = -4; i <= 4; i++) {
      const z = i * span
      const broken = dir < 0 && i >= -2 && i < 2
      const lean = broken ? 2.63 : 0
      const h = broken ? 2.55 + 0.87 * Math.cos(i) : deck + 0.127 * Math.sin(i * 1.7)
      pile(outer, z, deck, 0.39)
      pile(inner, z, h, 0.339, lean)
      const a = [outer, deck, z],
        b = [inner + lean, h, z]
      if (i < 4) girder(a, [outer, deck, z + span], 0.227, red)
      if (!broken || i === -2) {
        girder(a, b, 0.184, oxide)
        cross([outer, z], [inner, z], 1.2, 7.53, 0.136, i % 2 === 0 ? 0 : 1)
      } else bar(a, [outer + 4, deck - 0.45, z], 0.184, brown, 1)
      if (i === 4) continue
      const nextBroken = dir < 0 && i + 1 >= -2 && i + 1 < 2
      if (!broken && !nextBroken) {
        girder(b, [inner, deck, z + span], 0.203)
        cross([inner, z], [inner, z + span], 1.1, 7.52, 0.137, 1)
        for (let j = 1; j <= 6; j++) {
          const u = outer + ((inner - outer) * j) / 7
          bar([u, deck, z], [u, deck, z + span], 0.091, oxide, j % 3 ? 2 : 1)
        }
      } else {
        girder(
          b,
          [inner + (nextBroken ? 2.63 : 0), nextBroken ? 2.55 + 0.87 * Math.cos(i + 1) : deck, z + span],
          0.221,
        )
        if (broken) {
          girder(b, [-13.55, 1.91 - 0.41 * i, z + 3.1], 0.185)
          bar(b, [inner + 2.81, h + 1.21, z], 0.087, dark, 1)
        }
      }
      if (dir === 1 || i % 2 === 0) cross([outer, z], [outer, z + span], 0.71, 7.72, 0.122, 0)
    }
  }
  // Rusted remnants of the approach. Retain open lanes between the rows.
  for (const dir of pair) {
    for (let i = 0; i < 12; i++) {
      const z = -46 - i * 9
      if ((i === 7 && dir < 0) || (i === 4 && dir > 0)) continue
      const u = dir * 6.77,
        h = 1.8 + rnd() * 3.35
      pile(u, z, h, 0.424, dir * (rnd() - 0.5) * 0.24)
      bar([u, h - 0.28, z], [u, h, z], 0.417, rnd() > 0.4 ? salt : dark, 0)
    }
  }
}
