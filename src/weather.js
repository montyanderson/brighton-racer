import { haze } from './device.js'
import * as T from 'three'
import { rand } from './art.js'
export function weather(scene, renderer, sun) {
  const layer = document.createElement('canvas')
  layer.className = 'rain'
  document.querySelector('#hud').prepend(layer)
  const g = layer.getContext('2d')
  const drops = Array.from({ length: 680 }, () => [rand(), rand(), rand()])
  const hemi = scene.children.find((o) => o.isHemisphereLight)
  let wet = false
  function change() {
    wet = !wet
    layer.hidden = !wet
    renderer.domElement.classList.toggle('wet', wet)
    sun.intensity = wet ? 0.59 : 3.18
    hemi.intensity = wet ? 1.75 : 1.36
    scene.fog.color.set(wet ? 0x9ba9b9 : 0xd0dfeb)
    scene.fog.density = wet ? Math.max(haze, 0.0072) : haze
    scene.backgroundIntensity = wet ? 0.54 : 1
    return wet
  }
  function draw(t, cockpit, speed) {
    if (!wet) return
    const w = innerWidth,
      h = innerHeight
    if (w !== layer.width || h !== layer.height) {
      layer.width = w
      layer.height = h
    }
    g.clearRect(0, 0, w, h)
    g.lineWidth = 1.24
    g.strokeStyle = '#e2f3ff61'
    g.beginPath()
    const sweep = (Math.sin(t * 4.2) * 0.5 + 0.5) * 2.34 - 1.17
    for (let [u, v, r] of drops) {
      let x = ((u + t * 0.172 * r) % 1) * w,
        y = ((v + t * (1.31 + r)) % 1) * h
      g.moveTo(x, y)
      g.lineTo(x + 3 + (x - w * 0.5) * speed * 0.00054, y + 8 + r * 17)
    }
    g.stroke()
    if (!cockpit) return
    for (let [u, v, r] of drops) {
      let x = u * w,
        y = ((v + t * r * 0.09) % 1) * h
      let diff = Math.atan2(x - w * 0.5, h * 0.87 - y) - sweep
      if (Math.abs(diff) < 0.38 && Math.hypot(x - w * 0.5, h * 0.87 - y) < h * 0.82) continue
      g.fillStyle = '#cce4ff5e'
      g.beginPath()
      g.ellipse(x, y, 1 + r * 2, 2 + r * 4, 0, 0, 6.3)
      g.fill()
    }
    g.save()
    g.translate(w * 0.5, h * 0.87)
    g.rotate(sweep)
    g.fillStyle = '#141820'
    g.fillRect(-4, -h * 0.75, 8, h * 0.75)
    g.fillRect(-9, -h * 0.84, 16, h * 0.53)
    g.restore()
  }
  return { change, draw, layer }
}
