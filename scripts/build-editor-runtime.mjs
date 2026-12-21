import { build } from 'esbuild'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = path.join(root, 'client.js')
const begin = '/* dsh-chatlike tiptap runtime begin */\n'
const end = '/* dsh-chatlike tiptap runtime end */\n'
const current = await fs.readFile(clientPath, 'utf8')
let client = current
// Remove every embedded runtime copy. A leftover copy would shadow the new
// runtime because the last top-level `var` assignment wins.
while (client.includes(begin)) {
  const at = client.indexOf(begin)
  const atEnd = client.indexOf(end, at + begin.length)
  if (atEnd < 0) throw new Error('client.js has a vendor runtime start marker but no end marker')
  client = client.slice(0, at) + client.slice(atEnd + end.length)
}
client = client.replace(/^\uFEFF/, '')

const result = await build({
  entryPoints: [path.join(root, 'scripts', 'editor-runtime-entry.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: '__DshChatlikeTiptap',
  platform: 'browser',
  target: ['chrome120'],
  legalComments: 'none',
  charset: 'utf8',
  write: false,
})
// esbuild preserves trailing spaces inside Tiptap's own Markdown-renderer
// template strings ("  \n" marks a hard break). We never call that renderer
// (editorHtmlToMarkdown handles Markdown for this plugin), and those two spaces
// otherwise trip git diff --check on the generated vendor line.
const runtime = result.outputFiles[0].text.trim().replace(/[ \t]+$/gm, '')
await fs.writeFile(clientPath, `${begin}${runtime}\n${end}${client}`, 'utf8')
console.log(`embedded Tiptap runtime: ${runtime.length} bytes`)
