import * as T from 'three'
import { pole, orb, canvas, cube, mesh, group, tile, tau, v } from './art.js'
import { brass, sides } from './siteKit.js'
import { board } from './esplanadeKit.js'
import { mobile, safe } from './device.js'

const iron = 0x27232c,
  tin = 0x726a7b,
  grain = 0x703c2b,
  aluminium = 0x969ba7,
  cloth = 0x211921
const round = new T.TorusGeometry(0.5, 0.031, 5, mobile ? 24 : 52)
const fan = new T.TorusGeometry(0.5, 0.036, 6, mobile ? 13 : 25, Math.PI)
const disk = new T.CircleGeometry(0.5, 18)
const plane = new T.PlaneGeometry()
const spotlight = new T.ConeGeometry(0.51, 1, mobile ? 11 : 21, 1, true).translate(0, -0.5, 0)
const haze = new T.MeshBasicMaterial({ color: 0xffc773 })
const cyan = new T.MeshBasicMaterial({ color: 0x7af1fd })
const speaker = new T.MeshStandardMaterial({ color: 0x302832, roughness: 0.73 })
let mosaic, floor, sign
function materials() {
  if (mosaic) return
  const map = canvas(960, 432, (g, w, h) => {
    const colors = ['#b6b53c', '#e48c18', '#28b074', '#106f95', '#b53e35', '#fbdc64', '#b7b547', '#177886']
    g.fillStyle = '#0d1015'
    g.fillRect(0, 0, w, h)
    g.translate(w / 2, h - 3)
    g.scale(1, 0.893)
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 5; j++) {
        const a = (1 + i / 22) * Math.PI,
          c = a + Math.PI / 22
        const u = 62 + j * 84,
          v = u + 81
        g.beginPath()
        g.arc(0, 0, v, a, c)
        g.arc(0, 0, u, c, a, true)
        g.closePath()
        g.fillStyle = colors[(i * (j + 1) + j * 2) % colors.length]
        g.fill()
        g.strokeStyle = '#1b2219'
        g.lineWidth = 5.6
        g.stroke()
      }
    for (let j = 0; j < 12; j++) {
      const x = (j / 11 + 1) * Math.PI
      const u = Math.cos(x),
        s = Math.sin(x)
      g.lineWidth = 17
      g.beginPath()
      g.moveTo(33 * u, 33 * s)
      g.lineTo(475 * u, 475 * s)
      g.stroke()
      g.fillStyle = '#ffcb39'
      g.beginPath()
      g.arc(380 * u, 380 * s, 16, 0, tau)
      g.fill()
    }
    g.fillStyle = '#f7e6ac'
    g.beginPath()
    g.arc(0, 0, 68, 0, tau)
    g.fill()
  })
  mosaic = new T.MeshBasicMaterial({ map, color: 0x988463 })
  const timber = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#0e1011'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 16; i++) {
      g.fillStyle = ['#6d473a', '#644337', '#925e48', '#815b47', '#805747'][i % 5]
      g.fillRect(i * 32, 0, 31, 512)
      g.fillStyle = '#12121280'
      g.fillRect(i * 32, Math.floor(((i * 173) % 430) + 40), 32, 2)
      for (let j = 0; j < 18; j++)
        g.fillRect(32 * i + ((j * 123.14168) % 30), Math.sin(i * j) * 463, 1, 179 * Math.sin(j * 78.39))
    }
  })
  timber.wrapT = timber.wrapS = T.RepeatWrapping
  timber.repeat.set(5, 9)
  floor = new T.MeshStandardMaterial({
    map: timber,
    bumpMap: timber,
    bumpScale: 0.024,
    metalness: 0.17,
    roughness: 0.428,
  })
  const logo = canvas(1024, 256, (g, w, h) => {
    g.fillStyle = '#141521'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#b2e0e4'
    g.textAlign = 'center'
    g.font = '900 148px Barlow, Arial'
    g.fillText('CONCORDE', 427, 172, 761)
    g.fillStyle = '#f4a742'
    g.font = '900 218px Barlow, Arial'
    g.fillText('2', 901, 193)
    g.fillRect(53, 197, 750, 6)
  })
  sign = new T.MeshBasicMaterial({ map: logo })
}
const cylinders = new T.CylinderGeometry(0.5, 0.5, 1, 9)
export function stage(f) {
  const { b, put } = f
  materials()
  put(tile, floor, 0, 0, -5.89, 12.629, 1, 36.26)
  b(0x353039, 0, 5.19, -5.85, 12.763, 0.191, 36.216)
  for (let j = 0; j < 8; j++) {
    b(iron, j * 1.637 - 5.78, 4.971, -5.81, 0.146, 0.297, 36.211)
    if (j % 2)
      put(cylinders, aluminium, j * 1.602 - 6.362, 4.722, -5.82, 0.392, 35.83, 0.391, 0, 0, Math.PI / 2)
  }
  for (const s of sides) {
    b(iron, s * 6.242, 2.49, -5.86, 0.252, 5.267, 36.213)
    b(0x604846, s * 6.031, 0.566, -4.769, 0.192, 1.101, 34.118)
    b(0x181d1d, s * 5.912, 1.118, -4.771, 0.137, 0.118, 34.124)
    for (let j = 0; j < 11; j++) {
      const z = 10.644 - j * 3.095
      if (s > 0 || j % 2 === 0) {
        const a = (-s * Math.PI) / 2
        put(plane, mosaic, s * 6.041, 3.712, z, 2.807, 1.227, 1, a)
        put(fan, iron, s * 5.963, 3.094, z, 2.866, 2.586, 0.915, a)
        b(0x0f1115, s * 6.011, 2.106, z, 0.163, 1.878, 2.81)
        b(iron, s * 5.914, 3.076, z, 0.302, 0.135, 2.948)
        for (let i = -1; i <= 1; i++) b(0x48454b, s * 5.893, 2.068, z + 0.778 * i, 0.192, 1.918, 0.081)
        b(0x747473, s * 5.889, 1.251, z, 0.043, 0.061, 2.771)
      }
      const x = s * 4.839,
        p = z + 1.424
      put(pole, 0x24262a, x, 2.251, p, 0.193, 4.517, 0.194)
      for (const y of [0.147, 0.661, 3.32, 4.094, 4.294]) put(pole, tin, x, y, p, 0.314, 0.117, 0.316)
      put(pole, iron, x, 0.302, p, 0.324, 0.604, 0.327)
      if (j % 2 === 0) {
        b(iron, 0, 4.406, p, 10.042, 0.117, 0.161)
        b(brass, s * 4.085, 4.111, p, 0.052, 1.939, 0.061, 0, -s * 1.163)
        b(iron, s * 4.094, 4.03, p, 0.083, 1.965, 0.153, 0, -s * 1.084)
      }
      b(iron, s * 4.831, 4.39, z, 0.264, 0.266, 3.193)
    }
  }
  b(iron, 0, 2.57, 12.133, 12.599, 5.214, 0.229)
  for (const s of sides) {
    b(0x263337, s * 0.731, 1.191, 11.953, 1.394, 2.382, 0.144)
    b(tin, s * 0.717, 1.069, 11.842, 1.216, 0.084, 0.097)
    b(0x111924, s * 0.712, 1.735, 11.824, 0.93, 0.821, 0.039)
  }
  b(board('EXIT', '#17755a', '#fdfae1', 'bold 89px Arial'), 0, 2.785, 11.739, 1.029, 0.258, 0.077, Math.PI)
  b(cloth, 0, 2.551, -23.914, 12.423, 5.418, 0.205)
  for (let i = -25; i <= 25; i++)
    b(i % 2 ? 0x40152d : 0x5e1631, i * 0.238, 2.551, -23.689, 0.239, 5.391, 0.305, 0, 0, 0)
  b(0x231c25, 0, 0.431, -21.633, 11.26, 0.859, 4.813)
  b(0x624e4b, 0, 0.872, -21.642, 11.436, 0.051, 4.918)
  b(sign, 0, 3.153, -23.459, 6.79, 1.694, 0.088)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const z = -19.881 - j * 0.981
      b(iron, s * 5.416, 1.024, z, 0.651, 0.251, 0.995)
    }
    for (let j = 0; j < 4; j++) {
      put(cylinders, aluminium, s * 4.065, 2.751, -20.72 + j * 0.146, 0.046, 3.761, 0.046)
      for (let n = 0; n < 7; n++)
        b(
          tin,
          s * 4.065,
          1.076 + n * 0.468,
          -20.631 + j * 0.094,
          0.027,
          0.562,
          0.027,
          0,
          0,
          (n % 2 ? 1 : -1) * 0.615,
        )
    }
    b(speaker, s * 4.617, 1.579, -19.782, 1.036, 1.374, 0.843)
    for (let j = 0; j < 2; j++) {
      put(disk, iron, s * 4.612, 1.318 + j * 0.534, -19.347, 0.44, 0.44, 1)
      put(round, tin, s * 4.612, 1.318 + j * 0.534, -19.332, 0.491, 0.493, 0.394)
    }
    for (let j = 0; j < 5; j++) {
      b(speaker, s * 4.067, 2.559 + j * 0.356, -19.7, 0.842, 0.332, 0.54, 0, 0, 0.253 - 0.035 * j)
      b(iron, s * 4.063, 2.534 + j * 0.356, -19.421, 0.762, 0.268, 0.032)
    }
  }
  for (let i = 0; i < 4; i++) {
    b(aluminium, 0, 4.331 + (i % 2) * 0.248, -20.509 + Math.floor(i * 0.5) * 0.234, 9.009, 0.056, 0.058)
    b(tin, 0, 4.171 + (i % 2) * 0.262, -15.584 + Math.floor(i * 0.5) * 0.231, 9.531, 0.06, 0.064)
  }
  for (let j = -13; j <= 13; j++) {
    b(tin, j * 0.321, 4.439, -20.252, 0.031, 0.421, 0.035, 0, (j % 2 ? 1 : -1) * 0.932)
    b(tin, j * 0.347, 4.297, -15.342, 0.033, 0.438, 0.034, 0, (j % 2 ? 1 : -1) * 0.928)
  }
  // Front monitors and DJ console
  for (let j = -1; j <= 1; j++) {
    b(speaker, 2.332 * j, 1.046, -19.641, 0.931, 0.277, 0.526, 0, 0, -0.328)
    b(iron, 2.332 * j, 1.203, -19.689, 0.849, 0.072, 0.372, 0, 0, -0.328)
  }
  b(iron, 0, 1.369, -21.118, 3.078, 0.963, 0.829)
  b(tin, 0, 1.856, -21.135, 3.158, 0.088, 0.927)
  b(cyan, 0, 1.611, -20.681, 2.698, 0.025, 0.036)
  for (const s of sides) {
    put(pole, iron, s * 0.886, 1.921, -21.078, 0.67, 0.064, 0.67)
    put(pole, tin, s * 0.886, 1.966, -21.078, 0.247, 0.022, 0.247)
    for (let j = 0; j < 9; j++)
      b(j % 3 ? cyan : haze, s * (0.12 + 0.106 * j), 1.934, -20.829, 0.051, 0.047, 0.049)
  }
  for (const [x, z, d] of [
    [0, -10, 5.13],
    [0, -4, 4.03],
    [0, 6.9, 3.642],
  ]) {
    for (const y of [4.13, 4.338]) put(round, tin, x, y, z, d, d, 0.47, 0, 0, Math.PI / 2)
    for (let j = 0; j < 16; j++) {
      const a = (tau * j) / 16,
        u = x + d * 0.5 * Math.cos(a),
        v = z + d * 0.5 * Math.sin(a)
      b(aluminium, u, 4.237, v, 0.031, 0.279, 0.034)
      if (j % 2 === 0) {
        put(pole, iron, u, 3.983, v, 0.248, 0.318, 0.243)
        put(pole, haze, u, 3.813, v, 0.168, 0.046, 0.167)
      }
    }
  }
}
export function bar(f) {
  const { put, b } = f
  b(0x402427, -4.086, 0.512, 1.238, 1.112, 1.032, 12.156)
  b(grain, -4.081, 1.064, 1.238, 1.34, 0.127, 12.39)
  b(brass, -3.416, 0.915, 1.238, 0.047, 0.038, 12.103)
  b(haze, -3.402, 1.001, 1.238, 0.041, 0.032, 12.11)
  for (let j = 0; j < 16; j++) {
    const z = -4.303 + j * 0.739
    b(0x712c24, -3.518, 0.497, z, 0.055, 0.724, 0.633)
    b(0x17151c, -3.477, 0.502, z, 0.018, 0.615, 0.533)
    if (j % 4 === 0) {
      b(tin, -3.619, 1.376, z, 0.056, 0.528, 0.057)
      put(orb, haze, -3.619, 1.648, z, 0.127, 0.13, 0.131)
      put(orb, iron, -3.56, 1.648, z, 0.098, 0.113, 0.107)
    }
  }
  b(0x241619, -5.801, 1.945, 1.232, 0.291, 2.449, 12.421)
  for (let i = 0; i < 3; i++) {
    const y = 0.967 + i * 0.561
    b(grain, -5.543, y, 1.236, 0.386, 0.096, 12.253)
    b(haze, -5.581, y + 0.066, 1.238, 0.035, 0.024, 12.159)
    for (let j = 0; j < (mobile ? 24 : 42); j++) {
      const x = -5.47,
        z = 1.235 + (j - (mobile ? 11.5 : 20.5)) * (mobile ? 0.457 : 0.271)
      const shade = [0x355449, 0x8c612a, 0xa8843f, 0x813f29, 0x426779][(j + i) % 5]
      put(pole, shade, x, y + 0.184, z, 0.107, 0.274, 0.119)
      put(pole, creamTone(j), x, y + 0.164, z, 0.116, 0.128, 0.122)
      put(pole, shade, x, y + 0.359, z, 0.061, 0.102, 0.064)
    }
  }
  for (let j = 0; j < 6; j++) {
    const z = 6.739 - j * 2.241
    put(pole, tin, -3.537, 3.661, z, 0.027, 2.413, 0.028)
    put(pole, iron, -3.54, 2.497, z, 0.514, 0.191, 0.516)
    put(orb, haze, -3.54, 2.381, z, 0.251, 0.187, 0.248)
  }
  b(
    board('CONCORDE   2', '#201c25', '#ffd6a1', 'bold 92px Arial'),
    -5.282,
    2.965,
    1.111,
    4.516,
    0.625,
    0.076,
    Math.PI / 2,
  )
  // Rear viewing platform and mixing desk.
  b(iron, 2.182, 0.286, 8.45, 5.242, 0.572, 2.81)
  for (let i = 0; i < 3; i++) b(tin, 1.171, 0.092 + i * 0.179, 6.107 + i * 0.366, 1.192, 0.179, 0.413)
  for (const z of [7.104, 9.796]) {
    for (let i = 0; i < 4; i++) put(pole, tin, 2.379 + i * 0.788, 1.042, z, 0.061, 1.058, 0.059)
    b(tin, 3.584, 1.572, z, 2.514, 0.063, 0.062)
  }
  b(iron, -1.268, 0.471, 2.911, 2.918, 0.942, 1.692)
  b(tin, -1.267, 1.053, 2.911, 2.981, 0.154, 1.743, 0, 0, 0.118)
  for (let i = 0; i < 22; i++) {
    const x = -2.501 + i * 0.121
    b(iron, x, 1.109, 3.093, 0.031, 0.042, 0.802, 0, 0, 0.118)
    b(creamTone(i), x, 1.165, 3.05 + Math.cos(i * 2.39) * 0.251, 0.079, 0.077, 0.103)
    b(i % 4 ? cyan : haze, x, 1.238, 2.406, 0.065, 0.061, 0.116)
  }
}
function creamTone(i) {
  return i % 2 ? 0xffdda0 : 0xceccbe
}
const colors = [
  [0x5869ff, 0x2ef2ee, 0xeda94b],
  [0xf16743, 0xffca52, 0xff6a15],
  [0x156ba9, 0x4b44ff, 0x76baff],
  [0x08816b, 0x38ddba, 0xf1d061],
]
const down = v(0, -1, 0)
const wash = new T.PlaneGeometry().rotateX(-Math.PI * 0.5)
export function rig(room, own) {
  const lights = []
  const beams = []
  const aim = v()
  const materials = [0, 1, 2].map((i) => {
    const color = new T.Color(colors[0][i])
    const bulb = own(new T.MeshBasicMaterial({ color }))
    const volume = own(
      new T.ShaderMaterial({
        uniforms: { tint: { value: color.clone() }, gain: { value: 1 } },
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
        vertexShader: `
      varying vec2 tex;
      varying float edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        tex=uv;
        edge=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
        fragmentShader: `
      uniform vec3 tint;
      uniform float gain;
      varying vec2 tex;
      varying float edge;
      void main(){
       float value=(.022+.293*pow(tex.y,2.6))*gain*pow(.31+.69*edge,1.571);
       gl_FragColor=vec4(tint,value);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
      }),
    )
    const pool = own(
      new T.ShaderMaterial({
        uniforms: { tint: { value: color.clone() } },
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 tex;uniform vec3 tint;
    void main(){
     float w=max(0.,1.-length(tex-.5)*2.);
     gl_FragColor=vec4(tint,.288*pow(w,1.39));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
      }),
    )
    return { volume, bulb, pool }
  })
  for (const [i, [x, z]] of [
    [-3.65, -19.3],
    [-2, -19.3],
    [2, -19.3],
    [3.65, -19.3],
    [-3.98, -15.3],
    [3.98, -15.3],
    [-2.04, -7.532],
    [2.04, -7.532],
  ].entries()) {
    const { volume, bulb, pool } = materials[i % 3]
    const head = group(room, x, 3.998, z)
    mesh(head, cube, iron, 0, 0.123, 0, 0.464, 0.35, 0.333, false)
    mesh(head, pole, bulb, 0, -0.045, 0, 0.292, 0.05, 0.285, false)
    const shape = mesh(head, spotlight, volume, 0, -0.052, 0, 1, 1, 1, false)
    const spot = mesh(room, wash, pool, 0, 0.019, 0, 4, 1, 4, false)
    beams.push({ shape, spot, head, x, z })
  }
  for (const [i, [x, y, z]] of [
    [0, 3.718, -20.407],
    [3.29, 3.116, -14.781],
    [-3.43, 3.422, -8.345],
    [-3.261, 2.356, 1.086],
    [2.55, 3.29, 7.436],
  ].entries()) {
    const light = new T.PointLight(colors[0][i % 3], 15, 12, 1.519)
    room.add(light)
    light.position.set(x, y, z)
    lights.push(light)
  }
  return function show(t, preset) {
    // Slow pans with a small rise on the kick, never full-screen flashes.
    const accent = 0.5 + 0.5 * Math.cos(t * 4 * Math.PI)
    const cycle = colors[preset]
    for (let i = 0; i < materials.length; i++) {
      const { volume, pool, bulb } = materials[i]
      volume.uniforms.tint.value.setHex(cycle[i])
      volume.uniforms.gain.value = 0.929 + 0.526 * accent
      pool.uniforms.tint.value.setHex(cycle[i])
      bulb.color.setHex(cycle[i]).multiplyScalar(1.841 + accent)
    }
    for (const [i, l] of lights.entries()) {
      l.color.setHex(i === 3 ? 0xffb271 : cycle[i % 3])
      l.intensity = (i === 0 ? 33 : i === 3 ? 11 : 17) * (1 + 0.23 * accent)
      if (i < 3) l.position.x = Math.sin(i * 2 + t * 0.961) * 3.587
    }
    for (const [i, b] of beams.entries()) {
      const X = 3.817 * Math.sin(i * 3.554 + t * (i % 2 ? 0.723 : 0.831))
      const Z = b.z + 5.283 + 3.128 * Math.cos(i * 1.546 + t * 0.899)
      aim.set(X - b.x, -3.98, Z - b.z)
      const len = aim.length()
      b.head.quaternion.setFromUnitVectors(down, aim.normalize())
      b.spot.position.set(X, 0.022, Z)
      b.shape.scale.set(1.816, len, 1.816)
      b.spot.scale.set(2.493, 1, 3.814)
    }
  }
}
const person = new T.SphereGeometry(0.5, mobile ? 7 : 12, mobile ? 5 : 8)
const attendee = new T.MeshLambertMaterial()
const tops = [0xea7226, 0x372b46, 0x4a636e, 0x416847, 0xcdc5a5, 0x414243, 0x683d38, 0x251f2a]
const complexions = [0x995b3f, 0xb57a5c, 0xe4ac86, 0x764326, 0xd09673]
const hair = [0x2d201a, 0x171420, 0x80653f, 0x4f2317, 0xc7a251]
export function danceFloor(room) {
  const attendees = []
  const add = (x, z, n, kind = 'crowd') => attendees.push({ x, z, n, kind })
  const density = safe ? 6 : mobile ? 8 : 11
  for (let i = 0; i < density; i++)
    for (let j = 0; j < 8; j++) {
      if ((i * 31 + j * 13) % 11 === 4) continue
      const x = sides[j % 2] * (1.107 + 1.027 * Math.floor(j / 2) + Math.sin(i * 6.082 + j * 2.58) * 0.229)
      const z = -17.895 + i * 1.348 + 0.258 * Math.cos(j * 4.76 + i * 9.403)
      if (i === 5 || i === 8) continue
      add(x, z, 12 + 3 * i + 7 * j)
    }
  add(-5.017, -0.746, 41, 'bar')
  add(-5.026, 4.944, 62, 'bar')
  add(0, -21.837, 69, 'dj')
  add(-0.963, 4.301, 14, 'engineer')
  const people = new T.InstancedMesh(person, attendee, attendees.length * 32)
  people.frustumCulled = false
  room.add(people)
  const obj = new T.Object3D(),
    col = new T.Color(),
    axis = v(),
    up = v(0, 1, 0)
  let k = 0,
    x,
    z,
    y,
    c,
    s
  function part(tone, u, h, d, w, H, l) {
    obj.position.set(x + u * c + d * s, y + h, z + d * c - u * s)
    obj.scale.set(w, H, l)
    obj.updateMatrix()
    people.setMatrixAt(k, obj.matrix)
    people.setColorAt(k++, col.set(tone))
  }
  function bead(tone, u, h, d, w, H, l) {
    obj.quaternion.identity()
    part(tone, u, h, d, w, H, l)
  }
  function limb(tone, u, h, d, U, H, D, r) {
    axis.set((U - u) * c + (D - d) * s, H - h, (D - d) * c - (U - u) * s)
    const l = axis.length()
    obj.quaternion.setFromUnitVectors(up, axis.normalize())
    part(tone, (u + U) * 0.5, (h + H) * 0.5, (d + D) * 0.5, r, l + 0.65 * r, r)
  }
  function dance(time) {
    k = 0
    for (const row of attendees) {
      const { kind, n } = row
      const dj = kind === 'dj',
        bar = kind === 'bar'
      const t = (time * 2 + n * 0.239) * Math.PI,
        pulse = 0.5 + 0.5 * Math.cos(t * 2 + n * 0.291)
      const sway = 0.066 * Math.sin(t / 2 + n * 0.57),
        lift = 0.032 * Math.sin(t) + 0.049 * pulse
      const a = dj ? Math.PI : bar ? -Math.PI * 0.5 : 0.19 * Math.cos(t * 0.22 + n * 2.414)
      s = Math.sin(a)
      c = Math.cos(a)
      x = row.x
      z = row.z
      y = dj ? 0.894 : 0
      const skin = complexions[n % 5],
        top = dj ? 0xf3ede3 : tops[n % 8],
        pants = n % 2 ? 0x192738 : 0x261e2c
      const height = 0.951 + 0.09 * Math.sin(n * 4.797) + lift
      const face = height + 0.632
      bead(pants, sway * 0.38, height - 0.162, 0, 0.388, 0.322, 0.31)
      bead(top, sway * 0.67, height + 0.063, 0, 0.415, 0.551, 0.334)
      bead(top, sway, height + 0.267, 0, 0.492, 0.483, 0.332)
      bead(skin, sway, height + 0.467, -0.008, 0.167, 0.214, 0.173)
      if (n % 5 === 0) bead(top, sway, height + 0.381, 0.109, 0.434, 0.282, 0.189)
      if (n % 4 === 1) bead(hair[n % 5], sway + 0.112, face + 0.176, 0.066, 0.157, 0.151, 0.14)
      if (n % 3 === 1) {
        limb(0x161822, sway - 0.087, height + 0.421, 0.093, sway + 0.132, height - 0.009, 0.145, 0.046)
        bead(0x262431, sway + 0.133, height - 0.008, 0.142, 0.179, 0.212, 0.086)
      }
      bead(skin, sway, face, -0.03, 0.282, 0.314, 0.281)
      bead(hair[n % 5], sway, face + 0.093, 0.013, 0.316, 0.202, 0.313)
      if (n % 3 === 0) bead(hair[n % 5], sway, face - 0.082, 0.085, 0.342, 0.388, 0.18)
      if (dj) {
        bead(iron, sway, face + 0.159, 0.014, 0.341, 0.091, 0.123)
        bead(iron, sway, face + 0.035, -0.146, 0.262, 0.071, 0.039)
      }
      for (const sign of sides) {
        const u = sign * 0.119
        if (dj) bead(iron, sway + u * 1.276, face, 0.027, 0.116, 0.187, 0.126)
        bead(iron, sway + u * 0.512, face + 0.009, -0.156, 0.035, 0.029, 0.031)
        bead(skin, sway, face - 0.018, -0.166, 0.057, 0.068, 0.054)
        const knee = u * (1 + 0.198 * pulse)
        limb(pants, u, 0.105, 0.002, knee, 0.511, -0.033, 0.183)
        limb(pants, knee, 0.497, -0.033, u * 0.77 + sway * 0.34, height - 0.16, 0.011, 0.212)
        bead(n % 2 ? 0xeae0d0 : iron, u, 0.067, -0.049, 0.179, 0.132, 0.32)
        const wave = kind === 'crowd' && (n + sign + 1) % 4 === 0
        const y1 = wave ? height + 0.612 : height + 0.069
        const y2 = wave ? height + 0.9 + 0.064 * Math.cos(t) : height + 0.177
        const wrist = wave ? sign * 0.353 + 0.131 * Math.sin(t * 0.5) : u * 1.751
        const elbow = sign * (wave ? 0.426 : 0.337)
        limb(top, sway + sign * 0.195, height + 0.374, 0, elbow, y1, -0.05, 0.144)
        limb(n % 2 ? skin : top, elbow, y1, -0.05, wrist, y2, wave ? -0.161 : -0.399, 0.113)
        bead(skin, wrist, y2, wave ? -0.183 : -0.437, 0.113, 0.143, 0.121)
      }
    }
    people.count = k
    people.instanceMatrix.needsUpdate = people.instanceColor.needsUpdate = true
  }
  return { attendees, dance }
}
