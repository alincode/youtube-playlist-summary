const { test, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const API = require('../api')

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
  const data = await new API({ GOOGLE_API_KEY: 'k' }).channel('UC1')
  assert.deepEqual(data, { items: ['c'] })
  assert.equal(urls[0].origin + urls[0].pathname, 'https://www.googleapis.com/youtube/v3/channels')
  assert.deepEqual(Object.fromEntries(urls[0].searchParams), {
    id: 'UC1',
    part: 'snippet, statistics',
    maxResults: '50',
    key: 'k',
  })
})

test('playlistItems() follows nextPageToken and joins the pages', async () => {
  const urls = mockFetch({ body: { items: [1, 2], nextPageToken: 'T2' } }, { body: { items: [3] } })
  const data = await new API({ GOOGLE_API_KEY: 'k' }).playlistItems('PL1')
  assert.deepEqual(data.items, [1, 2, 3])
  assert.equal(urls.length, 2)
  assert.equal(urls[1].searchParams.get('pageToken'), 'T2')
  assert.equal(urls[1].searchParams.get('playlistId'), 'PL1')
})

test('a non-2xx response rejects with the status code', async () => {
  mockFetch({ status: 400 })
  await assert.rejects(new API({ GOOGLE_API_KEY: 'k' }).playlistById('x'), {
    message: 'Request failed with status code 400',
  })
})

test('playlistByChannelId() follows nextPageToken and joins the pages', async () => {
  const urls = mockFetch({ body: { items: [1, 2], nextPageToken: 'T2' } }, { body: { items: [3] } })
  const data = await new API({ GOOGLE_API_KEY: 'k' }).playlistByChannelId('UC1')
  assert.deepEqual(data.items, [1, 2, 3])
  assert.equal(urls.length, 2)
  assert.equal(urls[1].pathname, '/youtube/v3/playlists')
  assert.equal(urls[1].searchParams.get('pageToken'), 'T2')
  assert.equal(urls[1].searchParams.get('channelId'), 'UC1')
})
