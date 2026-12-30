import { swimmers } from './swimmers.js'
import * as T from 'three'
import { canvas, pole, orb, tile, mesh, group, scenery } from './art.js'
import { mobile, safe } from './device.js'
import { evening } from './daylight.js'
import { point } from './esplanadePlan.js'
import { pool, slab, water, laneZ } from './lanesPlan.js'
import { rail, beam, board, smoked, glow, zinc, white, ink } from './esplanadeKit.js'
import { sides } from './siteKit.js'
import { fixedWall } from './streets.js'
import { passenger } from './fairground.js'
const blue = 0x135397,
  red = 0xd04437,
  steel = 0x848f93,
  navy = 0x1e252c
const ladder = new T.TorusGeometry(0.5, 0.044, 6, mobile ? 9 : 18, Math.PI)
const float = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 5 : 8)
const pennant = new T.ConeGeometry(0.5, 1, 3)
const lowBall = new T.IcosahedronGeometry(0.5, 0)
const fence = [
  [-28.361, -10.446],
  [19.214, -10.446],
  [19.214, -13.47],
  [25.02, -13.47],
  [25.02, -16.115],
  [43.611, -16.115],
]
const front = [
  [43.6, -13.64],
  [34.66, -13.64],
  [34.66, -9.345],
  [41.34, -9.345],
  [41.34, 7.58],
  [26.08, 7.58],
  [26.08, 10.739],
  [-28.361, 10.739],
  [-28.361, -10.446],
]
export function poolWalls() {
  const fix = (x, z, X, Z, h = 2.15, min = -7, car = false) =>
    fixedWall(point(pool, x, z), point(pool, X, Z), min, slab + h, car)
  for (const line of [fence, front]) for (let i = 1; i < line.length; i++) fix(...line[i - 1], ...line[i])
  fix(43.612, -16.112, 43.612, -13.616, 1, -7, true)
  fix(19.235, -13.419, 19.235, -9.992, 3.73)
  fix(19.235, -9.992, 25.744, -9.992, 3.73)
  fix(25.744, -9.992, 25.744, 7.637, 3.73)
  fix(25.744, -9.992, 34.67, -9.992, 3.73)
  fix(-25.16, -7.17, -25.16, 7.17)
  fix(25.16, -7.17, 25.16, 7.17)
  for (const s of sides) fix(-25.16, 7.17 * s, 25.16, 7.17 * s)
}
let brand, waterMat, ceramic
function tileMap() {
  if (ceramic) return ceramic
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#949d9b'
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 12; i++) {
        const v = 213 + Math.floor(10 * Math.sin(i * 2.419 + j * 5.611))
        g.fillStyle = 'rgb(' + v + ',' + (v + 8) + ',' + (v + 8) + ')'
        g.fillRect((i * w) / 12 + 1, (j * h) / 12 + 1, w / 12 - 1.23, h / 12 - 1.23)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return (ceramic = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.009, roughness: 0.77 }))
}
function waterSurface() {
  if (waterMat) return waterMat
  waterMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...evening, clock: { value: 0 } },
    vertexShader: `
   varying vec3 p;
   void main(){
     p=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   varying vec3 p;
   uniform vec3 solar;
   uniform float clock,night,dusk;
   void main(){
    vec2 u=p.xz-vec2(819.,1031.);
    vec3 eye=normalize(cameraPosition-p);
    float a=sin(u.x*6.31+u.y*7.25+clock*2.34)+sin(u.y*14.14+sin(u.x*9.1-clock*2.23)+clock*2.751);
    float b=cos(u.y*9.84+u.x*18.2+clock*1.78)+cos(u.x*24.21+1.736*sin(u.y*9.31-clock*1.68)-clock*2.958);
    vec3 n=normalize(vec3(a*.075,1.,b*.072));
    float sun=pow(max(0.,dot(reflect(-eye,n),solar)),95.);
    float glint=pow(max(0.,1.-abs(dot(eye,n))),3.);
    float web=pow(max(.0,1.-.55*abs(b+a)),6.);
    vec3 blue=mix(vec3(.004,.52,.714),vec3(.012,.137,.256),night);
    vec3 sky=mix(vec3(.423,.834,.973),vec3(.937,.52,.262),dusk);
    sky=mix(sky,vec3(.027,.065,.178),night);
    gl_FragColor=vec4(mix(blue,sky,glint)+(.021*b+.176*web+sun*1.39)*(1.-.8*night),.34+.48*glint+.18*sun);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  return waterMat
}
function clubBrand() {
  if (brand) return brand
  const map = canvas(736, 340, (g) => {
    g.fillStyle = '#202327'
    g.fillRect(0, 0, 736, 340)
    g.fillStyle = 'white'
    g.lineWidth = 26
    g.strokeStyle = 'white'
    for (const y of [207, 273]) {
      g.beginPath()
      for (let i = 0; i <= 4; i++) g.lineTo(31 + i * 53, y - (i % 2) * 47)
      g.stroke()
    }
    g.beginPath()
    g.moveTo(31, 151)
    g.lineTo(31, 107)
    g.lineTo(84, 60)
    g.lineTo(137, 107)
    g.lineTo(137, 151)
    g.stroke()
    g.beginPath()
    g.arc(208, 66, 34, 0, Math.PI * 2)
    g.stroke()
    g.font = '900 137px Arial'
    g.fillText('SEA', 289, 162, 400)
    g.fillText('LANES', 289, 283, 413)
  })
  return (brand = new T.MeshBasicMaterial({ map }))
}
function clubhouse(f) {
  const { b, put } = f
  b(navy, 33.558, 0.661, -0.847, 15.655, 5.29, 16.778)
  b(0x292b30, 26.92, 0.44, -11.673, 15.54, 5.031, 3.571)
  b(ink, 33.55, 3.351, -0.847, 15.921, 0.12, 17.026)
  b(ink, 26.942, 3.041, -11.667, 15.74, 0.171, 3.688)
  for (const u of [29.579, 33.675, 37.79])
    for (const d of [-6.437, -3.649, -0.861, 1.928, 4.715]) {
      b(0x576778, u, 3.527, d, 4.034, 0.1, 2.705, 0, 0, -0.035)
      b(0x2a3c55, u, 3.546, d, 3.949, 0.079, 2.617, 0, 0, -0.035)
    }
  b(clubBrand(), 23.381, 1.543, -13.484, 5.511, 2.457, 0.062, Math.PI)
  b(clubBrand(), 25.635, 1.838, 3.47, 4.521, 2.091, 0.062, -Math.PI * 0.5)
  b(clubBrand(), 33.672, 1.45, 7.553, 4.71, 2.211, 0.083)
  for (const d of [-7.1, -4.1, -1.1]) {
    b(smoked, 25.689, 1.621, d, 0.114, 2.091, 2.717)
    b(steel, 25.604, 1.641, d, 0.071, 2.138, 0.091)
    b(ink, 25.61, 0.574, d, 0.263, 0.091, 2.818)
    b(ink, 25.506, 2.78, d, 0.61, 0.104, 2.872)
  }
  for (const u of [28.365, 29.759]) {
    b(smoked, u, 1.22, -13.511, 1.341, 2.351, 0.085)
    b(zinc, u + 0.534, 1.186, -13.587, 0.065, 0.426, 0.088)
    for (const s of sides) b(steel, u + 0.699 * s, 1.171, -13.583, 0.071, 2.47, 0.108)
  }
  b(steel, 29.04, 2.587, -13.78, 3.572, 0.183, 0.771)
  for (const u of [20.04, 25.968, 31.667, 33.854]) {
    put(orb, ink, u, 2.798, -13.561, 0.224, 0.274, 0.296)
    put(orb, glow, u, 2.739, -13.661, 0.131, 0.143, 0.146)
  }
  // The changing room entrance is reached up a sloping boardwalk, away
  // from the passing trains and the paths towards the volleyball courts.
  b(steel, 26.804, -0.079, -14.736, 3.761, 0.178, 2.911)
  b(zinc, 36.095, -0.916, -14.907, 15.213, 0.154, 2.612, 0, -0.11)
  for (const d of [-16.11, -13.69]) {
    for (const y of [0.137, 0.597, 1.073]) beam(f, zinc, 28.646, y, d, 43.55, y - 1.654, d, 0.066)
    for (let j = 0; j < 11; j++) b(steel, 28.66 + j * 1.477, 0.526 - j * 0.164, d, 0.079, 1.099, 0.067)
  }
  rail(f, zinc, 25.07, -16.109, 28.67, -16.109, 0)
  rail(f, zinc, 25.07, -16.109, 25.07, -13.571, 0)
}
function ropes(f) {
  const { b, put } = f
  const h = water - slab
  for (let i = 0; i < 6; i++) {
    const d = laneZ(i)
    b(0x102e4f, 0, -1.237, d, 46, 0.035, 0.289)
    for (const s of sides) {
      b(0x102e4f, 23 * s, -1.236, d, 0.264, 0.039, 1.433)
      b(0x395378, s * 24.947, -0.658, d, 0.044, 0.979, 0.193)
    }
  }
  const n = safe ? 100 : mobile ? 150 : 264
  for (let j = 0; j <= 6; j++) {
    const d = (j - 3) * 2.344
    for (let k = 0; k < n; k++) {
      const u = 50 * ((k + 0.5) / n - 0.5)
      const c = Math.abs(u) > 19.985 ? (k % 5 ? white : red) : k % 8 < 4 ? blue : white
      put(float, c, u, h + 0.025, d, 0.105, 49.721 / n, 0.104, 0, Math.PI * 0.5)
    }
  }
}
function flags(f) {
  const { put, b } = f
  for (const s of sides) {
    const x = s * 19.91
    for (const side of sides) put(pole, zinc, x, 1.102, side * 7.631, 0.063, 2.273, 0.063)
    beam(f, steel, x, 2.157, -7.625, x, 2.157, 7.625, 0.022)
    for (let j = 0; j < 40; j++) {
      const z = (j - 19.5) * 0.366,
        y = 2.157 - 0.058 * (1 - Math.abs(z) / 7.539)
      put(pennant, j % 2 ? white : navy, x, y - 0.193, z, 0.117, 0.406, 0.349, 0, Math.PI)
      if (!mobile) b(j % 2 ? navy : white, x - 0.004, y - 0.102, z, 0.117, 0.044, 0.116, 0.054, 0, 0.427)
    }
  }
}
function watch(f, x, z) {
  const { b } = f
  for (const s of sides) {
    b(white, x + s * 0.39, 0.99, z, 0.067, 2.112, 0.068, 0, 0, -s * 0.102)
    b(white, x + s * 0.39, 0.99, z - 0.769, 0.067, 2.112, 0.068, 0, 0, -s * 0.102)
  }
  for (let j = 0; j < 5; j++) b(white, x, 0.279 + j * 0.322, z - 0.853, 0.751, 0.063, 0.179)
  b(white, x, 1.926, z - 0.346, 0.926, 0.15, 1.076)
  b(white, x, 2.309, z - 0.792, 0.864, 0.782, 0.061)
  passenger(f, x, 2.046, z - 0.312, Math.PI, 0)
}
function platform(node, x, z, w, d) {
  const geo = new T.PlaneGeometry(w, d)
  geo.rotateX(-Math.PI * 0.5)
  const uv = geo.attributes.uv
  for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) * w + x) / 3.71, (uv.getY(k) * d + z) / 3.71)
  geo.userData.local = true
  mesh(node, geo, tileMap(), x, 0, z, 1, 1, 1, false)
}
export function lanes(f, node) {
  node.position.y = slab
  const { put, b } = f
  // Keep the seabed out of the pool without flattening the beach or the railway.
  b(0x897f6b, -1.174, -1.827, 0.165, 54.671, 1.045, 21.214)
  b(0x98dfe6, 0, -1.282, 0, 50.003, 0.051, 14.244)
  b(0x9da7a5, -26.68, -0.966, 0.134, 3.373, 1.906, 21.191)
  b(0x9da7a5, 25.514, -0.966, 0.134, 1.09, 1.906, 21.191)
  platform(node, -26.68, 0.134, 3.373, 21.191)
  platform(node, 25.514, 0.134, 1.089, 21.191)
  for (const s of sides) {
    const h = s > 0 ? 10.725 : 10.445
    b(0x8c9697, 0, -1.049, s * (h + 7.107) * 0.5, 50, 2.076, h - 7.107)
    platform(node, 0, s * (h + 7.108) * 0.5, 50, h - 7.108)
    b(white, 0, -0.091, s * 7.149, 50.07, 0.212, 0.203)
    b(0x9cddde, 0, -0.698, s * 7.111, 50.07, 1.107, 0.058)
    b(white, 25.058 * s, -0.086, 0, 0.164, 0.211, 14.218)
    b(0x9cddde, 25.029 * s, -0.698, 0, 0.071, 1.107, 14.21)
    b(0x7b8c8d, 0, 0.013, 7.426 * s, 49.877, 0.027, 0.164)
    if (!safe) for (let j = 0; j < 166; j++) b(white, j * 0.3 - 24.754, 0.03, 7.426 * s, 0.252, 0.017, 0.16)
    for (const x of [-22.91, 22.834]) {
      for (const e of sides) {
        put(ladder, zinc, x + e * 0.336, 0.439, 7.116 * s, 0.93, 0.816, 0.791, Math.PI * 0.5)
        b(steel, x + e * 0.336, 0.228, 7.576 * s, 0.063, 0.456, 0.062)
        b(zinc, x + e * 0.336, -0.319, 6.655 * s, 0.063, 1.514, 0.062)
      }
      for (let j = 0; j < 4; j++) b(steel, x, -0.194 - j * 0.246, 6.663 * s, 0.686, 0.064, 0.169)
    }
  }
  const surface = mesh(node, tile, waterSurface(), 0, water - slab + 0.005, 0, 50.017, 1, 14.23, false)
  surface.renderOrder = 1
  const clock = surface.material.uniforms.clock
  const line = group(node)
  const pennants = scenery(line, true)
  flags(pennants)
  pennants.finish()
  const animate = swimmers(node)
  node.userData.update = (p, race) => {
    clock.value = (performance.now() * 0.001) % 1143
    line.visible = !race
    animate(p, race, clock.value)
  }
  ropes(f)
  clubhouse(f)
  rail(f, steel, -28.192, -10.395, 19.27, -10.395, 0, 1.719, 1.73, true)
  rail(f, steel, -28.192, -10.395, -28.192, 10.636, 0, 1.969, 1.73, true)
  rail(f, steel, -28.192, 10.636, 26.087, 10.636, 0, 1.969, 1.73, true)
  rail(f, steel, 26.084, 7.551, 26.087, 10.636, 0, 1.817, 1.73, true)
  for (const u of [-21.471, -10.71, 0, 10.51, 21.121]) {
    b(steel, u, 1.382, 10.41, 0.106, 2.731, 0.105)
    b(steel, u, 2.731, 9.759, 0.105, 0.129, 1.417)
    b(white, u, 2.662, 9.611, 0.091, 0.049, 0.897)
  }
  watch(f, 2.379, -9.43)
  for (const u of [14.257, -8.446, -18.131]) {
    b(zinc, u, 0.271, 9.71, 2.171, 0.122, 0.529)
    for (const s of sides) b(white, u + s * 0.894, 0.15, 9.706, 0.121, 0.329, 0.509)
    put(lowBall, 0x467580, u + 0.071, 0.48, 9.733, 0.452, 0.345, 0.378)
    put(pole, white, u - 0.691, 0.461, 9.681, 0.104, 0.263, 0.109)
  }
  b(
    board('50 m   /   SEA LANES', '#162226', '#f4f7f8', 'bold 86px Arial'),
    -28.109,
    1.14,
    0,
    3.47,
    0.551,
    0.046,
    Math.PI * 0.5,
  )
  b(clubBrand(), -28.382, 0.916, 0, 3.25, 1.51, 0.071, -Math.PI * 0.5)
}
