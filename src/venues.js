import { premises, depth, floors, dove, poundland, restaurant, takeaways, boutique } from './fixtures.js'
import * as T from 'three'
import { canvas, clamp, scenery, cube, pole, orb, tau, label, mesh, blob, tile } from './art.js'
import { character } from './people.js'
import { data } from './streets.js'
import * as audio from './audio.js'
import { glazing } from './shopwindow.js'
const black = 0x202222,
  yellow = 0xffbc12,
  steel = 0x979b9f,
  walnut = 0x522b20
const brands = ['Poundland', "McDonald's"]
const entries = data.shops.filter((s) => s[6] === 'A23' && brands.includes(s[4]))
export function forecourt(p, automatic) {
  if (p.walk || p.air > 0) return
  return entries.find(([x, z, a, w]) => {
    const dx = p.x - x,
      dz = p.z - z,
      c = Math.cos(a),
      s = Math.sin(a)
    const depth = dz * c - dx * s,
      u = dx * c + dz * s
    return (
      depth > 0 &&
      depth < (automatic ? 3.45 : 10.3) &&
      Math.abs(u) < (automatic ? 2.06 : w / 2 + 0.5) &&
      (!automatic || Math.cos(a - p.angle) > 0.62)
    )
  })
}
export function customShop(shop) {
  return entries.includes(shop) || (shop[6] === "St James's Street" && Object.hasOwn(premises, shop[4]))
}
function graphic(width, height, draw) {
  return new T.MeshBasicMaterial({
    map: canvas(width, height, draw),
  })
}
function floorFinish(pub, w, d) {
  const tex = canvas(1024, 1024, (g) => {
    for (let j = 0; j < (pub ? 32 : 8); j++) {
      for (let k = -1; k < (pub ? 3 : 8); k++) {
        const x = pub ? k * 360 + ((j * 173) % 360) : k * 128,
          y = j * (pub ? 32 : 128)
        const light = Math.sin(k * 172 + j * 43) + 1
        g.fillStyle = pub ? 'hsl(21,40%,' + (21 + light * 5) + '%)' : 'hsl(36,11%,' + (74 + light * 3) + '%)'
        g.fillRect(x, y, pub ? 360 : 128, pub ? 32 : 128)
        g.fillStyle = '#14121144'
        g.fillRect(x, y, 2, pub ? 32 : 128)
        g.fillRect(x, y, pub ? 360 : 128, 2)
        if (pub)
          for (let i = 0; i < 19; i++) {
            g.fillStyle = '#d8ac8420'
            g.fillRect(x + Math.sin(i * k) * 68, y + ((i * 7 + j * 21) % 31), 120 + ((i * 17) % 170), 0.63)
          }
      }
    }
    for (let k = 0; k < 26000; k++) {
      g.fillStyle = k % 2 ? '#19141019' : '#f7f0dc22'
      g.fillRect((k * 193.31) % 1024, Math.abs(Math.sin(k * 16) * 1024), 2, 1)
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(w / 5, d / 5)
  return new T.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.02,
    roughness: pub ? 0.53 : 0.37,
  })
}
function food(g, x, y, r, k) {
  g.save()
  g.translate(x, y)
  g.scale(r / 85, r / 85)
  if (k === 1) {
    for (let j = -5; j < 6; j++) {
      g.fillStyle = j % 2 ? '#ffa822' : '#ffcc47'
      g.fillRect(j * 10 - 5, -75 + Math.abs(j % 4) * 9, 9, 117)
    }
    g.fillStyle = '#d62812'
    g.beginPath()
    g.moveTo(-67, -22)
    g.lineTo(67, -22)
    g.lineTo(51, 72)
    g.lineTo(-51, 72)
    g.fill()
    g.fillStyle = '#ffca22'
    g.font = 'bold 61px Arial'
    g.fillText('M', 0, 46)
  } else if (k === 2) {
    g.fillStyle = '#6d3015'
    g.fillRect(-38, -65, 76, 133)
    g.fillStyle = '#fff9f3'
    g.fillRect(-42, -72, 84, 11)
    g.fillStyle = '#c42c14'
    g.fillRect(-38, -40, 76, 82)
    g.fillStyle = 'white'
    g.font = 'italic bold 23px Georgia'
    g.fillText('Cola', 0, 8)
  } else {
    for (const [y, h, c] of [
      [49, 25, '#c2782c'],
      [32, 17, '#64321b'],
      [19, 11, '#ffb816'],
      [6, 12, '#6d9433'],
      [-8, 21, '#633116'],
      [-22, 12, '#ffc63e'],
      [-42, 30, '#dc8d36'],
    ]) {
      g.fillStyle = c
      g.beginPath()
      g.ellipse(0, y, 77, h, 0, 0, tau)
      g.fill()
    }
    for (let i = 0; i < 27; i++) {
      g.fillStyle = '#fae0a3'
      g.fillRect(59 * Math.cos(i * 11), -52 + Math.sin(i * 3) * 13, 5, 2)
    }
  }
  g.restore()
}
const meals = ['Big Mac', 'Fries', 'Cola']
const menuBoard = (vertical = false, heading = 'Make it a meal', shade = '#212625') =>
  graphic(vertical ? 384 : 1024, 512, (g, w, h) => {
    g.fillStyle = vertical ? '#f9f8ef' : shade
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    g.fillStyle = '#fbbb12'
    g.font = '900 55px Arial'
    g.fillText(vertical ? 'Order here' : heading, w / 2, 82)
    for (let k = 0; k < 3; k++) {
      const x = vertical ? 87 : 181 + 331 * k,
        y = vertical ? 153 + k * 126 : 258
      food(g, x, y, vertical ? 55 : 134, k)
      g.fillStyle = vertical ? '#222' : '#fff'
      g.font = 'bold ' + (vertical ? 29 : 43) + 'px Arial'
      g.fillText(meals[k], vertical ? 243 : x, vertical ? y + 10 : 446)
    }
  })
export function worker(room, x, z, color, hat = false) {
  const rig = character()
  rig.g.position.set(x, 0, z)
  rig.g.rotation.y = Math.PI
  room.add(rig.g)
  const torso = rig.chest
  for (const { geo, node, color: c } of rig.parts) {
    const parent = node.parent
    const uniform = parent === torso || rig.limbs.some((l) => l.shoulder === parent)
    mesh(node, geo, uniform ? color : c.getHex(), 0, 0, 0)
  }
  if (hat) {
    mesh(rig.head, orb, black, 0, 0.111, 0, 0.34, 0.197, 0.34)
    mesh(rig.head, cube, black, 0, 0.093, -0.146, 0.27, 0.036, 0.191)
    mesh(rig.head, cube, yellow, 0, 0.15, -0.164, 0.056, 0.047, 0.01)
    mesh(torso, cube, 0xf8e6be, -0.102, 0.297, -0.153, 0.103, 0.049, 0.01)
  }
  return (t) => {
    rig.limbs[0].shoulder.rotation.x = 0.51 + 0.41 * Math.sin(t * 1.81 + x)
    rig.limbs[0].elbow.rotation.x = 0.71 + 0.28 * Math.cos(t * 1.4 + x)
    rig.head.rotation.y = 0.327 * Math.cos(t * 1.131 + x)
  }
}
export function venue(item, sky, vehicle, scene, announce, renderer) {
  const name = item[4],
    pub = name === 'The Black Dove',
    mac = name === "McDonald's"
  const [halfW, halfD, ceiling, entry, stair] = premises[name]
  const market = name === 'Poundland'
  const room = new T.Scene()
  room.background = new T.Color(pub ? 0x251a15 : 0xbecbce)
  room.environment = sky
  room.environmentIntensity = pub ? 0.21 : 0.53
  room.add(new T.HemisphereLight(pub ? 0xffd8a8 : 0xfff9f1, pub ? 0x614533 : 0xa8a097, pub ? 1.12 : 1.78))
  const { put, b, finish } = scenery(room)
  const bulbs = new T.MeshBasicMaterial({
    color: new T.Color(2.8, 2.01, 1.39),
  })
  const neon = new T.MeshBasicMaterial({
    color: new T.Color(2, 2, 1.93),
  })
  const blocks = [],
    crew = [],
    kiosks = []
  const block = (x, z, w, d, level = 0) => {
    blocks.push({
      x,
      z,
      w,
      d,
      level,
    })
    if (w < 5 && d < 8)
      put(tile, blob, x, level ? -depth + 0.019 : 0.019, z, w * 1.6, 1, d * 1.36, 0, 0, 0, false)
  }
  const cylinder = (c, x, y, z, r, h) => put(pole, c, x, y, z, r, h, r)
  const sign = (str, bg = '#143233', ink = '#fffdf7', font = 'bold 81px Arial') => label(str, bg, ink, font)
  const point = (x, y, z, p, c = 0xffc076, r = 6) => {
    const bulb = new T.PointLight(c, p, r, 1.74)
    bulb.position.set(x, y, z)
    room.add(bulb)
  }
  const floor = floorFinish(pub, halfW * 2, halfD * 2)
  const levelWall = pub ? 0x15292c : mac ? 0xb58557 : 0xe5e4db
  const metal = new T.MeshStandardMaterial({
    color: 0xcbb28a,
    roughness: 0.29,
    metalness: 0.72,
  })
  b(pub ? walnut : 0xe3e2dc, 0, ceiling + 0.055, 0, halfW * 2, 0.11, halfD * 2)
  for (const d of [-1, 1]) {
    b(levelWall, halfW * d, ceiling / 2, 0, 0.17, ceiling, halfD * 2)
    b(levelWall, 0, ceiling / 2, halfD * d, halfW * 2, ceiling, 0.17)
  }
  const pane = glazing(item, scene, renderer)
  const ctx = {
    pane,
    pub,
    b,
    put,
    block,
    cylinder,
    point,
    sign,
    bulbs,
    neon,
    metal,
    floor,
    room,
    kiosks,
    name,
    stair,
    W: halfW,
    D: halfD,
    staff: (...args) => crew.push(worker(room, ...args)),
  }
  floors(ctx)
  if (!pub) {
    const sunlight = new T.DirectionalLight(0xffffed, 1.46)
    sunlight.position.set(7, 20, 11)
    room.add(sunlight)
    if (!market) {
      for (let x = -(halfW - 1); x < halfW; x += 2.04) {
        for (let z = -halfD + 1; z < halfD; z += 2.16) {
          cylinder(black, x, ceiling - 0.024, z, 0.249, 0.046)
          cylinder(neon, x, ceiling - 0.051, z, 0.204, 0.017)
        }
      }
      for (let z = -halfD; z < halfD; z += 1.215) b(0xbab8b3, 0, ceiling - 0.009, z, halfW * 2, 0.016, 0.013)
    }
    const left = market ? -7.9 : -halfW + 0.13,
      right = market ? 11.42 : halfW - 0.13
    b(pane, (left + right) / 2, 1.391, halfD - 0.111, right - left, 2.782, 0.038)
    for (let x = left; x < right; x += 1.523) b(black, x, 1.397, halfD - 0.159, 0.074, 2.795, 0.096)
    b(steel, (left + right) / 2, 1.097, halfD - 0.192, right - left, 0.061, 0.107)
    b(sign('EXIT    ↑', '#126343'), entry, 2.601, halfD - 0.209, 1.06, 0.264, 0.071, Math.PI)
  }
  if (market) poundland(ctx)
  else if (mac) {
    const board = [
        menuBoard(false, 'McCafé', '#523f33'),
        menuBoard(),
        menuBoard(false, 'Sides & Drinks', '#18382d'),
      ],
      screen = menuBoard(true)
    const arches = graphic(256, 256, (g) => {
      g.fillStyle = '#153527'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#ffcd00'
      g.scale(0.87, 0.87)
      g.translate(10, 25)
      g.fill(
        new Path2D(
          'm195.8 17.933c23.3 0 42.2 98.3 42.2 219.7h34c0-130.7-34.3-236.5-76.3-236.5-24 0-45.2 31.7-59.2 81.5-14-49.8-35.2-81.5-59-81.5-42 0-76.2 105.7-76.2 236.4h34c0-121.4 18.7-219.6 42-219.6s42.2 90.8 42.2 202.8h33.8c0-112 19-202.8 42.3-202.8',
        ),
      )
    })
    restaurant({
      ...ctx,
      arches,
      board,
      screen,
    })
  } else if (pub) dove(ctx)
  else if (name === 'Prowler') boutique(ctx)
  else takeaways(ctx)
  finish()
  return interact({
    pane,
    room,
    item,
    vehicle,
    scene,
    announce,
    halfW,
    halfD,
    mac,
    pub,
    blocks,
    kiosks,
    crew,
  })
}
function interact({
  pane,
  room,
  item,
  vehicle,
  scene,
  announce,
  halfW: W,
  halfD: D,
  mac,
  pub,
  blocks,
  kiosks,
  crew,
}) {
  const car = vehicle?.root,
    shadow = vehicle?.shadowMesh
  const [, , ceiling, entry, stair] = premises[item[4]]
  const initial = {
    x: entry,
    z: D - (car ? 4.45 : 1.03),
    a: item[4] === 'Souvlaki Greekery' ? 0.354 : pub ? 0.193 : 0,
    y: 0,
    v: 0,
    walk: !car,
  }
  const p = {
    ...initial,
    odometer: 0,
  }
  const onStair = (x, z) =>
    stair && Math.abs(x - stair.x) < stair.width / 2 && (z - stair.top) * (z - stair.end) <= 0
  const stairY = (z) => -depth * clamp((z - stair.top) / (stair.end - stair.top), 0, 1)
  const atCounter = () => p.z < (p.walk ? -1.76 : 0.77)
  let hood = false
  const parked = {
    x: 0,
    z: 0,
    a: 0,
  }
  let t = 0,
    orbit = 0,
    pitch = 0,
    order = null,
    depart = false,
    selection = 0
  const help = document.querySelector('#help')
  const gauges = document.querySelector('#gauges')
  const panel = document.createElement('div')
  panel.id = 'kiosk'
  panel.hidden = true
  document.body.append(panel)
  if (car) {
    room.add(car, shadow)
    car.visible = vehicle.body.visible = true
    vehicle.body.rotation.z = 0
    vehicle.body.position.y = 0
  }
  function reset() {
    Object.assign(p, initial)
    orbit = pitch = 0
  }
  const dist = (q) => Math.hypot(p.x - q.x, p.z - q.z)
  const nearScreen = () => mac && kiosks.some((q) => dist(q) < (p.walk ? 1.84 : 3.77))
  function choose(i) {
    selection = (i + 3) % 3
    for (let [j, btn] of [...panel.querySelectorAll('button')].entries())
      btn.classList.toggle('selected', selection === j)
  }
  function submit(i) {
    order = {
      number: Math.floor(100 + t) % 1000,
      label: meals[i],
      ready: t + 4,
      collected: false,
    }
    panel.hidden = true
    announce('Order ' + order.number, order.label + ' · Collect at the counter')
  }
  function kiosk() {
    p.v = 0
    panel.innerHTML = '<small>A23 · Self service</small><h2>Choose your order</h2>'
    for (let [i, name] of meals.entries()) {
      const option = document.createElement('button')
      const tile = canvas(240, 205, (g) => {
        g.textAlign = 'center'
        food(g, 120, 106, 97, i)
      })
      option.append(tile.image, document.createTextNode(name))
      tile.dispose()
      option.onclick = () => submit(i)
      panel.append(option)
    }
    const hint = document.createElement('p')
    hint.textContent = 'A / D  Select     ·     E  Order     ·     Esc  Cancel'
    panel.append(hint)
    panel.hidden = false
    choose(0)
  }
  function key(code) {
    if (!panel.hidden) {
      if (['KeyA', 'ArrowLeft'].includes(code)) choose(selection - 1)
      if (['KeyD', 'ArrowRight'].includes(code)) choose(selection + 1)
      if (['KeyE', 'Enter'].includes(code)) submit(selection)
      if (code === 'Escape') panel.hidden = true
      return true
    }
    if (code === 'KeyC' && car && !p.walk) {
      hood = !hood
      return true
    }
    if (code === 'KeyR') {
      reset()
      return true
    }
    if (code === 'KeyE' && mac && atCounter() && order && !order.collected) {
      if (t < order.ready) announce('Preparing ' + order.label, 'Order ' + order.number)
      else {
        order.collected = true
        announce(order.label + ' collected', 'Order ' + order.number + ' · Enjoy!')
      }
      return true
    }
    if (code === 'KeyE' && nearScreen() && (!order || order.collected)) {
      kiosk()
      return true
    }
    if (code === 'KeyF' && car) {
      if (!p.walk) {
        p.v = 0
        Object.assign(parked, {
          x: p.x,
          z: p.z,
          a: p.a,
        })
        for (const side of [1, -1]) {
          const x = p.x + Math.cos(p.a) * 1.63 * side,
            z = p.z + Math.sin(p.a) * 1.63 * side
          if (free(x, z, 0.27)) {
            Object.assign(p, {
              x,
              z,
              walk: true,
            })
            break
          }
        }
        if (!p.walk) announce('No space beside the car', 'Move into a wider part of the aisle')
      } else if (dist(parked) < 3.35 && p.y > -0.1) {
        Object.assign(p, parked, {
          walk: false,
        })
        orbit = pitch = 0
      } else announce('Move nearer your car', 'F to drive')
      return true
    }
    return false
  }
  function free(x, z, r) {
    if (Math.abs(x) > W - r - 0.17 || Math.abs(z) > D - r - 0.18) return false
    const level = p.y < -depth / 2 ? 1 : 0
    if (stair) {
      if (
        !p.walk &&
        Math.abs(x - stair.x) < stair.width / 2 + r &&
        z > Math.min(stair.top, stair.end) - r &&
        z < Math.max(stair.top, stair.end) + r
      )
        return false
      if (onStair(x, z) && Math.abs(p.y - stairY(z)) > 0.26) return false
    }
    if (
      blocks.some(
        (q) => level === q.level && Math.abs(x - q.x) < r + q.w / 2 && Math.abs(z - q.z) < r + q.d / 2,
      )
    )
      return false
    if (p.walk && car) {
      const dx = x - parked.x,
        dz = z - parked.z,
        c = Math.cos(parked.a),
        s = Math.sin(parked.a)
      if (Math.abs(dx * c + dz * s) < 1.23 && Math.abs(dz * c - dx * s) < 2.63) return false
    }
    return true
  }
  function fits(x, z, a) {
    if (p.walk) return free(x, z, 0.239)
    return [-1.36, 0, 1.36].every((u) => free(x + u * Math.sin(a), z - u * Math.cos(a), 1.01))
  }
  function drive(keys, dt) {
    const gas = +!!keys.w - !!keys.s,
      steer = +!!keys.d - !!keys.a
    let dx, dz
    if (!p.walk) {
      const target = keys.brake ? 0 : gas * (gas > 0 ? 7 : 4.3)
      p.v += clamp(target - p.v, -dt * 12, dt * 10)
      const a = p.a + steer * clamp(p.v * 0.52, -1.76, 1.76) * dt
      if (fits(p.x, p.z, a)) p.a = a
      dx = Math.sin(p.a) * p.v * dt
      dz = -Math.cos(p.a) * p.v * dt
      p.odometer += p.v * dt
      vehicle.wheels.forEach(({ hub, rim }, i) => {
        if (i % 2 === 0) hub.rotation.y = -steer * 0.43
        rim.rotation.x = -p.odometer / 0.35
      })
    } else {
      const step = (dt * (keys.boost ? 4.5 : 2.66)) / Math.max(1, Math.hypot(gas, steer))
      dx = (gas * Math.sin(p.a) + steer * Math.cos(p.a)) * step
      dz = (-gas * Math.cos(p.a) + steer * Math.sin(p.a)) * step
    }
    if (fits(p.x + dx, p.z, p.a)) p.x += dx
    else if (Math.abs(dx) > Math.abs(dz)) p.v = 0
    if (fits(p.x, p.z + dz, p.a)) p.z += dz
    else if (Math.abs(dz) > Math.abs(dx)) p.v = 0
    if (onStair(p.x, p.z)) p.y = stairY(p.z)
    else if (stair) p.y = p.y < -depth / 2 ? -depth : 0
    if (!p.walk && p.z > D - 2.69 && Math.abs(p.x - entry) < 1.66 && dz > 0) depart = true
  }
  function update(keys, dt, camera) {
    t += dt
    for (const animate of crew) animate(t)
    if (!panel.hidden) return
    for (let i = 0, n = Math.ceil(dt / 0.012); i < n; i++) drive(keys, dt / n)
    if (!p.walk) {
      car.position.set(p.x, 0.009, p.z)
      car.rotation.set(0, -p.a, 0)
      shadow.position.set(p.x, 0.028, p.z)
      shadow.rotation.set(0, -p.a, 0)
      const a = p.a + orbit + (keys.rear ? Math.PI : 0)
      let boom = 0
      const s = Math.sin(a),
        c = Math.cos(a)
      for (let r = 0.15; r < 4.86; r += 0.15) {
        if (!free(p.x - r * s, p.z + r * c, 0.119)) break
        boom = r
      }
      if (hood || boom < 2.43) {
        camera.position.set(p.x + s * 1.18, 1.39, p.z - c * 1.18)
        camera.rotation.set(pitch - 0.067, -a, 0, 'YXZ')
      } else {
        camera.position.set(p.x - boom * s, clamp(2.37 + pitch, 1.76, ceiling - 0.36), p.z + boom * c)
        camera.lookAt(p.x + s * 2.57, 1.078, p.z - c * 2.57)
      }
      camera.fov = 73
      const speed = Math.abs(p.v)
      document.querySelector('#speed').textContent = String(Math.round(speed * 2.237)).padStart(3, '0')
      document.querySelector('#gear').textContent = p.v < -0.05 ? 'R' : '1'
      audio.update(speed * 0.073, keys.w, 0, false)
    } else {
      camera.position.set(p.x, 1.63 + p.y, p.z)
      camera.rotation.set(pitch - 0.035, -p.a, 0, 'YXZ')
      camera.fov = 72
      audio.update(0, 0, 0, true)
    }
    gauges.hidden = p.walk
    camera.updateProjectionMatrix()
    const note = pub
      ? p.y < -2
        ? 'The Snug · stairs beside the partition'
        : 'Snug ↓  Back left, turn towards the windows'
      : order && !order.collected
        ? atCounter()
          ? 'E  Collect ' + order.label
          : 'Order ' + order.number + '  ·  Collect at the counter'
        : nearScreen()
          ? 'E  Order at kiosk'
          : mac
            ? 'Approach a kiosk'
            : stair
              ? p.y < -2
                ? 'PEP&CO  ·  Stairs at the front'
                : 'PEP&CO downstairs  ·  Central stairs'
              : 'WASD  Explore'
    const msg =
      note +
      (car ? (p.walk ? '  ·  F  Drive' : '  ·  F  Get out  ·  C  Camera') : '  ·  Drag to look') +
      '  ·  Esc  Leave'
    if (help.textContent !== msg) help.textContent = msg
  }
  return {
    room,
    name: item[4],
    p,
    key,
    update,
    get order() {
      return order
    },
    get done() {
      return depart
    },
    get ordering() {
      return !panel.hidden
    },
    look(dx, dy) {
      if (!panel.hidden) return
      if (p.walk) p.a += dx * 0.004
      else orbit += dx * 0.004
      pitch = clamp(pitch - dy * 0.004, -1, 1)
    },
    dispose() {
      pane.dispose()
      panel.remove()
      if (car) scene.add(car, shadow)
      const materials = new Set()
      room.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.geometry?.userData.ownedGeometry) o.geometry.dispose()
        if (o.material) materials.add(o.material)
      })
      for (const m of materials)
        if (m !== blob && m.map) {
          m.map.dispose()
          m.dispose()
        }
      audio.update(0, 0, 0, true)
    },
  }
}
