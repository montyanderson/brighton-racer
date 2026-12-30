import { preston, hove, roedean } from './firePlan.js'

// Fictional call-outs. Each target stands clear of the through lane.
// Local apron points join the directed routes outside the appliance hall.
export const watches = {
  fire: {
    name: 'Preston Circus Watch',
    info: 'Drive the fire engine and aim the water cannon',
    station: preston,
    apron: [
      [0, -4.31],
      [0, 1.71],
      [0.37, 4.04],
      [2.06, 6.64],
      [5.34, 8.13],
      [8.31, 8.56],
    ],
    calls: [
      ['The Level', 82.16, -459.04, 'bins'],
      ['Victoria Gardens', -74.31, 174.96, 'timber'],
      ['King’s Road', -510, 687, 'tyres'],
    ],
  },
  'hove-watch': {
    name: 'Hove Watch',
    info: 'Take the engine from English Close to the lawns',
    station: hove,
    apron: [
      [0, -5.82],
      [0, 4.58],
      [0, 12.49],
      [-0.53, 15.46],
      [-2.43, 17.67],
      [-5.79, 18.89],
    ],
    calls: [
      ['Aldrington Recreation Ground', -4391.11, -471.11, 'timber'],
      ['Hove Lagoon', -4254.12, -111.3, 'tyres'],
      ['Hove Lawns', -2117.35, 260.28, 'bins'],
    ],
  },
  'coast-watch': {
    name: 'Roedean Watch',
    info: 'Turn out for Kemp Town and the seafront',
    station: roedean,
    apron: [
      [0, -5.81],
      [0, 7.56],
      [0.44, 10.88],
      [2.55, 12.98],
      [5.43, 14.13],
      [9.46, 14.82],
    ],
    calls: [
      ['Arundel Street', 2086.16, 1081.79, 'tyres'],
      ['Queen’s Park', 843.11, 136.68, 'bins'],
      ['Madeira Drive', 739.81, 961.63, 'timber'],
    ],
  },
}
export function incident(watch, i, end) {
  const [title, x, z, kind] = watch.calls[i]
  const d = Math.hypot(end.x - x, end.z - z)
  const c = (end.z - z) / d,
    s = (x - end.x) / d
  return { x, z, title, kind, c, s }
}
export function exitPath(watch) {
  return watch.apron.map(([u, v]) => watch.station.bay.toWorld(u, v))
}
