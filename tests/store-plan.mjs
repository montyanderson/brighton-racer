import assert from 'node:assert/strict'
import raw from '../src/brighton.json' with { type: 'json' }
import { streetPlan, cutsShop, driveOrigin, driveStart, canDriveIn } from '../src/centre/storePlan.js'
import { placeEntrances } from '../src/entrances.js'

const shops = placeEntrances(raw.shops).slice(0, 6)
let cuts = 0
for (const [i, shop] of shops.entries()) {
  const p = streetPlan(shop)
  assert(p.left < p.door - p.gap / 2)
  assert(p.right > p.door + p.gap / 2)
  let edges = 0
  for (const [, , pts] of raw.buildings) {
    for (let j = 0; j < pts.length; j++) {
      const a = pts[j],
        b = pts[(j + 1) % pts.length]
      if (!cutsShop(p, a, b)) continue
      assert(!cutsShop(p, b, a))
      assert(!cutsShop(null, a, b))
      edges++
      cuts++
    }
  }
  assert.equal(edges, i === 1 ? 2 : 1, p.name)
  assert(!cutsShop(p, p.point(p.left, 0.5), p.point(p.right, 0.5)))
  if (i < 4) continue
  const door = driveOrigin(shop)
  const [x, z, angle, name] = driveStart(shop, 7.52)
  const pos = { x, z, angle }
  assert.equal(name, p.name)
  assert(canDriveIn(pos, door))
  assert(!canDriveIn(pos, door, true))
  const reach = (u, v, turn = 0, auto = true) => {
    const [x, z] = p.point(p.door + u, v)
    return canDriveIn({ x, z, angle: p.a + turn }, door, auto)
  }
  for (const x of [-0.87, 0, 0.87]) assert(reach(x, 3, 0.1))
  assert(!reach(0, 2, Math.PI / 2))
  assert(!reach(0, 3, Math.PI))
  assert(!reach(0, -1))
  assert(!reach(p.gap / 2, 2))
  assert(!reach(-p.gap * 2, 2, 0, false))
  if (i === 5) {
    assert(Math.abs(p.door - 5.6) < 0.1)
    assert(!reach(-p.door, 2))
  }
}
assert.equal(cuts, 7)
console.log(shops.length, 'featured fronts,', cuts, 'wall openings, approach checks at both drive-in doors')
