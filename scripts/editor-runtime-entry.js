import {
  Editor, Extension, InputRule, Node, createNodeFromContent, getHTMLFromFragment, getMarkRange, mergeAttributes,
} from '@tiptap/core'
import { Plugin, PluginKey, Selection } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import Document from '@tiptap/extension-document'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Image } from '@tiptap/extension-image'
import { TaskList } from '@tiptap/extension-task-list'
import { TaskItem } from '@tiptap/extension-task-item'
import { Mathematics } from '@tiptap/extension-mathematics'
import { Footnote, FootnoteReference, Footnotes } from 'tiptap-footnotes'
import { DshCodeHighlight } from './editor-syntax-highlight.js'

// DSH stores the Markdown fence language in data-dshcl-lang. Tiptap's stock
// CodeBlock parses a language-* class only and must not drop this attribute on
// round-trip, so make its built-in language attribute render both forms.
const DshCodeBlock = CodeBlock.extend({
  addOptions() {
    return {
      ...this.parent?.(),
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
    }
  },
  addAttributes() {
    const attributes = this.parent?.() ?? {}
    return {
      ...attributes,
      language: {
        ...attributes.language,
        rendered: true,
        parseHTML: element => element.getAttribute('data-dshcl-lang') ?? null,
        renderHTML: attributes => attributes.language
          ? { 'data-dshcl-lang': attributes.language }
          : {},
      },
    }
  },
  // Use DSH's native CodeBlock presentation: a fence info string is the
  // language/title in a top banner, with the same copy action. DSH's native
  // CodeBlock is a private React module in its Client bundle, so reproduce its
  // DOM/CSS contract in a vanilla Tiptap NodeView. The contentDOM remains the
  // inner <code>: typing, undo, input rules and fenced-code serialization keep
  // using Tiptap's standard code-block document model.
  addNodeView() {
    return ({ node }) => {
      const document = globalThis.document
      const root = document.createElement('div')
      root.className = 'dshcl-code-block'

      const banner = document.createElement('div')
      banner.className = 'dshcl-code-banner'
      banner.setAttribute('data-code-block-banner', '')
      banner.contentEditable = 'false'
      const language = document.createElement('div')
      language.className = 'dshcl-code-language'
      language.setAttribute('data-text-interaction-exclude', '')
      const actions = document.createElement('div')
      actions.className = 'dshcl-code-actions'
      const copy = document.createElement('button')
      copy.type = 'button'
      copy.className = 'dshcl-code-copy'
      actions.appendChild(copy)
      banner.append(language, actions)

      const pre = document.createElement('pre')
      pre.className = 'dshcl-code-pre'
      pre.tabIndex = 0
      const code = document.createElement('code')
      pre.appendChild(code)
      root.append(banner, pre)

      let copied = false
      let copyTimer = null
      let destroyed = false
      const setCopyLabel = () => {
        copy.textContent = copied ? this.options.copiedLabel : this.options.copyLabel
      }
      const setLanguage = currentNode => {
        const info = String(currentNode.attrs.language ?? '').trim()
        language.textContent = info === '' ? '' : info.split(/[ \t]+/)[0]
      }
      setCopyLabel()
      setLanguage(node)

      const writeClipboard = text => {
        const clipboard = globalThis.navigator?.clipboard
        if (clipboard?.writeText) return clipboard.writeText(text).then(() => true, () => false)
        try {
          const area = document.createElement('textarea')
          area.value = text
          area.style.position = 'fixed'
          area.style.opacity = '0'
          document.body.appendChild(area)
          area.select()
          const ok = document.execCommand('copy')
          area.remove()
          return Promise.resolve(ok)
        } catch {
          return Promise.resolve(false)
        }
      }
      const onCopy = () => {
        if (copied) return
        void writeClipboard(code.textContent ?? '').then(ok => {
          if (!ok || destroyed) return
          copied = true
          setCopyLabel()
          copyTimer = globalThis.setTimeout(() => {
            copied = false
            setCopyLabel()
            copyTimer = null
          }, 1000)
        })
      }
      const stopBannerPointer = event => { event.preventDefault(); event.stopPropagation() }
      copy.addEventListener('mousedown', stopBannerPointer)
      copy.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); onCopy() })

      return {
        dom: root,
        contentDOM: code,
        update(updatedNode) {
          if (updatedNode.type !== node.type) return false
          setLanguage(updatedNode)
          return true
        },
        stopEvent(event) {
          return banner.contains(event.target)
        },
        destroy() {
          destroyed = true
          if (copyTimer !== null) globalThis.clearTimeout(copyTimer)
        },
      }
    }
  },
})

// Assistant pictures live in DSH as attachment-backed image blocks. Tiptap's
// block image node gives them a cursor position in the editable document, and
// an extra attachment id lets preview URLs be resolved from DSH rather than
// persisting a blob URL in Markdown.
const DshImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      attachmentId: {
        default: null,
        parseHTML: element => element.getAttribute('data-dshcl-attachment-id') ?? null,
        renderHTML: attributes => attributes.attachmentId
          ? { 'data-dshcl-attachment-id': attributes.attachmentId }
          : {},
      },
      imageText: {
        default: '',
        parseHTML: element => element.getAttribute('data-dshcl-image-text') ?? '',
        renderHTML: attributes => attributes.imageText
          ? { 'data-dshcl-image-text': attributes.imageText }
          : {},
      },
    }
  },
})

// Unsupported Markdown is kept verbatim instead of forcing the whole message
// into source mode. It is a normal editable text block (code prevents marks
// and input-rule formatting) whose source is serialized back unchanged.
const DshRawMarkdown = Node.create({
  name: 'dshRawMarkdown',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  defining: true,
  parseHTML() {
    return [{ tag: 'div[data-dshcl-raw-markdown]', preserveWhitespace: 'full' }]
  },
  addKeyboardShortcuts() {
    return {
      ArrowUp: ({ editor }) => {
        const { selection } = editor.state
        const { $from, empty } = selection
        if (!empty || $from.parent.type !== this.type || $from.parentOffset !== 0) return false
        const before = $from.before()
        if (before > 0) return false
        return editor.commands.insertDefaultBlock({ pos: before })
      },
      ArrowDown: ({ editor }) => {
        const { state } = editor
        const { selection, doc } = state
        const { $from, empty } = selection
        if (!empty || $from.parent.type !== this.type) return false
        if ($from.parentOffset !== $from.parent.nodeSize - 2) return false
        const after = $from.after()
        if (after === undefined) return false
        if (doc.nodeAt(after)) {
          return editor.commands.command(({ tr }) => {
            tr.setSelection(Selection.near(doc.resolve(after)))
            return true
          })
        }
        return editor.commands.exitCode()
      },
    }
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-dshcl-raw-markdown': '1',
        class: 'dshcl-raw-markdown',
      }),
      0,
    ]
  },
})

// Markdown source mode is the same editor surface with only the source text
// rendered. A dedicated block node lets the client switch between rich and
// source documents without mounting a separate textarea or window.
const DshSourceMarkdown = DshRawMarkdown.extend({
  name: 'dshSourceMarkdown',
  addKeyboardShortcuts() {
    return {}
  },
  parseHTML() {
    return [{ tag: 'div[data-dshcl-source-markdown]', preserveWhitespace: 'full' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-dshcl-source-markdown': '1',
        class: 'dshcl-source-markdown',
      }),
      0,
    ]
  },
})

// Notes live at the end of the document and must use the same last-child
// position as DSH's native GFM rendering. Keep the Tiptap node model for
// editing, but show DSH's semantic footnote section while the editor is open.
const DshFootnotes = Footnotes.extend({
  addOptions() {
    return {
      ...this.parent?.(),
      footnoteLabel: 'Footnotes',
    }
  },
  addNodeView() {
    const label = this.options.footnoteLabel ?? 'Footnotes'
    return () => {
      const document = globalThis.document
      const section = document.createElement('section')
      section.setAttribute('data-footnotes', '')
      section.className = 'footnotes'
      const heading = document.createElement('h2')
      heading.id = 'footnote-label'
      heading.className = 'sr-only'
      heading.setAttribute('contenteditable', 'false')
      heading.textContent = label
      const list = document.createElement('ol')
      section.append(heading, list)
      return { dom: section, contentDOM: list }
    }
  },
})

// DSH renders footnote references as a bare superscript. The data attribute is
// invisible and keeps our Markdown conversion separate from the visual DOM.
const DshFootnoteReference = FootnoteReference.extend({
  addAttributes() {
    return {
      'data-id': {
        default: null,
        // Tiptap coerces numeric-looking attributes to numbers by default.
        // Footnote ids are labels, so keep them as strings; sync compares
        // them with reference ids and would otherwise drop the definition.
        parseHTML: element => element.getAttribute('data-dshcl-footnote-ref')
          ?? element.getAttribute('data-id'),
      },
      referenceNumber: {
        default: null,
        rendered: false,
      },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'sup[data-dshcl-footnote-ref]',
        priority: 1000,
        getAttrs: element => {
          const id = element.getAttribute('data-dshcl-footnote-ref')
          if (id === null || id === '') return false
          return {
            'data-id': id,
            referenceNumber: element.textContent?.trim() || null,
          }
        },
      },
      {
        tag: 'sup',
        priority: 900,
        getAttrs: element => {
          const anchor = element.querySelector('a.footnote-ref:first-child')
          if (anchor === null) return false
          return {
            'data-id': anchor.getAttribute('data-id'),
            referenceNumber: anchor.getAttribute('data-reference-number') ?? anchor.textContent,
          }
        },
      },
    ]
  },
  renderHTML({ node, HTMLAttributes }) {
    const id = typeof node.attrs['data-id'] === 'string' ? node.attrs['data-id'] : ''
    const number = node.attrs.referenceNumber
    return [
      'sup',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-dshcl-footnote-ref': id,
      }),
      number === null || number === undefined ? '' : String(number),
    ]
  },
  renderText({ node }) {
    const id = node.attrs['data-id']
    return typeof id === 'string' && id !== '' ? `[^${id}]` : ''
  },
  addInputRules() {
    return [
      new InputRule({
        find: /\[\^([^\]\n]+)\]$/,
        handler: ({ state, range, match, chain }) => {
          const id = match[1].trim()
          if (id === '') return
          let hasImage = false
          let resolvedId = id
          const key = id.toUpperCase()
          state.doc.descendants(node => {
            if (node.type.name === 'image') {
              hasImage = true
              return false
            }
            if (node.type.name === 'footnote') {
              const existing = node.attrs['data-id']
              if (resolvedId === id && typeof existing === 'string'
                && existing.toUpperCase() === key) resolvedId = existing
            }
            return true
          })
          if (hasImage) return
          const selection = state.selection
          if (selection.$from.marks().some(mark => mark.type.name === 'code')) return
          for (let depth = selection.$from.depth; depth >= 0; depth -= 1) {
            const type = selection.$from.node(depth).type.name
            if (type === 'codeBlock' || type === 'dshRawMarkdown' || type === 'dshSourceMarkdown') return
          }
          chain().insertContentAt(range, {
            type: this.name,
            attrs: { 'data-id': resolvedId },
          }).run()
        },
      }),
    ]
  },
})

const DshDocument = Document.extend({
  content: 'block+ footnotes?',
})

const DshFootnote = Footnote.extend({
  addAttributes() {
    return {
      id: { default: null },
      'data-id': {
        default: null,
        parseHTML: element => element.getAttribute('data-id'),
      },
    }
  },
}).configure({
  content: 'block+',
})

function dshFootnoteBackrefsDom(count, leadingSpace) {
  const document = globalThis.document
  const span = document.createElement('span')
  span.className = 'dshcl-footnote-backrefs'
  if (leadingSpace) span.append(' ')
  for (let reference = 1; reference <= count; reference += 1) {
    if (reference > 1) span.append(' ')
    span.append('↩')
    if (reference > 1) {
      const sup = document.createElement('sup')
      sup.textContent = String(reference)
      span.append(sup)
    }
  }
  return span
}

// DSH renders one plain-text back-reference arrow per reference at the end of
// the footnote's last paragraph (or as a trailing block when the definition
// does not end in a paragraph). Keep them as non-document decorations so they
// stay visible while editing without round-tripping into Markdown.
const DshFootnoteBackrefs = Extension.create({
  name: 'dshFootnoteBackrefs',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('dshFootnoteBackrefs'),
        props: {
          decorations(state) {
            const counts = new Map()
            state.doc.descendants(node => {
              if (node.type.name !== 'footnoteReference') return
              const id = node.attrs['data-id']
              if (typeof id === 'string' && id !== '') {
                counts.set(id, (counts.get(id) ?? 0) + 1)
              }
            })
            if (counts.size === 0) return DecorationSet.empty
            const decorations = []
            state.doc.descendants((node, pos) => {
              if (node.type.name !== 'footnote') return
              const id = node.attrs['data-id']
              const count = typeof id === 'string' ? (counts.get(id) ?? 0) : 0
              if (count === 0) return
              let lastChild = null
              let lastOffset = 0
              node.forEach((child, offset) => {
                lastChild = child
                lastOffset = offset
              })
              if (lastChild === null) return
              const leadingSpace = lastChild.type.name === 'paragraph'
              const at = leadingSpace
                ? pos + 1 + lastOffset + lastChild.nodeSize - 1
                : pos + node.nodeSize - 1
              decorations.push(Decoration.widget(
                at,
                () => dshFootnoteBackrefsDom(count, leadingSpace),
                {
                  key: `dshcl-footnote-backrefs:${pos}:${id}:${count}:${leadingSpace ? 'p' : 'b'}`,
                  // At the end of the footnote paragraph ProseMirror should
                  // render the caret before the decoration, never after the
                  // back-reference arrows.
                  side: 1,
                },
              ))
            })
            return DecorationSet.create(state.doc, decorations)
          },
        },
      }),
    ]
  },
})

function dshFootnoteAtStart(selection) {
  if (selection === null || selection === undefined || selection.empty !== true) return undefined
  const $from = selection.$from
  if ($from.parentOffset !== 0) return undefined
  let footnoteDepth = -1
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    if ($from.node(depth).type.name === 'footnote') {
      footnoteDepth = depth
      break
    }
  }
  if (footnoteDepth < 0 || $from.depth !== footnoteDepth + 1) return undefined
  if ($from.index(footnoteDepth) !== 0) return undefined
  const id = $from.node(footnoteDepth).attrs['data-id']
  return typeof id === 'string' && id !== '' ? id : undefined
}

function dshDeleteFootnoteReferences(editor, id) {
  return editor.commands.command(({ tr }) => {
    const ranges = []
    tr.doc.descendants((node, pos) => {
      if (node.type.name === 'footnoteReference' && node.attrs['data-id'] === id) {
        ranges.push({ from: pos, to: pos + node.nodeSize })
      }
    })
    if (ranges.length === 0) return false
    for (let index = ranges.length - 1; index >= 0; index -= 1) {
      tr.delete(ranges[index].from, ranges[index].to)
    }
    return true
  })
}

const DshFootnoteEditing = Extension.create({
  name: 'dshFootnoteEditing',
  priority: 1000,
  addKeyboardShortcuts() {
    const removeFootnote = ({ editor }) => {
      const id = dshFootnoteAtStart(editor.state.selection)
      if (id === undefined) return false
      return dshDeleteFootnoteReferences(editor, id)
    }
    const removeEmptyFootnote = ({ editor }) => {
      const id = dshFootnoteAtStart(editor.state.selection)
      if (id === undefined) return false
      if (editor.state.selection.$from.parent.content.size !== 0) return false
      return dshDeleteFootnoteReferences(editor, id)
    }
    return {
      Backspace: removeFootnote,
      'Mod-Backspace': removeFootnote,
      'Shift-Backspace': removeFootnote,
      Delete: removeEmptyFootnote,
    }
  },
})

export {
  Editor, StarterKit, DshCodeBlock, DshImage, Mathematics,
  Table, TableCell, TableHeader, TableRow, TaskItem, TaskList,
  DshRawMarkdown, DshSourceMarkdown, createNodeFromContent, getHTMLFromFragment, getMarkRange,
  DshDocument, DshFootnotes, DshFootnote, DshFootnoteReference,
  DshFootnoteBackrefs, DshFootnoteEditing, DshCodeHighlight,
}
