import { Editor, getMarkRange } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Image } from '@tiptap/extension-image'
import { TaskList } from '@tiptap/extension-task-list'
import { TaskItem } from '@tiptap/extension-task-item'
import { Mathematics } from '@tiptap/extension-mathematics'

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

export {
  Editor, StarterKit, DshCodeBlock, DshImage, Mathematics,
  Table, TableCell, TableHeader, TableRow, TaskItem, TaskList,
  getMarkRange,
}
