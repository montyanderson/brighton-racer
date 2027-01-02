// Called synchronously after the final draw. Reading the drawing buffer
// before handing it back to the browser lets driving leave preservation off.
// Use a scratch canvas only when the wipers or light rain were drawn in 2D.
export function expose(canvas, rain) {
  const { width, height } = canvas
  let film = canvas
  return new Promise((resolve, reject) => {
    if (!rain.hidden && rain.width > 1 && rain.height > 1) {
      film = document.createElement('canvas')
      film.width = width
      film.height = height
      const ctx = film.getContext('2d', { alpha: false })
      if (!ctx) return reject(new Error('No space for the rain layer'))
      ctx.drawImage(canvas, 0, 0)
      ctx.drawImage(rain, 0, 0, width, height)
    }
    const done = (blob) => {
      if (film !== canvas) film.width = film.height = 1
      if (!blob) return reject(new Error('Cannot save photo'))
      resolve({ blob, width, height })
    }
    try {
      film.toBlob(done, 'image/jpeg', 0.964)
    } catch {
      done(null)
    }
  })
}

export function printTray(room, retake) {
  const tray = room.querySelector('#printTray')
  const image = tray.querySelector('img')
  const link = tray.querySelector('a')
  let url = null
  function close() {
    tray.hidden = true
    if (!url) return
    image.removeAttribute('src')
    link.removeAttribute('href')
    URL.revokeObjectURL(url)
    url = null
  }
  function show({ blob, width, height }, caption, name) {
    close()
    link.download = `brighton-racer-${name}-${new Date().toISOString().replaceAll(':', '-').slice(0, 19)}.jpg`
    url = URL.createObjectURL(blob)
    image.src = url
    link.href = url
    image.alt = caption
    tray.querySelector('small').textContent = `${width} × ${height}  ·  JPEG`
    tray.querySelector('b').textContent = caption
    tray.hidden = false
    link.focus({ preventScroll: true })
  }
  tray.querySelector('button').onclick = retake
  return {
    show,
    close,
    get visible() {
      return !tray.hidden
    },
  }
}
