// Resolve both imports through Vite together. After a hot update, a direct
// unversioned import of the cache can point at a different module instance.
export { signPage } from '../src/frontage.js'
export { libraryState, shopMark } from '../src/signLibrary.js'
