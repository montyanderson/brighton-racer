import * as T from 'three'
import { canvas, tau } from './art.js'
import { illuminated } from './illumination.js'
import { mobile, safe } from './device.js'

// All variants share the same materials. Ambient shade is baked into the
// lower limbs and leaf clusters. Each instance supplies its own species tint.
const noise = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function leaves() {
  const r = noise(3722)
  const t = canvas(512, 512, (g) => {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        l = 90 + 151 * r()
      const X = Math.cos(a) * l,
        Y = Math.sin(a) * l
      g.strokeStyle = '#594b33'
      g.lineCap = 'round'
      g.lineWidth = 3.8
      g.beginPath()
      g.moveTo(256, 256)
      g.quadraticCurveTo(256 + X * 0.68, 256 + Y * 0.67 - 27, 256 + X, 256 + Y)
      g.stroke()
      for (let j = 0; j < 13; j++) {
        const w = 0.14 + 0.81 * r()
        const b = a + (j % 2 ? 1 : -1) * (0.58 + r() * 0.76),
          K = (17 + r() * 61) * (1.24 - w * 0.58)
        const u = 256 + w * X,
          v = 256 + w * Y - 43 * w * (1 - w)
        g.lineWidth = 2.1
        g.beginPath()
        g.moveTo(u, v)
        g.lineTo(u + Math.cos(b) * K, v + Math.sin(b) * K)
        g.stroke()
        for (let k = 0; k < 6; k++) {
          const c = b + (1 - (k % 2) * 2) * (0.5 + r() * 0.83),
            f = (k + 1) / 6
          const x = u + Math.cos(b) * K * f,
            y = v + Math.sin(b) * K * f
          const len = 11 + r() * 19
          const light = Math.floor(155 + r() * 87 + 12 * f)
          g.save()
          g.translate(x, y)
          g.rotate(c)
          g.fillStyle = 'rgb(' + light + ',' + Math.min(255, light + 10) + ',' + (light - 17) + ')'
          g.beginPath()
          g.moveTo(0, 0)
          g.bezierCurveTo(len * 0.22, -len * 0.49, len * 0.66, -len * 0.35, len, 0)
          g.bezierCurveTo(len * 0.56, len * 0.32, len * 0.19, len * 0.43, 0, 0)
          g.fill()
          g.restore()
        }
      }
    }
  })
  t.anisotropy = 2
  return t
}

const dust = canvas(256, 256, (g) => {
  const r = noise(921)
  g.fillStyle = '#d8d7cb'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 3900; i++) {
    const lum = Math.floor(72 + r() * 183)
    g.fillStyle = 'rgba(' + lum + ',' + lum + ',' + (lum - 18) + ',.82)'
    g.beginPath()
    g.ellipse(256 * r(), 256 * r(), 3 * r() + 1, 5 * r() + 1, r() * Math.PI, 0, tau)
    g.fill()
  }
})
dust.wrapS = dust.wrapT = T.RepeatWrapping
dust.repeat.set(4.62, 4.62)
const grain = canvas(256, 512, (g) => {
  const r = noise(2413)
  g.fillStyle = '#cec7ba'
  g.fillRect(0, 0, 256, 512)
  for (let j = 0; j < 1600; j++) {
    const x = 256 * r(),
      y = r() * 610 - 89
    g.strokeStyle = r() > 0.45 ? '#4635265e' : '#f7f3e544'
    g.lineWidth = 0.6 + 5 * r()
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + (r() - 0.5) * 12, y + 28, x + (r() - 0.5) * 23, y + 84 * r())
    g.stroke()
  }
})
grain.wrapS = grain.wrapT = T.RepeatWrapping
export const bark = illuminated(new T.MeshLambertMaterial({ map: grain, vertexColors: true }))
export const canopy = illuminated(new T.MeshLambertMaterial({ map: dust, vertexColors: true }))
export const sprays = illuminated(
  new T.MeshLambertMaterial({ map: leaves(), side: T.DoubleSide, alphaTest: 0.34, vertexColors: true }),
)
const breeze = { value: 0 }
export function wind(t) {
  breeze.value = t
}
for (const [mat, amount] of [
  [sprays, 0.14],
  [canopy, 0.062],
]) {
  const prior = mat.onBeforeCompile
  const key = mat.customProgramCacheKey() + '-wind-' + amount
  mat.customProgramCacheKey = () => key
  mat.onBeforeCompile = function (shader, ...rest) {
    prior.call(this, shader, ...rest)
    shader.uniforms.breeze = breeze
    shader.vertexShader =
      'uniform float breeze;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   #ifdef USE_INSTANCING
    vec2 cell=instanceMatrix[3].xz;
    float t=dot(cell,vec2(.26,.12))+breeze*1.64+position.y;
    float gust=.71*sin(t)+.29*sin(t*2.8+dot(position.xz,vec2(5.1,3.86)));
    transformed.x+=gust*${amount.toFixed(3)}*position.y*position.y/max(2.,length(instanceMatrix[0].xyz));
   #endif
  `,
      )
  }
}

// Small purpose-built triangle writer, used only once per species and LOD.
function buffer() {
  const positions = [],
    normals = [],
    tints = [],
    uv = [],
    indices = []
  return {
    vert(x, y, z, nx, ny, nz, v, u, w) {
      const f = 1 / (Math.hypot(nx, ny, nz) || 1)
      positions.push(x, y, z)
      normals.push(nx * f, ny * f, nz * f)
      tints.push(v, v, v * (0.876 + 0.112 * v))
      uv.push(u, w)
      return positions.length / 3 - 1
    },
    tri(...q) {
      indices.push(...q)
    },
    done() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(indices)
      g.computeBoundingSphere()
      return g
    },
  }
}

const lateral = new T.Vector3(0, 0, 1)
function branch(out, a, b, base, end, n = 5) {
  const dir = b.clone().sub(a).normalize()
  const u = dir.clone().cross(lateral).normalize()
  const v = dir.clone().cross(u)
  for (let k = 0; k <= n; k++) {
    const t = (k * tau) / n
    const w = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t))
    const p = a.clone().addScaledVector(w, base),
      q = b.clone().addScaledVector(w, end)
    const i = out.vert(...p, ...w, 0.75 + a.y * 0.25, k / n, 0)
    out.vert(...q, ...w, 0.87 + b.y * 0.19, k / n, 1)
    if (k) out.tri(i - 2, i, i - 1, i, i + 1, i - 1)
  }
}

const point = (a, h, r) => new T.Vector3(r * Math.cos(a), h, r * Math.sin(a))
export function trunk(near) {
  const out = buffer()
  // Build the roots at approximately world aspect before normalising the
  // height. Otherwise the branch radii grow with the height of the tree.
  const line = [
    [-0.04, -0.85, 0.04],
    [0, 0.36, 0],
    [0.15, 2.28, 0.024],
    [0.1, 4.75, 0.12],
    [-0.17, 7.67, 0.18],
    [-0.05, 10.2, 0.12],
    [0.056, 13.2, 0],
  ].map((q) => new T.Vector3(...q))
  const widths = [0.764, 0.612, 0.502, 0.448, 0.369, 0.283, 0.074]
  if (near) {
    for (let i = 0; i < line.length - 1; i++) {
      branch(out, line[i], line[i + 1], widths[i], widths[i + 1] + 0.025, 11)
    }
    for (let i = 0; i < 7; i++) {
      const a = 2.4 * i
      branch(out, point(a, -0.066, 1.36), point(a, 1.72, 0.212), 0.22, 0.279, 6)
    }
  } else {
    branch(out, line[0], line[3], 0.574, 0.45, 5)
    branch(out, line[3], line[6], 0.45, 0.224, 5)
  }
  return out.done().scale(1, 1 / 25, 1)
}

const shell = [0, 1].map((k) => new T.IcosahedronGeometry(1, k).attributes.position)
function lobe(out, centre, radius, fine, light) {
  const src = shell[Number(fine)]
  let projection = 0
  for (let i = 0; i < src.count; i++) {
    if (i % 3 === 0) {
      const u = Math.abs(src.getX(i) + src.getX(i + 1) + src.getX(i + 2))
      const v = Math.abs(src.getY(i) + src.getY(i + 1) + src.getY(i + 2))
      const w = Math.abs(src.getZ(i) + src.getZ(i + 1) + src.getZ(i + 2))
      projection = u > v && u > w ? 0 : v > w ? 1 : 2
    }
    const x = src.getX(i),
      y = src.getY(i),
      z = src.getZ(i)
    const f = 0.946 + 0.13 * Math.sin(17 * y + z * 13) * Math.cos(x * 9 + 0.62)
    const X = centre.x + x * f * radius.x,
      Y = centre.y + y * f * radius.y,
      Z = centre.z + z * f * radius.z
    const j = out.vert(
      X,
      Y,
      Z,
      x * 0.52 + X,
      y * 0.54 + 0.39 + (Y - 0.75) * 0.97,
      z * 0.52 + Z,
      light * Math.max(0.35, 0.74 + (Y - 0.6) * 0.94 + y * 0.11),
      projection === 0 ? Z : X,
      projection === 1 ? Z : Y,
    )
    if (i % 3 === 2) out.tri(j - 2, j - 1, j)
  }
}

// Face each cluster along its own growth direction. Upward-biased normals
// give leaf edges a thin, translucent highlight even in a backlit view.
function sprout(out, centre, angle, bend, size, brightness, r) {
  const u = point(angle + Math.PI * 0.5, 0, size * 0.57)
  const v = point(angle, Math.sin(bend) * size * 0.48, Math.cos(bend) * size * 0.49)
  const lean = r() - 0.5
  u.y = lean * size * 0.67
  let start
  for (let k = 0; k < 4; k++) {
    const a = k % 2,
      b = Math.floor(k / 2)
    const p = centre
      .clone()
      .addScaledVector(u, 2 * a - 1)
      .addScaledVector(v, 2 * b - 1)
    const i = out.vert(...p, p.x * 1.7, p.y - 0.183, p.z * 1.7, brightness * (0.85 + b * 0.23), a, b)
    if (!k) start = i
  }
  out.tri(start, start + 2, start + 1, start + 1, start + 2, start + 3)
}

export const family = [0, 1, 0, 0, 2, 3, 4, 1]
export const palette = [0x77944a, 0x688046, 0x718d3c, 0x9fac59, 0x92a955, 0x406749, 0x608249, 0x97ac61]
export function treeForm(type, level) {
  const r = noise(901 + type * 114)
  const crown = buffer(),
    limbs = buffer(),
    fronds = buffer()
  const near = level === 0,
    far = level === 2
  const tall = type === 2,
    cone = type === 3,
    palm = type === 4,
    vase = type === 1
  const base = palm ? 0.83 : tall ? 0.2 : cone ? 0.26 : vase ? 0.41 : 0.34
  const spread = tall ? 0.406 : palm ? 0.403 : 0.465
  const half = (1 - base) * 0.5
  const mid = base + half
  const fill = palm ? 0.15 : spread
  const full = near && !mobile
  lobe(
    crown,
    point(0, mid, 0),
    new T.Vector3(fill * (far ? 0.943 : 0.672), half * (far ? 1.01 : 0.823), fill * (far ? 0.916 : 0.693)),
    full || (!far && !safe && type === 0),
    1.075,
  )
  if (palm) branch(limbs, point(0, 0.42, 0), point(0, 0.894, 0.01), 0.033, 0.021, 6)
  if (!far || cone || palm) {
    const count = palm ? 10 : cone ? (near ? 15 : 8) : near ? (full ? 15 : 10) : far ? 0 : 6
    for (let j = 0; j < count; j++) {
      const a = j * 2.4 + r() * 0.26
      const t = (j + 0.5) / count
      const tier = cone ? t : 0.15 + 0.7 * t
      const h = base + 2 * half * tier
      const radius =
        (palm ? 0.7 : cone ? 1.12 * (1 - 0.9 * t) : 0.664 * Math.sqrt(1 - (tier * 2 - 1) ** 2)) * spread
      const size = (cone ? 0.137 * (1 - 0.47 * t) : tall ? 0.166 : 0.154) * (1 + r() * 0.31)
      const pos = point(a, h, radius)
      if (!palm)
        lobe(
          crown,
          pos,
          new T.Vector3(size, Math.min(half * 0.462, size), size * 0.95),
          full,
          1.07 + 0.21 * r(),
        )
      if (!far && (near || j % 2 === 0)) {
        const start = point(a, palm ? 0.86 : Math.min(0.418, base * 0.519 + 0.176 * t), 0)
        const fork = point(a, (start.y + h) * 0.49, radius * (j % 3 === 0 ? 0.67 : 0.432))
        const tip = point(a, h, radius * 0.96)
        branch(limbs, start, fork, near ? 0.018 : 0.022, 0.011, near ? 6 : 3)
        branch(limbs, fork, tip, 0.011, 0.004, near ? 5 : 3)
        if (near && !palm)
          for (const side of [-1, 1]) {
            const tip2 = point(a + side * 0.33, h - 0.02 + r() * 0.092, radius * 1.17)
            branch(limbs, fork, tip2, 0.011, 0.0019, 4)
          }
      }
      if (near || palm) {
        const count = full ? 13 : mobile ? 4 : 5
        for (let k = 0; k < count; k++) {
          const offset = a + (r() - 0.5) * 0.913
          const R = palm ? 0.298 : radius + size * (0.527 + r() * 0.58)
          const H = palm ? 0.9 : h + (r() - 0.51) * size * 1.7
          const q = point(offset, H, R)
          sprout(
            fronds,
            q,
            offset,
            palm ? -0.35 : cone ? -0.61 : r() * 2.15 - 0.973,
            palm ? 0.445 : Math.max(0.162, size * (1.01 + 0.833 * r())),
            1.04 + (H - 0.64) * 1.26 + r() * 0.21,
            r,
          )
        }
      }
    }
  }
  return [crown.done(), far && !palm ? null : limbs.done(), near || palm ? fronds.done() : null]
}
// Soften only leaves and branches between the chase camera and the car.
// Thin branches, a close tree or the camera inside a crown can otherwise
// obscure the whole picture. The trees still cast shadows on the road.
const lead = { value: new T.Vector4() }
export function treeSight(p, enabled, fire) {
  if (fire) lead.value.set(fire.x, fire.base + 1.4, fire.z, 2)
  else lead.value.set(p.x, p.y + 1.13, p.z, enabled ? 1 : 0)
}
for (const mat of [bark, canopy, sprays]) {
  const prior = mat.onBeforeCompile
  const key = mat.customProgramCacheKey() + '-sight'
  mat.customProgramCacheKey = () => key
  mat.onBeforeCompile = function (shader, ...args) {
    prior.call(this, shader, ...args)
    shader.uniforms.driverPoint = lead
    shader.fragmentShader =
      'uniform vec4 driverPoint;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
  #include <clipping_planes_fragment>
  if(driverPoint.w>.5 && vViewPosition.z<20.+max(0.,driverPoint.w-1.)*16.){
    vec3 ray=driverPoint.xyz-cameraPosition;
    vec3 rel=litPosition-cameraPosition;
    float t=clamp(dot(ray,rel)/max(.02,dot(ray,ray)),0.,1.);
    float radius=driverPoint.w>1.5?mix(1.7,4.63,t):mix(.78,1.71,t);
    float clear=smoothstep(radius*.79,radius*1.39,length(rel-t*ray));
    if(clear<1.&&clear<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
  }`,
      )
  }
}
