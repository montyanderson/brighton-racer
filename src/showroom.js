import { mobile } from './device.js'
import * as T from 'three'

// Render each card from the live model, including its paint and any dents.
export function portrait(renderer, scene, source) {
  const target = new T.WebGLRenderTarget(336, 170, { samples: mobile ? 0 : 4, colorSpace: T.SRGBColorSpace })
  const studio = new T.Scene()
  studio.environment = scene.environment
  studio.environmentIntensity = 1.12
  const key = new T.DirectionalLight(0xffebd6, 3.2)
  key.position.set(4, 5, -3)
  const rim = new T.DirectionalLight(0xc5e9ff, 4.2)
  rim.position.set(-3, 2, 2)
  const camera = new T.PerspectiveCamera(24, 336 / 170, 0.1, 42)
  camera.position.set(5.96, 2.76, -4.5)
  const bus = source.userData.type === 'bus'
  if (bus) camera.position.multiplyScalar(2.18)
  if (source.userData.spec?.bike) camera.position.multiplyScalar(0.6)
  camera.lookAt(0, bus ? 2.04 : 0.74, 0)
  const model = source.clone()
  model.visible = true
  model.children[0].visible = true
  model.position.set(0, 0, 0)
  model.rotation.set(0, 0, 0)
  studio.add(key, rim, new T.HemisphereLight(0xe7efff, 0xb9b4ae, 1.46), model)
  const out = document.createElement('canvas')
  out.className = 'portrait'
  out.width = 336
  out.height = 170
  const ctx = out.getContext('2d')
  const pixels = new Uint8Array(out.width * out.height * 4)
  const old = renderer.getClearColor(new T.Color()),
    alpha = renderer.getClearAlpha()
  renderer.setClearColor(0, 0)
  renderer.setRenderTarget(target)
  renderer.render(studio, camera)
  renderer.readRenderTargetPixels(target, 0, 0, out.width, out.height, pixels)
  renderer.setRenderTarget(null)
  renderer.setClearColor(old, alpha)
  const shot = ctx.createImageData(out.width, out.height)
  const stride = 4 * out.width
  for (let row = 0; row < out.height; row++)
    shot.data.set(pixels.subarray(row * stride, (row + 1) * stride), (out.height - row - 1) * stride)
  ctx.putImageData(shot, 0, 0)
  target.dispose()
  return out
}
