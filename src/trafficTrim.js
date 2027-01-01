import { FrontSide, MeshStandardMaterial, MeshBasicMaterial } from 'three'
import { combinePanels } from './bodyGeometry.js'

// Rigid fixtures share a single colour and shadow draw per lighting model.
// One byte per vertex selects the original linear RGB and PBR finish. Keep
// all editable paint, glass, alloys, and textured plates independent.
const limit = 16
function palette(parts, lit) {
  const material = lit ? new MeshStandardMaterial() : new MeshBasicMaterial()
  const colour = new Float32Array(limit * 3)
  const finish = new Float32Array(limit * 2)
  parts.forEach((m, i) => {
    m.color.toArray(colour, i * 3)
    if (lit) {
      finish[i * 2] = m.roughness
      finish[i * 2 + 1] = m.metalness
    }
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.trimColour = { value: colour }
    if (lit) shader.uniforms.trimFinish = { value: finish }
    const vary = 'varying vec3 vTrim;\n' + (lit ? 'varying vec2 vFinish;\n' : '')
    shader.vertexShader =
      vary + `attribute float trimIndex;\nuniform vec3 trimColour[${limit}];\n` +
      (lit ? `uniform vec2 trimFinish[${limit}];\n` : '') +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vTrim = trimColour[int(trimIndex)];\n' +
          (lit ? 'vFinish = trimFinish[int(trimIndex)];\n' : ''),
      )
    shader.fragmentShader = vary +
      shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vTrim;')
    if (lit) shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;')
  }
  material.trim = parts
  return material
}

export const trimShaders = [palette([], true), palette([], false)]

function shared(m, paint) {
  return m !== paint && !m.userData.coat && m.side === FrontSide && m.opacity === 1 &&
    !m.transparent && !m.map && !m.vertexColors &&
    (m.isMeshBasicMaterial || (m.type === 'MeshStandardMaterial' && !m.emissive.getHex()))
}

export function rigidPanels(parts, paint) {
  const lit = new Set(), flat = new Set()
  for (const { material: m } of parts)
    if (shared(m, paint)) (m.isMeshBasicMaterial ? flat : lit).add(m)
  const batches = new Map()
  for (const set of [lit, flat]) {
    if (set.size < 2 || set.size > limit) continue
    const material = palette([...set], set === lit)
    for (const m of set) batches.set(m, material)
  }
  return combinePanels(parts, false, batches)
}
