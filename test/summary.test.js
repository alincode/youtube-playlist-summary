const { test } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../index')

test('getSummary() looks the channel up once', async (t) => {
  const ps = new PlaylistSummary({ GOOGLE_API_KEY: 'k' })
  const snippet = { title: 'My Channel', description: 'desc' }
  const channel = t.mock.method(ps.api, 'channel', async () => ({
    items: [{ snippet, statistics: { videoCount: '1' } }],
  }))
  t.mock.method(ps.api, 'playlistByChannelId', async () => ({ pageInfo: { totalResults: 0 }, items: [] }))

  assert.deepEqual(await ps.getSummary('UC1'), {
    channelId: 'UC1',
    channelTitle: 'My Channel',
    channelUrl: 'https://www.youtube.com/channel/UC1',
    channelDescription: 'desc',
    channelVideoCount: 1,
    items: [],
  })
  assert.equal(channel.mock.callCount(), 1)
})
