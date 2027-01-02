// Whole seconds to aim for. These were driven through the same gates and
// terrain as the player. Tight courses and open straights have different
// margins. A stored time from before medals still earns its place.
export const targets = {
  'cliff-run': [16, 23, 38],
  'james-run': [16, 24, 42],
  'coast-run': [37, 53, 98],
  'hove-run': [15, 22, 40],
  racehill: [33, 50, 88],
  'pier-run': [19, 27, 42],
  'promenade-run': [34, 53, 92],
  breakwater: [42, 60, 95],
  'channel-run': [156, 183, 245],
  'beacon-run': [48, 62, 85],
  'surf-run': [68, 88, 120],
  slalom: [72, 91, 125],
  'chalk-run': [95, 110, 140],
  'deck-dash': [128, 164, 216],
  'turf-dash': [56, 72, 105],
  'viaduct-run': [15, 21, 34],
}

const names = ['Gold', 'Silver', 'Bronze']

export function standing(course, time) {
  const times = targets[course.id]
  // Compare exactly what was shown on the centisecond clock.
  const i = time > 0 ? times.findIndex((t) => Math.floor(time * 100) <= t * 100) : -1
  const aim = i < 0 ? 2 : i - 1
  return {
    medal: names[i] || '',
    next: names[aim] || 'Best',
    target: times[aim] ?? time,
  }
}
