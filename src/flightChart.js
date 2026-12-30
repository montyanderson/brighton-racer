import { deck } from './rotor.js'

// The navigator uses straight legs. Trying to route from the nearest
// street sends a pilot back to a junction, especially out at sea.
export const airScale = 0.162
export function flightChart(g, flight, scale, a, mini, mark) {
  const { index, stage, plan, p, current } = flight
  const w = mini ? 6 : 3.6
  const shade = '#071728',
    home = '#79ffe4',
    gold = '#ffd146'
  g.save()
  if (current) {
    g.beginPath()
    g.moveTo(p.x, p.z)
    if (stage === 'gates')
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
  if (stage !== 'return' && Math.hypot(p.x - deck.x, p.z - deck.z) * scale > 38) {
    g.save()
    g.translate(deck.x, deck.z)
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
    g.fillText('H', 0, 0)
    g.restore()
  }
  g.restore()
  if (current) mark(current.x, current.z, gold, 10)
}
