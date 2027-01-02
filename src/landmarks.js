import { sceneryLod } from './sceneryLod.js'
import { grandstand, paddock, raceBuildings } from './grandstand.js'
import { relay, broadcastWalls } from './whitehawk.js'
import { turfSections, stand, transmitter, paddock as yard } from './turfPlan.js'
import { runningRail, runningWalls } from './raceHill.js'
import { campus } from './hospitalPlan.js'
import { hospitalWalls, horizon, eye } from './hospitalStreet.js'
import { county } from './county.js'
import { martindale } from './martindale.js'
import { gapSteps, stepWalls } from './gapSteps.js'
import { veterans, chapel, veteranWalls } from './veterans.js'
import { veterans as centreEast, chapel as easternChapel } from './gapPlan.js'
import { beaconHub, windmill, millWalls } from './windmill.js'
import { gap, kiosk, huts, mill, hub, hill as beacon } from './gapPlan.js'
import { undercliffCafe, gapHuts, cafeWalls } from './undercliffCafe.js'
import { hill, cricket, downland, flintWall, flintWalls } from './downland.js'
import { roedean, practice, campusWalls } from './roedean.js'
import { school, pavilion as fieldHouse, courtBanks, roadsides } from './marinePlan.js'
import { playingField, fieldWalls } from './playingField.js'
import { clubSites } from './volleyPlan.js'
import { beachSports, sportWalls } from './beachSports.js'
import { yellowCafe, yellowHove, beachHouse, clubWalls } from './beachCafe.js'
import { seaVillage, villageWalls, hotHut, beachLockers } from './seaVillage.js'
import { pool, club, lockers, sauna, beachStore } from './lanesPlan.js'
import { lanes, poolWalls } from './seaLanes.js'
import { volksClub, pirates, anchor, shelter, retailWalls } from './volksClub.js'
import { court } from './aquariumPlan.js'
import { court as hoopSite } from './beachCourt.js'
import { beachBasketball, basketballWalls } from './beachBasketball.js'
import { kingArches, archSite, archWalls } from './kingArches.js'
import { goldenSpiral, oldPiles, spiralWalls, piazza, shoreline } from './goldenSpiral.js'
import { ticketCourt, courtWalls } from './ticketCourt.js'
import { seaLife, terraces, terraceWalls } from './terraces.js'
import { zipSites, shoreSites } from './esplanadePlan.js'
import { zipDeck, tower, cables, ship, zipWalls } from './zipDeck.js'
import { buildings } from './excursionPlan.js'
import { aquarium, halfway, workshop, blackrock } from './volksStations.js'
import { tollhouse } from './observation.js'
import { jubilee } from './jubilee.js'
import { skateParks } from './skatePlan.js'
import { skate } from './skate.js'
import { sections } from './cliffPlan.js'
import { chalk, chalkWalls } from './undercliff.js'
import { lido } from './lido.js'
import { terrace, terraceWalls as cliffSupports, landing, flights } from './madeira.js'
import { concorde, venueWalls } from './concorde.js'
import { galleries, shelters, liftSite } from './terracePlan.js'
import { viaduct, supports, wrought } from './ironwork.js'
import { falmer } from './falmerPlan.js'
import { stadium, stadiumWalls } from './falmer.js'
import * as T from 'three'
import { mobile, safe } from './device.js'
import { sites } from './landmarkPlan.js'
import { marineGarage, madeiraGarage, tyreCentre, garageWalls } from './workshops.js'
import { firePreston, fireHove, fireRoedean } from './fireStations.js'
import { kit } from './siteKit.js'
import { relief } from './grade.js'
import { grand, metropole, centre, waterfrontHotel } from './kingsRoad.js'
import { pavilion } from './royal/pavilion.js'
import { concertHall } from './heritage.js'
import { church } from './valley/church.js'

const builders = {
  runningRail,
  relay,
  grandstand,
  paddock,
  county,
  martindale,
  horizon,
  eye,
  undercliffCafe,
  gapHuts,
  veterans,
  chapel,
  beaconHub,
  hill,
  windmill,
  gapSteps,
  roedean,
  practice,
  playingField,
  cricket,
  downland,
  flintWall,
  beachSports,
  yellowCafe,
  yellowHove,
  beachHouse,
  marineGarage,
  madeiraGarage,
  tyreCentre,
  firePreston,
  fireHove,
  fireRoedean,
  seaVillage,
  hotHut,
  beachLockers,
  beachStore: beachLockers,
  lanes,
  concorde,
  seaLife,
  beachBasketball,
  kingArches,
  goldenSpiral,
  oldPiles,
  ticketCourt,
  terraces,
  volksClub,
  pirates,
  anchor,
  shelter,
  zipDeck,
  tower,
  cables,
  ship,
  aquarium,
  halfway,
  workshop,
  blackrock,
  tollhouse,
  jubilee,
  skate,
  chalk,
  lido,
  terrace,
  landing,
  viaduct,
  stadium,
  grand,
  metropole,
  centre,
  waterfront: waterfrontHotel,
  pavilion,
  dome: concertHall,
  peters: church,
}
export function landmarkStream(scene) {
  flintWalls()
  campusWalls()
  fieldWalls()
  sportWalls()
  clubWalls()
  garageWalls()
  terraceWalls()
  basketballWalls()
  archWalls()
  spiralWalls()
  courtWalls()
  villageWalls()
  poolWalls()
  cliffSupports()
  venueWalls()
  retailWalls()
  zipWalls()
  stadiumWalls()
  chalkWalls()
  stepWalls()
  cafeWalls()
  millWalls()
  veteranWalls()
  hospitalWalls()
  runningWalls()
  raceBuildings()
  broadcastWalls()
  supports()
  const plans = [
    pool,
    club,
    ...lockers,
    sauna,
    beachStore,
    liftSite,
    ...zipSites,
    ...shoreSites,
    court,
    hoopSite,
    archSite,
    piazza,
    shoreline,
    ...buildings,
    ...sites,
    ...clubSites,
    ...courtBanks,
    school,
    fieldHouse,
    ...roadsides,
    falmer,
    ...wrought,
    ...galleries,
    ...shelters,
    ...flights,
    ...sections,
    gap,
    kiosk,
    huts,
    mill,
    hub,
    beacon,
    ...campus,
    ...turfSections,
    stand,
    transmitter,
    yard,
    centreEast,
    easternChapel,
    ...skateParks,
  ]
  const live = new Map()
  let prevX = Infinity,
    previousFlight = false,
    prevZ = Infinity
  return function update(p, heat) {
    for (const node of live.values()) node.userData.update?.(p, heat)
    if (previousFlight === !!p.flying && Math.hypot(prevX - p.x, prevZ - p.z) < 15) return
    previousFlight = !!p.flying
    prevX = p.x
    prevZ = p.z
    for (const site of plans) {
      const { x, z, id, a, w } = site
      const r =
        p.flying && (site.level || w >= 125)
          ? (site.extent || w * 0.6) + (safe ? 415 : mobile ? 619 : 1375)
          : site.level
            ? (site.extent || 0) + (safe ? 202 : mobile ? 275 : 752)
            : (safe ? 129 : mobile ? 195 : id === 'chalk' ? 650 : 396) + w * 0.7
      const distance = Math.hypot(x - p.x, z - p.z)
      const art = live.get(site)
      if (art && distance > r + 91) {
        art.userData.release?.()
        scene.remove(art)
        art.traverse((o) => {
          if (o.isInstancedMesh) o.dispose()
          if (o.isSkinnedMesh) o.skeleton.dispose()
          if (o.material?.userData.local) {
            o.material.map?.dispose()
            o.material.dispose()
          }
          if (o.geometry?.userData.local) o.geometry.dispose()
        })
        live.delete(site)
      }
      const edge = Math.max(0, distance - (site.extent || w * 0.58))
      if (art) art.userData.lod?.(edge)
      if (!builders[id] || art || distance > r) continue
      const node = new T.Group()
      node.name = 'Landmark · ' + id
      node.position.set(x, relief(x, z), z)
      node.rotation.y = -a
      const frame = kit(node)
      builders[id](frame, node, site)
      frame.finish()
      node.userData.lod = sceneryLod(node, mobile)
      node.userData.lod?.(edge)
      scene.add(node)
      live.set(site, node)
    }
  }
}
