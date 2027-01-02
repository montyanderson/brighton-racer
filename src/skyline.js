import { domePlot } from './dome/plan.js'
import { churchPlot } from './valley/plan.js'
import { raceFootprint } from './turfPlan.js'
import { gardenShed } from './growingPlan.js'
import { hospitalFootprint } from './hospitalPlan.js'
import { replacedEast } from './gapPlan.js'
import { campusFootprint } from './marinePlan.js'
import { nearSea, cityReach, seaReach } from './visibility.js'
import { pigment } from './roofs.js'
import * as T from 'three'
import { mobile } from './device.js'
import { evening } from './daylight.js'
import { relief } from './grade.js'
import { rooflines, unpack } from './streets.js'
import { measurement, dimensions } from './roofSurvey.js'
import finishes from './finishes.json'

// Beyond the playable blocks, project the same street footprints directly
// into a single indexed shell per district. Only the nearest set carries
// physical walls, moving people, street fixtures and shop interiors.
const cladding = [
  0xebe2d6, 0xe8dbc2, 0xab8971, 0x985846, 0x9f8d78, 0xa57368, 0xf1e7ce, 0xd1b5a8, 0xf2e6d8, 0xb56e56,
  0xebdfd0, 0xaa7466,
]
const slate = [0x685053, 0x565462, 0x575461, 0x705650, 0x917269, 0x664634]
const col = new T.Color()
function finish() {
  return new T.ShaderMaterial({
    fog: true,
    side: T.DoubleSide,
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      solar: evening.solar,
      dusk: evening.dusk,
      night: evening.night,
    },
    vertexShader: `
    #include <fog_pars_vertex>
    attribute vec4 shade;
    varying vec3 layer;
    varying vec2 windowAt;
    varying float lit;
    uniform vec3 solar;
    uniform float dusk,night;
    void main(){
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      float direct=max(dot(normal,solar),0.);
      float bounce=.71+.16*normal.y+.56*direct;
      layer=shade.rgb*bounce*mix(vec3(1.,.982,.936),vec3(1.16,.636,.416),dusk);
      layer=mix(layer,shade.rgb*vec3(.048,.056,.107),night);
      windowAt=uv/64.;
      lit=shade.a;
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader: `
    #include <fog_pars_fragment>
    varying vec3 layer;
    varying vec2 windowAt;
    varying float lit;
    uniform float dusk,night;
    void main(){
      vec3 c=layer;
      vec2 w=abs(fract(windowAt)-.5);
      vec2 feather=min(.42*fwidth(windowAt),vec2(.45));
      if(lit>.05){
        vec2 cell=floor(windowAt);
        float rand=fract(sin(dot(cell+vec2(311.*lit,47.25),vec2(31.18,73.47)))*6231.23);
        vec2 cover=1.-smoothstep(vec2(.171,.242)-feather,vec2(.171,.242)+feather+.001,w);
        float lamp=smoothstep(.63,.77,rand)*dusk;
        vec3 glass=mix(vec3(.105,.163,.188)*(1.-.92*night),vec3(1.46,.761,.251),lamp);
        c=mix(c,glass,cover.x*cover.y*.929);
      }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
  })
}

function district(block, material) {
  const pos = [],
    ink = [],
    axes = [],
    idx = [],
    uv = []
  const point = (x, y, z, u = 0, v = 0) => {
    pos.push(x, y, z)
    uv.push(Math.round(64 * u), Math.round(64 * v))
    axes.push(nx, ny, nz)
    ink.push(r, g, b, lit)
  }
  let nx = 0,
    ny = 127,
    nz = 0,
    r,
    g,
    b,
    lit = 0
  function tint(colour, t = 0) {
    col.set(colour)
    r = Math.round(col.r * 255)
    g = Math.round(col.g * 255)
    b = Math.round(col.b * 255)
    lit = t
  }
  const entries = block.packed ? block.houses.concat(unpack(block.packed)) : block.houses
  for (const [id, [floors, style, pts, venue, finish]] of entries) {
    if (
      pts.length < 3 ||
      domePlot(pts[0]) ||
      churchPlot(pts[0]) ||
      replacedEast(pts[0]) ||
      raceFootprint(pts[0]) ||
      gardenShed(pts[0]) ||
      hospitalFootprint(pts[0]) ||
      campusFootprint(pts[0])
    )
      continue
    let area = 0,
      cx = 0,
      cz = 0
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i],
        [X, Z] = pts[(i + 1) % pts.length]
      area += x * Z - z * X
      cx += x
      cz += z
    }
    if (Math.abs(area) < (mobile ? 58 : 35)) continue
    cx /= pts.length
    cz /= pts.length
    const measurementRow = measurement(rooflines[id])
    const [, tile, kind, mat, wallColor, stored, height] = finishes[finish] || []
    if (kind === 'beach_hut') continue
    const base = relief(cx, cz)
    if (base < -7.35) continue
    const { H, levels } = dimensions({
      n: parseInt(floors, 10) || 2,
      metres: height,
      floors: stored,
      garage: kind === 'garage' || kind === 'garages',
      venue,
      sample: measurementRow,
      profile: measurementRow,
      domestic: /^(house|residential|terrace|semidetached_house|bungalow|detached|apartments)$/.test(kind),
    })
    const top = base + H + (measurementRow?.rise || 0) * 0.61
    if (!Number.isFinite(top + levels)) continue
    const h = Math.max(2.23, top - base)
    const colour = pigment(
      wallColor,
      venue || mat === 'plaster'
        ? 0xf0eade
        : mat === 'brick'
          ? 0x9f614d
          : mat === 'stone'
            ? 0xc5b8a4
            : cladding[style % cladding.length] || 0xdfcab9,
    )
    const depth = Math.min(6, h * 0.94 + 1.04)
    const s = Math.sign(area)
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i],
        [X, Z] = pts[(i + 1) % pts.length]
      const d = Math.hypot(X - x, Z - z)
      if (d < 0.1) continue
      const k = pos.length / 3
      const count = Math.max(1, Math.round(d / 2.58))
      nx = Math.round(((s * (Z - z)) / d) * 127)
      nz = Math.round(((s * (x - X)) / d) * 127)
      ny = 0
      tint(colour, d < 1.29 || h < 3 ? 0 : 32 + (id % 219))
      point(x, base - depth, z, 0, (-depth * levels) / h)
      point(X, base - depth, Z, count, (-depth * levels) / h)
      point(X, top, Z, count, levels)
      point(x, top, z, 0, levels)
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    nx = nz = 0
    ny = 127
    const start = pos.length / 3
    tint(pigment(tile, slate[id % slate.length]))
    for (const [x, z] of pts) point(x, top, z)
    const tris = T.ShapeUtils.triangulateShape(
      pts.map(([x, z]) => new T.Vector2(x, z)),
      [],
    )
    for (const [i, j, k] of tris) idx.push(start + i, start + j, start + k)
  }
  if (!idx.length) return null
  const geom = new T.BufferGeometry()
  geom.setIndex(idx)
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geom.setAttribute('normal', new T.Int8BufferAttribute(axes, 3, true))
  geom.setAttribute('uv', new T.Int16BufferAttribute(uv, 2))
  geom.setAttribute('shade', new T.Uint8BufferAttribute(ink, 4, true))
  if (import.meta.env.DEV && !pos.every(Number.isFinite))
    throw Error('Invalid skyline vertex in ' + block.key)
  geom.computeBoundingSphere()
  const mesh = new T.Mesh(geom, material)
  mesh.matrixAutoUpdate = false
  mesh.name = 'City horizon'
  return mesh
}
export function horizon(scene, blocks, active) {
  const material = finish()
  const built = new Map()
  let pending = [],
    lastX = Infinity,
    lastZ = Infinity,
    old = 0
  const dispose = (b, g) => {
    if (g) {
      scene.remove(g)
      g.geometry.dispose()
    }
    built.delete(b)
  }
  return (p, change, budget = Infinity) => {
    const reach = nearSea(p) ? seaReach : cityReach
    if (change || reach !== old || Math.abs(p.x - lastX) + Math.abs(p.z - lastZ) > 57) {
      const here = (i, j) => Math.hypot((i + 0.5) * 192 - p.x, (j + 0.5) * 192 - p.z)
      for (const [b, g] of built) {
        if (active.has(b) || here(b.i, b.j) > reach + 217) dispose(b, g)
      }
      const limit = Math.ceil((reach + 137) / 192)
      const u = Math.floor(p.x / 192),
        v = Math.floor(p.z / 192)
      pending = []
      for (let i = u - limit; i <= u + limit; i++)
        for (let j = v - limit; j <= v + limit; j++) {
          const distance = here(i, j)
          if (distance > reach + 137) continue
          const b = blocks.get(i * 1000 + j)
          if (!b || active.has(b) || built.has(b)) continue
          if (!b.houses.length && !b.packed) continue
          pending.push({ b, distance })
        }
      pending.sort((a, b) => b.distance - a.distance)
      old = reach
      lastX = p.x
      lastZ = p.z
    }
    if (!pending.length || performance.now() >= budget) return
    const deadline = Math.min(budget, performance.now() + (mobile ? 1.32 : 2.57))
    let n = 0
    do {
      const { b } = pending.pop()
      const mesh = district(b, material)
      built.set(b, mesh)
      if (mesh) scene.add(mesh)
    } while (pending.length && ++n < (mobile ? 3 : 11) && performance.now() < deadline)
  }
}
