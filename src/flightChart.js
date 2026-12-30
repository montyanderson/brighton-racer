import { ports } from './seaports.js'
import { deck } from './rotor.js'

// The navigator uses straight legs. Trying to route from the nearest
// street sends a pilot back to a junction, especially out at sea.
export const airScale = 0.162
export function flightChart(g, flight, scale, a, mini, mark) {
  const { index, stage, plan, p, current } = flight
  const base = plan.plane ? flight.origin : deck
  const w = mini ? 6 : 3.6
  const shade = '#071728',
    home = '#79ffe4',
    gold = '#ffd146'
  g.save()
  if (plan.plane && plan.mode === 'free') {
    for (const q of ports) {
      if (q === current || q === base || (mini && Math.hypot(q.x - p.x, q.z - p.z) * scale > 315)) continue
      g.beginPath()
      g.arc(q.x, q.z, (mini ? 12 : 7) / scale, 0, Math.PI * 2)
      g.fillStyle = shade
      g.fill()
      g.strokeStyle = home
      g.lineWidth = (mini ? 4 : 2) / scale
      g.stroke()
      g.beginPath()
      g.arc(q.x, q.z, (mini ? 4 : 2) / scale, 0, Math.PI * 2)
      g.fillStyle = home
      g.fill()
    }
  }
  if (stage === 'landing' || stage === 'mail' || (stage === 'free' && current)) {
    g.beginPath()
    g.arc(current.x, current.z, current.r, 0, Math.PI * 2)
    g.fillStyle = '#ffd1464a'
    g.fill()
    g.lineWidth = 2 / scale
    g.strokeStyle = gold
    g.stroke()
  }
  if (current) {
    g.beginPath()
    g.moveTo(p.x, p.z)
    if (stage === 'mail' && !mini) {
      for (let i = index; i < plan.route.length; i++) g.lineTo(plan.route[i].x, plan.route[i].z)
      g.lineTo(plan.landing.x, plan.landing.z)
    } else if (stage === 'gates')
      for (let i = index; i < plan.route.length; i++) {
        const { x, z } = plan.route[i]
        g.lineTo(x, z)
      }
    else g.lineTo(current.x, current.z)
    g.lineWidth = (w + 3) / scale
    g.strokeStyle = shade
    g.stroke()
    g.strokeStyle = gold
    g.lineWidth = w / scale
    g.stroke()
    if (stage === 'gates') {
      for (let j = index + 1; j < plan.route.length; j++) {
        const q = plan.route[j]
        g.beginPath()
        g.arc(q.x, q.z, (w * 1.72) / scale, 0, Math.PI * 2)
        g.fillStyle = shade
        g.fill()
        g.lineWidth = (w * 0.72) / scale
        g.strokeStyle = home
        g.stroke()
      }
    }
  }
  if (stage !== 'return' && Math.hypot(p.x - base.x, p.z - base.z) * scale > 38) {
    g.save()
    g.translate(base.x, base.z)
    g.rotate(a)
    g.scale(1 / scale, 1 / scale)
    g.beginPath()
    g.arc(0, 0, w * 3.5, 0, Math.PI * 2)
    g.fillStyle = shade
    g.fill()
    g.lineWidth = w * 0.61
    g.strokeStyle = home
    g.stroke()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = home
    g.font = '900 ' + Math.round(w * 5.3) + 'px Barlow'
    g.fillText(plan.plane ? 'S' : 'H', 0, 0)
    g.restore()
  }
  if (stage === 'mail' && flight.window === 'ready') {
    const aim = flight.aim
    g.beginPath()
    g.arc(current.x, current.z, current.r, 0, Math.PI * 2)
    g.strokeStyle = home
    g.lineWidth = 3 / scale
    g.stroke()
    g.beginPath()
    g.arc(aim.hitX, aim.hitZ, 4 / scale, 0, Math.PI * 2)
    g.fillStyle = home
    g.fill()
  }
  g.restore()
  if (current) mark(current.x, current.z, gold, 10)
}
