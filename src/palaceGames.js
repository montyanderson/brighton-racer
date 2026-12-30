import { machines, collection, collect, keep, souvenirs } from './arcadePlan.js'
import { medals, gameRound } from './arcadePhysics.js'
import { prizePanel } from './prizePanel.js'
import { cabinetArt } from './cabinetArt.js'
import { arcadeSound } from './audio.js'
import { enclose } from './pierKit.js'

export function palaceGames(scene, cam, leave) {
  const cabinets = []
  let active = null
  function art(m) {
    return (cabinets[m.i] ??= cabinetArt(scene, m))
  }
  // Bank collisions live in the hall. The pond belongs to the deck.
  enclose(8.49, 200.69, 5.17, 9.91, 3.1)
  let last = -1
  function update(t, f) {
    if (t - last < 0.04) return
    last = t
    for (const m of machines) {
      if (active === m) continue
      if (Math.hypot(f.x - m.x, f.z - m.z) > 62 || f.flying) {
        if (cabinets[m.i]) cabinets[m.i].root.visible = false
        continue
      }
      const model = art(m)
      model.root.visible = true
      model.preview(t)
    }
  }
  function board(m) {
    const k = art(m)
    const shelf = collection()
    k.play()
    active = m
    let q = gameRound(m.i)
    function restart() {
      q = gameRound(m.i)
      panel.say('', '')
      panel.step(q, 0)
      k.update(q)
    }
    function press() {
      if (panel.open) return
      if (q.done) return restart()
      if (q.press()) {
        panel.say('', '')
        arcadeSound('drop')
      }
    }
    const panel = prizePanel(m, { press, view: k.toggle, exit: leave, aim: (x, y) => k.aim(cam, q, x, y) })
    restart()
    function settle() {
      const event = q.event
      q.event = ''
      if (event === 'miss') {
        panel.say('So close', m.i === 0 ? 'Wait for a green ring' : 'Lead the hook a little', 1.26)
      } else if (event === 'win') {
        const fresh = collect(shelf, q.prize)
        panel.say(souvenirs[q.prize], fresh ? 'New prize · On your dashboard' : 'Already in your collection')
        panel.refresh()
      } else if (event === 'end') {
        const best = q.score > shelf.best
        if (best) {
          shelf.best = q.score
          keep(shelf)
        }
        let won = -1
        for (let i = 0; i < medals.length; i++) if (q.score >= medals[i] && collect(shelf, 3 + i)) won = 3 + i
        const next = medals.find((n) => n > q.score)
        panel.say(
          (best ? 'New best · ' : '') + q.score + ' pts',
          won >= 0
            ? souvenirs[won] + ' on your dashboard'
            : next
              ? 'Next prize at ' + next + ' pts'
              : 'All three prizes won',
          Infinity,
        )
        panel.refresh()
      }
      arcadeSound(event)
    }
    return {
      name: m.name,
      cabinet: m,
      get round() {
        return q
      },
      key(code) {
        if (code === 'KeyI') {
          panel.toggle()
          return false
        }
        if (panel.open) {
          if (['Escape', 'KeyE', 'KeyF'].includes(code)) panel.toggle()
          return false
        }
        if (code === 'KeyC') panel.camera()
        if (code === 'KeyR') restart()
        return ['KeyE', 'KeyF', 'Escape'].includes(code)
      },
      input(code) {
        if (code === 'Space') press()
      },
      look() {},
      step(keys, dt) {
        if (panel.open) return ''
        q.advance(dt, +!!keys.d - +!!keys.a, +!!keys.s - +!!keys.w)
        if (q.event) settle()
        k.update(q)
        panel.step(q, dt)
        return ''
      },
      camera: k.camera,
      leave() {
        active = null
        panel.clear()
        k.close()
        return m.stop.slice(2, 5)
      },
    }
  }
  return { board, update }
}
