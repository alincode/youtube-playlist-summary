const { test, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const API = require('../api')

const API_KEY = 'test-api-key'
const CHANNEL_ID = 'test-channel-id'
const PLAYLIST_ID = 'test-playlist-id'
const PAGE_2_TOKEN = 'token-for-page-2'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

// Replace fetch with one that records each URL and answers with the given pages in order.
function mockFetch(...pages) {
  const urls = []
  globalThis.fetch = async (url) => {
    urls.push(new URL(url))
    const { status = 200, body = {} } = pages.shift()
    return { ok: status >= 200 && status < 300, status, json: async () => body }
  }
  return urls
}

test('channel() calls the channels endpoint with the key and parts', async () => {
  const urls = mockFetch({ body: { items: ['c'] } })
  const data = await new API({ GOOGLE_API_KEY: API_KEY }).channel(CHANNEL_ID)
  assert.deepEqual(data, { items: ['c'] })
  assert.equal(urls[0].origin + urls[0].pathname, 'https://www.googleapis.com/youtube/v3/channels')
  assert.deepEqual(Object.fromEntries(urls[0].searchParams), {
    id: CHANNEL_ID,
    part: 'snippet, statistics',
    maxResults: '50',
    key: API_KEY,
  })
})

test('playlistItems() follows nextPageToken and joins the pages', async () => {
  const urls = mockFetch({ body: { items: [1, 2], nextPageToken: PAGE_2_TOKEN } }, { body: { items: [3] } })
  const data = await new API({ GOOGLE_API_KEY: API_KEY }).playlistItems(PLAYLIST_ID)
  assert.deepEqual(data.items, [1, 2, 3])
  assert.equal(urls.length, 2)
  assert.equal(urls[1].searchParams.get('pageToken'), PAGE_2_TOKEN)
  assert.equal(urls[1].searchParams.get('playlistId'), PLAYLIST_ID)
})

test('a non-2xx response rejects with the status code', async () => {
  mockFetch({ status: 400 })
  await assert.rejects(new API({ GOOGLE_API_KEY: API_KEY }).playlistById(PLAYLIST_ID), {
    message: 'Request failed with status code 400',
  })
})

test('playlistByChannelId() follows nextPageToken and joins the pages', async () => {
  const urls = mockFetch({ body: { items: [1, 2], nextPageToken: PAGE_2_TOKEN } }, { body: { items: [3] } })
  const data = await new API({ GOOGLE_API_KEY: API_KEY }).playlistByChannelId(CHANNEL_ID)
  assert.deepEqual(data.items, [1, 2, 3])
  assert.equal(urls.length, 2)
  assert.equal(urls[1].pathname, '/youtube/v3/playlists')
  assert.equal(urls[1].searchParams.get('pageToken'), PAGE_2_TOKEN)
  assert.equal(urls[1].searchParams.get('channelId'), CHANNEL_ID)
})
