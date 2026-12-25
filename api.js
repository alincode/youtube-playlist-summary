const debug = require('debug')('yps.api')
const API_URL_BASE = 'https://www.googleapis.com/youtube/v3/'
const maxResults = 50
const MAX_CONCURRENT_REQUESTS = 5

let activeRequests = 0
const waitingRequests = []

async function withRequestSlot(task) {
  while (activeRequests >= MAX_CONCURRENT_REQUESTS) await new Promise((resolve) => waitingRequests.push(resolve))
  activeRequests++
  try {
    return await task()
  } finally {
    activeRequests--
    waitingRequests.shift()?.()
  }
}

function get(url, params) {
  return withRequestSlot(() => request(url, params))
}

async function request(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`)
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const reason = body.error?.message?.replace(/<[^>]+>/g, '')
    throw new Error(`Request failed with status code ${response.status}${reason ? `: ${reason}` : ''}`)
  }
  return response.json()
}

class API {
  constructor(config) {
    this.config = config
    this.resetToDefault = (params) => ({
      ...params,
      part: 'snippet,contentDetails',
      maxResults,
      key: this.config.GOOGLE_API_KEY,
    })

    this.resetToChannelDefault = (params) => ({
      ...params,
      part: 'snippet, statistics',
      maxResults,
      key: this.config.GOOGLE_API_KEY,
    })

    debug('config: ', this.config)
  }

  async channel(channelId) {
    let params = this.resetToChannelDefault({ id: channelId })
    let data = await get(`${API_URL_BASE}channels`, params)
    return data
  }

  async playlistById(playlistId) {
    let params = this.resetToDefault({ id: playlistId })
    const data = await get(`${API_URL_BASE}playlists`, params)
    return data
  }

  async playlistByChannelId(channelId) {
    let params = this.resetToDefault({ channelId })
    let data = await get(`${API_URL_BASE}playlists`, params)
    let { nextPageToken } = data
    while (nextPageToken) {
      debug('nextPageToken:', nextPageToken)
      let result = await get(`${API_URL_BASE}playlists`, this.resetToDefault({ channelId, pageToken: nextPageToken }))
      data.items = data.items.concat(result.items)
      nextPageToken = result.nextPageToken
    }
    return data
  }

  async playlistItems(playlistId) {
    let params = this.resetToDefault({ playlistId })
    let data = await get(`${API_URL_BASE}playlistItems`, params)
    let { nextPageToken } = data
    while (nextPageToken) {
      debug('nextPageToken:', nextPageToken)
      let result = await this.playlistItemsNextPage(playlistId, nextPageToken)
      data.items = data.items.concat(result.items)
      nextPageToken = result.nextPageToken
    }
    return data
  }

  async playlistItemsNextPage(playlistId, pageToken) {
    let params = this.resetToDefault({ playlistId, pageToken: pageToken })
    let data = await get(`${API_URL_BASE}playlistItems`, params)
    let { nextPageToken } = data
    return {
      items: data.items,
      nextPageToken,
    }
  }
}

module.exports = API
