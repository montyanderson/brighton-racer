import { mobile, safe } from './device.js'
import { createSignLibrary } from './signCache.js'
import catalogue from './shopIdentities.json'

// Vite resolves these to local, fingerprinted URLs. The browser only requests
// artwork that a visible sign, venue or directory entry has asked to paint.
const urls = import.meta.glob('./signs/*.png', { eager: true, query: '?url&no-inline', import: 'default' })
export const { shopMark, whenReady, libraryState } = createSignLibrary({ catalogue, urls, mobile, safe })
