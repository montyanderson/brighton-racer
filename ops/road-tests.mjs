import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
import { pilot } from '../src/planing.js'
import { models, bounds } from '../worker/vehicles.mjs'
// The garage uses runs of the real drivetrain. Keep the test offline so
// browsing the fleet never has to simulate a hundred cars on a phone.
const metres = 0.44704
const undamaged = damageModel().wear
function car(speed = 0) {
  const p = { vz: -speed * metres, vx: 0, yaw: 0, angle: 0, pitch: 0, steer: 0, bag: 0 }
  suspension(p)
  return p
}
function round(value, digits = 1) {
  return value == null ? null : +value.toFixed(digits)
}
export function roadTest(spec, rate = 120) {
  const dt = 1 / rate
  const drive = (p, keys) => drivetrain(p, keys, spec, undamaged, dt, 0, false, 0, false)
  function sprint(boost) {
    const p = car(),
      keys = { w: true, boost }
    let low = null,
      sixty = null,
      hundred = null
    for (let i = 0; i < rate * 40; i++) {
      const a = -p.vz / metres
      drive(p, keys)
      const b = -p.vz / metres
      if (low === null && b >= 20) low = dt * (i + (20 - a) / (b - a))
      if (sixty === null && b >= 60) sixty = dt * (i + (60 - a) / (b - a))
      if (hundred === null && b >= 100) hundred = dt * (i + (100 - a) / (b - a))
      if ((b - a) / dt < 0.0001) break
    }
    return {
      speed: Math.round(-p.vz / metres),
      low: round(low, 2),
      sixty: round(sixty, 2),
      hundred: round(hundred, 2),
    }
  }
  function brake(speed) {
    const p = car(speed),
      keys = { s: true }
    // Begin from a steady cruise, with any speed-dependent spoiler up.
    if (spec.aero && speed * metres >= 28.5) p.wing = p.wingRise = 1
    let d = 0
    for (let i = 0; i < rate * 10; i++) {
      const a = -p.vz
      drive(p, keys)
      const b = Math.max(0, -p.vz)
      d += (dt * (a + b)) / 2
      if (!b) return round(d)
    }
    throw Error('No brake hold for ' + spec.name)
  }
  function circle() {
    const p = car(20),
      keys = { d: true }
    const pace = 20 * metres
    // Maintain 20 mph at full steering lock, measuring path length
    // per radian over the final two seconds of steady-state cornering.
    let a = 0
    for (let i = 0; i < 4 * rate; i++) {
      if (i === rate * 2) a = p.angle
      drive(p, keys)
      const fix = pace / Math.hypot(p.vx, p.vz)
      p.vx *= fix
      p.vz *= fix
    }
    return round((2 * pace) / (p.angle - a), 2)
  }
  function marine(boost) {
    const p = Object.assign(car(), { spec })
    const keys = { w: true, boost }
    for (let i = 0; i < rate * 40; i++) pilot(p, keys, dt, false)
    return round(-p.vz / metres, 0)
  }
  const run = sprint(false)
  return {
    top: run.speed,
    boost: sprint(true).speed,
    zero20: run.low,
    zero60: run.sixty,
    stop20: brake(20),
    stop60: run.sixty != null ? brake(60) : null,
    zero100: run.hundred,
    stop100: run.hundred != null ? brake(100) : null,
    radius: circle(),
    mass: round(bounds(spec).mass, 2),
    ...(spec.amphibious ? { water: marine(false), waterBoost: marine(true) } : {}),
  }
}
export function fleetTests() {
  const table = {}
  for (const [id, spec] of Object.entries(models)) if (id !== 'patrol') table[id] = roadTest(spec)
  return table
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const tests = fleetTests()
  const rows = Object.entries(tests).map(
    ([name, run]) => '  ' + JSON.stringify(name) + ': ' + JSON.stringify(run),
  )
  writeFileSync(new URL('../src/roadTests.json', import.meta.url), '{\n' + rows.join(',\n') + '\n}\n')
  console.log('Benchmarked', rows.length, 'vehicles at 120 Hz')
}
