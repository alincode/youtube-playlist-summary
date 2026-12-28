const { test } = require('node:test')
const assert = require('node:assert/strict')
const Format = require('../format')

const format = new Format({
  PLAYLIST_ITEM_KEY: ['publishedAt', 'title', 'description', 'videoId', 'videoUrl'],
})

const snippet = (extra) => ({
  publishedAt: '2021-01-02T10:00:00Z',
  title: 'A title',
  description: 'A description',
  thumbnails: {},
  ...extra,
})

test('builds YouTube URLs', () => {
  assert.equal(format.getVideoUrl('v1'), 'https://www.youtube.com/watch?v=v1')
  assert.equal(format.getPlaylistUrl('PL1'), 'https://www.youtube.com/playlist?list=PL1')
  assert.equal(format.getChannelUrl('UC1'), 'https://www.youtube.com/channel/UC1')
})

test('channel converts the video count to a number', () => {
  assert.deepEqual(format.channel('UC1', 'My Channel', 'desc', '42'), {
    channelId: 'UC1',
    channelTitle: 'My Channel',
    channelUrl: 'https://www.youtube.com/channel/UC1',
    channelDescription: 'desc',
    channelVideoCount: 42,
  })
})

test('playlistItems keeps only the configured keys', async () => {
  const items = [
    {
      snippet: snippet({
        channelId: 'UC1',
        channelTitle: 'My Channel',
        resourceId: { videoId: 'v1' },
      }),
      contentDetails: { videoPublishedAt: '2020-05-06T07:00:00Z' },
    },
  ]
  const result = await format.playlistItems('PL1', 'First', { totalResults: 1 }, items)
  assert.deepEqual(result, {
    channelId: 'UC1',
    channelTitle: 'My Channel',
    channelUrl: 'https://www.youtube.com/channel/UC1',
    playlistId: 'PL1',
    playlistTitle: 'First',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL1',
    total: 1,
    items: [
      {
        publishedAt: '2020-05-06T07:00:00Z',
        title: 'A title',
        description: 'A description',
        videoId: 'v1',
        videoUrl: 'https://www.youtube.com/watch?v=v1',
      },
    ],
  })
})

test('publishedAt is blank when YouTube gives no publish date for the video', async () => {
  const items = [{ snippet: snippet({ resourceId: { videoId: 'v1' } }), contentDetails: { videoId: 'v1' } }]
  const result = await format.playlistItems('PL1', 'First', { totalResults: 1 }, items)
  assert.equal(result.items[0].publishedAt, '')
})

test('playlistItems of an empty playlist has no channel', async () => {
  const result = await format.playlistItems('PL1', 'Empty', { totalResults: 0 }, [])
  assert.equal(result.channelId, null)
  assert.equal(result.total, 0)
  assert.deepEqual(result.items, [])
})

test('playlists adds the playlist ID and URL', () => {
  const channel = format.channel('UC1', 'My Channel', 'desc', '1')
  const result = format.playlists(channel, { totalResults: 1 }, [{ id: 'PL1', snippet: snippet() }])
  assert.equal(result.total, 1)
  assert.deepEqual(result.items, [
    {
      publishedAt: '2021-01-02T10:00:00Z',
      title: 'A title',
      description: 'A description',
      playlistId: 'PL1',
      playlistUrl: 'https://www.youtube.com/playlist?list=PL1',
    },
  ])
})
