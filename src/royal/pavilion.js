import * as T from 'three'
import { scenery, pole } from '../art.js'
import { illuminated } from '../illumination.js'
import { mobile, safe } from '../device.js'
import { tile } from '../streetFinish.js'
import { lilyPond } from './pool.js'
import { fixedScenery } from '../instances.js'
import {
  sides,
  main,
  east,
  fronts,
  round,
  wings,
  southGate,
  arrival,
  porchColumns,
  radial,
  frontRow,
  hallPlan,
} from './plan.js'
import windows from './fretwork.png?no-inline'
import small from './fretwork-small.png?no-inline'

// A compact skyline is also the fallback if the art is unavailable.
// It leaves the archways clear and uses the same base measurements.
const cream = 0xf3e2c4,
  iron = 0x6e8187
const onion = new T.LatheGeometry(
  [
    [0.84, 0],
    [1, 0.303],
    [0.947, 0.534],
    [0.758, 0.667],
    [0.32, 0.842],
    [0.11, 1],
    [0, 1.26],
  ].map((pair) => new T.Vector2(...pair)),
  mobile ? 12 : 24,
)
const metal = new T.CylinderGeometry(0.046, 0.707, 1, 4).rotateY(0.7854)
function silhouette(group) {
  const batch = scenery(group, true),
    { b, put } = batch
  for (const [x, z, w, d, h] of [...wings, ...east.map(hallPlan)]) b(cream, x, (h - 1) / 2, z, w, h + 1, d)
  const turret = (x, z, h) => put(pole, cream, x, (h + 7) / 2, z, 0.868, h - 7, 0.868)
  for (const x of east) {
    put(metal, iron, x, 14.68, 1.91, 16.05, 8.13, 16.05)
    b(cream, x, 7.61, 9.36, 17.93, 0.604, 3.04)
    for (const [u, v] of frontRow(x)) put(pole, cream, u, 3.61, v, 0.458, 7.87, 0.458)
    for (const s of sides) for (const j of sides) turret(x + s * 7.14, 1.91 + j * 7.34, 21.061)
  }
  put(pole, cream, main, 5.012, round.z, 11.687, 10.973, 11.687)
  put(pole, cream, main, 8.194, round.z, 15.716, 1.225, 15.716)
  put(onion, cream, main, 10.159, round.z, 5.83, 10.8, 5.83)
  for (const [u, v] of radial) put(pole, cream, u, 3.611, v, 0.433, 7.84, 0.433)
  for (const i of sides) turret(main + i * 6.207, 10.73, 20.86)
  for (const x of fronts) put(onion, cream, x, 8.1, 5.89, 3.229, 5.555, 3.229)
  b(cream, main, 1.95, -18.34, 6.84, 4.729, 7.08)
  for (const [x, z] of porchColumns[1]) put(pole, cream, x, 2.262, z, 0.561, 5.312, 0.561)
  b(cream, arrival[0], 5.263, arrival[1], 9.04, 0.653, 8.23)
  put(onion, cream, arrival[0], 5.432, arrival[1], 3.57, 3.77, 3.57)
  const [gx, gz] = southGate
  for (const s of sides) b(cream, gx, 3.2, gz + s * 2.349, 5.59, 7.4, 1.084)
  b(cream, gx, 7.169, gz, 5.73, 3.221, 5.67)
  put(onion, 0x72a798, gx, 8.718, gz, 2.24, 2.81, 2.24)
  batch.finish()
  group.name = 'Pavilion skyline'
  fixedScenery(group)
}

function stone(map, painted) {
  const mat = illuminated(
    new T.MeshLambertMaterial({
      map,
      vertexColors: true,
      side: T.DoubleSide,
      alphaTest: painted ? 0.396 : 0,
    }),
  )
  // The street material is shared with the rest of the city. Only the
  // fretwork texture belongs to the lifetime of this landmark.
  const prepare = mat.onBeforeCompile
  mat.customProgramCacheKey = () => (painted ? 'royal-fretwork' : 'royal-bathstone')
  mat.onBeforeCompile = function (shader, ...args) {
    prepare.call(this, shader, ...args)
    shader.vertexShader =
      'attribute float uplight;varying float lampWash;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlampWash=uplight;')
    shader.fragmentShader =
      'varying float lampWash;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
       #include <emissivemap_fragment>
       float h=litPosition.y;
       float wash=1.04+.623*cos(.546*litPosition.x-1.23*litPosition.z)+.11*sin(3.4*h);
       vec3 tint=mix(vec3(1.,.582,.251),vec3(1.,.832,.504),smoothstep(7.,14.,h));
       totalEmissiveRadiance+=1.279*lamps*lampWash*wash*tint*diffuseColor.rgb;
     `,
      )
  }
  return mat
}
function make(pieces, frame) {
  const node = new T.Group()
  node.name = 'Royal Pavilion and India Gate'
  const walls = stone(tile(mobile ? 'stucco-small' : 'stucco', 3.8 / 2.45, false), false)
  walls.color.setRGB(1.263, 1.234, 1.221)
  const art = stone(frame, true)
  for (const data of pieces) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(data.position, 3))
    g.setAttribute('normal', new T.BufferAttribute(data.normals, 3, true))
    g.setAttribute('uv', new T.BufferAttribute(data.uv, 2))
    g.setAttribute('color', new T.BufferAttribute(data.colors, 3, true))
    g.setAttribute('uplight', new T.BufferAttribute(data.lights, 1, true))
    g.setIndex(new T.BufferAttribute(data.index, 1))
    g.computeBoundingSphere()
    g.userData.local = true
    const mesh = new T.Mesh(g, data.name === 'Pierced screens and lights' ? art : walls)
    mesh.name = data.name
    mesh.castShadow = data.name === 'Bath stone'
    mesh.receiveShadow = true
    node.add(mesh)
  }
  fixedScenery(node)
  return node
}
export function pavilion(kit, node, site) {
  const far = new T.Group()
  silhouette(far)
  node.add(far)
  const reach = safe ? 118 : mobile ? 174 : 266
  let releasePond,
    job,
    near,
    texture,
    pending,
    loading = false,
    closed = false
  const reveal = () => {
    if (closed || !texture || !pending) return
    near = make(pending, texture)
    node.add(near)
    releasePond = lilyPond(node, near)
    pending = null
  }
  function request() {
    loading = true
    try {
      job = new Worker(new URL('./assemble.js', import.meta.url), { type: 'module' })
      job.onmessage = ({ data }) => {
        if (closed) return
        job = null
        pending = data
        reveal()
      }
      job.postMessage({ compact: mobile })
      new T.TextureLoader().load(mobile ? small : windows, (t) => {
        if (closed) {
          t.dispose()
          return
        }
        t.name = 'Pavilion fretwork'
        t.anisotropy = mobile ? 2 : 8
        t.colorSpace = T.SRGBColorSpace
        texture = t
        reveal()
      })
    } catch {
      job?.terminate()
    }
  }
  node.userData.update = (p) => {
    const d = Math.hypot(p.x - site.x, p.z - site.z)
    if (!loading && d < reach + 61) request()
    const close = near && d < reach + (near.visible ? 36 : 0)
    far.visible = !close
    if (near) {
      near.visible = close
      near.children[2].visible = d < (mobile ? 91 : 156)
    }
  }
  node.userData.release = () => {
    closed = true
    job?.terminate()
    releasePond?.()
    texture?.dispose()
    if (near) for (const mat of new Set(near.children.map((item) => item.material))) mat.dispose()
  }
}
