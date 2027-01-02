import * as T from 'three'
import { illuminated } from '../illumination.js'
import { mobile, safe } from '../device.js'
import { tile } from '../streetFinish.js'
import { fixedScenery } from '../instances.js'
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
function make(pieces, frame, title, room) {
  const node = new T.Group()
  node.name = title
  const walls = stone(tile(mobile ? 'stucco-small' : 'stucco', 3.8 / 2.45, false), false)
  walls.color.setRGB(1.263, 1.234, 1.221)
  const art = stone(frame, true)

  let brick, roomArt, roomWall
  for (const data of pieces) {
    if (data.name === 'Stock brick' && !brick) {
      brick = stone(tile(mobile ? 'brick-small' : 'brick', 3.8 / 3, false), false)
      brick.color.setRGB(1.696, 1.693, 1.671)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(data.position, 3))
    g.setAttribute('normal', new T.BufferAttribute(data.normals, 3, true))
    g.setAttribute('uv', new T.BufferAttribute(data.uv, 2))
    g.setAttribute('color', new T.BufferAttribute(data.colors, 3, true))
    g.setAttribute('uplight', new T.BufferAttribute(data.lights, 1, true))
    g.setIndex(new T.BufferAttribute(data.index, 1))
    g.computeBoundingSphere()
    g.userData.local = true
    const painted = data.name.endsWith('Pierced screens and lights')
    const material = data.room
      ? painted
        ? (roomArt ??= room(true, frame))
        : (roomWall ??= room(false, frame))
      : painted
        ? art
        : data.name === 'Stock brick'
          ? brick
          : walls
    const mesh = new T.Mesh(g, material)
    mesh.userData.room = !!data.room
    mesh.name = data.name
    mesh.castShadow = data.name === 'Bath stone' || data.name === 'Stock brick'
    mesh.receiveShadow = true
    node.add(mesh)
  }
  fixedScenery(node)
  return node
}

export function streamLandmark(
  node,
  site,
  { title, atlas, textureName, worker, silhouette, reveal: onReveal, eyes, room },
) {
  const far = new T.Group()
  silhouette(far)
  node.add(far)
  const reach = safe ? 118 : mobile ? 174 : 266
  let releaseExtra,
    job,
    near,
    texture,
    pending,
    loading = false,
    closed = false
  const reveal = () => {
    if (closed || !texture || !pending) return
    near = make(pending, texture, title, room)
    node.add(near)
    releaseExtra = onReveal?.(node, near)
    pending = null
  }
  function request() {
    loading = true
    try {
      job = worker()
      job.onmessage = ({ data }) => {
        if (closed) return
        job = null
        pending = data
        reveal()
      }
      job.postMessage({ compact: mobile })
      new T.TextureLoader().load(atlas, (t) => {
        if (closed) {
          t.dispose()
          return
        }
        t.name = textureName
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
      const detail = near.getObjectByName('Carved ornament')
      if (detail) detail.visible = d < (mobile ? 98 : 156)
      if (close) eyes?.(p, near)
    }
  }
  node.userData.release = () => {
    closed = true
    job?.terminate()
    releaseExtra?.()
    texture?.dispose()
    if (near) for (const mat of new Set(near.children.map((item) => item.material))) mat.dispose()
  }
}
