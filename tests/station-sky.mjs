// The public UI alone should be enough to reach, retry and park on
// the glass. Also works against an explicitly selected release Worker.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', online] = process.argv.slice(2)
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/roofs/' + mode
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1280, height: 742 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('GL_INVALID')) errors.push(m.text().slice(0, 145))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname)
  })
  await p.addInitScript(muteTestPage)
  const shot = (name) => p.screenshot({ path: dir + '/station-' + name + '.jpg', quality: 91 })
  const control = (k) => p.locator('i[data-key=Key' + k + ']')
  async function hold(k) {
    if (!phone) return p.keyboard.down(k.toLowerCase())
    const { x, y, width, height } = await control(k).boundingBox()
    await p.mouse.move(x + width / 2, y + height / 2)
    await p.mouse.down()
  }
  const release = (k) => (phone ? p.mouse.up() : p.keyboard.up(k.toLowerCase()))
  const tap = (k) => (phone ? control(k).tap({ timeout: 5100 }) : p.keyboard.press(k.toLowerCase()))
  const stunt = (k) =>
    phone ? p.locator('[data-air=Key' + k + ']').tap({ timeout: 5300 }) : p.keyboard.press(k.toLowerCase())
  const ready = async () => {
    await p.waitForFunction(
      () =>
        document.querySelector('#airPanel:not([hidden]) .aNow strong')?.textContent === 'Aim for the roof',
      null,
      { timeout: 17200 },
    )
    assert.match(await p.locator('#airPanel .aRibbon b').textContent(), /Brighton Station/)
    assert(Number(await p.locator('#speed').textContent()) < 2)
  }
  await p.goto(base + '?start=jump-vault&power=low' + (phone ? '&safe=1' : '&light=sunset'), {
    waitUntil: 'domcontentloaded',
    timeout: 69000,
  })
  await p.waitForSelector('#startup', { state: 'hidden', timeout: 59000 })
  if (online) await p.waitForSelector('#online[data-live=yes]', { timeout: 13000 })
  assert(await p.evaluate(() => window.testAudioMuted))
  await ready()
  console.log('Station ready', await p.locator('script[type=module]').last().getAttribute('src'))
  await shot('start')
  for (const trick of [true, false]) {
    if (trick) await stunt('Z')
    if (trick && !phone) await p.keyboard.down('Shift')
    await hold('W')
    await p.waitForSelector('#airPanel.up', { timeout: 15700 })
    await release('W')
    if (trick && !phone) await p.keyboard.up('Shift')
    await hold('S')
    await p.waitForTimeout(phone ? 619 : 1033)
    await shot(trick ? 'roll' : 'sky')
    await p.waitForSelector('#airPanel.result', { timeout: 15700 })
    const result = await p.locator('#airPanel .aNow strong').textContent()
    const score = await p.locator('#airPanel .aNow i').textContent()
    const marks = await p.locator('#airPanel .aGoals .won').count()
    console.log(result, score, marks, 'stars')
    assert.equal(result, 'Roof to roof')
    assert.equal(marks, phone ? 2 : 3)
    if (trick) {
      await shot('landed')
      await release('S')
      await stunt('R')
      await ready()
      continue
    }
    await p.waitForFunction(() => Number(document.querySelector('#speed').textContent) < 4, null, {
      timeout: 9400,
    })
    await release('S')
    await p.waitForTimeout(365)
    assert.match(await p.locator('#location').textContent(), /Station · Roof/)
    await shot('parked')
    await tap('F')
    await p.waitForFunction(
      () => document.querySelector('#help').textContent.includes('Enter Kestrel'),
      null,
      { timeout: 7000 },
    )
    await shot('exit')
    await tap('E')
    await p.waitForTimeout(332)
    assert.match(await p.locator('#help').textContent(), /Enter Kestrel/)
    await tap('F')
    await p.waitForFunction(
      () => !document.querySelector('#help').textContent.includes('Enter Kestrel'),
      null,
      { timeout: 6000 },
    )
    assert.match(await p.locator('#location').textContent(), /Station · Roof/)
  }
  if (online) assert.equal(await p.locator('#online').getAttribute('data-live'), 'yes')
  assert.deepEqual(errors, [])
  console.log(mode, 'station launch, trick, retry, park, exit, re-enter OK')
} finally {
  await browser.close()
}
