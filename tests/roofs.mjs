import { roofHeight, roofPatch } from '../src/roofDrive.js'
import { dimensions, measurement, upstairs, indexSurvey } from '../src/roofSurvey.js'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const json = (n) => JSON.parse(readFileSync('src/' + n + '.json', 'utf8'))
const surface = await build({
  entryPoints: ['src/roofs.js'],
  write: false,
  bundle: true,
  platform: 'node',
  format: 'esm',
})
const { roofProfile, pitch } = await import(
  'data:text/javascript;base64,' + Buffer.from(surface.outputFiles[0].contents).toString('base64')
)
const palette = json('finishes')
const codes = json('rooflines')
const original = json('brighton').buildings
const selected = original.filter((p, i) => i !== 5 && i !== 503)
const index = indexSurvey(codes, original, selected)
assert.equal(index[5], codes[6])
assert.equal(index[original.length - 2], codes[original.length])
let count = 0,
  roofs = 0
let total = 0,
  triangles = 0
for (const file of ['brighton', 'districts']) {
  const { buildings } = json(file)
  for (const [levels, style, points, venue, id] of buildings) {
    const [shape, colour, kind, , , floors, metres] = palette[id] || []
    const sample = measurement(codes[count++])
    if (sample) {
      assert.ok(sample.height >= 1.8 && sample.height <= 180)
      if (sample.rise) roofs++
    }
    const profile = roofProfile(
      points,
      shape,
      kind,
      { angle: Math.atan2(points[1][0] - points[0][0], points[0][1] - points[1][1]) },
      false,
      sample,
    )
    const { H, levels: storeys } = dimensions({ n: levels, venue, metres, floors, profile, sample })
    assert.ok(H >= 2.5 && H < 185 && Number.isFinite(storeys))
    for (let j = 1; j < storeys; j++) {
      const { y, h } = upstairs(H, storeys, j)
      assert.ok(y + h <= H - 0.18)
    }
    if (!profile) continue
    const geometry = { pos: [], uv: [], tint: [], indices: [] }
    pitch(
      { batch: () => geometry, datum: 5 },
      points,
      profile,
      levels * 3,
      null,
      null,
      { r: 1, g: 1, b: 1 },
      colour,
    )
    const { pos, uv, tint, indices } = geometry
    // The roof skin is sampled directly, independently of the collider.
    // Side triangles are vertical and have no projected area.
    const patch = roofPatch(count, points, 5 + levels * 3, profile)
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 3,
        b = indices[i + 1] * 3,
        c = indices[i + 2] * 3
      const projected =
        (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) - (pos[c] - pos[a]) * (pos[b + 2] - pos[a + 2])
      if (Math.abs(projected) < 1e-7) continue
      const x = (pos[a] + pos[b] + pos[c]) / 3,
        z = (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3
      const y = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3
      assert(Math.abs(roofHeight(patch, x, z) - y) < 0.0001, 'roof and support disagree at ' + count)
    }
    assert(pos.every(Number.isFinite) && uv.every(Number.isFinite) && tint.every(Number.isFinite))
    assert(pos.length === tint.length && pos.length * 2 === uv.length * 3)
    assert(indices.length && indices.length % 3 === 0 && indices.every((i) => i >= 0 && i * 3 < pos.length))
    triangles += indices.length / 3
    total++
  }
}
assert.equal(count, codes.length)
assert.ok(roofs > 26000)
console.log('Roof geometry checks passed', total, 'profiles and', triangles, 'triangles')
