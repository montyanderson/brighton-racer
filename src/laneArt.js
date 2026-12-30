import * as T from 'three'
import { canvas, scenery, blob, group, orb, pole, mesh, tile } from './art.js'
import { safe } from './device.js'
import { laneCount, lanePos, foulLine, lanePitch } from './leisurePlan.js'
import { pinProfile, radius, centre, foulToHead, rack } from './tenpin.js'
const gold = 0xffb452
const finish = (map, options) => new T.MeshBasicMaterial({ map, toneMapped: false, ...options })
function star(ctx, x, y, r) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2,
      k = r * (i % 2 ? 0.448 : 1)
    ctx.lineTo(x + Math.cos(angle) * k, y + Math.sin(angle) * k)
  }
  ctx.closePath()
}
function maple() {
  // Width and length follow the maple boards. Warm light fades towards
  // the masking unit. The spots and arrows share the alignment of the pins.
  const map = canvas(384, 3072, (g, w, h) => {
    let seed = 73
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let n = 0; n < 39; n++) {
      const x = (w * n) / 39,
        board = w / 39
      for (let y = -rnd() * 320; y < h; y += 385) {
        const tone = 62 + rnd() * 17
        g.fillStyle = 'hsl(' + (28 + rnd() * 10) + ' 68% ' + tone + '%)'
        g.fillRect(x, y, board + 1, 387)
        g.fillStyle = '#74341459'
        g.fillRect(x, y, board + 1, 1.2)
        for (let j = 0; j < 19; j++) {
          g.strokeStyle = rnd() < 0.49 ? '#88452129' : '#fff6c52f'
          g.lineWidth = 0.25 + rnd()
          const a = x + board * rnd(),
            b = y + 135 * rnd()
          g.beginPath()
          g.moveTo(a, b)
          g.bezierCurveTo(a - 4, b + 51, a + 2, b + 207, a + 2, b + 249)
          g.stroke()
        }
      }
      g.fillStyle = '#57311f55'
      g.fillRect(x, 0, 1.15, h)
    }
    const pool = g.createLinearGradient(0, 0, 0, h)
    for (const [s, c] of [
      [0, '#41173594'],
      [0.08, '#ffdfc662'],
      [0.165, '#521d519e'],
      [0.28, '#96437785'],
      [0.55, '#73213c36'],
      [0.81, '#ffebb52e'],
      [1, '#69215078'],
    ])
      pool.addColorStop(s, c)
    g.fillStyle = pool
    g.fillRect(0, 0, w, h)
    for (let i = -3; i <= 3; i++) {
      const x = w * 0.5 + i * w * 0.1275,
        y = h * (1 - (4.61 - Math.abs(i) * 0.197) / 19.74)
      g.fillStyle = '#552f2e'
      g.beginPath()
      g.moveTo(x, y - 22)
      g.lineTo(x + 8, y + 18)
      g.lineTo(x - 8, y + 18)
      g.fill()
      g.beginPath()
      g.arc(x, h - 368, 3.8, 0, 2 * Math.PI)
      g.fill()
    }
    for (const p of rack()) {
      g.fillStyle = '#c28163'
      g.beginPath()
      g.ellipse(w * 0.5 + (w * p.x) / 1.054, h - (h * p.z) / 19.74, 9, 4, 0, 0, Math.PI * 2)
      g.fill()
    }
    const glow = g.createLinearGradient(0, 0, w, 0)
    for (const [x, c] of [
      [0, '#270c239e'],
      [0.031, '#eb52b7ab'],
      [0.08, '#70395611'],
      [0.5, '#ffdead09'],
      [0.925, '#76345711'],
      [0.966, '#eb52b782'],
      [1, '#230629ae'],
    ])
      glow.addColorStop(x, c)
    g.fillStyle = glow
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 5; j++) {
      const x = rnd() * w,
        y = rnd() * h
      const glow = g.createRadialGradient(x, y, 0, x, y, 88)
      glow.addColorStop(0, '#ffd9be8a')
      glow.addColorStop(1, '#ffefde00')
      g.fillStyle = glow
      g.fillRect(x - 90, y - 90, 180, 180)
    }
    g.fillStyle = '#362134'
    g.fillRect(0, h - 7, w, 8)
  })
  const m = finish(map)
  // A moving reflection of the overhead strips and stars, in addition to
  // the fixed pools of light baked into the maple. No extra render target.
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 laneWorld;\n' +
      s.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
   vec4 pos=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    pos=instanceMatrix*pos;
   #endif
   laneWorld=(modelMatrix*pos).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 laneWorld;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
    vec3 d=laneWorld-cameraPosition;
    vec2 f=vec2(dot(d.xz,vec2(.96517,.26164)),dot(d.xz,vec2(-.26164,.96517)))/max(.075,-d.y);
    vec2 c=(vMapUv-vec2(.5,1.))*vec2(1.054,-19.74)+f*4.38;
    vec2 edge=abs(fract(c/vec2(1.984,4.2)+.5)-.5);
    float strip=(1.-smoothstep(.02,.127,edge.x))*(1.-smoothstep(.12,.44,edge.y));
    float gleam=1.-smoothstep(.052,.25,edge.x);
    float fresnel=1.-clamp(-normalize(d).y,0.,1.);
    diffuseColor.rgb+=fresnel*(vec3(1.,.5,.3)*strip*.49+vec3(.29,.039,.22)*gleam*.21);
   `,
      )
  }
  return m
}
function backdrop() {
  return finish(
    canvas(1024, 512, (g, w, h) => {
      const fade = g.createLinearGradient(0, 0, 0, h)
      for (const [t, c] of [
        [0, '#1f0e21'],
        [0.33, '#401531'],
        [0.84, '#220e20'],
        [1, '#090b22'],
      ])
        fade.addColorStop(t, c)
      g.fillStyle = fade
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < w; i += 32) {
        g.fillStyle = '#0a0c198c'
        g.fillRect(i, 0, 6, h)
        g.fillStyle = '#ffc2e338'
        g.fillRect(i + 7, 0, 2, h)
      }
      for (const x of [0, w * 0.5, w]) {
        const aura = g.createRadialGradient(x, 260, 15, x, 260, 244)
        aura.addColorStop(0, '#ff8f46c9')
        aura.addColorStop(0.36, '#fd387994')
        aura.addColorStop(1, '#ab127900')
        g.fillStyle = aura
        g.fillRect(x - 244, 0, 488, h)
      }
      g.shadowColor = '#ffe5ab'
      g.shadowBlur = 28
      g.fillStyle = '#fff0c3'
      for (const x of [w * 0.25, w * 0.75]) {
        star(g, x, 244, 130)
        g.fill()
      }
      g.shadowBlur = 0
      for (let i = 0; i < 3; i++) {
        const x = (w * i) / 2
        g.fillStyle = '#fff1db'
        g.fillRect(x - 4, 0, 8, h)
        g.fillStyle = '#fff4db'
        g.fillRect(x - 23, 0, 5, h)
        g.fillRect(x + 18, 0, 5, h)
      }
      g.fillStyle = '#dc6a3b'
      g.fillRect(0, h - 14, w, 14)
    }),
  )
}
function carpet() {
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#20182c'
    g.fillRect(0, 0, w, h)
    for (let i = -1; i <= 12; i++)
      for (let j = -1; j <= 12; j++) {
        g.strokeStyle = ['#593349', '#384064', '#562746', '#322239'][(i + 2 * j + 6) % 4]
        g.lineWidth = 5
        g.beginPath()
        g.moveTo(i * 48, j * 48)
        g.lineTo(i * 48 + 16, j * 48 + 6)
        g.lineTo(i * 48 + 25, j * 48 - 8)
        g.stroke()
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(9, 5)
  return finish(map)
}
function tenpinGeometry(fine) {
  const pts = pinProfile.map(([r, y]) => new T.Vector2(r, y - centre))
  const shape = new T.LatheGeometry(pts, fine ? 22 : safe ? 6 : 9)
  const col = []
  for (let i = 0; i < shape.attributes.position.count; i++) {
    const h = shape.attributes.position.getY(i) + centre
    const x = shape.attributes.position.getX(i),
      v = shape.attributes.position.getZ(i)
    const t = 1 - Math.abs(x) * 4.4
    const c = new T.Color((h > 0.218 && h < 0.245) || (h > 0.267 && h < 0.294) ? 0xf62c33 : 0xfff7ee)
    c.multiplyScalar((0.61 + 0.37 * t + 0.12 * (v / 0.06)) * (h < 0.061 ? 0.73 : 1))
    col.push(c.r, c.g, c.b)
  }
  shape.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  return shape
}
const ink = 0x151323,
  wood = 0x975030
const hues = [0x337c97, 0xe53a52, 0x6d4cc0, 0x009682, 0xf7a52d, 0x334b98]
function seats(b, put, screen) {
  for (let i = 0; i < laneCount; i += 2) {
    const u = lanePos(i) - lanePitch * 0.5
    b(ink, u, 0.206, 103.1, 2.73, 0.412, 0.856)
    b(0x9e2326, u, 0.48, 103.1, 2.753, 0.167, 0.887)
    b(0xbd3037, u, 0.772, 102.72, 2.789, 0.81, 0.244)
    b(0x4e4a56, u, 1.197, 102.72, 2.792, 0.074, 0.252)
    put(pole, ink, u, 0.372, 104.4, 0.194, 0.722, 0.19)
    b(wood, u, 0.774, 104.4, 1.68, 0.085, 0.612)
    b(0x272b31, u, 0.55, 109, 0.512, 0.96, 2.44)
    b(0x74334a, u, 0.82, 109.74, 0.535, 0.4, 0.82)
    b(ink, u, 0.51, 108.55, 0.559, 0.256, 1.82)
    for (let j = 0; j < 4; j++)
      put(orb, hues[(j + i) % hues.length], u, 0.72, 108.06 + j * 0.263, 0.228, 0.228, 0.228, 0, 0, 0, false)
    for (const k of [-0.37, 0.37]) b(ink, u + k, 3.815, 110, 0.073, 1.87, 0.077)
    for (const k of [-0.74, 0.74]) {
      b(ink, u + k, 3.11, 110, 1.42, 0.836, 0.13)
      b(screen, u + k, 3.11, 109.924, 1.32, 0.731, 0.019)
    }
  }
}
function scoreboard() {
  return finish(
    canvas(512, 280, (g, w, h) => {
      g.fillStyle = '#151020'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) {
        g.fillStyle = ['#7d2c41', '#234779'][i % 2]
        g.fillRect(18, i * 50 + 13, w - 36, 47)
        for (let j = 0; j < 10; j++) {
          g.fillStyle = j === i ? '#ffae35' : '#d6ecff55'
          g.fillRect(j * 39 + 89, i * 50 + 17, 36, 37)
        }
      }
      g.fillStyle = 'white'
      g.font = 'bold 28px Arial'
      g.fillText('01', 38, 46)
    }),
  )
}

export function bowlingInterior(building) {
  const shell = group(building)
  const { b, put, finish: batch } = scenery(shell, true)
  const boards = maple(),
    wall = backdrop()
  const screen = scoreboard()
  const basic = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false })
  const tube = basic(0xffe8c4),
    pink = basic(0xff6597),
    lavender = basic(0xa6abff)
  put(tile, carpet(), 100.45, 0.008, 96.85, 56.79, 1, 24.95, 0, 0, 0, false)
  b(0x432831, 100.45, 2.81, 140.2, 57.1, 5.62, 1)
  b(0x16111c, 100.45, 5.029, 113.49, 57.44, 0.29, 56.4)
  b(0x24172b, 100.45, 1.95, 135.55, 57.31, 4.85, 1.32)
  b(0x1d1b2c, 100.45, 2.43, 134.28, 56.83, 2.29, 1.85)
  b(0x100c13, 100.45, 0.43, 134.42, 56.64, 1.21, 0.21)
  b(0x21152d, 100.45, 1.83, 133.33, 56.73, 2.404, 0.13)
  b(tube, 100.45, 0.623, 133.23, 56.71, 0.044, 0.084)
  b(0x241519, 100.45, -0.29, 119, 54.54, 0.363, 29.6)
  b(0x7e4d43, 100.45, -0.204, 111.06, 53.49, 0.412, 6.493)
  for (let i = 0; i < laneCount; i++) {
    const u = lanePos(i)
    put(tile, boards, u, 0.034, foulLine + 9.87, 1.054, 1, 19.74, 0, 0, 0, false)
    b(0x321c17, u, -0.024, foulLine + 9.86, 1.054, 0.096, 19.72)
    b(0x402834, u, 0.031, 113, 1.054, 0.01, 2.55)
    for (let j = -2; j < 3; j++)
      put(pole, gold, u + j * 0.132, 0.038, 112.45, 0.024, 0.006, 0.024, 0, 0, 0, false)
    for (const s of [-1, 1]) {
      b(0x232236, u + s * 0.66, -0.061, 124.29, 0.264, 0.019, 19.99)
      b(0x3d3750, u + s * 0.759, -0.023, 124.29, 0.078, 0.115, 19.99, 0, s * 0.45, 0, false)
      b(0x9695ae, u + s * 0.584, -0.024, 124.29, 0.043, 0.058, 19.99, 0, s * -0.48, 0, false)
      b(0x563348, u + s * 0.811, 0.041, 124.3, 0.055, 0.105, 19.99)
      b(i & 2 ? pink : lavender, u + s * 0.806, 0.103, 124.3, 0.032, 0.022, 19.98, 0, 0, 0, false)
      b(0x1a1825, u + s * 0.723, 0.336, 132.674, 0.068, 0.816, 2.14)
    }
    b(0x302032, u + 0.992, 0.052, 124.21, 0.323, 0.156, 19.86)
    b(0x4e3647, u + 0.992, 0.151, 124.21, 0.278, 0.052, 19.86)
    if (i % 2 === 0) {
      const x = u - 0.992
      b(wall, x, 1.882, 133.197, lanePitch * 2, 2.474, 0.103)
      b(0x493543, x, 3.49, 133.116, lanePitch * 2, 0.82, 0.406)
      b(0x532845, x, 4.31, 133.13, lanePitch * 2, 0.88, 0.34)
      for (let j = 0; j < 3; j++) {
        b(i & 2 ? pink : tube, x + (j - 1) * 0.346, 4.36, 132.936, 0.079, 0.863, 0.04, 0, 0, 0, false)
        b(0x413140, x + (j - 1) * 0.346, 4.44, 123, 0.176, 0.244, 19.22)
      }
    }
  }
  // Small white lane numbers over the corresponding pin racks.
  const segments = [0x3f, 6, 91, 79, 102, 109, 125, 7, 127, 111]
  for (let k = 0; k < laneCount; k++) {
    const text = String(k + 1)
    for (let i = 0; i < text.length; i++) {
      const u = lanePos(k) - (i - (text.length - 1) * 0.5) * 0.132
      for (let j = 0; j < 7; j++) {
        if (!(segments[Number(text[i])] & (1 << j))) continue
        const flat = j === 0 || j === 3 || j === 6
        const dx = flat ? 0 : j === 1 || j === 2 ? -0.045 : 0.045
        const dy = [0.09, 0.045, -0.045, -0.09, -0.045, 0.045, 0][j]
        b(
          tube,
          u + dx,
          0.817 + dy,
          133.097,
          flat ? 0.092 : 0.017,
          flat ? 0.017 : 0.093,
          0.029,
          0,
          0,
          0,
          false,
        )
      }
    }
  }
  for (let i = 0; i < 11; i++) {
    const z = 91.26 + i * 4.2
    b(0x352534, 100.45, 4.694, z, 57.3, 0.192, 0.257)
    for (let k = 0; k < 13; k++) {
      const u = lanePos(k * 2) - 0.992
      b(ink, u, 4.445, z, 1.624, 0.138, 0.322)
      b(i % 3 === 0 ? lavender : tube, u, 4.356, z, 1.483, 0.05, 0.21)
      if (!safe && i > 3) b(0x261d2a, u + 0.982, 4.581, z - 1.95, 0.058, 0.083, 4.2)
    }
  }
  for (const s of [-1, 1]) {
    const x = 100.45 + s * 28.26
    b(0x392b44, x, 2.392, 119.29, 0.28, 5.023, 43)
    for (let i = 0; i < 11; i++) {
      b(i % 2 ? pink : lavender, x - s * 0.16, 2.45, 112 + i * 2.16, 0.16, 3.853, 0.077)
      b(ink, x - s * 0.15, 2.45, 112.62 + i * 2.16, 0.089, 4.554, 0.494)
    }
  }
  seats(b, put, screen)
  batch()
  return shell
}

// The moving rack shares pin geometry with the standing pins. Only the
// occupied lane gets individually simulated pieces and contact shadows.
export function rackView(building) {
  const slot = group(building)
  const paint = new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true })
  const pins = new T.InstancedMesh(tenpinGeometry(false), paint, laneCount * 10)
  slot.add(pins)
  const matrix = new T.Matrix4()
  let lane = -1
  function fill() {
    let index = 0
    const deck = rack()
    for (let i = 0; i < laneCount; i++) {
      if (i === lane) continue
      for (const p of deck) {
        pins.setMatrixAt(index++, matrix.makeTranslation(lanePos(i) - p.x, p.y + 0.036, foulLine + p.z))
      }
    }
    pins.count = index
    pins.instanceMatrix.needsUpdate = true
    pins.computeBoundingSphere()
  }
  fill()
  const active = group(slot, 0, 0.036, foulLine)
  active.visible = false
  const shape = tenpinGeometry(true)
  const pieces = rack().map(() => ({
    pin: mesh(active, shape, paint, 0, 0, 0, 1, 1, 1, false),
    shade: mesh(active, tile, blob, 0, 0.009, 0, 0.354, 1, 0.46, false),
  }))
  const skin = canvas(512, 256, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, w, h)
    f.addColorStop(0, '#21dded')
    f.addColorStop(0.23, '#033d81')
    f.addColorStop(0.44, '#5cd7e9')
    f.addColorStop(0.52, '#087ec6')
    f.addColorStop(0.66, '#193787')
    f.addColorStop(0.89, '#15a8cd')
    f.addColorStop(1, '#98faff')
    g.fillStyle = f
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 72; i++) {
      g.lineWidth = 0.3 + (i % 7)
      g.strokeStyle = i % 2 ? '#fff9ed33' : '#11235438'
      g.beginPath()
      g.moveTo(i * 8, -4)
      g.bezierCurveTo(i * 6 + 133, 131, i * 6 - 72, 70, i * 8 + 98, h + 12)
      g.stroke()
    }
  })
  const ball = mesh(
    active,
    new T.SphereGeometry(radius, 32, 21),
    new T.MeshPhongMaterial({
      map: skin,
      emissive: 0x4794cb,
      emissiveMap: skin,
      shininess: 116,
      specular: 0xc3f3ff,
    }),
    0,
    0,
    0,
  )
  for (const [x, y] of [
    [-0.15, 0.44],
    [0.16, 0.44],
    [0, -0.12],
  ]) {
    const v = new T.Vector3(x, y, -1).normalize().multiplyScalar(radius * 0.952)
    mesh(ball, orb, 0x091924, v.x, v.y, v.z, 0.036, 0.036, 0.036, false)
  }
  const mark = mesh(active, tile, blob, 0, 0.012, 0, 0.582, 1, 0.714, false)
  const dots = new T.InstancedMesh(
    pole,
    new T.MeshBasicMaterial({ color: 0xfcffff, transparent: true, opacity: 0.86, depthWrite: false }),
    41,
  )
  dots.frustumCulled = false
  active.add(dots)
  const sweep = group(active, 0, 1.22, 17.69)
  const { b, finish: pack } = scenery(sweep, true)
  b(0x252932, 0, 0, 0, 1.43, 0.172, 0.066)
  b(0xefc24a, 0, 0.052, -0.047, 1.42, 0.027, 0.031)
  for (const dir of [-1, 1]) b(0xaa925c, dir * 0.678, 0.414, 0, 0.063, 0.832, 0.042)
  pack()
  function show(frame) {
    const { shot, aim, hook, mask, phase, rolling, offset, progress } = frame
    const up = phase === 'aim' || phase === 'done'
    const clean = phase === 'sweep' ? Math.max(0, Math.min(1, (progress - 0.21) / 0.49)) : 0
    for (let i = 0; i < 10; i++) pieces[i].pin.visible = pieces[i].shade.visible = false
    for (const p of shot?.pins ?? standing) {
      const { pin, shade } = pieces[p.id]
      if (p.removed || !(mask & (1 << p.id))) continue
      pin.visible = true
      const clear = phase === 'sweep' && p.fall
      const lift = phase === 'sweep' && !p.fall ? 0.457 * Math.min(1, progress * 6, (1 - progress) * 5) : 0
      const depth = clear ? Math.max(p.z, 17.92 + clean * 1.92) : p.z
      if (clear && depth > 19.45) {
        pin.visible = false
        continue
      }
      pin.position.set(-p.x, p.y + lift, depth)
      // Reflection about the lane centre plane keeps camera-right positive.
      pin.quaternion.set(p.q.x, -p.q.y, -p.q.z, p.q.w)
      shade.visible = true
      shade.position.set(-p.x, 0.007, depth + 0.027)
    }
    sweep.visible = phase === 'sweep'
    sweep.position.set(
      0,
      0.109 + 0.924 * (1 - Math.min(1, progress * 6, (1 - progress) * 5)),
      17.81 + clean * 1.95,
    )
    const a = shot?.ball
    ball.visible = mark.visible = phase === 'aim' || (rolling && !a?.removed)
    ball.position.set(-(a?.x ?? offset), a?.y ?? radius, a?.z ?? 0.08)
    ball.rotation.set(a?.rotation ?? 0, 0, a ? -hook * a.rotation * 0.14 : 0)
    mark.position.set(ball.position.x, 0.012, ball.position.z)
    dots.visible = up && phase !== 'done'
    if (dots.visible) {
      for (let i = 0; i < 41; i++) {
        const t = (i + 1) / 41
        const x = offset + (aim - offset) * t + hook * Math.max(0, t - 0.47) ** 2 * 1.55
        const size = i === 40 ? 0.094 : 0.032 + t * 0.013
        matrix.makeScale(size, 0.009, size).setPosition(-x, 0.016, t * foulToHead)
        dots.setMatrixAt(i, matrix)
      }
      dots.instanceMatrix.needsUpdate = true
    }
  }
  const standing = rack()
  return {
    detail(near) {
      pins.visible = near || lane >= 0
    },
    set(i) {
      lane = i
      fill()
      active.position.x = lanePos(i)
      active.visible = i >= 0
    },
    show,
  }
}
