const { test, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../index')

beforeEach(() => {
  delete process.env.GOOGLE_API_KEY
})

test('requires an API key', () => {
  assert.throws(() => new PlaylistSummary({}), /missing required YouTube API key/)
})

test('reads the API key from GOOGLE_API_KEY', () => {
  process.env.GOOGLE_API_KEY = 'from-env'
  const ps = new PlaylistSummary({})
  assert.equal(ps.config.GOOGLE_API_KEY, 'from-env')
})

test('uses the default item keys', () => {
  const ps = new PlaylistSummary({ GOOGLE_API_KEY: 'k' })
  assert.deepEqual(ps.config.PLAYLIST_ITEM_KEY, ['publishedAt', 'title', 'description', 'videoId', 'videoUrl'])
})

test('an unknown channel ID rejects with "Channel not found"', async (t) => {
  const ps = new PlaylistSummary({ GOOGLE_API_KEY: 'test-api-key' })
  t.mock.method(ps.api, 'channel', async () => ({ pageInfo: { totalResults: 0 } }))
  await assert.rejects(ps.getPlaylists('unknown-channel-id'), { message: 'Channel not found: unknown-channel-id' })
})
