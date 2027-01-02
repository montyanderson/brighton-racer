import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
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
  let page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (e) => console.error(e.stack.slice(0, 420)) || errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 720))
      errors.push(m.text().slice(0, 180))
    }
  })
  const prefix = 'checks/gameplay/' + mode + '-'
  const settle = async () =>
    page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 38000,
    })
  await page.goto(base + '?start=sea' + (mode === 'safe' ? '&safe=1' : ''))
  await settle()
  const shot = async (id) => {
    await page.waitForTimeout(241)
    await page.screenshot({ path: prefix + id + '.jpg', quality: 90 })
  }
  const tab = (name) => page.locator('#modes').getByText(name, { exact: true }).click()
  const filter = (name) => page.locator('#activityTypes').getByText(name, { exact: true }).click()
  const choose = (name) => page.locator('#directory strong').getByText(name, { exact: true }).last().click()
  const pin = (name) => page.getByRole('button', { name: 'Preview ' + name + ' on map', exact: true }).click()
  await page.keyboard.press('m')
  await tab('Play')
  const counts = {}
  for (const group of [
    'Races',
    'Shifts',
    'Timed',
    'Rides',
    'Jumps',
    'Drives',
    'Games',
    'Air',
    'Turf',
    'Drag',
    'Speed',
    'All',
  ]) {
    await filter(group)
    counts[group] = await page.locator('.eventRow:visible').count()
    assert.equal(await page.locator('.eventRow.peek:visible').count(), 1)
    assert.equal(await page.locator('#activityTypes button[aria-pressed=true]').textContent(), group)
    const caption = await page.locator('#caption').innerText()
    assert(!/NaN|undefined/.test(caption), caption)
    if (group === 'Shifts') await shot('shifts')
  }
  console.log({ mode, counts })
  await filter('Races')
  await pin('Coast to Coast')
  assert.match(await page.locator('#caption').innerText(), /Coast to Coast.*16\.7\d\s+km/)
  assert(await page.evaluate(() => playa.state.paused && !playa.state.trial))
  await shot('play')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  assert.equal(await page.locator('.eventRow.peek').count(), 1)
  await page.getByRole('button', { name: 'Centre on me', exact: true }).click()
  assert.equal(await page.locator('.eventRow.peek').count(), 0)
  if (phone)
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [568, 320],
      [844, 390],
    ]) {
      await page.close()
      page = await browser.newPage({
        ...devices['iPhone 13'],
        viewport: { width, height },
        screen: { width, height },
        deviceScaleFactor: 2,
      })
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto(base + '?start=sea&safe=1')
      await settle()
      await page.keyboard.press('m')
      await tab('Play')
      await filter('Races')
      await page
        .locator('.eventRow:visible')
        .last()
        .evaluate((row) => row.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await pin('Coast to Coast')
      await shot('play-' + width)
      const metrics = await page.evaluate(() => {
        const e = (id) => document.getElementById(id)
        const rect = (id) => e(id).getBoundingClientRect()
        return {
          types: e('activityTypes').scrollWidth - e('activityTypes').clientWidth,
          directory: e('directory').scrollWidth - e('directory').clientWidth,
          map: [rect('map').width, rect('map').height],
          bar: rect('activityTypes').right,
          toolsFit: document.querySelector('.maptools').getBoundingClientRect().bottom <= rect('map').bottom,
          resume: document.querySelector('#pause .resume').getBoundingClientRect().bottom,
        }
      })
      console.log({ width, height, metrics })
      assert(
        metrics.types <= 2 &&
          metrics.directory <= 2 &&
          metrics.map[1] >= 80 &&
          metrics.toolsFit &&
          metrics.bar <= width &&
          metrics.resume <= height,
      )
    }
  await tab('Streets')
  assert(await page.locator('#activityTypes').isHidden())
  await tab('Play')
  await filter('Races')
  await choose('Coast to Coast')
  assert.equal(await page.evaluate(() => playa.state.trial?.course.id), 'city-enduro')
  await page.keyboard.press('e')
  await page.keyboard.press('m')
  await filter('Rides')
  await choose('Brighton i360')
  assert(await page.evaluate(() => !playa.state.paused && Math.abs(playa.state.focus.x + 1081) < 10))
  assert.deepEqual(counts, {
    Races: 12,
    Shifts: 30,
    Timed: 16,
    Rides: 19,
    Jumps: 26,
    Drives: 40,
    Games: 22,
    Air: 14,
    Turf: 5,
    Drag: 10,
    Speed: 13,
    All: 207,
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
