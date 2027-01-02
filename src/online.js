import { actuate } from './activeWing.js'
import { positionPods, setTrim } from './movingTrim.js'
import { thoroughbred } from './thoroughbred.js'
import { tempo } from './stride.js'
import { kestrel } from './kestrel.js'
import { rescueCraft } from './airRescue.js'
import { deck } from './rotor.js'
import { carry } from './freight/cargo.js'
import { spectacle } from './towRig.js'
import { airPose } from './airFrame.js'
import { toot } from './audio.js'
import { signal } from './beacons.js'
import { foldingRoof } from './foldingRoof.js'
import {
  models,
  boats,
  trafficInfo,
  seaplaneKind,
  seaplaneRide,
  lightFlag,
  lampStep,
  failureStep,
  hasHood,
  hasWing,
  hasBeacons,
  roadSlot,
  recoveryTruck,
  loadPosition,
  networkBody,
} from '../worker/vehicles.mjs'
import { liveRaces } from './liveRaces.js'
import { showRider } from './motorbikes.js'
import { watercraft } from './powerboats.js'
import { materials } from './finish.js'
import { nearest, starts } from './streets.js'
import { terrain } from './hills.js'
import * as T from 'three'
import { trafficCar } from './car.js'
import { mobile, far } from './device.js'
import { canvas } from './art.js'

// Session IDs are issued by the room. No account, location APIs or chat.
const round = (n) => Math.round(n * 100) / 100
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const address = new URL('/live', location.href)
address.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
export function multiplayer(scene, state, driver, getCar, redraw, collide, announce) {
  const button = document.querySelector('#online')
  const peers = (state.peers = new Map())
  if (location.hostname !== 'brightonracer.com' && location.port !== '8787') return () => {}
  let first = true,
    socket,
    retry,
    timer,
    attempt = 0,
    offline = false,
    connected = false,
    last = '',
    sent = 0,
    ack = 0
  const live = (state.live = liveRaces(
    state,
    (action, arg) => {
      if (connected && socket?.readyState === 1) socket.send(JSON.stringify(['race', action, arg]))
    },
    announce,
  ))
  let lastHorn = -Infinity,
    heard = -Infinity
  state.sendHorn = () => {
    const now = performance.now()
    if (
      !connected ||
      socket?.readyState !== 1 ||
      !peers.size ||
      socket.bufferedAmount > 4096 ||
      now - lastHorn < 1100
    )
      return
    lastHorn = now
    socket.send('["horn"]')
  }
  function nearbyHorn(id) {
    const p = peers.get(id),
      now = performance.now()
    if (
      !p ||
      p.kind < -1 ||
      state.paused ||
      state.shop ||
      state.garage ||
      document.hidden ||
      now - heard < 250
    )
      return
    const { P } = state
    const f = P.walk ? driver.g.position : P
    const dx = p.x - f.x,
      dz = p.z - f.z,
      d = Math.hypot(dx, dz, p.y - f.y)
    if (!(d < 68)) return
    p.hornAt = state.time
    const a = P.cam + P.look
    const pan = (Math.cos(a) * dx + Math.sin(a) * dz) / Math.max(d, 2)
    const spec = boats[p.kind] || (p.kind === 40 ? models.gt : trafficInfo(p.kind).spec)
    heard = now
    toot(spec, 0.61 * (1 - d / 68) ** 2, Math.max(-1, Math.min(1, pan)), 0.37)
  }
  button.hidden = false
  const show = () => {
    state.connected = connected
    button.dataset.live = connected ? 'yes' : 'no'
    button.textContent = connected ? peers.size + 1 + ' online' : offline ? 'Solo' : 'Connecting…'
    button.title = offline ? 'Join live Brighton' : 'Play solo'
  }
  function detach(p) {
    if (!p.load) return
    p.load.lift.root.removeFromParent()
    p.load.g.removeFromParent()
    p.load = null
  }
  function drawLoad(p, t) {
    const cargo = p.target.cargo
    if (p.load && p.load.slot !== cargo?.slot) detach(p)
    if (!cargo) return
    if (!p.load) {
      const g = trafficCar(scene, cargo.slot)
      p.load = { ...cargo, g, lift: spectacle(scene, g.userData.spec, true) }
    }
    const q = p.load
    for (const k of ['hinge', 'height', 'pitch', 'bank']) q[k] += (cargo[k] - q[k]) * t
    const at = loadPosition(p.x, p.z, p.a, p.pitch, q.slot, q.hinge, q.pitch)
    q.x = at.x
    q.y = p.y + q.height
    q.z = at.z
    q.angle = p.a + q.hinge
    q.g.visible = p.root.visible
    q.g.position.set(q.x, q.y, q.z)
    q.g.rotation.set(q.pitch, -q.angle, q.bank, 'YXZ')
    q.lift.draw({ x: p.x, y: p.y, z: p.z, angle: p.a, pitch: p.pitch }, q, p.root.visible ? 1 : 0)
  }
  function remove(p) {
    detach(p)
    p.look?.dispose()
    p.look = null
    p.hood = null
    p.applied = 0
    p.root?.release?.()
    p.root?.removeFromParent()
    p.sprite?.removeFromParent()
    p.legs = null
    if (p.sprite) {
      p.sprite.material.map.dispose()
      p.sprite.material.dispose()
    }
    p.sprite = p.root = null
  }
  function clear() {
    if (state.wp?.follow?.id && peers.has(state.wp.follow.id)) state.wp = null
    for (const p of peers.values()) remove(p)
    live.disconnect()
    peers.clear()
    connected = false
    last = ''
    sent = 0
    show()
  }
  function position() {
    const { P, shop } = state
    const riding = state.ride?.riding?.p
    const pilot = riding ?? state.ride?.flight?.p
    // A typed variant of the existing ride packet. Older tabs hide the
    // aircraft and racehorses just like passengers or riders at the fair.
    if (pilot)
      return [
        round(pilot.x),
        round(pilot.y),
        round(pilot.z),
        round(turn(pilot.angle)),
        round(pilot.pitch),
        round(pilot.plane ? turn(pilot.bank + pilot.roll) : pilot.bank),
        -3,
        state.paused ? -1 : state.epoch,
        riding ? 2 + riding.style : pilot.plane ? seaplaneRide : 1,
      ]
    const f = P.walk ? driver.g.position : P
    const id = getCar().root.userData.i
    const model =
      shop || (state.ride && !state.ride.bowling && !state.ride.golf)
        ? -3
        : P.walk
          ? -2
          : P.spec.boat
            ? P.spec.kind
            : id == null
              ? 40
              : id < 0
                ? -1
                : roadSlot(id)
    const extra = hasHood(model) ? getCar().hood?.raised : hasBeacons(model) && state.beacons
    const lights = (state.lights || 0) + failureStep * (getCar().wear?.faults?.out || 0)
    const style =
      (getCar().styleCode || 0) + (hasWing(model) ? P.wing : extra ? 1 : 0) * lightFlag + lampStep * lights
    const rotating = model >= -1 && !P.walk && (P.flip || P.roll)
    const hoist = !rotating && model >= 0 && P.spec.forks && state.freight?.status
    const t = model === recoveryTruck && state.tow?.hooked ? state.tow : null
    return [
      round(f.x),
      round(f.y + (!P.walk && P.spec.bike ? P.nose || 0 : 0)),
      round(f.z),
      round(turn(P.walk ? -driver.g.rotation.y : P.angle + (P.spinTurn || 0))),
      P.walk ? 0 : round((P.pitch || 0) + (P.spec.bike ? P.tip || 0 : 0)),
      P.walk ? 0 : round((P.bank || 0) + (P.spec.bike ? P.balance || 0 : 0)),
      model,
      state.paused || state.live?.browsing || state.job || shop ? -1 : state.epoch,
      ...(model >= -1 && (style || t || rotating || hoist) ? [style] : []),
      ...(hoist ? [round(hoist.height), round(hoist.tilt), hoist.carrying ? hoist.load.kind : 0] : []),
      ...(rotating && !t ? [round(turn(P.flip)), round(turn(P.roll))] : []),
      ...(t
        ? [t.slot, round(t.hinge), round(Math.max(-6, Math.min(6, t.y - P.y))), round(t.pitch), round(t.bank)]
        : []),
    ]
  }
  function send(force = false) {
    if (!connected || socket?.readyState !== 1 || socket.bufferedAmount > 4096) return
    const now = performance.now()
    if (now - ack > 34000) {
      socket.close()
      return
    }
    if (live.active && now - sent > 950) force = true
    if (!force && now - sent < 10000 && !peers.size) return
    const message = JSON.stringify(position())
    if (!force && last === message && now - sent < 10000) return
    socket.send(message)
    sent = now
    last = message
  }
  function receive(id, pos, lights = 0) {
    let p = peers.get(id)
    if (!p) {
      p = { id }
      peers.set(id, p)
    }
    if (!pos) return
    const [x, y, z, a, pitch, bank, model] = pos
    const kind = model === -3 && pos[7] >= 1 && pos[7] <= seaplaneRide ? -3 - pos[7] : model
    const [flip, roll] = pos.length === 10 ? pos.slice(8) : [0, 0]
    if (p.kind !== kind || Math.hypot(x - p.x, z - p.z) > 18 || !p.target) {
      if (p.kind !== kind) remove(p)
      Object.assign(p, { x, y, z, a, pitch, bank, kind, flip, roll })
      p.forkHeight = p.forkTilt = 0
    }
    p.lights = lights % failureStep
    p.failedLamps = Math.floor(lights / failureStep)
    p.styleCode = (pos[7] || 0) % lightFlag
    p.beacons = hasBeacons(kind) && pos[7] >= lightFlag
    p.raised = hasHood(kind) && pos[7] >= lightFlag
    p.wingTarget = hasWing(kind) ? Math.floor((pos[7] || 0) / lightFlag) : 0
    p.target = { x, y, z, a, pitch, bank, flip, roll }
    if (pos.length === 11) {
      const [height, tilt, kind] = pos.slice(8)
      p.target.forks = { height, tilt, kind }
    }
    if (kind === recoveryTruck && pos.length === 13) {
      const [slot, hinge, height, pitch, bank] = pos.slice(8)
      p.target.cargo = { slot, hinge, height, pitch, bank }
    }
  }
  // Spread new arrivals along the same street. Never move a returning driver.
  function spaceStart() {
    const P = state.P,
      [x, z, a, name] = starts[0]
    if (P.walk || P.speed > 0.1 || Math.hypot(P.x - x, P.z - z) > 0.5 || location.search.includes('start='))
      return
    const occupied = (x, z) =>
      [...peers.values(), ...state.traffic].some((p) => Math.hypot(x - p.x, z - p.z) < 6)
    if (!occupied(x, z)) return
    for (const d of [11, 22, 33, 44, -11, -22]) {
      const r = nearest(x + d * Math.sin(a), z - d * Math.cos(a))
      if (r.name !== name || occupied(r.x, r.z)) continue
      Object.assign(P, { x: r.x, z: r.z, y: terrain(r.x, r.z) })
      break
    }
  }
  function connect() {
    if (offline || document.hidden || socket) return
    show()
    const ws = (socket = new WebSocket(address))
    const timeout = setTimeout(() => {
      if (socket === ws && !connected) ws.close()
    }, 16000)
    ws.onmessage = (e) => {
      if (socket !== ws) return
      ack = performance.now()
      const [op, id, pos, lights] = JSON.parse(e.data)
      if (op === 'hello') {
        clearTimeout(timeout)
        attempt = 0
        connected = true
        for (const [key, value, flags] of pos) receive(key, value, flags)
        if (first) {
          spaceStart()
          first = false
        }
        send(true)
        live.connect(id)
        timer = setInterval(send, 110)
      } else if (op === 'move') {
        receive(id, pos, lights)
        return
      } else if (op === 'horn') {
        nearbyHorn(id)
        return
      } else if (op === 'hit') {
        if (pos[0] === state.epoch && pos[1] === position()[6] && !state.paused && !state.job && !state.shop)
          collide(pos)
        return
      } else if (op === 'join') {
        receive(id, null)
        last = ''
      } else if (op === 'left') {
        const p = peers.get(id)
        if (p && state.wp?.follow === p) state.wp = null
        if (p) remove(p)
        peers.delete(id)
      } else return live.message(op, id, pos)
      show()
    }
    ws.onclose = () => {
      clearTimeout(timeout)
      if (socket !== ws) return
      socket = null
      clearInterval(timer)
      clear()
      if (!offline && !document.hidden)
        retry = setTimeout(connect, Math.min(30000, 900 * 2 ** attempt++) + Math.random() * 450)
    }
  }
  function stop() {
    clearInterval(timer)
    clearTimeout(retry)
    const ws = socket
    socket = null
    ws?.close(1000)
    clear()
  }
  button.onclick = () => {
    offline = !offline
    offline ? stop() : connect()
    button.blur()
  }
  // Let a host switch apps briefly to send the invitation. A hidden
  // player still leaves after a short grace period, or on pagehide.
  let hidden
  document.addEventListener('visibilitychange', () => {
    clearTimeout(hidden)
    if (!document.hidden) return connect()
    if (live.active) hidden = setTimeout(stop, 32000)
    else stop()
  })
  window.addEventListener('pagehide', stop)
  window.addEventListener('pageshow', connect)
  window.addEventListener('online', connect)
  connect()
  // Refresh the open map without restarting physics or rebuilding its directory.
  setInterval(() => {
    if (state.paused && !state.garage && !state.photo && connected && !document.hidden) redraw(state, true)
  }, 500)

  function make(p) {
    if (p.kind === seaplaneKind) {
      p.root = kestrel()
      p.prop = p.thrust = 0
      scene.add(p.root)
    } else if (p.kind <= -5) {
      p.root = thoroughbred(-p.kind - 5, true, true)
      p.phase = p.pace = 0
      scene.add(p.root)
    } else if (p.kind === -4) {
      p.root = rescueCraft()
      p.gear = 1
      scene.add(p.root)
    } else if (p.kind === -2) {
      // Share the actor's tailored materials and meshes. Copy only the transforms.
      p.root = driver.g.clone()
      scene.add(p.root)
      const joints = new Map()
      function pair(src, dst) {
        joints.set(src, dst)
        src.children.forEach((c, i) => pair(c, dst.children[i]))
      }
      pair(driver.g, p.root)
      p.legs = driver.limbs.map(({ hip, shoulder, knee, s }) => ({
        hip: joints.get(hip),
        shoulder: joints.get(shoulder),
        knee: joints.get(knee),
        s,
      }))
      p.phase = 0
    } else if (p.kind === 41 || p.kind === 42) {
      p.root = watercraft(p.kind, 4)
      scene.add(p.root)
    } else {
      p.root = trafficCar(scene, p.kind)
      if (hasHood(p.kind)) p.hood = foldingRoof(p.root, p.root.userData.type, p.raised)
      showRider(p.root, true)
    }
    const texture = canvas(384, 104, (g, w, h) => {
      g.fillStyle = '#0b2335'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#5ef4d1'
      g.fillRect(0, 0, 12, h)
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.font = 'bold 54px Arial'
      g.fillText('Driver ' + p.id.slice(0, 4).toUpperCase(), w / 2 + 5, 71)
    })
    p.sprite = new T.Sprite(new T.SpriteMaterial({ map: texture, depthWrite: false, transparent: true }))
    scene.add(p.sprite)
  }
  return (dt, focus) => {
    for (const p of peers.values()) {
      if (!p.target) continue
      const oldX = p.x,
        oldZ = p.z,
        t = 1 - Math.exp(-dt * 16)
      for (const k of ['x', 'y', 'z', 'pitch']) p[k] += (p.target[k] - p[k]) * t
      // The bank angle crosses ±π during an aileron roll.
      p.bank = turn(p.bank + turn(p.target.bank - p.bank) * t)
      p.a += turn(p.target.a - p.a) * t
      // Local scenery reacts to the same motion that is drawn. Do not
      // infer a velocity across teleports, zero-length frames or spawns.
      if (p.kind >= -1 && p.z > 739 && p.z < 825 && p.x > -55 && p.x < 265 && dt > 0) {
        const m = (p.motion ??= {})
        m.x = p.x
        m.y = p.y
        m.z = p.z
        m.angle = p.a
        m.vx = (p.x - oldX) / dt
        m.vz = (p.z - oldZ) / dt
        m.speed = Math.hypot(m.vx, m.vz)
        if (m.speed > 110) m.speed = 0
      } else if (p.motion) p.motion.speed = 0
      for (const k of ['flip', 'roll']) {
        const v = turn(p[k] + turn(p.target[k] - p[k]) * t)
        p[k] = Math.abs(v) < 0.004 ? 0 : v
      }
      const dist = Math.hypot(focus.x - p.x, focus.z - p.z)
      const aircraft = p.kind === -4 || p.kind === seaplaneKind
      if (p.kind === -3 || dist > (aircraft ? (mobile ? 386 : 914) : Math.min(far, 320))) {
        if (p.root) remove(p)
        continue
      }
      const close = aircraft ? Math.hypot(dist, focus.y - p.y) < 7.14 : dist < (p.kind === -2 ? 0.42 : 0.95)
      if (!p.root) make(p)
      if (p.root.userData.spec?.popups) positionPods(p.root.children[0], p.lights, dt)
      if (hasWing(p.kind)) {
        actuate(p, p.wingTarget, dt)
        setTrim(p.root.children[0], 1, p.wingRise, p.airBrake)
      }
      if (p.hood) {
        p.hood.raised = p.raised
        p.hood.step(dt)
      }
      if (p.kind >= -1 && p.styleCode !== (p.applied || 0)) {
        p.look ??= materials(p.root)
        p.look.apply(p.styleCode)
        p.applied = p.styleCode
      }
      const live = state.trial?.live
      const rival = live?.rows.find((r) => r.id === p.id)
      // Spectators can watch the start. Keep other groups occupying the
      // same boxes out of the race camera and clear the finish line.
      const obstructs = live && dist < 21 && (!rival || rival.finish || rival.retired)
      p.root.visible = !close && !obstructs
      p.root.position.set(p.x, p.y, p.z)
      if (p.kind === -4) {
        const pad = Math.hypot(p.x - deck.x, p.z - deck.z) < 23
        const gear = p.y - (pad ? deck.y : terrain(p.x, p.z)) < 18 ? 1 : 0
        p.gear += (gear - p.gear) * (1 - Math.exp(-dt * 2.21))
        p.root.fly(state.time * 31.71, p.gear, state.time)
      }
      if (p.kind === seaplaneKind) {
        const speed = Math.hypot(p.x - oldX, p.z - oldZ) / Math.max(0.001, dt)
        p.thrust += (Math.min(1, 0.17 + speed / 46) - p.thrust) * (1 - Math.exp(-dt * 5))
        p.prop = turn(p.prop + dt * 109.7 * p.thrust)
        p.root.fly(p.prop, p.pitch, state.time, p.thrust)
      } else if (p.kind <= -5) {
        const speed = Math.min(21, Math.hypot(p.x - oldX, p.z - oldZ) / Math.max(0.001, dt))
        p.pace += (speed - p.pace) * (1 - Math.exp(-dt * 5.882))
        p.phase = (p.phase + (dt * Math.min(1, p.pace)) / tempo(p.pace)) % 1
        if (p.root.visible) p.root.stride(p.phase, p.pace, state.time, Math.max(0, p.pace - 16) / 5)
      }
      signal(p.root, p.beacons, state.time)
      if (p.kind === seaplaneKind) p.root.pose(p, p.a, p.bank)
      else p.root.rotation.set(p.pitch, -p.a, p.bank, 'YXZ')
      if (p.kind >= -1)
        airPose(p.root, networkBody(p.kind), p.pitch, p.a, p.bank, p.flip, p.roll, p.root.userData.spec?.bike)
      if (p.root.carriage) {
        const f = p.target.forks
        p.forkHeight += ((f?.height ?? 0) - p.forkHeight) * t
        p.forkTilt += ((f?.tilt ?? 0) - p.forkTilt) * t
        p.root.carriage.pose(p.forkHeight, p.forkTilt)
        carry(p.root, f?.kind ?? 0)
      }
      if (p.load || p.target.cargo) drawLoad(p, t)
      if (p.kind === -2) {
        const d = Math.hypot(p.x - oldX, p.z - oldZ)
        p.phase += d * 3.3
        for (const j of p.legs) {
          const swing = j.s * Math.sin(p.phase) * Math.min(0.58, (d / Math.max(dt, 0.001)) * 0.18)
          j.hip.rotation.x = swing
          j.shoulder.rotation.x = -swing * 0.76
          j.knee.rotation.x = Math.max(0, -swing)
        }
      }
      p.sprite.position.set(
        p.x,
        p.y + (aircraft ? 6.588 : p.kind <= -5 ? 3.156 : p.kind === -1 ? 5.2 : 2.52),
        p.z,
      )
      const w = rival
        ? Math.max(0.94, dist * (mobile ? 0.137 : 0.105))
        : Math.max(1.6, dist * (mobile ? 0.19 : 0.14))
      p.sprite.scale.set(w, w * 0.27, 1)
      p.sprite.visible = !close && !obstructs && dist < (mobile ? 90 : 160)
    }
  }
}
