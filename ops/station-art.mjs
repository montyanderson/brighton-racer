// Repaint Brighton Station's static surfaces offline. Keep the original
// canvas coordinates and seeds, including the UV layout of the track atlas.
// Run npm run station:art after installing Playwright Chromium.
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const folder = new URL('../src/textures/station/', import.meta.url)
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
try {
  const page = await browser.newPage()
  for (const [name, w, h = w] of [
    ['arcades', 1280, 896],
    ['flags', 512],
    ['lead', 768],
    ['pane', 768],
    ['tracks', 1024],
  ]) {
    const png = await page.evaluate(
      ({ name, w, h }) => {
        const image = document.createElement('canvas')
        image.width = w
        image.height = h
        const g = image.getContext('2d')
        if (name === 'arcades') {
          let seed = 47
          const r = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          g.fillStyle = '#ddcdb0'
          g.fillRect(0, 0, w, h)
          for (let row = 0; row < 112; row++)
            for (let i = 0; i <= 64; i++) {
              const x = i * 20 - (row % 2) * 10,
                y = row * 8
              g.fillStyle = ['#be995f', '#c5a979', '#b89b71', '#ceae78', '#b29466', '#b49568', '#ac8c61'][
                Math.floor(r() * 7)
              ]
              g.fillRect(x, y, 19, 7.4)
              g.fillStyle = '#38210832'
              g.fillRect(x, y + 6.3, 19, 1.2)
            }
          for (let i = 0; i < 12000; i++) {
            g.fillStyle = i % 2 ? '#1c151317' : '#fff6ed24'
            g.fillRect(w * r(), h * r(), r() * 3 + 0.6, r() * 1.8 + 0.5)
          }
          for (const blind of [false, true]) {
            const ox = blind ? 640 : 0
            g.save()
            g.translate(ox + 320, 0)
            // Radial voussoirs. Keep the left-hand bay glazed.
            for (let j = 0; j < 47; j++) {
              const a = Math.PI + (j * Math.PI) / 47
              const p = (r, t) => [Math.cos(t) * r, 365 + Math.sin(t) * r]
              const b = a + Math.PI / 47 - 0.004
              g.fillStyle = blind
                ? ['#aa855d', '#ceb083', '#c09d6c'][j % 3]
                : ['#9b5338', '#a45c3d', '#904932'][j % 3]
              g.beginPath()
              g.moveTo(...p(221, a))
              g.lineTo(...p(268, a))
              g.lineTo(...p(268, b))
              g.lineTo(...p(221, b))
              g.fill()
            }
            for (const d of [-1, 1])
              for (let j = 0; j < 49; j++) {
                g.fillStyle = blind ? (j % 2 ? '#ae916b' : '#cda770') : j % 2 ? '#9b5036' : '#ac6549'
                g.fillRect(d * 221, 365 + j * 8, d * 46, 7)
              }
            g.beginPath()
            g.arc(0, 365, 222, Math.PI, 2 * Math.PI)
            g.lineTo(222, 752)
            g.lineTo(-222, 752)
            g.closePath()
            g.save()
            g.clip()
            const shade = g.createLinearGradient(0, 158, 0, 752)
            if (!blind) {
              shade.addColorStop(0, '#516776')
              shade.addColorStop(0.48, '#7194a0')
              shade.addColorStop(0.6, '#30434a')
              shade.addColorStop(1, '#252e32')
              g.fillStyle = shade
              g.fillRect(-226, 134, 452, 666)
              for (let i = -4; i <= 4; i++)
                for (let j = 0; j < 9; j++) {
                  g.fillStyle = r() > 0.4 ? '#d8fcff22' : '#0b1a2e36'
                  g.fillRect(i * 54, 128 + j * 79, 54, 79)
                }
              for (let i = -4; i <= 4; i++) {
                g.fillStyle = '#112433'
                g.fillRect(i * 54 - 3, 128, 6, 650)
                g.fillRect(-222, 128 + (i + 4) * 79, 444, 6)
                g.fillStyle = '#d1d8cb'
                g.fillRect(i * 54 + 3, 128, 2, 650)
              }
              for (let x = -1; x <= 1; x++) {
                g.fillStyle = '#192933'
                g.fillRect(x * 108 - 6, 129, 12, 655)
              }
              g.fillRect(-222, 360, 450, 18)
              g.fillRect(-222, 599, 450, 13)
            } else {
              shade.addColorStop(0, '#1b0e036e')
              shade.addColorStop(1, '#5229091e')
              g.fillStyle = shade
              g.fillRect(-230, 122, 460, 676)
            }
            g.strokeStyle = '#311f1480'
            g.lineWidth = 23
            g.stroke()
            g.restore()
            g.fillStyle = '#ebd9ba'
            g.fillRect(-21, 88, 42, 74)
            g.fillRect(-277, 740, 554, 17)
            g.fillStyle = '#4c311e77'
            g.fillRect(-277, 757, 554, 15)
            const shade2 = g.createLinearGradient(0, 0, 0, h)
            shade2.addColorStop(0, '#0d0e0fa1')
            shade2.addColorStop(0.105, '#11111200')
            shade2.addColorStop(0.77, '#1c100100')
            shade2.addColorStop(1, '#160e068a')
            g.fillStyle = shade2
            g.fillRect(-320, 0, 640, h)
            g.restore()
          }
        } else if (name === 'flags') {
          let seed = 276
          const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          g.fillStyle = '#7f7e74'
          g.fillRect(0, 0, w, h)
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) {
              const x = i * 64,
                z = j * 64
              g.fillStyle = ['#bab6ab', '#c4bcae', '#bbb7ae', '#c6bfb1'][Math.floor(r() * 4)]
              g.fillRect(x, z, 63, 63)
              g.fillStyle = '#ffffff47'
              g.fillRect(x, z, 63, 0.91)
              g.fillRect(x, z, 0.97, 63)
              g.fillStyle = '#4d453f29'
              g.fillRect(x + 62, z, 1, 62)
            }
          for (let i = 0; i < 12057; i++) {
            g.fillStyle = i % 2 ? '#4b443b1c' : '#faf3df54'
            g.fillRect(w * r(), h * r(), 0.73 + r() * 1.8, 0.6 + r() * 1.51)
          }
        } else if (name === 'tracks') {
          let seed = 214
          const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          g.fillStyle = '#615951'
          g.fillRect(0, 0, 512, 1024)
          g.fillStyle = '#acaba6'
          g.fillRect(512, 0, 512, 1024)
          for (let i = 0; i < 8; i++) {
            g.fillStyle = '#696a6957'
            g.fillRect(512, 128 * i, 512, 1.5)
            g.fillRect(512 + i * 64, 0, 1.5, 1024)
            g.fillStyle = '#efece04a'
            g.fillRect(512, 128 * i + 2, 512, 1.3)
          }
          // Bake aggregate and sleepers together. Only the rail heads need to
          // project above them when viewed from the platform or through glass.
          for (let i = 0; i < 41500; i++) {
            const x = random() * 1024
            const k = x < 512 ? 7 : 2.1
            g.fillStyle =
              random() > 0.45 ? (x < 512 ? '#36302e8e' : '#574d4134') : x < 512 ? '#b4ac9e87' : '#f5e9db5c'
            g.fillRect(x, random() * 1024, 0.75 + random() * k, 0.62 + random() * k)
          }
          for (let row = 0; row < 12; row++) {
            const z = (row + 0.5) * (1024 / 12)
            g.fillStyle = '#170f0db2'
            g.fillRect(61, z - 19, 390, 42)
            g.fillStyle = row % 3 ? '#776152' : '#685543'
            g.fillRect(66, z - 17, 380, 33)
            g.fillStyle = '#a9917c'
            g.fillRect(66, z - 16, 380, 2)
            for (const x of [154, 358]) {
              g.fillStyle = '#322e27'
              g.fillRect(x - 31, z - 15, 62, 30)
              g.fillStyle = '#92887d'
              for (const d of [-20, 20]) g.fillRect(x + d - 4, z - 5, 8, 10)
            }
          }
          for (const x of [142, 346]) {
            g.fillStyle = '#120f0d8c'
            g.fillRect(x - 14, 0, 45, 1024)
          }
          g.fillStyle = '#656568'
          g.fillRect(768, 0, 256, 1024)
          g.fillStyle = '#c7c3bc'
          g.fillRect(772, 0, 206, 1024)
          g.fillStyle = '#f2d271'
          g.fillRect(891, 0, 50, 1024)
          for (let j = 0; j < 128; j++) {
            if (j % 8 === 0) {
              g.fillStyle = '#756e66'
              g.fillRect(768, j * 8, 216, 1.7)
            }
            for (let k = 0; k < 6; k++) {
              const x = 789 + k * 12,
                y = j * 8
              g.fillStyle = '#938d86'
              g.fillRect(x - 2, y - 2, 5.5, 6)
              g.fillStyle = '#eddfc5'
              g.fillRect(x - 2, y - 2, 5, 3)
            }
          }
        } else {
          const glass = name === 'pane'
          let seed = 438
          const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          g.fillStyle = glass ? '#a5bec5' : '#8c9095'
          g.fillRect(0, 0, w, h)
          // The long panes run down the slope. Their putty seams, fastening
          // bars, water marks and weathered rail beds are baked into one map.
          const pitch = glass ? 96 : 128
          for (let i = 0; i < 768; i += pitch) {
            for (let j = 0; j < h; j += 384) {
              const light = r()
              g.fillStyle = glass
                ? light > 0.48
                  ? '#70a4b547'
                  : '#d7eeef6e'
                : light > 0.5
                  ? '#49423522'
                  : '#f4ebcd2c'
              g.fillRect(i, j, pitch, 384)
              if (glass) {
                g.fillStyle = '#21353f50'
                g.fillRect(i, j, pitch, 12)
                g.fillStyle = '#283a42'
                g.fillRect(i, j, pitch, 4)
                g.fillStyle = '#fffdf1'
                g.fillRect(i, j + 4, pitch, 1.5)
              }
              for (let k = 0; k < 85; k++) {
                g.fillStyle = r() > 0.5 ? '#49382911' : '#ebedeb11'
                g.fillRect(i + r() * pitch, j + r() * 375, 1 + r() * 3, 14 + r() * 127)
              }
            }
            g.fillStyle = '#18202655'
            g.fillRect(i, 0, glass ? 11 : 15, h)
            g.fillStyle = glass ? '#222d34' : '#53555a'
            g.fillRect(i, 0, glass ? 5 : 9, h)
            g.fillStyle = '#efeae0'
            g.fillRect(i + 4, 0, 2, h)
            if (!glass)
              for (let j = 0; j < h; j += 57) {
                g.fillStyle = '#363938'
                g.fillRect(i + 13, j, 5, 5)
                g.fillStyle = '#bebdb1'
                g.fillRect(i + 13, j, 5, 2)
              }
          }
          for (let k = 0; k < 26870; k++) {
            g.fillStyle = k % 3 ? '#170f091b' : '#ffffdf57'
            g.fillRect(w * r(), h * r(), r() * 2 + 0.6, r() * 2 + 0.7)
          }
        }
        return image.toDataURL().split(',')[1]
      },
      { name, w, h },
    )
    for (const [suffix, scale] of [
      ['', 1],
      ['-small', 0.425],
      ['-safe', 0.28],
    ]) {
      const file = new URL(name + suffix + '.jpg', folder)
      const { width, size: bytes } = await sharp(Buffer.from(png, 'base64'))
        .resize(Math.floor(w * scale), Math.floor(h * scale), { fit: 'fill' })
        .jpeg({
          quality: name === 'arcades' ? 92 : name === 'tracks' ? 94 : 96,
          mozjpeg: true,
          chromaSubsampling: '4:4:4',
        })
        .toFile(fileURLToPath(file))
      console.log(name + suffix, width, Math.ceil(bytes / 1024) + ' KiB')
    }
  }
} finally {
  await browser.close()
}
