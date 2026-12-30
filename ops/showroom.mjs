// Rebuild the contact sheets after changing geometry or reordering the catalogue.
// One existing, detached Three.js turntable is reused for all the thumbnails.
// Public games download a single image when the player opens the vehicle grid.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import sharp from 'sharp'

const server = await createServer({
  server: { host: '127.0.0.1', port: 4196, hmr: false },
  logLevel: 'error',
})
await server.listen()
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      '--mute-audio',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
      '--enable-unsafe-swiftshader',
    ],
  })
  const width = 768,
    height = 544,
    tileHeight = 176
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  await page.goto(server.resolvedUrls.local[0] + 'asphalt.jpg')
  const length = await page.evaluate(async () => {
    const { WebGLRenderer, Group } = await import('/node_modules/three/build/three.module.js')
    const { trafficCar, catalogue } = await import('/src/car.js')
    const { studio } = await import('/src/studio.js')
    const { restoreLook } = await import('/src/finish.js')
    const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(innerWidth, innerHeight)
    const stage = renderer.domElement
    document.body.style = 'margin:0;padding:0'
    document.body.replaceChildren(stage)
    const turn = studio(renderer, stage)
    window.still = (i) => {
      const car = restoreLook(trafficCar(new Group(), catalogue[i].id, false, true))
      turn.load(car)
      turn.draw(100)
      const picture = stage.toDataURL()
      turn.unload()
      car.dispose()
      if (renderer.getContext().isContextLost()) throw Error('WebGL context lost')
      return picture
    }
    return catalogue.length
  })
  const columns = 8,
    rows = Math.ceil(length / columns)
  const sheet = []
  for (let i = 0; i < length; i++) {
    const s = await page.evaluate((i) => window.still(i), i)
    const input = await sharp(Buffer.from(s.split(',')[1], 'base64'))
      .extract({ width, height: 444, left: 0, top: 70 })
      .resize(304, tileHeight)
      .removeAlpha()
      .png()
      .toBuffer()
    sheet.push({ input, left: (i % columns) * 304, top: Math.floor(i / columns) * tileHeight })
  }
  const pixels = await sharp({
    create: { width: columns * 304, height: rows * tileHeight, channels: 3, background: '#d8dfe3' },
  })
    .composite(sheet)
    .png()
    .toBuffer()
  for (const [file, scale] of [
    ['showroom', 304],
    ['showroom-small', 190],
  ]) {
    const r = await sharp(pixels)
      .resize(columns * scale, (rows * scale * tileHeight) / 304)
      .jpeg({ quality: 89, mozjpeg: true })
      .toFile('src/' + file + '.jpg')
    console.log(file, length, 'vehicles', r.width, r.height, r.size)
  }
} finally {
  await browser?.close()
  await server.close()
}
