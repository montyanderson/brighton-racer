import { group, scenery, orb, pole, clamp, v } from './art.js'
import { sides, iron, cream, lead } from './siteKit.js'
import { railSound } from './audio.js'
import { bearing, cable, cableY, finish, span, trolley, roll } from './esplanadePlan.js'
import { passenger } from './fairground.js'
import { mobile } from './device.js'
import { seaReach } from './visibility.js'
const gold = 0xffb226
const heading = Math.PI * 0.5 + bearing
const bestKey = 'brighton.zip.best'

function rig(root, other) {
  const axle = group(root)
  axle.rotation.y = -heading
  const cradle = group(axle)
  const harness = group(cradle, 0, -1.85, 0)
  const { b, put, finish } = scenery(harness, true)
  const trim = other ? 0x19c2bd : gold
  b(iron, 0, -0.102, -0.027, 0.473, 0.107, 0.418)
  b(trim, 0, -0.096, 0.191, 0.489, 0.081, 0.047)
  b(iron, 0, 0.154, 0.162, 0.487, 0.485, 0.057)
  for (const s of sides) {
    b(trim, 0.196 * s, 0.713, 0.101, 0.066, 1.572, 0.043, 0, s * 0.076, -0.134)
    b(trim, 0.196 * s, 0.713, -0.185, 0.066, 1.621, 0.046, 0, s * 0.076, 0.221)
    b(iron, 0.117 * s, 1.613, -0.02, 0.038, 0.406, 0.108)
    b(trim, 0.133 * s, 1.826, 0, 0.061, 0.177, 0.467)
    put(pole, lead, 0, 1.91, s * 0.145, 0.153, 0.224, 0.153, 0, Math.PI / 2)
    put(pole, iron, 0, 1.816, s * 0.145, 0.041, 0.384, 0.041, 0, Math.PI / 2)
  }
  b(iron, 0, 1.226, -0.176, 0.61, 0.046, 0.046)
  if (other) {
    passenger({ put }, 0, 0.031, 0, 0, 1, true)
    put(orb, trim, 0, 0.995, 0.006, 0.351, 0.303, 0.367)
    b(cream, 0, 0.971, -0.158, 0.299, 0.041, 0.112)
  }
  finish()
  return { axle, cradle, harness }
}
function move({ axle, cradle }, r, sign) {
  const t = r.distance / span
  const [x, z] = cable(t, sign * 1.47)
  axle.position.set(x, cableY(t), z)
  cradle.rotation.z = 0.241 * r.lean + Math.sin(r.time * 3.8) * 0.032
  cradle.rotation.x = 0.079 * Math.sin(r.time * 2.71) - (r.finish && !r.stopped ? 0.232 : 0)
}
function recorded(seconds) {
  try {
    const last = Number(localStorage.getItem(bestKey))
    if (last && last <= seconds) return false
    localStorage.setItem(bestKey, seconds.toFixed(3))
    return true
  } catch {
    return false
  }
}

// Riders share the surveyed span. Each trolley integrates its own run
// from release until the magnets at the catch platform arrest it.
export function skyride(scene) {
  let root, player, rival
  function board(ticket, position) {
    if (!root) {
      root = group(scene)
      player = rig(root, false)
      rival = rig(root, true)
    }
    root.visible = true
    const me = trolley(),
      opponent = trolley(),
      eye = v(),
      target = v()
    let result = '',
      view = 1,
      look = 0,
      tilt = 0,
      dwell = 0,
      release = 0.86
    const tuck = mobile ? '↑ Tuck' : 'W  Tuck'
    return {
      name: ticket[1],
      passenger: true,
      zip: me,
      opponent,
      key(code) {
        if (code === 'KeyC') {
          view = (view + 1) % 3
          look = tilt = 0
        }
        return ['KeyE', 'Escape', 'KeyF', 'KeyR'].includes(code)
      },
      look(dx, dy) {
        look -= dx * 0.004
        tilt = clamp(tilt - dy * 0.004, -1.11, 1.12)
      },
      step(keys, dt) {
        const step = Math.max(0, dt - release)
        release = Math.max(0, release - dt)
        roll(
          opponent,
          step,
          0.58 + Math.sin(opponent.time * 0.91) * 0.23,
          Math.sin(opponent.time * 0.58) * 0.24,
        )
        roll(me, step, keys.w || keys.boost ? 1 : 0, (keys.d ? 1 : 0) - (keys.a ? 1 : 0), keys.s)
        move(player, me, 1)
        move(rival, opponent, -1)
        player.harness.getWorldPosition(position)
        railSound(me.speed * 0.029)
        if (me.finish && !result) {
          const record = recorded(me.finish)
          const win = !opponent.finish || me.finish < opponent.finish
          result =
            (win ? '1st' : '2nd') +
            '  ·  ' +
            me.finish.toFixed(2) +
            ' s' +
            (record ? '  ·  Personal best' : '')
        }
        if (me.stopped) dwell += dt
        this.done = dwell >= 2.45
        if (result) return result + '  ·  E  Get off'
        const left = Math.ceil(finish - me.distance)
        return (
          (release > 0 ? 'Ready' : left + ' m  ·  ' + Math.round(2.237 * me.speed) + ' mph') +
          '  ·  ' +
          tuck +
          '  ·  C  View  ·  E  Leave'
        )
      },
      camera(camera, sit) {
        camera.far = seaReach
        const t = me.distance / span
        const clear = clamp((me.distance - 0.7) / 13, 0, 1) * clamp((span - me.distance - 3) / 12, 0, 1)
        const { harness } = player
        // At the two gantries a tight view clears the posts, stays below the crossbeam
        // and looks along the cable. Outside the gantries it pulls out to reveal both lanes.
        if (view === 0) {
          sit(null)
          eye.set(0, 0.822, -0.34)
          target.set(0.112, -0.07 + 1.04 * t, -7.86)
        } else {
          sit(harness, 0, 0.025, -0.023, 'zip', me.trim)
          if (view === 1) eye.set(0.216 + 1.736 * clear, 1.18 + 0.047 * clear, 1.734 + 2.72 * clear)
          else eye.set(0.03 + 5.86 * clear, 0.516 - 1.64 * clear, -2.744 - 1.77 * clear)
          target.set(-0.81 * clear, 0.276, -0.286 - clear * (view === 1 ? 1.42 : 0.013))
        }
        camera.position.copy(harness.localToWorld(eye))
        camera.lookAt(harness.localToWorld(target))
        camera.rotateY(look)
        camera.rotateX(tilt)
      },
      leave() {
        root.visible = false
        railSound(0)
        return me.finish ? [360.25, 858.31, 2.616] : ticket.slice(2, 5)
      },
    }
  }
  return { board }
}
