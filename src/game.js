import { cueLight, inStalls, stageLight, houseView } from './dome/show.js'
import { domeCeiling, domeLimit, domePlace, theatreTilts } from './dome/plan.js'
import { shootaround } from './shootaround.js'
import { atHoops, shootStart } from './beachCourt.js'
import { archDistrict, archCounter } from './piazzaPlan.js'
import { raceDay } from './raceDay.js'
import { meetings, onMount } from './horsePlan.js'
import { airMission } from './airMission.js'
import { positionPods, setTrim } from './movingTrim.js'
import { beachFlights } from './seaFlight.js'
import { ports, boardingPort, homePort } from './seaports.js'
import { flights, hangar, seaplane } from './flightPlan.js'
import { vaultJump } from './trainShedPlan.js'
import { driveDirt, valetService, washPace } from './valet/service.js'
import { valetStops, washDistrict, washCeiling } from './valet/plan.js'
import { storageCeiling, yardPlace } from './freshfield/plan.js'
import { bayCeiling, hospitalLift } from './hospitalPlan.js'
import { signal } from './beacons.js'
import { switches, lightingPanel } from './switchgear.js'
import './switchgear.css'
import { sprint } from './freestyle.js'
import { swim, atSwim, fika, bison } from './lanesPlan.js'
import { clubNight } from './clubNight.js'
import { terraceStops, liftAt, liftFloors, concordeStart } from './terracePlan.js'
import { lift } from './madeiraLift.js'
import { treeSight } from './treeModel.js'
import { driftGames } from './driftPark.js'
import { driftCourses } from './drift.js'
import { tyreSmoke } from './tyreSmoke.js'
import { rimSparks } from './rimSparks.js'
import { plazaFleet } from './boulevard.js'
import { leisure } from './leisure.js'
import { atBowl, atCafe, atGolf, golfStart, bowlStart, foodStop, laneAt } from './leisurePlan.js'
import { nearSea, cityReach, seaReach } from './visibility.js'
import { watercraft } from './powerboats.js'
import { pilot, floatHull, launchSkipper } from './planing.js'
import { dimensions } from './contacts.js'
import { roadside } from './roadside.js'
import { bounds, roadSlot } from '../worker/vehicles.mjs'
import { airPose } from './airFrame.js'
import { aerobatics } from './tricks.js'
import { airPanel } from './airPanel.js'
import { followCamera } from './chaseView.js'
import { reflectPavilion } from './royal/pool.js'
import { harbourMirror } from './harbourMirror.js'
import { marina } from './moorings.js'
import { dispatches, strike } from './interceptPlan.js'
import { garageRuns } from './garageRuns.js'
import { shifts } from './workPlan.js'
import { cargoWork } from './freight/shift.js'
import { deliveries } from './freight/plan.js'
import { drivingJobs } from './work.js'
import { besideRoad } from './trafficPlan.js'
import { skydome } from './skyDome.js'
import { advance } from './skyClock.js'
import { daylight, phases, names, evening } from './daylight.js'
import { streetLights, rainField } from './illumination.js'
import { observation } from './observation.js'
import { volks } from './volks.js'
import { aquariumRoom } from './aquarium.js'
import { aquariumDoor, aquariumGate, zipAt, zipGate } from './esplanadePlan.js'
import { skyride } from './skyride.js'
import { stopsById, excursionAt } from './excursionPlan.js'
import { heats } from './strip.js'
import { races } from './rivals.js'
import { balance, resetBalance, bikeStarts } from './balance.js'
import { handlebars } from './instruments.js'
import { seatedDriver } from './passenger.js'
import { landmarkStream } from './landmarks.js'
import { relief } from './grade.js'
import { atBay, serviceStop, garageStops } from './workshopPlan.js'
import { beachVisits, matches, volleyAt } from './volleyPlan.js'
import { carFootball } from './carFootball.js'
import { onTurf } from './carPitch.js'
import { atHatch } from './gapPlan.js'
import { carBallStart } from './marinePlan.js'
import { beachMatch } from './volleyGame.js'
import { sights } from './landmarkPlan.js'
import { gates } from './speedPlan.js'
import { speedChecks } from './speedChecks.js'
import { courses, launchPads, timeTrials } from './trials.js'
import { neighbourhoodCars } from './neighbourhoodCars.js'
import { spindrift } from './spindrift.js'
import { fairground, fairStops, gate } from './fairground.js'
import { roofscape, roofHeight, clearsEdge, clearOverhang, roofSight } from './roofDrive.js'
import { followSurface, resetChassis } from './chassis.js'
import { parkingFleet } from './parkingHouse.js'
import { parkingCeiling, parkingHeight } from './deckPlan.js'
import { bridges, tunnels, ceiling } from './viaductPlan.js'
import { turfAt } from './turfPlan.js'
import { looseGround } from './tyres.js'
import { grade, drivingSurface, swell, shingleAt } from './surface.js'
import { buildJumps } from './rampArt.js'
import { haul } from './towing.js'
import { motorPool, prepareRun } from './motoring.js'
import { police } from './pursuit.js'
import { windows } from './shopfront.js'
import { garage } from './garage.js'
import { restoreLook } from './finish.js'
import { tyreMarks } from './rubber.js'
import { faultLabel } from './impactPlan.js'
import { drivetrain, suspension } from './dynamics.js'
import { deflate, tyreNames, tyreStatus } from './tyrePressure.js'
import { poseTyres } from './flatWheel.js'
import { serviceTools, tyreBeside } from './tyreStop.js'
import { teaRoom } from './pearls.js'
import { pearls, theatre } from './gardner.js'
import { multiplayer } from './online.js'
import { draw } from './hud.js'
import { station } from './station.js'
import { railway, stationAction } from './railway.js'
import { atStation, concourse } from './stationPlan.js'
import { mobile, safe, far, haze } from './device.js'
import smallSky from './phone/sky.jpg?no-inline'
import { waterfront } from './waterfront.js'
import {
  inMarket,
  visitorPoint,
  heading,
  axis,
  world as marketPoint,
  plazaName,
  traderAt,
  traders,
} from './marketPlan.js'
import { channel } from './channel.js'
import { machines, atMachine } from './arcadePlan.js'
import { palaceGames } from './palaceGames.js'
import { arcadeFloor } from './amusements.js'
import { palmMenu, underGlass } from './palmPlan.js'
import { pierRoof } from './palacePlan.js'
import { acrossWall, findExit, noRoom } from './doorway.js'
import { groyneName } from './groynePlan.js'
import { herringGulls } from './gulls.js'
import { westPier } from './westPier.js'
import { onPier, promenade } from './pier.js'
import { suburbs } from './suburbs.js'
import { churchill } from './churchill.js'
import { stops, mallDoor } from './coast.js'
import { venue, customShop, forecourt } from './venues.js'
import { cockpit } from './tailor.js'
import { driverView } from './driversView.js'
import { portrait } from './showroom.js'
import { driveOrigin } from './centre/storePlan.js'
import { visit, atDoor, mallApproach, crossDoor } from './interiors.js'
import { shipStreet, tradingPost } from './trading.js'
import { gardenName } from './park.js'
import { estatePlace, pavilionRoof, gardenLimit } from './royal/plan.js'
import { valleyPlace } from './valley/plan.js'
import { data, cityTraffic, nearest, localWalls, starts } from './streets.js'
import { makeCity } from './city.js'
import { rearWheel } from './freight/steering.js'
import { createRenderer } from './render.js'
import { streetDetails, streetShadows } from './instances.js'
import { streetReflections } from './reflections.js'
import { createCrowd, floorAt } from './people.js'
import { weather } from './weather.js'
import { terrain } from './hills.js'
import * as T from 'three'
import { v, rand, clamp, mix } from './art.js'
import { fragments, bits, shards, spray, dust } from './fragments.js'
import { trafficDisplay } from './trafficDisplay.js'
import { catalogue, shuttleSign, trafficCar } from './car.js'
const people = []
import * as audio from './audio.js'
import { drivingClock } from './framePacing.js'
import { contactWalls } from './contactWalls.js'
import { setupMap, hud, announce, menu } from './hud.js'
let quality = safe ? 'safe' : mobile ? 'balanced' : 'high'
const profiles = mobile
  ? {
      safe: [0.72, 0.86, 300000],
      balanced: [0.85, 1.2, 520000],
      high: [1, 1.45, 760000],
    }
  : {
      eco: [0.85, 1, 1440000],
      balanced: [1, 1.25, 2073600],
      high: [1.25, 2, 4665600],
      ultra: [1.6, 2.5, 8294400],
    }
const qualityKey = mobile ? 'brighton.mobileQuality' : 'brighton.quality'
try {
  const saved = localStorage.getItem(qualityKey)
  if (!safe && Object.prototype.hasOwnProperty.call(profiles, saved)) quality = saved
} catch {}
// A share link can request the lighter desktop profile without changing
// the player's saved preference or switching to a touch layout.
const lowPowerLink = !mobile && new URLSearchParams(location.search).get('power') === 'low'
const tryingPowerSaver = lowPowerLink && quality !== 'eco'
if (lowPowerLink) quality = 'eco'
const renderer = new T.WebGLRenderer({
  // Desktop smooths geometry in the HDR target. The canvas only receives
  // a full-screen image, so a second multisample buffer would resolve it twice.
  antialias: false,
  powerPreference: mobile ? 'default' : quality === 'eco' ? 'low-power' : 'high-performance',
})
// Keep full compiler diagnostics in development. Synchronous shader log
// reads otherwise drain the GPU queue as a district enters the camera.
renderer.debug.checkShaderErrors = import.meta.env.DEV
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled = !mobile
renderer.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, 1, 0.07, far)
// The world origin stays fixed. Static districts can reuse their matrices
// while moving objects and the camera still update normally.
scene.matrixAutoUpdate = false
scene.background = new T.Color(0x92ceef)
scene.fog = new T.FogExp2(0xd0dfeb, haze)
const sun = new T.DirectionalLight(0xffdec1, 3.18)
sun.castShadow = true
const compact = mobile
const shadowSize = Math.min(renderer.capabilities.maxTextureSize, compact ? 2048 : 3072)
sun.shadow.mapSize.set(shadowSize, shadowSize)
Object.assign(sun.shadow.camera, {
  left: -46,
  right: 46,
  top: 46,
  bottom: -46,
  near: 1,
  far: 210,
})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias = 0.019
sun.shadow.bias = -0.000064
const hemi = new T.HemisphereLight(0xd7e6ff, 0xffd6ca, 1.36)
scene.add(sun, sun.target, hemi)
const cycle = daylight(scene, sun, hemi, skydome)
const eveningLights = streetLights(scene, localWalls, renderer)
let ready = false
new T.TextureLoader().load(mobile ? smallSky : './sky.jpg', (t) => {
  t.mapping = T.EquirectangularReflectionMapping
  t.wrapS = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  cycle.sky(t)
  if (!safe) scene.environment = t
  ready = true
})
let workshop,
  photo,
  photoLoading = false
function resize() {
  if (!innerWidth || !innerHeight) return
  const [floor, ceiling, budget] = profiles[quality]
  const shadowEdge = quality === 'eco' ? Math.min(1536, shadowSize) : shadowSize
  if (sun.shadow.mapSize.x !== shadowEdge) {
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    sun.shadow.mapSize.set(shadowEdge, shadowEdge)
  }
  const ratio = Math.min(
    Math.max(devicePixelRatio, floor),
    ceiling,
    Math.sqrt(budget / (innerWidth * innerHeight)),
    renderer.capabilities.maxTextureSize / Math.max(innerWidth, innerHeight),
  )
  renderer.setDrawingBufferSize(Math.max(1, innerWidth), Math.max(1, innerHeight), ratio)
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  workshop?.invalidate()
  photo?.invalidate()
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
let pendingResize
addEventListener('resize', () => {
  clearTimeout(pendingResize)
  // A quarter turn changes both the drawing buffer and the garage viewport.
  // Apply it together before the next paint. Keep debouncing small changes
  // from mobile browser chrome to avoid repeatedly reallocating the canvas.
  if (mobile && innerWidth > innerHeight !== camera.aspect > 1) resize()
  else pendingResize = setTimeout(resize, mobile ? 140 : 0)
})
const sea = channel(scene)
const seaSpray = spindrift(scene)
const tyreCloud = tyreSmoke(scene)
const rimSpray = rimSparks(scene)
const deckSilhouette = promenade(scene)
const ruins = westPier(scene)
const seabirds = herringGulls(scene, camera)
const observationTower = observation(scene)
const zip = skyride(scene)
const madeiraLift = lift(scene)
const fair = fairground(scene, renderer)
const cabinets = arcadeFloor(scene)
const amusements = palaceGames(scene, camera, leaveTrain)
const updateSights = landmarkStream(scene)
buildJumps(scene, grade)
const updateRoad = makeCity(scene, null, renderer)
waterfront(scene)
const harbour = marina(scene)
const boulevard = leisure(scene)
const harbourImage = harbourMirror(renderer, scene, camera, ruins.root, deckSilhouette)
const trains = railway(scene)
const showDetails = streetDetails(scene, mobile)
const clipShadows = mobile ? null : streetShadows(scene)
const { render: drawScene, preview, prime } = createRenderer(renderer, scene, camera, () => quality)
const updateStation = station(scene, renderer, prime)
const render = houseView(scene, camera, drawScene)
const rain = weather(renderer)
const rainVolume = rainField(scene, camera)
const vehicleKey = 'brighton.garage.vehicle.v1'
let selectedVehicle
try {
  selectedVehicle = localStorage.getItem(vehicleKey)
} catch {}
// Shared launch links can lend a vehicle without overwriting the saved garage choice.
const loan = new URLSearchParams(location.search).get('car')
const chosen =
  catalogue.find((c) => c.type === loan) ?? catalogue.find((c) => c.type === selectedVehicle) ?? catalogue[0]
let car = restoreLook(trafficCar(scene, chosen.id, false, true))
const crowd = createCrowd(scene, people),
  driver = crowd.driver,
  traffic = [],
  patrol = []
driver.g.visible = false
const sit = seatedDriver(driver)
scene.add(camera)
const clocks = handlebars()
const cabin = cockpit(camera, driver.outfit)
// The car faces local -Z. Heading increases toward +X.
const P = {
  spec: car.spec,
  x: 2.24,
  z: 88,
  y: 0,
  angle: 0,
  vx: 0,
  vz: 0,
  vy: 0,
  yaw: 0,
  steer: 0,
  pitch: 0,
  damage: 0,
  bag: 0,
  heat: 0,
  timer: 0,
  shake: 0,
  walk: false,
  mode: 0,
  look: 0,
  tilt: 0,
  cam: 0,
  speed: 0,
  gear: 1,
  rpm: 0,
  skid: 0,
  dist: 0,
  air: 0,
}
suspension(P)
Object.assign(P, {
  x: starts[0][0],
  z: starts[0][1],
  y: terrain(starts[0][0], starts[0][1]),
  angle: starts[0][2],
  cam: starts[0][2],
})
const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
const near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const approach = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-dt * k))
const display = trafficDisplay(scene)
function spawn(i, x, z, angle, speed, police = false) {
  // Model 40 is reserved for the player’s Kestrel on the wire.
  i = roadSlot(i)
  let g = police ? trafficCar(scene, i) : display.reserve(i)
  let c = {
    g,
    x,
    z,
    angle,
    speed,
    police,
    occupied: speed > 0,
    vx: 0,
    vz: 0,
    spin: 0,
    hit: 0,
    dir: angle,
  }
  ;(police ? patrol : traffic).push(c)
  return c
}
cityTraffic(spawn)
parkingFleet(spawn)
plazaFleet(spawn)
for (let i = 0; i < 3; i++) spawn(65 + i, -900, 0, 0, 0, true)
const clock = drivingClock()
const keys = {},
  state = {
    P,
    traffic,
    patrol,
    keys,
    paused: false,
    time: 0,
    wp: null,
    epoch: 0,
  }
let raining = new URLSearchParams(location.search).get('rain') === '1' && rain.change(),
  last = null,
  impactCD = 0,
  grace = 0,
  started = false,
  moved = false,
  lookTime = 0,
  drag
const seafrontTrain = volks(scene, state)
state.freight = cargoWork(scene, state, () => car, announce, resolveWorld)
const jobs = drivingJobs(
  scene,
  state,
  announce,
  (type, active) => {
    if (active && car.root.userData.type !== type) {
      const item = catalogue.find((c) => c.type === type)
      const incoming = restoreLook(trafficCar(scene, item.id, false, true))
      state.replaceVehicle(incoming, false)
    }
    if (type === 'bus') shuttleSign(car.root, active)
    return car
  },
  camera,
  blocked,
)
state.startWork = jobs.start
const trials = timeTrials(scene, state, announce, () => car.root.userData.i ?? 40)
state.startTrial = trials.start
const drifting = driftGames(scene, state, announce)
state.startDrift = drifting.start
const speedTrials = speedChecks(scene, state, () => car.root.userData.type, roadLevel, postImpact)
state.startSpeed = (gate) => state.coast(gate.start)
const valet = valetService()
const skidTrails = tyreMarks(scene, playerSurface)
const populate = suburbs(people)
const localFleet = neighbourhoodCars(spawn, display)
const focus = () => (P.walk ? driver.g.position : P)
const spare = serviceTools(state, driver, announce)
function serviceHeight(p) {
  if (!P.roof) return floorAt(p.x, p.z, p.y)
  const roof = safeFooting(p.x, p.z, P.y)
  return roof ? roofHeight(roof, p.x, p.z) + 0.017 : NaN
}
function accessibleTyre() {
  const p = driver.g.position,
    j = tyreBeside(state, car, p)
  if (!j) return
  j.y = serviceHeight(j)
  if (!Number.isFinite(j.y) || Math.abs(j.y - p.y) > 1.04 || noRoom(j, traffic, state)) return
  const walls = localWalls(p),
    base = terrain(p.x, p.z)
  if (acrossWall(p, j, walls, base) || acrossWall(j, P, walls, base)) return
  return j
}
function serviceBlocked(j) {
  return noRoom(j, state.nearbyCars ?? traffic, state) || !Number.isFinite(serviceHeight(driver.g.position))
}
const flight = aerobatics(state, flightClearance)
const tricks = airPanel(state, launchPads)
const lights = switches(state)
const lampPanel = lightingPanel(state)
const online = multiplayer(scene, state, driver, () => car, draw, playerImpact, announce)
state.stopTrial = trials.clear
let slide = 0,
  shoveX = 0,
  shoveZ = 0
function resetContact() {
  state.beacons = false
  lights.clear()
  flight.clear()
  resetBalance(P)
  state.wheelie = null
  releaseDrift()
  state.epoch++
  state.nearbyCars = null
  slide = shoveX = shoveZ = 0
}
const controls = {
  KeyW: 'w',
  KeyS: 's',
  KeyA: 'a',
  KeyD: 'd',
  ArrowUp: 'w',
  ArrowDown: 's',
  ArrowLeft: 'a',
  ArrowRight: 'd',
  Space: 'brake',
  ShiftLeft: 'boost',
  ShiftRight: 'boost',
  KeyQ: 'rear',
  BracketLeft: 'liftDown',
  BracketRight: 'liftUp',
}
const driftControl = document.querySelector('#touch [data-key=Space]')
let latched = false
function releaseDrift() {
  if (!latched) return
  latched = false
  driftControl.classList.remove('latched')
  keys.brake = false
}
function togglePause(map = false) {
  releaseDrift()
  if (state.work?.spray) state.work.spray.pointer = false
  // Resuming a moving car must not simulate the time the map was open.
  last = null
  state.paused = !state.paused
  state.shop?.pause?.(state.paused)
  state.epoch++
  if (state.paused) {
    if (state.ride) audio.railSound(0)
    if (state.ride?.bowling) audio.laneSound(0)
    document.body.classList.remove('cinematic')
    for (let k in keys) keys[k] = false
    menu(state, map)
    audio.update(0, 0, 0, true)
  } else menu(state, false)
}
// Leave the garage car intact while on the water. Its finish, damage,
// ownership and storage key belong to the road vehicle alone.
let stowed = null
let expanse = 0
const gripLoss = (x, z) => (turfAt(x, z) ? (raining ? 0.85 : 0.52) : shingleAt(x, z))
const beachAircraft = beachFlights(scene, state, terrain)
const seaLevel = (x, z) => swell(x, z, state.time, raining)
function launchBoat(kind) {
  if (!kind && !stowed) return
  sit(null)
  resetContact()
  car.root.removeFromParent()
  car.shadowMesh.removeFromParent()
  if (kind) {
    stowed ??= car
    car = watercraft(kind)
  } else {
    car = stowed
    stowed = null
    scene.add(car.shadowMesh)
  }
  scene.add(car.root)
  P.spec = car.spec
  P.planing = false
  P.bag = P.brakeDelay = P.skid = P.dive = P.lean = P.yaw = 0
  P.damage = car.wear.total
  state.target = null
  resetChassis(P)
  if (kind) {
    floatHull(P, car.spec, seaLevel, 0)
    P.gear = 'D'
  } else {
    P.y = drivingSurface(P.x, P.z, state.time, raining, true)
    P.gear = 1
    P.afloat = P.y < -9.07
  }
}
state.launchBoat = launchBoat
let orderTime = null
const menuPrompts = {
  cod: 'E  Order fish and chips',
  lemonade: 'E  Order lemonade',
  coffee: 'E  Salted iced coffee',
  gelato: 'E  Order vegan soft serve',
  chips: 'E  Order chips',
  lemon: 'E  Lemonade',
  flatWhite: 'E  Flat white',
  burger: 'E  Order a burger',
  ginger: 'E  Ginger beer',
  order: 'E  Order meal',
  collect: 'E  Collect meal',
  bucket: 'E  Order chicken',
  meal: 'E  Order meal',
}
function nearbyFood(p) {
  return (
    (P.walk && (archCounter(p) || palmMenu(p))) || (P.walk && atHatch(p) ? 'coffee' : foodStop(p, P.walk))
  )
}
function takeAway(food) {
  if (food === 'cod') return announce('Fish and chips', 'Palm Court · Brighton Palace Pier')
  if (food === 'lemonade') return announce('Lemonade', 'Victoria’s Bar · Brighton Palace Pier')
  if (food === 'gelato') return announce('Vegan soft serve', 'V360 · King’s Road Arches')
  if (food === 'chips') return announce('Chips', 'The Pump Room · King’s Road Arches')
  if (food === 'lemon') return announce('Lemonade', 'Café de la Mer · King’s Road Arches')
  if (food === 'burger') return announce('Cheeseburger', 'Salt Shed · King’s Road Arches')
  if (food === 'ginger') return announce('Ginger beer', 'The West Tap · King’s Road Arches')
  if (food === 'coffee' || food === 'flatWhite') {
    state.coffeeUntil = state.time + 45
    return announce(
      food === 'coffee' ? 'Salted iced coffee' : 'The Flour Pot · Flat white',
      mobile ? 'Hold Boost · Faster sprints for 45 s' : 'Hold Shift · Faster sprints for 45 s',
    )
  }
  if (!P.walk && P.speed > 1.8) return announce('Slow down', 'Stop by the window')
  if (food === 'order') {
    if (orderTime == null) orderTime = state.time
    return announce('Meal ordered', 'Follow the arrows to collection')
  }
  if (food === 'collect' && orderTime == null)
    return announce('Order first', 'Use the menu on the other side')
  const time = orderTime == null ? null : state.time - orderTime
  orderTime = null
  const result =
    food === 'collect' ? 'Collection  ·  ' + time.toFixed(1) + ' s' : food === 'bucket' ? 'KFC' : 'McDonald’s'
  announce(food === 'bucket' ? 'Chicken bucket' : 'Burger and fries', result)
}
function reset() {
  valet.clear()
  orderTime = null
  state.coffeeUntil = 0
  if (state.job) return
  launchBoat(null)
  if (state.ride) leaveTrain()
  jobs.clear()
  trials.clear()
  drifting.clear()
  speedTrials.clear()
  resetContact()
  let f = focus(),
    x = clamp(Math.round(f.x / 120) * 120, -600, 0),
    z = clamp(f.z, -710, 710),
    a = Math.cos(P.angle) < 0 ? Math.PI : 0
  {
    const r = nearest(f.x, f.z)
    x = r.x
    z = r.z
    a = r.angle
    if (Math.cos(a - P.angle) < 0) a += Math.PI
    x -= Math.cos(a) * 2.15
  }
  Object.assign(P, {
    x: x + Math.cos(a) * 2.15,
    z,
    y: drivingSurface(x + Math.cos(a) * 2.15, z, state.time, raining, false, f.y),
    angle: a,
    cam: a,
    steer: 0,
    pitch: 0,
    yaw: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    damage: 0,
    bag: 0,
    speed: 0,
    heat: 0,
    timer: 0,
    walk: false,
    eye: false,
    look: 0,
    tilt: 0,
    air: 0,
  })
  driver.g.visible = false
  suspension(P)
  resetChassis(P)
  P.afloat = false
  state.stunt = state.launch = null
  law.clear()
  grace = 0
  impactCD = 0
  car.deform(0, 0, 0)
  announce('Back on the road', 'Vehicle repaired')
}
// Choose the closest reachable door, including the passenger side.
const busSegments = [-3.42, -1.71, 0, 1.71, 3.42],
  carSegments = [-1.28, 0, 1.28],
  personSegments = [0]
function isBus(t) {
  return t === P ? car.spec.bus : t.rig?.spec.bus || t.g?.userData.spec?.bus
}
function nearbyVehicle() {
  const p = driver.g.position
  let best = null
  function consider(t, spec, owned) {
    if (Math.abs(p.y - t.y) > 1.36 || near(p, t) > (spec.bus ? 6.1 : 4.4) || t.hit > 0) return
    const c = Math.cos(t.angle),
      s = Math.sin(t.angle)
    const side = (p.x - t.x) * c + (p.z - t.z) * s > 0 ? 1 : -1
    const offset = spec.bus ? 1.67 : (spec.halfWidth ?? 1.04) + 0.37,
      forward = spec.bus && (p.x - t.x) * s - (p.z - t.z) * c > 1.69 ? 3.79 : 0.24
    const x = t.x + c * side * offset + s * forward,
      z = t.z + s * side * offset - c * forward
    const dist = Math.hypot(x - p.x, z - p.z)
    if (dist > 2.48 || (best && best.dist <= dist)) return
    if (acrossWall(p, t, localWalls(p), terrain(p.x, p.z))) return
    const label = spec.bike
      ? owned
        ? 'Ride'
        : 'Take'
      : owned
        ? 'Enter'
        : t.occupied
          ? 'Take over'
          : 'Break into'
    best = {
      t,
      spec,
      side,
      x,
      z,
      dist,
      owned,
      label,
    }
  }
  consider(P, car.spec, true)
  for (const t of state.nearbyCars ?? traffic)
    if (!t.detour) consider(t, t.rig?.spec || t.g.userData.spec, !!t.rig)
  return best
}
function claimVehicle(job) {
  resetContact()
  const { t, spec, owned, side } = job
  const previous = car
  const index = traffic.indexOf(t)
  if (index < 0) return
  const incoming = t.rig || trafficCar(scene, t.g.userData.i, false, true)
  if (!t.rig) display.expose(t, false)
  previous.shadowMesh.visible = true
  previous.tail.color.set(0xff1734)
  traffic[index] = {
    g: previous.root,
    rig: previous,
    damage: P.damage,
    x: P.x,
    z: P.z,
    y: P.y,
    angle: P.angle,
    speed: 0,
    vx: 0,
    vz: 0,
    hit: 0,
    spin: 0,
  }
  car = restoreLook(incoming, t.tint)
  P.spec = car.spec
  suspension(P)
  resetChassis(P)
  if (state.wp?.follow === t || state.wp?.follow === P) state.wp = null
  if (t.occupied) crowd.flee(t, side)
  if (!owned) law.offence('Vehicle theft')
  Object.assign(P, {
    x: t.x,
    z: t.z,
    y: t.y ?? terrain(t.x, t.z),
    angle: t.angle,
    walk: false,
    mode: 0,
    look: 0,
    tilt: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    yaw: 0,
    speed: 0,
    bank: 0,
    pitch: 0,
    bag: 0,
    steer: 0,
    damage: t.damage || 0,
  })
  P.cam = t.angle + delta(P.cam, t.angle) * 0.27
  state.job = null
  state.target = null
  driver.g.visible = false
  announce(spec.name, owned ? 'Back behind the wheel' : 'Vehicle stolen  ·  Lose the patrol')
}
function takeStep(dt) {
  const j = state.job,
    p = driver.g.position
  j.elapsed += dt
  const t = j.t
  if (near(p, t) > (j.spec.bus ? 6.25 : 5) || t.hit > 0) {
    state.job = null
    return
  }
  const beforeX = p.x,
    beforeZ = p.z
  const alpha = Math.min(1, dt / Math.max(0.001, j.approach - j.elapsed))
  p.x += (j.x - p.x) * alpha
  p.z += (j.z - p.z) * alpha
  p.y = floorAt(p.x, p.z, p.y)
  const dir =
    j.elapsed < j.approach - 0.08
      ? Math.atan2(j.x - beforeX, beforeZ - j.z)
      : t.angle - (j.side * Math.PI) / 2
  driver.g.rotation.y += delta(-dir, driver.g.rotation.y) * (1 - Math.exp(-15 * dt))
  driver.animate(Math.hypot(p.x - beforeX, p.z - beforeZ), dt)
  const progress = clamp((j.elapsed - j.approach) / j.duration, 0, 1)
  driver.reach(progress)
  if (!j.owned && !j.broken && progress > 0.42) {
    j.broken = true
    if (!j.spec.bike)
      burst(
        j.x - Math.cos(t.angle) * j.side * 0.498,
        p.y + Math.min(1.62, j.spec.height * 0.765),
        j.z - Math.sin(t.angle) * j.side * 0.498,
        19,
        3.5,
        shards,
        0.044,
        p.y,
      )
    audio.impact(j.spec.bike ? 1.9 : 5.5)
  }
  if (progress >= 1) claimVehicle(j)
}
const exitPoint = v()
function safeFooting(x, z, y) {
  const roof = roofscape.at(x, z, y + 1.27)
  return roof && Math.abs(roofHeight(roof, x, z) - y) < 1.27 ? roof : null
}
function enter() {
  if (state.job) return
  if (!P.walk) {
    if (P.afloat) return announce('Deep water', 'Drive back to shore or recover')
    if (P.speed > 3 || P.air > 0) return announce('Slow down', 'Stop to get out')
    const walls = localWalls(P),
      ground = terrain(P.x, P.z)
    const clear = findExit(P, car.spec, exitPoint, {
      resolve: resolveWorld,
      support: safeFooting,
      roofHeight,
      floor: floorAt,
      blocked: (a, b) => acrossWall(a, b, walls, ground),
      occupied: (point) => noRoom(point, traffic, state),
    })
    if (!clear) {
      if (P.roof) return announce('Too close to the edge', 'Park further onto the roof')
      return announce('Doors blocked', 'Move to a clear spot to get out')
    }
    driver.g.position.copy(exitPoint)
    resetContact()
    P.eye = false
    P.walk = true
    suspension(P)
    P.mode = 0
    P.speed = 0
    P.vx = P.vz = 0
    driver.g.rotation.y = -P.angle
    driver.g.visible = true
  } else {
    const choice = nearbyVehicle()
    if (!choice) return announce('Move closer', 'Stand by a car door')
    if (choice.t !== P) {
      const target = choice.t
      target.speed = target.vx = target.vz = 0
      state.job = {
        ...choice,
        elapsed: 0,
        approach: Math.max(0.18, choice.dist / 3.45),
        duration: choice.owned ? 0.36 : 1.13,
      }
      return
    }
    resetContact()
    P.walk = false
    driver.g.visible = false
    P.look = 0
  }
}
function shopToggle(entrance, footDoor) {
  if (state.shop) {
    if (state.shop.entrance === mallDoor) state.leftMall = true
    resetContact()
    state.shop.dispose()
    if (!P.walk) {
      const [, , angle] = state.shop.entrance
      Object.assign(P, {
        angle: angle + Math.PI,
        cam: angle + Math.PI,
        look: 0,
        tilt: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        steer: 0,
        yaw: 0,
      })
    }
    state.shop = null
    document.body.classList.remove('shopping')
    announce(state.district, 'Back outside')
  } else {
    const item = footDoor || entrance || atDoor(driver.g.position, viewYaw)
    if (!item || state.job) return
    const crossing = crossDoor(item)
    if (crossing) return placeOnFoot(...crossing)
    if (entrance && car.spec.bus) return announce('Low clearance', 'Switch to a car to enter')
    resetContact()
    if (entrance) {
      const { x, z, angle: a } = driveOrigin(item)
      Object.assign(P, {
        x: x - Math.sin(a) * 6.5,
        z: z + Math.cos(a) * 6.5,
        mode: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        air: 0,
      })
    }
    state.shop =
      item[4] === concordeStart[1]
        ? clubNight(announce)
        : item === aquariumDoor
          ? aquariumRoom(announce)
          : shipStreet(item)
            ? tradingPost(scene.environment, announce)
            : item === pearls
              ? teaRoom(item, scene.environment, scene, renderer, announce)
              : item === mallDoor
                ? churchill(scene.environment)
                : customShop(item)
                  ? venue(item, scene.environment, entrance ? car : null, scene, announce, renderer)
                  : visit(item, scene.environment, scene, renderer)
    state.shop.entrance = item
    document.body.classList.add('shopping')
    if (item !== pearls) announce(item[4], [item[7], item[6]].filter(Boolean).join(' '))
    document.querySelector('#help').textContent = 'WASD  Walk   ·   Drag  Look around   ·   E  Leave shop'
    audio.update(0, 0, 0, true)
  }
}
function placeOnFoot(x, z, a, prior) {
  resetContact()
  P.eye = P.walk = true
  P.look = a - P.cam
  P.tilt = 0
  driver.g.rotation.y = -a
  driver.g.position.set(x, floorAt(x, z, prior), z)
  state.focus = driver.g.position
  state.wp = null
  document.querySelector('#announce').style.opacity = 0
}
function playCabinet(m) {
  resetContact()
  P.eye = true
  state.ride = amusements.board(m)
  document.querySelector('#announce').style.opacity = 0
}
function playHoops() {
  resetContact()
  P.eye = true
  state.ride = shootaround(scene, driver)
  document.querySelector('#announce').style.opacity = 0
}
function playVolley(court) {
  resetContact()
  P.eye = true
  state.ride = beachMatch(scene, court, driver.g.position)
  document.querySelector('#announce').style.opacity = 0
}
function playFootball() {
  if (state.shop) shopToggle()
  if (state.paused) togglePause()
  reset()
  const prior = car.root.userData.i
  const loan = P.spec.bus || P.spec.bike || P.spec.quad || P.spec.height > 2 || P.spec.halfLength > 2.71
  if (loan) state.replaceVehicle(restoreLook(trafficCar(scene, 40, false, true)), false)
  const [, , x, z, angle] = carBallStart
  Object.assign(P, { x, z, angle, cam: angle, y: roadLevel(x, z), mode: 0, rpm: 0, dist: 0 })
  state.focus = P
  state.camAngle = angle
  state.wp = null
  state.ride = carFootball(scene, P.spec, leaveTrain)
  if (loan) state.ride.returnId = prior
  document.querySelector('#announce').style.opacity = 0
}
const bySeaplane = (f) =>
  !state.job &&
  !state.ride &&
  !state.work &&
  !state.trial &&
  !state.drift &&
  !P.air &&
  boardingPort(f, P.afloat && !P.walk)
const atHospitalLift = (f) =>
  P.walk && !f.flying && Math.hypot(f.x - hospitalLift[0], f.z - hospitalLift[1]) < 5.6
function ridingContact(p, s, c) {
  // Check the chest and hindquarters as well as the rider's centre line.
  // A jump can cross the low rails, while buildings stay solid.
  for (const offset of [0, 0.71, -0.61]) {
    const point = { x: p.x + s * offset, z: p.z - c * offset, y: p.ground + p.lift }
    separateFromCar(point, P)
    for (const car of state.nearbyCars ?? []) if (!car.detour) separateFromCar(point, car)
    if (p.lift > 0.527) point.y += 0.745
    resolveWorld(point, 0.482)
    p.x = point.x - offset * s
    p.z = point.z + offset * c
  }
}
state.startRide = (plan = meetings[0]) => {
  if (state.job) return
  state.visitGarden([plan.name, ...plan.start, 1543.9, -302.7])
  state.ride = raceDay(scene, state, driver, plan, floorAt, ridingContact)
  state.camAngle = plan.start[2]
  state.wp = null
  state.serviceHelp = null
  document.querySelector('#announce').style.opacity = 0
}
state.startFlight = (plan = flights[0], origin = homePort) => {
  if (state.job) return
  state.visitGarden([plan.name, ...(plan.plane ? origin.boarding : hospitalLift)])
  state.ride = airMission(scene, state, driver, plan, () => raining, origin)
  state.camAngle = state.ride.flight.p.angle
  state.wp = null
  state.serviceHelp = null
  document.querySelector('#announce').style.opacity = 0
}
function leaveTrain() {
  sit(null)
  if (state.ride.carball) {
    const { returnId } = state.ride
    state.ride.leave()
    state.ride = null
    if (returnId != null) state.replaceVehicle(restoreLook(trafficCar(scene, returnId, false, true)), false)
    resetContact()
    Object.assign(P, {
      x: 3726.58,
      z: 1689.36,
      angle: 3.081,
      cam: 3.081,
      vx: 0,
      vz: 0,
      vy: 0,
      steer: 0,
      air: 0,
      yaw: 0,
      speed: 0,
      rpm: 0.18,
      dist: 0,
    })
    P.y = roadLevel(P.x, P.z)
    suspension(P)
    resetChassis(P)
    announce('Roedean', 'Free roam')
    return
  }
  placeOnFoot(...state.ride.leave())
  if (state.ride.flight) P.tilt = state.ride.flight.plan.plane ? 0.05 : -0.24
  state.ride = null
}
let hornEnds = -Infinity,
  releaseHorn
function silenceHorn() {
  releaseHorn?.()
  releaseHorn = null
  hornEnds = -Infinity
}
function action(code, down) {
  if (state.photo) return
  clock.wake()
  if (code === 'KeyK' && !down) return silenceHorn()
  if (!down && code === 'KeyF') keys.trackDrop = false
  if (state.live?.input(code, down)) return
  if (state.garage) return
  if (down && code === 'KeyP' && !state.paused && canPhotograph()) return composePhoto()
  if (down && code === 'KeyG') return state.openGarage()
  if (down) {
    audio.start()
    started = true
  }
  if (code === 'KeyK') {
    if (!canHonk() || state.time - (state.hornAt ?? -Infinity) < 0.224) return
    silenceHorn()
    state.hornAt = state.time
    hornEnds = state.time + 1.28
    releaseHorn = audio.toot(car.spec)
    state.sendHorn?.()
    return
  }
  if (down && ['Digit9', 'Digit0'].includes(code)) return state.coast(code === 'Digit9' ? stops[0] : stops[1])
  if (down && code === 'Digit8') return state.visitMarket()
  if (down && !state.paused && state.shop?.key?.(code)) return
  if (down && !state.paused && state.trial?.book && trials.key(code)) return
  if (controls[code]) {
    if (down && !state.paused) state.ride?.input?.(code)
    if ((!down && controls[code] === 'w') || (down && controls[code] === 's')) releaseDrift()
    keys[controls[code]] = down
    if (down) moved = true
    return
  }
  if (!down) return
  if (
    !state.paused &&
    state.ride &&
    !['KeyM', 'KeyP', 'KeyH', 'KeyV', 'KeyN', 'KeyT'].includes(code) &&
    !/^Digit/.test(code)
  ) {
    if (state.ride.key(code)) leaveTrain()
    return
  }
  if (!state.paused && code === 'KeyH') {
    document.body.classList.toggle('cinematic')
    return
  }
  if (!state.paused && state.shop) {
    if (/^Digit[1-7]$/.test(code)) return travel(Number(code.slice(-1)) - 1)
    if (['KeyE', 'Escape', 'KeyF', 'KeyM'].includes(code)) shopToggle()
    if (code !== 'KeyM' && code !== 'KeyV' && code !== 'KeyP') return
  }
  if (code === 'KeyM' || code === 'Escape' || code === 'KeyP') return togglePause(code === 'KeyM')
  if (code === 'KeyV') {
    document.querySelector('#sound').classList.toggle('off', audio.mute())
    return
  }
  if (state.paused) return
  if (state.job?.tyre) {
    if (['KeyE', 'KeyF', 'KeyR'].includes(code)) spare.end(true)
    return
  }
  if (trials.paceKey(code) || tricks.navigate(code) || flight.key(code)) return
  if (state.work?.spray && (code === 'KeyC' || code === 'KeyF')) return
  if (state.drift && code === 'KeyR') return drifting.start(state.drift.course)
  if (state.drift && code === 'KeyE') return drifting.leave()
  if (state.drift && code === 'KeyF') return drifting.leave()
  if (state.work && code === 'KeyR') return jobs.start(state.work.route)
  if (state.work && code === 'KeyE') {
    jobs.clear()
    announce('Shift ended', 'Free roam')
    return
  }
  if (state.trial && code === 'KeyR') return trials.start(state.trial.course)
  if (state.trial && code === 'KeyE') {
    const event = state.trial.cars ? 'Race' : 'Time trial'
    trials.clear()
    announce(event + ' ended', 'Free roam')
    return
  }
  if (code === 'Enter' && speedTrials.retry(true)) return
  if (code === 'KeyR' && !speedTrials.retry()) reset()
  if (/^Digit[1-7]$/.test(code)) travel(Number(code.slice(-1)) - 1)
  if (code === 'KeyN') return chooseLight(advance(cycle.mode))
  if (canHonk() && lights.key(code)) return
  if (code === 'KeyO' && car.spec.forks && canHonk()) return state.freight.activate()
  if (code === 'KeyO' && car.hood && canHonk()) {
    if (valet.closing || (valet.cycle && !valet.cycle.finished))
      return announce('Wash bay', 'Reverse to leave')
    if (P.air || P.afloat || P.speed > 8) return announce('Slow down', 'Operate roof below 18 mph')
    car.hood.raised = !car.hood.raised
    announce(car.hood.raised ? 'Raising roof' : 'Lowering roof', car.spec.name)
    return
  }
  if (code === 'KeyJ' && !P.walk && P.spec?.blues && !state.ride) {
    state.beacons = !state.beacons
    announce(state.beacons ? 'Blue lights on' : 'Blue lights off', 'J  Lights and siren')
    return
  }
  if (code === 'KeyE') {
    if (P.walk && car.wear.tyres) {
      const j = accessibleTyre()
      if (j) return spare.start(j)
    }
    if (P.roof || P.air) return
    if (!state.job && !state.ride && inStalls(focus())) {
      announce(cueLight(), 'Brighton Dome  ·  E  Change lighting')
      return
    }
    const port = bySeaplane(focus())
    if (port) return state.startFlight(seaplane, port)
  }
  if (code === 'KeyT') return changeRain()
  if (
    !state.work &&
    !state.trial &&
    !P.walk &&
    P.afloat &&
    (code === 'KeyE' || (code === 'KeyF' && car.spec.boat))
  ) {
    const next = code === 'KeyF' ? null : car.spec.jet ? 42 : car.spec.boat ? null : 41
    launchBoat(next)
    announce(car.spec.name, next ? 'C  Change view  ·  F  Return to car' : 'Drive back to the beach')
    return
  }
  if (code === 'KeyF' && (car.spec.boat || state.trial?.course.amphibious)) return
  if (code === 'KeyF') enter()
  if (code === 'KeyE') {
    if (!state.job && onMount(focus())) return state.startRide()
    if (!state.job && atHospitalLift(focus())) return state.startFlight()
    if (!state.job && onTurf(focus())) return playFootball()
    const cabinet = P.walk && !state.job && atMachine(focus())
    if (cabinet) return playCabinet(cabinet)
    if (P.walk && !state.job && atHoops(focus())) return playHoops()
    const court = P.walk && !state.job && volleyAt(focus())
    if (court) return playVolley(court)
    if (P.walk && !state.job && atSwim(focus())) {
      resetContact()
      P.eye = true
      state.ride = sprint(driver.g.position)
      document.querySelector('#announce').style.opacity = 0
      return
    }
    if (P.walk && !state.job && atGolf(focus())) {
      resetContact()
      P.eye = true
      state.ride = boulevard.golf()
      document.querySelector('#announce').style.opacity = 0
      return
    }
    const food = !state.job && nearbyFood(focus())
    if (food) return takeAway(food)
    const lane = P.walk && !state.job ? laneAt(focus()) : null
    if (lane != null) {
      resetContact()
      P.eye = true
      state.ride = boulevard.play(lane, driver)
      document.querySelector('#announce').style.opacity = 0
      return
    }
    const ticket = !state.job && (gate(focus()) || excursionAt(focus()) || zipAt(focus()) || liftAt(focus()))
    if (ticket) {
      if (!P.walk) {
        if (P.speed > 3) return announce('Slow down', 'Park to board ' + ticket[1])
        enter()
        if (!P.walk) return
      }
      resetContact()
      P.eye = true
      const operator = terraceStops.includes(ticket)
        ? madeiraLift
        : ticket[0] === zipGate[0]
          ? zip
          : ticket[0] === 'i360'
            ? observationTower
            : stopsById.has(ticket[0])
              ? seafrontTrain
              : fair
      state.ride = operator.board(ticket, driver.g.position)
      document.querySelector('#announce').style.opacity = 0
      return
    }
    if (mallApproach(focus()) && !state.job) {
      if (!P.walk) {
        if (P.speed > 3) return announce('Slow down', 'Park to go shopping')
        enter()
        if (!P.walk) return
      }
      shopToggle(null, mallDoor)
      return
    }
    const rail = !state.job && stationAction(focus(), P.walk)
    if (rail) {
      if (!P.walk) {
        if (P.speed > 3) return announce('Slow down', 'Stop to enter the station')
        enter()
        if (!P.walk) return
      }
      if (rail[0] === 'enter') placeOnFoot(...concourse)
      else if (rail[0] === 'platform') placeOnFoot(-419.1, -332.42, 1.32)
      else {
        resetContact()
        P.eye = true
        state.ride = trains.board(focus(), rail[3], announce)
        document.querySelector('#announce').style.opacity = 0
      }
      return
    }
    if (P.walk && state.trader) {
      const t = state.trader
      state.marketStops.add(t.n)
      announce(
        t.name,
        'Unit ' +
          t.n +
          '  ·  ' +
          t.kind +
          '  ·  ' +
          state.marketStops.size +
          ' of ' +
          traders.length +
          ' visited',
      )
      return
    }
    const entrance = forecourt(P)
    if (P.walk || entrance) shopToggle(entrance)
  }
  if (code === 'KeyC' && P.walk && state.inMarket) {
    P.marketEye = !P.marketEye
    return
  }
  if (code === 'KeyC' && P.walk) {
    P.eye = !P.eye
    P.tilt = 0
    return
  }
  if (code === 'KeyC' && !P.walk) {
    P.mode = (P.mode + 1) % (car.spec.openDeck ? 4 : 3)
    P.look = P.tilt = 0
    announce(
      [
        'Chase',
        car.spec.forks ? 'Forks' : 'Wide',
        car.spec.openDeck ? 'Top deck' : 'Cockpit',
        'Driver’s cab',
      ][P.mode],
      'Camera',
    )
  }
}
function travel(index) {
  if (state.shop) shopToggle()
  if (state.job) return
  if (state.paused) togglePause()
  const [x, z, angle, name] = starts[index]
  reset()
  Object.assign(P, {
    x,
    z,
    angle,
    cam: angle,
    y: terrain(x, z),
  })
  state.focus = P
  prepareRun(state, false)
  state.camAngle = angle
  state.district = name
  state.wp = null
  announce(name, 'Brighton Racer')
}
state.travel = travel
state.coast = ([id, name, x, z, a]) => {
  if (state.job) return
  const speedGate = id.startsWith('speed-') && gates.find((g) => g.id === id)
  const machine = machines.find((m) => m.id === id)
  if (machine) {
    state.visitGarden([name, x, z, a, -65.8, 731])
    playCabinet(machine)
    return
  }
  if (id === 'golden-spiral' || id === 'west-arches' || id === 'beach-court') {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt = id === 'golden-spiral' ? -0.032 : -0.041
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === 'grandstand') {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt = 0.177
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === meetings[0].id) return state.startRide()
  if (id === hangar[0]) return state.startFlight()
  const port = ports.find((p) => p.id === id)
  if (port) return state.startFlight(seaplane, port)
  if (id === carBallStart[0]) return playFootball()
  if (id === concordeStart[0]) {
    state.visitGarden([name, x, z, a, 887.4, 996.84])
    P.eye = false
    P.tilt = -0.417
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === fika[0] || id === bison[0]) {
    state.visitGarden([name, x, z, a, 782.61, 965.1])
    P.eye = true
    P.tilt = -0.277
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === swim[0]) {
    state.visitGarden([name, x, z, a, 852.9, 986.1])
    P.eye = true
    P.tilt = 0.141
    document.querySelector('#announce').style.opacity = 0
    return
  }
  const landing = terraceStops.findIndex((s) => s[0] === id)
  if (landing >= 0) {
    state.visitGarden([name, x, z, a, 893.4, 999.2])
    placeOnFoot(x, z, a, liftFloors[landing])
    P.eye = landing === 2
    P.tilt = landing === 1 ? -0.368 : landing === 0 ? -0.425 : -0.28
    return
  }
  if (id === shootStart[0]) {
    state.visitGarden([name, x, z, a])
    return playHoops()
  }
  if (matches.some(([key]) => key === id)) {
    state.visitGarden([name, x, z, a])
    return playVolley(volleyAt(focus()))
  }
  if (beachVisits.some(([key]) => key === id)) {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt = -0.127
    document.querySelector('#announce').style.opacity = 0
    return
  }
  const bikes = bikeStarts.find((b) => b[0] === id)
  if (bikes) {
    if (state.shop) shopToggle()
    if (state.paused) togglePause()
    reset()
    const item = catalogue.find((k) => k.type === bikes[6])
    state.replaceVehicle(restoreLook(trafficCar(scene, item.id, false, true)), false)
    Object.assign(P, { x, z, y: roadLevel(x, z), angle: a, cam: a, mode: 0 })
    state.focus = P
    state.wp = null
    state.camAngle = a
    prepareRun(state, true)
    announce(name, mobile ? 'Hold ↑ and Boost for a wheelie' : 'Hold W + Shift for a wheelie')
    return
  }
  if (!['amex', 'pitch', 'india-gate', 'showtime'].includes(id) && sights.some((s) => s[0] === id)) {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt =
      theatreTilts.get(id) ??
      (id === 'hospital'
        ? -0.429
        : id === 'emergency'
          ? -0.185
          : id === 'sussex-eye'
            ? -0.258
            : id === 'dunstans'
              ? -0.171
              : id === 'coffee'
                ? 0.069
                : id === 'gap'
                  ? -0.39
                  : id === 'roedean'
                    ? -0.281
                    : id === 'lido'
                      ? -0.08
                      : id === 'peters'
                        ? -0.35
                        : id === 'pavilion'
                          ? -0.051
                          : id === 'pitch'
                            ? -0.05
                            : -0.248)
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === bowlStart[0] || id === golfStart[0]) {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt = id === golfStart[0] ? -0.175 : 0.097
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === 'sunset' || id === 'dawn') {
    state.visitGarden([name, x, z, a])
    if (!new URLSearchParams(location.search).has('light') && cycle.mode !== id) chooseLight(id)
    P.eye = true
    P.tilt = id === 'dawn' ? -0.033 : -0.071
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (stopsById.has(id) || id === 'jubilee') {
    state.visitGarden([name, x, z, a])
    P.eye = id === 'jubilee'
    P.tilt = id === 'jubilee' ? -0.426 : id === 'i360' ? -0.367 : -0.14
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === aquariumGate[0]) {
    state.visitGarden([name, x, z, a, -5.67, 748.6])
    P.eye = true
    P.tilt = -0.265
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === zipGate[0]) {
    state.visitGarden([name, x, z, a])
    P.eye = true
    P.tilt = -0.393
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (fairStops.some((s) => s[0] === id)) {
    state.visitGarden([name, x, z, a, -65.8, 731])
    P.tilt = id === 'sky-surge' ? -0.342 : id === 'coaster' ? -0.264 : -0.18
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (
    [
      'trial',
      'jet-ski',
      'speedboat',
      'jump',
      'clock',
      'arcade-drive',
      'showtime',
      'india-gate',
      'pier-drive',
      'pier-jump',
      'sea',
      'skipper',
      'amex',
      'pitch',
      'undercliff-drive',
      'marina-road',
      'flyover',
      'rooftop',
      'multistorey',
      'boulevard',
      'drive-thru',
      'marina-jump',
      'cliff-jump',
      'west-arm',
      'east-arm',
      'metropole-ramp',
      'east-groyne',
      'albion-groyne',
      'skate',
      'racecourse',
      'lagoon-park',
      'storage',
    ].includes(id) ||
    valetStops.some(([key]) => key === id) ||
    garageStops.some(([key]) => key === id) ||
    speedGate ||
    id.startsWith('jump-')
  ) {
    if (state.shop) shopToggle()
    if (state.paused) togglePause()
    reset()
    Object.assign(P, { x, z, angle: a, cam: a, y: id === 'rooftop' ? parkingHeight(9) : roadLevel(x, z) })
    state.focus = P
    state.wp = null
    state.camAngle = a
    if (id === 'jump-vault') {
      // A distant roof may still be packed on a phone. Load the same
      // district that draws the launch before the first physics tick.
      updateRoad(raining, P)
      const deck = roofscape.at(x, z)
      if (deck?.ramp === vaultJump) {
        P.roof = deck
        P.ground = P.y = roofHeight(deck, x, z)
      }
    } else if (speedGate) prepareRun(state, true, speedGate.run + 148)
    else prepareRun(state, id.includes('jump'))
    if (speedGate) {
      document.querySelector('#announce').style.opacity = 0
      speedTrials.select(speedGate)
      return
    }
    if (id.includes('jump') && flight.eligible()) {
      const i = launchPads.findIndex((pad) => pad[0] === id)
      if (i >= 0) {
        state.airShow.ramp = i
        document.querySelector('#announce').style.opacity = 0
        return
      }
    }
    if (id === 'showtime') {
      announce(name, 'E  Change lighting  ·  P  Photo mode')
      return
    }
    if (id === 'india-gate') {
      announce(name, 'Drive under the arch and round to the carriage porch')
      return
    }
    if (id === 'metropole-ramp') {
      announce(name, 'Drive down to the arches')
      return
    }
    if (id.endsWith('-groyne')) {
      announce(name, 'Seafront promenade')
      return
    }
    if (id === 'skipper') {
      state.lendSkipper()
      announce(name, 'Drive into the sea · Wheels retract automatically')
      return
    }
    if (id === 'jet-ski' || id === 'speedboat') {
      launchBoat(id === 'jet-ski' ? 41 : 42)
      announce(name, 'E  Switch  ·  F  Return to car  ·  C  View')
      return
    }
    if (valetStops.some(([key]) => key === id)) {
      announce(name, 'Hold forward · Brake assist in the lane')
      return
    }
    if (id === 'storage') {
      announce(name, 'Enter Loading Bay 1 · Use the left bay to leave')
      return
    }
    if (id === 'clock' || id === 'arcade-drive') {
      if (id === 'clock') {
        P.tilt = -0.229
        lookTime = 4
      }
      document.querySelector('#announce').style.opacity = 0
      return
    }
    announce(
      name,
      id === 'racecourse'
        ? 'Race the turf · Head right for the parade ring'
        : garageStops.some(([key]) => key === id)
          ? 'Stop inside the open bay for repairs'
          : id === 'drive-thru'
            ? 'Press E at the menu'
            : id === 'boulevard'
              ? 'Cineworld and Hollywood Bowl'
              : id.endsWith('-arm')
                ? 'Drive the sea wall'
                : id === 'amex' || id === 'pitch'
                  ? 'Drive through the players’ tunnel'
                  : id === 'undercliff-drive'
                    ? 'Follow the promenade'
                    : id === 'sea'
                      ? 'Drive into the waves'
                      : id === 'pier-drive'
                        ? 'Drive to the fairground'
                        : 'Boost for a longer jump',
    )
    return
  }
  const r = nearest(x, z)
  if (
    [
      'pier',
      'beach',
      'west-pier',
      'medina',
      'palace',
      'palm-court',
      'victorias',
      'pier-head',
      'bandstand',
      'beach-huts',
      'lagoon',
      'marina',
      'yacht-club',
      'undercliff',
      'saltdean',
      'rottingdean',
    ].includes(id)
  ) {
    state.visitGarden([name, x, z, a, id === 'pier-head' ? -65.8 : r.x, id === 'pier-head' ? 731 : r.z])
    if (['palace', 'palm-court', 'victorias'].includes(id)) {
      P.eye = true
      document.querySelector('#announce').style.opacity = 0
    }
    P.tilt =
      id === 'palace'
        ? -0.388
        : id === 'palm-court' || id === 'victorias'
          ? -0.177
          : id === 'pier'
            ? -0.224
            : id === 'yacht-club'
              ? -0.098
              : 0.038
    if (id === 'yacht-club') {
      P.eye = true
      document.querySelector('#announce').style.opacity = 0
    }
    return
  }
  if (['gardner', 'pearls', 'komedia'].includes(id)) {
    const [X, Z, A] = id === 'pearls' ? pearls : id === 'komedia' ? theatre : [x, z, a]
    const d = id === 'pearls' ? 3.41 : id === 'komedia' ? 7.54 : 0
    const u = id === 'komedia' ? 8.2 : 0
    state.visitGarden([
      name,
      X - Math.sin(A) * d + Math.cos(A) * u,
      Z + Math.cos(A) * d + Math.sin(A) * u,
      A - (id === 'komedia' ? 0.59 : 0),
      -305.4,
      208.1,
    ])
    P.eye = true
    P.tilt = id === 'komedia' ? -0.27 : id === 'pearls' ? -0.144 : -0.181
    return
  }
  if (['station', 'concourse', 'train', 'hove-station'].includes(id)) {
    state.visitGarden([name, x, z, a, ...(id === 'hove-station' ? [-2424, -945] : [-414, -238])])
    P.eye = true
    P.tilt = id === 'station' ? -0.23 : id === 'concourse' ? -0.18 : 0
    return
  }
  if (id === 'trading-post') {
    state.visitGarden([name, x - 5.14 * Math.sin(a), z + 5.14 * Math.cos(a), a, -396, 338])
    P.eye = true
    P.tilt = -0.077
    document.querySelector('#announce').style.opacity = 0
    return
  }
  if (id === 'churchill' || id === 'mall') {
    state.visitGarden([name, mallDoor[0] - Math.sin(a) * 5.2, mallDoor[1] + Math.cos(a) * 5.2, a, r.x, r.z])
    P.eye = true
    P.tilt = -0.17
    document.querySelector('#announce').style.opacity = 0
    if (id === 'mall') state.openMall = true
    return
  }
  if (id === 'girls') {
    state.visitGarden([name, -1116, -116.7, a, r.x + 4, r.z - 11])
    P.tilt = -0.32
    return
  }
  if (state.shop) shopToggle()
  if (state.paused) togglePause()
  reset()
  for (const offset of [0, 7, -7, 14, -14, 20, -20]) {
    const pos = nearest(r.x + offset * Math.sin(r.angle), r.z - offset * Math.cos(r.angle))
    const obstructed = traffic.some(
      (t) =>
        Math.hypot(t.x - pos.x, t.z - pos.z) < 5.8 ||
        Math.hypot(t.x - pos.x + Math.sin(a) * 5, t.z - pos.z - Math.cos(a) * 5) < 3.1,
    )
    if (!obstructed) {
      r.x = pos.x
      r.z = pos.z
      break
    }
  }
  Object.assign(P, {
    x: r.x,
    z: r.z,
    angle: a,
    cam: a,
    y: terrain(r.x, r.z),
  })
  state.focus = P
  prepareRun(state, false)
  state.wp = null
  state.camAngle = a
  state.district = name
  announce(name, 'Brighton Racer')
}
state.visitGarden = ([name, x, z, a, X, Z]) => {
  if (state.job) return
  if (state.shop) shopToggle()
  if (state.paused) togglePause()
  reset()
  if (X == null) {
    const near = nearest(x, z)
    X = near.x
    Z = near.z
  }
  let r = nearest(X, Z)
  if (Math.hypot(X - x, Z - z) < 8) {
    r = nearest(X + 12 * Math.sin(r.angle), Z - 12 * Math.cos(r.angle))
  }
  r = besideRoad(r, nearest, traffic, { x, z }, car.spec.bus)
  X = r.x
  Z = r.z
  Object.assign(P, {
    x: X,
    z: Z,
    angle: r.angle,
    cam: r.angle,
    walk: true,
    mode: 0,
    y: terrain(X, Z),
    look: a - r.angle,
  })
  driver.g.position.set(x, floorAt(x, z), z)
  resolveWorld(driver.g.position, 0.36)
  driver.g.rotation.y = -a
  driver.g.visible = true
  state.focus = driver.g.position
  state.camAngle = a
  state.wp = null
  if (['Pearls Bubble Tea', 'Komedia', 'Gardner Street'].includes(name))
    document.querySelector('#announce').style.opacity = 0
  else announce(name, 'On foot · F by your car to drive')
}
state.marketStops = new Set()
state.visitMarket = (number) => {
  P.marketEye = false
  const trader = traders.find((t) => t.n === number)
  const [x, z] = trader ? visitorPoint(trader) : marketPoint(20.63, 1.08)
  const a = trader ? (trader.west ? heading : axis + (trader.side === 1 ? 0 : Math.PI)) : heading
  state.visitGarden([plazaName, x, z, a, -60.82, -561.51])
  announce(
    trader?.name || plazaName,
    trader ? 'Unit ' + number + '  ·  ' + trader.kind : 'Marshalls Row   ·   Ditchling Road',
  )
}
state.visitFront = ([x, z, a, , name, kind, street]) => {
  if (kind === 'aquarium' && x > -45 && x < 90 && z > 720 && z < 760) return state.coast(aquariumGate)
  if (name === 'Brighton Zip Line') return state.coast(zipGate)
  const road = nearest(x, z)
  state.visitGarden([name, x - Math.sin(a) * 1.97, z + Math.cos(a) * 1.97, a, road.x, road.z])
  announce(name, street + '  ·  E  Enter')
}
state.portrait = (t) => portrait(renderer, scene, t ? display.preview(t) : car.root)
state.replaceVehicle = (incoming, remember = true) => {
  if (remember)
    try {
      localStorage.setItem(vehicleKey, incoming.root.userData.type)
    } catch {}
  launchBoat(null)
  if (incoming === car) return
  resetContact()
  car.dispose()
  car = incoming
  P.spec = car.spec
  scene.add(car.root, car.shadowMesh)
  P.damage = P.bag = 0
  suspension(P)
  if (!P.air) {
    const roof = P.roof
    resetChassis(P)
    P.roof = roof
  }
  state.target = null
}
state.lendSkipper = () => {
  if (car.spec.amphibious) return
  const skipper = catalogue.find((c) => c.type === 'skipper')
  state.replaceVehicle(restoreLook(trafficCar(scene, skipper.id, false, true)), false)
}
workshop = garage(renderer, state, () => car, announce, menu, preview)
const hornButton = document.querySelector('#horn')
const hoodButton = document.querySelector('#foldRoof')
function canHonk() {
  return !P.walk && !state.ride && !state.shop && !state.job && !state.paused && !state.garage
}
const beaconButton = document.querySelector('#beacons')
const garageButton = document.getElementById('openGarage')
state.openGarage = () => {
  if (state.ride || state.shop || state.job || state.garage || state.work) return
  audio.update(0, 0, 0, true)
  drag = null
  if (car.spec.boat || state.trial?.course.amphibious) {
    if (state.drift) return announce('Drift in progress', 'E  Quit to return to freeplay')
    if (state.trial) return announce('Finish the race', 'E  Quit to return to freeplay')
    launchBoat(null)
  }
  workshop.open()
  last = null
}
setupMap(state)
const resolution = document.createElement('label')
resolution.className = 'resolution'
resolution.innerHTML =
  'Rendering <select aria-label="Rendering quality"><option value="eco">Power saver · 30 fps</option><option value="balanced">Balanced</option><option value="high">High</option><option value="ultra">Ultra · up to 4K</option></select>'
if (mobile)
  resolution.innerHTML =
    'Rendering <select aria-label="Rendering quality"><option value="safe">Low</option><option value="balanced">Balanced</option><option value="high">High</option></select>'
document.querySelector('#controls').prepend(resolution)
const lighting = document.createElement('label')
lighting.className = 'resolution'
lighting.innerHTML =
  'Time of day <select aria-label="Time of day">' +
  phases.map((name, i) => '<option value="' + name + '">' + names[i] + '</option>').join('') +
  '</select>'
resolution.after(lighting)
const skySelect = lighting.querySelector('select')
skySelect.value = cycle.mode
function chooseLight(name) {
  cycle.select(name)
  skySelect.value = cycle.mode
  if (!state.paused) announce(names[phases.indexOf(cycle.mode)], 'Time of day')
}
skySelect.addEventListener('change', () => chooseLight(skySelect.value))
const weatherChoice = document.createElement('label')
weatherChoice.className = 'resolution'
weatherChoice.innerHTML =
  'Weather <select aria-label="Weather"><option value="dry">Dry</option><option value="rain">Rain</option></select>'
lighting.after(weatherChoice)
const wetSelect = weatherChoice.querySelector('select')
wetSelect.value = raining ? 'rain' : 'dry'
function changeRain() {
  raining = rain.change()
  wetSelect.value = raining ? 'rain' : 'dry'
  if (!state.paused) announce(raining ? 'Rain' : 'Clear skies', 'Weather')
}
wetSelect.addEventListener('change', () => {
  if ((wetSelect.value === 'rain') !== raining) changeRain()
})
const selector = resolution.querySelector('select')
selector.value = quality
function saveQuality() {
  try {
    localStorage.setItem(qualityKey, quality)
  } catch {
    return false
  }
  if (lowPowerLink) {
    // An explicit menu choice takes precedence on reload. Preserve
    // vehicle, activity, route and lighting options on the same link.
    const url = new URL(location.href)
    if (url.searchParams.has('power')) {
      url.searchParams.delete('power')
      try {
        history.replaceState(history.state, '', url)
      } catch {}
    }
  }
  return true
}
let keepPower
if (tryingPowerSaver) {
  keepPower = document.createElement('button')
  keepPower.id = 'keepPower'
  keepPower.type = 'button'
  keepPower.setAttribute('aria-live', 'polite')
  keepPower.textContent = 'Keep Power saver on this device'
  keepPower.onclick = () => {
    const saved = saveQuality()
    keepPower.textContent = saved
      ? 'Power saver saved on this device'
      : 'Storage unavailable · On for this visit'
    keepPower.disabled = true
  }
  resolution.after(keepPower)
}
selector.onchange = () => {
  quality = selector.value
  if (quality === 'eco') reflections?.reset()
  last = null
  keepPower?.remove()
  saveQuality()
  resize()
  selector.blur()
  announce(renderer.domElement.width + ' × ' + renderer.domElement.height, 'Rendering resolution')
}
state.action = action
addEventListener('keydown', (e) => {
  if (state.photo) return photo?.key(e)
  if (state.garage) return workshop.key(e)
  if (
    e.target.tagName === 'INPUT' &&
    !e.target.closest('#bowl,#volley,#carball') &&
    e.target.getClientRects().length &&
    e.code !== 'Escape'
  )
    return
  if (state.paused && /^Digit[1-7]$/.test(e.code)) {
    travel(Number(e.code.slice(-1)) - 1)
    return
  }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) {
    if (controls[e.code] || (e.code === 'Backspace' && !state.paused && state.airShow.queue.length))
      e.preventDefault()
    action(e.code, true)
  }
})
addEventListener('keyup', (e) => action(e.code, false))
addEventListener('blur', () => {
  silenceHorn()
  releaseDrift()
  for (let k in keys) keys[k] = false
  drag = null
  if (started && !state.paused && !state.live?.busy) togglePause()
})
for (let el of document.querySelectorAll('[data-key]')) {
  const k = el.dataset.key
  if (el.tagName === 'BUTTON' && k !== 'KeyK')
    el.onclick = () => {
      action(k, true)
      el.blur()
    }
  else {
    if (k === 'KeyK')
      el.onclick = (e) => {
        if (!e.detail && e.pointerType !== 'touch') {
          action(k, true)
          action(k, false)
        }
        el.blur()
      }
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      // With a thumb on the accelerator, the other thumb needs to be
      // free to steer. Releasing the throttle always releases this latch.
      if (
        k === 'Space' &&
        e.pointerType === 'touch' &&
        keys.w &&
        !P.walk &&
        !P.spec?.boat &&
        !P.spec?.bus &&
        !P.spec?.forks &&
        !state.ride
      ) {
        if (latched) return releaseDrift()
        latched = true
        driftControl.classList.add('latched')
      }
      action(k, true)
    }
    el.onpointercancel = releaseDrift
    el.onlostpointercapture = () => {
      if (k !== 'Space' || !latched) action(k, false)
    }
  }
}
const view = renderer.domElement
view.onpointerdown = (e) => {
  clock.wake()
  drag = e.pointerId
  view.setPointerCapture(drag)
  audio.start()
  jobs.point(e.clientX, e.clientY, true)
}
view.onpointermove = (e) => {
  if (state.work?.spray && (drag === e.pointerId || drag == null)) {
    jobs.point(e.clientX, e.clientY, drag === e.pointerId)
    return
  }
  if (drag === e.pointerId && !state.paused) {
    if (state.shop) return state.shop.look(e.movementX, e.movementY)
    if (state.ride) return state.ride.look(e.movementX, e.movementY)
    P.look += e.movementX * 0.006
    P.tilt = clamp(
      P.tilt + e.movementY * 0.004,
      P.walk && P.eye ? -1.35 : -0.19,
      P.walk && P.eye ? 1.35 : 0.83,
    )
    lookTime = 1.33
  }
}
view.onlostpointercapture = (e) => {
  if (drag !== e.pointerId) return
  if (state.work?.spray) state.work.spray.pointer = false
  drag = null
}
const { burst, draw: showFragments } = fragments(scene, state)
let nextClatter = 0
const roadProps = roadside(scene, state, postImpact)
function postImpact(post, speed, kick) {
  if (state.time < nextClatter) return
  nextClatter = state.time + 0.083
  P.shake = Math.max(P.shake, Math.min(0.116, kick * 0.092))
  audio.impact(Math.min(7.3, Math.max(1, speed * 0.29)))
  if (post.free) burst(post.x, post.y, post.z, 6, 3, bits, 0.067, post.y)
}
function crash(speed, x, z) {
  if (speed < 3.4 || impactCD > 0) return
  flight.hit()
  impactCD = 0.19
  P.shake = Math.min(0.39, speed * 0.012)
  audio.impact(speed)
  if (car.spec.bumper) speed *= 0.347
  let s = Math.sin(P.angle),
    c = Math.cos(P.angle),
    X = x - P.x,
    Z = z - P.z
  const lx = clamp(X * c + Z * s, -1.22, 1.22),
    length = car.spec.bus ? 4.61 : (car.spec.halfLength ?? 2.28),
    lz = clamp(Z * c - X * s, -length, length)
  if (speed >= 4.6) {
    const count = car.wear.tyres?.count || 0
    const broken = car.wear.faults?.out || 0
    car.deform(lx, lz, speed)
    rimSpray.hit(state, car, x, z, speed, raining)
    if (car.wear.tyres?.count > count && !P.walk) {
      audio.tyreBurst()
      if (!state.trial && !state.work && !state.drift && !state.live?.active)
        announce(tyreStatus(car.wear.tyres), 'F  Get out  ·  E  Change tyre')
    }
    P.damage = car.wear.total
    burst(
      x,
      P.y + 0.52,
      z,
      Math.min(58, Math.floor(speed * 1.43)),
      Math.min(16, speed * 0.49),
      bits,
      0.089,
      P.ground ?? P.y,
      car,
    )
    const lens = broken !== (car.wear.faults?.out || 0)
    if (lens || (car.screen && speed > 17))
      burst(x, P.y + (lens ? 0.68 : 1.06), z, lens ? 22 : 13, 6, shards, 0.067, P.ground ?? P.y, car)
  }
  if (!car.spec.bike && !car.spec.boat && speed > 18 && lz < -length * 0.69 && P.bag <= 0 && !car.spec.bus) {
    P.bag = 2.6
    announce('Airbags deployed', 'R   Repair & recover')
  }
}
function wallImpact(nx, nz, u, x, z, c, s) {
  const speed = -(P.vx * nx + P.vz * nz)
  if (speed <= 0) return
  const restitution = car.spec.bumper
    ? Math.min(0.79, Math.max(0, speed - 0.51) * 0.48)
    : Math.min(0.14, Math.max(0, speed - 3) * 0.009)
  const drag = Math.min(0.28, speed * 0.013)
  const tangent = (P.vx * nz - P.vz * nx) * drag
  P.vx += nx * speed * (1 + restitution) - nz * tangent
  P.vz += nz * speed * (1 + restitution) + nx * tangent
  P.yaw = clamp(P.yaw - u * (nx * c + nz * s) * speed * 0.061, -3.4, 3.4)
  if (speed > 6) slide = Math.min(0.38, speed * 0.013)
  crash(speed, x, z)
}
function resolveWorld(obj, r, carHit = false) {
  const vehicle = carHit || obj === P || !!obj.g
  const bus = vehicle && isBus(obj)
  const spec = vehicle ? dimensions(obj) : null
  if (bus) r = 1.23
  else if (spec?.halfWidth) r = spec.halfWidth
  const startX = obj.x,
    startZ = obj.z
  const under = obj.y < -5.3 && onPier(startX, startZ)
  const shape = vehicle
    ? bus
      ? busSegments
      : (spec?.forkSegments ?? spec?.segments ?? carSegments)
    : personSegments
  const reach = r + Math.max(Math.abs(shape[0]), Math.abs(shape[shape.length - 1]))
  const elevated =
    (obj === P && (P.air || P.roof)) || ((obj === driver.g.position || obj === exitPoint) && P.roof)
  const walls = localWalls(obj)
  let candidates = under ? [] : contactWalls(walls, startX, startZ, reach)
  const base = candidates.length ? terrain(startX, startZ) : 0
  const s = Math.sin(obj.angle || 0),
    c = Math.cos(obj.angle || 0)
  for (let index = 0; index < candidates.length; index++) {
    const l = candidates[index]
    const cover = elevated && l.plot != null && roofscape.plot(l.plot)
    if (
      l.cameraOnly ||
      (vehicle && obj.y > l.capY) ||
      (!vehicle && l.vehicleOnly) ||
      (obj.y < l.min + (l.fixed ? 0 : base) - 0.05 &&
        !(l.headroom && vehicle && spec?.height > l.headroom && obj.y > l.min - l.headroom - 0.68)) ||
      (!cover && obj.y > l.h + (l.fixed ? 0 : base))
    )
      continue
    for (const u of shape) {
      const x = obj.x - u * s,
        z = obj.z + u * c
      const t = clamp((x - l.x) * l.c + (z - l.z) * l.s, 0, l.length)
      const X = l.x + t * l.c,
        Z = l.z + t * l.s
      const d2 = (x - X) ** 2 + (z - Z) ** 2
      if (d2 >= r * r || d2 < 1e-10) continue
      if (cover && clearsEdge(obj, cover, X, Z)) continue
      const d = Math.sqrt(d2)
      const nx = (x - X) / d,
        nz = (z - Z) / d
      obj.x += nx * (r - d)
      obj.z += nz * (r - d)
      // A correction can push the next bumper into a different cell.
      // Resume at the same edge in the complete, ordered wall list.
      if (candidates !== walls) {
        index = walls.indexOf(l)
        candidates = walls
      }
      if (carHit) wallImpact(nx, nz, u, X, Z, c, s)
      else if (vehicle) {
        const approach = Math.max(0, -obj.vx * nx - obj.vz * nz)
        obj.vx += nx * approach * 1.09
        obj.vz += nz * approach * 1.09
        if (obj !== P && approach > 4)
          obj.spin = clamp(obj.spin - u * (nx * c + nz * s) * approach * 0.039, -2.7, 2.7)
      }
    }
  }
  obj.x = clamp(obj.x, -7735, 8820)
  obj.z = clamp(obj.z, -6900, 3700)
}
// Keep the driver out of parked and moving vehicle bodies.
function separateFromCar(p, vehicle) {
  if (Math.abs(p.y - vehicle.y) > 2 || near(p, vehicle) > 5.5) return
  const bus = isBus(vehicle)
  const s = Math.sin(vehicle.angle),
    c = Math.cos(vehicle.angle)
  const dx = p.x - vehicle.x,
    dz = p.z - vehicle.z
  let x = dx * c + dz * s,
    z = dz * c - dx * s
  const spec = dimensions(vehicle)
  const width = bus ? 1.6 : (spec?.halfWidth ?? 1.04) + 0.32,
    length = bus ? 4.94 : (spec?.halfLength ?? 2.31) + 0.27
  const a = width - Math.abs(x),
    b = length - Math.abs(z)
  if (a <= 0 || b <= 0) return
  if (a < b) x = Math.sign(x || 1) * width
  else z = Math.sign(z || 1) * length
  p.x = vehicle.x + c * x - s * z
  p.z = vehicle.z + s * x + c * z
}
function playerImpact([, , x, z, nx, nz, kick, strength, spin]) {
  const p = focus()
  if (Math.hypot(x - p.x, z - p.z) > 16) return
  // Remove only travel through the contact plane during network transit.
  // Keep tangential motion and never pull someone back into the other car.
  const over = Math.max(0, (x - p.x) * nx + (z - p.z) * nz)
  p.x += nx * over
  p.z += nz * over
  state.epoch++ // the correction must not become another high-speed sweep
  if (P.walk) {
    shoveX = nx * kick
    shoveZ = nz * kick
    if (strength > 2) {
      P.shake = Math.min(0.3, strength * 0.014)
      audio.impact(Math.min(strength, 14))
    }
    return
  }
  grace = 1.5
  P.vx += nx * kick
  P.vz += nz * kick
  P.yaw = clamp(P.yaw + spin, -4, 4)
  slide = Math.max(slide, Math.min(0.53, kick * 0.032))
  const reach = car.spec.bus ? 4.61 : (car.spec.halfLength ?? 2.24)
  const s = Math.sin(P.angle),
    c = Math.cos(P.angle)
  const radius = Math.min(
    reach / Math.abs(nx * s - nz * c),
    (car.spec.bus ? 1.2 : (car.spec.halfWidth ?? 0.98)) / Math.abs(nx * c + nz * s),
  )
  crash(Math.min(strength, kick * 1.7), P.x - nx * radius, P.z - nz * radius)
}
// The pier deck lies above the hull. Keep seabed contact under the
// piles, but respect slipways and other surfaces that reach the water.
const seabed = (x, z) => (onPier(x, z) ? relief(x, z) : grade(x, z))
function drive(dt) {
  slide = Math.max(0, slide - dt)
  const s = Math.sin(P.angle),
    c = Math.cos(P.angle),
    gas = +!!keys.w - !!keys.s
  const sand = (P.loose = P.roof ? 0 : looseGround(P, gripLoss)),
    wet = P.y < -8.96 && !P.air
  const turn = +!!keys.d - !!keys.a
  if (car.wear.tyres) deflate(car.wear.tyres, dt, P.speed, !P.air && !wet && !sand)
  if (car.spec.boat || (car.spec.amphibious && P.planing && !P.walk)) pilot(P, keys, dt, raining)
  else if (state.trial?.book) trials.accelerate(dt)
  else if (!P.walk && P.air <= 0)
    drivetrain(P, keys, car.spec, car.wear, dt, slide, wet, sand, raining, washPace(state, car))
  if (P.walk) {
    P.vx *= Math.exp(-dt * 3.8)
    P.vz *= Math.exp(-dt * 3.8)
    P.angle += P.yaw * dt
    P.yaw *= Math.exp(-dt * 4.3)
  } else if (P.air) {
    P.angle += P.yaw * dt
    P.yaw *= Math.exp(-dt * 0.85)
    P.lean *= Math.exp(-dt * 4)
    P.dive *= Math.exp(-dt * 4)
    P.skid = 0
  }
  if (state.tow?.hooked && !P.air) haul(P, state.tow, dt)
  const fwd = P.vx * s - P.vz * c,
    speed = Math.abs(fwd)
  P.x += P.vx * dt
  P.z += P.vz * dt
  const afloat = P.afloat
  if (P.departed) clearOverhang(P, dt)
  resolveWorld(P, 1, !P.walk)
  if (car.spec.boat) {
    if (playerSurface(P.x, P.z) > -8.966) {
      if (state.trial?.course.boat) trials.clear()
      launchBoat(null)
      audio.splash(speed)
      announce(car.spec.name, 'Back ashore')
    } else floatHull(P, car.spec, seaLevel, dt)
  }
  if (!car.spec.boat && !launchSkipper(P, seabed, seaLevel, dt)) {
    followSurface(P, car.spec.bus, roadBeneath, dt, land, roofscape)
    flight.update(dt)
    P.afloat = !car.spec.amphibious && P.y < -9.07 && !P.air
  }
  if (car.spec.amphibious) {
    P.retraction += ((P.planing ? P.buoyancy : 0) - P.retraction) * (1 - Math.exp(-dt * 4.87))
    P.seaDist += fwd * dt * P.retraction
  }
  if (P.afloat && !afloat && !P.walk) {
    audio.splash(speed)
    P.shake = Math.min(0.16, speed * 0.008)
  }
  P.speed = Math.hypot(P.vx, P.vz)
  P.dist += fwd * dt
  if (P.walk) {
    if (state.job) {
      if (!spare.move(car, dt, serviceHeight, serviceBlocked)) takeStep(dt)
      return
    }
    P.skid = 0
    let p = driver.g.position,
      dir = P.cam + P.look + Math.atan2(turn, gas)
    const x0 = p.x,
      z0 = p.z
    if (shoveX || shoveZ) {
      p.x += shoveX * dt
      p.z += shoveZ * dt
      const drag = Math.exp(-3.4 * dt)
      shoveX *= drag
      shoveZ *= drag
      if (Math.hypot(shoveX, shoveZ) < 0.05) shoveX = shoveZ = 0
    }
    if (turn || gas) {
      const pace = keys.boost ? (state.time < state.coffeeUntil && !state.trial ? 9.65 : 7) : 3
      p.x += Math.sin(dir) * pace * dt
      p.z -= Math.cos(dir) * pace * dt
      driver.g.rotation.y += delta(-dir, driver.g.rotation.y) * (1 - Math.exp(-16 * dt))
    }
    if (terrain(p.x, p.z) < -9.12 && p.y >= -9.12) {
      p.x = x0
      p.z = z0
    }
    separateFromCar(p, P)
    for (const vehicle of state.nearbyCars ?? traffic) if (!vehicle.detour) separateFromCar(p, vehicle)
    for (const vehicle of patrol) if (vehicle.active) separateFromCar(p, vehicle)
    resolveWorld(p, 0.36)
    if (P.roof) {
      // Keep a parked driver's feet on the same surface when walking
      // around the car. An unsupported step must not teleport downstairs.
      const top = safeFooting(p.x, p.z, p.y)
      if (top) p.y = roofHeight(top, p.x, p.z) + 0.017
      else {
        p.x = x0
        p.z = z0
      }
    } else p.y = floorAt(p.x, p.z, p.y)
    driver.animate(Math.hypot(p.x - x0, p.z - z0), dt)
  }
}
function blocked(from, to) {
  const x = to.x - from.x,
    z = to.z - from.z
  for (const w of localWalls(from)) {
    if (w.cameraOnly || w.vehicleOnly || w.h < 1.2 || w.min > 1.8) continue
    const denom = x * w.s - z * w.c
    if (Math.abs(denom) < 0.0001) continue
    const t = ((w.x - from.x) * w.s - (w.z - from.z) * w.c) / denom
    const u = ((w.x - from.x) * z - (w.z - from.z) * x) / denom
    if (t > 0 && t < 1 && u >= 0 && u <= w.length) return true
  }
  return false
}
const law = police(state, nearest, blocked, announce, () => {
  if (state.job?.tyre) spare.end(true)
  state.job = null
  travel(1)
  announce('Busted', 'Returned to Old Steine')
})
function collision(a, b, impulse, x, z, intoA, intoB) {
  if (state.tow?.hooked && (a === state.tow || b === state.tow)) {
    if (impulse > 3) {
      const t = state.tow,
        dx = x - t.x,
        dz = z - t.z
      t.rig.deform(
        dx * Math.cos(t.angle) + dz * Math.sin(t.angle),
        dz * Math.cos(t.angle) - dx * Math.sin(t.angle),
        impulse,
      )
      state.work.cargoDamage = t.rig.wear.total
      P.shake = Math.max(P.shake, Math.min(0.25, impulse * 0.008))
    }
  }
  if (a !== P && b !== P) {
    if (impulse > 5 && Math.hypot(focus().x - x, focus().z - z) < 30) {
      burst(x, a.y + 0.55, z, 8, 4, bits, 0.055, a.y)
      audio.impact(Math.min(9, impulse * 0.63))
    }
    return
  }
  const t = a === P ? b : a
  if (state.work?.chase) strike(state.work, t, impulse)
  const ours = a === P ? intoA : intoB,
    theirs = a === P ? intoB : intoA
  const transfer = impulse / (car.spec.bus ? 3.6 : car.spec.mass || 1)
  if (transfer > 2) slide = Math.max(slide, Math.min(0.54, transfer * 0.038))
  crash(transfer * 1.1, x, z)
  if (
    !P.walk &&
    !t.police &&
    !t.rival &&
    grace <= 0 &&
    ours > 12 &&
    ours > theirs * 1.35 &&
    impulse > 6 &&
    (keys.w || keys.s) &&
    !keys.brake
  )
    law.offence('Dangerous driving')
  if (theirs > ours || t.police) grace = 1.3
}
const cars = motorPool(
  state,
  safe ? 105 : mobile ? 144 : 225,
  isBus,
  roadLevel,
  resolveWorld,
  collision,
  display.expose,
  localWalls,
  seaLevel,
)
const wheelieKey = 'brighton.wheelie.v1'
let longWheelie = 0
try {
  const m = Number(localStorage.getItem(wheelieKey))
  if (m > 0 && m < 50000) longWheelie = m
} catch {}
function setWheelie(m, time) {
  const record = m > longWheelie
  if (record) {
    longWheelie = m
    try {
      localStorage.setItem(wheelieKey, m.toFixed(2))
    } catch {}
  }
  state.wheelie = { record, m, time, best: longWheelie, until: state.time + 2.92 }
}
const jumpKey = 'brighton.longJump.v1'
try {
  const n = Number(localStorage.getItem(jumpKey))
  if (n > 0 && n < 1500) state.best = n
} catch {}
function land(seconds, metres, impact, deck) {
  flight.land(metres, deck)
  P.shake = Math.min(0.23, impact * 0.016)
  if (P.walk || metres < 3) return
  if (P.y >= -8.8) audio.impact(Math.min(9, impact * 0.57))
  const record = metres > (state.best || 0)
  if (record) {
    state.best = metres
    try {
      localStorage.setItem(jumpKey, String(metres))
    } catch {}
  }
  state.stunt = { seconds, metres, record, rooftop: !!deck, until: state.time + 3.25 }
  if (impact > 5) burst(P.x, P.y + 0.2, P.z, 7, 3, P.y < -8 ? spray : dust, 0.048)
}
function frame(dt, lastStep) {
  state.time += dt
  P.bag = Math.max(0, P.bag - dt)
  impactCD -= dt
  grace -= dt
  if (!state.live?.hold && !state.work?.spray) drive(dt)
  else {
    P.vx = P.vz = P.vy = P.yaw = P.speed = 0
    if (state.work?.spray) P.rpm = 0.22
  }
  law.update(focus(), dt)
  cars(dt, focus(), lastStep)
  roadProps(dt, focus())
  if (car.spec.bike && !state.live?.hold) balance(P, keys, dt, setWheelie)
  trials.step(dt)
  jobs.step(dt)
  serviceStop(state, car, dt, announce)
  P.speed = Math.hypot(P.vx, P.vz)
  if (car.soil) driveDirt(car.soil, P, raining, P.loose && turfAt(P.x, P.z), dt)
  valet.step(state, car, dt, announce)
  skidTrails(P, car.spec.bus, state.time, state.epoch, raining, car.soil?.tread)
  const hits = crowd.step(
    dt,
    P,
    P.walk ? driver.g.position : null,
    state.nearbyCars ?? traffic,
    car.spec.bus,
    state.trial?.course ?? state.drift?.course ?? state.work?.chase?.course ?? speedTrials.corridor(),
    state.work && !state.work.chase ? state.wp?.guide : null,
    state.work?.field,
  )
  drifting.step(dt, hits > 0 || slide > 0.09)
  speedTrials.step(dt)
  if (hits) {
    if (grace <= 0 && !P.walk) law.offence('Pedestrian hit')
    P.vx *= 0.91
    P.vz *= 0.91
    audio.impact(Math.min(9, P.speed))
  }
  if (state.wp && !state.wp.task && near(state.wp, focus()) < (P.walk ? 4.5 : state.wp.follow ? 5 : 10)) {
    if (state.wp.label)
      announce(
        state.wp.label,
        state.wp.photo ? (mobile ? 'Tap the camera' : 'P · Photo mode') : 'Destination reached',
      )
    state.wp = null
  }
}
// Snap the shadow camera in the changing light's local texel grid.
const lightDir = v(-69, 53, 39).normalize().multiplyScalar(94),
  right = v(0, 1, 0).cross(lightDir).normalize(),
  up = lightDir.clone().cross(right).normalize()
function roadLevel(x, z, actor, fresh = false) {
  const entering = fresh && actor?.lane
  return drivingSurface(
    x,
    z,
    state.time,
    raining,
    false,
    entering ? undefined : actor?.y,
    entering ? actor.angle : undefined,
  )
}
function roadBeneath(x, z) {
  return drivingSurface(x, z, state.time, raining, P.y < -5.3, P.y)
}
// A requested rotation needs clear air over the entire predicted arc.
// Include walls above the car here, unlike a tyre's search for support.
function flightClearance(x, z) {
  const top = roofscape.at(x, z)
  const base = roadBeneath(x, z)
  return top ? Math.max(base, roofHeight(top, x, z)) : base
}
function playerSurface(x, z) {
  const base = roadBeneath(x, z)
  if (!P.roof && !P.air) return base
  const top = roofscape.at(x, z, P.y + 0.35, P.roof)
  return top ? Math.max(base, roofHeight(top, x, z)) : base
}
// Let the boom retract immediately at a wall. Ease back out so a gap
// between adjacent shopfronts doesn't make the chase camera jump.
const clearCamera = followCamera(state)
let boom = 1,
  lastView = '',
  viewX = Infinity,
  viewZ = Infinity
let viewYaw = 0,
  viewTilt = 0,
  viewHeight = 0,
  roofRise = 0,
  washView = 0,
  crewView = 0,
  crewDistance = 0
function cameraUpdate(dt) {
  const s = Math.sin(P.angle),
    c = Math.cos(P.angle)
  const bike = car.spec.bike
  const quad = car.spec.quad
  if (P.mode === 3 && !car.spec.openDeck) P.mode = 0
  const tip = bike ? P.tip || 0 : 0
  const roll = bike ? P.balance || 0 : 0
  car.root.position.set(P.x, P.y + (bike ? P.nose || 0 : 0), P.z)
  const shownHeading = P.angle + P.spinTurn
  car.root.rotation.set(P.pitch + tip, -shownHeading, (P.bank || 0) + roll, 'YXZ')
  airPose(car.root, bounds(car.spec), P.pitch + tip, shownHeading, (P.bank || 0) + roll, P.flip, P.roll, bike)
  car.shadowMesh.visible = !P.afloat && P.y - (P.ground ?? P.y) < 5
  car.contact?.(P.y - (P.ground ?? P.y), P.stopping, !P.walk && !state.ride)
  car.shadowMesh.position.set(P.x, (P.ground ?? P.y) + 0.03, P.z)
  car.shadowMesh.rotation.set(P.groundPitch || 0, -shownHeading, P.groundBank || 0, 'YXZ')
  car.body.rotation.z = bike ? 0 : P.lean
  car.body.rotation.x = P.dive
  if (car.spec.popups) positionPods(car.body, state.lights, dt)
  if (car.spec.aero) setTrim(car.body, 1, P.wingRise, P.airBrake)
  car.body.position.y = (P.spring || 0) + Math.sin(P.dist * 2.1) * 0.003
  if (car.tail)
    car.tail.color
      .set(P.stopping ? 0xff4734 : 0xff1426)
      .multiplyScalar(P.stopping ? 4.1 : 0.61 + evening.lamps.value * 0.85)
  car.wheels.forEach(({ hub, rim, radius }, i) => {
    if (bike) {
      hub.position.y = car.spec.radius
      if (!i) hub.rotation.y = -P.steer * 0.34
      rim.rotation.x = -(P.dist + (i ? P.spinDist || 0 : 0)) / car.spec.radius
      return
    }
    hub.position.y =
      (car.spec.bus ? 0.468 : (radius ?? car.spec.radius ?? 0.354)) +
      (i === 0 || i === 3 ? 1 : -1) * (P.twist || 0) -
      Math.min(0.078, P.air * 0.48)
    if (car.spec.amphibious) {
      const t = P.retraction
      hub.position.y += 0.212 * t
      hub.position.x = (i < 2 ? -1 : 1) * (car.spec.track - 0.286 * t)
    }
    if (car.spec.forks) hub.rotation.y = i % 2 ? rearWheel(car.spec, P.steer, P.speed, i < 2 ? -1 : 1) : 0
    else if (i % 2 === 0) hub.rotation.y = -P.steer * 0.38
    rim.rotation.x =
      -(P.dist - (car.spec.amphibious ? P.seaDist : 0) + (i % 2 ? P.spinDist || 0 : 0)) /
      (car.spec.bus ? 0.469 : (radius ?? car.spec.radius ?? 0.35))
  })
  poseTyres(car, P, state.job?.tyre ? state.job : null)
  // The tag axle follows the rear bogie. Brush hubs stay with the road
  // wheels, independent of the body spring and dive.
  if (car.root.tandem)
    car.root.tandem.forEach(({ hub, rim }, side) => {
      const leading = car.wheels[side * 2 + 1]
      hub.position.y = leading.hub.position.y
      rim.rotation.x = leading.rim.rotation.x
    })
  if (car.root.brushes)
    for (const brush of car.root.brushes) brush.rotation.y = Math.sign(brush.position.x) * state.time * 7.1
  for (let m of car.bags) {
    const size = P.bag ? Math.min(0.659, (2.6 - P.bag) * 7, P.bag * 0.74) : 0.001
    m.scale.set(size, size * 0.92, size * 0.78)
  }
  P.shake *= Math.exp(-dt * 5)
  lookTime -= dt
  if (drag == null && lookTime < 0 && !P.walk) {
    P.look = approach(P.look, 0, 4, dt)
    P.tilt = approach(P.tilt, 0, 4, dt)
  }
  P.cam += delta(P.angle, P.cam) * (1 - Math.exp(-dt * 6.2))
  const f = focus(),
    x = f.x,
    z = f.z
  let y = f.y || 0
  const yaw = P.cam + P.look + (keys.rear ? Math.PI : 0)
  const view = P.walk ? (P.eye ? 'eye' : 'walk') : P.mode
  const cut = view !== lastView || (x - viewX) ** 2 + (z - viewZ) ** 2 > 16 || keys.rear || state.ride
  lastView = keys.rear ? 'rear' : view
  viewX = x
  viewZ = z
  const ease = cut ? 1 : 1 - Math.exp(-dt * 19)
  viewYaw = cut ? yaw : viewYaw + delta(yaw, viewYaw) * ease
  viewTilt += (P.tilt - viewTilt) * ease
  viewHeight += (y - viewHeight) * (cut ? 1 : 1 - Math.exp(-dt * 13))
  if (P.walk || car.spec.boat) y = viewHeight
  const camAngle = viewYaw,
    cs = Math.cos(camAngle),
    sn = Math.sin(camAngle)
  const market = inMarket(x, z)
  if (!market) P.marketEye = false
  const shoulder = P.walk && market
  const closeView = shoulder ? P.marketEye || y > 0.2 || traderAt(x, z) : P.walk && P.eye
  if (P.walk) driver.g.visible = !closeView
  const displayTrick = state.airShow.fade
  const cockpit = !P.walk && P.mode >= 2 && !keys.rear && !displayTrick
  const deck = cockpit && car.spec.openDeck && P.mode === 2
  clocks(car, P, cockpit && bike)
  const drivingView = !!(cockpit && !car.spec.boat && !bike && !quad && !deck)
  cabin(drivingView, P, car)
  car.body.visible = !drivingView
  if (!drivingView) car.nose?.group.removeFromParent()
  car.root.visible = true
  if (closeView) {
    camera.position.set(x, y + 1.64, z)
    const angle = market ? (y > 0.2 ? -0.117 : 0.084) : 0
    camera.lookAt(x + sn, y + 1.64 + angle - viewTilt, z - cs)
  } else if (!P.walk && car.spec.forks && P.mode === 1 && !keys.rear && !displayTrick) {
    // A work camera above the carriage. Keep the two tines in shot
    // even when reversing under a lintel with a high load.
    const reach = car.spec.halfLength + 0.11
    const u = x + s * reach,
      v = z - c * reach
    const limit = storageCeiling(u, v, y) ?? Infinity
    const lift = state.freight.status?.height ?? 0
    const level = Math.max(2.76, Math.min(3.42 + lift, limit - y - 0.218))
    camera.position.set(u, y + level, v)
    const yaw = P.angle + P.look
    const distance = Math.max(0.59, (camera.aspect < 1 ? 0.659 : 1.28) - viewTilt)
    camera.lookAt(
      u + Math.sin(yaw) * distance,
      y + Math.min(lift, level - 2.32),
      v - Math.cos(yaw) * distance,
    )
  } else if (deck) {
    // At eye level above the open centre aisle. Follow the body springs but
    // damp roll so a kerb strike won't push the camera through a passenger.
    camera.position.set(-0.048, 3.918, 1.838)
    car.body.localToWorld(camera.position)
    const sight = P.angle + P.look
    camera.lookAt(
      camera.position.x + Math.sin(sight) * 30,
      camera.position.y - 5.096 + P.pitch * 24 - viewTilt * 19,
      camera.position.z - Math.cos(sight) * 30,
    )
    camera.rotateZ((P.bank + P.lean) * 0.416)
  } else if (cockpit && (bike || quad)) {
    const [, v, z] = car.spec.seat
    const tuck = bike === 'race'
    camera.position.set(0, v + (tuck ? 0.605 : bike === 'cruise' ? 0.733 : 0.691), z + (tuck ? 0.133 : 0.102))
    car.root.localToWorld(camera.position)
    const sight = P.angle + P.look
    camera.lookAt(
      camera.position.x + Math.sin(sight) * 25,
      camera.position.y - 6.856 + P.pitch * 21 + tip * 8.4 - viewTilt * 14,
      camera.position.z - Math.cos(sight) * 25,
    )
    camera.rotateZ(((P.bank || 0) + roll) * 0.61)
  } else if (cockpit && car.spec.boat) {
    const [u, v, w] = car.spec.seat
    const eye = v + (car.spec.jet ? 0.651 : 0.735)
    camera.position.set(x + c * u + s * (0.063 - w), y + eye, z + s * u - c * (0.063 - w))
    camera.lookAt(
      camera.position.x + sn * 32,
      y + eye - 5.72 + P.pitch * 12 - viewTilt * 16,
      camera.position.z - cs * 32,
    )
    camera.rotateZ((P.bank + P.lean) * 0.32)
  } else if (cockpit) {
    driverView(camera, car, P, viewTilt)
  } else {
    let length = P.walk ? 3.72 : P.mode ? 10.8 : 6.68
    let height = P.walk ? 2.14 : P.mode ? 4.32 : 2.46 + car.spec.height - 1.28
    const portrait = clamp((1 - camera.aspect) * 2, 0, 1)
    let targetY = P.walk ? 1.28 : 1.04 - 0.39 * portrait
    if (!P.walk && !P.mode) length += 1.05 * portrait
    if (car.spec.boat) {
      const jet = car.spec.jet
      length = P.mode ? (jet ? 9.9 : 14.32) : jet ? 5.83 : 9.63
      length += portrait * (jet ? 0.68 : 1.33)
      height = P.mode ? 4.55 : jet ? 2.28 : 2.76
      targetY = 0.794 - 0.322 * portrait
    }
    if (bike && !P.walk) {
      length = (P.mode ? 8.31 : 4.91) + portrait * 0.42
      height = P.mode ? 3.8 : 2.17 + tip * 0.34
      targetY = 1.023 + tip * 0.41 - portrait * 0.247
    }
    if (!P.walk && !car.spec.bus && !bike && !car.spec.boat) {
      if (quad || car.spec.bumper || car.root.userData.type === 'rocket') {
        length = (P.mode ? 8.19 : 4.47) + portrait * 0.51
        height = (P.mode ? 3.448 : 1.89) + (quad ? 0.328 : 0)
        targetY = (quad ? 0.983 : 0.658) - portrait * 0.197
      } else if (car.spec.height > 2.03 || car.spec.halfWidth > 1.29 || car.spec.halfLength > 3.19) {
        const extra = Math.max(0, car.spec.height - 1.825)
        length += Math.max(0, car.spec.halfLength - 2.34) * 1.18 + extra * 1.273 + portrait * 0.522
        height += extra * (P.mode ? 1.409 : 0.521)
        targetY += extra * 0.709
        // A square-backed lorry can hide a bend immediately ahead.
        // Keep extra space above the load in both chase views.
        const cargo =
          clamp((car.spec.height - 2.475) * 1.5, 0, 1) * clamp((car.spec.halfLength ?? 2.31) - 2.48, 0, 1)
        length += cargo * (P.mode ? 0.93 : 2.09)
        height += cargo * (P.mode ? 0.79 : 1.07)
        targetY += cargo * 0.206
      }
    }
    let ahead = 3.64
    // Ease in beside the bonnet during a stationary wash. The driver's
    // own look, rear view and cockpit cameras always take priority.
    const serviceView = valet.cycle
    const ready =
      serviceView &&
      serviceView.elapsed > -0.27 &&
      !serviceView.finished &&
      !P.walk &&
      !P.mode &&
      !keys.rear &&
      !drag &&
      Math.abs(P.look) < 0.23
    washView = cut ? 0 : approach(washView, ready ? 1 : 0, ready ? 2.43 : 4.1, dt)
    const pass = serviceView?.progress ?? 0
    const focusWash = washView * (1 - portrait * 0.769)
    if (washView > 0.001) {
      length -= focusWash * Math.min(1.57, Math.max(0.08, 3.791 - (car.spec.halfLength ?? 2.31)))
      height -= focusWash * (0.963 - 0.363 * Math.sin(pass * Math.PI))
      targetY -= 0.192 * focusWash
      ahead -= 3.67 * washView
    }
    if (displayTrick) {
      length += displayTrick * (P.mode ? 0.08 : 1.387)
      height += displayTrick * 0.623
      targetY += displayTrick * 0.348
      ahead -= displayTrick * 2.712
    }
    const transfer = state.work?.route.medic && !P.walk && state.work.progress > 0
    crewView = approach(crewView, transfer ? 1 : 0, 4.27, dt)
    {
      // Leave room behind the rear step to see the attendant and cot.
      const leg = state.work?.route.medic && !P.walk ? state.work.route.legs[state.work.index] : null
      const desired = leg ? clamp((26 - near(P, leg)) / 19, 0, 1) : 0
      crewDistance = cut ? desired : approach(crewDistance, desired, 5.84, dt)
      const reach = crewDistance
      length += (3.913 + portrait * 1.19) * reach
      height += 1.411 * reach
      targetY -= 0.139 * reach
      ahead -= 6.537 * reach
    }
    if (state.tow && !P.walk) {
      const reach = state.tow.hooked ? 1 : clamp((61 - near(P, state.tow)) / 43, 0, 1)
      length += (8.63 - portrait * 0.66) * reach
      height += (1.83 + portrait * 0.81) * reach
      targetY -= 0.769 * reach
      ahead -= 5.13 * reach
    }
    if (car.spec.bus && !P.walk) {
      length += 4.81
      height = P.mode ? 7.18 : 5.52
      targetY = 2.39
    }
    const stagger = state.trial?.book ? clamp(1 - P.speed / 36, 0, 1) : 0
    if (stagger) {
      // Frame both lanes before launch, then ease in behind the driver.
      length += stagger * (0.74 + portrait * 1.17)
      height += stagger * 0.172
      targetY -= stagger * 0.372
    }
    const loader = !P.walk && car.spec.forks && !keys.rear
    if (loader) {
      height += 1.272
      targetY += 0.27 + Math.max(0, (state.freight.status?.height ?? 0) - 1.27) * 0.47
      length -= 0.174
    }
    const offset =
      (loader ? -3.74 * (1 - 0.374 * portrait) : 0) -
      stagger * 1.31 +
      focusWash * (1.29 * Math.cos(pass * Math.PI)) +
      crewView * (state.work?.index === 0 ? 3.38 : 1.848) * (1 - portrait * 0.47)
    const aim = loader ? 0.72 : state.work?.index === 0 ? crewView * portrait * 1.223 : 0
    const ax = -sn * length * Math.cos(viewTilt) + offset * cs,
      az = cs * length * Math.cos(viewTilt) + offset * sn
    let t = 1
    const level = terrain(x, z)
    for (const l of localWalls(f)) {
      const cross = ax * l.s - az * l.c
      if (P.roof && l.plot === P.roof.id) continue
      if (
        l.vehicleOnly ||
        y > l.capY ||
        Math.abs(cross) < 1e-5 ||
        y < l.min + (l.fixed ? 0 : level) - 0.05 ||
        l.h + (l.fixed ? 0 : level) < y + 1
      )
        continue
      const a = ((l.x - x) * l.s - (l.z - z) * l.c) / cross,
        b = ((l.x - x) * az - (l.z - z) * ax) / cross
      // Leave room for the near plane and for projecting sills, signs
      // and mullions. At an oblique angle a fixed boom offset vanishes.
      if (a > 0 && b >= -0.105 && b <= l.length + 0.105) {
        const margin = Math.min(0.81 / length, (l.fixed ? 0.53 : 0.335) / Math.abs(cross))
        t = Math.min(t, Math.max(0.04, a - margin))
      }
    }
    let ridge = 0
    if (P.roof || P.air) {
      const sight = roofSight(roofscape, f, ax, az, t, height + length * Math.sin(viewTilt))
      t = sight.boom
      ridge = sight.rise
    }
    roofRise = cut ? ridge : Math.max(ridge, roofRise * Math.exp(-dt * 4.5))
    height += roofRise
    ahead -= Math.min(2.3, roofRise * 0.74)
    boom = cut || t <= boom ? t : t + (boom - t) * Math.exp(-dt * 5.5)
    const clearance = clearCamera(f, ax, az, height + length * Math.sin(viewTilt), targetY, boom, dt, cut)
    height += clearance
    t = boom * (1 - 0.074 * clearance)
    const raise = car.spec.bus && !P.walk ? 3.6 : P.walk ? 1.1 : 2.3
    camera.position.set(x + ax * t, y + height + length * Math.sin(viewTilt) + (1 - t) * raise, z + az * t)
    camera.position.y = Math.max(
      camera.position.y,
      playerSurface(camera.position.x, camera.position.z) + 0.73,
    )
    const service = atBay(x, z) || atBay(camera.position.x, camera.position.z)
    if (service && service.v < 0) {
      const { site } = service
      camera.position.y = Math.min(
        camera.position.y,
        Math.max(y + 1.19, relief(site.x, site.z) + site.bay.lintel - 0.39),
      )
    }
    const roof = parkingCeiling(camera.position.x, camera.position.z, y)
    const cover =
      roof ??
      domeLimit(x, z, y, camera.position, relief) ??
      gardenLimit(x, z, y, camera.position, relief) ??
      underGlass(camera.position.x, camera.position.z, y) ??
      underGlass(x, z, y) ??
      pierRoof(camera.position.x, camera.position.z, y) ??
      pierRoof(x, z, y) ??
      washCeiling(x, z, y) ??
      washCeiling(camera.position.x, camera.position.z, y) ??
      storageCeiling(x, z, y) ??
      storageCeiling(camera.position.x, camera.position.z, y) ??
      bayCeiling(x, z, y) ??
      bayCeiling(camera.position.x, camera.position.z, y) ??
      ceiling(camera.position.x, camera.position.z, y)
    if (cover != null)
      camera.position.y = Math.max(
        y + 1.15,
        Math.min(camera.position.y, cover - (roof != null ? 1.04 : 0.94)),
      )
    camera.lookAt(
      x + sn * (P.walk ? 1.63 * t : ahead * t * t) - cs * aim,
      y + targetY + P.pitch * 2.6,
      z - cs * (P.walk ? 1.63 * t : ahead * t * t) - sn * aim,
    )
    // The tall phone layout puts steering and pedals on their own row.
    // Keep the chase view above them without changing camera collisions.
    if (portrait && mobile && innerHeight >= 660 && !state.ride && !state.work?.spray)
      camera.rotateX(-(P.walk ? 0.055 : 0.106) * portrait)
  }
  if (state.job?.tyre) spare.watch(camera, blocked)
  camera.position.y += (rand() - 0.5) * P.shake
  camera.rotation.z += (rand() - 0.5) * P.shake * 0.16
  camera.fov = approach(
    camera.fov,
    (closeView ? 74 : cockpit ? 77 : P.walk ? 64 : car.spec.forks && P.mode === 1 ? 73 : 55) +
      Math.min(15, P.speed * 0.31) +
      (innerWidth < innerHeight ? 14 : 0),
    5,
    dt,
  )
  if (!P.walk && car.spec.boat && !cockpit)
    sit(car.body, ...car.spec.seat, car.spec.jet ? 'jet' : 'car', P.steer)
  else if (!P.walk && (bike || quad)) sit(car.body, ...car.spec.seat, car.spec, P.steer, cockpit)
  else if (!P.walk && car.spec.seat && !car.spec.boat) sit(car.body, ...car.spec.seat, 'car', P.steer)
  else if (!state.ride?.passenger) sit(null)
  const openness = nearSea(f) ? 1 : 0
  expanse = cut ? openness : approach(expanse, openness, 5.4, dt)
  camera.far = cityReach + (seaReach - cityReach) * expanse
  if (P.walk && !f.flying && atBowl(f)) camera.far = mobile ? 111 : 169
  camera.layers.set(state.ride?.bowling ? 6 : state.ride?.golf ? 5 : 0)
  if (state.work?.route.fire) jobs.view()
  if (state.trial?.book && P.mode === 1 && !keys.rear && !drag) trials.trackCamera(camera)
  state.ride?.camera?.(camera, sit)
  camera.updateProjectionMatrix()
  cycle.update(dt, raining, state.ride?.pod, camera.far, expanse, f.flying)
  stageLight(f, scene, sun, hemi)
  lightDir.copy(evening.solar.value).multiplyScalar(94)
  right.set(0, 1, 0).cross(lightDir).normalize()
  up.copy(lightDir).cross(right).normalize()
  const texel = 92 / sun.shadow.mapSize.x
  const aim = sun.target.position.set(x + sn * 12, y, z - cs * 12)
  for (const axis of [right, up]) {
    const d = aim.dot(axis)
    aim.addScaledVector(axis, Math.round(d / texel) * texel - d)
  }
  sun.position.copy(aim).add(lightDir)
  state.inMarket = inMarket(x, z)
  state.trader = state.inMarket && P.walk && y < 1 ? traderAt(x, z) : null
  state.door =
    P.roof || P.air
      ? null
      : !P.walk && mallApproach(P)
        ? mallDoor
        : P.walk && !state.job && !state.trader
          ? atDoor(driver.g.position, viewYaw)
          : null
  state.target = P.walk ? nearbyVehicle() : null
  state.vehicle = car.spec.name
  state.tyreHelp = car.wear.tyres ? tyreStatus(car.wear.tyres) : ''
  const failure = car.wear.faults
  state.mechanical = faultLabel(failure)
  state.coolant = failure?.leak ? Math.floor(failure.heat * 100) : -1
  state.hot = !!failure?.hot
  state.facing = -driver.g.rotation.y
  state.camAngle = state.ride?.flight?.p.angle ?? state.ride?.riding?.p.angle ?? camAngle
  state.moved = moved
  state.focus = f
  const lane = P.walk && !state.job ? laneAt(f) : null
  const food = !state.job && nearbyFood(f)
  if (
    orderTime != null &&
    (state.time - orderTime > 210 || f.x < 2140 || f.z < 1540 || f.x > 2240 || f.z > 1620)
  )
    orderTime = null
  const cabinet = P.walk && !state.job && atMachine(f)
  const ticket = !P.afloat && !state.job && (gate(f) || excursionAt(f) || zipAt(f) || liftAt(f))
  state.railHelp =
    state.trial || P.roof || P.air
      ? null
      : state.ride
        ? state.rideHint
        : cabinet
          ? 'E  Play ' + cabinet.name
          : !state.job && onMount(f)
            ? 'E  Ride a horse'
            : !state.job && atHospitalLift(f)
              ? 'E  Lift to helipad  ·  Fly helicopter'
              : !state.job && onTurf(f)
                ? 'E  Play Car Football'
                : P.walk && !state.job && atHoops(f)
                  ? 'E  Shoot hoops  ·  10 shots'
                  : P.walk && !state.job && volleyAt(f)
                    ? 'E  Play beach doubles'
                    : P.walk && !state.job && atSwim(f)
                      ? 'E  Swim  ·  50 m freestyle'
                      : P.walk && !state.job && atGolf(f)
                        ? 'E  Play crazy golf  ·  12 holes'
                        : food === 'collect'
                          ? orderTime == null
                            ? 'Order at the intercom first'
                            : menuPrompts.collect
                          : orderTime != null
                            ? 'Follow the arrows to the collection window'
                            : food
                              ? menuPrompts[food]
                              : lane != null
                                ? 'E  Bowl  ·  Lane ' + (lane + 1)
                                : P.walk && atBowl(f)
                                  ? 'Walk up to a lane to bowl'
                                  : ticket
                                    ? 'E  Ride ' +
                                      (terraceStops.includes(ticket) ? 'Madeira Lift' : ticket[1])
                                    : !state.job && stationAction(f, P.walk)?.[1]
  if (!P.roof && !P.air && !state.ride && !state.job && !state.trial && inStalls(f))
    state.railHelp = 'E  Change stage lights'
  if (!P.roof && !P.air && bySeaplane(f)) state.railHelp = 'E  Fly seaplane'
  if (car.wear.tyres || state.job?.tyre) {
    const j = P.walk && accessibleTyre()
    if (state.job?.tyre) state.railHelp = state.job.fitted ? 'Lowering the jack' : 'E  Stop repair'
    else if (j) state.railHelp = 'E  Change tyre  ·  ' + j.label
    else if (!state.railHelp && !state.job) {
      if (P.walk && (!state.target || state.target.t === P) && near(f, P) < 6.32)
        state.railHelp = 'Walk to the ' + tyreNames[car.wear.tyres.worst].toLowerCase() + ' wheel'
      if (!P.walk && !P.air && !P.afloat && P.speed < 2.9) state.railHelp = 'F  Get out to change a tyre'
    }
  }
  const beachName =
    washDistrict(f) ||
    (atHoops(f) && 'Brighton Beach Court') ||
    archDistrict(x, z, y) ||
    groyneName(x, z, y) ||
    (y < -3 && x > -1119 && x < -1021 && z >= 566 && z <= 650 && !P.afloat && 'West Pier')
  if (beachName && !state.ride) {
    state.district = beachName
    return
  }
  state.district =
    P.roof?.finish === 'vault'
      ? 'Brighton Station · Roof'
      : P.afloat && !P.walk
        ? 'English Channel'
        : state.ride
          ? state.ride.name || 'West Coastway'
          : Math.hypot(x + 2450, z + 992) < 77
            ? 'Hove Station'
            : Math.hypot(x - 3565.2, z - 1535.35) < 117
              ? 'Roedean School'
              : onTurf(f)
                ? 'Roedean · Hockey pitch'
                : atStation(x, z) || Math.hypot(x + 409.35, z + 234.4) < 21
                  ? 'Brighton Station'
                  : state.inMarket
                    ? y > 3.97
                      ? 'Open Market · Studios'
                      : plazaName
                    : onPier(x, z) || Math.hypot(x + 68, z - 774) < 19
                      ? 'Brighton Palace Pier'
                      : Math.hypot(x + 709.6, z - 299.4) < 19
                        ? 'Churchill Square'
                        : Math.hypot(x + 1359, z - 434) < 17
                          ? 'Brighton Bandstand'
                          : x > 2020 && x < 2980 && z > 1430 && z < 2060
                            ? 'Brighton Marina'
                            : Math.hypot(x + 4454, z + 110) < 145
                              ? 'Hove Lagoon'
                              : x < -2080 && x > -4570 && Math.abs(z - 0.176 * x - 716) < 88
                                ? 'Hove Seafront'
                                : x > 4380 && z > 2120 && y < 1
                                  ? x > 6100
                                    ? 'Saltdean Beach'
                                    : x > 5100
                                      ? 'Rottingdean Beach'
                                      : 'Undercliff Walk'
                                  : y < -5.5 && z > 560 && x > -1490 && x < 1350
                                    ? 'Brighton Beach'
                                    : turfAt(x, z)
                                      ? 'Brighton Racecourse'
                                      : yardPlace(x, z, y) ||
                                        valleyPlace(x, z) ||
                                        domePlace(x, z) ||
                                        estatePlace(x, z) ||
                                        gardenName(x, z) ||
                                        nearest(x, z).name
}
const reflections = mobile ? null : streetReflections(renderer, scene, camera, windows)
let lost = false,
  firstFrame = true
renderer.domElement.addEventListener('webglcontextlost', () => {
  lost = true
  last = null
})
renderer.domElement.addEventListener('webglcontextrestored', () => {
  lost = false
  reflections?.reset()
  last = null
  resize()
})
document.addEventListener('visibilitychange', () => {
  workshop.invalidate()
  photo?.invalidate()
  if (document.hidden) {
    audio.update(0, 0, 0, true)
    audio.railSound(0)
  }
  last = null
  for (const k of Object.keys(keys)) keys[k] = false
})
function drawRain(indoors, cockpitRain) {
  const wash = cockpitRain && valet.cycle?.wet > 0 && !valet.cycle.finished ? valet.cycle : null
  rain.layer.hidden =
    !wash &&
    (!raining ||
      (!P.roof && atBay(focus().x, focus().z)?.v < 0) ||
      washCeiling(focus().x, focus().z, focus().y) != null ||
      storageCeiling(focus().x, focus().z, focus().y) != null ||
      underGlass(focus().x, focus().z, focus().y) != null ||
      pavilionRoof(focus().x, focus().z, focus().y, relief) != null ||
      domeCeiling(focus().x, focus().z, focus().y, relief) != null ||
      pierRoof(focus().x, focus().z, focus().y) != null ||
      indoors ||
      !!state.ride ||
      state.inMarket ||
      (!P.roof && !P.air && atStation(focus().x, focus().z)))
  const volume = rainVolume(!rain.layer.hidden && !cockpitRain, state.time, renderer, quality)
  if (!rain.layer.hidden && !volume)
    rain.draw(
      state.time,
      cockpitRain,
      P.speed,
      camera,
      car.body.visible === false &&
        !['single', 'rocket', 'comet', 'brook', 'fuse', 'skiff', 'dodger'].includes(car.root.userData.type)
        ? car.spec.seat
          ? 'low'
          : 'full'
        : false,
      wash,
    )
  else if (volume && rain.layer.width > 1) rain.layer.width = rain.layer.height = 1
}
// A still uses the exact simulation tick (including loose glass and tyre
// smoke). Keep the networking pause flag, without advancing the effect epoch.
const photoButton = document.getElementById('openPhoto')
function canPhotograph() {
  return (
    !firstFrame &&
    !lost &&
    !state.shop &&
    (!state.ride || state.ride.flight || state.ride.riding) &&
    !state.garage &&
    !state.live?.busy
  )
}
async function composePhoto() {
  if (photoLoading || state.paused || !canPhotograph()) return
  const subject = focus(),
    pilot = state.ride?.flight?.p ?? state.ride?.riding?.p
  const low = !P.walk && P.mode >= 2 && !keys.rear && !state.airShow.fade
  const seat = pilot ? null : low ? 'driver' : P.walk && !driver.g.visible ? 'eye' : null
  const lift = pilot ? 1.2 : P.walk ? 1.17 : car.spec.boat ? 0.77 : clamp(car.spec.height * 0.51, 0.5, 2.11)
  const anchor = new T.Vector3(subject.x, (subject.y || 0) + lift, subject.z)
  const sky = cycle.mode,
    skyTime = Date.now(),
    wet = raining
  const dark = document.body.classList.contains('cinematic')
  function weatherAt(name, pour) {
    cycle.select(name, false)
    if (pour !== raining) raining = rain.change()
    cycle.update(1, raining, state.ride?.pod, camera.far, expanse, subject.flying, skyTime)
    stageLight(subject, scene, sun, hemi)
    lightDir.copy(evening.solar.value).multiplyScalar(94)
    sun.position.copy(sun.target.position).add(lightDir)
    if (ready && quality !== 'eco' && reflections) {
      // The clock will stand still. Complete the six faces before capture.
      for (let i = 0; i < 6; i++)
        reflections.update(
          car,
          subject,
          P.walk ? 1.64 : car.spec.height + 0.14,
          raining,
          cycle,
          state.ride?.flight,
        )
    }
  }
  function draw(lens) {
    for (const p of state.peers?.values() ?? []) if (p.sprite) p.sprite.visible = false
    eveningLights(state, camera, car, renderer.domElement.height, quality)
    // A pan can reveal the opposite pavement. Rebuild the visible crowd
    // from the same poses, without ticking animation or walking distance.
    crowd.render(subject, 0, camera, raining)
    const indoors = P.walk && !state.ride?.flight && (atBowl(subject) || atCafe(subject))
    drawRain(indoors, low && !(P.mode === 2 && car.spec.openDeck))
    if (!indoors) harbourImage(subject, quality, state.ride?.hull ?? (P.planing && !P.walk ? car.body : null))
    reflectPavilion(renderer, camera, quality, state.time, prime)
    render(raining, scene, lens)
  }
  function resume(route) {
    photo = null
    if (!lost && (sky !== cycle.mode || wet !== raining)) weatherAt(sky, wet)
    document.body.classList.toggle('cinematic', dark)
    document.getElementById('hud').inert = false
    for (const k of Object.keys(keys)) keys[k] = false
    state.paused = state.photo = photoLoading = false
    last = null
    clock.wake()
    if (route) {
      state.wp = route
      announce(route.label, 'Photo spot · Follow the route')
    }
  }
  releaseDrift()
  silenceHorn()
  drag = null
  photoLoading = state.photo = state.paused = true
  state.freight.photo()
  for (const k of Object.keys(keys)) keys[k] = false
  audio.update(0, 0, 0, true)
  document.body.classList.add('cinematic')
  document.getElementById('hud').inert = true
  try {
    const { darkroom } = await import('./darkroom.js')
    if (lost) return resume()
    photo = darkroom({
      camera,
      anchor,
      seat,
      draw,
      sky,
      wet,
      weatherAt,
      resume,
      mobile,
      bodyRadius: pilot ? 8 : P.walk ? 1.32 : Math.max(2.9, (car.spec.halfLength ?? 2.21) + 0.6),
      surface: playerSurface,
      roof: P.roof?.id,
      terrain: terrain(subject.x, subject.z),
      ceiling: (p) =>
        parkingCeiling(p.x, p.z, subject.y) ??
        domeLimit(subject.x, subject.z, subject.y, p, relief) ??
        gardenLimit(subject.x, subject.z, subject.y, p, relief) ??
        underGlass(p.x, p.z, subject.y) ??
        pierRoof(p.x, p.z, subject.y) ??
        washCeiling(p.x, p.z, subject.y) ??
        storageCeiling(p.x, p.z, subject.y) ??
        bayCeiling(p.x, p.z, subject.y) ??
        ceiling(p.x, p.z, subject.y),
      localWalls,
      canvas: renderer.domElement,
      rain: rain.layer,
      stops,
      relief,
      canRoute: !state.wp?.task && !state.ride && !state.work && !state.trial && !state.drift && !state.job,
    })
    photoLoading = false
  } catch (err) {
    resume()
    console.error('Photo mode unavailable', err)
    announce('Photo mode unavailable', 'Try again when connected')
  }
}
function loop(now) {
  requestAnimationFrame(loop)
  if (lost || document.hidden) return
  if (latched && (!keys.w || P.walk || state.ride || state.garage || P.afloat)) releaseDrift()
  if (photo) return photo.draw(now)
  if (state.garage) return workshop.draw(now)
  if (state.paused) return
  state.live?.update()
  // A race invitation may arrive before the first WebKit frame. Render
  // once so the startup overlay and recovery watchdog can finish.
  if (!firstFrame && state.live?.browsing) {
    last = null
    audio.update(0, 0, 0, true)
    return
  }
  const dt = clock.step(
    now,
    last,
    state,
    mobile || quality === 'eco',
    drag != null || lookTime > 0 || cycle.transitioning,
  )
  if (dt === null) return
  last = now
  const started = performance.now(),
    nearby = state.nearbyCars
  const hideGarage = !!(
    state.ride ||
    state.job ||
    state.work ||
    state.live?.active ||
    state.trial?.book ||
    state.trial?.course.amphibious
  )
  if (photoButton.hidden === canPhotograph()) photoButton.hidden = !photoButton.hidden
  if (garageButton.hidden !== hideGarage) garageButton.hidden = hideGarage
  const canSound = canHonk()
  if (!canSound || state.time >= hornEnds) {
    if (hornEnds !== -Infinity) silenceHorn()
  }
  if (hornButton.hidden === canSound) hornButton.hidden = !canSound
  const sounding = String(state.time < hornEnds)
  if (hornButton.getAttribute('aria-pressed') !== sounding) hornButton.setAttribute('aria-pressed', sounding)
  const convertible = canSound && !!car.hood
  if (hoodButton.hidden === convertible) hoodButton.hidden = !convertible
  if (car.hood) {
    car.hood.step(dt)
    const raised = String(car.hood.raised)
    if (hoodButton.getAttribute('aria-pressed') !== raised) hoodButton.setAttribute('aria-pressed', raised)
  }
  const available = !!(P.spec?.blues && !state.ride && !P.walk && !state.shop && !state.job)
  if (beaconButton.hidden === available) beaconButton.hidden = !available
  if (available) {
    const next = String(!!state.beacons)
    if (beaconButton.getAttribute('aria-pressed') !== next) beaconButton.setAttribute('aria-pressed', next)
  }
  signal(car.root, available && state.beacons, state.time)
  if (state.openMall && !firstFrame) {
    state.openMall = false
    shopToggle(null, mallDoor)
  }
  if (state.shop) {
    rain.layer.hidden = true
    state.shop.update(keys, dt, camera)
    camera.updateMatrixWorld(true)
    render(false, state.shop.room)
    if (state.shop.done) shopToggle()
    return
  }
  if (state.ride) {
    state.time += dt
    state.rideHint = state.ride.step(keys, dt, P)
    if (state.ride.done) leaveTrain()
  }
  trains.update(focus())
  observationTower.update(state.time, focus())
  seafrontTrain.update(state.time, focus())
  fair.update(state.time, focus())
  cabinets(focus())
  amusements.update(state.time, focus())
  const indoors = P.walk && !state.ride?.flight && (atBowl(focus()) || atCafe(focus()))
  harbour(focus(), state.time, indoors)
  boulevard.update(focus())
  updateStation(focus())
  updateRoad(raining, focus(), dt, valet.cycle)
  updateSights(focus(), state.ride?.heat)
  crowd.stream?.(focus())
  populate?.(focus())
  localFleet(focus(), state)
  const count = Math.ceil(dt / 0.013)
  if (!state.ride) for (let i = 0; i < count; i++) frame(dt / count, i === count - 1)
  else if (state.ride.flight || state.ride.riding) {
    // These activities share the street scene. Keep the traffic running.
    const parts = Math.ceil(dt / 0.029)
    for (let i = 0; i < parts; i++) cars(dt / parts, focus(), i === parts - 1)
    crowd.step(dt, P, focus(), state.nearbyCars ?? traffic, car.spec.bus)
  }
  if (
    nearby &&
    state.nearbyCars === nearby &&
    performance.now() - started < (mobile || quality === 'eco' ? 10 : 4)
  )
    display.prepare(nearby, focus())
  ruins.update(focus())
  const moored = beachAircraft(focus(), raining)
  const vessel = state.ride?.hull ?? (P.planing && !P.walk ? car.body : null)
  const shoreDistance = sea?.(raining, focus(), state.time, state.ride?.pod, expanse, state, moored)
  seaSpray(P, dt)
  tyreCloud(P, dt, state.epoch, raining, state.ride ? null : car)
  if (P.walk && !P.roof && !state.ride && !state.job) {
    const p = focus(),
      [x, z, a] = mallDoor
    const distance = Math.hypot(p.x - x, p.z - z)
    if (distance > 4) state.leftMall = false
    if (!state.leftMall && distance < 3.5 && keys.w && Math.cos(P.cam + P.look - a) > 0.48) {
      shopToggle(null, mallDoor)
      return
    }
  }
  if (!P.walk && !car.spec.bus && !car.spec.boat && keys.w && !state.work) {
    const entrance = forecourt(P, true)
    if (entrance) {
      shopToggle(entrance)
      return
    }
  }
  state.entrance = car.spec.bus ? null : forecourt(P)
  cameraUpdate(dt)
  showFragments(dt)
  rimSpray(state, car, dt, raining)
  seabirds(focus(), state, shoreDistance)
  treeSight(focus(), !state.ride && !P.eye && P.mode < 2, state.work?.spray && state.work.field)
  lights.step()
  lampPanel(canSound && !car.spec.boat, evening.lamps.value > 0.05 || raining)
  eveningLights(state, camera, car, renderer.domElement.height, quality)
  showDetails(state.focus)
  clipShadows?.(sun)
  online(dt, focus())
  crowd.render(focus(), dt, camera, raining)
  audio.rollingTyre(state, car.wear.tyres, car.spec.bus ? 0.468 : (car.spec.radius ?? 0.354))
  audio.update(
    P.rpm,
    (keys.w || (!!state.trial?.book && !state.trial.book.me.finish && state.trial.book.stage !== 'ready')) &&
      !state.work?.spray,
    P.skid,
    P.walk,
    state,
    shoreDistance,
  )
  if (ready && quality !== 'eco')
    reflections?.update(
      car,
      focus(),
      P.walk ? 1.64 : car.spec.height + 0.14,
      raining,
      cycle,
      state.ride?.flight,
    )
  drawRain(indoors, !P.walk && P.mode >= 2 && !keys.rear && !(P.mode === 2 && car.spec.openDeck))
  drifting.draw()
  speedTrials.draw()
  trials.draw(raining)
  jobs.draw(dt, raining, car.root)
  hud(state)
  tricks.draw()
  if (!indoors && !state.ride?.golf && !state.ride?.cabinet) harbourImage(focus(), quality, vessel, moored)
  reflectPavilion(renderer, camera, quality, state.time, prime)
  render(raining)
  if (firstFrame) {
    firstFrame = false
    window.dispatchEvent(new Event('brighton-frame'))
  }
}
{
  const key = new URLSearchParams(location.search)
    .get('start')
    ?.replace(/^sea-life$/, 'aquarium')
    ?.replace(/^gardener(-street)?$|^gardner-street$/, 'gardner')
  const idx = ['james', 'steine', 'north', 'a23', 'dove', 'poundland', 'mcdonalds'].indexOf(key)
  if (idx >= 0) travel(idx)
  const destination =
    bikeStarts.find((b) => b[0] === key) ||
    stops.find((s) => s[0] === key || (key === 'kemptown' && s[0] === 'kemp-town'))
  if (key === 'flat-tyre') {
    state.coast(garageStops[2])
    if (car.spec.bike || car.spec.boat)
      state.replaceVehicle(
        restoreLook(trafficCar(scene, catalogue.find((c) => c.type === 'gt').id, false, true)),
        false,
      )
    const hub = car.wheels[0].hub.position
    car.deform(hub.x, hub.z, 28)
    P.damage = car.wear.total
    announce('Front left puncture', 'F  Get out  ·  E  Change tyre')
  } else if (destination) {
    state.coast(destination)
    // Only direct links to the wash preview a dirty car. Driving here or
    // travelling from the map always retains the actual vehicle condition.
    if (car.soil && valetStops.includes(destination)) {
      car.soil.film.x = 0.941
      car.soil.film.y = 0.632
    }
  } else {
    const target = gates.find((g) => g.id === key)
    if (target) state.startSpeed(target)
    const pad = launchPads.find((p) => p[0] === key)
    if (pad) state.coast(pad)
    const trial = [...courses, ...races, ...heats].find((t) => t.id === key)
    if (trial) trials.start(trial)
    const slideCourse = driftCourses.find((c) => c.id === key)
    if (slideCourse) drifting.start(slideCourse)
    const work = [...shifts, ...garageRuns, ...dispatches, ...deliveries].find((s) => s.id === key)
    if (work) jobs.start(work)
    const flightPlan = flights.find((f) => f.id === key)
    if (flightPlan) state.startFlight(flightPlan)
    const meeting = meetings.find((c) => c.id === key)
    if (meeting) state.startRide(meeting)
  }
  const walk = ['morleys', 'prowler', 'black-dove', 'souvlaki'].indexOf(key)
  if (walk >= 0) state.visitFront(data.shops[walk])
  if (key === 'market' || key === 'open-market') state.visitMarket()
}
requestAnimationFrame(loop)
if (import.meta.env.DEV)
  window.playa = {
    state,
    renderer,
    scene,
    get car() {
      return car
    },
    frame,
    cameraUpdate,
    localWalls,
    people,
    driver,
    crowd,
    law,
    roadLevel,
    valet,
    roofscape,
    crossings: { bridges, tunnels, ceiling, terrain, drivingSurface, relief, nearest },
    camera,
  }
