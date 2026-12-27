const { test } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../index')

test('can be created without a config when GOOGLE_API_KEY is set', () => {
  process.env.GOOGLE_API_KEY = 'from-env'
  delete process.env.PLAYLIST_ITEM_KEY
  assert.equal(new PlaylistSummary().config.GOOGLE_API_KEY, 'from-env')
})

test('without a config or GOOGLE_API_KEY reports the missing key', () => {
  delete process.env.GOOGLE_API_KEY
  assert.throws(() => new PlaylistSummary(), /missing required YouTube API key/)
})
