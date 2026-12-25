const { test } = require('node:test')
const assert = require('node:assert/strict')
const PlaylistSummary = require('../index')

test('PLAYLIST_ITEM_KEY from the environment is a comma-separated list', () => {
  process.env.PLAYLIST_ITEM_KEY = 'title, description'
  const ps = new PlaylistSummary({ GOOGLE_API_KEY: 'k' })
  const [item] = ps.format.pickPlaylistItems([
    { snippet: { title: 't', description: 'd', resourceId: { videoId: 'v' } } },
  ])
  assert.equal(item.title, 't')
  assert.equal(item.description, 'd')
})
