const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

test('debug output does not contain the API key', () => {
  const script = `
    const PlaylistSummary = require(${JSON.stringify(path.join(__dirname, '..'))})
    new PlaylistSummary({ GOOGLE_API_KEY: 'secret-api-key' })
  `
  const { status, stdout, stderr } = spawnSync(process.execPath, ['-e', script], {
    env: { ...process.env, DEBUG: '*' },
    encoding: 'utf8',
  })
  assert.equal(status, 0)
  assert.doesNotMatch(stdout + stderr, /secret-api-key/)
})
