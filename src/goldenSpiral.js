import * as T from 'three'
import { canvas, pole } from './art.js'
import { mobile, safe } from './device.js'
import { tile } from './streetFinish.js'
import { evening } from './daylight.js'
import { lantern } from './illumination.js'
import { fixedWall } from './streets.js'
import { spiral, beachPiles, centrePoint, seats, centreAxes, terraceY, edgeAt } from './piazzaPlan.js'

export const piazza = { id: 'goldenSpiral', x: -1002, z: 566, a: 0, w: 67 }
export const shoreline = { id: 'oldPiles', x: -1105, z: 607, a: 0, w: 44 }
const circle = Math.PI * 2
const shaft = new T.LatheGeometry(
  [
    [0.152, 0],
    [0.152, 0.158],
    [0.135, 0.19],
    [0.132, 0.24],
    [0.13, 2.401],
    [0.145, 2.407],
    [0.149, 2.445],
    [0.209, 2.46],
    [0.207, 2.493],
    [0.132, 2.496],
    [0.107, 2.48],
    [0.107, 2.255],
    [0, 2.255],
  ].map((q) => new T.Vector2(...q)),
  mobile ? 12 : 22,
)
const pile = new T.CylinderGeometry(0.168, 0.217, 1, mobile ? 9 : 18)
let column, plate, ring, beachPost
const plateMesh = new T.CircleGeometry(0.5, mobile ? 21 : 36).rotateX(-Math.PI / 2)
const rim = new T.RingGeometry(0.183, 0.206, 36).rotateX(-Math.PI / 2)

// Reuse the mineral grain on the buildings. Sample it at two scales so
// large patches of oxide break up into pits and pale, streaked edges.
function iron(shore) {
  const paint = new T.MeshStandardMaterial({
    map: tile(mobile ? 'stucco-small' : 'stucco', 3.8 / 2.45, false),
    roughness: 0.83,
    metalness: 0.38,
  })
  paint.customProgramCacheKey = () => 'cast-iron-' + shore
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.lightLevel = evening.lamps
    shader.vertexShader =
      'varying vec3 casting;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        String.raw`
     #include <uv_vertex>
     float seed=fract(dot(instanceMatrix[3].xz,vec2(.138,.449)));
     casting=vec3(uv.x+seed,position.y,seed);
   `,
      )
    shader.fragmentShader =
      'uniform float lightLevel; varying vec3 casting;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec2 q=casting.xy;
    float spots=texture2D(map,q*vec2(.817,.34)+casting.z).r;
    float grain=texture2D(map,q*vec2(4.23,3.174)).g;
    float veins=texture2D(map,q*vec2(6.18,.766)).b;
    float contrast=smoothstep(.733,1.12,spots*.59+grain*.581+veins*.364+.117*(casting.z-.5));
    vec3 rust=mix(vec3(.049,.019,.011),vec3(.409,.131,.043),contrast*contrast);
    diffuseColor.rgb*=rust*mix(.53,1.23,smoothstep(.475,.827,grain));
   `,
      )
    if (!shore)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    float l=exp(-1.47*max(.0,casting.y));
    float rays=.89+.11*cos(casting.x*62.832);
    outgoingLight+=lightLevel*(.046+2.65*l*rays+smoothstep(2.396,2.43,casting.y)*.136)*vec3(1.,.397,.068)*(.343+2.*diffuseColor.r);
    #include <opaque_fragment>
   `,
      )
  }
  return paint
}

// A repeating pierced-leaf design around the uplighter. One small texture
// serves all twenty-four bases, with an independent emissive band.
function shoe() {
  const map = canvas(512, 512, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2)
    const g = ctx.createRadialGradient(0, 0, 82, 0, 0, 257)
    for (const [t, col] of [
      [0, '#c08350'],
      [0.17, '#36383a'],
      [0.235, '#34302a'],
      [0.252, '#d58a52'],
      [0.8, '#b76a34'],
      [1, '#723f2b'],
    ])
      g.addColorStop(t, col)
    ctx.fillStyle = g
    ctx.fillRect(-256, -256, 512, 512)
    for (let i = 0; i < 36; i++) {
      ctx.rotate(circle / 36)
      ctx.fillStyle = i % 3 ? '#d7cab1' : '#fff0b1'
      ctx.beginPath()
      ctx.arc(0, -116, 3, 0, circle)
      ctx.fill()
      ctx.fillStyle = '#e39b5f'
      ctx.fillRect(-22, -251, 2, 98)
      for (const side of [-1, 1]) {
        ctx.save()
        ctx.scale(side, 1)
        for (const [ink, ofs] of [
          ['#6d3b21', 0],
          ['#de9857', 3],
        ]) {
          ctx.lineWidth = 3.1
          ctx.strokeStyle = ink
          ctx.beginPath()
          ctx.moveTo(0, -153 + ofs)
          ctx.bezierCurveTo(7, -193, 20, -172, 14, -213 + ofs)
          ctx.bezierCurveTo(-3, -255, -4, -204, 6, -210 + ofs)
          ctx.stroke()
        }
        ctx.restore()
      }
    }
  })
  return new T.MeshLambertMaterial({ map })
}

// The square is drained towards the beach. The feet sit in the paving
// and the columns remain vertical on the crossfall.
const floor = (x, z) => {
  const [u, v] = centreAxes(x, z)
  return terraceY(u, v - edgeAt(u))
}
const ringWall = (x, z, r, lo, hi) => {
  const p = (t) => [x + r * Math.cos(t), z + r * Math.sin(t)]
  for (let i = 0; i < 6; i++) fixedWall(p((i * circle) / 6), p(((i + 1) * circle) / 6), lo, hi)
}
export function spiralWalls() {
  for (const [x, z] of spiral) {
    const y = floor(x, z)
    ringWall(x, z, 0.146, y - 0.15, y + 2.49)
    lantern(x, z, y, 1.33, 2)
  }
  for (const [x, z] of beachPiles) ringWall(x, z, 0.191, -11.8, -2.18)
  for (const [u, v, U, V] of seats) {
    const a = centrePoint(u, v),
      b = centrePoint(U, V)
    const y = floor(...a)
    fixedWall(a, b, y - 0.304, y + 0.459)
  }
}
export function oldPiles({ put }, node) {
  node.position.set(0, 0, 0)
  beachPost ??= iron(true)
  for (const [j, [x, z]] of beachPiles.entries()) {
    const top = -2.179 - 0.052 * (j % 4)
    const h = top + 11.21
    put(pile, beachPost, x, top - h / 2, z, 1, h, 1, j)
    put(pole, 0x5a3e30, x, top - 0.024, z, 0.33, 0.047, 0.33, j)
    put(pole, 0x2e241e, x, top + 0.002, z, 0.289, 0.01, 0.289, j)
  }
}
export function goldenSpiral({ put, b }, node) {
  node.position.set(0, 0, 0)
  plate ??= shoe()
  column ??= iron(false)
  if (!ring) {
    ring = new T.MeshBasicMaterial({ color: 0x24201d })
    ring.onBeforeCompile = (shader) => {
      shader.uniforms.level = evening.lamps
      shader.fragmentShader =
        'uniform float level;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
       outgoingLight+=vec3(5.871,2.85,.639)*level;
       #include <opaque_fragment>
     `,
        )
    }
    ring.customProgramCacheKey = () => 'uplighter'
  }
  const points = []
  for (const [i, [x, z]] of spiral.entries()) {
    const y = floor(x, z)
    points.push(new T.Vector3(x, y + 0.01, z))
    put(shaft, column, x, y - 0.015, z, 1, 1, 1, i)
    put(plateMesh, plate, x, y + 0.014, z, 0.931, 1, 0.931, -0.263, 0, 0.0187, false)
    put(rim, ring, x, y + 0.024, z, 1, 1, 1, -0.263, 0, 0.0187, false)
    for (let j = 0; j < 4; j++) {
      const t = (j * Math.PI) / 2 + i
      b(0x663920, x + 0.172 * Math.cos(t), y + 2.347, z + 0.172 * Math.sin(t), 0.089, 0.147, 0.05, -t)
      if (!safe)
        put(
          pole,
          0x362e27,
          x + 0.17 * Math.cos(t),
          y + 2.495,
          z + 0.17 * Math.sin(t),
          0.032,
          0.028,
          0.032,
          -t,
        )
    }
  }
  const q = new T.CatmullRomCurve3(points).getSpacedPoints(mobile ? 71 : 151)
  for (let i = 1; i < q.length; i++) {
    const a = q[i - 1],
      p = q[i],
      t = Math.atan2(p.z - a.z, p.x - a.x)
    const x = (p.x + a.x) / 2,
      z = (p.z + a.z) / 2
    b(
      0x696961,
      x,
      floor(x, z) - 0.014,
      z,
      a.distanceTo(p) + 0.026,
      0.04,
      0.143,
      -t,
      -0.0187 * Math.sin(t - 0.263),
      0.0187 * Math.cos(t - 0.263),
      false,
    )
  }
  for (const [u, v, U, V] of seats) {
    const [x, z] = centrePoint((u + U) * 0.5, (v + V) * 0.5),
      y = floor(x, z),
      len = Math.hypot(U - u, V - v)
    const a = 0.263 + Math.atan2(V - v, U - u)
    b(0x675e51, x, y + 0.179, z, len - 0.12, 0.41, 0.522, -a)
    b(0xb5aea0, x, y + 0.231, z, len - 0.074, 0.335, 0.581, -a)
    b(0xdad4c7, x, y + 0.419, z, len, 0.102, 0.674, -a)
    if (!safe)
      for (let d = -len / 2 + 1.503; d < len / 2 - 0.4; d += 1.503)
        b(0x7b7364, x + d * Math.cos(a), y + 0.437, z + d * Math.sin(a), 0.013, 0.073, 0.68, -a)
  }
}
