import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'

export async function flightTest(start, tag, check) {
  const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
  assert.equal(new URL(base).hostname, '127.0.0.1')
  await mkdir('checks/gameplay', { recursive: true })
  const phone = mode !== 'desktop'
  const browser = phone
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
      })
  try {
    const p = await browser.newPage(
      phone
        ? {
            ...devices['iPhone 13'],
            viewport: { width: 390, height: 844 },
            deviceScaleFactor: 1,
          }
        : { viewport: { width: 1280, height: 720 } },
    )
    await p.addInitScript(muteTestPage)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 130))
    })
    await p.goto(base + '?start=' + start + (phone ? '&safe=1' : '&power=low'))
    await p.waitForFunction(
      () => window.playa?.state.ride?.flight?.p.plane && document.querySelector('#startup').hidden,
      null,
      { timeout: 35000 },
    )
    const press = (k) =>
      phone ? p.locator('#touch [data-key="Key' + k.toUpperCase() + '"]').tap() : p.keyboard.press(k)
    const shot = async (s) => {
      await p.waitForTimeout(310)
      assert.deepEqual(errors, [])
      await p.screenshot({ path: 'checks/gameplay/' + mode + '-' + tag + '-' + s + '.jpg', quality: 92 })
    }
    const validate = () =>
      p.evaluate(() => {
        const rect = (id) => document.querySelector(id).getBoundingClientRect()
        const ids = [
          '#brand',
          '#online',
          '.top',
          '#help',
          '#flight .fPlate',
          '#flight .fRead',
          '#location',
          '#mini',
        ]
        const clashes = []
        for (let i = 0; i < ids.length; i++) {
          if (!document.querySelector(ids[i])) continue
          const r = rect(ids[i])
          if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) clashes.push(ids[i])
          for (let j = i + 1; j < ids.length; j++) {
            if (!document.querySelector(ids[j])) continue
            const b = rect(ids[j])
            if (
              Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 &&
              Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1
            )
              clashes.push([ids[i], ids[j]])
          }
        }
        return clashes
      })
    await check({ p, phone, mode, press, shot, validate, errors })
  } finally {
    await browser.close()
  }
}
