// Only the twelve commissioned subjects get a small thumbnail, stored
// locally. Full-resolution JPEGs live for one review, until the user goes
// back to the viewfinder. The album never touches a network socket.
const pending = new Map()
const prefix = 'brighton.photo.v1.'
const valid = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/

export function readPrint(id) {
  if (pending.has(id)) return pending.get(id)
  try {
    const src = localStorage.getItem(prefix + id)
    if (src && src.length < 151000 && valid.test(src)) return src
  } catch {}
  return null
}

export async function pinPrint(id, blob) {
  const url = URL.createObjectURL(blob)
  const image = new Image()
  try {
    image.src = url
    await image.decode()
    return stamp(id, image)
  } finally {
    URL.revokeObjectURL(url)
  }
}
function stamp(id, source) {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d', { alpha: false })
  if (!ctx) return false
  const w = source.naturalWidth,
    h = source.naturalHeight
  const k = 368 / Math.max(w, h)
  c.width = Math.round(w * k)
  c.height = Math.round(h * k)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, c.width, c.height)
  const print = c.toDataURL('image/jpeg', 0.839)
  c.width = c.height = 1
  if (!valid.test(print)) return false
  try {
    localStorage.setItem(prefix + id, print)
    pending.delete(id)
    return true
  } catch {
    pending.set(id, print)
    return false
  }
}

export async function contactSheet(shots, mobile) {
  const photos = []
  let portrait = 0
  for (const shot of shots) {
    const url = readPrint(shot.id)
    if (!url) throw Error('Frame missing')
    const img = new Image()
    img.src = url
    await img.decode()
    photos.push(img)
    if (img.naturalWidth < img.naturalHeight) portrait++
  }
  const tall = portrait * 2 > photos.length
  const sheet = document.createElement('canvas')
  const base = mobile ? 0.79 : 1
  const w = tall ? 206 : 378,
    h = tall ? 382 : 246,
    column = w + 16,
    row = h + (tall ? 61 : 78)
  const width = 84 + 4 * column - 16,
    height = (tall ? 150 : 178) + 3 * row + 36
  sheet.width = Math.round(width * base)
  sheet.height = Math.round(height * base)
  const g = sheet.getContext('2d', { alpha: false })
  if (!g) throw Error('No space for the album')
  try {
    g.scale(base, base)
    g.fillStyle = '#f5f0de'
    g.fillRect(0, 0, width, height)
    g.fillStyle = '#11202c'
    g.fillRect(42, 40, width - 84, 5)
    g.save()
    g.transform(1, 0, -0.132, 1, 14, 0)
    g.font = '900 ' + (tall ? 61 : 86) + 'px "Barlow Condensed", sans-serif'
    g.fillText('BRIGHTON RACER', 45, tall ? 117 : 134)
    g.restore()
    g.font = '800 ' + (tall ? 21 : 29) + 'px Barlow, sans-serif'
    g.textAlign = 'right'
    g.fillText('BRIGHTON & HOVE     /     12 EXPOSURES', width - 42, tall ? 116 : 130)
    for (const [i, shot] of shots.entries()) {
      const x = 42 + column * (i % 4),
        y = (tall ? 150 : 178) + row * Math.floor(i / 4)
      const img = photos[i],
        iw = img.naturalWidth,
        ih = img.naturalHeight
      const k = Math.min(w / iw, h / ih)
      g.fillStyle = '#091720'
      g.fillRect(x, y, w, h)
      g.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k)
      const side = tall ? 31 : 42
      const label = y + h + (tall ? 28 : 34)
      g.fillStyle = '#d79613'
      g.fillRect(x, y + h + 8, side, side * 0.85)
      g.fillStyle = '#091720'
      g.font = '800 ' + (tall ? 16 : 22) + 'px Barlow, sans-serif'
      g.textAlign = 'center'
      g.fillText(shot.number, x + side / 2, label)
      g.textAlign = 'left'
      g.font = '800 ' + (tall ? 18 : 24) + 'px Barlow, sans-serif'
      g.fillText(shot.label, x + side + 10, label, w - side - 10)
    }
    g.fillStyle = '#11202c'
    g.fillRect(42, height - 40, width - 84, 5)
    return await new Promise((resolve, reject) =>
      sheet.toBlob(
        (b) =>
          b ? resolve({ width: sheet.width, height: sheet.height, blob: b }) : reject(new Error('No JPEG')),
        'image/jpeg',
        0.967,
      ),
    )
  } finally {
    sheet.width = sheet.height = 1
  }
}
