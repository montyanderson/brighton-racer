import { addressKey } from './signPlan.js'

// Each game shares a single, bounded set of decoded images. Painting is
// asynchronous so a streamed street can leave before its artwork arrives.
export function createSignLibrary({
  catalogue, urls, mobile, safe, newImage = () => new Image(), now = () => performance.now(),
}) {
  const pages = new Map()
  const marks = new Map()
  const queue = new Set()
  const resident = new Set()
  const limit = safe ? 2 : mobile ? 3 : 5
  let active = 0

  function touch(page) {
    resident.delete(page)
    resident.add(page)
    if (resident.size > limit) {
      const oldest = resident.values().next().value
      resident.delete(oldest)
      oldest.image.removeAttribute('src')
      oldest.image = null
    }
  }

  function request() {
    while (active < (mobile ? 1 : 2) && queue.size) {
      const page = queue.values().next().value
      queue.delete(page)
      if (!page.pending.size) continue
      active++
      const image = newImage()
      image.decoding = 'async'
      page.loading = true
      function finish(ok) {
        image.onload = image.onerror = null
        active--
        page.loading = false
        const jobs = page.pending
        page.pending = new Set()
        if (!ok) page.retry = now() + 15000
        else if (jobs.size) {
          page.retry = 0
          page.image = image
          touch(page)
        } else {
          // All the streets that requested this sheet have since unloaded.
          // Keep the previous working set on screen.
          image.removeAttribute('src')
        }
        try {
          if (ok) for (const draw of jobs) draw()
        } finally {
          jobs.clear()
          request()
        }
      }
      image.onload = () => finish(true)
      image.onerror = () => finish(false)
      image.src = page.url
    }
  }

  function sheet(name) {
    if (pages.has(name)) return pages.get(name)
    const url = urls['./signs/' + name + (mobile ? '-small.png' : '.png')]
    const page = { url, pending: new Set(), width: 1024, retry: 0 }
    pages.set(name, page)
    return page
  }

  // Only explicitly modelled venues lack a street address in their geometry.
  // Ordinary shops and search results must match the full tenant key.
  const venues = new Map()
  for (const [key, row] of Object.entries(catalogue)) {
    const name = key.split('|').slice(2).join('|')
    const previous = venues.get(name)
    if (previous === undefined) venues.set(name, key)
    else if (previous && row.slice(0, 3).join() !== catalogue[previous].slice(0, 3).join())
      venues.set(name, null)
  }

  function shopMark(shop) {
    const key = typeof shop === 'string' ? venues.get(shop) : addressKey(shop)
    if (!key || !Object.hasOwn(catalogue, key)) return
    if (!marks.has(key)) {
      const [file, x, y, w, h, bg, ink, symbol] = catalogue[key]
      marks.set(key, {
        source: sheet(file), x, y, w, h, base: '#' + bg,
        ink: ink && '#' + ink, symbol: Boolean(symbol),
      })
    }
    return marks.get(key)
  }

  // The canvases own the finished pixels. They don't need to retain a page
  // once painted. An evicted page can be fetched again from the HTTP cache.
  function whenReady(source, draw) {
    if (source.image?.complete && source.image.naturalWidth) {
      if (source.url) touch(source)
      draw()
      return
    }
    if (source.retry > now() || source.image?.complete) return
    if (!source.url && !source.image) return
    const subscribers = source.pending
    subscribers.add(draw)
    if (source.url && !source.loading) {
      queue.add(source)
      request()
    }
    return () => {
      if (subscribers.delete(draw) && !subscribers.size && source.pending === subscribers) queue.delete(source)
    }
  }

  function libraryState() {
    let pixels = 0, waiting = 0
    for (const page of resident) pixels += page.image.naturalWidth * page.image.naturalHeight
    for (const page of pages.values()) waiting += page.pending.size
    return { active, queued: queue.size, waiting, resident: resident.size, limit, pixels }
  }

  return { shopMark, whenReady, libraryState }
}
