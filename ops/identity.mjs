// Shared checks for the atlas compiler and the offline release tests.
import assert from 'node:assert/strict'
import { citySurvey, extraSigns } from './shop-survey.mjs'
import { addressKey } from '../src/signPlan.js'
import mall from '../src/retail.json' with { type: 'json' }

export function identityKeys() {
  const keys = new Set()
  for (const { shop, fixture } of [...citySurvey(), ...extraSigns()]) {
    if (!fixture && shop[4]) keys.add(addressKey(shop))
  }
  // The outside arcade uses the same keys as the interior tenants.
  for (const { name } of mall) keys.add('Churchill Square||' + name.trim())
  return keys
}

export function checkSource(source) {
  const url = new URL(source)
  assert.equal(url.protocol, 'https:', 'Use a public HTTPS source')
  assert(!url.username && !url.password && !url.hash, 'Link directly to the public page')
  assert(
    !url.search ||
      (url.host === 'commons.wikimedia.org' && url.pathname === '/' && /^\?curid=\d+$/.test(url.search)),
    'Use a permanent source without tracking or access parameters',
  )
  assert(!/[\u0000-\u001f]|@|%40|\\/.test(source), 'Invalid reference')
}

export function checkStyle(board, ink, icon, kind) {
  assert.match(board, /^[a-f0-9]{6}$/)
  assert.match(ink, /^(?:[a-f0-9]{6})?$/)
  assert.equal(typeof icon, 'boolean')
  assert(['Symbol', 'Wordmark', 'Fascia', 'Operator'].includes(kind), 'Unknown artwork type')
  // A photograph can supply either an emblem or a complete sign.
  if (kind !== 'Fascia') assert.equal(icon, kind !== 'Wordmark', 'Keep the name beside a symbol or operator')
}
