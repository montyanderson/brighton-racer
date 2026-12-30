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

// The directory can list the entire fleet. Waiting for the GPU to read
// back every car before opening the map used to stall the menu. Only
// paint cards in view, with at most one readback per frame.
export function visiblePortraits(list, state) {
  const pending = new Set()
  const cars = new WeakMap()
  let frame = 0
  function paint() {
    frame = 0
    if (!state.paused || state.garage || !pending.size) return
    const button = pending.values().next().value
    pending.delete(button)
    if (button.isConnected) button.append(state.portrait(cars.get(button)))
    if (pending.size) frame = requestAnimationFrame(paint)
  }
  const observer = new window.IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && !target.querySelector('canvas')) pending.add(target)
        else if (!isIntersecting) {
          pending.delete(target)
          target.querySelector('canvas')?.remove()
        }
      }
      if (!frame && pending.size) frame = requestAnimationFrame(paint)
    },
    { root: list, rootMargin: '96px 0px' },
  )
  return {
    add(button, car) {
      cars.set(button, car)
      observer.observe(button)
    },
    stop() {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
      pending.clear()
      list.querySelectorAll('canvas.portrait').forEach((c) => c.remove())
    },
  }
}
