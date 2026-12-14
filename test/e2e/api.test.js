// End-to-end tests against the real YouTube Data API.
// Needs GOOGLE_API_KEY. Run with `npm run test:e2e`.
const { test, before } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../../index')

const PLAYLIST_ITEM_KEY = ['publishedAt', 'title', 'description', 'videoId', 'videoUrl']
const PLAYLIST_KEY = ['publishedAt', 'title', 'description', 'playlistId', 'playlistUrl']
const PLAYLIST_ID = 'PL6B08BAA57B5C7810'
const CHANNEL_IDS = ['UCQCaS3atWyNHEy5PkDXdpNg', 'UCJi9ZAuo99MqMuJUXiJjpsA']

const keys = (object) => Object.keys(object).sort()

let ps

before(() => {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY is not set.')
  }
  ps = new PlaylistSummary({ GOOGLE_API_KEY: process.env.GOOGLE_API_KEY })
})

test('getPlaylistItems', async () => {
  const result = await ps.getPlaylistItems(PLAYLIST_ID)
  assert.deepEqual(
    keys(result),
    ['channelId', 'channelTitle', 'channelUrl', 'items', 'playlistId', 'playlistTitle', 'playlistUrl', 'total'].sort()
  )
  assert.equal(typeof result.total, 'number')
  assert.ok(result.items.length > 0)
  assert.deepEqual(keys(result.items[0]), [...PLAYLIST_ITEM_KEY].sort())
})

test('getPlaylists', async () => {
  const result = await ps.getPlaylists(CHANNEL_IDS[0])
  assert.deepEqual(
    keys(result),
    ['channelDescription', 'channelId', 'channelTitle', 'channelUrl', 'channelVideoCount', 'items', 'total'].sort()
  )
  assert.equal(typeof result.total, 'number')
  assert.ok(result.items.length > 0)
  assert.deepEqual(keys(result.items[0]), [...PLAYLIST_KEY].sort())
})

for (const channelId of CHANNEL_IDS) {
  test(`getSummary ${channelId}`, async () => {
    const result = await ps.getSummary(channelId)
    assert.deepEqual(
      keys(result),
      ['channelDescription', 'channelId', 'channelTitle', 'channelUrl', 'channelVideoCount', 'items'].sort()
    )
    assert.ok(result.items.length > 0)
    const [playlist] = result.items
    assert.deepEqual(
      keys(playlist),
      ['channelId', 'channelTitle', 'channelUrl', 'items', 'playlistId', 'playlistTitle', 'playlistUrl', 'total'].sort()
    )
    assert.equal(typeof playlist.total, 'number')
    assert.deepEqual(keys(playlist.items[0]), [...PLAYLIST_ITEM_KEY].sort())
  })
}

test('an invalid API key is rejected', async (t) => {
  // GOOGLE_API_KEY in the environment wins over the config, so clear it.
  const saved = process.env.GOOGLE_API_KEY
  delete process.env.GOOGLE_API_KEY
  t.after(() => (process.env.GOOGLE_API_KEY = saved))
  const bad = new PlaylistSummary({ GOOGLE_API_KEY: '123' })
  await assert.rejects(bad.getPlaylistItems('123'), /Request failed with status code 400: API key not valid/)
})

test('an unknown channel ID is rejected', async () => {
  await assert.rejects(ps.getPlaylists('UCthisChannelDoesNotExist0'), /Channel not found: UCthisChannelDoesNotExist0/)
})

test('an unknown playlist ID is rejected', async () => {
  await assert.rejects(
    ps.getPlaylistItems('PLthisPlaylistDoesNotExist'),
    /Request failed with status code 404: .*cannot be found/
  )
})
