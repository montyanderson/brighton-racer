import assert from 'node:assert/strict'
const { chromium, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, tag, scenario] = process.argv.slice(2)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const errors = []
async function join(start) {
  const p = await browser.newPage({
    ...devices['iPhone 13'],
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1,
  })
  p.on('response', (r) => {
    if (r.status() >= 400) console.log('HTTP error', r.status(), new URL(r.url()).pathname)
  })
  p.on('pageerror', (e) => {
    console.log(e.stack.slice(0, 420))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error')
      console.log('console', m.text().slice(0, 130), m.location().url?.split('?')[0].split('/').pop())
  })
  const moves = new Map()
  p.hits = []
  p.on('websocket', (ws) => {
    ws.on('framereceived', ({ payload }) => {
      const [op, id, pos] = JSON.parse(payload)
      if (op === 'hello') {
        p.id = id
        moves.clear()
        for (const [key, value] of pos) if (value) moves.set(key, value)
      }
      if (op === 'move') moves.set(id, pos)
      if (op === 'hit') p.hits.push([id, pos])
      if (op === 'left') moves.delete(id)
    })
  })
  p.moves = moves
  await p.goto(start ? new URL('?start=' + start, base).href : base, { timeout: 45000 })
  await p.waitForSelector('#online[data-live="yes"]', { timeout: 30000 })
  await p.waitForSelector('#startup', { state: 'hidden' })
  return p
}
async function wait(condition) {
  for (let i = 0; i < 125; i++) {
    if (errors.length) throw Error(errors[0])
    if (condition()) return
    await new Promise((r) => setTimeout(r, 100))
  }
  throw Error('Timed out: ' + String(condition))
}
async function impact(a, b) {
  const [x, , z, angle] = b.moves.get(a.id)
  const [X, , Z] = a.moves.get(b.id)
  console.log('Car positions', [x, z], [X, Z])
  for (const [id, pos] of a.moves) {
    if (id !== b.id && Math.hypot(pos[0] - x, pos[2] - z) < 45) throw Error('Test lane occupied')
  }
  assert.ok((X - x) * Math.sin(angle) - (Z - z) * Math.cos(angle) > 5)
  assert.ok(Math.abs((X - x) * Math.cos(angle) + (Z - z) * Math.sin(angle)) < 1.9)
  await a.keyboard.down('w')
  await wait(() => a.hits.some(([id]) => id === b.id) && b.hits.some(([id]) => id === a.id))
  await a.keyboard.up('w')
  const kick = b.hits.find(([id]) => id === a.id)[1]
  assert.ok(kick[6] > 2)
  const moved = () => {
    const [tx, , tz] = a.moves.get(b.id)
    return (tx - X) * kick[4] + (tz - Z) * kick[5]
  }
  await wait(() => moved() > 2)
  await a.waitForTimeout(600)
  assert.ok(moved() > 2)
  const [ax, , az] = b.moves.get(a.id)
  const [bx, , bz] = a.moves.get(b.id)
  assert.ok((bx - ax) * kick[4] + (bz - az) * kick[5] > 3.8)
  console.log(
    'Stationary driver displaced',
    moved().toFixed(2),
    'metres. Impacts',
    a.hits.length,
    b.hits.length,
  )
  await a.screenshot({ path: 'checks/' + tag + '-impact.jpg' })
  assert.deepEqual(errors, [])
}
try {
  const marine = scenario === 'boats'
  const bikes = scenario === 'bikes'
  const a = await join(marine ? 'slalom' : bikes ? 'bike' : null)
  const b = await join(marine ? 'jet-ski' : bikes ? 'bike' : null)
  await wait(() => a.moves.has(b.id) && b.moves.has(a.id))
  console.log('Both connected')
  if (bikes) {
    const pose = () => a.moves.get(b.id)
    assert.equal(pose()[6], 18)
    await b.keyboard.down('w')
    await b.keyboard.down('Shift')
    await wait(() => pose()[4] > 0.45)
    await a.screenshot({ path: 'checks/' + tag + '-remote-wheelie.jpg' })
    await b.keyboard.up('Shift')
    await b.keyboard.down('d')
    await wait(() => pose()[5] < -0.27)
    await b.keyboard.up('d')
    await b.keyboard.up('w')
    await b.keyboard.press('r')
    await wait(() => Math.abs(pose()[5]) < 0.15)
    await b.locator('#openGarage').tap()
    await b.locator('#modelList').selectOption('piccolo')
    await b.locator('#applyLook').tap()
    await wait(() => pose()[6] === 37)
    await b.keyboard.press('f')
    await wait(() => pose()[6] === -2)
    await b.keyboard.press('f')
    await wait(() => pose()[6] === 37)
    assert.deepEqual(errors, [])
    console.log('Remote wheelie, corner lean, scooter change, dismount and ride passed')
  } else if (scenario === 'garage') {
    await b.locator('#openGarage').tap()
    await b.locator('[data-field=paint] button[aria-label=Lagoon]').tap()
    await b.locator('[data-field=stripe] button[aria-label=White]').tap()
    await b.locator('[data-field=rim] button[aria-label=Gold]').tap()
    await a.waitForTimeout(400)
    assert(!a.moves.get(b.id)[7])
    await b.locator('#applyLook').tap()
    const code = (0x36dbbf + 1) * 240 + 3 * 16 + 1
    await wait(() => a.moves.get(b.id)?.[7] === code)
    assert(!b.moves.get(a.id)[7])
    await a.waitForTimeout(820)
    await a.screenshot({ path: 'checks/' + tag + '-paint.jpg' })
    await b.locator('#openGarage').tap()
    await b.locator('#factory').tap()
    await b.locator('#applyLook').tap()
    await wait(() => !a.moves.get(b.id)?.[7])
    console.log('Private preview, shared finish and reset passed')
    for (const [type, id] of [
      ['osprey', 43],
      ['rocket', 59],
      ['breaker', 58],
      ['voyager', 63],
      ['shingle', 64],
      ['unit', 65],
      ['response', 66],
      ['pursuit', 67],
      ['medic', 68],
      ['regent', 69],
      ['forge', 70],
      ['manta', 71],
      ['sakura', 72],
      ['tempest', 73],
      ['cavalier', 81],
      ['rank', 90],
      ['broom', 96],
      ['hopper', 97],
      ['fuse', 100],
      ['meridian', 101],
      ['dixon', 106],
      ['giro', 112],
      ['whippet', 113],
      ['lookout', 115],
      ['pantech', 116],
      ['adur', 117],
      ['fulmar', 121],
      ['dodger', 126],
      ['southdown', 127],
      ['skipper', 128],
      ['pelican', 129],
      ['longshore', 130],
      ['gt', 40],
    ]) {
      await b.locator('#openGarage').tap()
      await b.locator('#modelList').selectOption(type)
      await b.locator('#applyLook').tap()
      await wait(() => a.moves.get(b.id)?.[6] === id)
      if (id === 129 || id === 130) {
        await b.locator('#loading button').tap()
        await wait(() => a.moves.get(b.id)?.[8] > 0.5)
        await b.locator('#loading button').tap()
        await wait(() => a.moves.get(b.id)?.[8] === 0)
      }
      if (id >= 65 && id <= 68) {
        const style = a.moves.get(b.id)[7] || 0
        const button = b.getByRole('button', { name: 'Lights and siren' })
        await button.tap()
        await wait(() => a.moves.get(b.id)?.[7] === style + 16777217 * 240)
        assert.equal(await button.getAttribute('aria-pressed'), 'true')
        await b.keyboard.press('j')
        await wait(() => (a.moves.get(b.id)?.[7] || 0) === style)
      } else await b.locator('#beacons').waitFor({ state: 'hidden' })
      await a.waitForTimeout(230)
      assert.deepEqual(errors, [])
    }
    console.log(
      'Remote hypercar, kart, monster truck, open deck, quad, response fleet, beacons, street collection and original car passed',
    )
  }
  if (marine) {
    const kind = () => a.moves.get(b.id)?.[6]
    await wait(() => kind() === 41 && b.moves.get(a.id)?.[6] === 41)
    await b.locator('[data-key="KeyE"]').tap()
    await wait(() => kind() === 42)
    const [x, , z] = a.moves.get(b.id)
    await b.keyboard.down('w')
    await wait(() => Math.hypot(a.moves.get(b.id)[0] - x, a.moves.get(b.id)[2] - z) > 21)
    await b.keyboard.up('w')
    await a.screenshot({ path: 'checks/' + tag + '-speedboat.jpg' })
    await b.locator('[data-key="KeyF"]').tap()
    await wait(() => kind() === 40)
    await b.locator('[data-key="KeyE"]').tap()
    await wait(() => kind() === 41)
    await b.locator('[data-key="KeyR"]').tap()
    await wait(() => kind() === 40 && a.moves.get(b.id)[1] > -8)
    assert.deepEqual(errors, [])
    console.log('Remote jet, moving speedboat, return to car and recovery passed')
  } else if (scenario === 'impact') await impact(a, b)
  else {
    const [x, , z] = a.moves.get(b.id)
    await b.keyboard.down('w')
    await wait(() => Math.hypot(a.moves.get(b.id)[0] - x, a.moves.get(b.id)[2] - z) > 14)
    await b.keyboard.up('w')
    await b.keyboard.down('Space')
    await b.waitForFunction(() => Number(document.querySelector('#speed').textContent) < 3)
    await b.keyboard.up('Space')
    await a.waitForTimeout(650)
    console.log(
      'Remote driving confirmed',
      Math.round(Math.hypot(a.moves.get(b.id)[0] - x, a.moves.get(b.id)[2] - z)),
      'metres',
    )
    await a.screenshot({ path: 'checks/' + tag + '-drive.jpg' })
    await b.keyboard.press('f')
    await wait(() => a.moves.get(b.id)?.[6] === -2)
    await a.waitForTimeout(750)
    await a.screenshot({ path: 'checks/' + tag + '-walk.jpg' })
    await a.keyboard.press('m')
    await a.locator('#modes button').getByText('Players').click()
    await a
      .locator('#directory button')
      .filter({ hasText: b.id.slice(0, 4).toUpperCase() })
      .click()
    assert.match(await a.locator('#caption').textContent(), /Following/)
    await a.waitForTimeout(520)
    await a.screenshot({ path: 'checks/' + tag + '-map.jpg' })
    await a.keyboard.press('m')
    let old = b.id
    await b.locator('#online').click()
    await wait(() => !a.moves.has(old))
    await b.locator('#online').click()
    await wait(() => b.id !== old && a.moves.has(b.id))
    await b.close()
    await wait(() => !a.moves.has(b.id))
    await a.waitForTimeout(220)
    console.log('Walk, solo, rejoin, disconnect passed')
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
