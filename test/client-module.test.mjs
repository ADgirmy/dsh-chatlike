import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = fs.readFileSync(path.join(here, '..', 'client.js'), 'utf8')

function reactStub() {
  return {
    createElement: () => null,
    useState: value => [value, () => {}],
    useEffect: () => {},
    useRef: value => ({ current: value }),
  }
}

test('client module registers its slots and keeps locale dictionaries in sync', () => {
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.ok(loaded)
  assert.equal(loaded.id, 'dsh-chatlike')

  const plugin = loaded.factory(() => reactStub())
  assert.equal(typeof plugin.apply, 'function')
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale', 'configForms', 'shortcuts'])

  const registrations = []
  const dictionaries = new Map()
  const cleanups = []
  const ctx = {
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return () => {}
    },
    locale: {
      register(_namespace, locale, dictionary) {
        dictionaries.set(locale, dictionary)
        return () => {}
      },
    },
    slots: {
      inject(key, callback) {
        registrations.push({ key, value: callback() })
      },
      register(options, component) {
        return { options, component }
      },
    },
  }
  plugin.apply(ctx)

  assert.equal(dictionaries.size, 8)
  const enKeys = Object.keys(dictionaries.get('en')).sort()
  for (const [locale, dictionary] of dictionaries) {
    assert.deepEqual(Object.keys(dictionary).sort(), enKeys, `locale ${locale} has the same keys as en`)
    for (const value of Object.values(dictionary)) assert.equal(typeof value, 'string')
  }
  assert.ok(enKeys.includes('action.retry'))
  assert.ok(enKeys.includes('notice.edited'))
  assert.ok(enKeys.includes('branch.label'))
  assert.ok(enKeys.includes('error.branchFlush'))
  assert.ok(enKeys.includes('error.regenerateFailed'))
  assert.ok(enKeys.includes('hidden.badge'))
  assert.ok(enKeys.includes('action.hideTurn'))
  assert.ok(enKeys.includes('action.showTurn'))
  assert.ok(enKeys.includes('notice.deletedVersion'))
  assert.ok(enKeys.includes('notice.deletedSubtree'))
  assert.ok(enKeys.includes('edit.save'))
  assert.ok(enKeys.includes('delete.option.current'))
  assert.ok(enKeys.includes('delete.option.currentAndDependents'))
  assert.ok(enKeys.includes('delete.scope'))
  assert.ok(enKeys.includes('error.visibilityFailed'))
  assert.ok(enKeys.includes('error.visibilityFlush'))
  assert.ok(enKeys.includes('notice.regenerateAbortedKept'))
  assert.ok(enKeys.includes('notice.regenerateFailedKept'))
  assert.ok(enKeys.includes('error.nativeRequired'))
  assert.ok(enKeys.includes('error.unfinishedNotPreserved'))
  assert.ok(enKeys.includes('error.branchUpdateFailed'))
  assert.ok(enKeys.includes('error.nativeTimeoutKept'))
  assert.ok(enKeys.includes('error.recoveryPending'))
  assert.equal(dictionaries.get('en')['error.regenerateAborted'].includes('restored'), false)
  assert.equal(enKeys.includes('notice.editedBranch1'), false)
  assert.equal(enKeys.includes('branch1.name'), false)
  const en = dictionaries.get('en')
  const zh = dictionaries.get('zh')
  assert.equal(en['action.edit'], 'Edit')
  assert.equal(en['action.regenerate'], 'Regenerate')
  assert.equal(en['action.retry'], 'Retry')
  assert.equal(en['action.hideTurn'], 'Hide')
  assert.equal(en['action.showTurn'], 'Show')
  assert.equal(en['action.deleteTurn'], 'Delete')
  assert.equal(en['edit.save'], 'Save')
  assert.equal(en['delete.title'], 'Delete')
  assert.equal(en['delete.option.current'], 'Delete this message')
  assert.equal(en['delete.option.currentAndDependents'], 'Delete this message and its dependent messages')
  assert.equal(zh['action.hideTurn'], '隐藏')
  assert.equal(zh['action.showTurn'], '显示')
  assert.equal(zh['action.deleteTurn'], '删除')
  assert.equal(zh['edit.save'], '保存')
  assert.equal(zh['delete.title'], '删除')
  assert.equal(zh['delete.option.current'], '删除当前消息')
  assert.equal(zh['delete.option.currentAndDependents'], '删除当前以及后续依赖消息')
  assert.ok(en['edit.hint'].includes('{save}'))
  assert.ok(zh['edit.hint'].includes('{newline}'))
  assert.equal(en['edit.caution.user'], 'Editing will regenerate the reply.')
  assert.equal(zh['edit.caution.user'], '编辑后会重新生成')
  assert.equal(Object.hasOwn(en, 'regenerateConfirm.description'), false)
  assert.equal(Object.hasOwn(en, 'regenerateConfirm.starting'), false)
  assert.equal(zh['regenerateConfirm.title'], '确认重新生成？')
  assert.equal(source.includes("t('edit.caution.user')"), true)
  for (const removed of [
    'action.editHint',
    'action.editHintUser',
    'action.editHintAssistant',
    'action.regenerateHint',
    'action.retryHint',
    'action.hideHint',
    'action.showHint',
    'hidden.hint',
    'unfinished.hint',
    'edit.description.user',
    'edit.description.assistant',
    'edit.attachments',
    'edit.saveUser',
    'delete.description',
    'delete.questionKept',
    'delete.questionRemoved',
    'delete.noAnswerNote',
    'delete.option.onlyHint',
    'delete.option.subtreeHint',
    'delete.confirmChoose',
    'delete.confirmOnlyWithUnit',
    'delete.confirmSubtreeWithUnit',
    'delete.unit.answer',
    'delete.unit.questionAnswer',
    'delete.unit.prompt',
    'delete.option.onlyWithUnit',
    'delete.option.subtreeWithUnit',
  ]) {
    assert.equal(Object.hasOwn(en, removed), false, `en should not contain ${removed}`)
    assert.equal(Object.hasOwn(zh, removed), false, `zh should not contain ${removed}`)
  }
  assert.match(source, /title: label,/)
  assert.doesNotMatch(source, /title: editTitle|title: regenerateTitle|title: hideTitle|title: deleteTitle/)
  assert.ok(source.includes('.dshcl-delete-options .dshcl-delete-option *{cursor:inherit}'))
  assert.equal(source.includes("htmlFor: 'dshcl-delete-mode-only'"), false)
  assert.equal(source.includes("htmlFor: 'dshcl-delete-mode-subtree'"), false)
  assert.equal(source.includes('dshcl-delete-option-copy'), false)
  assert.ok(source.includes('[data-clock="start"]:has(.dshcl-branch-group)>:first-child{order:-2}'))
  assert.ok(source.includes('.dshcl-branch-group{display:inline-flex;align-items:center;order:-1}'))
  assert.ok(source.includes('[data-chat-history]{display:none!important}'))
  assert.equal(source.includes('result?.unchanged'), false)
  assert.match(source, /width: 18,\s+height: 18,/)
  assert.match(source, /strokeWidth: 1\.4,/)
  assert.ok(source.includes('.dshcl-actions{display:inline-flex;align-items:center;gap:8px}'))
  assert.ok(source.includes('.dshcl-icon svg{width:calc(18px + var(--dsh-content-font-delta,0px))'))
  assert.ok(source.includes('[data-clock="start"] .dshcl-icon svg{width:calc(17px + var(--dsh-content-font-delta,0px))'))
  assert.ok(source.includes('html[data-dshcl-ui-weight="regular"] .dshcl-icon svg{stroke-width:1.05}'))
  assert.ok(enKeys.includes('settings.boldUi.title'))
  assert.ok(enKeys.includes('settings.boldUi.description'))
  assert.ok(zh['settings.boldUi.description'].includes('误触'))
  assert.ok(enKeys.includes('settings.chatModeOnly.title'))
  assert.ok(zh['settings.chatModeOnly.title'].includes('聊天模式'))
  assert.ok(en['settings.chatModeOnly.description'].includes('Default: off'))
  assert.ok(source.includes('html:not([data-dshcl-ui-visible="0"]) [data-chat-history]{display:none!important}'))
  assert.ok(source.includes("agentPreset === 'chat'"))
  assert.ok(enKeys.includes('settings.confirmRegenerate.title'))
  assert.ok(zh['settings.confirmRegenerate.title'].includes('重新生成前确认'))
  assert.ok(enKeys.includes('settings.reset.label'))
  assert.ok(enKeys.includes('regenerateConfirm.title'))
  assert.ok(source.includes("kind: 'regenerateConfirm'"))
  assert.equal(zh['exportVersions.label'], '导出各版本会话')
  assert.ok(enKeys.includes('exportVersions.description'))
  assert.equal(Object.hasOwn(en, 'uninstallExport.label'), false)

  assert.deepEqual(registrations.map(item => [item.key, item.value.options.id]), [
    ['conversation.chat.user-actions', 'chatlike'],
    ['conversation.chat.assistant-actions', 'chatlike'],
    ['conversation.chat.turnTail', 'chatlike-turn-tail'],
    ['conversation.input.overlay', 'chatlike-hidden-rows'],
    ['shell.overlay', 'chatlike-dialog'],
    ['plugins.detail.actions', 'chatlike-export-versions'],
  ])
  for (const { value } of registrations) {
    assert.equal(value.options.locale, 'chatlike')
    assert.equal(typeof value.options.inject, 'function')
    assert.equal(typeof value.component, 'function')
  }

  const sessionInject = registrations[0].value.options.inject('session-test')
  assert.equal(typeof sessionInject.controller.get, 'function')
  assert.equal(typeof sessionInject.controller.subscribe, 'function')
  assert.equal(typeof sessionInject.controller.selectBranch1, 'function')
  assert.equal(typeof sessionInject.controller.selectBranch2, 'function')
  assert.equal(typeof sessionInject.controller.setHidden, 'function')
  assert.equal(sessionInject.controller.get().pending, null)
  assert.equal(sessionInject.controller.get().hiddenTurns.length, 0)
  assert.equal(sessionInject.controller.get().messages !== null, true)
  const rootInject = registrations[4].value.options.inject()
  assert.equal(typeof rootInject.dialog.get, 'function')
  assert.equal(typeof rootInject.notice.get, 'function')

  for (const cleanup of cleanups.reverse()) cleanup()
})

test('hiding a version no longer disables edit, regenerate, or unfinished retry actions', () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}]
    },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => react)
  const registrations = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
  }
  const snapshot = {
    writable: true,
    busy: false,
    pending: null,
    messages: {
      u1: {
        role: 'user', turn: 1, hidden: true, text: 'hidden prompt',
        canEdit: true, canHide: true, canDelete: true,
      },
      a1: {
        role: 'assistant', turn: 1, hidden: true, text: 'hidden reply',
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
      },
      u2: {
        role: 'user', turn: 2, hidden: true, text: 'hidden unfinished prompt',
        hostActions: false, unfinished: true, canHide: true, canDelete: true,
      },
    },
  }
  const t = key => key
  const props = { sessionId: 'session-x', controller, dialog: { set() {} }, notice: { set() {} }, t }
  const buttons = (component, extra = {}) => {
    const found = []
    const visit = (node) => {
      if (node === null || node === undefined) return
      if (Array.isArray(node)) { for (const child of node) visit(child); return }
      if (typeof node !== 'object') return
      if (typeof node.props?.label === 'string') found.push(node.props)
      if (node.children !== undefined) visit(node.children)
    }
    visit(component({ ...props, ...extra }))
    return found
  }
  const byLabel = (list, label) => list.find(item => item.label === label)
  const userActions = registrations.find(item => item.key === 'conversation.chat.user-actions').value.component
  const assistantActions = registrations.find(item => item.key === 'conversation.chat.assistant-actions').value.component
  const turnTail = registrations.find(item => item.key === 'conversation.chat.turnTail').value.component

  assert.notEqual(byLabel(buttons(userActions, { messageId: 'u1' }), 'action.edit').disabled, true)
  const assistantButtons = buttons(assistantActions, { messageId: 'a1' })
  assert.notEqual(byLabel(assistantButtons, 'action.edit').disabled, true)
  assert.notEqual(byLabel(assistantButtons, 'action.regenerate').disabled, true)
  assert.notEqual(byLabel(buttons(turnTail, { turn: { turn: 2 } }), 'action.retry').disabled, true)
})

test('routine successful actions do not raise a notice', async () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const registrations = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => react).apply(ctx)
  const snapshot = {
    writable: true, busy: false, pending: null, generation: null, error: null,
    messages: {
      a1: {
        role: 'assistant', turn: 2, text: 'answer', nativeText: 'answer',
        hidden: false, unfinished: false,
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
      },
    },
  }
  const notices = []
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
    regenerate: async () => ({ ok: true, branch2: { index: 2, total: 2 } }),
    setHidden: async () => ({ warnings: [] }),
  }
  const notice = { get: () => notices.at(-1) ?? null, set: value => { notices.push(value) } }
  const assistantActions = registrations
    .find(item => item.key === 'conversation.chat.assistant-actions').value.component
  const tree = assistantActions({
    sessionId: 'session-x', messageId: 'a1', controller,
    dialog: { set() {} }, notice, t: key => key,
  })
  const buttons = []
  const visit = node => {
    if (node === null || node === undefined || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const item of node) visit(item); return }
    if (typeof node.props?.label === 'string') buttons.push(node.props)
    if (node.children !== undefined) visit(node.children)
  }
  visit(tree)
  const findButton = label => buttons.find(button => button.label === label)
  findButton('action.regenerate').onClick()
  await new Promise(resolve => setImmediate(resolve))
  findButton('action.hideTurn').onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(notices.length, 0)
  controller.regenerate = async () => ({
    ok: false,
    error: { code: 'aborted' },
    state: { generation: { result: { messageId: 'a-unfinished' } } },
  })
  findButton('action.regenerate').onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(notices.length, 0, 'stopping a regeneration is visible in the unfinished reply, not as a top notice')
  controller.regenerate = async () => ({
    ok: false,
    error: { code: 'aborted' },
    state: { generation: { result: {}, preserveWarning: 'unfinished-not-preserved' } },
  })
  findButton('action.regenerate').onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(notices.length, 1)
  assert.equal(notices[0].message, 'error.unfinishedNotPreserved')
  assert.equal(notices[0].tone, 'error')
  assert.equal(source.includes("showNotice(notice, t('notice.regenerated'"), false)
  assert.equal(source.includes("showNotice(notice, t('notice.edited'"), false)
  assert.equal(source.includes('showNotice(notice, success)'), false)
  assert.equal(source.includes("showNotice(notice, parts.join(' ')"), false)
  assert.equal(source.includes('result?.merged === true'), false)
})

test('native regeneration does not block the DSH composer while direct or branch work still does', () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  const cleanups = []
  react.useEffect = (callback) => {
    const cleanup = callback()
    if (typeof cleanup === 'function') cleanups.push(cleanup)
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => react)
  const registrations = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const patcher = registrations.find(item => item.key === 'conversation.input.overlay').value.component
  let snapshot = { busy: true, pending: null, generation: null, hiddenTurns: [], messages: {} }
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
    async load() {},
  }
  const blockCalls = []
  let block
  const composerBlocks = {
    storeFor: () => ({ getSnapshot: () => block }),
    set(sessionId, value) {
      assert.equal(sessionId, 'session-x')
      block = value
      blockCalls.push(value)
    },
  }
  const render = (next) => {
    for (const cleanup of cleanups.splice(0)) cleanup()
    snapshot = next
    patcher({
      sessionId: 'session-x',
      controller,
      notice: { get: () => null, set() {} },
      t: key => key,
      useSession: () => false,
      getComposerBlocks: () => composerBlocks,
    })
  }

  render({
    busy: true,
    pending: { kind: 'regenerate', messageId: 'a1' },
    generation: { pending: true, mode: 'native' },
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.length, 0)
  assert.equal(block, undefined)

  render({
    busy: true,
    pending: { kind: 'regenerate', messageId: 'a1' },
    generation: { pending: true, mode: 'direct' },
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.filter(value => value !== undefined).length, 1)
  assert.equal(block.reason, 'composer.branchBusy')

  render({
    busy: true,
    pending: { kind: 'branch2', messageId: 'a1' },
    generation: null,
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.filter(value => value !== undefined).length, 2)
  assert.equal(block.reason, 'composer.branchBusy')

  render({ busy: false, pending: null, generation: null, hiddenTurns: [], messages: {} })
  assert.equal(block, undefined)
})

test('only real visible endpoints are force-revealed after hidden old turns are marked', () => {
  class FakeElement {
    constructor(attrs) {
      this.attrs = { ...attrs }
      this.hidden = false
      this.parent = null
    }

    getAttribute(name) { return Object.hasOwn(this.attrs, name) ? this.attrs[name] : null }
    hasAttribute(name) { return Object.hasOwn(this.attrs, name) }
    setAttribute(name, value) { this.attrs[name] = String(value) }
    removeAttribute(name) { delete this.attrs[name] }
    closest(selector) {
      assert.equal(selector, '[hidden]')
      for (let current = this; current !== null; current = current.parent) {
        if (current.hidden === true) return current
      }
      return null
    }
  }
  const root = {
    attrs: { 'data-conversation-session': 'session-x' },
    children: [],
    hidden: false,
    parent: null,
    getAttribute(name) { return this.attrs[name] ?? null },
    querySelectorAll(selector) {
      if (selector === '[data-chat-turn]' || selector === '[data-chat-flow-key]:not([data-chat-group-key]):not([data-chat-flow-kind="turn-process"])') {
        return this.children.filter(child => child.getAttribute('data-chat-turn') !== null)
      }
      if (selector === '[data-chat-group-key]') return []
      if (selector === '[data-dshcl-reveal]') return this.children.filter(child => child.hasAttribute('data-dshcl-reveal'))
      if (selector === '[data-dshcl-hidden]') return this.children.filter(child => child.hasAttribute('data-dshcl-hidden'))
      throw new Error(`unexpected selector: ${selector}`)
    },
  }
  const add = (turn, kind) => {
    const item = new FakeElement({
      'data-chat-turn': String(turn),
      'data-chat-flow-key': `${turn}-${kind}`,
      'data-chat-flow-kind': kind,
    })
    item.parent = root
    root.children.push(item)
    return item
  }
  add(1, 'user')
  add(1, 'assistant-step')
  add(1, 'turn-tail')
  add(2, 'user')
  add(2, 'assistant-step')
  add(2, 'turn-tail')
  add(3, 'user')
  add(3, 'turn-tail')
  add(4, 'user')
  add(4, 'turn-tail')
  const document = {
    body: { nodeType: 1 },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-conversation-session]')
      return [root]
    },
  }
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  const cleanups = []
  react.useEffect = (callback) => {
    const cleanup = callback()
    if (typeof cleanup === 'function') cleanups.push(cleanup)
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document,
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame() { return 1 },
    cancelAnimationFrame() {},
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => react)
  const registrations = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const patcher = registrations.find(item => item.key === 'conversation.input.overlay').value.component
  const controller = {
    get: () => ({
      writable: true, busy: false, pending: null, generation: null, error: null,
      hiddenTurns: [3, 4], messages: {
        u1: { role: 'user', turn: 1, text: 'first prompt' },
        a1: { role: 'assistant', turn: 1, text: 'first answer' },
        u2: { role: 'user', turn: 2, text: 'second prompt' },
      },
    }),
    subscribe: () => () => {},
    ensureLoaded() {},
    async load() {},
  }
  const loadThroughCalls = []
  const sessionSnapshot = { running: false, openState: 'open', hasMore: true, historyLoadStatus: 'idle' }
  const session = {
    getSnapshot: () => sessionSnapshot,
    projections: {
      faceOf: key => key === 'turnOutline'
        ? { getSnapshot: () => [{ turn: 1, seq: 101 }, { turn: 2, seq: 201 }] }
        : { getSnapshot: () => undefined },
    },
    loadThrough(seq) {
      loadThroughCalls.push(seq)
      return Promise.resolve()
    },
  }
  patcher({
    sessionId: 'session-x',
    controller,
    notice: { get: () => null, set() {} },
    t: key => key,
    useSession: selector => selector(sessionSnapshot),
    getComposerBlocks: undefined,
    getSessionBinding: id => id === 'session-x' ? { session } : undefined,
  })
  assert.deepEqual(loadThroughCalls, [101])
  const revealed = root.children.filter(child => child.hasAttribute('data-dshcl-reveal'))
    .map(child => `${child.getAttribute('data-chat-turn')}:${child.getAttribute('data-chat-flow-kind')}`)
  assert.deepEqual(revealed, ['2:user', '2:turn-tail'])
  assert.equal(root.children.find(child => child.getAttribute('data-chat-turn') === '3').hidden, true)
  for (const cleanup of cleanups.splice(0)) cleanup()
  assert.equal(root.children.some(child => child.hasAttribute('data-dshcl-reveal')), false)
  assert.equal(root.children.some(child => child.hasAttribute('data-dshcl-hidden')), false)
})

test('turn-tail fallback finds the numeric turn and switches unfinished reply versions', async () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}]
    },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => react)
  const registrations = []
  const ctx = {
    effect(fn) {
      fn()
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const tail = registrations.find(item => item.key === 'conversation.chat.turnTail').value
  const snapshot = {
    writable: true,
    busy: false,
    pending: null,
    messages: {
      u3: {
        role: 'user',
        turn: 3,
        hostActions: false,
        unfinished: true,
        hidden: false,
        canHide: true,
        canDelete: true,
        branch2: { index: 2, total: 2 },
      },
    },
  }
  const branchSwitches = []
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded: () => {},
    async selectBranch2(messageId, index) {
      branchSwitches.push([messageId, index])
      return { ok: true }
    },
  }
  const call = turn => tail.component({
    sessionId: 'session-x',
    turn,
    controller,
    dialog: { set() {} },
    notice: { set() {} },
    t: key => key,
  })
  const labels = []
  const visit = node => {
    if (node === null || node === undefined) return
    if (Array.isArray(node)) {
      for (const child of node) visit(child)
      return
    }
    if (typeof node !== 'object') return
    if (typeof node.props.label === 'string') labels.push(node.props.label)
    if (node.children !== undefined) visit(node.children)
  }
  visit(call({ turn: 3, steps: [] }))
  assert.ok(labels.includes('action.retry'))
  assert.ok(labels.includes('action.hideTurn'))
  assert.ok(labels.includes('action.deleteTurn'))
  assert.equal(labels.includes('action.edit'), false)
  assert.ok(call(3))

  let switcher
  const findSwitcher = node => {
    if (node === null || node === undefined) return
    if (Array.isArray(node)) {
      for (const child of node) findSwitcher(child)
      return
    }
    if (typeof node !== 'object') return
    if (node.props?.info?.total === 2 && typeof node.props.onSwitch === 'function') {
      switcher = node
    }
    if (node.children !== undefined) findSwitcher(node.children)
  }
  findSwitcher(call({ turn: 3, steps: [] }))
  assert.ok(switcher)
  switcher.props.onSwitch(1)
  await Promise.resolve()
  assert.deepEqual(branchSwitches, [['u3', 1]])
})

test('client controller starts a regenerate, polls until it finishes, and serializes mutations', async () => {
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const calls = []
  const initial = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [],
    generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answer', canEdit: true, canRegenerate: true, canDelete: false },
    },
  }
  const pending = {
    ok: true,
    writable: true,
    busy: true,
    hiddenTurns: [],
    generation: { pending: true, targetMessageId: 'a2', startedAt: 1 },
    messages: {
      a2: { role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answer', canEdit: true, canRegenerate: true, canDelete: false },
    },
  }
  const finished = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [],
    generation: { pending: false, targetMessageId: 'a2', finishedAt: 2 },
    messages: {
      a2: {
        role: 'assistant', turn: 2, nativeText: 'old answer', text: 'new answer',
        canEdit: true, canRegenerate: true, canDelete: false,
        branch2: { index: 2, total: 2 },
      },
    },
  }
  const json = (value) => ({
    ok: true,
    status: 200,
    async json() { return value },
  })
  let stateRequests = 0
  sandbox.fetch = async (url, init) => {
    calls.push({ url, method: init?.method ?? 'GET' })
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      return json(stateRequests === 1 ? initial : finished)
    }
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const ctx = {
    effect(fn) {
      const cleanup = fn()
      return () => { if (typeof cleanup === 'function') cleanup() }
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  assert.equal(controller.get().messages.a2.branch2, undefined)

  const first = controller.regenerate('a2')
  await assert.rejects(controller.regenerate('a2'), error => error.code === 'pending')
  assert.equal(controller.get().pending.kind, 'regenerate')
  assert.equal(controller.get().pending.messageId, 'a2')

  const result = await first
  assert.equal(result.ok, true)
  assert.equal(result.error, null)
  assert.equal(result.state.messages.a2.branch2.total, 2)
  assert.equal(controller.get().pending, null)
  assert.equal(controller.get().messages.a2.text, 'new answer')
  assert.deepEqual(calls, [
    { url: '/dsh-chatlike/state?sessionId=session-x', method: 'GET' },
    { url: '/dsh-chatlike/regenerate', method: 'POST' },
    { url: '/dsh-chatlike/state?sessionId=session-x', method: 'GET' },
  ])
})

test('client edits can request automatic regeneration and expose start failures', async () => {
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const requests = []
  const state = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [],
    generation: null,
    messages: {
      u1: {
        role: 'user', turn: 1, nativeText: 'first prompt', text: 'first prompt',
        canEdit: true, canDelete: true,
      },
    },
  }
  const json = (value) => ({
    ok: true,
    status: 200,
    async json() { return value },
  })
  sandbox.fetch = async (url, init) => {
    requests.push({
      url,
      method: init?.method ?? 'GET',
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
    })
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(state)
    if (url === '/dsh-chatlike/edit' && init?.method === 'POST') {
      return json({
        ok: true,
        kind: 'branch1',
        index: 2,
        total: 2,
        autoRegenerate: {
          requested: true,
          started: false,
          error: { code: 'not-available', message: 'no regenerable answer' },
        },
        state: {
          ...state,
          messages: {
            u1: {
              ...state.messages.u1,
              text: 'edited prompt',
              branch1: { index: 2, total: 2 },
            },
          },
        },
      })
    }
    if (url === '/dsh-chatlike/delete' && init?.method === 'POST') {
      const payload = JSON.parse(init.body)
      return json({
        ok: true,
        mode: payload.mode,
        merged: false,
        reparented: false,
        flushed: true,
        state,
      })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const ctx = {
    effect(fn) {
      const cleanup = fn()
      return () => { if (typeof cleanup === 'function') cleanup() }
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()

  const auto = await controller.applyEdit('u1', 'edited prompt', { regenerate: true })
  assert.equal(auto.autoRegenerate.error.code, 'not-available')
  assert.equal(controller.get().messages.u1.text, 'edited prompt')
  const autoRequest = requests.at(-1)
  assert.equal(autoRequest.method, 'POST')
  assert.equal(autoRequest.body.sessionId, 'session-x')
  assert.equal(autoRequest.body.messageId, 'u1')
  assert.equal(autoRequest.body.text, 'edited prompt')
  assert.equal(autoRequest.body.regenerate, true)

  await controller.applyEdit('u1', 'other prompt')
  assert.equal(Object.prototype.hasOwnProperty.call(requests.at(-1).body, 'regenerate'), false)

  const deleted = await controller.deleteTurn(1, 'subtree')
  assert.equal(deleted.mode, 'subtree')
  assert.deepEqual(requests.at(-1).body, { sessionId: 'session-x', turn: 1, mode: 'subtree' })
})

test('client controller follows a native result to the rebuilt target message', async () => {
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [],
    generation: null,
    messages: {
      a2: {
        role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answer',
        canEdit: true, canRegenerate: true, branch2: { index: 1, total: 1 },
      },
    },
  }
  const pending = {
    ok: true,
    writable: true,
    busy: true,
    hiddenTurns: [2],
    supersededTurns: [1],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: {},
  }
  const finished = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [2],
    supersededTurns: [1],
    generation: {
      pending: false,
      mode: 'native',
      result: { messageId: 'a-native-1', branch2: { index: 2, total: 2 } },
    },
    messages: {
      'a-native-1': {
        role: 'assistant', turn: 3, nativeText: 'new answer', text: 'new answer',
        canEdit: true, canRegenerate: true, branch2: { index: 2, total: 2 },
      },
    },
  }
  const json = (value) => ({
    ok: true,
    status: 200,
    async json() { return value },
  })
  let stateRequests = 0
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      return json(stateRequests === 1 ? initial : finished)
    }
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const ctx = {
    effect(fn) {
      fn()
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const result = await controller.regenerate('a2')
  assert.equal(result.ok, true)
  assert.equal(result.error, null)
  assert.equal(result.messageId, 'a-native-1')
  assert.deepEqual(result.branch2, { index: 2, total: 2 })
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1, 2])
  assert.equal(controller.get().messages.a2, undefined)
  assert.equal(controller.get().messages['a-native-1'].text, 'new answer')
  assert.equal(controller.get().generation.pending, false)
})

test('a branch switch hides its replaced suffix before the response renders duplicates', async () => {
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true,
    writable: true,
    busy: false,
    hiddenTurns: [1],
    supersededTurns: [],
    generation: null,
    messages: {
      'u-user-2': { role: 'user', turn: 2, text: 'second prompt' },
      'a-reply-2': { role: 'assistant', turn: 2, text: 'second answer', branch2: { index: 1, total: 2 } },
      'u-user-3': { role: 'user', turn: 3, text: 'third prompt' },
      'a-reply-3': { role: 'assistant', turn: 3, text: 'third answer', branch2: { index: 1, total: 1 } },
    },
  }
  let releaseSwitch
  const switchResponse = new Promise((resolve) => { releaseSwitch = resolve })
  let requestBody
  const json = (value) => ({
    ok: true,
    status: 200,
    async json() { return value },
  })
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/branch2' && init?.method === 'POST') {
      requestBody = JSON.parse(init.body)
      return await switchResponse
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const ctx = {
    effect(fn) {
      fn()
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  plugin.apply(ctx)
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])

  const switching = controller.selectBranch2('a-reply-2', 2)
  assert.deepEqual(requestBody, { sessionId: 'session-x', messageId: 'a-reply-2', index: 2 })
  assert.equal(controller.get().pending.kind, 'branch2')
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1, 2, 3])

  releaseSwitch(json({
    ok: true,
    state: {
      ...initial,
      hiddenTurns: [1],
      supersededTurns: [],
    },
  }))
  await switching
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])
  assert.equal(controller.get().pending, null)

  sandbox.fetch = async () => { throw new Error('offline') }
  const failed = controller.selectBranch2('a-reply-2', 1)
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1, 2, 3])
  await assert.rejects(failed, error => error.code === 'network')
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])
})

test('bold Chatlike icons default on and follow the live config form setting', async () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const attributeChanges = []
  const root = {
    attrs: new Map(),
    setAttribute(name, value) { this.attrs.set(name, value); attributeChanges.push([name, value]) },
    removeAttribute(name) { this.attrs.delete(name); attributeChanges.push([name, null]) },
    getAttribute(name) { return this.attrs.has(name) ? this.attrs.get(name) : null },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: { documentElement: root },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })

  let snapshot = {
    status: 'ready',
    value: { boldUi: true, chatModeOnly: false, confirmRegenerate: false },
    writable: true,
    revision: 1,
  }
  const defaults = { boldUi: true, chatModeOnly: false, confirmRegenerate: false }
  const listeners = new Set()
  const writes = []
  const configForm = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(field, value) {
      writes.push([field, value])
      snapshot = {
        ...snapshot,
        value: { ...snapshot.value, [field]: value },
        revision: snapshot.revision + 1,
      }
      for (const listener of [...listeners]) listener()
      return Promise.resolve(true)
    },
    unset(field) {
      writes.push(['unset', field])
      snapshot = {
        ...snapshot,
        value: { ...snapshot.value, [field]: defaults[field] },
        revision: snapshot.revision + 1,
      }
      for (const listener of [...listeners]) listener()
      return Promise.resolve(true)
    },
  }
  const configForms = {
    get(namespace) {
      assert.equal(namespace, 'dsh-chatlike')
      return configForm
    },
    whileServed(namespaces, register) {
      assert.deepEqual(Array.from(namespaces), ['dsh-chatlike'])
      return register(new Set(namespaces))
    },
  }
  const registrations = []
  const effects = []
  const ctx = {
    get(name) { return name === 'configForms' ? configForms : undefined },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') effects.push(cleanup)
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  const plugin = loaded.factory(() => react)
  plugin.apply(ctx)

  const setting = registrations.find(item => item.key === 'plugins.bundle.config')
  assert.equal(setting.value.options.key, 'dsh-chatlike')
  assert.equal(registrations.some(item => item.key === 'settings.general.item'), false)
  assert.equal(setting.value.options.locale, 'chatlike')
  assert.equal(setting.value.options.inject().configForm, configForm)
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)

  const renderRow = () => setting.value.component({ configForm, view: 'page', t: key => key })
  const switchesOf = (row) => {
    const found = []
    const visit = node => {
      if (node === null || node === undefined || typeof node !== 'object') return
      if (Array.isArray(node)) { for (const child of node) visit(child); return }
      if (node.props?.role === 'switch') found.push(node)
      if (node.children !== undefined) visit(node.children)
    }
    visit(row)
    return found
  }
  const switchWithLabel = (row, label) => switchesOf(row).find(item => item.props['aria-label'] === label)

  const row = renderRow()
  assert.equal(switchesOf(row).length, 3)
  assert.equal(switchWithLabel(row, 'settings.boldUi.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(row, 'settings.chatModeOnly.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.confirmRegenerate.title').props['aria-checked'], 'false')
  assert.equal(setting.value.component({ configForm, view: 'summary', t: key => key }), null)
  switchWithLabel(row, 'settings.boldUi.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [['boldUi', false]])
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), 'regular')
  assert.equal(switchWithLabel(renderRow(), 'settings.boldUi.title').props['aria-checked'], 'false')

  switchWithLabel(renderRow(), 'settings.chatModeOnly.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [['boldUi', false], ['chatModeOnly', true]])
  assert.equal(switchWithLabel(renderRow(), 'settings.chatModeOnly.title').props['aria-checked'], 'true')

  switchWithLabel(renderRow(), 'settings.confirmRegenerate.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [['boldUi', false], ['chatModeOnly', true], ['confirmRegenerate', true]])
  assert.equal(switchWithLabel(renderRow(), 'settings.confirmRegenerate.title').props['aria-checked'], 'true')

  const buttonWithText = (node, text) => {
    if (node === null || node === undefined || typeof node !== 'object') return undefined
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = buttonWithText(child, text)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (node.type === 'button' && Array.isArray(node.children) && node.children.includes(text)) return node
    return node.children === undefined ? undefined : buttonWithText(node.children, text)
  }
  buttonWithText(renderRow(), 'settings.reset.label').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.slice(-3), [['unset', 'boldUi'], ['unset', 'chatModeOnly'], ['unset', 'confirmRegenerate']])
  const resetRow = renderRow()
  assert.equal(switchesOf(resetRow).some(item => item.props['aria-checked'] === 'true' && item.props['aria-label'] === 'settings.boldUi.title'), true)
  assert.equal(switchWithLabel(resetRow, 'settings.chatModeOnly.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(resetRow, 'settings.confirmRegenerate.title').props['aria-checked'], 'false')
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)

  snapshot = { ...snapshot, writable: false }
  const readOnlyRow = renderRow()
  assert.equal(switchesOf(readOnlyRow).every(item => item.props.disabled === true), true)
  assert.equal(buttonWithText(readOnlyRow, 'settings.reset.label').props.disabled, true)

  for (const cleanup of effects.reverse()) cleanup()
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)
})

test('chat-mode-only hides every Chatlike message action outside Chat preset and restores it live', async () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })

  let snapshot = { status: 'ready', value: { boldUi: true, chatModeOnly: false }, writable: true, revision: 1 }
  const listeners = new Set()
  const configForm = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(field, value) {
      snapshot = {
        ...snapshot,
        value: { ...snapshot.value, [field]: value },
        revision: snapshot.revision + 1,
      }
      for (const listener of [...listeners]) listener()
      return Promise.resolve(true)
    },
  }
  const configForms = {
    get: () => configForm,
    whileServed(namespaces, register) { return register(new Set(namespaces)) },
  }
  const registrations = []
  const ctx = {
    get(name) { return name === 'configForms' ? configForms : undefined },
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => react).apply(ctx)

  const actionState = {
    writable: true,
    busy: false,
    pending: null,
    messages: {
      u1: { role: 'user', turn: 1, hidden: false, text: 'prompt', canEdit: true, canHide: true, canDelete: true },
      a1: {
        role: 'assistant', turn: 1, hidden: false, text: 'reply',
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
      },
      u2: {
        role: 'user', turn: 2, hidden: false, text: 'unfinished prompt',
        hostActions: false, unfinished: true, canHide: true, canDelete: true,
      },
    },
  }
  const controller = { get: () => actionState, subscribe: () => () => {}, ensureLoaded() {} }
  let agentPreset = 'standard'
  const baseProps = {
    sessionId: 'session-x',
    controller,
    dialog: { set() {} },
    notice: { get: () => null, set() {} },
    t: key => key,
    useProjection: key => key === 'agentPreset' ? agentPreset : undefined,
  }
  const component = key => registrations.find(item => item.key === key).value.component
  const renderUser = () => component('conversation.chat.user-actions')({ ...baseProps, messageId: 'u1' })
  const renderAssistant = () => component('conversation.chat.assistant-actions')({ ...baseProps, messageId: 'a1' })
  const renderTail = () => component('conversation.chat.turnTail')({ ...baseProps, turn: { turn: 2 } })
  const rendered = () => [renderUser(), renderAssistant(), renderTail()]

  // The new option defaults off: even Standard mode has the normal Chatlike actions.
  assert.equal(rendered().every(node => node !== null), true)

  await configForm.set('chatModeOnly', true)
  assert.equal(agentPreset, 'standard')
  assert.deepEqual(rendered(), [null, null, null])

  agentPreset = 'chat'
  assert.equal(rendered().every(node => node !== null), true)

  agentPreset = 'cordis'
  assert.deepEqual(rendered(), [null, null, null])

  await configForm.set('chatModeOnly', false)
  assert.equal(rendered().every(node => node !== null), true)
})

test('confirm-regenerate setting gates both regenerate actions and its dialog starts the existing flow', async () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })

  let snapshot = {
    status: 'ready',
    value: { boldUi: true, chatModeOnly: false, confirmRegenerate: false },
    writable: true,
    revision: 1,
  }
  const listeners = new Set()
  const configForm = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(field, value) {
      snapshot = {
        ...snapshot,
        value: { ...snapshot.value, [field]: value },
        revision: snapshot.revision + 1,
      }
      for (const listener of [...listeners]) listener()
      return Promise.resolve(true)
    },
  }
  const configForms = {
    get: () => configForm,
    whileServed(namespaces, register) { return register(new Set(namespaces)) },
  }
  const registrations = []
  const ctx = {
    get(name) { return name === 'configForms' ? configForms : undefined },
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => react).apply(ctx)

  const actionState = {
    writable: true,
    busy: false,
    pending: null,
    messages: {
      a1: {
        role: 'assistant', turn: 1, hidden: false, text: 'reply',
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
      },
      u2: {
        role: 'user', turn: 2, hidden: false, text: 'unfinished prompt',
        hostActions: false, unfinished: true, canHide: true, canDelete: true,
      },
    },
  }
  const calls = []
  const controller = {
    get: () => actionState,
    subscribe: () => () => {},
    ensureLoaded() {},
    async regenerate(messageId) { calls.push(messageId); return { ok: true } },
  }
  let activeDialog = null
  const dialog = {
    get: () => activeDialog,
    set(value) { activeDialog = value },
    subscribe: () => () => {},
  }
  const notice = { get: () => null, set() {} }
  const baseProps = {
    sessionId: 'session-x',
    controller,
    dialog,
    notice,
    t: key => key,
    useProjection: key => key === 'agentPreset' ? 'chat' : undefined,
  }
  const component = key => registrations.find(item => item.key === key).value.component
  const buttonByLabel = (tree, label) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = buttonByLabel(child, label)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (tree.props?.label === label) return tree
    return tree.children === undefined ? undefined : buttonByLabel(tree.children, label)
  }
  const primaryButton = (tree) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = primaryButton(child)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (tree.type === 'button' && String(tree.props?.className ?? '').includes('dshcl-btn-primary')) return tree
    return tree.children === undefined ? undefined : primaryButton(tree.children)
  }
  const assistant = component('conversation.chat.assistant-actions')
  const tail = component('conversation.chat.turnTail')
  const tick = () => new Promise(resolve => setImmediate(resolve))

  // Default off: the ordinary Regenerate action runs immediately, as before.
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.regenerate').props.onClick()
  await tick()
  assert.deepEqual(calls, ['a1'])
  assert.equal(activeDialog, null)

  await configForm.set('confirmRegenerate', true)
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.regenerate').props.onClick()
  assert.equal(calls.length, 1)
  assert.equal(activeDialog.kind, 'regenerateConfirm')

  const dialogHost = component('shell.overlay')
  const renderDialog = () => dialogHost({ dialog, notice, t: key => key })
  const findNode = (tree, predicate) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = findNode(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (predicate(tree)) return tree
    return tree.children === undefined ? undefined : findNode(tree.children, predicate)
  }
  const visibleText = (tree) => {
    if (typeof tree === 'string') return [tree]
    if (tree === null || tree === undefined || typeof tree !== 'object') return []
    if (Array.isArray(tree)) return tree.flatMap(visibleText)
    return tree.children === undefined ? [] : visibleText(tree.children)
  }
  const firstDialog = renderDialog()
  const dialogContent = findNode(firstDialog, node => node.props?.className === 'dshcl-dialog')
  assert.deepEqual(Array.from(visibleText(dialogContent)), [
    'regenerateConfirm.title', 'dialog.cancel', 'regenerateConfirm.confirm',
  ])
  primaryButton(firstDialog).props.onClick()
  // The controller's regenerate() promise includes the whole generation. The
  // confirmation must close on the click, not wait for that promise to settle.
  assert.equal(activeDialog, null)
  await tick()
  assert.deepEqual(calls, ['a1', 'a1'])
  assert.equal(activeDialog, null)

  // The unfinished reply's Retry action goes through the same confirmation.
  buttonByLabel(tail({ ...baseProps, turn: { turn: 2 } }), 'action.retry').props.onClick()
  assert.equal(calls.length, 2)
  assert.equal(activeDialog.kind, 'regenerateConfirm')
  await activeDialog.submit()
  assert.deepEqual(calls, ['a1', 'a1', 'u2'])
})

test('edit dialog follows shortcuts.fixedCatalog send/newline entries live', () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })

  let fixedRows = [
    { id: 'fixed.send', keys: ['Ctrl+Enter'], bindings: [{ code: 'Enter', modifiers: ['control'] }] },
    { id: 'fixed.newline', keys: ['Alt+Enter'], bindings: [{ code: 'Enter', modifiers: ['alt'] }] },
  ]
  const catalogListeners = new Set()
  const shortcuts = {
    fixedCatalog: {
      getSnapshot: () => fixedRows,
      subscribe(listener) {
        catalogListeners.add(listener)
        return () => { catalogListeners.delete(listener) }
      },
    },
  }
  const registrations = []
  const ctx = {
    get(name) { return name === 'shortcuts' ? shortcuts : undefined },
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => react).apply(ctx)
  const dialogHost = registrations.find(item => item.key === 'shell.overlay').value.component

  let activeDialog = {
    kind: 'edit',
    sessionId: 'session-x',
    messageId: 'm1',
    role: 'user',
    text: 'draft',
    submit: async () => ({ ok: true }),
  }
  const dialog = {
    get: () => activeDialog,
    set(value) { activeDialog = value },
    subscribe: () => () => {},
  }
  const notice = { get: () => null, set() {} }
  const t = (key, params) => key === 'edit.hint'
    ? `${params.save} to save · ${params.newline} for a new line`
    : key
  const findNode = (tree, predicate) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = findNode(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (predicate(tree)) return tree
    return tree.children === undefined ? undefined : findNode(tree.children, predicate)
  }
  const textOf = node => (node.children ?? []).filter(child => typeof child === 'string').join('')
  const render = () => dialogHost({ dialog, notice, t })

  let tree = render()
  const caution = findNode(tree, node => node.props?.id === 'dshcl-edit-caution')
  assert.equal(caution.children[0], 'edit.caution.user')
  const textarea = findNode(tree, node => node.type === 'textarea')
  assert.equal(textarea.props['aria-describedby'], 'dshcl-edit-caution dshcl-edit-hint')
  activeDialog = { ...activeDialog, role: 'assistant' }
  assert.equal(findNode(render(), node => node.props?.id === 'dshcl-edit-caution'), undefined)
  activeDialog = { ...activeDialog, role: 'user' }
  assert.equal(findNode(tree, node => node.props?.id === 'dshcl-edit-hint').children[0],
    'Ctrl+Enter to save · Alt+Enter for a new line')

  const fire = (modifiers = {}) => {
    const target = {
      value: 'draft',
      selectionStart: 5,
      selectionEnd: 5,
      inserted: [],
      setRangeText(text, start, end) {
        this.inserted.push([text, start, end])
        this.value = this.value.slice(0, start) + text + this.value.slice(end)
      },
    }
    let prevented = false
    textarea.props.onKeyDown({
      code: 'Enter', key: 'Enter', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false,
      isComposing: false, keyCode: 13, target,
      preventDefault() { prevented = true },
      ...modifiers,
    })
    return { target, prevented }
  }

  assert.equal(fire({ ctrlKey: true }).prevented, true)
  const oldShift = fire({ shiftKey: true })
  assert.equal(oldShift.prevented, false)
  assert.deepEqual(oldShift.target.inserted, [])
  const altNewline = fire({ altKey: true })
  assert.equal(altNewline.prevented, true)
  assert.deepEqual(altNewline.target.inserted, [['\n', 5, 5]])
  assert.equal(altNewline.target.value, 'draft\n')

  fixedRows = [
    { id: 'fixed.send', keys: ['Enter'], bindings: [{ code: 'Enter', modifiers: [] }] },
    { id: 'fixed.newline', keys: ['Shift+Enter'], bindings: [{ code: 'Enter', modifiers: ['shift'] }] },
  ]
  for (const listener of [...catalogListeners]) listener()
  tree = render()
  assert.equal(findNode(tree, node => node.props?.id === 'dshcl-edit-hint').children[0],
    'Enter to save · Shift+Enter for a new line')
  const nextTextarea = findNode(tree, node => node.type === 'textarea')
  assert.notEqual(nextTextarea, undefined)
  textarea.props = nextTextarea.props
  assert.equal(fire({}).prevented, true)
  assert.equal(fire({ shiftKey: true }).prevented, true)
})

test('plugin detail action is a manual export button with inline export results', async () => {
  const hookStates = []
  let cursor = 0
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) {
      const index = cursor++
      if (!(index in hookStates)) hookStates[index] = typeof initial === 'function' ? initial() : initial
      return [hookStates[index], next => {
        hookStates[index] = typeof next === 'function' ? next(hookStates[index]) : next
      }]
    },
  }
  let loaded
  const requests = []
  const responses = []
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    fetch: async (url, init) => {
      requests.push({ url, method: init?.method, body: init?.body })
      const next = responses.shift()
      if (next instanceof Error) throw next
      return { ok: true, status: 200, json: async () => next }
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const registrations = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => react).apply(ctx)
  const registration = registrations.find(item => item.key === 'plugins.detail.actions')
  assert.equal(registration.value.options.id, 'chatlike-export-versions')
  const component = registration.value.component
  const subject = {
    kind: 'bundle',
    pkg: { name: 'dsh-chatlike', installed: true, enabled: true, availability: 'profile' },
  }
  const t = (key, params) => params === undefined ? key : `${key}:${JSON.stringify(params)}`
  const render = (value) => {
    cursor = 0
    return component({ subject: value, t })
  }
  const findAll = (tree, predicate, found = []) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return found
    if (Array.isArray(tree)) {
      for (const child of tree) findAll(child, predicate, found)
      return found
    }
    if (predicate(tree)) found.push(tree)
    if (tree.children !== undefined) findAll(tree.children, predicate, found)
    return found
  }
  const button = tree => findAll(tree, node => node.type === 'button')[0]
  const status = tree => findAll(tree, node => node.props?.role === 'status' || node.props?.role === 'alert')[0]
  const tick = () => new Promise(resolve => setImmediate(resolve))

  assert.equal(render({ kind: 'bundle', pkg: { name: 'another-plugin', installed: true } }), null)
  assert.equal(render({ kind: 'bundle', pkg: { name: 'dsh-chatlike', installed: false } }), null)
  let tree = render(subject)
  assert.deepEqual(button(tree).children, ['exportVersions.label'])
  assert.equal(requests.length, 0)

  responses.push({ ok: true, exported: [{ sessionId: 'a' }, { sessionId: 'b' }], skipped: 0 })
  button(tree).props.onClick()
  await tick()
  tree = render(subject)
  assert.deepEqual(requests.at(-1), {
    url: '/dsh-chatlike/export-versions', method: 'POST', body: '{}',
  })
  assert.equal(status(tree).props.role, 'status')
  assert.equal(status(tree).children[0], 'exportVersions.done:{"count":2}')
  assert.deepEqual(button(tree).children, ['exportVersions.label'])

  responses.push({ ok: true, exported: [{ sessionId: 'a' }], skipped: 2 })
  button(tree).props.onClick()
  await tick()
  tree = render(subject)
  assert.equal(status(tree).children[0], 'exportVersions.doneSkipped:{"count":1,"skipped":2}')

  responses.push({ ok: true, exported: [], skipped: 0 })
  button(tree).props.onClick()
  await tick()
  tree = render(subject)
  assert.equal(status(tree).children[0], 'exportVersions.none')

  responses.push(new Error('offline'))
  button(tree).props.onClick()
  await tick()
  tree = render(subject)
  assert.equal(status(tree).props.role, 'alert')
  assert.equal(status(tree).children[0], 'exportVersions.error')
  assert.equal(String(status(tree).props.className).includes('dshcl-export-error'), true)
  assert.equal(requests.length, 4)
})
