// Writes .wrangler/offline.json: wrangler.jsonc without the bindings that
// have no local version (Workers AI, Vectorize). With them, wrangler asks
// for a Cloudflare login, and without one every other binding fails too.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

const { config, error } = ts.parseConfigFileTextToJson('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf8'))
if (error) throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'))

delete config.$schema
delete config.ai
delete config.vectorize

mkdirSync('.wrangler', { recursive: true })
writeFileSync('.wrangler/offline.json', JSON.stringify(config, null, 2))
