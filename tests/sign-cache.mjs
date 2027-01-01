import assert from 'node:assert/strict'
import { createSignLibrary } from '../src/signCache.js'

const shop = (street, number, name = 'Bakers') => [0, 0, 0, 4, name, 'bakery', street, number]
const row = (file, left = 2) => [file, left, 10, 48, 24, '012345', 'f7eeef', 0]
const catalogue = {
  'High Street|1|Bakers': row('a'),
  'West Street|1|Bakers': row('a', 84),
  'West Street|2|Café': row('a', 164),
  'High Street|3|Café': row('a', 164),
}
for (const key of 'bcdefghi') catalogue['High Street|1|' + key] = row(key)
const urls = {}
for (const key of 'abcdefghi') {
  for (const suffix of ['.png', '-small.png']) urls['./signs/' + key + suffix] = key + suffix
}

for (const [mobile, safe, limit] of [[false, false, 5], [true, false, 3], [true, true, 2]]) {
  const active = []
  let clock = 0
  const width = mobile ? 512 : 1024
  const simultaneous = mobile ? 1 : 2
  const { shopMark, whenReady, libraryState } = createSignLibrary({
    catalogue, urls, mobile, safe, now: () => clock,
    newImage() {
      const image = {
        removeAttribute(attr) {
          assert.equal(attr, 'src')
          this.released = true
        },
      }
      active.push(image)
      assert(active.length <= simultaneous)
      return image
    },
  })

  function complete(ok = true) {
    const image = active.shift()
    assert(image)
    assert.equal(image.src.endsWith('-small.png'), mobile)
    image.complete = true
    image.naturalWidth = ok ? width : 0
    image.naturalHeight = ok ? width : 0
    if (ok) image.onload()
    else image.onerror()
    assert(!image.onload && !image.onerror)
    const state = libraryState()
    assert(state.pixels <= limit * width ** 2)
    assert.equal(state.active, active.length)
    return image
  }

  const bakery = shopMark(shop('High Street', 1))
  const other = shopMark(shop('West Street', 1))
  assert.equal(shopMark('Bakers'), undefined)
  assert.equal(shopMark(shop('High Street', 3)), undefined)
  assert.equal(shopMark(shop('High Street', 1, 'Café')), undefined)
  assert.equal(shopMark('Café').x, 164)
  assert.equal(bakery.source, other.source)
  assert.notEqual(bakery.x, other.x)
  assert.equal(libraryState().active, 0)
  let paints = 0
  const paint = () => paints++
  const cancelFirst = whenReady(bakery.source, () => assert.fail('Repainted a disposed sign'))
  whenReady(other.source, paint)
  cancelFirst()
  assert.equal(active.length, 1)
  assert.equal(libraryState().waiting, 1)
  const sheet = complete()
  assert.equal(paints, 1)
  whenReady(bakery.source, paint)
  assert.equal(paints, 2)

  // A queued page with no subscribers should never reach the network.
  const cancel = [...'bcdefghi'].map((tag) => whenReady(shopMark(tag).source, () => {}))
  assert.equal(libraryState().queued, 8 - simultaneous)
  for (const stop of cancel) stop()
  assert.equal(libraryState().queued, 0)
  assert.equal(libraryState().waiting, 0)
  while (active.length) assert(complete().released)
  assert.equal(libraryState().resident, 1)
  assert(!sheet.released)

  const failed = shopMark('b').source
  whenReady(failed, paint)
  complete(false)
  assert.equal(paints, 2)
  assert.equal(libraryState().waiting, 0)
  whenReady(failed, paint)
  assert.equal(active.length, 0)
  clock += 15001
  whenReady(failed, paint)
  const oldest = complete()
  assert.equal(failed.retry, 0)
  assert.equal(paints, 3)
  whenReady(other.source, paint)
  for (const tag of 'cdefghi'.slice(0, limit - 1)) whenReady(shopMark(tag).source, () => {})
  while (active.length) complete()
  assert(oldest.released)
  assert(!sheet.released)
  assert.deepEqual(libraryState(), {
    active: 0, queued: 0, waiting: 0, resident: limit, limit, pixels: limit * width ** 2,
  })
}
console.log('Sign addresses, shared loads, cancellation, retry and image budgets passed')
