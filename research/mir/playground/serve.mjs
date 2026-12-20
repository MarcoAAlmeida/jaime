// The playground, on this computer:
//
//   node research/mir/playground/serve.mjs     then http://localhost:8124
//
// Page: this folder. Songs: ../listen/playground/ (see prepare.py).
// Wavesurfer: node_modules.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', flac: 'audio/flac' }
const folders = {
  'songs/': new URL('../listen/playground/', import.meta.url),
  'wavesurfer/': new URL('../../../node_modules/wavesurfer.js/dist/', import.meta.url),
}

createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html'
  const type = types[path.split('.').pop()]
  const prefix = Object.keys(folders).find(p => path.startsWith(p))
  try {
    if (!type) throw new Error('unknown type')
    const body = await readFile(prefix ? new URL(path.slice(prefix.length), folders[prefix]) : new URL('index.html', import.meta.url))
    response.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache' }).end(body)
  }
  catch {
    response.writeHead(404).end()
  }
}).listen(8124, '127.0.0.1', () => console.log('http://localhost:8124'))
