import { theatre, domePlot } from './dome/plan.js'
import { domeWalls } from './dome/structure.js'
import { isTakeoff } from './trainShedPlan.js'
import { isStorage } from './freshfield/plan.js'
import { freshfield } from './freshfield/warehouse.js'
import { landingAt } from './roofRuns.js'
import { landingRoof, stationTakeoff, felt } from './roofArt.js'
import { mainShop } from './centre/plan.js'
import { centreBuilding, chocolateEdge } from './centre/streetscape.js'
import { walks } from './royal/gardens.js'
import { valleyGround } from './valley/square.js'
import { palace, palacePlot, gatePlot, palaceWalls } from './royal/plan.js'
import { churchPlot, churchWalls, squareWalls } from './valley/plan.js'
import { raceFootprint } from './turfPlan.js'
import { gardenShed } from './growingPlan.js'
import { hospitalFootprint } from './hospitalPlan.js'
import { replacedEast } from './gapPlan.js'
import { campusFootprint } from './marinePlan.js'
import { lanesBuilding } from './lanesPlan.js'
import { madeirafront } from './terracePlan.js'
import { leisureSite } from './leisurePlan.js'
import { volleyBuilding } from './volleyPlan.js'
import { onParade, replacesFootprint } from './esplanadePlan.js'
import { specialBuildings } from './excursionPlan.js'
import { dimensions, measurement, upstairs } from './roofSurvey.js'
import { stationShell } from './fireShell.js'
import { footprintSite } from './landmarkPlan.js'
import { forecourt } from './paving.js'
import { insetFront } from './gardnerPlan.js'
import { meadow } from './outdoors.js'
import { roofProfile, pitch, pigment } from './roofs.js'
import finishes from './finishes.json'
import { shingle } from './channel.js'
import { squares, squareGardens, terrace, temple } from './regency.js'
import { mallEntrance } from './churchill.js'
import { mallDoor } from './coast.js'
import { relief } from './grade.js'
import { streetPlan, cutsShop } from './centre/storePlan.js'
import greekPhoto from './textures/references/im0.jpg?no-inline'
const references = new Map()
// Four measured image corners for each face. Textures contain the sampled facade details.
function projection(surf, src, size, points, A, B, y, h) {
  if (!references.has(src)) {
    const map = new T.TextureLoader().load(src)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 12
    references.set(src, new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
  }
  const [w, d] = size
  surf.quad(
    references.get(src),
    ...A,
    ...B,
    y,
    h,
    0,
    0,
    1,
    1,
    1,
    points.map((v, i) => (i % 2 ? 1 - v / d : v / w)),
  )
}
import * as T from 'three'
import { rooflines, data, fixedWall, wall, nearest, streets, shops } from './streets.js'
import { surface, apertures } from './architecture.js'
import { canvas, pole, orb, label, tau, cube } from './art.js'
import { character } from './people.js'

const ivory = 0xe9e0ca,
  iron = 0x25272a,
  wood = 0x854f32
const paint = [0x985942, 0xf1dbb6, 0xfdf5df, 0x947467, 0xbfb9ab, 0xeabcb2, 0xc8d7d9, 0xb3c8b9, 0xf5e5c8]
const detail = new Set(streets)
const anchors = new Map(data.shops.slice(0, 6).map((shop) => [shop[4], streetPlan(shop)]))
let library
let charlesStreet
export function brightonBuildings(surf, along, put, entries = data.buildings.entries(), register = true) {
  if (!library) {
    const brick = surface('brick'),
      plaster = surface('render'),
      roof = surface('roof'),
      atlas = apertures()
    const glass = new T.MeshStandardMaterial({ color: 0x34424b, roughness: 0.31, metalness: 0.36 })
    roof.userData.rooftop = true
    library = { brick, plaster, roof, atlas, glass }
  }
  const { brick, plaster, roof, atlas, glass } = library
  const tint = new T.Color()
  for (const [index, [n, style, pts, venue, spec]] of entries) {
    surf.plot = index
    if (isStorage(pts[0])) {
      freshfield(pts, surf, along, put, register, brick)
      continue
    }
    const hall = mainShop(pts[0])
    if (hall) {
      centreBuilding(hall, pts, surf, along, put, roof, register)
      continue
    }
    const theatreWing = domePlot(pts[0])
    if (theatreWing) {
      domeWalls(theatreWing, {
        fixedWall: register ? fixedWall : null,
        base: relief(theatre.x, theatre.z),
        roofs: surf.roofs,
        index,
      })
      continue
    }
    if (palacePlot(pts[0]) || gatePlot(pts[0])) {
      palaceWalls(gatePlot(pts[0]), {
        fixedWall: register ? fixedWall : null,
        base: relief(palace.x, palace.z),
        roofs: surf.roofs,
        index,
      })
      continue
    }
    if (churchPlot(pts[0])) {
      valleyGround(surf)
      if (register) {
        churchWalls(pts, wall)
        squareWalls(wall)
      }
      continue
    }
    if (
      replacedEast(pts[0]) ||
      raceFootprint(pts[0]) ||
      gardenShed(pts[0]) ||
      hospitalFootprint(pts[0]) ||
      campusFootprint(pts[0]) ||
      lanesBuilding(pts[0]) ||
      madeirafront(pts[0]) ||
      leisureSite(pts[0]) ||
      replacesFootprint(pts[0]) ||
      volleyBuilding(pts[0])
    )
      continue
    if (pts[0][0] === 1983.1 && pts[0][1] === 1479.7) continue // open marina car park
    // The two bent rows of timber kiosks face the pier forecourt.
    if ((pts[0][0] === -77.7 && pts[0][1] === 783.3) || (pts[0][0] === -56.7 && pts[0][1] === 788.3)) continue
    const subway = pts[0][0] === 1928 && pts[0][1] === 1319.6
    const arts = pts[0][0] === 3287.3 && pts[0][1] === -4492.1
    if (pts[0][0] === 2375.5 && pts[0][1] === 1636.8) continue // floating yacht club
    if (specialBuildings.has(pts[0].join())) {
      if (register)
        for (let j = 0; j < pts.length; j++)
          wall(pts[j], pts[(j + 1) % pts.length], pts[0][0] === -569.8 ? 22 : 5)
      continue
    }
    if (pts[0][0] === -428.2 && pts[0][1] === -294.6) continue
    // Railway canopy and footbridge are open underneath, not brick blocks.
    if ((pts[0][0] === -2518.5 && pts[0][1] === -985.2) || (pts[0][0] === -2465.5 && pts[0][1] === -1049.7))
      continue
    const centre = (k) => pts.reduce((n, p) => n + p[k], 0) / pts.length
    surf.datum = relief(centre(0), centre(1))
    const site = footprintSite(pts[0], pts[1])
    if (site) surf.datum = relief(site.x, site.z)
    const school = pts[0][0] === -1133.7 && pts[0][1] === -111.3
    const street = nearest(centre(0), centre(1))
    const period = !venue && squares.has(street.name) && street.distance < 32
    const brunswick = street.name.startsWith('Brunswick')
    const [shape, roofColor, kind, material, wallColor, floors, metres] = finishes[spec] || []
    if (kind === 'beach_hut') continue
    const garage = kind === 'garage' || kind === 'garages'
    const domestic = /^(house|residential|terrace|semidetached_house|bungalow|detached|apartments)$/.test(
      kind,
    )
    // Set houses on steep plots from the street-facing side. Sampling
    // just the centre can bury the front door or expose a whole basement.
    if (domestic && !period && !venue && street.distance < 32) {
      const X = centre(0),
        Z = centre(1)
      let best = Infinity
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          b = pts[(i + 1) % pts.length]
        const dx = b[0] - a[0],
          dz = b[1] - a[1]
        const t = Math.min(
          1,
          Math.max(0, ((street.x - a[0]) * dx + (street.z - a[1]) * dz) / (dx * dx + dz * dz || 1)),
        )
        const x = a[0] + dx * t,
          z = a[1] + dz * t
        const d = (street.x - x) ** 2 + (street.z - z) ** 2
        if (d < best) {
          best = d
          surf.datum = relief(0.9 * x + 0.1 * X, 0.9 * z + 0.1 * Z)
        }
      }
    }
    if (subway) surf.datum = 5.74
    const plan = venue && anchors.get(venue)
    if (plan) surf.datum = relief(plan.x, plan.z)
    const sample = measurement(rooflines[index])
    const profile =
      !site && !school && !venue && !garage && roofProfile(pts, shape, kind, street, period, sample)
    const { H: height, levels } = dimensions({
      site,
      school,
      period,
      brunswick,
      garage,
      venue,
      n,
      metres,
      floors,
      profile,
      sample,
      domestic,
    })
    const H = subway ? 3.72 : height
    const color = site
      ? site.tint
      : school
        ? 0xf7eee1
        : period
          ? brunswick
            ? 0xf6dfb4
            : 0xfdf6e5
          : venue === 'The Black Dove'
            ? 0x363536
            : venue
              ? 0xf1e7d1
              : pigment(
                  wallColor,
                  material === 'brick'
                    ? [0x975846, 0x976254, 0xaf6d53, 0x9f4936][index % 4]
                    : material === 'stone'
                      ? 0xc5b8a4
                      : material === 'plaster'
                        ? 0xf0eade
                        : domestic && style === 8
                          ? 0xeee4d1
                          : paint[style],
                )
    const masonry = site
      ? site.id === 'metropole' || !!site.bay
      : !period && !school && (material ? material === 'brick' : style === 0 || style === 3)
    tint.set(color).multiplyScalar(masonry ? 1.8 : 1.28)
    if (site?.bay) {
      surf.datum = relief(site.x, site.z)
      stationShell(site, site.outline ?? pts, surf, brick, roof, tint, register)
      continue
    }
    if (profile) {
      surf.roofs?.add(index, pts, surf.datum + H, profile)
      pitch(surf, pts, profile, H, roof, masonry ? brick : plaster, tint, roofColor)
    } else {
      const landing = landingAt(pts[0])
      if (isTakeoff(pts[0])) stationTakeoff(pts, surf, along, H)
      else if (landing) landingRoof(landing, pts, surf, along, put, H, register)
      else if (kind === 'industrial' || kind === 'warehouse') surf.flat(felt(), pts, H, 8.9)
      else surf.flat(roof, pts, H, 3.8)
    }
    if (arts) {
      // The southern end of Arts C spans Arts Road. Continue its floors
      // above the carriageway, with a recessed passage below.
      const add = along(3292.23, -4495.44, -0.2)
      add(0xa6a498, 0, 4.83, 0, 10.58, 0.68, 5.53)
      for (const x of [-3.7, -1.46, 1.46, 3.7]) add(0xfbe9b9, x, 4.46, -0.47, 0.12, 0.07, 2.11)
      add(0x7d4936, 0, 0.02, -2.78, 10.58, 8.92, 0.37)
      if (register) fixedWall([3286.4, -4496.97], [3296.7, -4499.2], surf.datum - 4.5, surf.datum + 4.6)
    }
    for (let i = 0; i < pts.length; i++) {
      const A = pts[i],
        B = pts[(i + 1) % pts.length]
      const x = (A[0] + B[0]) / 2,
        z = (A[1] + B[1]) / 2,
        dx = B[0] - A[0],
        dz = B[1] - A[1]
      const L = Math.hypot(dx, dz)
      if (L < 0.02) continue
      if (chocolateEdge(A, B, H, surf, along, put, register)) continue
      if (arts && (i < 3 || i === pts.length - 1)) {
        const low = 4.67
        if (register) fixedWall(A, B, surf.datum + low, surf.datum + H)
        surf.quad(brick, ...A, ...B, low, H - low, 0, low / 3.8, L / 3.8, H / 3.8, tint)
        const add = along(x, z, Math.atan2(dz, dx))
        for (let u = 1.06; u < L - 0.82; u += 2.18) {
          add(0x344754, u - L / 2, low + 2, 0, 1.71, 2.32, 0.145)
          add(0xb3aa95, u - L / 2, low + 0.78, 0, 1.88, 0.14, 0.29)
          add(0xdfd5bf, u - L / 2, low + 2, 0, 0.08, 2.36, 0.174)
        }
        if (i === pts.length - 1) {
          const P = [3286.4, -4496.97]
          if (register) wall(A, P, low)
          surf.quad(brick, ...A, ...P, 0, low, 0, 0, L / 3.8, low / 3.8, tint)
        }
        continue
      }
      if (register) {
        if (subway) fixedWall(A, B, 5.2, surf.datum + H)
        else wall(A, B, H).plot = index
      }
      if (cutsShop(plan, A, B)) {
        surf.quad(
          masonry ? brick : plaster,
          ...A,
          ...B,
          3.38,
          H - 3.38,
          0,
          3.38 / 3.8,
          L / 3.8,
          H / 3.8,
          tint,
        )
        continue
      }
      const sill = insetFront(x, z, dx, dz) ? 3.19 : 0
      const cuts = shops.openings(A, B, L)
      const finish = masonry ? brick : plaster
      let shopHead = 3.38
      if (!cuts) surf.quad(finish, ...A, ...B, sill, H - sill, 0, (sill || -4) / 3.8, L / 3.8, H / 3.8, tint)
      else {
        // Retain party walls, lintels and the original brick UVs across
        // adjacent tenancies. Each threshold follows its own street grade.
        const panel = (lo, hi, y) => {
          if (hi - lo < 0.001 || y >= H) return
          surf.quad(
            finish,
            A[0] + (lo * dx) / L,
            A[1] + (lo * dz) / L,
            A[0] + (hi * dx) / L,
            A[1] + (hi * dz) / L,
            y,
            H - y,
            lo / 3.8,
            (y || -4) / 3.8,
            hi / 3.8,
            H / 3.8,
            tint,
          )
        }
        let start = 0
        for (const { from, to, unit } of cuts) {
          const [X, Z] = unit.shop
          panel(start, from, 0)
          const slope = relief(X, Z) - surf.datum
          shopHead = Math.max(shopHead, slope + 3.4)
          panel(from, to, Math.max(0.01, slope + 2.63))
          start = to
        }
        panel(start, L, 0)
      }
      if (L < 1.86 || (x < -670 && x > -740 && z > 280 && z < 319 && L > 75)) continue
      const r = nearest(x, z),
        c = dx / L,
        s = dz / L,
        depth = (r.z - z) * c - (r.x - x) * s
      if (site) {
        const outward = (z - site.z) * Math.cos(site.a) - (x - site.x) * Math.sin(site.a)
        if (outward > -6 && dx * Math.cos(site.a) + dz * Math.sin(site.a) > -0.3 * L) continue
      }
      if (school) {
        if (i === 0 || i === pts.length - 1)
          temple(along(x, z, Math.atan2(dz, dx)), put, x, z, c, s, L, i === 0)
        continue
      }
      const front = depth > 1.5 && depth > r.distance * 0.58 && r.distance < (domestic ? 34 : 27)
      if (front && r.name === 'Gardner Street' && r.distance < 8 && z > 76 && z < 201) continue
      if (
        front &&
        !period &&
        !garage &&
        !venue &&
        (cuts || !domestic) &&
        r.distance < 15 &&
        r.distance > r.width * 0.5 + 0.21
      )
        forecourt(surf, x, z, Math.atan2(dz, dx), L)
      const special = front && !venue && !garage && (detail.has(r.name) || period || domestic || L > 4.5)
      if (venue === 'Souvlaki Greekery' && L > 9 && s < -0.8) {
        const point = (u) => [x + u * c - s * 0.04, z + u * s + c * 0.04]
        projection(
          surf,
          greekPhoto,
          [1024, 768],
          [102, 675, 335, 708, 335, 404, 102, 439],
          point(L * 0.5 - 4.95),
          point(L * 0.5 - 0.1),
          0.16,
          3.14,
        )
        const side = along(x, z, Math.atan2(dz, dx))
        side(
          (charlesStreet ??= label('CHARLES STREET', '#eeeae3', '#302c2c', 'bold 52px Arial')),
          L * 0.5 - 1.25,
          3.58,
          0.101,
          1.39,
          0.317,
          0.047,
        )
        side(iron, 0, 3.26, 0.089, 0.086, 6.49, 0.098)
        continue
      }

      if (venue && front && venue !== "McDonald's") continue
      const add = along(x, z, Math.atan2(dz, dx))
      if (garage) {
        if (!cuts && front && L > 2.25) {
          add(0x414449, 0, 1.16, 0.04, L - 0.34, 2.23, 0.095)
          for (let j = 0; j < 7; j++) add(0x7c8585, 0, 0.35 + j * 0.295, 0.104, L - 0.46, 0.025, 0.046)
          add(iron, 0, 1.03, 0.117, 0.27, 0.061, 0.061)
        }
        continue
      }
      const bays = Math.min(25, Math.max(1, Math.round(L / (style === 4 ? 3.6 : 2.57))))
      const width = L / bays
      const opening = (u, y, v, w, h, t, j) => {
        const U = (t + 0.018) / 12,
          V = 1 - ((j % 8) + 0.988) / 8
        surf.quad(
          atlas,
          x + (u - w * 0.5) * c - s * v,
          z + (u - w * 0.5) * s + c * v,
          x + (u + w * 0.5) * c - s * v,
          z + (u + w * 0.5) * s + c * v,
          y,
          h,
          U,
          V,
          U + 0.964 / 12,
          V + 0.976 / 8,
        )
      }
      const vacant = (u) =>
        !cuts?.some(({ from, to }) => u + L * 0.5 + width * 0.5 > from && u + L * 0.5 - width * 0.5 < to)
      // Each shop follows its own pavement. Keep the projecting bays and
      // stone sills above the highest fascia on this wall, including hills.
      const count = cuts ? Math.max(1, Math.min(levels, 1 + Math.floor((H - shopHead) / 1.72))) : levels
      const chimney =
        (levels > 2 || profile) && style !== 4 && L > 3.7 && (domestic || period || index % 3 === 0)
      if (front && special) {
        const a = Math.atan2(dz, dx)
        const garden =
          domestic &&
          !period &&
          !cuts &&
          L >= 3.3 &&
          L < 23 &&
          depth > r.distance * 0.91 &&
          r.distance - r.width * 0.5 > 3.4
        const gate = (index % 2 === 0 ? -1 : 1) * (L - width) * 0.5
        if (garden) forecourt(surf, x + c * gate, z + s * gate, a, 1.09)
        surf.close?.({
          kind: 'house',
          chimney,
          x,
          z,
          a,
          base: surf.datum,
          L,
          H,
          levels: count,
          shopHead,
          bays,
          width,
          style,
          index,
          domestic,
          masonry,
          period,
          depth,
          cuts,
          garden,
          gate,
        })
      }
      if (front && period) terrace(add, L, H)
      if (front) {
        add(ivory, 0, H - 0.18, 0.057, L, 0.29, 0.21)
        add(0x68635d, 0, H + 0.008, 0.086, L + 0.05, 0.078, 0.29)
        if (H > 4) add(masonry ? 0x733d29 : ivory, 0, 3.47, 0.074, L, 0.21, 0.25)
        if (special) {
          add(iron, L * 0.5 - 0.093, H * 0.5, 0.09, 0.078, H, 0.1)
          add(0xc0b39d, 0, H - 0.5, 0.04, L, 0.082, 0.135)
          if (chimney) {
            add(0x854c35, L * 0.31, H + 0.91, -1.12, 0.95, 1.86, 0.62)
            for (let j = 0; j < 3; j++)
              add(0x995a3c, L * 0.31 - 0.32 + j * 0.32, H + 2.05, -1.12, 0.21, 0.51, 0.21)
          }
        }
      }
      if (!front && L < 3.5) continue
      for (let k = 0; k < bays; k++) {
        const u = (k + 0.5) * width - L * 0.5
        const regency = (period || style !== 4) && !masonry && special && width > 2.1
        const bay =
          ((regency && (period || index % 3 === 0)) ||
            (domestic && special && width > 2.15 && bays >= 2 && index % 3 !== 1)) &&
          k === Math.floor(bays / 2)
        const recess = bay ? 0.45 : 0.023
        if (front && vacant(u)) {
          const door = k === (index % 2 === 0 ? 0 : bays - 1)
          const stoop = door && domestic && !period && depth > 4.4 && width > 1.85
          const height = period && door ? 0.52 : stoop ? 0.43 : 0.14
          opening(
            u,
            height,
            0.026,
            door ? 1.17 : width * 0.68,
            door ? 2.86 - height : 2.59,
            door ? 7 : domestic && !period ? (masonry ? 0 : 10) : 4,
            index + k,
          )
          if (!door && special) {
            add(ivory, u, 0.169, 0.124, width * 0.71, 0.114, 0.256)
            if (domestic && !period) {
              add(masonry ? 0x724537 : ivory, u, 2.8, 0.084, width * 0.75, 0.154, 0.185)
              for (const side of [-1, 1])
                add(ivory, u + side * width * 0.335, 1.48, 0.057, 0.092, 2.54, 0.124)
            }
          }
          if (door) {
            if (stoop) {
              for (let t = 0; t < 3; t++)
                add(0x9b9486, u, 0.36 - 0.14 * t, 0.24 + 0.29 * t, 1.43, 0.144, 0.34)
              add(0x24252a, u + 0.39, 1.54, 0.072, 0.071, 0.119, 0.077)
              add(0xb99556, u, 1.24, 0.072, 0.35, 0.069, 0.036)
              add(iron, u, 2.44, 0.082, 1.17, 0.067, 0.099)
              for (const side of [-1, 1]) add(0xc9b598, u + side * 0.663, 2.82, 0.164, 0.17, 0.22, 0.28)
            }
            if (period) {
              for (let t = 0; t < 3; t++)
                add(0xbcb5a6, u, 0.45 - 0.14 * t, 0.24 + 0.311 * t, 1.49, 0.144, 0.35)
              for (const d of [-1, 1]) {
                add(iron, u + d * 0.75, 0.73, 0.91, 0.049, 1.22, 0.064)
                add(iron, u + d * 0.75, 1.44, 0.5, 0.057, 0.062, 1.06, 0, 0.3)
              }
            }
            add(0xc7bdab, u, 0.139, 0.25, 1.35, 0.108, 0.46)
            add(ivory, u, 2.92, 0.139, 1.57, 0.155, 0.29)
            for (const sign of [-1, 1]) add(ivory, u + sign * 0.66, 1.53, 0.08, 0.115, 2.71, 0.18)
          }
        }
        if (!front && !site && !venue && vacant(u) && width > 1.53 && (domestic || levels > 1 || L > 5.2)) {
          const rearDoor = k === 0 && L > 4.15 && depth < 0 && (domestic || index % 3 === 0)
          if (rearDoor) opening(u, 0.138, 0.024, 1.121, 2.495, 7, index + k)
          else opening(u, 0.79, 0.025, Math.min(width * 0.59, 1.47), 1.83, masonry ? 0 : 10, index + k)
        }
        for (let j = 1; j < count; j++) {
          const { y, h, step } = upstairs(H, count, j, shopHead)
          const w = Math.min(width * (style === 4 ? 0.92 : 0.645), style === 4 ? 3.21 : 1.68)
          const type =
            style === 4
              ? 3
              : style === 3
                ? 2
                : kind === 'church' || kind === 'chapel'
                  ? 5
                  : regency && j === 1 && index % 2 === 1
                    ? 4
                    : style === 0
                      ? 0
                      : 10
          opening(u, y, recess, w, h, type, index + i + j * 5 + k)
          if (!special) continue
          if (bay) {
            add(ivory, u, shopHead + (j - 0.5) * step, -0.02, w + 0.18, step + 0.006, 0.88)
            for (const d of [-1, 1])
              add(glass, u + d * (w * 0.5 + 0.097), y + h * 0.5, 0.204, 0.019, h - 0.06, 0.36)
          }
          add(ivory, u, y - 0.034, recess + 0.046, w + 0.19, 0.113, 0.238)
          add(masonry ? 0xb19576 : ivory, u, y + h + 0.022, recess + 0.015, w + 0.169, 0.165, 0.13)
          if (
            regency &&
            (!domestic || period || detail.has(r.name)) &&
            j === 1 &&
            (period || index % 4 !== 1)
          ) {
            add(0x6a645a, u, y - 0.055, 0.366, width, 0.11, 0.762)
            for (const yy of [0.071, 0.88]) add(iron, u, y + yy, 0.708, width, 0.049, 0.055)
            for (let b = -6; b <= 6; b++) add(iron, u + (b * width) / 13, y + 0.47, 0.708, 0.026, 0.8, 0.026)
          }
        }
      }
    }
  }
  surf.datum = null
}

function resting(put, b, x, z, a, k) {
  // Fictional residents and belongings, placed independently of survey records.
  const p = character(),
    root = p.g
  root.position.set(x, 0.118, z)
  root.rotation.y = -a + Math.PI
  p.chest.parent.position.y = 0.255
  p.chest.rotation.x = -0.12
  for (const limb of p.limbs) {
    limb.hip.rotation.x = limb.s === 1 ? 2.03 : 1.73
    limb.knee.rotation.x = limb.s === 1 ? -1.01 : -0.65
    limb.elbow.rotation.x = 1.11
  }
  root.updateMatrixWorld()
  const q = new T.Quaternion(),
    v = new T.Vector3(),
    sz = new T.Vector3(),
    r = new T.Euler()
  for (const { node, geo, color } of p.parts) {
    node.matrixWorld.decompose(v, q, sz)
    r.setFromQuaternion(q, 'YXZ')
    put(geo, color, v.x, v.y, v.z, sz.x, sz.y, sz.z, r.y, r.z, r.x)
  }
  const item = (geo, col, u, y, d, w, h, l) =>
    put(
      geo,
      col,
      x + u * Math.cos(a) - d * Math.sin(a),
      y,
      z + u * Math.sin(a) + d * Math.cos(a),
      w,
      h,
      l,
      -a,
    )
  item(cube, 0x8b7456, 0, 0.114, 0.51, 1.3, 0.026, 1.82)
  item(orb, [0x355053, 0x84444e, 0x22436f][k % 3], 0, 0.337, 0.72, 0.711, 0.479, 1.145)
  for (let j = 0; j < 4; j++) item(orb, 0x46525f, 0.546, 0.188, 0.36 + j * 0.26, 0.43, 0.23, 0.37)
  item(cube, 0x484338, -0.548, 0.365, 0.04, 0.4, 0.56, 0.343)
  item(cube, 0x795841, -0.548, 0.323, 0.245, 0.286, 0.253, 0.143)
  item(pole, ivory, -0.427, 0.19, 0.745, 0.108, 0.14, 0.108)
}
// Keep the name board with its district, including the texture lifetime.
export function siteBoard(along, [name, x, z]) {
  if (
    name.startsWith('Court') ||
    name === 'bowl' ||
    name === 'The Level Skatepark' ||
    name === 'Hove Beach Park'
  )
    return
  const add = along(x + 2.9, z - 1.95, 0)
  const material = label(name, '#184331', '#fffdeb', 'bold 57px Georgia')
  material.userData.signs = 'site'
  add(material, 0, 1.69, 0, 1.91, 0.452, 0.076)
  for (const d of [-1, 1]) add(iron, d * 0.84, 0.964, 0, 0.062, 1.62, 0.078)
}
export function brightonLandmarks(scene, surf, put, b, along) {
  squareGardens(put, along, surf)
  walks(surf)
  surf.datum = relief(mallDoor[0], mallDoor[1])
  mallEntrance(along, put, surf)
  surf.datum = null
  const lawn = meadow
  const sand = shingle()
  const sea = canvas(1024, 1024, (g) => {
    g.fillStyle = '#387989'
    g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 19000; i++) {
      g.fillStyle = i % 17 === 0 ? '#dff7ff80' : i % 3 === 0 ? '#072a4333' : '#a0ced42d'
      g.fillRect((i * 45.153) % 1024, Math.abs(Math.sin(i * 15.29)) * 1024, 1 + (i % 41), 0.5 + (i % 3))
    }
  })
  sea.wrapS = sea.wrapT = T.RepeatWrapping
  sea.repeat.set(0.144, 0.144)
  const water = new T.MeshStandardMaterial({
    color: 0xb7d7dc,
    map: sea,
    bumpMap: sea,
    bumpScale: 0.06,
    roughness: 0.27,
    side: T.DoubleSide,
  })
  for (const [kind, pts] of data.land)
    if (kind !== 'sea' && !(kind === 'water' && pts[0][0] === -103.3 && pts[0][1] === 448.2))
      surf.flat(
        kind === 'grass' ? lawn : kind === 'water' || kind === 'sea' ? water : sand,
        pts,
        kind === 'grass' ? 0.145 : 0.152,
      )
  for (const [k, i] of [0, 1, 2].entries()) {
    const p = data.shops
      .slice(7)
      .find(
        ([x, z, a, w, n, t, street]) =>
          street === streets[[0, 2, 3][i]] &&
          w >= 5 &&
          Math.hypot(x - 21, z - 589) > 95 &&
          Math.abs(z + 400) > 51 &&
          Math.abs(z + 550) > 38,
      )
    if (p) {
      const [x, z, a] = p
      resting(
        put,
        b,
        x + 1.76 * Math.cos(a) - Math.sin(a) * 0.83,
        z + 1.76 * Math.sin(a) + Math.cos(a) * 0.83,
        a,
        k,
      )
    }
  }
  // Walks, benches and path edging in the mapped gardens.
  const pathMat = new T.MeshLambertMaterial({ color: 0xc7b797, side: T.DoubleSide })
  for (const route of data.paths) {
    for (let j = 1; j < route.length; j++) {
      const [x, z] = route[j - 1],
        [X, Z] = route[j]
      const len = Math.hypot(X - x, Z - z)
      if (len < 0.15) continue
      const a = (Z - z) / len,
        b = (X - x) / len
      if (!data.sites.some((site) => Math.hypot(x - site[1], z - site[2]) < 106)) continue
      // The footways outside the aquarium and the Madeira arcades
      // already have dressed paving. Keep the garden gravel inland.
      if (onParade(x, z) || onParade(X, Z)) continue
      if (nearest(x, z).distance < 5) continue
      surf.flat(
        pathMat,
        [
          [x + a, z - b],
          [x - a, z + b],
          [X - a, Z + b],
          [X + a, Z - b],
        ],
        0.158,
      )
      if (j % 10 === 0 && len > 4) {
        const add = along(x, z, Math.atan2(a, b))
        for (let k = -2; k <= 2; k++) add(wood, 0, 0.62, 1.68 + k * 0.117, 1.77, 0.053, 0.099)
        for (let k = 0; k < 3; k++) add(wood, 0, 0.765 + k * 0.125, 1.989, 1.77, 0.106, 0.048)
        for (const d of [-1, 1]) add(iron, d * 0.674, 0.387, 1.68, 0.098, 0.489, 0.42)
      }
    }
  }
  // Victoria Fountain, Old Steine gardens.
  const fx = -126,
    fz = 603
  const disc = (col, r, y, h) => put(pole, col, fx, y, fz, r, h, r)
  disc(0x9a9288, 13, 0.31, 0.32)
  disc(water, 12.3, 0.494, 0.07)
  disc(0x354944, 1.33, 2.36, 4.2)
  for (let k = 0; k < 3; k++) {
    const y = 1.75 + k * 1.39
    disc(0x344137, 5.26 - k * 1.626, y, 0.27)
    disc(0x527067, 5.1 - k * 1.63, y + 0.15, 0.08)
    for (let j = 0; j < 20; j++) {
      const a = (tau * j) / 20,
        r = 2.26 - k * 0.72
      put(pole, 0x96c9cf, fx + r * Math.cos(a), y - 0.67, fz + r * Math.sin(a), 0.031, 1.33, 0.031)
    }
  }
}
