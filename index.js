const API = require('./api')
const Format = require('./format')

const DEFAULT_PLAYLIST_ITEM_KEY = ['publishedAt', 'title', 'description', 'videoId', 'videoUrl']

function parseKeys(list) {
  return list && list.split(',').map((key) => key.trim())
}

class PlaylistSummary {
  constructor(config = {}) {
    this.config = {}
    if (config) {
      this.config.GOOGLE_API_KEY = config.GOOGLE_API_KEY
      this.config.PLAYLIST_ITEM_KEY = config.PLAYLIST_ITEM_KEY
    }
    if (process.env.GOOGLE_API_KEY) this.config.GOOGLE_API_KEY = process.env.GOOGLE_API_KEY
    if (!this.config.GOOGLE_API_KEY) throw new Error('missing required YouTube API key')
    this.config.PLAYLIST_ITEM_KEY =
      parseKeys(process.env.PLAYLIST_ITEM_KEY) || this.config.PLAYLIST_ITEM_KEY || DEFAULT_PLAYLIST_ITEM_KEY
    this.api = new API(this.config)
    this.format = new Format(this.config)
  }

  async getPlaylistSnippet(playlistId) {
    const { items } = await this.api.playlistById(playlistId)
    if (items.length === 0) throw new Error(`Playlist not found: ${playlistId}`)
    return items[0].snippet
  }

  async getChannel(channelId) {
    let { items = [] } = await this.api.channel(channelId)
    if (items.length === 0) throw new Error(`Channel not found: ${channelId}`)
    let result = this.format.channel(
      channelId,
      items[0].snippet.title,
      items[0].snippet.description,
      items[0].statistics.videoCount
    )
    return result
  }

  // public
  async getPlaylistItems(playlistId, playlistTitle) {
    let { pageInfo, items } = await this.api.playlistItems(playlistId)
    let title = playlistTitle
    let owner = items[0]?.snippet
    if (!title || !owner) {
      const playlist = await this.getPlaylistSnippet(playlistId)
      title ||= playlist.title
      owner ||= playlist
    }
    const result = await this.format.playlistItems(playlistId, title, pageInfo, items, owner)
    return result
  }

  // public
  async getPlaylists(channelId) {
    let channel = await this.getChannel(channelId)
    let { pageInfo, items } = await this.api.playlistByChannelId(channelId)
    let result = this.format.playlists(channel, pageInfo, items)
    return result
  }

  // public
  async getSummary(channelId) {
    let playlists = await this.getPlaylists(channelId)
    let promises = []

    for (let item of playlists.items) {
      const promise = this.getPlaylistItems(item.playlistId, item.title, item.playlistUrl)
      promises.push(promise)
    }

    let result = {}

    await Promise.all(promises).then(function (newPlaylists) {
      let Filterable = (item) => item.total != 0
      result.items = newPlaylists.filter(Filterable)
    })
    let channel = await this.getChannel(channelId)
    result = { ...channel, ...result }
    return result
  }
}

module.exports = PlaylistSummary
