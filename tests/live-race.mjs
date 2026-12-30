import { races, startBox } from '../worker/courses.mjs'
import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const [base = 'http://127.0.0.1:8787/', mode = 'desktop', tag = 'challenge', check] = process.argv.slice(2)
const mobile = mode !== 'desktop'
const browser =
  mode === 'webkit'
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: [
          '--use-angle=metal',
          '--enable-unsafe-swiftshader',
          '--disable-background-timer-throttling',
          '--disable-renderer-backgrounding',
        ],
      })
const players = [],
  errors = []
async function player(i, link = base) {
  const size = i === 1 && mode !== 'webkit' ? { width: 390, height: 844 } : { width: 844, height: 390 }
  const p = await browser.newPage(
    mobile || i === 1
      ? { ...devices['iPhone 13'], viewport: size, deviceScaleFactor: 1 }
      : { viewport: { width: 1392, height: 780 } },
  )
  players.push(p)
  p.setDefaultTimeout(14000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack.slice(0, 242))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log('console', m.text().slice(0, 148))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) console.log('http', r.status(), new URL(r.url()).pathname)
  })
  p.on('websocket', (ws) => {
    if (!ws.url().endsWith('/live')) return
    ws.on('framereceived', ({ payload }) => {
      const [op, t, body] = JSON.parse(payload)
      if (op === 'hello') p.id = t
      if (op === 'grid') {
        p.grid = body
        p.me = body.rows.find((r) => r.id === p.id)
      }
      if (op === 'out' || op === 'grid-error') console.log(i, op, body)
    })
    ws.on('framesent', ({ payload }) => {
      const q = JSON.parse(payload)
      if (typeof q[0] === 'number') p.pos = q
    })
  })
  if (mobile || i === 1) link += (link.includes('?') ? '&' : '?') + 'safe=1'
  await p.goto(link, { timeout: 55000 })
  await p.waitForSelector('#startup', { state: 'hidden', timeout: 42000 })
  await p.waitForSelector('#online[data-live=yes]', { timeout: 24000 })
  return p
}
const shot = async (p, name) => {
  await p.waitForTimeout(165)
  await p.screenshot({ path: `checks/gameplay/${mode}-${tag}-${name}.jpg`, quality: 94 })
  const stats = await p.evaluate(() => {
    const d = document.querySelector('#lineup'),
      nav = document.querySelector('header')
    const col = d.querySelector('.courseInfo')
    return [
      d.open ? d.dataset.screen : 'drive',
      d.open ? d.querySelector('h1').textContent : document.querySelector('#race').innerText,
      d.open ? d.querySelector('[role=status]').textContent : document.querySelector('#help').innerText,
      nav.getBoundingClientRect().right > innerWidth,
      col.scrollWidth - col.clientWidth,
      col.scrollHeight - col.clientHeight,
    ]
  })
  console.log(name, ...stats)
}
const button = (p, key = 'start') => p.locator('#lineup [data-grid=' + key + ']')
const activate = async (p) => button(p).click()
const waitFor = async (fn) => {
  for (let i = 0; i < 190; i++) {
    if (fn()) return
    if (errors.length) throw Error(errors[0])
    await new Promise((r) => setTimeout(r, 115))
  }
  throw Error('Timed out ' + String(fn))
}
try {
  await mkdir('checks/gameplay', { recursive: true })
  if (check === 'four') {
    assert.equal(new URL(base).hostname, '127.0.0.1')
    const a = await player(0)
    for (let i = 1; i < 4; i++) await player(i)
    for (let c = 1; c < races.length; c++) {
      const course = races[c]
      a.grid = null
      await a.locator('#liveRaces').click()
      await a.locator('[data-course="' + c + '"]:not([data-invite])').click()
      await activate(a)
      await waitFor(() => a.grid?.course === c && a.grid?.rows[0].ready)
      const code = a.grid.code
      for (const p of players.slice(1)) {
        await p.locator('#liveRaces').click()
        await p.locator('#openRaces [data-invite="' + code + '"]').click()
        await activate(p)
        await waitFor(() => p.grid?.code === code && p.me.ready)
      }
      await waitFor(() =>
        players.every((p) => p.grid?.rows.length === 4 && p.grid.rows.every((r) => r.ready)),
      )
      if (c === 1 || c === 3 || c === 9 || c === 10 || course.id === 'whitehawk') {
        await shot(a, course.id + '-host')
        await shot(players[1], course.id + '-grid')
      }
      await activate(a)
      await waitFor(() => players.every((p) => p.grid.go > 0))
      await a.waitForTimeout(1184)
      let spread = 0
      for (const p of players) {
        const [x, z] = startBox(course, p.me.slot)
        assert.equal(p.pos[6], course.boat || 40)
        const d = Math.hypot(x - p.pos[0], z - p.pos[2])
        assert.ok(d < 1.52, course.name + ' ' + p.me.slot + ' moved ' + d)
        spread = Math.max(d, spread)
      }
      console.log('Checked four starting boxes', course.id, spread)
      if (c === 3 || c === 1 || c === 9 || c === 10 || course.id === 'whitehawk') {
        await Promise.all(players.map((p) => p.keyboard.down('w')))
        await a.waitForSelector('#startLights[data-step="0"]')
        await a.waitForTimeout(1360)
        await shot(players[2], course.id + '-race')
        await shot(players[3], course.id + '-rear')
        await Promise.all(players.map((p) => p.keyboard.up('w')))
        for (const p of players) {
          const [x, z] = startBox(course, p.me.slot)
          const d = Math.hypot(x - p.pos[0], z - p.pos[2])
          console.log(course.id, p.me.slot, 'travel', d)
          assert.ok(d > 1.25, course.name + ' ' + p.me.slot + ' could not move.')
        }
      }
      await Promise.all(players.map((p) => p.keyboard.press('e')))
      await Promise.all(players.map((p) => p.waitForSelector('#liveRaces')))
    }
    assert.deepEqual(errors, [])
    console.log('Every four-player grid launched')
  } else {
    const a = await player(0)
    await shot(a, 'hud')
    await a.locator('#liveRaces').click()
    await a.locator('#lineup [data-course="3"]:not([data-invite])').click()
    await shot(a, 'browse')
    await a.locator('#lineup [data-course="0"]:not([data-invite])').click()
    await activate(a)
    await waitFor(() => a.me?.ready)
    await shot(a, 'host')
    const code = a.grid.code
    assert.equal(await button(a).isDisabled(), true)
    await button(a, 'copy').click()
    await a.waitForTimeout(151)
    console.log('Invite', await a.locator('#lineup [role=status]').innerText())
    const b = await player(1, base + '?grid=' + code)
    await b.locator('#lineup [data-invite="' + code + '"][aria-pressed=true]').waitFor()
    await shot(b, 'join')
    await activate(b)
    await waitFor(() => a.grid.rows.length === 2 && a.grid.rows.every((r) => r.ready))
    await shot(b, 'grid')
    await shot(a, 'full')
    console.log('Grid separation', Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]))
    const x = a.pos[0],
      X = b.pos[0]
    await activate(a)
    await Promise.all([a, b].map((p) => p.waitForSelector('#startLights[data-step="3"]')))
    await a.keyboard.down('w')
    await a.keyboard.down('Shift')
    await b.keyboard.down('w')
    await shot(a, 'count')
    await shot(b, 'wait')
    await a.waitForTimeout(1205)
    assert.equal(a.pos[0], x)
    assert.equal(b.pos[0], X)
    await a.waitForSelector('#startLights[data-step="0"]')
    await shot(a, 'go')
    await a.waitForTimeout(3500)
    await shot(a, 'straight')
    await shot(b, 'run')
    console.log('Travel', a.pos[0] - x, b.pos[0] - X)
    await waitFor(() => a.me.finish > 0 && b.me.finish > 0)
    console.log(
      'Finish',
      a.me.finish,
      b.me.finish,
      a.grid.rows.map((r) => r.finish),
      b.grid.rows.map((r) => r.finish),
    )
    assert.deepEqual(
      a.grid.rows.map((r) => r.finish),
      b.grid.rows.map((r) => r.finish),
    )
    await a.keyboard.up('w')
    await b.keyboard.up('w')
    await a.keyboard.up('Shift')
    await shot(a, 'winner')
    await shot(b, 'second')
    const prior = a.grid.code
    await activate(a)
    await waitFor(() => a.grid.code !== prior && a.me.ready)
    await activate(b)
    await waitFor(() => a.grid.code === b.grid.code && b.me.ready && a.grid.rows.length === 2)
    console.log('Rematch on a shared grid')
    await button(a, 'exit').click()
    await button(b, 'exit').click()
    await a.waitForSelector('#liveRaces')
    await b.waitForSelector('#liveRaces')
    assert.deepEqual(errors, [])
    console.log('Both back in freeplay')
  }
} catch (e) {
  for (const [i, p] of players.entries()) {
    console.log('Last', i, p.me, p.pos?.slice(0, 3))
    if (!p.isClosed()) await shot(p, 'failure' + i)
  }
  throw e
} finally {
  await browser.close()
}
