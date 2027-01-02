import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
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
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'wide' ? { width: 844, height: 390 } : { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1368, height: 780 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 140))
  })
  const load = () =>
    p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 60000,
    })
  await p.goto(base + '?start=pitch' + (mode === 'safe' ? '&safe=1' : ''))
  await load()
  const shot = async (name) => {
    await p.waitForTimeout(230)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-fleet-' + name + '.jpg', quality: 92 })
  }
  const open = async () => {
    await p.click('#openGarage')
    await p.waitForSelector('#garage[open]')
  }
  const selected = () => p.evaluate(() => playa.car.root.userData.type)
  await open()
  await p.click('#previousCar')
  await shot('bus')
  await p.click('#dismiss')
  assert.equal(await selected(), 'gt')
  await open()
  const types = await p.locator('#modelList option').evaluateAll((o) => o.map((e) => e.value))
  assert.equal(types.length, 128)
  await p.click('#nextCar')
  await p.click('[data-field="paint"] [aria-label="Cobalt"]')
  await p.click('#nextCar')
  await p.click('#previousCar')
  assert.equal(await p.getAttribute('[aria-label="Cobalt"]', 'aria-pressed'), 'true')
  const memory = []
  for (let i = 0; i < 2; i++) {
    for (const type of types) {
      await p.selectOption('#modelList', type)
      await p.evaluate(() => new Promise(requestAnimationFrame))
      if (!i && !phone) await shot(type)
      assert.equal(await selected(), 'gt')
    }
    memory.push(await p.evaluate(() => ({ ...playa.renderer.info.memory })))
  }
  console.log(mode, types.length, 'vehicles', memory)
  assert.ok(memory[1].geometries <= memory[0].geometries + 3)
  await p.selectOption('#modelList', 'camper')
  await shot('camper')
  await p.click('#applyLook')
  assert.equal(await selected(), 'camper')
  await p.keyboard.down('w')
  await p.waitForTimeout(900)
  await p.keyboard.up('w')
  await shot('drive')
  assert.ok(await p.evaluate(() => playa.state.P.speed > 2 && playa.state.P.heat === 0))
  await p.reload()
  await load()
  assert.equal(await selected(), 'camper')
  for (const type of [
    'bus',
    'meridian',
    'arrow',
    'whippet',
    'dixon',
    'pantech',
    'lookout',
    'giro',
    'fuse',
    'kite',
    'anvil',
    'sandcat',
    'cavalier',
    'brook',
    'broom',
    'hopper',
    'pulse',
    'brunswick',
    'rocket',
    'shingle',
    'unit',
    'response',
    'pursuit',
    'medic',
    'regent',
    'forge',
    'manta',
    'sakura',
    'skiff',
    'pilot',
    'nightjar',
    'tender',
    'breaker',
    'minibus',
    'float',
    'voyager',
    'retro',
    'truck',
    'electric',
    'heron',
    'halcyon',
    'buggy',
    'comet',
    'roadster',
    'gt',
  ]) {
    await open()
    await p.selectOption('#modelList', type)
    await p.click('#applyLook')
    assert.equal(await selected(), type)
    if (
      [
        'tender',
        'breaker',
        'minibus',
        'float',
        'voyager',
        'unit',
        'response',
        'pursuit',
        'medic',
        'regent',
        'forge',
        'manta',
        'sakura',
        'broom',
        'hopper',
        'brunswick',
        'pulse',
      ].includes(type)
    )
      await shot('chase-' + type)
    if (type === 'voyager') {
      for (const mode of [1, 2, 3, 0]) {
        await p.keyboard.press('c')
        await shot('voyager-' + mode)
        assert.equal(await p.evaluate(() => playa.state.P.mode), mode)
      }
    }
    if (
      [
        'roadster',
        'arrow',
        'dixon',
        'lookout',
        'fuse',
        'kite',
        'anvil',
        'sandcat',
        'cavalier',
        'brook',
        'comet',
        'heron',
        'halcyon',
        'buggy',
        'rocket',
        'shingle',
        'skiff',
        'pilot',
        'nightjar',
      ].includes(type)
    ) {
      await shot(type + '-seated')
      assert.ok(await p.evaluate(() => playa.car.root.getObjectByName('Seated driver')?.visible))
      await p.keyboard.press('c')
      await shot(type + '-seated-wide')
      await p.keyboard.press('c')
      await shot(type + '-seated-front')
      await p.keyboard.press('c')
    }
    assert.ok(
      await p.evaluate(
        () =>
          !!playa.car.root.parent &&
          !!playa.car.shadowMesh.parent &&
          !playa.renderer.getContext().isContextLost(),
      ),
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
