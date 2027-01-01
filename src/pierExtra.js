import { midway } from './midway.js'
import * as T from 'three'
import { group, scenery, pole, orb, v, tau, clamp } from './art.js'
import { safe, mobile } from './device.js'
import { pierPoint } from './pierPlan.js'
import { wall } from './streets.js'
import { impact, splash } from './audio.js'
import { rink } from './dodgems.js'

const navy = 0x183450,
  gold = 0xffbd31,
  ivory = 0xfff2d3,
  scarlet = 0xc31935,
  green = 0x007965,
  aqua = 0x0b96b2,
  pink = 0xf05486,
  blue = 0x1968be
const tones = [scarlet, gold, aqua, green, pink, blue],
  both = [-1, 1]
const disc = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 14 : 24)
const back = new T.CylinderGeometry(0.5, 0.5, 1, 18, 1, true, -1.98, 3.96)
const ring = new T.TorusGeometry(0.5, 0.061, 6, mobile ? 16 : 30)
const glow = new T.MeshBasicMaterial({ color: new T.Color(0.14, 1.28, 1.7) })
const black = 0x242331
function enclosure(x, z, w, l, h) {
  const p = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, t]) => pierPoint(x + w * 0.5 * u, z + l * 0.5 * t))
  for (let i = 0; i < 4; i++) wall(p[i], p[(i + 1) % 4], h)
}

function dodgems(root, art, { passenger, marquee, bulb, gem }) {
  const x = -13.63,
    z = 468.6
  enclosure(x, z, 12.59, 22.42, 5.1)
  const floor = new T.MeshStandardMaterial({ color: 0x343440, roughness: 0.32, metalness: 0.46 })
  art.b(navy, x, 0.116, z, 12.59, 0.232, 22.42)
  art.b(floor, x, 0.23, z, 12.49, 0.12, 22.26)
  art.b(blue, x, 4.87, z, 13.12, 0.29, 22.78)
  for (let i = -10; i <= 10; i++)
    art.b(i % 2 ? 0x474456 : 0x393b4b, x, 0.291, z + i * 1.013, 11.91, 0.003, 1.002)
  const title = marquee('DODGEMS', '#8c183f')
  for (const s of both) {
    for (let i = -2; i <= 2; i++) {
      const u = x + 6.08 * s,
        w = z + i * 5.46
      art.put(pole, scarlet, u, 2.46, w, 0.251, 4.92, 0.251)
      for (let n = 0; n < 6; n++)
        art.put(pole, n % 2 ? ivory : aqua, u, 0.65 + 0.64 * n, w, 0.266, 0.299, 0.266)
    }
    art.b(black, x + s * 6.01, 0.51, z, 0.26, 0.43, 21.87)
    art.b(black, x, 0.51, z + 10.85 * s, 12.28, 0.41, 0.33)
    art.b(pink, x + s * 6.45, 4.43, z, 0.183, 1.18, 22.85)
    art.b(title, x + s * 6.58, 4.45, z, 8.23, 1.38, 0.145, s * Math.PI * 0.5)
    art.b(navy, x, 4.43, z + 11.37 * s, 13, 1.18, 0.194)
    art.b(title, x, 4.47, z + 11.5 * s, 7.52, 1.27, 0.122, s === 1 ? 0 : Math.PI)
    for (let k = -23; k <= 23; k++)
      art.put(gem, k % 2 ? glow : bulb, x + s * 6.56, 3.84, z + k * 0.478, 0.132, 0.123, 0.122)
    for (let k = -5; k <= 5; k++) art.b(k % 2 ? glow : bulb, x + k * 1.07, 4.684, z, 0.044, 0.082, 22.28)
  }
  // Six live cars with a low skirt, steering wheel, two-tone fairing,
  // rubber buffer and the current collector running up to the canopy.
  const game = rink(impact)
  const cars = game.bodies.map((_, i) => {
    const car = group(root)
    const body = scenery(car, true),
      coat = tones[i]
    body.put(disc, black, 0, 0.22, 0, 1.7, 0.238, 1.873)
    body.put(ring, black, 0, 0.212, 0, 1.62, 1.836, 1.93, 0, 0, Math.PI / 2)
    body.put(orb, coat, 0, 0.367, -0.043, 1.57, 0.613, 1.69)
    body.put(disc, black, 0, 0.63, 0.085, 1.096, 0.33, 0.956)
    body.put(back, black, 0, 0.848, 0.09, 1.192, 0.482, 1.037)
    body.put(ring, black, 0, 1.02, -0.435, 0.335, 0.335, 0.341, 0, 0, -0.45)
    body.put(pole, ivory, -0.605, 2.53, 0.335, 0.047, 4.155, 0.047)
    body.put(gem, bulb, -0.605, 4.16, 0.335, 0.095, 0.096, 0.095)
    for (const s of both) {
      body.put(gem, bulb, s * 0.33, 0.412, -0.771, 0.211, 0.127, 0.094)
      body.put(gem, scarlet, s * 0.33, 0.43, 0.692, 0.271, 0.119, 0.128)
      body.b(ivory, s * 0.716, 0.44, -0.04, 0.04, 0.071, 0.571)
    }
    if (i !== 0) passenger(body, 0, 0.688, 0.128, 0, i)
    body.finish()
    return car
  })
  let playing = false,
    best = 0
  try {
    best = Number(localStorage.getItem('brighton.bumps.v1')) || 0
  } catch {}
  return {
    duration: 60,
    seat: cars[0],
    eye: v(0, 1.5, -0.046),
    behind: v(0, 2.92, 3.83),
    speed: 0.21,
    hips: [0, 0.688, 0.128],
    board() {
      game.reset()
      playing = true
    },
    drive(keys, dt) {
      const n = Math.ceil(dt * 100)
      for (let i = 0; i < n; i++) game.step(keys, dt / n)
    },
    hint(t) {
      return game.score + ' pts  ·  ' + Math.ceil(60 - t) + ' s  ·  Best ' + Math.max(best, game.score)
    },
    leave() {
      playing = false
      if (game.score > best) {
        best = game.score
        try {
          localStorage.setItem('brighton.bumps.v1', String(best))
        } catch {}
      }
    },
    move(t) {
      cars.forEach((car, i) => {
        const b = game.bodies[i],
          a = 0.51 * t + i * 1.047
        car.position.set(
          x + (playing ? b.x : 3.53 * Math.cos(a)),
          0.291,
          z + (playing ? b.z : 8.24 * Math.sin(a)),
        )
        car.rotation.y = playing ? -b.a : Math.atan2(3.53 * Math.sin(a), -8.24 * Math.cos(a))
      })
    },
  }
}

// Each platform has its own bearing. Cars on the Waltzers turn freely,
// the teacups spin on their saucers and Galaxia tilts the whole gondola.
function spinRide(id, root, art, tools) {
  const { beam, bulb, gem, cap, entrance, sideEntry, passenger, fence, marquee } = tools
  const [x, z, r, n, duration, speed, title] = {
    cups: [-19.31, 396.55, 3.881, 6, 17, 0.54, 'CUP ’N’ SAUCER'],
    galaxia: [-24.13, 414.19, 7.21, 10, 23, 0.81, 'GALAXIA'],
    waltzers: [-36.72, 486.58, 7.82, 8, 20, 0.715, 'WALTZERS'],
    twister: [12.36, 467.78, 8.33, 4, 21, 0.641, 'TWISTER'],
  }[id]
  const cups = id === 'cups',
    galaxy = id === 'galaxia',
    twist = id === 'twister',
    waltz = id === 'waltzers'
  const y = galaxy ? 3.94 : 0.61
  const rotor = group(root, x, y, z),
    wheel = scenery(rotor, true)
  const body = group(rotor),
    pods = []
  fence(x, z, r, 3)
  art.put(cap, navy, x, 0.175, z, r * 2, 0.35, r * 2)
  art.put(cap, cups ? 0x92d2bb : 0x40405f, x, 0.385, z, r * 2, 0.104, r * 2)
  for (let j = 0; j < 40; j++) {
    const a = (j * tau) / 40,
      p = x + r * Math.sin(a),
      q = z + r * Math.cos(a)
    art.b(j % 2 ? gold : scarlet, p, 0.25, q, r * 0.158, 0.185, 0.093, a)
    art.put(gem, j % 3 ? bulb : glow, p, 0.412, q, 0.139, 0.15, 0.139)
  }
  if (twist) entrance(art, title, x, z - r - 0.31, 6.7, 3.69, '#bd2333')
  else
    sideEntry(
      root,
      title,
      x + r + 0.27,
      z,
      cups ? 4.46 : 6.79,
      3.64,
      galaxy ? '#244175' : waltz ? '#a52b3a' : '#227875',
    )
  if (galaxy) {
    art.put(cap, gold, x, 2, z, 2.64, 4, 2.64)
    wheel.put(orb, blue, 0, 0, 0, 4.68, 3.36, 4.68)
    wheel.put(ring, gold, 0, 0.38, 0, 5.29, 5.29, 2.67, 0, 0.29, Math.PI / 2)
    for (const side of both) wheel.put(orb, scarlet, side * 3.86, 0, 0, 1.16, 1.14, 1.12)
  } else {
    if (!twist) wheel.put(cap, cups ? ivory : 0x9a3c6d, 0, -0.09, 0, r * 1.917, 0.233, r * 1.917)
    wheel.put(disc, scarlet, 0, 1, 0, 1.43, 2, 1.43)
    wheel.put(orb, cups ? pink : gold, 0, 2.13, 0, 1.847, 1.47, 1.847)
    if (cups) {
      wheel.put(ring, green, -0.79, 2.05, 0, 1.05, 1.22, 1)
      wheel.put(disc, ivory, 0, 2.83, 0, 1.27, 0.144, 1.27)
      wheel.put(orb, gold, 0, 2.985, 0, 0.33, 0.31, 0.33)
      wheel.put(pole, pink, 0.91, 2.234, 0, 0.45, 1.08, 0.45, 0, -1.061)
    }
  }
  if (waltz) {
    const section = new T.ConeGeometry(0.5, 1, 2, 1, false, 0, tau / 20)
    for (let j = 0; j < 20; j++) {
      const a = (tau * j) / 20,
        s = Math.sin(a),
        c = Math.cos(a)
      art.put(section, j % 2 ? scarlet : gold, x, 6.32, z, 16.4, 3.63, 16.4, a)
      art.put(pole, ivory, x + 7.62 * s, 2.48, z + 7.62 * c, 0.103, 4.96, 0.103)
      art.b(j % 2 ? 0x7f2263 : blue, x + 8.09 * s, 4.53, z + 8.09 * c, 2.57, 0.883, 0.169, a)
      for (let k = -2; k <= 2; k++)
        art.put(
          gem,
          k % 2 ? glow : bulb,
          x + 8.18 * s + c * k * 0.451,
          4.64,
          z + 8.18 * c - s * k * 0.451,
          0.184,
          0.177,
          0.177,
        )
    }
  }
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      R = cups ? 2.52 : galaxy ? 5.63 : waltz ? 5.24 : 5.31
    const px = R * Math.sin(a),
      pz = R * Math.cos(a)
    const arm = group(body, px, twist ? 0.52 : 0.21, pz)
    if (galaxy || twist) {
      beam(wheel, gold, v(0, 0.12, 0), v(px, 0, pz), 0.54)
      beam(wheel, scarlet, v(0, 1.2, 0), v(px, 0.2, pz), 0.167)
      wheel.put(disc, blue, px, 0.014, pz, 1.21, 0.63, 1.21)
    }
    for (let k = 0; k < (twist ? 3 : 1); k++) {
      const b = (tau * k) / 3,
        d = twist ? 1.685 : 0
      const car = group(arm, d * Math.sin(b), 0, d * Math.cos(b))
      const shell = scenery(car, true)
      if (twist) car.rotation.y = b + 0.5 * Math.PI
      const colour = tones[(i + k) % tones.length]
      const W = cups ? 1.72 : waltz ? 2.831 : 2.031
      shell.put(disc, cups ? ivory : navy, 0, 0.019, 0, W + 0.187, 0.243, W + 0.187)
      shell.put(disc, colour, 0, 0.23, 0, W, 0.359, W)
      shell.put(back, colour, 0, 0.733, 0, W, 1.074, W)
      shell.put(ring, gold, 0, 0.825, 0, W, 0.74 * W, 1, 0, 0, Math.PI / 2)
      shell.b(black, 0, 0.875, 0.409, cups ? 0.88 : 1.56, 0.937, 0.236)
      if (cups) {
        shell.put(ring, colour, 0.955, 0.787, 0, 0.62, 0.68, 0.66)
        for (let l = -3; l <= 3; l++) {
          const arc = l * 0.464
          shell.put(gem, ivory, Math.sin(arc) * 0.863, 0.69, Math.cos(arc) * 0.863, 0.24, 0.231, 0.249)
        }
      } else {
        shell.b(gold, 0, 0.73, -0.637, W * 0.774, 0.096, 0.098)
        for (let j = -3; j <= 3; j++)
          shell.put(
            gem,
            j % 2 ? glow : bulb,
            W * 0.51 * Math.sin(j * 0.42),
            0.75,
            W * 0.51 * Math.cos(j * 0.42),
            0.135,
            0.134,
            0.149,
          )
      }
      if ((i || k) && (!safe || i % 2)) passenger(shell, cups ? 0 : 0.365, 0.414, 0.032, 0, i + k, galaxy)
      if (!cups && !mobile) passenger(shell, -0.378, 0.414, 0.032, 0, i + 2, waltz)
      shell.finish()
      pods.push({ car, arm, a, b })
    }
  }
  wheel.finish()
  function move(t) {
    rotor.rotation.y = t * speed
    if (galaxy) rotor.rotation.z = 0.46 * Math.sin(0.89 * t)
    for (const { car, arm, a, b } of pods) {
      if (twist) arm.rotation.y = a + t * 1.461
      else {
        arm.rotation.y =
          a + (galaxy ? Math.PI * 1.5 : cups ? -t * 1.016 : Math.sin(1.25 * t + a * 2.3) * 2.92)
        if (waltz) {
          const wobble = Math.sin(t * 2.14 + a * 3)
          arm.position.y = 0.423 + wobble * 0.294
          arm.rotation.z = wobble * 0.186
        }
      }
    }
  }
  return {
    seat: pods[0].car,
    duration,
    move,
    speed: 0.32,
    hips: [cups ? 0 : 0.365, 0.422, 0.036],
    eye: v(cups ? 0 : 0.365, 1.278, -0.159),
    behind: v(cups ? 1.95 : 1.64, waltz ? 2.82 : 2.58, cups ? 2.281 : waltz ? 2.42 : 2.99),
  }
}

function pirate(root, art, { bulb, gem, marquee, passenger, beam }) {
  // The ship swings along the long axis of the deck. Its pivot is fixed
  // to the A-frames and the camera rides inside the front bench.
  const x = -37.2,
    z = 455.6,
    h = 11.72
  enclosure(x, z, 11, 28, 11)
  art.b(green, x, 0.32, z, 10.92, 0.64, 27.67)
  const pivot = group(root, x, h, z),
    ship = group(pivot, 0, -10.64, 0)
  const hull = scenery(ship, true)
  const sign = marquee('PIRATE BOAT', '#7d281e')
  for (const s of both) {
    const u = x + s * 4.42
    for (const t of both) {
      beam(art, ivory, v(u, 0.1, z + t * 7.53), v(u, h, z), 0.493)
      beam(hull, gold, v(s * 2.17, 1, t * 5.33), v(s * 2.17, 10.62, 0), 0.193)
    }
    art.put(pole, scarlet, u, h, z, 2.14, 0.452, 2.14, 0, Math.PI / 2)
    art.put(orb, gold, u + s * 0.21, h, z, 0.28, 1.84, 1.84)
    art.b(sign, u + s * 0.46, 3.81, z, 7.82, 1.315, 0.144, (s * Math.PI) / 2)
    for (let n = -10; n <= 10; n++)
      art.put(gem, n % 2 ? bulb : glow, u + s * 0.47, 3.02, z + n * 0.369, 0.129, 0.134, 0.133)
    for (let k = 0; k < 15; k++)
      beam(
        art,
        k % 2 ? green : ivory,
        v(u, 0.34, z - 12.11 + k * 1.714),
        v(u, 1.35 + 0.57 * Math.sin(k * 1.78), z - 12.11 + k * 1.714),
        0.214,
      )
  }
  art.put(pole, ivory, x, h, z, 0.524, 9.02, 0.524, 0, Math.PI / 2)
  for (let i = -15; i <= 15; i++) {
    const u = i * 0.44,
      a = Math.pow(i / 15, 4),
      y = 0.292 + a * 1.794,
      w = 4.91 - 2.35 * a
    hull.b(i % 2 ? 0x884229 : 0x965138, 0, y, u, w, 0.66, 0.489)
    for (const s of both) {
      hull.b(scarlet, s * w * 0.49, y + 0.55, u, 0.151, 1.19, 0.511)
      hull.b(gold, s * w * 0.5, y + 1.18, u, 0.181, 0.173, 0.502)
      if (i % 2 === 0) hull.put(gem, bulb, s * w * 0.51, y + 0.731, u, 0.16, 0.14, 0.166)
    }
    if (i % 3 || Math.abs(i) > 10) continue
    hull.b(navy, 0, y + 0.72, u, 3.94, 0.223, 0.849)
    hull.b(black, 0, y + 1.06, u + 0.382, 3.97, 0.822, 0.141)
    hull.b(gold, 0, y + 1.12, u - 0.484, 3.99, 0.077, 0.084)
    if (!safe)
      for (const s of [-1, 0, 1])
        if ((i !== -9 || s) && (i + s) % 4 !== 0)
          passenger(hull, s * 0.925, y + 0.846, u, 0, Math.abs(i + s), i % 2 === 1)
  }
  hull.finish()
  const seat = group(ship, 0, 1.371, -3.96)
  return {
    duration: 26,
    seat,
    eye: v(0, 1.09, -0.31),
    behind: v(3.117, 3.171, 3.415),
    hips: [0, 0, 0],
    speed: 0.24,
    move(t) {
      pivot.rotation.x =
        1.089 *
        Math.sin(t * 1.34) *
        (0.5 - 0.5 * Math.cos(Math.min(1, (t % 26) / 4, (26 - (t % 26)) / 4) * Math.PI))
    },
  }
}

function surge(root, art, { beam, passenger, gem, bulb, marquee }) {
  const x = -20.91,
    z = 432.4
  enclosure(x, z, 8.2, 19.42, 7)
  art.b(navy, x, 0.39, z, 8.29, 0.78, 19.44)
  const sign = marquee('SKY SURGE', '#144397')
  art.b(sign, x + 0.71, 9.47, z, 10, 2.16, 0.32, Math.PI / 2)
  for (let i = -15; i <= 15; i++) {
    const v = z + i * 0.62
    art.b([blue, aqua, 0x2673ac, navy][(i + 16) % 4], x - 3.03, 4.2, v, 0.33, 8.36, 0.63)
    for (let j = 0; j < 2; j++)
      art.put(gem, (i + j) % 2 ? glow : bulb, x - 2.83, 0.95 + 7.18 * j, v, 0.167, 0.174, 0.171)
  }
  const rotor = group(root, x, 5.27, z),
    axle = scenery(rotor, true)
  for (const side of both) {
    axle.b(gold, -1.7, 0, side * 2.56, 0.47, 6.85, 0.561)
    axle.put(orb, scarlet, -1.5, 3.268, side * 2.56, 0.85, 1.24, 1.279)
    art.put(pole, scarlet, x - 2.089, 5.27, z + 2.56 * side, 1.28, 1.391, 1.28, 0, Math.PI / 2)
  }
  axle.finish()
  const bench = group(root, x + 0.82, 1.89, z)
  const row = scenery(bench, true)
  row.b(blue, 0, -0.36, 0, 1.543, 0.482, 10.84)
  for (let i = -5; i <= 5; i++) {
    row.b(i % 2 ? gold : scarlet, -0.33, 0.352, i * 0.932, 0.288, 1.31, 0.91)
    row.b(black, 0.128, -0.142, i * 0.932, 0.867, 0.249, 0.893)
    row.b(navy, 0.714, 0.235, i * 0.932, 0.104, 0.095, 0.933)
    row.put(gem, i % 2 ? glow : bulb, 0.801, -0.364, i * 0.932, 0.167, 0.17, 0.173)
    if (i && !safe) passenger(row, 0.116, 0.013, i * 0.932, -Math.PI / 2, 5 + i, true)
  }
  row.finish()
  const seat = group(bench, 0.12, 0.02, 0)
  seat.rotation.y = -Math.PI / 2
  return {
    seat,
    duration: 23,
    speed: 0.435,
    hips: [0, 0, 0],
    eye: v(0, 0.84, -0.15),
    behind: v(2.28, 2.67, -6.14),
    move(t) {
      const a = (t * tau) / 5.75
      rotor.rotation.x = a
      bench.position.set(x + 0.82, 5.27 - 3.361 * Math.cos(a), z - 3.361 * Math.sin(a))
    },
  }
}

function river(root, art, { passenger, marquee, beam, bulb, gem, sideEntry }) {
  const route = [
    [25.92, 1.26, 471],
    [25.92, 1.26, 450],
    [27.41, 1.42, 444.87],
    [32.13, 1.44, 442.65],
    [39.43, 1.94, 442.65],
    [43.4, 2.29, 445.21],
    [44.04, 2.52, 449.82],
    [44.04, 11.35, 474.75],
    [42.22, 11.64, 480.4],
    [38.35, 11.71, 482.53],
    [33.44, 11.69, 481.23],
    [31.46, 11.21, 477.93],
    [31.16, 10.52, 473.42],
    [31.16, 1.88, 458.84],
    [31.17, 1.29, 454.27],
    [32.69, 1.29, 450.66],
    [36.12, 1.25, 450.17],
    [38.52, 1.26, 454.24],
    [38.46, 1.27, 473.19],
    [36.6, 1.24, 478.64],
    [32.02, 1.24, 481.21],
    [27.84, 1.24, 479.36],
    [25.94, 1.26, 476.37],
  ]
  enclosure(35, 463.34, 22.6, 46.12, 10)
  sideEntry(root, 'WILD RIVER', 23.46, 453.57, 6.3, 3.28, '#164e7c')
  const curve = new T.CatmullRomCurve3(
    route.map((p) => v(...p)),
    true,
  )
  curve.arcLengthDivisions = 1140
  const length = curve.getLength(),
    count = mobile ? 195 : 332
  const water = new T.MeshStandardMaterial({ color: 0x107f8e, metalness: 0.32, roughness: 0.195 })
  const clocks = [0]
  const path = (t) => curve.getPointAt(t % 1)
  for (let i = 0; i < count; i++) {
    const a = path(i / count),
      b = path((i + 1) / count),
      p = a.clone().lerp(b, 0.5)
    const angle = Math.atan2(a.x - b.x, a.z - b.z),
      pitch = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z))
    const d = length / count + 0.067
    art.b(aqua, p.x, p.y - 0.31, p.z, 2.48, 0.547, d, angle, 0, pitch)
    art.b(water, p.x, p.y - 0.021, p.z, 2.35, 0.055, d, angle, 0, pitch)
    for (const s of both) {
      const x = p.x + Math.cos(angle) * 1.13 * s,
        z = p.z + Math.sin(angle) * 1.13 * s
      art.b(0x3183a7, x, p.y + 0.24, z, 0.21, 0.56, d + 0.12, angle, 0, pitch)
      art.b(ivory, x, p.y + 0.49, z, 0.23, 0.08, d + 0.12, angle, 0, pitch)
      if (i % 8 === 0) art.put(gem, bulb, x, p.y + 0.58, z, 0.116, 0.117, 0.108)
    }
    if (i % (mobile ? 4 : 7) === 0 && (p.y < 2.2 || p.z < 476 || p.x > 41)) {
      art.put(pole, navy, p.x, p.y * 0.5 - 0.195, p.z, 0.395, p.y - 0.39, 0.395)
      if (p.y > 4)
        for (const s of both)
          beam(art, ivory, v(p.x + 0.83 * s, p.y - 0.458, p.z), v(p.x, p.y - 2.33, p.z), 0.14)
    }
    const speed =
      pitch < -0.13
        ? Math.sqrt(29 + (12 - p.y) * 17)
        : pitch > 0.12
          ? 3.43
          : p.z < 460 && Math.abs(p.x - 31.16) < 1.1
            ? 10.41
            : 5.21
    clocks.push(clocks.at(-1) + length / count / speed)
  }
  art.b(marquee('WILD RIVER', '#164e7c'), 30.02, 4.15, 440.39, 8.92, 1.68, 0.125, Math.PI)
  for (const side of both) art.put(pole, ivory, 30.02 + side * 4.32, 2.11, 440.49, 0.177, 4.23, 0.177)
  const duration = clocks.at(-1),
    logs = []
  for (let i = 0; i < 4; i++) {
    const boat = group(root),
      shell = scenery(boat, true)
    shell.b(0x663719, 0, 0.155, 0, 1.24, 0.48, 3.46)
    shell.b(black, 0, 0.454, 0, 1.12, 0.213, 3.32)
    for (const s of both) {
      shell.put(pole, 0x985427, s * 0.61, 0.509, 0, 0.312, 3.71, 0.39, 0, 0, Math.PI / 2)
      shell.put(disc, 0xefbc74, s * 0.61, 0.509, -1.871, 0.237, 0.034, 0.325, 0, 0, Math.PI / 2)
      shell.b(0x985427, 0, 0.491, s * 1.696, 1.22, 0.681, 0.235)
    }
    for (let j = -1; j <= 1; j++) {
      shell.b(0x332620, 0, 0.678, j + 0.36, 1.123, 0.548, 0.151)
      if ((i !== 0 || j !== -1) && !safe) passenger(shell, 0, 0.545, j, 0, i + j + 1, j === 0)
    }
    shell.finish()
    logs.push(boat)
  }
  // Water sheet at the foot of the drop.
  const foam = group(root, 31.16, 1.36, 457.73),
    mist = scenery(foam, true)
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72
    mist.put(
      gem,
      ivory,
      1.01 * Math.cos(a),
      0.19 + ((i * 7) % 12) * 0.072,
      1.18 * Math.sin(a),
      0.216,
      0.46,
      0.24,
    )
  }
  mist.finish()
  let wet = false,
    aboard = false
  function move(t) {
    let burst = 0
    for (let i = 0; i < logs.length; i++) {
      const time = (t + (i * duration) / logs.length) % duration
      const j = Math.max(
        1,
        clocks.findIndex((q) => q > time),
      )
      const phase = (j - 1 + (time - clocks[j - 1]) / (clocks[j] - clocks[j - 1])) / count
      const p = path(phase)
      const log = logs[i]
      log.position.copy(p)
      log.lookAt(path(phase + 0.0035))
      log.rotateY(Math.PI)
      const d = Math.hypot(31.16 - p.x, 457.73 - p.z)
      burst = Math.max(burst, clamp(1 - d / 6, 0, 1))
      if (!i) {
        if (!wet && d < 2.5 && aboard) splash(17)
        wet = d < 2.5
      }
    }
    foam.scale.y = 0.13 + burst * 1.61
    foam.rotation.y = t * 1.63
  }
  return {
    seat: logs[0],
    duration,
    speed: 0.36,
    move,
    hips: [0, 0.548, -1],
    eye: v(0, 1.39, -1.237),
    behind: v(2.4, 2.911, 4.409),
    board() {
      aboard = true
    },
    leave() {
      aboard = false
    },
  }
}

export function* moreRides(root, art, tools) {
  midway(art, tools, enclosure)
  yield
  const rides = {}
  for (const [id, make] of Object.entries({ dodgems, 'wild-river': river, pirate, 'sky-surge': surge })) {
    rides[id] = make(root, art, tools)
    yield
  }
  for (const id of ['cups', 'galaxia', 'twister', 'waltzers']) {
    rides[id] = spinRide(id, root, art, tools)
    yield
  }
  return rides
}
