import assert from 'node:assert/strict'
import { solveTraffic } from '../src/contacts.js'
import { collection } from '../worker/vehicles.mjs'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
import { rearWheel } from '../src/freight/steering.js'
import {
  deliveries,
  freight,
  reach,
  gauge,
  operate,
  startHoist,
  freshLoad,
  moveHoist,
  command,
} from '../src/freight/plan.js'

const ground = () => 12
// There is a real gap between the mast and this bumper. Only the forks
// should reach it. Lifting clear must let either driver pass unharmed.
for (const inbound of [true, false]) {
  for (const high of [false, true]) {
    const body = { x: 0, y: 0, z: 0, vx: 0, vz: inbound ? 0 : 3, angle: 0 }
    const carrier = {
      ...body,
      z: 4.4,
      vz: inbound ? -3 : 0,
      spec: collection.pelican,
      cargoId: 1,
      hoist: high ? 2.61 : 0.45,
    }
    let hits = 0
    solveTraffic(
      [body, carrier],
      () => false,
      () => hits++,
    )
    assert.equal(hits, high ? 0 : 1)
    assert.equal(carrier.z === 4.4, high)
    assert.equal(body.z === 0, high)
    if (!high) assert(carrier.z - body.z > 4.8)
  }
}
for (const hz of [30, 60, 120]) {
  for (const route of deliveries) {
    const truck = collection[route.vehicle]
    const half = truck.halfLength
    const player = (speed = 0, load = 0) => {
      const p = {
        angle: 0,
        x: 0,
        y: 12,
        z: 0,
        speed,
        vy: 0,
        vx: 0,
        vz: -speed,
        pitch: 0,
        steer: 0,
        yaw: 0,
        damage: 0,
        bag: 0,
        payload: load,
      }
      suspension(p)
      return p
    }
    const wear = damageModel(false, truck).wear
    const road = (keys, speed, load) => {
      const p = player(speed, load)
      for (let i = 0; i < hz * 0.61; i++) drivetrain(p, keys, truck, wear, 1 / hz, 0, false, false, false)
      return p
    }
    assert(-road({ w: true }, 0, 1.29).vz < -road({ w: true }, 0, 0).vz, 'payload reduces acceleration')
    assert(
      -road({ brake: true }, 9, 1.29).vz > -road({ brake: true }, 9, 0).vz,
      'payload extends the braking distance',
    )
    assert(rearWheel(truck, 1, 2, 1) > rearWheel(truck, 1, 2, -1))
    assert.equal(rearWheel(truck, 1, 2, 1), -rearWheel(truck, -1, 2, -1))
    const corner = road({ d: true }, 2, 0)
    assert(
      corner.yaw > 0 && corner.vx * Math.cos(corner.angle) + corner.vz * Math.sin(corner.angle) < 0,
      'tail swings out',
    )
    const center = (p, at, back = 0) => {
      const d = half + reach + back
      p.x = at.x - d * Math.sin(at.a)
      p.z = at.z + d * Math.cos(at.a)
      p.angle = at.a
    }
    const bay = (task) => {
      const p = player(),
        h = startHoist()
      const dt = 1 / hz
      h.load = freshLoad(task.kind, task.pick, ground)
      h.destination = task.put
      center(p, task.pick)
      const press = () => operate(h, p, truck)
      const move = (secs = dt, keys = {}, limit) => {
        for (let i = 0; i < Math.round(secs * hz); i++) moveHoist(h, p, truck, keys, dt, ground, limit)
      }
      return { p, h, press, move, aim: () => gauge(h, p, truck) }
    }
    for (const task of route.tasks) {
      const { p, h, press, move, aim } = bay(task)
      center(p, task.pick, 1.95)
      press()
      assert(!h.carrying)
      center(p, task.pick)
      p.speed = 4
      press()
      assert(!h.carrying, 'loading at speed')
      p.speed = 0
      move()
      assert.equal(command(h, aim()), 'Lift')
      press()
      move(1.2)
      assert(h.carrying && h.height > 0.47 && h.tilt > 0.06)
      assert.equal(p.payload, freight[task.kind].mass)
      const { put } = task
      if (put.level > 0) {
        center(p, put, 0.925)
        move()
        assert(aim().ahead > 1.155 && !aim().ready, 'stand blocks low load')
        assert.equal(command(h, aim()), 'Raise')
        press()
        move(2.1)
        assert(h.height > put.level)
      }
      center(p, put)
      move()
      assert(aim().ready)
      press()
      move(1.5)
      assert(h.delivery && !h.carrying && h.precision > 0.91)
      assert.equal(h.load.y, ground() + put.level)
      assert.equal(p.payload, 0)
    }
    {
      const { p, h, move, press, aim } = bay(route.tasks[0])
      center(p, h.load, -0.27)
      p.vx = Math.sin(p.angle) * 3
      p.vz = -Math.cos(p.angle) * 3
      move()
      assert(aim().ahead > -0.108 && p.speed < 1e-6, 'mast stops against pallet')
      h.destination = null
      move(1, { liftUp: true })
      assert(h.carrying && h.height > 0.92, 'manual lift')
      move(0.31, { liftDown: true })
      move(0.6)
      assert(!h.placing)
      const at = h.height
      move(0.6)
      assert(at > 0.21 && h.height === at, 'manual lift holds its position')
      press()
      move(1.5)
      assert(!h.delivery && !h.carrying && aim().ready, 'unload elsewhere')
      press()
      move(4, { liftUp: true })
      assert.equal(h.height, truck.forks)
      move(0.3, {}, 1.97)
      assert(h.height <= 1.97, 'clear a low roof')
      p.damage = 16
      move()
      assert(!h.carrying && h.load.loose && h.slips === 1)
      move(3)
      assert(!h.load.loose && h.load.y === ground())
    }
    {
      const { p, h, move, press } = bay(route.tasks[1])
      press()
      move(3, { liftUp: true })
      const turn = road({ d: true }, 7.2, 1.29)
      p.yaw = turn.yaw
      p.speed = 7.2
      move(1.27)
      assert(!h.carrying && h.slips === 1, 'high load slides off in a hard turn')
    }
  }
}
console.log('Freight handling passed at 30, 60 and 120 Hz for both trucks and all six loads')
