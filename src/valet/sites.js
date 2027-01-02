import * as T from 'three'
import { prepareCanvases, fixedScenery } from '../art.js'
import { cleaningTeam } from './crew.js'
import { siteKit } from './kit.js'
import { washBuilding } from './bays.js'
import { pave } from './apron.js'
import { station } from './forecourt.js'
import { yards, wizard } from './plan.js'

function* build(entry, scene, renderer) {
  const { root, site } = entry
  root.position.set(site.x, site.level, site.z)
  root.rotation.y = -site.heading
  const kit = siteKit(root, site)
  yield* pave(kit, root)
  yield* washBuilding(kit)
  if (site === wizard) yield* station(kit)
  yield* kit.assemble()
  fixedScenery(root)
  yield* prepareCanvases(root, renderer)
  entry.staff = cleaningTeam(scene, site)
}

export function forecourts(scene, renderer) {
  const records = yards.map((site) => {
    const root = new T.Group()
    root.name = site.name
    root.visible = false
    scene.add(root)
    return { site, root, ready: false, staff: null }
  })
  return (p, dt = 0, cycle) => {
    for (const entry of records) {
      const { site, root } = entry
      const r2 = (p.x - site.x) ** 2 + (p.z - site.z) ** 2
      if (!entry.ready && r2 < 423 ** 2) {
        const work = (entry.work ??= build(entry, scene, renderer))
        const end = performance.now() + 1.316
        do {
          if (work.next().done) {
            entry.ready = true
            entry.work = null
            break
          }
        } while (r2 < 174 ** 2 || performance.now() < end)
      }
      if (!entry.ready) continue
      if (root.visible || r2 < 105 ** 2) entry.staff.update(dt, p, cycle)
      root.visible = r2 < 235 ** 2
    }
  }
}
