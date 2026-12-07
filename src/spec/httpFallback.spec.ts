import { expect } from 'chai'
import express from 'express'
import * as fs from 'fs'
import * as http from 'http'
import * as os from 'os'
import * as path from 'path'
import { createAppFallbackHandler } from '../httpFallback'

describe('createAppFallbackHandler', () => {
  let server: http.Server
  let baseUrl: string
  let tmpDir: string

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mqtt-explorer-fallback-'))
    const indexHtmlPath = path.join(tmpDir, 'index.html')
    fs.writeFileSync(indexHtmlPath, '<html><body>MQTT Explorer</body></html>')

    const app = express()
    app.use(createAppFallbackHandler(indexHtmlPath))
    server = http.createServer(app)
    await new Promise<void>(resolve => {
      server.listen(0, '127.0.0.1', resolve)
    })
    const address = server.address() as { port: number }
    baseUrl = `http://127.0.0.1:${address.port}`
  })

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close(err => (err ? reject(err) : resolve()))
    })
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('serves the entry page for / and /index.html', async () => {
    await Promise.all(
      ['/', '/index.html'].map(async entryPath => {
        const response = await fetch(`${baseUrl}${entryPath}`)
        expect(response.status, entryPath).to.equal(200)
        expect(await response.text()).to.include('MQTT Explorer')
      })
    )
  })

  it('returns 404 for unknown paths instead of the entry page', async () => {
    await Promise.all(
      ['/random-gYhE7-should-404', '/missing.bundle.js', '/api/nope'].map(async unknownPath => {
        const response = await fetch(`${baseUrl}${unknownPath}`)
        expect(response.status, unknownPath).to.equal(404)
        expect(await response.text()).to.not.include('MQTT Explorer')
      })
    )
  })

  it('returns 404 for non-GET requests', async () => {
    const response = await fetch(`${baseUrl}/`, { method: 'POST' })
    expect(response.status).to.equal(404)
  })
})
