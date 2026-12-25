const { test } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../index')

test('an empty playlist still reports its channel', async (t) => {
  const ps = new PlaylistSummary({ GOOGLE_API_KEY: 'k' })
  t.mock.method(ps.api, 'playlistItems', async () => ({ pageInfo: { totalResults: 0 }, items: [] }))
  const snippet = { title: 'Empty', channelId: 'UC1', channelTitle: 'My Channel' }
  t.mock.method(ps.api, 'playlistById', async () => ({ items: [{ snippet }] }))

  for (const title of [undefined, 'Empty']) {
    const result = await ps.getPlaylistItems('PL1', title)
    assert.equal(result.channelId, 'UC1')
    assert.equal(result.channelTitle, 'My Channel')
    assert.equal(result.channelUrl, 'https://www.youtube.com/channel/UC1')
    assert.equal(result.playlistTitle, 'Empty')
  }
})
