import { build } from 'esbuild'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = path.join(root, 'client.js')
const begin = '/* dsh-chatlike share runtime begin */\n'
const end = '/* dsh-chatlike share runtime end */\n'
const anchor = 'window.__ModuleLoader__.load({'
let client = await fs.readFile(clientPath, 'utf8')
if (client.includes(begin)) {
  const at = client.indexOf(begin)
  const finish = client.indexOf(end, at)
  if (finish < 0) throw new Error('client.js has a share runtime start marker but no end marker')
  client = client.slice(0, at) + client.slice(finish + end.length)
}
if (!client.includes(anchor)) throw new Error('client.js has no module-loader entry')
if (!client.includes('/* dsh-chatlike tiptap runtime end */')) {
  throw new Error('client.js has no Tiptap runtime; build the editor runtime first')
}

const result = await build({
  entryPoints: [path.join(root, 'scripts', 'share-runtime-entry.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: '__DshChatlikeShareImageRuntime',
  platform: 'browser',
  target: ['chrome120'],
  legalComments: 'none',
  charset: 'utf8',
  write: false,
})
const runtime = result.outputFiles[0].text.trim().replace(/[ \t]+$/gm, '')
const at = client.indexOf(anchor)
await fs.writeFile(clientPath, `${client.slice(0, at)}${begin}${runtime}\n${end}${client.slice(at)}`, 'utf8')
console.log(`embedded share image runtime: ${runtime.length} bytes`)
