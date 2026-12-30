// Use actual keyboard and touch bindings and let the live renderer draw the
// vehicles. Drive off the beach and return without teleporting to dry land.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1390, height: 769 } },
  )
  const errors = []
  await mkdir('checks/gameplay', { recursive: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 190))
  })
  await p.goto(url + '?start=sea' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 45000,
  })
  const press = (key) =>
    phone ? p.locator('[data-key="Key' + key + '"]').tap() : p.keyboard.press(key.toLowerCase())
  const play = async (id) =>
    p.evaluate(async (id) => {
      const { state } = playa
      state.coast((await import('/src/coast.js')).stops.find((s) => s[0] === id))
    }, id)
  const info = () =>
    p.evaluate(() => {
      const {
        state: { P },
        car,
        renderer,
        scene,
      } = playa
      return [
        car.spec.name,
        P.afloat,
        P.walk,
        P.heat,
        P.damage,
        P.speed,
        renderer.info.memory.geometries,
        renderer.info.memory.textures,
        scene.children.length,
        P.x,
        P.y,
        P.z,
      ]
    })
  const shot = async (id) => {
    await p.waitForTimeout(220)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-water-' + id + '.jpg', quality: 93 })
  }
  const vehicle = async (name, afloat = true) => {
    const actual = await info()
    assert.deepEqual(actual.slice(0, 5), [name, afloat, false, 0, 0], JSON.stringify(actual))
    assert.ok(actual.slice(5).every(Number.isFinite))
  }
  const name = (await info())[0]
  await p.evaluate(() => {
    const {
      frame,
      state: { keys },
    } = playa
    keys.w = keys.boost = true
    for (let i = 0; i < 402; i++) frame(0.01)
    keys.w = keys.boost = false
  })
  await vehicle(name)
  await press('E')
  await vehicle('Kite 90')
  await shot('kite')
  await press('C')
  await press('C')
  await shot('helm')
  await press('C')
  await press('E')
  await vehicle('Riptide 24')
  await shot('riptide')
  // Use the heading and speed gathered offshore, turn around and drive
  // back to the exact same section of the beach.
  const shore = await p.evaluate(() => {
    const {
      frame,
      state: { P, keys },
    } = playa
    const z = P.z
    keys.brake = true
    for (let i = 0; i < 250; i++) frame(0.01)
    keys.brake = false
    P.angle += Math.PI
    keys.w = true
    for (let i = 0; i < 1360 && P.z > 800; i++) frame(0.01)
    keys.w = false
    return [z, P.z, P.afloat]
  })
  console.log('Beach return', mode, shore)
  assert.ok(shore[0] > 824 && shore[1] <= 800 && !shore[2])
  await vehicle(name, false)
  await play('speedboat')
  await vehicle('Riptide 24')
  await press('F')
  await vehicle(name)
  await play('jet-ski')
  await press('G')
  await p.locator('#applyLook').waitFor({ state: 'visible' })
  await p.locator('#applyLook').click()
  await vehicle(name)
  await press('E')
  await press('R')
  await vehicle(name, false)
  await play('jet-ski')
  await p.waitForTimeout(750)
  const memory = []
  for (let i = 0; i < 6; i++) {
    await press('E')
    await vehicle('Riptide 24')
    await press('E')
    await vehicle(name)
    await press('E')
    await vehicle('Kite 90')
    await p.waitForTimeout(120)
    memory.push((await info()).slice(6, 9))
  }
  console.log('Rendering resources on repeated changes', memory)
  for (const [i, amount] of memory.at(-1).entries()) assert.ok(amount <= memory[2][i] + (i === 0 ? 12 : 2))
  // Check trails during an actual turn. The sample grid should remain centred
  // on the local player and carry a trace of the other boats as well.
  await p.evaluate(async () => {
    const { races } = await import('/src/rivals.js')
    playa.state.startTrial(races.find((q) => q.id === 'kite-cup'))
  })
  await p.keyboard.down('w')
  await p.waitForTimeout(2017)
  await p.keyboard.down('d')
  await p.waitForTimeout(444)
  await p.keyboard.up('d')
  await p.keyboard.up('w')
  await shot('turn')
  const bubbles = await p.evaluate(() => {
    const { scene, renderer, state } = playa
    const u = scene.children.find((o) => o.material?.uniforms?.washMap).material.uniforms
    return [
      u.washFrame.value.z,
      u.washMap.value.image.data.filter((n) => n > 9).length,
      renderer.getContext().isContextLost(),
      state.P.speed,
    ]
  })
  console.log('Wake field', bubbles)
  assert.ok(bubbles[0] > 0 && bubbles[1] > 50 && !bubbles[2] && bubbles[3] > 4)
  await press('R')
  assert.ok(await p.evaluate(() => playa.state.trial?.index === 1))
  await press('E')
  assert.ok(await p.evaluate(() => !playa.state.trial))
  await press('F')
  await vehicle(name)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
