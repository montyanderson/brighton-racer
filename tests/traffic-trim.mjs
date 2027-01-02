import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright'
import { muteTestPage } from './quiet.mjs'

// Render the whole traffic catalogue twice, with the same geometry, view
// and lighting. The reference keeps one draw per original material.
const server = await createServer({
  server: { host: '127.0.0.1', port: 4197, hmr: false },
  logLevel: 'error',
  plugins: [
    {
      name: 'original-trim',
      enforce: 'pre',
      transform(source, id) {
        if (id.endsWith('/src/car.js?original'))
          return source.replace(
            'rigidPanels(parent.children, paint)',
            'combinePanels(parent.children, false)',
          )
        if (id.endsWith('/src/trafficTrim.js')) return source + '\nexport * as T from "three"'
      },
    },
  ],
})
await server.listen()
let browser
try {
  browser = process.argv.includes('webkit')
    ? await webkit.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
  const page = await browser.newPage()
  await page.addInitScript(muteTestPage)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250))
  })
  await page.route('**/favicon.ico', (r) => r.fulfill({ status: 204 }))
  await page.goto(server.resolvedUrls.local[0] + 'asphalt.jpg')
  const stats = await page.evaluate(async () => {
    const { T } = await import('/src/trafficTrim.js')
    const packed = await import('/src/car.js')
    const original = await import('/src/car.js?original')
    const renderer = new T.WebGLRenderer()
    const w = 288,
      h = 160
    const target = new T.WebGLRenderTarget(w, h)
    target.texture.colorSpace = T.SRGBColorSpace
    renderer.setRenderTarget(target)
    const scene = new T.Scene()
    const light = new T.DirectionalLight(0xfff2eb, 3.3)
    light.position.set(8, 6, -7)
    scene.add(light, new T.HemisphereLight(0xebf8ff, 0xffe9d3, 1.7))
    scene.background = new T.Color(0x748897)
    const camera = new T.PerspectiveCamera(32, w / h, 0.1, 50)
    const pixels = [new Uint8Array(w * h * 4), new Uint8Array(w * h * 4)]
    const draws = [0, 0]
    let changed = 0,
      max = 0,
      worst
    for (const { id, type } of packed.catalogue) {
      const scale = id === -1 ? 2.1 : 1
      camera.position.set(4.6 * scale, 2.21 * scale, -4.5 * scale)
      camera.lookAt(0, 0.89 * scale, 0)
      const triangles = []
      for (const [i, model] of [original, packed].entries()) {
        const root = model.trafficCar(scene, id)
        // Submit every original part even on the longest trucks.
        root.traverse((o) => {
          o.frustumCulled = false
        })
        renderer.render(scene, camera)
        draws[i] += renderer.info.render.calls
        triangles.push(renderer.info.render.triangles)
        renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels[i])
        scene.remove(root)
      }
      if (triangles[0] !== triangles[1] || !triangles[0]) throw Error('Geometry changed ' + type)
      let count = 0
      for (let i = 0; i < pixels[0].length; i += 4) {
        for (let j = i; j < i + 3; j++) {
          if (Math.abs(pixels[0][j] - pixels[1][j]) > 2) {
            count++
            break
          }
        }
      }
      changed += count
      if (count > max) {
        max = count
        worst = type
      }
    }
    target.dispose()
    renderer.dispose()
    return { models: packed.catalogue.length, draws, changed, max, worst, pixels: w * h }
  })
  console.log('Traffic trim comparison', stats)
  assert.deepEqual(errors, [])
  assert.equal(stats.models, 130)
  assert(stats.draws[1] < 0.75 * stats.draws[0])
  // A change of material order can affect pixels on coplanar decals.
  assert(stats.changed < stats.models * stats.pixels * 0.001)
  assert(stats.max < stats.pixels * 0.01)
} finally {
  await browser?.close()
  await server.close()
}
