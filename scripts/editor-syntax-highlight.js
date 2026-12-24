import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { createCssVariablesTheme, createHighlighterCoreSync } from 'shiki/core'
import { createJavaScriptRegexEngine, defaultJavaScriptRegexConstructor } from 'shiki/engine/javascript'
import langTs from '@shikijs/langs/typescript'
import langBash from '@shikijs/langs/shellscript'
import langJson from '@shikijs/langs/json'

// Keep this table and the grammar allowlist in step with DSH's client
// highlighter. The editor and the final DSH message then use the same Shiki
// tokenizer and the same --shiki-* CSS-variable theme.
const LANGS = [langTs, langBash, langJson]

function patchGoGrammar(grammars) {
  const go = grammars.find(grammar => grammar.name === 'go')
  const fields = go?.repository.struct_variables_types_fields
  const patterns = fields?.patterns ?? []
  const rules = patterns.filter(rule => typeof rule.match === 'string' && rule.match.includes('[^"/`\\s]+;?'))
  if (go === undefined || fields === undefined || rules.length !== 1) {
    throw new Error(`dsh-chatlike: expected exactly one Go struct-field rule to patch, found ${rules.length}`)
  }
  const repository = { ...go.repository }
  repository.struct_variables_types_fields = {
    ...fields,
    patterns: patterns.map(rule => rule === rules[0]
      ? { ...rule, match: '(?:(?<=\\{)([^/\\`"]*[^\\s/\\`"])\\s*(?=\\}))' }
      : rule),
  }
  return grammars.map(grammar => grammar === go ? { ...go, repository } : grammar)
}

const PERL_FIND_BEGIN = '(?<=[\\&({|~]|if|unless|^)\\s*((/))'
const PERL_FIND_WORDS = ['if', 'unless', 'split', 'grep', 'and', 'or', 'not', 'return', 'while', 'until']

function patchPerlGrammar(grammars) {
  const perl = grammars.find(grammar => grammar.name === 'perl')
  const rules = perl?.patterns.filter(rule => rule.begin === PERL_FIND_BEGIN) ?? []
  if (perl === undefined || rules.length !== 1) {
    throw new Error(`dsh-chatlike: expected exactly one Perl match rule to patch, found ${rules.length}`)
  }
  const words = PERL_FIND_WORDS.flatMap(word => [`[^\\w$@%&>:-]${word}`, `^${word}`]).join('|')
  const begin = `(?<=[\\&({|~,!=]|=>|^|${words})\\s*((/))`
  const patterns = perl.patterns.map(rule => rule === rules[0] ? { ...rule, begin } : rule)
  return grammars.map(grammar => grammar === perl ? { ...perl, patterns } : grammar)
}

const LAZY_GRAMMARS = new Map([
  ['python', () => import('@shikijs/langs/python')],
  ['ruby', () => import('@shikijs/langs/ruby')],
  ['go', async () => ({ default: patchGoGrammar((await import('@shikijs/langs/go')).default) })],
  ['rust', () => import('@shikijs/langs/rust')],
  ['java', () => import('@shikijs/langs/java')],
  ['c', () => import('@shikijs/langs/c')],
  ['cpp', () => import('@shikijs/langs/cpp')],
  ['csharp', () => import('@shikijs/langs/csharp')],
  ['kotlin', () => import('@shikijs/langs/kotlin')],
  ['swift', () => import('@shikijs/langs/swift')],
  ['php', () => import('@shikijs/langs/php')],
  ['yaml', () => import('@shikijs/langs/yaml')],
  ['toml', () => import('@shikijs/langs/toml')],
  ['ini', () => import('@shikijs/langs/ini')],
  ['markdown', () => import('@shikijs/langs/markdown')],
  ['mdx', () => import('@shikijs/langs/mdx')],
  ['html', () => import('@shikijs/langs/html')],
  ['css', () => import('@shikijs/langs/css')],
  ['scss', () => import('@shikijs/langs/scss')],
  ['less', () => import('@shikijs/langs/less')],
  ['sql', () => import('@shikijs/langs/sql')],
  ['xml', () => import('@shikijs/langs/xml')],
  ['lua', () => import('@shikijs/langs/lua')],
  ['bat', () => import('@shikijs/langs/bat')],
  ['powershell', () => import('@shikijs/langs/powershell')],
  ['fish', () => import('@shikijs/langs/fish')],
  ['dotenv', () => import('@shikijs/langs/dotenv')],
  ['log', () => import('@shikijs/langs/log')],
  ['csv', () => import('@shikijs/langs/csv')],
  ['diff', () => import('@shikijs/langs/diff')],
  ['http', () => import('@shikijs/langs/http')],
  ['rst', () => import('@shikijs/langs/rst')],
  ['latex', () => import('@shikijs/langs/latex')],
  ['bibtex', () => import('@shikijs/langs/bibtex')],
  ['asciidoc', () => import('@shikijs/langs/asciidoc')],
  ['r', () => import('@shikijs/langs/r')],
  ['julia', () => import('@shikijs/langs/julia')],
  ['dart', () => import('@shikijs/langs/dart')],
  ['scala', () => import('@shikijs/langs/scala')],
  ['clojure', () => import('@shikijs/langs/clojure')],
  ['erlang', () => import('@shikijs/langs/erlang')],
  ['elixir', () => import('@shikijs/langs/elixir')],
  ['haskell', () => import('@shikijs/langs/haskell')],
  ['fsharp', () => import('@shikijs/langs/fsharp')],
  ['vb', () => import('@shikijs/langs/vb')],
  ['perl', async () => ({ default: patchPerlGrammar((await import('@shikijs/langs/perl')).default) })],
  ['verilog', () => import('@shikijs/langs/verilog')],
  ['system-verilog', () => import('@shikijs/langs/system-verilog')],
  ['graphql', () => import('@shikijs/langs/graphql')],
  ['proto', () => import('@shikijs/langs/proto')],
  ['hcl', () => import('@shikijs/langs/hcl')],
  ['nix', () => import('@shikijs/langs/nix')],
  ['vue', () => import('@shikijs/langs/vue')],
  ['svelte', () => import('@shikijs/langs/svelte')],
  ['make', () => import('@shikijs/langs/make')],
  ['cmake', () => import('@shikijs/langs/cmake')],
  ['groovy', () => import('@shikijs/langs/groovy')],
])

const LANG_ALIASES = new Map([
  ['typescript', 'typescript'],
  ['ts', 'typescript'],
  ['tsx', 'typescript'],
  ['javascript', 'typescript'],
  ['js', 'typescript'],
  ['jsx', 'typescript'],
  ['shellscript', 'shellscript'],
  ['bash', 'shellscript'],
  ['sh', 'shellscript'],
  ['shell', 'shellscript'],
  ['zsh', 'shellscript'],
  ['json', 'json'],
  ['jsonc', 'json'],
  ['py', 'python'],
  ['python', 'python'],
  ['rb', 'ruby'],
  ['ruby', 'ruby'],
  ['go', 'go'],
  ['rs', 'rust'],
  ['rust', 'rust'],
  ['java', 'java'],
  ['c', 'c'],
  ['cpp', 'cpp'],
  ['cs', 'csharp'],
  ['csharp', 'csharp'],
  ['kotlin', 'kotlin'],
  ['swift', 'swift'],
  ['php', 'php'],
  ['yaml', 'yaml'],
  ['yml', 'yaml'],
  ['toml', 'toml'],
  ['ini', 'ini'],
  ['md', 'markdown'],
  ['markdown', 'markdown'],
  ['mdx', 'mdx'],
  ['html', 'html'],
  ['css', 'css'],
  ['scss', 'scss'],
  ['less', 'less'],
  ['sql', 'sql'],
  ['xml', 'xml'],
  ['lua', 'lua'],
  ['bat', 'bat'],
  ['batch', 'bat'],
  ['powershell', 'powershell'],
  ['ps1', 'powershell'],
  ['ps', 'powershell'],
  ['fish', 'fish'],
  ['properties', 'ini'],
  ['dotenv', 'dotenv'],
  ['env', 'dotenv'],
  ['log', 'log'],
  ['csv', 'csv'],
  ['diff', 'diff'],
  ['patch', 'diff'],
  ['http', 'http'],
  ['rst', 'rst'],
  ['latex', 'latex'],
  ['tex', 'latex'],
  ['bibtex', 'bibtex'],
  ['bib', 'bibtex'],
  ['asciidoc', 'asciidoc'],
  ['adoc', 'asciidoc'],
  ['r', 'r'],
  ['julia', 'julia'],
  ['jl', 'julia'],
  ['dart', 'dart'],
  ['scala', 'scala'],
  ['clojure', 'clojure'],
  ['clj', 'clojure'],
  ['erlang', 'erlang'],
  ['erl', 'erlang'],
  ['elixir', 'elixir'],
  ['ex', 'elixir'],
  ['exs', 'elixir'],
  ['haskell', 'haskell'],
  ['hs', 'haskell'],
  ['fsharp', 'fsharp'],
  ['fs', 'fsharp'],
  ['fsi', 'fsharp'],
  ['fsx', 'fsharp'],
  ['vb', 'vb'],
  ['vbnet', 'vb'],
  ['perl', 'perl'],
  ['pl', 'perl'],
  ['pm', 'perl'],
  ['verilog', 'verilog'],
  ['v', 'verilog'],
  ['system-verilog', 'system-verilog'],
  ['systemverilog', 'system-verilog'],
  ['sv', 'system-verilog'],
  ['svh', 'system-verilog'],
  ['graphql', 'graphql'],
  ['gql', 'graphql'],
  ['proto', 'proto'],
  ['protobuf', 'proto'],
  ['hcl', 'hcl'],
  ['tf', 'hcl'],
  ['tfvars', 'hcl'],
  ['nix', 'nix'],
  ['vue', 'vue'],
  ['svelte', 'svelte'],
  ['make', 'make'],
  ['makefile', 'make'],
  ['mk', 'make'],
  ['cmake', 'cmake'],
  ['groovy', 'groovy'],
  ['gradle', 'groovy'],
])

function grammarForHint(lang) {
  return lang === undefined ? undefined : LANG_ALIASES.get(String(lang).toLowerCase())
}

const cssVariablesTheme = createCssVariablesTheme({
  name: 'css-variables',
  variablePrefix: '--shiki-',
  fontStyle: true,
})

const regexEngine = createJavaScriptRegexEngine({
  forgiving: true,
  regexConstructor: pattern => defaultJavaScriptRegexConstructor(pattern, {
    lazyCompileLength: Number.POSITIVE_INFINITY,
  }),
})

const TOKENIZE_MAX_LINE_LENGTH = 1000
const TOKEN_CACHE_LIMIT = 48

let singleton
let tokenCache = new Map()
let requested = new Set()
const listeners = new Set()

const BOOT_GRAMMAR_WARMUPS = [
  { lang: 'typescript', code: 'const answer: number = 42' },
  { lang: 'shellscript', code: 'printf \'%s\\n\' "$HOME"' },
  { lang: 'json', code: '{"ready":true}' },
]

function createHighlighter() {
  const instance = createHighlighterCoreSync({
    themes: [cssVariablesTheme],
    langs: LANGS,
    engine: regexEngine,
  })
  for (const sample of BOOT_GRAMMAR_WARMUPS) {
    instance.codeToTokens(sample.code, {
      lang: sample.lang,
      theme: 'css-variables',
      tokenizeTimeLimit: 0,
    })
  }
  return instance
}

function highlighter() {
  singleton ??= createHighlighter()
  return singleton
}

function subscribeGrammarLoaded(listener) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function notifyGrammarLoaded() {
  for (const listener of [...listeners]) {
    try { listener() } catch { /* a disposed editor must not block other editors */ }
  }
}

function ensureGrammar(resolved) {
  const instance = highlighter()
  if (instance.getLoadedLanguages().includes(resolved)) return true
  if (requested.has(resolved)) return false
  const load = LAZY_GRAMMARS.get(resolved)
  if (load === undefined) return false
  requested.add(resolved)
  void load().then((module) => {
    try {
      instance.loadLanguageSync(module.default)
      notifyGrammarLoaded()
    } catch {
      requested.delete(resolved)
    }
  }).catch(() => {
    requested.delete(resolved)
  })
  return false
}

const DECORATION_BITS = [[4, 'underline'], [8, 'line-through']]

function styleForToken(token) {
  const styles = []
  if (typeof token.color === 'string' && token.color !== '') styles.push(`color:${token.color}`)
  const bits = token.fontStyle ?? 0
  if ((bits & 1) !== 0) styles.push('font-style:italic')
  if ((bits & 2) !== 0) styles.push('font-weight:bold')
  const decorations = DECORATION_BITS.filter(([bit]) => (bits & bit) !== 0)
  if (decorations.length > 0) {
    styles.push(`text-decoration:${decorations.map(([, value]) => value).join(' ')}`)
  }
  return styles.join(';')
}

function lineSpans(line) {
  const spans = []
  let pendingWhitespace = ''
  for (let index = 0; index < line.length; index += 1) {
    const token = line[index]
    if (/^\s+$/.test(token.content) && index + 1 < line.length) {
      pendingWhitespace += token.content
      continue
    }
    const text = pendingWhitespace + token.content
    pendingWhitespace = ''
    if (text !== '') spans.push({ text, style: styleForToken(token) })
  }
  return spans
}

function tokenizeCode(code, resolved) {
  if (!ensureGrammar(resolved)) return undefined
  const key = `${resolved}\u0000${code}`
  const cached = tokenCache.get(key)
  if (cached !== undefined) {
    tokenCache.delete(key)
    tokenCache.set(key, cached)
    return cached
  }
  const { tokens } = highlighter().codeToTokens(code, {
    lang: resolved,
    theme: 'css-variables',
    tokenizeMaxLineLength: TOKENIZE_MAX_LINE_LENGTH,
  })
  if (tokenCache.size >= TOKEN_CACHE_LIMIT) {
    tokenCache.delete(tokenCache.keys().next().value)
  }
  tokenCache.set(key, tokens)
  return tokens
}

function languageHint(value) {
  const info = String(value ?? '').trim()
  return info === '' ? undefined : /^[\w-]+/.exec(info)?.[0]
}

function buildDecorations(doc) {
  const decorations = []
  doc.descendants((node, pos) => {
    if (node.type.name !== 'codeBlock') return
    const code = node.textContent
    if (code === '') return
    const resolved = grammarForHint(languageHint(node.attrs.language))
    if (resolved === undefined) return
    let tokens
    try {
      tokens = tokenizeCode(code, resolved)
    } catch {
      return
    }
    if (tokens === undefined) return
    const start = pos + 1
    const end = start + node.content.size
    let offset = 0
    for (let lineIndex = 0; lineIndex < tokens.length; lineIndex += 1) {
      const spans = lineSpans(tokens[lineIndex])
      for (const span of spans) {
        const length = span.text.length
        const from = start + offset
        const to = from + length
        if (length > 0 && from >= start && to <= end && span.style !== '') {
          decorations.push(Decoration.inline(from, to, { style: span.style }))
        }
        offset += length
      }
      if (lineIndex + 1 < tokens.length) offset += 1
    }
  })
  return DecorationSet.create(doc, decorations)
}

const codeHighlightKey = new PluginKey('dshCodeHighlight')

export const DshCodeHighlight = Extension.create({
  name: 'dshCodeHighlight',
  addProseMirrorPlugins() {
    return [new Plugin({
      key: codeHighlightKey,
      state: {
        init(_config, state) {
          return buildDecorations(state.doc)
        },
        apply(tr, previous, _oldState, newState) {
          if (!tr.docChanged && !tr.getMeta(codeHighlightKey)) return previous
          return buildDecorations(newState.doc)
        },
      },
      props: {
        decorations(state) {
          return codeHighlightKey.getState(state) ?? DecorationSet.create(state.doc, [])
        },
      },
      view(view) {
        let destroyed = false
        const unsubscribe = subscribeGrammarLoaded(() => {
          if (destroyed) return
          view.dispatch(view.state.tr.setMeta(codeHighlightKey, true).setMeta('addToHistory', false))
        })
        return {
          destroy() {
            destroyed = true
            unsubscribe()
          },
        }
      },
    })]
  },
})
