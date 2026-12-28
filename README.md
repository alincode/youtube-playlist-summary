# Youtube Playlist Summary

![GitHub package version](https://img.shields.io/github/package-json/v/alincode/youtube-playlist-summary.svg)
![npm downloads](https://img.shields.io/npm/dt/youtube-playlist-summary.svg)

<p align="center">
it could help you easy to get all playlists informations.
</p>

### Requirements

- Node.js 22 or later
- A YouTube Data API v3 key ([how to get one](https://developers.google.com/youtube/v3/getting-started))

### Install

```
$ npm install youtube-playlist-summary
```

### Usage

```js
const PlaylistSummary = require('youtube-playlist-summary')

const ps = new PlaylistSummary({
  GOOGLE_API_KEY: 'YOUR_GOOGLE_API_KEY', // required
  PLAYLIST_ITEM_KEY: ['publishedAt', 'title', 'description', 'videoId', 'videoUrl'], // optional
})

const CHANNEL_ID = 'UCQCaS3atWyNHEy5PkDXdpNg'
const PLAYLIST_ID = 'PL9f8_QifuTL4CS8-OyA-4WADhkddOnRS4'

const items = await ps.getPlaylistItems(PLAYLIST_ID) // the videos of one playlist
const playlists = await ps.getPlaylists(CHANNEL_ID) // the playlists of one channel
const summary = await ps.getSummary(CHANNEL_ID) // every playlist of a channel, with its videos
```

If the `GOOGLE_API_KEY` environment variable is set, it is used instead of the key in the config. `PLAYLIST_ITEM_KEY` can be set the same way, as a comma-separated list such as `title,videoId`.

### Errors

Every method returns a promise that rejects with an `Error`:

| Case                                  | `error.message`                                                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No API key                            | `missing required YouTube API key`                                                                                                                                     |
| Unknown playlist ID with no videos    | `Playlist not found: <playlistId>`                                                                                                                                     |
| Unknown channel ID                    | `Channel not found: <channelId>`                                                                                                                                       |
| The YouTube API answers with an error | `Request failed with status code <status>: <message from YouTube>`, for example `Request failed with status code 400: API key not valid. Please pass a valid API key.` |

### Development

```
$ npm test          # offline unit tests
$ npm run test:e2e  # tests against the real API, needs GOOGLE_API_KEY
$ npm run lint      # ESLint and Prettier
$ npm run format    # fix formatting
```

### Release

Create a GitHub release. The `Publish` workflow then runs the tests and publishes the package to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers).

### Changelog

#### Unreleased

- Fixed: `publishedAt` of a playlist video is now the date the video was published, not the date it was added to the playlist. It is an empty string when YouTube gives no date, for example for a private or deleted video.

#### 3.0.1

- The API key is no longer written to the debug log.
- `new PlaylistSummary()` works without a config when `GOOGLE_API_KEY` is set.
- The `PLAYLIST_ITEM_KEY` environment variable is read as a comma-separated list.
- An empty playlist now reports its channel instead of `null`.
- `getSummary()` looks the channel up only once.
- At most 5 requests to the YouTube API run at the same time.

#### 3.0.0

- **Breaking:** needs Node.js 22 or later.
- **Breaking:** error messages changed (see [Errors](#errors)).
- `getPlaylists()` and `getSummary()` now return every playlist of a channel, not only the first 50.
- Dependencies: `axios` and `ramda` replaced with the built-in `fetch`.

## License

MIT © [alincode](https://github.com/alincode/youtube-playlist-summary)
