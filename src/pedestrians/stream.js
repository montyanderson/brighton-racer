import * as T from 'three'
import { bind } from './pattern.js'
import { accessory } from './carry.js'
import { figure } from './figure.js'
import { cuts, apron } from './wardrobe.js'

// A row holds the 13 current joint transforms (3 texels per affine
// transform) and 24 RGB swatches. Instanced geometry only needs the row
// number. Shadows, mirrors, moving views and photos share this same pose.
const width = 64,
  start = 40
const distant = [0, 1, 2, 3, 8, 2, 0, 2, 8, 3, 2, 3, 2]
const header = `
  uniform highp sampler2D wardrobe;
  attribute float walker;
  attribute vec4 cut;
  vec4 entry(int col){return texelFetch(wardrobe,ivec2(col,int(walker+.5)),0);}
  mat4 joint(float b){
    int k=int(b)*3;
    return transpose(mat4(entry(k),entry(k+1),entry(k+2),vec4(0.,0.,0.,1.)));
  }
`
const begin = `
  mat4 pose=joint(cut.x);
  if(cut.z>0.0){
    float influence=cut.z/255.0;
    pose=pose*(1.0-influence)+joint(cut.y)*influence;
  }
`
function motion(material, uniform) {
  const previous = material.onBeforeCompile
  const key = material.customProgramCacheKey() + '-street-person-1'
  material.customProgramCacheKey = () => key
  material.onBeforeCompile = function (shader, ...rest) {
    previous.call(this, shader, ...rest)
    shader.uniforms.wardrobe = uniform
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + header)
      .replace('void main() {', 'void main() {\n' + begin)
      .replace(
        '#include <color_vertex>',
        '#include <color_vertex>\n vColor.rgb *= 2.0*entry(40+int(mod(cut.w,32.))).rgb;',
      )
      .replace(
        '#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\n objectNormal=mat3(pose)*objectNormal;',
      )
      .replace(
        '#include <begin_vertex>',
        `
         vec3 localPose=position;
         if(cut.x==2.){
            vec3 face=entry(39).xyz;
            float fromJaw=localPose.y-.547;
            localPose.x*=1.+face.y*(1.-smoothstep(.035,.115,fromJaw));
            if(cut.w>=32.) localPose.y=mix(localPose.y,.678,face.x);
            if(abs(fromJaw-.054)<.018 && localPose.z<-.09)
               localPose.y+=face.z*smoothstep(.005,.027,abs(localPose.x));
         }
         vec3 transformed = (pose*vec4(localPose,1.0)).xyz;
       `,
      )
  }
  return material
}

// Cut the street wardrobe once before driving. Other rooms reuse the
// packed pattern but own their instance counts, GPU buffers and lifetimes.
const patterns = new Map()
function template(index, lod) {
  const id = lod * 32 + index
  if (!patterns.has(id)) patterns.set(id, index >= 16 ? accessory(index - 16, lod) : figure(index, lod))
  return patterns.get(id)
}
function stitch(src) {
  const g = new T.InstancedBufferGeometry()
  g.name = src.name
  g.instanceCount = 0
  g.setIndex(new T.BufferAttribute(src.index.array, 1))
  for (const [name, a] of Object.entries(src.attributes)) {
    const attribute = a.isFloat16BufferAttribute
      ? a.clone()
      : new T.BufferAttribute(a.array, a.itemSize, a.normalized)
    g.setAttribute(name, attribute)
  }
  g.boundingSphere = src.boundingSphere
  g.boundingBox = src.boundingBox
  return g
}
export function streamPeople(scene, { mobile = false, safe = false, preload = false, light } = {}) {
  if (preload) {
    for (const i of new Set(distant)) template(i, 2)
    for (const i of cuts.keys()) {
      template(i, 1)
      template(i, 0)
    }
  }
  const uniform = { value: null }
  const material = motion(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.832, metalness: 0.017 }),
    uniform,
  )
  // Outdoor figures share the lamp field and receive passing headlight
  // beams. Indoor counter staff use the room's own lighting.
  if (light) light(material)
  const depth = motion(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), uniform)
  material.shadowSide = T.FrontSide
  material.name = 'Street clothing'
  const groups = new Map()
  let capacity = 0,
    data,
    used = 0
  const counts = [0, 0, 0]
  function rows(g) {
    const a = new T.InstancedBufferAttribute(new Float32Array(capacity), 1)
    a.setUsage(T.DynamicDrawUsage)
    if (g.attributes.walker) a.array.set(g.attributes.walker.array)
    g.setAttribute('walker', a)
  }
  function allocate(n) {
    capacity = n
    const next = new Float32Array(width * n * 4)
    if (data) next.set(data)
    data = next
    uniform.value?.dispose()
    uniform.value = new T.DataTexture(data, width, n, T.RGBAFormat, T.FloatType)
    uniform.value.name = 'Walker poses'
    uniform.value.needsUpdate = true
    // Only needed when the visible population exceeds the previous peak.
    for (const group of groups.values()) {
      group.geometry.dispose()
      rows(group.geometry)
    }
  }
  allocate(safe ? 64 : mobile ? 112 : 144)
  function batch(index, lod) {
    const key = lod * 32 + index
    let group = groups.get(key)
    if (!group) {
      const g = stitch(template(index, lod))
      rows(g)
      group = new T.Mesh(g, material)
      group.name = 'Walkers · ' + g.name
      group.userData.crowd = index >= 16 ? 'prop' : index >= apron ? 'staff' : 'walker'
      group.customDepthMaterial = depth
      group.frustumCulled = false
      // The sun atlas spans 46 metres each side. Distant silhouettes
      // already have ground-contact shading and lie outside that budget.
      group.castShadow = lod < 2
      group.receiveShadow = true
      scene.add(group)
      groups.set(key, group)
    }
    return group.geometry
  }
  function startFrame() {
    used = 0
    counts.fill(0)
    for (const { geometry } of groups.values()) geometry.instanceCount = 0
  }
  function add(person, distance, joints = person.joints) {
    const outfit = person.outfit
    const close = mobile ? (safe ? 7 : 10) : 15
    const range = mobile ? (safe ? 21 : 32) : 42
    const prev = person.lod
    const lod = (person.lod =
      distance < close + (prev === 0 ? 1.6 : 0) ? 0 : distance < range + (prev === 1 ? 4 : 0) ? 1 : 2)
    counts[lod]++
    // Keep distinctive coats, backpacks, shorts, colours and body
    // proportions of each walker all the way to the fog limit.
    if (used >= capacity) allocate(2 * capacity)
    const g = batch(lod === 2 ? distant[outfit.index] : outfit.index, lod)
    g.attributes.walker.array[g.instanceCount++] = used
    const item = person.carry
    if (item && distance < (item === 1 ? 125 : item === 2 ? range + 12 : close + 6)) {
      const prop = batch(16 + item, distance < close + 3 ? 0 : 1)
      prop.attributes.walker.array[prop.instanceCount++] = used
    }
    const row = used++ * width * 4
    let off = row
    for (let i = 0; i < bind.length; i++) {
      const e = joints[i].matrixWorld.elements
      const b = bind[i]
      for (let j = 0; j < 3; j++) {
        data[off++] = e[j]
        data[off++] = e[4 + j]
        data[off++] = e[8 + j]
        data[off++] = e[12 + j] - e[j] * b[0] - e[j + 4] * b[1] - e[j + 8] * b[2]
      }
    }
    data[off++] = outfit.blink
    data[off++] = outfit.jaw
    data[off++] = outfit.smile
    data.set(outfit.palette, row + start * 4)
  }
  function finish() {
    if (used) uniform.value.needsUpdate = true
    for (const group of groups.values()) {
      const g = group.geometry
      group.visible = g.instanceCount > 0
      if (group.visible) g.attributes.walker.needsUpdate = true
    }
  }
  function dispose() {
    for (const group of groups.values()) {
      group.removeFromParent()
      group.geometry.dispose()
    }
    groups.clear()
    material.dispose()
    depth.dispose()
    uniform.value.dispose()
  }
  return {
    start: startFrame,
    add,
    finish,
    dispose,
    counts,
    get size() {
      return groups.size
    },
  }
}
