// A moving orthographic map under the aerial LOD. The image is generated
// from our roads, footprints, vegetation and heights in ops/land_cover.py.
// Asset imports below resolve to URLs. No image downloads at street level.
import * as T from 'three'
import { mobile, safe } from './device.js'
const tiles = import.meta.glob('./cover/*.jpg', { eager: true, query: '?url', import: 'default' })
const pixels = safe ? 768 : mobile ? 1024 : 2048
const step = safe ? 224 : mobile ? 320 : 624
const span = step * 8
const tile = 3072
const coverMap = { value: null },
  coverBox = { value: new T.Vector4() }
let next,
  showing,
  loading = false
const sources = new Map()
function data(url) {
  const hit = sources.get(url)
  if (hit) {
    sources.delete(url)
    sources.set(url, hit)
    return hit
  }
  const req = fetch(url, { signal: window.AbortSignal?.timeout?.(12500) }).then((r) => {
    if (!r.ok) throw Error('Missing ground tile')
    return r.blob()
  })
  sources.set(url, req)
  if (sources.size > (mobile ? 4 : 10)) sources.delete(sources.keys().next().value)
  return req.catch((e) => {
    sources.delete(url)
    throw e
  })
}
async function paint(box) {
  loading = true
  const { x, z } = box
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pixels
  const g = canvas.getContext('2d')
  const rows = []
  // Snap all tile boundaries relative to the same pixel centre. Fetch
  // compressed bytes concurrently but decode and discard one at a time.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const u = -8600 + i * tile - x,
        v = -7840 + j * tile - z
      if (u >= span || v >= span || u + tile <= 0 || v + tile <= 0) continue
      const url = tiles['./cover/' + (mobile ? 'm' : '') + i + '-' + j + '.jpg']
      if (url) rows.push([u, v, data(url).catch(() => null)])
    }
  const px = (q) => Math.round((q * pixels) / span)
  let incomplete = false
  try {
    for (const [u, v, job] of rows) {
      const blob = await job
      if (next !== box) return
      if (!blob) {
        incomplete = true
        continue
      }
      const image = await window.createImageBitmap(blob)
      g.drawImage(image, px(u), px(v), px(u + tile) - px(u), px(v + tile) - px(v))
      image.close()
    }
    if (next !== box) return
    const tex = coverMap.value ?? new T.CanvasTexture(canvas)
    tex.image = canvas
    tex.colorSpace = T.SRGBColorSpace
    tex.flipY = false
    tex.needsUpdate = true
    coverMap.value = tex
    coverBox.value.set(x, z, span, 1)
    showing = box
    if (incomplete && box.tries < 3) {
      box.tries++
      setTimeout(() => {
        if (next === box && !loading) paint(box)
      }, 2600 * box.tries)
    }
  } catch {
    // An interrupted request or unsupported image decoder must never
    // interrupt flight. The normal terrain remains in place underneath.
    if (next === box) showing = box
  } finally {
    loading = false
    if (next && next !== showing) paint(next)
  }
}
export function updateCover(p) {
  if (!p.flying) {
    if (!next) return
    next = showing = null
    sources.clear()
    coverBox.value.w = 0
    coverMap.value?.dispose()
    coverMap.value = null
    return
  }
  if (next && Math.abs(p.x - next.x - span * 0.5) < step && Math.abs(p.z - next.z - span * 0.5) < step) return
  next = {
    tries: 0,
    x: Math.round(p.x / step) * step - span * 0.5,
    z: Math.round(p.z / step) * step - span * 0.5,
  }
  if (!loading) paint(next)
}
// Call after illuminated(), which supplies the actual world position. Mix
// before lighting so the map follows weather, headlamps and the time of day.
export function groundCover(m, strength = 1) {
  const setup = m.onBeforeCompile,
    key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-ground-' + strength
  m.onBeforeCompile = function (shader, ...args) {
    setup.call(this, shader, ...args)
    Object.assign(shader.uniforms, { coverBox, coverMap })
    shader.fragmentShader =
      'uniform vec4 coverBox;uniform sampler2D coverMap;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          'if(coverBox.w>0.){\n' +
          ' vec2 atGround=(litPosition.xz-coverBox.xy)/coverBox.z;\n' +
          ' vec2 edgeGround=abs(atGround-.5);\n' +
          ' float withinCover=1.-smoothstep(.465,.5,max(edgeGround.x,edgeGround.y));\n' +
          ' float aerial=smoothstep(31.,154.,length(litPosition-cameraPosition));\n' +
          ' vec4 land=texture2D(coverMap,atGround);\n' +
          ' diffuseColor.rgb=mix(diffuseColor.rgb,land.rgb*(1.-.28*wetSky),land.a*withinCover*aerial*' +
          strength.toFixed(3) +
          ');\n' +
          '}\n',
      )
  }
  return m
}
