import * as T from 'three'
import develop from './photoLens.glsl?raw'

// The optional depth pass reuses the street camera's resolved depth and
// full-screen triangle pair. No second visit to all the objects in town.
// Only a desktop still with an open aperture or film needs this surface.
export function stillLens() {
  let negative, material
  const lens = {
    mm: 35,
    focus: 5,
    aperture: 0,
    exposure: 1,
    stock: 0,
    moving: false,
    develop(renderer, screen, ortho, output, source, size) {
      if (!lens.aperture && !lens.stock) {
        renderer.setRenderTarget(null)
        renderer.render(screen, ortho)
        return
      }
      if (!negative) {
        negative = new T.WebGLRenderTarget(size.x, size.y, {
          depthBuffer: false,
          colorSpace: T.SRGBColorSpace,
        })
        negative.texture.name = 'Still frame'
        material = new T.ShaderMaterial({
          depthWrite: false,
          depthTest: false,
          uniforms: {
            negative: { value: negative.texture },
            depth: source.depth,
            clip: source.clip,
            pixel: source.pixel,
            limit: { value: 0 },
            focus: { value: 0 },
            diameter: { value: 0 },
            stock: { value: 0 },
            taps: { value: 0 },
          },
          vertexShader: output.material.vertexShader,
          fragmentShader: develop,
        })
      }
      negative.setSize(size.x, size.y)
      const grade = output.material
      const u = material.uniforms
      // Thin lens. Convert the sensor blur circle to a pixel radius.
      const scale = Math.max(size.x, size.y) / 36
      const mm = lens.mm
      u.focus.value = lens.focus
      u.diameter.value = lens.aperture
        ? (scale * 0.5 * mm * mm) / (lens.aperture * Math.max(1, 1000 * lens.focus - mm))
        : 0
      u.limit.value = Math.max(4, Math.min(30, scale * 0.393))
      u.stock.value = lens.stock
      u.taps.value = lens.moving ? 13 : 64
      try {
        renderer.setRenderTarget(negative)
        renderer.render(screen, ortho)
        renderer.setRenderTarget(null)
        output.material = material
        renderer.render(screen, ortho)
      } finally {
        renderer.setRenderTarget(null)
        output.material = grade
      }
    },
    dispose() {
      negative?.dispose()
      material?.dispose()
      negative = material = null
    },
  }
  return lens
}
