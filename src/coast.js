import { courtVisit, shootStart } from './beachCourt.js'
import { spiralArrival, archesArrival, rampArrival } from './piazzaPlan.js'
import { groyneArrivals, medina, promenadePoint } from './groynePlan.js'
import { concourse } from './stationPlan.js'
import { storageVisit } from './freshfield/plan.js'
import { stable } from './horsePlan.js'
import { raceHill, viewStand } from './turfPlan.js'
import { portStops } from './seaports.js'
import { hangar, seaFlight } from './flightPlan.js'
import { carBallStart } from './marinePlan.js'
import { swim, fika, bison } from './lanesPlan.js'
import { terraceStops, concordeStart } from './terracePlan.js'
import { plazaStops } from './leisurePlan.js'
import { parkingStops } from './deckPlan.js'
import { boatStops } from './oceanPlan.js'
import { marinaStops } from './harbourPlan.js'
import { aquariumGate, zipGate } from './esplanadePlan.js'
import { excursions } from './excursionPlan.js'
import { beachVisits, matches } from './volleyPlan.js'
import { valetStops } from './valet/plan.js'
import { garageStops } from './workshopPlan.js'
import { sights } from './landmarkPlan.js'
import { restaurant, bar } from './palmPlan.js'
import { machines } from './arcadePlan.js'
import { pierDoor, arcadeWalk, hallDrive } from './palacePlan.js'
import { fairStops, pierPoint } from './pierPlan.js'
import { jumps, pierRamp, runUp } from './jumps.js'
// Positions in the same metre grid as all streets. Headings are clockwise from north.
export const mallDoor = [
  -709.6,
  299.4,
  Math.PI + 0.29,
  10.6,
  'Churchill Square',
  'shopping_centre',
  'Western Road',
  '',
  -709.6,
  299.4,
]
export const stops = [
  ['churchill', 'Churchill Square', -706, 287, 3.43, 'Western Road · Shopping centre'],
  [
    'mall',
    'Inside Churchill Square',
    -709.6,
    299.4,
    Math.PI + 0.29,
    'Shopping centre · Upper and lower malls',
  ],
  ['trading-post', 'Trading Post Coffee Roasters', -437.31, 370.88, -1.0894, '36 Ship Street · Near TK Maxx'],
  ['brunswick', 'Brunswick Square', -1698.8, 236.9, 0.226, 'Hove · Regency terraces'],
  ['gardner', 'Gardner Street', -296.48, 189.29, 5.59, 'North Laine · Shops and cafés'],
  ['pearls', 'Pearls Bubble Tea', -302.45, 182.02, 4.9845, '5 Gardner Street · Walk in'],
  ['komedia', 'Komedia', -278.58, 141.19, 1.8513, 'Gardner Street · Cinema and comedy'],
  ['jubilee', 'Jubilee Clock Tower', -559, 289, -0.809, 'Queen’s Road · North Street'],
  ['station', 'Brighton Station', -409.35, -234.4, 0.14, 'Queen’s Road · Walk to platforms 1–8'],
  ['concourse', 'Station concourse', ...concourse, 'Departure boards · Trains'],
  ['train', 'Platform 2', -419.1, -332.42, 1.32, 'Brighton Station · Board for Hove'],
  ['hove-station', 'Hove Station', -2421.46, -978.17, 0.19, 'Platform 3 · Return to Brighton'],
  ['pier', 'Brighton Palace Pier', -67.8, 771.6, Math.PI - 0.003, 'Entrance · Walk out over the Channel'],
  ['beach', 'Brighton Beach', -208, 813, 2.029, 'Shingle beach · Palace Pier view'],
  ['dawn', 'First light', -192, 811, 2.031, 'Palace Pier · Sunrise on the beach'],
  ['sunset', 'Sunset beach', -1059, 591, -2.29, 'West Pier · Over the water'],
  ...groyneArrivals,
  spiralArrival,
  archesArrival,
  rampArrival,
  courtVisit,
  [
    medina.id,
    medina.name,
    ...promenadePoint(medina, 0, 4.7),
    Math.PI + medina.angle,
    'Walk out above the surf',
  ],
  ['west-pier', 'West Pier', -1052, 599, 3.645, 'View from the beach by the i360'],
  pierDoor,
  arcadeWalk,
  hallDrive,
  restaurant,
  bar,
  ...machines.map((m) => m.stop),
  ['pier-head', 'Palace Pier fairground', -103.6, 1177, 3.232, 'At the seaward end of the pier'],
  ['freshfield', 'Freshfield Road', 753.5, 477, 0.55, 'Climb towards the racecourse'],
  ['kemp-town', 'Kemp Town', 782.3, 757, 1.87, 'St George’s Road'],
  ['girls', 'Brighton Girls', -1115, -123, -1.22, 'Brighton & Hove High School · The Temple'],
  ['sussex', 'Sussex Square', 1767.4, 1115.5, 0.34, 'Kemp Town · Lewes Crescent'],
  ['regency', 'Regency Square', -1099, 478, 0.26, 'West Pier'],
  ['marine', 'Marine Square', 919.2, 963.7, 0.26, 'Marine Parade'],
  ['royal', 'Royal Crescent', 672.4, 892.2, 1.82, 'Kemp Town'],
  ['adelaide', 'Adelaide Crescent', -2024, 248, -0.9, 'Palmeira Square'],
  ['bedford', 'Bedford Square', -1326.2, 353.4, 0.335, 'Seafront garden'],
  ['bandstand', 'Brighton Bandstand', -1356.2, 423.7, 3.395, 'King’s Road · Victorian bandstand'],
  ['beach-huts', 'Hove Beach Huts', -3299, 130, 1.57, 'Hove promenade · West of the lawns'],
  ['lagoon', 'Hove Lagoon', -4465, -173, 2.98, 'Kingsway · Lagoon and foreshore'],
  ['madeira', 'Madeira Drive', 837, 984.71, -1.272, 'Kemp Town waterfront'],
  ['marina', 'Brighton Marina', 2424, 1603.2, 4.109, 'Waterfront · Marina berths'],
  ...marinaStops,
  ...parkingStops,
  ...plazaStops,
  ...boatStops,
  ['undercliff', 'Undercliff Walk', 4512, 2204.67, 2.06, 'Ovingdean · Foreshore'],
  ['rottingdean', 'Rottingdean Beach', 5348, 2581.32, 1.88, 'Undercliff Walk · Rottingdean'],
  ['saltdean', 'Saltdean Beach', 6637, 2908, 2.17, 'East of the lido'],
  ['portslade', 'Portslade', -5123.05, -534.75, 0.142, 'Station Road / Boundary Road'],
  ['hove', 'Hove', -3760.75, -459.7, -1.341, 'New Church Road'],
  ['hangleton', 'Hangleton', -4545.3, -3191.85, -1.259, 'Hangleton Valley Drive'],
  ['westdene', 'Westdene', -1810.65, -4003.35, 1.136, 'Windmill Drive'],
  ['preston-park', 'Preston Park', -312.45, -1988.55, 1.765, 'Preston Drove'],
  ['patcham', 'Patcham', -541.7, -4242.65, -0.668, 'Ladies Mile Close'],
  ['hollingbury', 'Hollingbury', 1390.85, -4366.15, 3.059, 'Hawkhurst Road'],
  ['falmer', 'Falmer', 3807.75, -3835.8, -1.791, 'Village Way'],
  ['moulsecoomb', 'Moulsecoomb', 2602.55, -3165.75, 0.077, 'Moulsecoomb Way'],
  ['woodingdean', 'Woodingdean', 5212.55, -1074.35, 1.443, 'Heronsdale Road'],
  ['skate', 'The Level skatepark', 137.56, -517.88, 1.569, 'Launch across the bowls'],
  ['lagoon-park', 'Hove Lagoon skatepark', -4266.46, -29.42, 1.615, 'Ride the concrete banks'],
  ['undercliff-drive', 'Drive Undercliff Walk', 3840, 1919, 1.982, 'Follow the sea wall to Ovingdean'],
  ['cliff-jump', 'Saltdean cliff dive', 6012, 2701.4, Math.PI, 'Free fall into the Channel'],
  ['jump', 'Marine Drive jump', ...runUp(jumps[0]), 'Stunt ramp · Hold boost to fly'],
  [
    'pier-jump',
    'Palace Pier jump',
    ...runUp(pierRamp, -23).slice(0, 2),
    0.092,
    'Deck ramp · Race towards the shore',
  ],
  ['pier-drive', 'Drive the pier', ...pierPoint(3.04, 317), Math.PI + 0.092, 'Head out to the fairground'],
  ['sea', 'Drive into the sea', -200, 795, Math.PI + 0.13, 'Brighton Beach · Surf the waves'],
  aquariumGate,
  zipGate,
  ...terraceStops,
  concordeStart,
  swim,
  fika,
  bison,
  ...excursions,
  hangar,
  seaFlight,
  ...portStops,
  ...fairStops,
  ...sights,
  ...garageStops,
  ...valetStops,
  storageVisit,
  ...beachVisits,
  ...matches,
  shootStart,
  carBallStart,
  raceHill,
  stable,
  viewStand,
]
export const labels = [
  ['PORTSLADE', -5310, -1100],
  ['HOVE', -3440, -800],
  ['HANGLETON', -4650, -3160],
  ['WESTDENE', -1760, -4300],
  ['PRESTON PARK', -440, -2210],
  ['PATCHAM', -610, -5130],
  ['HOLLINGBURY', 1370, -4220],
  ['FALMER', 3850, -4130],
  ['MOULSECOOMB', 2800, -2860],
  ['WOODINGDEAN', 5250, -1060],
  ['ROTTINGDEAN', 5300, 2300],
  ['SALTDEAN', 6660, 2370],
  ['BRIGHTON', -410, 90],
  ['KEMP TOWN', 1440, 710],
  ['MARINA', 2960, 1580],
]
