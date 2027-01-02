import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const base = 'http://127.0.0.1:8787'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const p = await browser.newPage()
  assert.equal((await p.request.get(base + '/live')).status(), 426)
  const trySocket = (msg) =>
    p.evaluate(
      (msg) =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(Error('socket timeout')), 4000)
          const socket = new WebSocket('ws://127.0.0.1:8787/live')
          socket.onmessage = (e) => {
            const data = JSON.parse(e.data)
            if (data[0] === 'hello') socket.send(msg)
            else if (data.length === 0) socket.close(1000)
          }
          socket.onclose = (e) => {
            clearTimeout(timeout)
            resolve(e.code)
          }
        }),
      msg,
    )
  assert.equal(await trySocket('[]'), 1006)
  await p.goto(base + '/asphalt.jpg')
  for (const bad of ['[0]', '{}', '[-9000,0,0,0,0,0,1]', '[1,2,3,0,0,0,99.5]', 'x'.repeat(150)])
    assert.equal(await trySocket(bad), 1008)
  const flying = [1343.69, 108.16, 718.9, -1.85, 0.084, -0.217, -3, 3, 1]
  assert.equal(await trySocket(JSON.stringify(flying)), 1000)
  for (const variant of [2, 5, 9, 10])
    assert.equal(await trySocket(JSON.stringify(flying.with(8, variant))), 1000)
  for (const [i, v] of [
    [8, 0],
    [8, 2.5],
    [8, 11],
    [6, -2],
    [8, 1.01],
    [4, 2.01],
    [6, -4],
    [1, 551],
  ])
    assert.equal(await trySocket(JSON.stringify(flying.with(i, v))), 1008)
  const plane = flying.with(8, 10)
  assert.equal(await trySocket(JSON.stringify(plane.with(5, -3.14))), 1000)
  assert.equal(await trySocket(JSON.stringify(plane.with(5, 3.16))), 1008)
  assert.equal(await trySocket(JSON.stringify(flying.with(5, 3.14))), 1008)
  const trick = [1, 2, 3, 0, 0.13, 0, 40, 3, 0, -3.05, 0]
  assert.equal(await trySocket(JSON.stringify(trick)), 1000)
  for (const [i, val] of [
    [6, 41],
    [6, -2],
    [9, -3.2],
    [10, 0.59],
  ]) {
    const bad = [...trick]
    bad[i] = val
    assert.equal(await trySocket(JSON.stringify(bad)), 1008)
  }
  const forks = [1, 2, 3, 0, 0, 0, 129, 1, 0, 2.72, 0.13, 3]
  assert.equal(await trySocket(JSON.stringify(forks)), 1000)
  assert.equal(await trySocket(JSON.stringify([1, 2, 3, 0, 0, 0, 130, 1, 0, 4.3, 0, 0])), 1000)
  for (const [i, val] of [
    [6, 128],
    [9, 2.73],
    [9, -0.1],
    [10, 0.22],
    [10, -1],
    [11, 1.5],
    [11, -1],
    [11, 4],
  ]) {
    const bad = [...forks]
    bad[i] = val
    assert.equal(await trySocket(JSON.stringify(bad)), 1008)
  }
  const load = [1, 2, 3, 0, 0, 0, 16, 1, 0, 54, 0.84, 0.34, 0.21, 0.04]
  assert.equal(await trySocket(JSON.stringify(load)), 1000)
  for (const [i, val] of [
    [6, 54],
    [8, -1],
    [9, 16],
    [9, 41],
    [10, 1.38],
    [11, -7.2],
    [12, -0.91],
    [13, 0.9],
  ]) {
    const bad = [...load]
    bad[i] = val
    assert.equal(await trySocket(JSON.stringify(bad)), 1008)
  }
  for (const id of [
    40, 41, 42, 43, 58, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 81, 89, 90, 96, 97, 98, 99, 100, 101, 102,
    104, 106, 108, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128,
    129, 130, 131, 132, 133, 134, 135, 136, 137, 138,
  ])
    assert.equal(await trySocket(JSON.stringify([2, 4, 6, 0, 0, 0, id])), 1000)
  assert.equal(await trySocket('[2,4,6,0,0,0,139]'), 1008)
  const light = 16777217 * 240
  for (const [slot, look, status] of [
    [131, light, 1008],
    [132, light, 1000],
    [132, 2 * light, 1008],
    [135, 2 * light, 1000],
    [138, 3 * light - 1, 1000],
    [137, 3 * light, 1008],
    [65, light, 1000],
    [117, light, 1000],
    [120, 2 * light - 1, 1000],
    [119, 2 * light, 1008],
    [121, light, 1008],
    [68, 2 * light - 1, 1000],
    [66, 2 * light, 1008],
    [64, light, 1008],
    [69, light, 1008],
    [40, 31 * 4 * light, 1000],
    [-1, 4 * light, 1000],
    [117, (31 * 4 + 2) * light - 1, 1000],
    [66, (4 + 1) * light, 1000],
    [40, 32 * 4 * light, 1000],
    [40, 511 * 4 * light, 1000],
    [40, 512 * 4 * light, 1008],
    [120, (31 * 4 + 2) * light, 1008],
    [69, (4 + 1) * light, 1008],
    [41, 4 * light, 1008],
    [42, 4 * light, 1008],
  ])
    assert.equal(await trySocket(JSON.stringify([2, 4, 6, 0, 0, 0, slot, 0, look])), status)
  for (const code of [-1, 0.5, 16777217 * 240])
    assert.equal(await trySocket(JSON.stringify([2, 4, 6, 0, 0, 0, 40, 2, code])), 1008)
  assert.equal(await trySocket(JSON.stringify([2, 4, 6, 0, 0, 0, 40, 2, 16777217 * 240 - 1])), 1000)
  console.log('Room checks passed for origin, packet length, coordinates, models and valid moves')
  const lighting = await p.evaluate(async (light) => {
    const peers = []
    const open = () =>
      new Promise((resolve) => {
        const ws = new WebSocket('ws://127.0.0.1:8787/live')
        peers.push(ws)
        ws.onmessage = (e) => {
          const [op, id, snapshot] = JSON.parse(e.data)
          if (op === 'hello') resolve({ ws, id, snapshot })
        }
      })
    try {
      const a = await open(),
        b = await open()
      const message = () =>
        new Promise((resolve) => {
          b.ws.onmessage = (e) => {
            const [op, id, pos, flags] = JSON.parse(e.data)
            if (op === 'move' && id === a.id) resolve([pos[7], flags ?? 0])
          }
        })
      const active = message()
      a.ws.send(JSON.stringify([7, 1, 5, 0, 0, 0, 118, 2, light + 9 + 4 * light * 335]))
      const move = await active
      const next = await open()
      const [, position, flags] = next.snapshot.find(([id]) => id === a.id)
      await new Promise((resolve) => setTimeout(resolve, 120))
      const idle = message()
      a.ws.send(JSON.stringify([8, 1, 5, 0, 0, 0, 118, 2, 9]))
      return [move, [position[7], flags], await idle]
    } finally {
      for (const ws of peers) ws.close()
    }
  }, light)
  assert.deepEqual(lighting, [
    [light + 9, 335],
    [light + 9, 335],
    [9, 0],
  ])
  const results = await p.evaluate(async () => {
    const car = (z, x = 0, kind = 40, a = 0, epoch = 1, y = 0) => [x, y, z, a, 0, 0, kind, epoch]
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    async function pair(from, to, target, approach) {
      async function join() {
        const ws = new WebSocket('ws://127.0.0.1:8787/live')
        const hits = []
        await new Promise((resolve) => {
          ws.onmessage = (e) => {
            const [op, id, packet] = JSON.parse(e.data)
            if (op === 'hello') resolve()
            if (op === 'hit') hits.push(packet)
          }
        })
        return { ws, hits, send: (p) => ws.send(JSON.stringify(p)) }
      }
      const a = await join(),
        b = await join()
      try {
        a.send(from)
        b.send(approach || target)
        await sleep(130)
        if (approach) {
          b.send(target)
          await sleep(15)
        }
        a.send(to)
        await sleep(90)
        // More packets from the same contact must not create a second kick.
        if (a.hits.length) a.send([to[0], to[1], to[2] - 0.15, ...to.slice(3)])
        await sleep(55)
        return [a.hits, b.hits]
      } finally {
        a.ws.close()
        b.ws.close()
      }
    }
    const truck = (z, a = 0) => [...car(z, 0, 16, a), 0, 54, 0, 0.22, 0.26, 0]
    return {
      lowFork: await pair(
        [...car(7, 0, 129), 0, 0.45, 0.1, 1],
        [...car(4.4, 0, 129), 0, 0.45, 0.1, 1],
        car(0),
      ),
      aboveFork: await pair(
        [...car(7, 0, 129), 0, 2.61, 0.1, 1],
        [...car(4.4, 0, 129), 0, 2.61, 0.1, 1],
        car(0),
      ),
      stillFork: await pair(car(-7), car(-4.4), [...car(0, 0, 129), 0, 0.45, 0.1, 1]),
      loaded: await pair(car(14), car(9), truck(0)),
      backing: await pair(truck(14, Math.PI), truck(9, Math.PI), car(0)),
      both: await pair(truck(18, Math.PI), truck(13, Math.PI), truck(0)),
      dropping: await pair(truck(14, Math.PI), car(9, 0, 16, Math.PI), car(0)),
      empty: await pair(car(14), car(9), car(0, 0, 16)),
      hitching: await pair(car(14, 0, 16, Math.PI), truck(9, Math.PI), car(0)),
      rebound: await pair(car(4, 0, 126), car(2.158, 0, 126), car(0, 0, 126)),
      skipper: await pair(
        car(6, 0, 128, 0, 1, -9.564),
        car(3.268, 0, 128, 0, 1, -9.511),
        car(0, 0, 41, 0, 1, -9.111),
      ),
      littleMiss: await pair(car(4, 1.649, 126), car(2.158, 1.649, 126), car(0, 0, 126)),
      monster: await pair(car(6.8, 0, 58), car(3.53, 0, 58), car(0, 0, 59)),
      missedKart: await pair(car(4, 1.563, 59), car(2, 1.563, 59), car(0, 0, 59)),
      openTop: await pair(car(8, 0, 64), car(5.644, 0, 64), car(0, 0, 63)),
      scooter: await pair(car(4, 0, 37), car(1.798, 0, 37), car(0, 0, 37)),
      trackBike: await pair(car(4, 0, 18), car(2, 0, 18), car(0, 0, 18)),
      between: await pair(car(3, 0.861, 18), car(1, 0.861, 18), car(0, 0, 18)),
      handlebars: await pair(car(3, 0.79, 18), car(1, 0.79, 18), car(0, 0, 18)),
      recovery: await pair(car(7.4, 0, 16), car(5.985, 0, 16), car(0, 0, 16)),
      jets: await pair(car(5, 0, 41), car(3, 0, 41), car(0, 0, 41)),
      launches: await pair(car(9, 0, 42), car(7.1, 0, 42), car(0, 0, 42)),
      clearJet: await pair(car(6, 1.56, 41), car(2.9, 1.56, 41), car(0, 0, 41)),
      underPier: await pair(car(7, 0, 42, 0, 1, -9), car(4, 0, 42, 0, 1, -9), car(0)),
      rear: await pair(car(6), car(4.45), car(0)),
      crossing: await pair(car(5), car(-5), car(0)),
      side: await pair(car(4, 1.37), car(2, 1.37), car(0, 0, 40, Math.PI / 2)),
      head: await pair(car(6), car(4.45), car(0, 0, 40, Math.PI), car(-1.5, 0, 40, Math.PI)),
      bus: await pair(car(8), car(6.6), car(0, 0, -1)),
      walk: await pair(car(4), car(2.3), car(0, 0, -2)),
      runners: await pair(car(1, 0, -2), car(0.5, 0, -2), car(0, 0, -2)),
      // A pair of Pebble EVs still has room at four metres. A pair of
      // Crown Twelves is already touching at five. Check the true heights too.
      compact: await pair(car(6, 0, 22), car(4, 0, 22), car(0, 0, 22)),
      limo: await pair(car(7, 0, 28), car(5, 0, 28), car(0, 0, 28)),
      clear: await pair(car(6), car(4.45), car(0, 0, 33, 0, 1, -1.26)),
      tall: await pair(car(7), car(4.45), car(0, 0, 35, 0, 1, -2.24)),
      narrow: await pair(car(6, 1.72, 19), car(2.5, 1.72, 19), car(0, 0, 19)),
      light: await pair(car(6), car(3.67), car(0, 0, 22)),
      miss: await pair(car(6, 2.15), car(2, 2.15), car(0)),
      away: await pair(car(4.4), car(6), car(0)),
      // Nose-down in midair can catch a roof at 2.4 m. With level
      // wheels the same trajectory clears it. A side-on roll narrows it.
      nose: await pair(car(6), car(2.95), [...car(0, 0, 40, 0, 1, 2.4), 0, 1.57, 0]),
      level: await pair(car(6), car(2.95), car(0, 0, 40, 0, 1, 2.4)),
      roll: await pair(car(6, 1.937), car(3, 1.937), [...car(0), 0, 0, 1.57]),
      above: await pair(car(6), car(4.45), car(0, 0, 40, 0, 1, 4)),
      reset: await pair(car(6), car(4.45, 0, 40, 0, 2), car(0)),
      warp: await pair(car(100), car(0), car(0)),
      shop: await pair(car(6), car(4.45), car(0, 0, -3)),
      legacy: await pair(car(6), car(4.45), car(0).slice(0, 7)),
      menu: await pair(car(6), car(4.45), car(0, 0, 40, 0, -1)),
    }
  })
  for (const [name, [a, b]] of Object.entries(results)) {
    const expected = [
      'nose',
      'lowFork',
      'stillFork',
      'loaded',
      'backing',
      'both',
      'monster',
      'rebound',
      'skipper',
      'openTop',
      'scooter',
      'trackBike',
      'handlebars',
      'recovery',
      'jets',
      'launches',
      'rear',
      'crossing',
      'side',
      'head',
      'bus',
      'walk',
      'runners',
      'limo',
      'tall',
      'light',
    ].includes(name)
      ? 1
      : 0
    assert.equal(a.length, expected, name)
    assert.equal(b.length, expected, name)
    if (expected) {
      assert.ok(a[0].every(Number.isFinite) && b[0].every(Number.isFinite))
      // The stationary truck faces the approaching driver from the south.
      const side = name === 'stillFork' ? -1 : 1
      assert.ok(a[0][5] * side > 0.99 && b[0][5] * side < -0.99, name)
    }
  }
  // Both events must be in chassis coordinates, even on the moving tines.
  assert(results.lowFork[0][0][3] > 4.7)
  assert(Math.abs(results.stillFork[1][0][3]) < 0.07)
  const rubber = results.rebound[0][0]
  assert.ok(rubber[7] > 1 && rubber[7] < 42)
  assert.ok(Math.abs(rubber[6] / rubber[7] - 0.91) < 0.001)
  assert.equal(results.loaded[1][0][1], 16)
  assert.equal(results.backing[0][0][1], 16)
  assert.ok(Math.abs(results.loaded[1][0][3]) < 0.15)
  assert.ok(results.backing[0][0][3] > 9)
  const kick = (name) => results[name][1][0][6]
  assert.ok(kick('head') > kick('rear') * 1.4)
  assert.ok(Math.abs(results.side[1][0][8]) > 0.2)
  assert.ok(kick('bus') < kick('rear') * 0.6)
  assert.ok(kick('walk') > kick('rear'))
  console.log('Passed', Object.keys(results).length, 'two-socket collision cases')
} finally {
  await browser.close()
}
