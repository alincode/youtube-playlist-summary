const { test, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const { setImmediate } = require('node:timers/promises')
const API = require('../api')

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

test('no more than 5 requests run at the same time, even when some fail', async () => {
  let active = 0
  let highest = 0
  let calls = 0
  globalThis.fetch = async () => {
    const ok = ++calls % 4 !== 0
    highest = Math.max(highest, ++active)
    await setImmediate()
    active--
    return { ok, status: ok ? 200 : 500, json: async () => ({ items: [] }) }
  }
  const api = new API({ GOOGLE_API_KEY: 'k' })

  const results = await Promise.allSettled(Array.from({ length: 20 }, () => api.playlistById('PL1')))

  assert.equal(highest, 5)
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 15)
})
