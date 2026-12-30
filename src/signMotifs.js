// Original painted details. Draw them into the sign sheet along with the
// type so every shape shares the same draw call and distance sampling.
export function motif(g, detail, stretch, ink) {
  if (detail === 'rule') {
    g.fillStyle = ink
    g.fillRect(24, 4, 464, 2)
    g.fillRect(24, 58, 464, 2)
    return 0
  }
  if (
    !['rx', 'barber', 'smiles', 'leaf', 'wheat', 'fan', 'round', 'peak', 'rose', 'fuchsia'].includes(detail)
  )
    return 0
  const span = Math.min(detail === 'smiles' ? 166 : 92, (detail === 'smiles' ? 148 : 64) * stretch)
  g.save()
  g.translate(28 + span * 0.5, 32)
  g.scale(Math.min(1.27, stretch), 1)
  g.strokeStyle = g.fillStyle = ink
  g.lineWidth = 3
  const line = (x, y, u, v) => {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.stroke()
  }
  const disk = (x, y, r, c) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  if (detail === 'rx' || detail === 'fuchsia') {
    if (detail === 'fuchsia') {
      g.rotate(Math.PI * 0.25)
      g.fillStyle = '#ed1872'
    }
    g.fillRect(-19, -6, 38, 12)
    g.fillRect(-6, -19, 12, 38)
  } else if (detail === 'barber') {
    g.fillStyle = '#f7f5ec'
    g.fillRect(-12, -24, 24, 48)
    g.beginPath()
    g.rect(-12, -24, 24, 48)
    g.clip()
    g.lineWidth = 8
    for (let i = -3; i < 4; i++) {
      g.strokeStyle = i % 2 ? '#b82130' : '#244383'
      line(-16, 12 * i + 11, 16, 12 * i - 11)
    }
  } else if (detail === 'smiles') {
    for (const x of [-40, 0, 40]) {
      disk(x, 0, 17, '#fff3d8')
      disk(x, 0, 14, x < 0 ? '#e03f35' : x > 0 ? '#4a8ada' : '#f09342')
      for (const side of [-1, 1]) disk(x + 4 * side, -5, 1.9, '#fff3d8')
      g.strokeStyle = '#fff3d8'
      g.lineWidth = 2
      g.beginPath()
      g.arc(x, 0, 8, 0.37, Math.PI - 0.37)
      g.stroke()
    }
  } else if (detail === 'leaf' || detail === 'wheat') {
    if (detail === 'leaf') g.strokeStyle = g.fillStyle = '#79a651'
    line(0, 22, 0, -17)
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        g.beginPath()
        g.ellipse(9 * s, -12 + j * 13, 10, 4.9, -0.75 * s, 0, Math.PI * 2)
        g.fill()
      }
  } else if (detail === 'fan') {
    g.lineWidth = 2.2
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.245,
        r = 46 - 3 * Math.abs(i)
      const x = Math.sin(a) * r,
        y = 20 - Math.cos(a) * r
      line(0, 20, x, y)
      if (i < 3)
        line(
          x,
          y,
          Math.sin(a + 0.245) * (46 - 3 * Math.abs(i + 1)),
          20 - Math.cos(a + 0.245) * (46 - 3 * Math.abs(i + 1)),
        )
    }
  } else if (detail === 'peak') {
    g.fillStyle = '#fce036'
    g.beginPath()
    g.moveTo(-24, -3)
    g.quadraticCurveTo(9, -1, 23, -17)
    g.quadraticCurveTo(14, 10, -24, 6)
    g.fill()
    disk(18, 12, 5, '#fada15')
  } else if (detail === 'rose') {
    for (const x of [-15, 15]) {
      g.beginPath()
      g.arc(x, 8, 10, 0, Math.PI * 2)
      g.stroke()
    }
    g.strokeStyle = '#ee1747'
    line(-15, 8, -9, -8)
    line(-9, -8, 15, 8)
    line(15, 8, 7, -14)
    line(7, -14, 0, -14)
  } else {
    g.beginPath()
    g.arc(0, 0, 22, 0, 2 * Math.PI)
    g.stroke()
    g.font = 'bold 32px Georgia,serif'
    g.fillText('R', 0, 2)
  }
  g.restore()
  return span + 9
}
