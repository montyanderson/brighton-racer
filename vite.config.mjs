import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [
    {
      name: 'brighton-neighbourhoods',
      enforce: 'pre',
      load(id) {
        if (!id.endsWith('/districts.json?raw')) return
        const data = JSON.parse(readFileSync(id.split('?')[0], 'utf8'))
        // Preserve the original indices, used for finishes and architecture.
        const groups = new Map()
        data.buildings.forEach((building, i) => {
          const [x, z] = building[2][0]
          const key = [Math.floor(x / 192), Math.floor(z / 192)].join()
          if (!groups.has(key)) groups.set(key, [])
          groups.get(key).push([i, building])
        })
        data.buildings = []
        data.packed = Array.from(groups, ([key, rows]) => [
          ...key.split(',').map(Number),
          JSON.stringify(rows),
        ])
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
