import assert from 'node:assert/strict'
import { advance, doubles, swing, hitWindow, launch } from '../src/volleyball.js'
import { clubs, clubSites, matches, sportsFloor, volleyAt } from '../src/volleyPlan.js'
import { point } from '../src/esplanadePlan.js'

assert.equal(clubs[0].courts.length, 6)
assert.equal(clubs[1].courts.length, 3)
assert.equal(clubs[2].courts.length, 3)
for (const [i, club] of clubs.entries()) {
  const [, name, x, z] = matches[i]
  assert.equal(volleyAt({ x, z }).name, name)
  assert.equal(volleyAt({ x, z }).number, 2)
  for (const c of club.courts) {
    for (const u of [-8, 8])
      for (const v of [-4, 4]) {
        const [x, z] = point(c, u, v)
        assert.equal(volleyAt({ x, z }), c)
        assert.equal(sportsFloor(x, z), c.y)
      }
  }
}
for (const s of clubSites)
  for (const a of s.steps) {
    for (let i = 1; i <= a.n; i++) {
      const run = (i - 0.5) * a.step * a.sign
      const h = sportsFloor(...point(s, a.u + (a.along ? run : 0), a.v + (a.along ? 0 : run)))
      assert.equal(h, s.y - a.rise * i)
    }
  }
const serve = doubles()
advance(serve, 0.2)
swing(serve)
for (let j = 0; j < 4; j++) advance(serve, 1 / 6)
assert.equal(serve.phase, 'attack')
const b = { x: -2, y: 2.4, z: -3 }
launch(b, 1, 1, 4, 1.45)
assert.ok(Math.abs(b.y + b.vy * 1.45 - 4.905 * 1.45 ** 2 - 1) < 1e-8)

function play(hard, seed, mode, fps = 30) {
  const m = doubles(hard, seed)
  let rotations = 0,
    points = 0
  for (let i = 0; i < fps * 280 && m.phase !== 'over'; i++) {
    if (mode === 'corner') {
      m.aimX = m.away[0].z > m.away[1].z ? -3.71 : 3.71
      m.aimZ = -7.862
    }
    if (mode === 'erratic') {
      m.aimX = Math.sin(m.total) * 3.9
      m.aimZ = -7.76
    }
    if (m.phase === 'serve' && m.serving === 1 && m.t >= 0.191) swing(m)
    const lead = mode === 'corner' ? 0.18 : mode === 'erratic' ? 0.67 : -1
    if (hitWindow(m) && m.duration - m.t < lead && !m.strike) swing(m)
    advance(m, 1 / fps, mode === 'hold')
    if (m.events.includes('score') || m.events.includes('lost')) {
      if (m.point !== m.serving) rotations++
      points++
    }
    assert.ok(Number.isFinite(m.ball.y) && m.ball.y >= 0)
    assert.ok(Math.abs(m.ball.x) < 7 && Math.abs(m.ball.z) < 15)
    for (const p of m.players) assert.ok(p.side * p.z > 0 && p.jump >= 0)
  }
  assert.equal(m.phase, 'over')
  assert.equal(points, m.score[1] + m.score[-1])
  assert.equal(rotations, m.rot[1] + m.rot[-1])
  assert.ok(m.score[m.win] <= 7 && m.score[m.win] >= 5)
  assert.ok(m.score[m.win] === 7 || m.score[m.win] >= m.score[-m.win] + 2)
  assert.ok(m.best > 0 && m.best <= m.total)
  if (mode === 'corner') assert.equal(m.win, 1)
  if (mode === 'none') assert.equal(m.win, -1)
  return { score: m.score, win: m.win, best: m.best, total: m.total }
}
let n = 0
for (const hard of [false, true]) {
  for (const fps of [30, 60, 120]) {
    for (const mode of ['none', 'hold', 'erratic', 'corner'])
      for (let s = 0; s < 5; s++) {
        play(hard, 27319 + s * 34943, mode, fps)
        n++
      }
  }
}
console.log('Beach volleyball ·', n, 'matches, 12 courts, 5 decks and service rotation verified')
