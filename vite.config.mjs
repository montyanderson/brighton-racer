import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { districtSize, remoteBounds } from './src/cityGrid.js'
export default defineConfig({
  plugins: [
    {
      name: 'brighton-release-assets',
      apply: 'build',
      // Keep the list inert. Only a failed startup needs to probe it.
      transformIndexHtml: {
        order: 'post',
        handler(_, { bundle }) {
          // Missing traffic models can be rebuilt in the browser. Recovery
          // should only block on the modules needed to start the game.
          const files = Object.keys(bundle).filter(
            (p) => /^assets\/[\w-]+\.(js|css)$/.test(p) && !p.startsWith('assets/trafficShells-'),
          )
          return [
            {
              tag: 'meta',
              attrs: {
                name: 'game-bundle',
                content: files
                  .sort()
                  .map((p) => '/' + p)
                  .join(' '),
              },
              injectTo: 'head',
            },
          ]
        },
      },
    },
    {
      name: 'brighton-neighbourhoods',
      enforce: 'pre',
      load(id) {
        // The survey pipeline fuses old planting records into the new
        // compact layer. Keep original inputs available for regeneration.
        if (id.endsWith('/places.json?raw')) {
          const rows = JSON.parse(readFileSync(id.split('?')[0], 'utf8'))
          return 'export default ' + JSON.stringify(JSON.stringify(rows.filter((r) => r[0] !== 'copse')))
        }
        if (id.endsWith('/brighton.json')) {
          const data = JSON.parse(readFileSync(id, 'utf8'))
          data.trees = []
          return JSON.stringify(data)
        }
        if (!id.endsWith('/districts.json?raw')) return
        const data = JSON.parse(readFileSync(id.split('?')[0], 'utf8'))
        // Preserve the original indices, used for finishes and architecture.
        const groups = new Map()
        data.buildings.forEach((building, i) => {
          const [x, z] = building[2][0]
          const key = [Math.floor(x / districtSize), Math.floor(z / districtSize)].join()
          if (!groups.has(key)) groups.set(key, [])
          groups.get(key).push([i, building])
        })
        data.buildings = []
        data.trees = []
        data.packed = Array.from(groups, ([key, rows]) => {
          const [i, j] = key.split(',').map(Number)
          const bounds = remoteBounds(i, j, rows)
          const record = [i, j, JSON.stringify(rows)]
          if (bounds) record.push(bounds)
          return record
        })
        return 'export default ' + JSON.stringify(JSON.stringify(data))
      },
    },
  ],
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 12000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/terrain.json')) return 'relief'
          if (id.includes('/places.json')) return 'outdoors'
          if (id.includes('/districts.json')) return 'districts'
          if (id.endsWith('/brighton.json')) return 'centre'
          if (id.includes('/node_modules/three/')) return 'graphics'
        },
      },
    },
  },
})
