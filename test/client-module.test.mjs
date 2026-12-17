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
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])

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
  assert.ok(en['edit.caution.user'].includes('Saving'))
  assert.ok(zh['edit.caution.user'].includes('保存后'))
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

  assert.deepEqual(registrations.map(item => [item.key, item.value.options.id]), [
    ['conversation.chat.user-actions', 'chatlike'],
    ['conversation.chat.assistant-actions', 'chatlike'],
    ['conversation.chat.turnTail', 'chatlike-turn-tail'],
    ['conversation.input.overlay', 'chatlike-hidden-rows'],
    ['shell.overlay', 'chatlike-dialog'],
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
  const rootInject = registrations.find(item => item.key === 'shell.overlay').value.options.inject()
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

test('the filtered turn rail lists only current visible surface turns', () => {
  let loaded
  const react = {
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    createPortal(node, target) { return { type: 'portal', node, target } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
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
  const patcher = registrations.find(item => item.key === 'conversation.input.overlay').value.component
  const snapshot = {
    writable: true, busy: false, pending: null, generation: null, error: null,
    hiddenTurns: [1, 2, 3, 9],
    messages: {
      u7: { role: 'user', turn: 7, text: 'visible seven prompt' },
      a7: { role: 'assistant', turn: 7, text: 'visible seven answer' },
      u8: { role: 'user', turn: 8, text: 'visible eight prompt' },
    },
  }
  const controller = { get: () => snapshot, subscribe: () => () => {} }
  const t = (key, values) => key === 'rail.jump' ? `Jump ${values.turn}` : key
  const session = { running: false, openState: 'closed', hasMore: false, historyLoadStatus: 'idle' }
  const patcherTree = patcher({
    sessionId: 'session-x',
    controller,
    notice: { get: () => null, set() {} },
    t,
    useSession: selector => selector(session),
    getComposerBlocks: undefined,
    getSessionBinding: () => undefined,
  })
  const rail = patcherTree.type
  const tree = rail({ sessionId: 'session-x', controller, t })
  assert.equal(tree.type, 'nav')
  assert.equal(tree.props.className, 'dshcl-rail')
  const buttons = []
  const visit = (node) => {
    if (node === null || node === undefined) return
    if (Array.isArray(node)) { for (const item of node) visit(item); return }
    if (node.props?.className === 'dshcl-rail-mark') buttons.push(node)
    if (node.children !== undefined) visit(node.children)
  }
  visit(tree)
  assert.deepEqual(buttons.map(button => button.props['data-dshcl-turn']), ['7', '8'])
  assert.equal(buttons[0].props['aria-label'], 'Jump 7')
  assert.equal(buttons[0].props.title.includes('visible seven prompt'), true)
  assert.equal(buttons[0].props.title.includes('visible seven answer'), true)
  assert.equal(source.includes("div:has(> [data-chat-aside] .dshcl-rail) > div:not([data-chat-aside]):has(> nav[aria-label]){display:none!important}"), true)
  const aside = { id: 'aside' }
  sandbox.document = {
    querySelectorAll(selector) {
      assert.equal(selector, '[data-conversation-session]')
      return [{
        getAttribute: name => name === 'data-conversation-session' ? 'session-x' : null,
        querySelector: selector => selector === '[data-chat-aside]' ? aside : null,
      }]
    },
  }
  const portalTree = rail({ sessionId: 'session-x', controller, t })
  assert.equal(portalTree.type, 'portal')
  assert.equal(portalTree.target, aside)
  assert.equal(portalTree.node.type, 'nav')
  snapshot.hiddenTurns = []
  assert.equal(rail({ sessionId: 'session-x', controller, t }), null)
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
