import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = fs.readFileSync(path.join(here, '..', 'client.js'), 'utf8')

function renderRegisteredComponent(component, props) {
  const node = component(props)
  if (node !== null && typeof node === 'object' && typeof node.type === 'function' && node.props) {
    return node.type(node.props)
  }
  return node
}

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
  assert.deepEqual(Array.from(plugin.inject), [
    'slots', 'locale', 'configForms', 'shortcuts', 'uiWorkspace',
  ])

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
  assert.ok(enKeys.includes('delete.batchTitle'))
  assert.ok(enKeys.includes('delete.option.selected'))
  assert.ok(enKeys.includes('delete.option.selectedAndDependents'))
  assert.ok(enKeys.includes('delete.scope'))
  assert.ok(enKeys.includes('tree.multiSelect'))
  assert.ok(enKeys.includes('tree.batchDeleteNote'))
  assert.ok(enKeys.includes('error.visibilityFailed'))
  assert.ok(enKeys.includes('error.visibilityFlush'))
  assert.ok(enKeys.includes('notice.regenerateAbortedKept'))
  assert.ok(enKeys.includes('notice.regenerateFailedKept'))
  assert.ok(enKeys.includes('error.nativeRequired'))
  assert.ok(enKeys.includes('error.unfinishedNotPreserved'))
  assert.ok(enKeys.includes('error.branchUpdateFailed'))
  assert.ok(enKeys.includes('error.recoveryPending'))
  assert.ok(enKeys.includes('action.gitBind'))
  assert.ok(enKeys.includes('action.gitBindDescription'))
  assert.ok(enKeys.includes('settings.quickButtons.gitCommit'))
  assert.ok(enKeys.includes('tree.detailContent'))
  assert.ok(enKeys.includes('gitBind.title'))
  assert.ok(enKeys.includes('deepseekImport.dialog.searchPlaceholder'))
  assert.ok(enKeys.includes('deepseekImport.dialog.searchEmpty'))
  assert.ok(enKeys.includes('deepseekImport.dialog.selectResults'))
  assert.ok(enKeys.includes('deepseekImport.dialog.selectNewestResults'))
  assert.equal(dictionaries.get('en')['error.regenerateAborted'].includes('restored'), false)
  assert.equal(enKeys.includes('notice.editedBranch1'), false)
  assert.equal(enKeys.includes('branch1.name'), false)
  const en = dictionaries.get('en')
  const zh = dictionaries.get('zh')
  assert.equal(en['action.edit'], 'Edit')
  assert.equal(en['hidden.badge'], 'Hidden')
  assert.equal(zh['hidden.badge'], '隐藏')
  assert.equal(en['markdown.copy'], 'Copy')
  assert.equal(en['markdown.copied'], 'Copied')
  assert.equal(en['markdown.codeBlockTitle'], 'Code block')
  assert.equal(en['action.gitBind'], 'Git bindings')
  assert.equal(zh['action.gitBind'], 'git绑定')
  assert.equal(en['action.gitBindDescription'], 'Git bindings')
  assert.equal(zh['action.gitBindDescription'], 'git绑定')
  assert.equal(en['settings.quickButtons.gitCommit'], 'Git bindings')
  assert.equal(zh['settings.quickButtons.gitCommit'], 'git绑定')
  assert.equal(en['tree.searchPlaceholder'].includes('commit hashes'), true)
  assert.equal(zh['tree.searchPlaceholder'].includes('commit 哈希'), true)
  assert.equal(en['tree.detailContent'], 'Message content')
  assert.equal(zh['tree.detailContent'], '消息内容')
  assert.equal(en['markdown.wrapLines'], 'Wrap lines')
  assert.equal(en['markdown.unwrapLines'], 'Do not wrap lines')
  assert.equal(en['markdown.footnotes'], 'Footnotes')
  assert.equal(en['editor.footnote'], 'Insert footnote')
  assert.equal(zh['markdown.copy'], '复制')
  assert.equal(zh['markdown.copied'], '复制成功')
  assert.equal(zh['markdown.codeBlockTitle'], '代码块')
  assert.equal(zh['markdown.wrapLines'], '自动换行')
  assert.equal(zh['markdown.unwrapLines'], '取消自动换行')
  assert.equal(zh['markdown.footnotes'], '脚注')
  assert.equal(zh['editor.footnote'], '插入脚注')
  assert.equal(en['tree.tab'], 'Tree')
  assert.equal(zh['tree.tab'], '树')
  assert.equal(en['tree.textMore'], 'Expand')
  assert.equal(zh['tree.textMore'], '展开')
  assert.equal(en['tree.textLess'], 'Collapse')
  assert.equal(zh['tree.textLess'], '收起')
  assert.equal(en['tree.count'], '{turns} turns · {prompts} prompts · {answers} replies')
  assert.equal(zh['tree.count'], '{turns} 轮 · {prompts} 个提问 · {answers} 个回答')
  assert.equal(en['tree.detailTitle'], 'Details')
  assert.equal(zh['tree.detailTitle'], '详情')
  assert.equal(en['tree.selectedPrompt'], 'Prompt')
  assert.equal(zh['tree.selectedPrompt'], '提问')
  assert.equal(en['tree.selectedReply'], 'Reply')
  assert.equal(zh['tree.selectedReply'], '回答')
  assert.equal(en['tree.detailEmpty'], 'Select a prompt or reply to see its preview here.')
  assert.equal(zh['tree.detailEmpty'], '在左侧点选提问或回答，这里会显示预览与操作。')
  assert.equal(en['tree.hideVersion'], 'Hide')
  assert.equal(zh['tree.hideVersion'], '隐藏')
  assert.equal(en['tree.deleteVersion'], 'Delete')
  assert.equal(zh['tree.deleteVersion'], '删除')
  assert.equal(en['action.regenerate'], 'Regenerate')
  assert.equal(en['action.retry'], 'Retry')
  assert.equal(en['action.hideTurn'], 'Hide')
  assert.equal(en['action.showTurn'], 'Show')
  assert.equal(en['action.deleteTurn'], 'Delete')
  assert.equal(en['branch.previous'], 'Previous')
  assert.equal(en['branch.next'], 'Next')
  assert.equal(en['edit.save'], 'Save')
  assert.equal(en['delete.title'], 'Delete')
  assert.equal(en['delete.option.current'], 'Delete this message')
  assert.equal(en['delete.option.currentAndDependents'], 'Delete this message and its dependent messages')
  assert.equal(en['delete.batchTitle'], 'Delete selected messages')
  assert.equal(en['delete.option.selected'], 'Delete selected messages only')
  assert.equal(en['delete.option.selectedAndDependents'], 'Delete selected messages and all dependent messages')
  assert.equal(zh['delete.batchTitle'], '删除选中的消息')
  assert.equal(zh['delete.option.selected'], '仅删除选中的消息')
  assert.equal(zh['delete.option.selectedAndDependents'], '删除选中的消息及所有后续依赖消息')
  assert.equal(en['tree.multiSelect'], 'Multi-select')
  assert.equal(zh['tree.multiSelect'], '多选')
  assert.equal(en['tree.batchDeleteNote'], 'Selected messages are deleted one at a time. After each deletion, later messages are reattached using the same rules as normal deletion.')
  assert.equal(zh['action.hideTurn'], '隐藏')
  assert.equal(zh['action.showTurn'], '显示')
  assert.equal(zh['action.deleteTurn'], '删除')
  assert.equal(zh['branch.previous'], '上一个')
  assert.equal(zh['branch.next'], '下一个')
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
  assert.equal(zh['regenerateConfirm.confirm'], '确认')
  assert.equal(en['regenerateConfirm.confirm'], 'Confirm')
  assert.equal(zh['continueConfirm.title'], '确认开始续写？')
  assert.equal(zh['continueConfirm.confirm'], '确认')
  assert.equal(en['continueConfirm.confirm'], 'Confirm')
  assert.equal(zh['continueConfirm.note'], '续写模型无法读取或编辑工作区内容，只建议聊天使用。')
  assert.ok(enKeys.includes('continueConfirm.note'))
  assert.equal(zh['dialog.cancel'], '取消')
  assert.equal(zh['share.title'], '分享消息')
  assert.equal(zh['share.exportImage'], '导出图片')
  assert.equal(zh['share.includeQuestion'], '包含提问')
  assert.equal(zh['share.multiSelect'], '多选消息')
  assert.equal(zh['share.messageTurn'], '第 {turn} 轮')
  assert.equal(zh['share.noText'], '无文本')
  assert.ok(enKeys.includes('share.previewAlt'))
  assert.ok(enKeys.includes('share.multiSelect'))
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
  assert.equal(source.includes('title: label,'), false)
  assert.ok(source.includes("className: 'dshcl-tooltip'"))
  assert.ok(source.includes('--dsw-alias-tooltip-bg'))
  assert.ok(source.includes('.dshcl-tooltip[data-portal="1"]{z-index:1100}'))
  assert.doesNotMatch(source, /title: editTitle|title: regenerateTitle|title: hideTitle|title: deleteTitle/)
  for (const line of source.slice(source.indexOf('factory(require)')).split('\n')) {
    if (!/(^|[\s,{])title:\s/.test(line) && !/ title=/.test(line)) continue
    assert.ok(
      line.includes('definition.title') || line.includes('context.title')
        || line.includes('linkAttributes.title') || line.includes('<img') || line.includes('<a '),
      `UI hover text must use the shared DSH-style tooltip: ${line.trim()}`,
    )
  }
  assert.equal(source.includes("label: t('editor.addImage')"), false)
  assert.equal(source.includes("label: mode === 'visual' ? t('editor.source') : t('editor.visual')"), false)
  assert.equal(source.includes("label: replyTextExpanded ? t('tree.textLess') : t('tree.textMore')"), false)
  assert.equal(source.includes("label: promptTextExpanded ? t('tree.textLess') : t('tree.textMore')"), false)
  assert.equal(source.includes("label: expanded ? t('tree.textLess') : t('tree.textMore')"), false)
  assert.equal(source.includes("const hitButton = h('button', {"), true)
  assert.equal(source.includes('return preview.length > 100'), true)
  assert.ok(source.includes('.dshcl-delete-options .dshcl-delete-option *{cursor:inherit}'))
  assert.equal(source.includes("htmlFor: 'dshcl-delete-mode-only'"), false)
  assert.equal(source.includes("htmlFor: 'dshcl-delete-mode-subtree'"), false)
  assert.equal(source.includes('dshcl-delete-option-copy'), false)
  assert.ok(source.includes('[data-clock="start"]:has(.dshcl-branch-group)>:first-child{order:-2}'))
  assert.ok(source.includes('.dshcl-branch-group{display:inline-flex;align-items:center;order:-1}'))
  assert.equal(source.includes('[data-chat-history]{display:block!important;position:fixed!important;top:-100000px!important;'), false)
  assert.ok(source.includes('return installHistoryPrependFilter(source, hidden, historyPreviewVisibleTurns ?? undefined)'))
  assert.equal(source.includes('result?.unchanged'), false)
  assert.match(source, /width: 18,\s+height: 18,/)
  assert.match(source, /strokeWidth: 1\.4,/)
  assert.ok(source.includes('.dshcl-actions{display:inline-flex;align-items:center;gap:8px}'))
  assert.ok(source.includes('.dshcl-icon-btn[aria-disabled="true"][data-dshcl-silent-disabled="true"]{opacity:1}'))
  assert.ok(source.includes("'data-dshcl-silent-disabled'"))
  assert.ok(source.includes('[data-chat-flow][data-dshcl-switch-fade="out"]{opacity:0;transition:opacity 80ms ease}'))
  assert.ok(source.includes('[data-chat-flow][data-dshcl-switch-fade="in"]{opacity:1;transition:opacity 140ms ease}'))
  assert.ok(source.includes('@keyframes dshcl-surface-fade-in{from{opacity:0}to{opacity:1}}'))
  assert.ok(source.includes('[data-dshcl-surface-fade="out"]{opacity:0;transition:opacity 80ms ease}'))
  assert.ok(source.includes('[data-dshcl-surface-fade="in"]{opacity:1;animation:dshcl-surface-fade-in 140ms ease both}'))
  const manifest = JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8'))
  assert.equal(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-workspace'), true)
  assert.ok(source.includes('[data-dshcl-model-hidden="1"] :is([data-text-interaction-source],[data-dshcl-variant-content],[data-dshcl-variant-bubble]){filter:grayscale(1);opacity:.55}'))
  assert.equal(source.includes('const scopes = roots.length > 0 ? roots : [document]'), false)
  assert.ok(source.includes('for (const scope of roots) {'))
  assert.ok(source.includes('.dshcl-icon svg{width:calc(18px + var(--dsh-content-font-delta,0px))'))
  assert.ok(source.includes('[data-clock="start"] .dshcl-icon svg{width:calc(17px + var(--dsh-content-font-delta,0px))'))
  assert.ok(source.includes('html[data-dshcl-ui-weight="regular"] .dshcl-icon svg{stroke-width:1.05}'))
  assert.equal(en['settings.boldUi.title'], 'Bold Chatlike UI')
  assert.equal(zh['settings.boldUi.title'], '加粗Chatlike UI')
  assert.equal(zh['settings.boldUi.description'], '加粗 Chatlike 的UI，让按钮更醒目，减少误触。')
  assert.equal(en['settings.chatModeOnly.title'], 'Enable Chatlike only in Chat mode')
  assert.equal(zh['settings.chatModeOnly.title'], '仅在聊天模式中启用Chatlike')
  assert.equal(zh['settings.chatModeOnly.description'], '开启后，只有使用聊天模式的对话才启用 Chatlike 的功能。')
  assert.equal(en['settings.chatModeOnly.description'], 'When on, Chatlike features are enabled only in conversations using Chat mode.')
  assert.equal(source.includes('[data-chat-history]{display:none!important}'), false)
  assert.equal(source.includes('[data-chat-history]{display:block!important;position:fixed!important;top:-100000px!important;'), false)
  assert.ok(source.includes("agentPreset === 'chat'"))
  assert.equal(zh['settings.confirmRegenerate.title'], '重新生成前确认')
  assert.equal(zh['settings.confirmRegenerate.description'], '点击“重新生成”时，会额外弹窗二次确认。')
  assert.equal(zh['settings.confirmContinue.title'], '续写前确认')
  assert.equal(zh['settings.confirmContinue.description'], '点击“续写”时，会额外弹窗二次确认。')
  assert.equal(zh['settings.group.animation'], '动画')
  assert.equal(zh['settings.switchAnimation.title'], '切换动画')
  assert.equal(zh['settings.switchAnimation.description'], '在消息切换时增加淡入淡出的效果。')
  assert.equal(en['settings.streamAnimation.title'], 'Streaming animation')
  assert.equal(en['settings.streamAnimation.description'],
    "Fade newly streamed text in softly and smooth the conversation's scrolling as output arrives.")
  assert.equal(zh['settings.streamAnimation.title'], '流式动画')
  assert.equal(zh['settings.streamAnimation.description'], '在模型流式输出时，让新出现的文字柔和淡入，并让消息滚动平滑跟随输出进度。')
  assert.equal(zh['settings.group.general'], '通用设置')
  assert.equal(zh['settings.group.experimental'], '实验性功能')
  assert.equal(zh['settings.editModelOverwrite.title'], '编辑模型消息后覆盖原消息')
  assert.equal(zh['settings.editModelOverwrite.description'], '开启后，编辑模型消息完成后会覆盖原消息。编辑用户消息不受影响。')
  assert.equal(zh['settings.continueOverwrite.title'], '续写消息后覆盖原消息')
  assert.equal(zh['settings.continueOverwrite.description'], '开启后，续写完成后会覆盖原消息。')
  assert.equal(zh['settings.assistantImageInsertionEnabled.title'], '允许模型消息中插入图片')
  assert.equal(zh['settings.assistantImageInsertionEnabled.description'], '警告：此功能并不完全被 DSH 支持，可能损坏消息。开启后模型消息编辑器会额外显示“添加图片”按钮。')
  assert.ok(en['settings.assistantImageInsertionEnabled.description'].includes('may corrupt messages'))
  assert.equal(zh['settings.assistantImageTextEnabled.title'], '启用文本映射')
  assert.equal(zh['settings.assistantImageTextEnabled.description'], '建议开启。发送前把图片消息原位替换为文本消息作为上下文，避免 UNSUPPORTED_CONTENT。在模型消息编辑器中可自定义映射文本。但模型无法读取图片内容。')
  assert.equal(enKeys.includes('settings.assistantImageText.title'), false)
  assert.equal(enKeys.includes('settings.assistantImageTextEnabled.title'), true)
  assert.equal(source.includes('ASSISTANT_IMAGE_TEXT_FIELD'), false)
  assert.ok(enKeys.includes('settings.reset.label'))
  assert.equal(enKeys.includes('settings.reset.note'), false)
  assert.equal(source.includes('settings.reset.note'), false)
  assert.ok(enKeys.includes('regenerateConfirm.title'))
  assert.ok(source.includes("kind: 'regenerateConfirm'"))
  assert.ok(source.includes("kind: 'continueConfirm'"))
  assert.ok(source.includes("kind: 'share'"))
  assert.ok(source.includes('dshcl-share-dialog'))
  assert.ok(source.includes('ShareImageRuntime.toPng'))
  assert.ok(source.includes('shareNativeAnswerHtml(sessionId, nodeKey)'))
  assert.ok(source.includes("className: 'dshcl-share-native-answer'"))
  assert.ok(source.includes('dangerouslySetInnerHTML: { __html: message.nativeAnswerHtml }'))
  assert.ok(source.includes('.dshcl-share-card .dshcl-share-answer :not(pre)>code{overflow-wrap:normal;word-break:normal}'))
  assert.ok(source.includes('.dshcl-share-card,.dshcl-share-card *{scrollbar-width:none!important;-ms-overflow-style:none!important}'))
  assert.ok(source.includes('.dshcl-share-card::-webkit-scrollbar,.dshcl-share-card *::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}'))
  assert.ok(source.includes('skipFonts: false'))
  assert.equal(source.includes('skipFonts: true'), false)
  assert.ok(source.includes('shareTurnDetailsWithUsage('))
  assert.ok(source.includes('shareTurnDetailsFromChat(chatSnapshot, nodeKey, message.turn)'))
  assert.ok(source.includes('message.usage'))
  assert.equal(source.includes("branchKind === 'original' || branchKind === 'regenerate'"), false)
  assert.ok(source.includes("className: 'dshcl-share-context'"))
  assert.ok(source.includes("t('share.showConversationTitle')"))
  assert.ok(source.includes("t('share.showTurnDetails')"))
  assert.ok(source.includes("className: 'dshcl-share-picker'"))
  assert.ok(source.includes('scrollShareMessageOptionIntoView(pickerRef.current, currentSelectedId)'))
  assert.ok(source.includes("'data-share-message-id': message.messageId"))
  assert.ok(source.includes("className: 'dshcl-share-message'"))
  assert.ok(source.includes("className: 'dshcl-share-multiselect-toggle'"))
  assert.ok(source.includes('.dshcl-share-message{display:flex;flex-direction:column;gap:16px;min-width:0}'))
  assert.ok(source.includes('.dshcl-share-message + .dshcl-share-message{padding-top:16px;border-top:.5px solid var(--dsw-alias-border-l2)}'))
  assert.ok(source.includes('.dshcl-share-message-preview{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'))
  assert.ok(source.includes('if (!hasSelectedMessages)'))
  assert.ok(source.includes('hasSelectedMessages && rendering && previewUrl === null'))
  assert.ok(source.includes('!hasSelectedMessages || rendering || previewUrl === null || exporting'))
  assert.equal(source.includes('disabled: checked && selectedMessageIds.size <= 1'), false)
  assert.ok(source.includes('function editorContextTarget(editor)'))
  assert.ok(source.includes('if (context !== null) next.context = context'))
  assert.ok(source.includes('editorInputRequestFromContext(context)'))
  assert.ok(source.includes('updateInlineMath({ latex, pos: request.editPos })'))
  assert.ok(source.includes('updateBlockMath({ latex, pos: request.editPos })'))
  assert.ok(source.includes('setLink({ href: url, title }).run()'))
  assert.ok(source.includes('insertContentAt({'))
  assert.ok(source.includes('inputRequestRef.current?.contextKey !== undefined'))
  assert.ok(source.includes("root.getAttribute('data-dshcl-variant-hidden') !== '1') continue"))
  assert.equal(zh['exportVersions.label'], '拆分所有分支会话')
  assert.equal(zh['exportVersions.confirm.title'], '确认拆分所有分支为独立会话？')
  assert.equal(zh['exportVersions.confirm.warning'], '此操作不可逆！')
  assert.equal(zh['exportVersions.confirm.confirm'], '确认')
  assert.ok(zh['exportVersions.description'].includes('此操作不可逆'))
  assert.ok(enKeys.includes('exportVersions.description'))
  assert.equal(zh['repairSessions.label'], '修复损坏的会话')
  assert.equal(en['repairSessions.label'], 'Repair damaged sessions')
  assert.ok(zh['repairSessions.description'].includes('显式迁入'))
  assert.ok(enKeys.includes('repairSessions.error'))
  assert.equal(Object.hasOwn(en, 'uninstallExport.label'), false)
  assert.equal(zh['edit.mode.title'], '正在编辑消息')
  assert.equal(zh['edit.mode.editing'], '正在编辑')
  assert.ok(enKeys.includes('edit.mode.editing'))
  assert.ok(enKeys.includes('error.editingLocked'))
  assert.ok(enKeys.includes('error.goalLocked'))
  assert.ok(zh['error.goalLocked'].includes('当前 Goal 策略不允许'))
  assert.ok(enKeys.includes('delete.goalNote'))
  assert.ok(zh['delete.goalNote'].includes('不会回退'))
  assert.ok(en['delete.goalNote'].includes('not rolled back'))
  assert.ok(source.includes("'goal-locked': 'error.goalLocked'"))
  assert.ok(enKeys.includes('edit.mode.send'))
  assert.ok(enKeys.includes('edit.mode.attachmentsFailed'))
  assert.ok(source.includes('button[class$="_primary"]'))

  assert.deepEqual(registrations.map(item => [item.key, item.value.options.id]), [
    ['conversation.chat.user-actions', 'chatlike'],
    ['conversation.chat.assistant-actions', 'chatlike'],
    ['conversation.chat.turnTail', 'chatlike-turn-tail'],
    ['conversation.input.overlay', 'chatlike-hidden-rows'],
    ['conversation.input.right', 'chatlike-edit-mode'],
    ['conversation.input.right', 'chatlike-continue-stop'],
    ['conversation.input.dock', 'chatlike-edit-mode'],
    ['conversation.input.dock', 'chatlike-inline-editor'],
    ['conversation.view', 'chatlike-tree'],
    ['shell.overlay', 'chatlike-dialog'],
    ['plugins.detail.actions', 'chatlike-export-versions'],
    ['plugins.detail.actions', 'chatlike-repair-sessions'],
  ])
  for (const { value } of registrations) {
    assert.equal(value.options.locale, 'chatlike')
    assert.equal(typeof value.options.inject, 'function')
    assert.equal(typeof value.component, 'function')
  }
  const treeRegistration = registrations.find(item => item.key === 'conversation.view').value.options
  assert.equal(treeRegistration.id, 'chatlike-tree')
  assert.equal(treeRegistration.order, 5)
  assert.equal(treeRegistration.label(), '树')
  const inlineEditorDock = registrations.find(item => item.key === 'conversation.input.dock'
    && item.value.options.id === 'chatlike-inline-editor')
  assert.equal(inlineEditorDock.value.options.order, -100)

  const sessionInject = registrations[0].value.options.inject('session-test')
  assert.equal(typeof sessionInject.controller.get, 'function')
  assert.equal(typeof sessionInject.controller.subscribe, 'function')
  assert.equal(typeof sessionInject.controller.selectBranch1, 'function')
  assert.equal(typeof sessionInject.controller.selectBranch2, 'function')
  assert.equal(typeof sessionInject.controller.setHidden, 'function')
  assert.equal(sessionInject.controller.get().pending, null)
  assert.equal(sessionInject.controller.get().hiddenTurns.length, 0)
  assert.equal(sessionInject.controller.get().messages !== null, true)
  assert.equal(typeof sessionInject.editing.get, 'function')
  assert.equal(typeof sessionInject.setEditing, 'function')
  assert.equal(typeof sessionInject.editStatus.get, 'function')
  assert.equal(typeof sessionInject.setEditDraft, 'function')
  assert.equal(typeof sessionInject.getEditDraft, 'function')
  assert.equal(typeof sessionInject.readCurrentDraftSnapshot, 'function')
  assert.equal(typeof sessionInject.editActions.get, 'function')
  assert.equal(typeof sessionInject.editActions.set, 'function')
  assert.equal(typeof sessionInject.getConversation, 'function')
  const rootInject = registrations.find(item => item.key === 'shell.overlay').value.options.inject()
  assert.equal(typeof rootInject.dialog.get, 'function')
  assert.equal(typeof rootInject.notice.get, 'function')

  for (const cleanup of cleanups.reverse()) cleanup()
})

test('the branch tree model connects reply versions to child turns and marks the active path', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const {
    branchTreeModel, branchTreeRows, branchTreeHasParallelPrompts, branchTreeHasParallelReplies,
    branchTreeShouldIndentReplies, branchTreeShouldIndentChild,
    branchTreeToggleCollapsed, branchTreeRestoreCollapsed, branchTreeResolveSelection,
    branchTreeBatchNodes, branchTreeVisibilityTargets, branchTreeDeleteTargets,
    branchTreeEmptySearch, branchTreeSearchFilterCount, branchTreeSearchActive,
    branchTreeSearchEntries, branchTreeSearchMatches, branchTreeSearchRevealKeys,
    branchTreeApplyAnnotation, branchTreeApplyGitRefs, branchTreeNoteLine,
    branchTreeBranch2IdForMessage, branchTreeOpenForMessage,
  } = plugin.__chatlikeTree
  const tree = {
    roots: ['r1', 'r3'],
    totals: { exchanges: 3, branch1s: 4, branch2s: 4 },
    records: [
      {
        id: 'r1', turn: 1, active: true, parentBranch2Id: null,
        branch1s: [{
          id: 'p1', text: 'first prompt', active: true, activeBranch2Id: 'a1',
          branch2s: [
            { id: 'a1', kind: 'original', active: true, text: 'first answer' },
            { id: 'a2', kind: 'edit', active: false, text: 'edited answer' },
          ],
        }, {
          id: 'p2', text: 'another prompt', active: false, activeBranch2Id: 'a3',
          branch2s: [{ id: 'a3', kind: 'edit', active: false, text: 'another answer' }],
        }],
      },
      {
        id: 'r2', turn: 2, active: true, parentBranch2Id: 'a1',
        branch1s: [{
          id: 'c1', text: 'second prompt', active: true, activeBranch2Id: 'a4',
          branch2s: [{ id: 'a4', kind: 'original', active: true, text: 'second answer' }],
        }],
      },
      {
        id: 'r3', turn: 1, active: false, parentBranch2Id: null,
        branch1s: [{
          id: 'd1', text: 'old prompt', active: false, activeBranch2Id: 'a5',
          branch2s: [{ id: 'a5', kind: 'original', active: false, text: 'old answer' }],
        }],
      },
    ],
  }
  const model = branchTreeModel(tree)
  assert.equal(branchTreeModel(tree), model)
  assert.equal(model.activeBranch2Id, 'a1')
  assert.equal(model.lastActiveBranch2Id, 'a4')
  assert.equal(model.activeRootIds.has('r1'), true)
  assert.equal(model.activeRootIds.has('r3'), false)
  assert.equal(model.childByBranch2.get('a1').id, 'r2')
  assert.equal(model.depthByRecord.get('r1'), 1)
  assert.equal(model.depthByRecord.get('r2'), 2)
  assert.equal(model.depthByRecord.get('r3'), 1)
  assert.equal(model.displayTurnByRecord.get('r1'), 1)
  assert.equal(model.displayTurnByRecord.get('r2'), 2)
  assert.equal(model.displayTurnByRecord.get('r3'), 3)
  assert.equal(branchTreeHasParallelPrompts(tree.records[0]), true)
  assert.equal(branchTreeHasParallelPrompts(tree.records[1]), false)
  assert.equal(branchTreeHasParallelPrompts({
    branch1s: [{ branch2s: [{ id: 'only-answer-1' }, { id: 'only-answer-2' }] }],
  }), false)
  assert.equal(branchTreeHasParallelReplies(tree.records[0].branch1s[0]), true)
  assert.equal(branchTreeHasParallelReplies(tree.records[0].branch1s[1]), false)
  assert.equal(branchTreeHasParallelReplies(tree.records[1].branch1s[0]), false)
  assert.equal(branchTreeShouldIndentReplies(tree.records[0], tree.records[0].branch1s[0]), true)
  assert.equal(branchTreeShouldIndentReplies(tree.records[0], tree.records[0].branch1s[1]), true)
  assert.equal(branchTreeShouldIndentReplies(tree.records[1], tree.records[1].branch1s[0]), false)
  assert.equal(branchTreeShouldIndentChild(tree.records[0].branch1s[0], tree.records[1]), true)
  assert.equal(branchTreeShouldIndentChild(tree.records[1].branch1s[0], {
    branch1s: [{ branch2s: [{ id: 'child-one' }] }],
  }), false)
  assert.equal(branchTreeShouldIndentChild(tree.records[1].branch1s[0], tree.records[0]), true)
  assert.deepEqual(Array.from(model.collapsibleIds), ['prompt:p1', 'a1', 'prompt:p2'])
  assert.deepEqual(Array.from(model.defaultCollapsedIds), ['prompt:p2'])
  const flatRows = branchTreeRows(model, new Set(model.defaultCollapsedIds))
  assert.deepEqual(Array.from(flatRows, row => row.id), [
    'r1:turn', 'p1:prompt', 'a1:reply', 'r2:turn', 'c1:prompt', 'a4:reply',
    'a2:reply', 'p2:prompt', 'r3:turn', 'd1:prompt', 'a5:reply',
  ])
  assert.deepEqual(Array.from(flatRows, row => row.indent), [0, 0, 16, 40, 40, 40, 16, 0, 0, 0, 0])
  assert.equal(branchTreeRows(model, new Set()).length, 12)
  assert.deepEqual(Array.from(model.activeCollapseIds), ['prompt:p1', 'a1'])
  assert.deepEqual(Array.from(model.collapseDescendants.get('prompt:p1')), ['a1'])
  assert.deepEqual(Array.from(model.collapseDescendants.get('a1')), [])
  assert.deepEqual(Array.from(branchTreeToggleCollapsed(
    model, new Set(model.collapsibleIds), 'prompt:p1',
  )), ['prompt:p2'])
  const nestedModel = branchTreeModel({
    roots: ['n1'],
    records: [
      {
        id: 'n1', turn: 1, active: true, parentBranch2Id: null,
        branch1s: [{ id: 'np', active: true, activeBranch2Id: 'na', branch2s: [
          { id: 'na', active: true }, { id: 'nb', active: false },
        ] }],
      },
      {
        id: 'n2', turn: 2, active: true, parentBranch2Id: 'na',
        branch1s: [{ id: 'nq', active: true, activeBranch2Id: 'nc', branch2s: [
          { id: 'nc', active: true }, { id: 'nd', active: false },
        ] }],
      },
    ],
  })
  assert.deepEqual(new Set(nestedModel.collapseDescendants.get('prompt:np')), new Set(['na', 'prompt:nq']))
  assert.deepEqual(Array.from(branchTreeToggleCollapsed(
    nestedModel, new Set(nestedModel.collapsibleIds), 'prompt:np',
  )), [])
  assert.deepEqual(Array.from(branchTreeRestoreCollapsed(
    model, ['a1', 'prompt:p1', 'gone'],
  )), ['a1', 'prompt:p1'])
  assert.deepEqual(Array.from(branchTreeRestoreCollapsed(model, undefined)), ['prompt:p2'])
  assert.equal(branchTreeResolveSelection(model, null, { selectedId: 'missing' }), model.lastActiveBranch2Id)
  assert.equal(branchTreeResolveSelection(model, null, { selectedId: 'a3' }), 'a3')
  assert.equal(branchTreeResolveSelection(model, 'a4', { selectedId: 'missing' }), 'a4')
  assert.equal(branchTreeResolveSelection(model, null, undefined), model.lastActiveBranch2Id)
  const rootInactive = branchTreeModel({
    ...tree,
    records: tree.records.map((record, index) => (index === 0 ? { ...record, active: false } : record)),
  })
  assert.equal(rootInactive.lastActiveBranch2Id, 'a4')
  assert.equal(rootInactive.activeRootIds.has('r1'), true)
  assert.equal(rootInactive.activeRootIds.has('r3'), false)
  assert.equal(rootInactive.byBranch2.get('a1').reachable, false)
  assert.equal(rootInactive.byBranch2.get('a4').reachable, true)
  assert.equal(model.byBranch2.get('a1').reachable, true)
  assert.equal(model.byBranch2.get('a4').reachable, true)
  assert.equal(model.byBranch2.get('a5').reachable, false)
  assert.equal(model.byBranch2.get('a5').root.id, 'r3')
  assert.equal(model.byBranch2.get('a2').record.id, 'r1')
  assert.equal(model.byBranch2.get('a2').branch1.id, 'p1')
  assert.equal(model.byBranch2.get('a4').branch2.active, true)
  const searchEntries = branchTreeSearchEntries(model)
  assert.equal(searchEntries.length, 9)
  assert.equal(branchTreeSearchEntries(model), searchEntries)
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(model, 'PROMPT', 'all'), entry => entry.nodeId),
    ['p1', 'p2', 'c1', 'd1'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(model, 'EDITED', 'all'), entry => entry.nodeId),
    ['a2'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(model, '', 'current'), entry => entry.nodeId),
    ['p1', 'a1', 'c1', 'a4'],
  )
  const searchTree = structuredClone(tree)
  searchTree.records[0].branch1s[0].branch2s[1].hidden = true
  searchTree.records[0].branch1s[0].branch2s[1].unfinished = true
  searchTree.records[0].branch1s[1].branch2s[0].goalLocked = true
  searchTree.records[0].branch1s[0].name = '正式版'
  searchTree.records[0].branch1s[0].note = '适合稳定发布'
  searchTree.records[0].branch1s[0].branch2s[1].name = '思路 A'
  searchTree.records[0].branch1s[0].branch2s[1].note = '实验性的回答'
  searchTree.records[0].branch1s[0].attachmentCount = 1
  searchTree.records[1].branch1s[0].attachmentCount = 2
  const localTime = (day) => new Date(2026, 0, day, 12).getTime()
  searchTree.records[0].branch1s[0].createdAt = localTime(1)
  searchTree.records[0].branch1s[0].branch2s[0].createdAt = localTime(1)
  searchTree.records[0].branch1s[0].branch2s[1].createdAt = localTime(2)
  searchTree.records[0].branch1s[1].createdAt = localTime(2)
  searchTree.records[0].branch1s[1].branch2s[0].createdAt = localTime(2)
  searchTree.records[1].branch1s[0].createdAt = localTime(3)
  searchTree.records[1].branch1s[0].branch2s[0].createdAt = localTime(3)
  searchTree.records[2].branch1s[0].createdAt = localTime(4)
  searchTree.records[2].branch1s[0].branch2s[0].createdAt = localTime(4)
  const searchModel = branchTreeModel(searchTree)
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '', 'hidden'), entry => entry.nodeId), ['a2'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '', 'unfinished'), entry => entry.nodeId), ['a2'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '', 'goal'), entry => entry.nodeId), ['a3'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '正式版', 'all'), entry => entry.nodeId), ['p1'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '稳定发布', 'all'), entry => entry.nodeId), ['p1'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '思路', 'all'), entry => entry.nodeId), ['a2'])
  assert.deepEqual(Array.from(branchTreeSearchMatches(searchModel, '实验性', 'all'), entry => entry.nodeId), ['a2'])
  assert.equal(branchTreeSearchMatches(searchModel, 'no such text', 'all').length, 0)
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { turnFrom: '2', turnTo: '2' }), entry => entry.nodeId),
    ['c1', 'a4'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { dateFrom: '2026-01-02', dateTo: '2026-01-02' }), entry => entry.nodeId),
    ['a2', 'p2', 'a3'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { role: 'prompt' }), entry => entry.nodeId),
    ['p1', 'p2', 'c1', 'd1'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { role: 'reply' }), entry => entry.nodeId),
    ['a1', 'a2', 'a3', 'a4', 'a5'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { attachments: true }), entry => entry.nodeId),
    ['p1', 'c1'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { shape: 'branch' }), entry => entry.nodeId),
    ['p1', 'a1', 'a2', 'p2'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { shape: 'leaf' }), entry => entry.nodeId),
    ['a2', 'a3', 'a4', 'a5'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', { statuses: ['hidden', 'goal'] }), entry => entry.nodeId),
    ['a2', 'a3'],
  )
  assert.deepEqual(
    Array.from(branchTreeSearchMatches(searchModel, '', {
      role: 'reply', shape: 'leaf', turnFrom: '2', turnTo: '2',
    }), entry => entry.nodeId),
    ['a4'],
  )
  assert.equal(branchTreeSearchActive(branchTreeEmptySearch()), false)
  assert.equal(branchTreeSearchFilterCount(branchTreeEmptySearch()), 0)
  assert.equal(branchTreeSearchFilterCount({
    ...branchTreeEmptySearch(), turnFrom: '2', role: 'prompt', attachments: true, statuses: ['hidden'],
  }), 4)
  assert.deepEqual(new Set(branchTreeSearchRevealKeys(model, 'a4')), new Set(['prompt:c1', 'a4', 'prompt:p1', 'a1']))
  assert.deepEqual(new Set(branchTreeSearchRevealKeys(model, 'a2')), new Set(['prompt:p1', 'a2']))
  assert.equal(branchTreeSearchRevealKeys(model, 'missing').length, 0)
  const localTree = branchTreeApplyAnnotation(structuredClone(tree), 'p1', null, '  新名字  ', ' 新的备注 ')
  assert.equal(localTree.records[0].branch1s[0].name, '新名字')
  assert.equal(localTree.records[0].branch1s[0].note, '新的备注')
  assert.equal(tree.records[0].branch1s[0].name, undefined)
  const localReply = branchTreeApplyAnnotation(localTree, 'p1', 'a2', ' 实验版 ', '')
  assert.equal(localReply.records[0].branch1s[0].branch2s[1].name, '实验版')
  assert.equal(localReply.records[0].branch1s[0].branch2s[1].note, undefined)
  assert.equal(localReply.records[0].branch1s[0].name, '新名字')
  const localCleared = branchTreeApplyAnnotation(localReply, 'p1', null, '', '')
  assert.equal('name' in localCleared.records[0].branch1s[0], false)
  assert.equal('note' in localCleared.records[0].branch1s[0], false)
  const gitRefs = [{ id: 'ref-1', repo: 'C:/repo', commit: 'abc', subject: 'subject' }]
  const localGit = branchTreeApplyGitRefs(structuredClone(tree), 'a2', gitRefs)
  assert.deepEqual(localGit.records[0].branch1s[0].branch2s[1].gitRefs, gitRefs)
  assert.equal('gitRefs' in tree.records[0].branch1s[0].branch2s[1], false)
  assert.equal(branchTreeApplyGitRefs(localGit, 'a2', gitRefs), localGit)
  const clearedGit = branchTreeApplyGitRefs(localGit, 'a2', [])
  assert.equal('gitRefs' in clearedGit.records[0].branch1s[0].branch2s[1], false)
  assert.equal(branchTreeApplyGitRefs(tree, 'missing', gitRefs), tree)
  assert.equal(branchTreeNoteLine(''), '')
  assert.equal(branchTreeNoteLine(undefined), '')
  assert.equal(branchTreeNoteLine('hello'), '//hello')
  assert.deepEqual(
    Array.from(branchTreeBatchNodes(model, ['a3', 'a4', 'a2', 'a1', 'a5', 'missing']), node => node.branch2.id),
    ['a1', 'a4', 'a2', 'a3'],
  )
  assert.deepEqual(
    Array.from(branchTreeDeleteTargets(model, ['a3', 'a4', 'a2', 'a1'], 'only'), node => node.branch2.id),
    ['a1', 'a4', 'a2', 'a3'],
  )
  assert.deepEqual(
    Array.from(branchTreeDeleteTargets(model, ['a3', 'a4', 'a2', 'a1'], 'subtree'), node => node.branch2.id),
    ['a1', 'a2', 'a3'],
  )
  const lockedTree = structuredClone(tree)
  lockedTree.records[0].branch1s[0].branch2s[1].goalLocked = true
  const lockedModel = branchTreeModel(lockedTree)
  assert.deepEqual(
    Array.from(branchTreeBatchNodes(lockedModel, ['a2', 'a1']), node => node.branch2.id),
    ['a1', 'a2'],
  )
  const visibilityNodes = [
    { branch2: { id: 'v1', hidden: false } },
    { branch2: { id: 'v2', hidden: true } },
    { branch2: { id: 'v3', hidden: true } },
  ]
  const hideTargets = branchTreeVisibilityTargets(visibilityNodes, true)
  assert.deepEqual(Array.from(hideTargets.targets, node => node.branch2.id), ['v1'])
  assert.equal(hideTargets.skipped, 2)
  const showTargets = branchTreeVisibilityTargets(visibilityNodes, false)
  assert.deepEqual(Array.from(showTargets.targets, node => node.branch2.id), ['v2', 'v3'])
  assert.equal(showTargets.skipped, 1)
  const focusTree = structuredClone(tree)
  focusTree.records[0].branch1s[0].branch2s[0].messageId = 'assistant-a1'
  focusTree.records[1].branch1s[0].branch2s[0].messageId = 'assistant-a4'
  const focusModel = branchTreeModel(focusTree)
  assert.equal(branchTreeBranch2IdForMessage(focusModel, 'assistant-a4'), 'a4')
  assert.equal(branchTreeBranch2IdForMessage(focusModel, 'a1'), 'a1')
  assert.equal(branchTreeBranch2IdForMessage(focusModel, 'missing'), null)
  let clickedTreeTab = 0
  sandbox.document = {
    querySelectorAll() {
      return [{ textContent: 'Tree', click() { clickedTreeTab += 1 } }]
    },
  }
  assert.equal(branchTreeOpenForMessage('s1', 'assistant-a4', 'Tree'), true)
  assert.equal(clickedTreeTab, 1)
  assert.ok(source.includes("ctx.slots.inject('conversation.view', () =>"))
  assert.ok(source.includes("id: 'chatlike-tree'"))
})

test('branch tree locate plans follow ancestors and selected descendants without replay', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { branchTreeModel, branchTreeLocatePlan } = plugin.__chatlikeTree
  const tree = {
    roots: ['r1'],
    records: [
      {
        id: 'r1', turn: 1, active: true, parentBranch2Id: null, selectedBranch2Id: 'a1',
        branch1s: [{
          id: 'p1', text: 'first prompt', active: true, activeBranch2Id: 'a1',
          branch2s: [
            {
              id: 'a1', kind: 'original', active: true, text: 'first answer',
              messageId: 'm1', locateTurn: 1, locateSeq: 10,
            },
            {
              id: 'a2', kind: 'edit', active: false, text: 'other first answer',
              messageId: 'm2', locateTurn: 5, locateSeq: 50,
            },
          ],
        }],
      },
      {
        id: 'r2', turn: 2, active: true, parentBranch2Id: 'a1', selectedBranch2Id: 'a4',
        branch1s: [{
          id: 'c1', text: 'second prompt', active: true, activeBranch2Id: 'a4',
          branch2s: [
            {
              id: 'a4', kind: 'original', active: true, text: 'second answer',
              messageId: 'm4', locateTurn: 2, locateSeq: 20,
            },
            {
              id: 'a5', kind: 'edit', active: false, text: 'other second answer',
              messageId: 'm5', locateTurn: 7, locateSeq: 70,
            },
          ],
        }],
      },
      {
        id: 'r3', turn: 3, active: false, parentBranch2Id: 'a5', selectedBranch2Id: 'a6',
        branch1s: [{
          id: 'c2', text: 'third prompt', active: false, activeBranch2Id: 'a6',
          branch2s: [{
            id: 'a6', kind: 'original', active: false, text: 'third answer',
            messageId: 'm6', locateTurn: 9, locateSeq: 90,
          }],
        }],
      },
      {
        id: 'r4', turn: 4, active: true, parentBranch2Id: 'a6', selectedBranch2Id: 'a7',
        branch1s: [{
          id: 'c3', text: 'fourth prompt', active: true, activeBranch2Id: 'a7',
          branch2s: [{
            id: 'a7', kind: 'original', active: true, text: 'fourth answer',
            messageId: 'm7', locateTurn: 11, locateSeq: 110,
          }],
        }],
      },
    ],
  }
  const model = branchTreeModel(tree)
  const a5Plan = branchTreeLocatePlan(model, model.byBranch2.get('a5'))
  assert.equal(a5Plan.targetTurn, 7)
  assert.equal(a5Plan.targetSeq, 70)
  assert.equal(a5Plan.visibleTurns.join(','), '1,7,9,11')
  const a4Plan = branchTreeLocatePlan(model, model.byBranch2.get('a4'))
  assert.equal(a4Plan.targetTurn, 2)
  assert.equal(a4Plan.targetSeq, 20)
  assert.equal(a4Plan.visibleTurns.join(','), '1,2')
  const a2Plan = branchTreeLocatePlan(model, model.byBranch2.get('a2'))
  assert.equal(a2Plan.targetTurn, 5)
  assert.equal(a2Plan.targetSeq, 50)
  assert.equal(a2Plan.visibleTurns.join(','), '5')
  const unanchored = structuredClone(tree)
  delete unanchored.records[1].branch1s[0].branch2s[1].locateTurn
  delete unanchored.records[1].branch1s[0].branch2s[1].locateSeq
  const unanchoredModel = branchTreeModel(unanchored)
  assert.equal(branchTreeLocatePlan(unanchoredModel, unanchoredModel.byBranch2.get('a5')), null)
})

test('branch tree rail filtering removes hidden turns from both the loaded navigation and turnOutline data', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const {
    branchTreeFilteredRailItems, branchTreeApplyNavigationFilter, branchTreeApplyOutlineFilter,
  } = plugin.__chatlikeTree
  const items = [{ turn: 1 }, { turn: 2 }, { turn: 3 }, { turn: 4 }]
  const turns = value => value.map(item => item.turn)
  const hidden = new Set([2, 4])
  assert.deepEqual(turns(branchTreeFilteredRailItems(items, hidden)), [1, 3])
  assert.equal(branchTreeFilteredRailItems(items, new Set()), items)

  const navigation = { current: items, calls: 0, items() { this.calls += 1; return this.current } }
  branchTreeApplyNavigationFilter(navigation, hidden)
  const filtered = navigation.items()
  assert.deepEqual(turns(filtered), [1, 3])
  assert.equal(navigation.items(), filtered)
  branchTreeApplyNavigationFilter(navigation, new Set([2]))
  assert.deepEqual(turns(navigation.items()), [1, 3, 4])

  const store = {
    rows: new Map([['turnOutline', { kind: 'sequenced', value: items }]]),
    changedKeys: [],
    apply(key, value, seq) {
      this.rows.set(key, { kind: 'sequenced', value, seq })
      this.changed(key)
    },
    changed(key) { this.changedKeys.push(key) },
  }
  branchTreeApplyOutlineFilter(store, hidden)
  assert.deepEqual(turns(store.rows.get('turnOutline').value), [1, 3])
  assert.equal(store.changedKeys.length, 1)
  const nextItems = [{ turn: 1 }, { turn: 2 }, { turn: 3 }, { turn: 4 }, { turn: 5 }]
  store.apply('turnOutline', nextItems, 2)
  assert.deepEqual(turns(store.rows.get('turnOutline').value), [1, 3, 5])
  branchTreeApplyOutlineFilter(store, new Set())
  assert.equal(store.rows.get('turnOutline').value, nextItems)
})

test('the branch tree view renders reply nodes, current-path border styling, and hides off-surface navigation', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const snapshot = {
    writable: true,
    busy: false,
    roots: ['r1'],
    totals: { exchanges: 1, branch1s: 1, branch2s: 2 },
    records: [{
      id: 'r1', turn: 1, active: true, parentBranch2Id: null,
      branch1s: [{
        id: 'p1', text: 'first prompt', active: true, activeBranch2Id: 'a1', attachmentCount: 0,
        name: '稳定版', note: '母版备注',
        branch2s: [
          { id: 'a1', kind: 'original', active: true, text: 'first answer', hidden: false, unfinished: false, tokens: null },
          {
            id: 'a2', kind: 'edit', active: false, text: 'edited answer', hidden: true, unfinished: false, tokens: null,
            name: '实验版',
            locateTurn: 1, locateSeq: 1,
            fullText: 'edited answer full body',
            gitRefs: [{
              id: 'ref-a2', repo: 'C:/repo', commit: 'abcdef0123456789',
              subject: 'subject for a2', committedAt: 1000,
            }],
          },
        ],
      }],
    }],
  }
  const liveState = { writable: true, busy: false, generation: null }
  const hookValues = [
    snapshot, false, null, 'a2', new Set(), null, null, null, liveState, new Set(),
    new Set(['node:reply:a2', 'detail:reply:a2']),
    {
      query: '', turnFrom: '', turnTo: '', dateFrom: '', dateTo: '',
      role: 'all', attachments: false, shape: 'all', current: false, statuses: [],
    },
    { chatModeOnly: false },
    'content',
    false,
    new Set(),
  ]
  let hookIndex = 0
  const layoutEffects = []
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState() { return [hookValues[hookIndex++], () => {}] },
    useEffect() {},
    useLayoutEffect(callback) { layoutEffects.push(callback) },
    useRef(value) { return { current: value } },
  }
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
  const component = registrations.find(item => item.key === 'conversation.view').value.component
  const rendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  assert.equal(hookIndex, hookValues.length)
  assert.equal(layoutEffects.length, 2)
  assert.equal(rendered.props['data-dshcl-branch-tree'], '1')
  assert.equal(source.includes('data-conversation-composer-overlay'), false)
  assert.ok(source.includes('.dshcl-tree-scroll{display:flex;flex:1;flex-direction:column;min-height:0;overflow:hidden;padding:0 24px calc(var(--dsh-composer-height,152px) + 32px);overscroll-behavior-y:none}'))
  assert.ok(source.includes('.dshcl-tree-layout{display:grid;flex:1 1 0;grid-template-columns:minmax(0,1fr) 288px;align-items:stretch;gap:20px;width:100%;max-width:none;min-height:0;margin:0}'))
  assert.ok(source.includes('.dshcl-tree-tree-pane{width:100%;max-width:100%;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain}'))
  assert.ok(source.includes('.dshcl-tree-heading{position:relative;'))
  assert.ok(source.includes('.dshcl-tree-title-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px;min-width:0}'))
  assert.ok(source.includes('.dshcl-tree-count{max-width:none;margin:0;padding:0 2px;'))
  assert.ok(source.includes('.dshcl-tree-search-results{position:absolute;z-index:4;top:100%;right:0;left:0;'))
  assert.equal(source.includes('dshcl-tree-search-overlay'), false)
  assert.ok(source.includes('dshcl-tree-search-input'))
  assert.equal(source.includes('dshcl-tree-subtitle'), false)
  assert.equal(source.includes("'tree.subtitle'"), false)
  assert.ok(source.includes('.dshcl-tree-detail{align-self:start;box-sizing:border-box;min-width:0;min-height:0;max-height:100%;overflow-y:auto;overflow-x:hidden;'))
  assert.ok(source.includes('.dshcl-tree-forest{width:max-content;min-width:100%}'))
  assert.ok(source.includes('.dshcl-tree-history{filter:grayscale(1);opacity:.6}'))
  assert.equal(source.includes('dshcl-tree-history-divider'), false)
  assert.equal(source.includes("'tree.otherRoots'"), false)
  assert.equal(source.includes('historicalRoots'), false)
  assert.ok(source.includes("active ? 'dshcl-tree-root' : 'dshcl-tree-root dshcl-tree-history'"))
  assert.equal(source.includes('details.dshcl-tree-history'), false)
  assert.equal(source.includes('dshcl-tree-history-note'), false)
  assert.ok(source.includes('new ResizeObserver(scheduleMeasure)'))
  assert.ok(source.includes('if (width === lastWidth) return'))
  assert.ok(source.includes('.dshcl-tree-text-collapsed{display:-webkit-box;overflow:hidden;white-space:pre-wrap;text-overflow:ellipsis;-webkit-box-orient:vertical;-webkit-line-clamp:3}'))
  assert.ok(source.includes('.dshcl-tree-turn-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-height:22px;margin-bottom:4px;padding-left:22px}'))
  assert.ok(source.includes('.dshcl-tree-answer{display:block;flex:0 1 auto;box-sizing:border-box;width:fit-content;max-width:720px;'))
  const nodes = []
  const visit = value => {
    if (Array.isArray(value)) { for (const item of value) visit(item); return }
    if (value === null || typeof value !== 'object') return
    nodes.push(value)
    visit(value.children)
  }
  visit(rendered)
  const answerButtons = nodes.filter(node =>
    node.props?.role === 'button' && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-answer'))
  assert.equal(answerButtons.length, 2)
  const titleRow = nodes.find(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-title-row'))
  assert.ok(titleRow)
  assert.equal(titleRow.children.some(child =>
    String(child?.props?.className ?? '').split(' ').includes('dshcl-tree-title')), true)
  assert.equal(titleRow.children.some(child =>
    String(child?.props?.className ?? '').split(' ').includes('dshcl-tree-count')), true)
  assert.equal(answerButtons.filter(node => node.props['aria-pressed'] === 'true').length, 1)
  assert.equal(answerButtons.filter(node => node.props['data-dshcl-tree-current'] === '1').length, 1)
  assert.equal(answerButtons.filter(node => node.props['aria-current'] === 'true').length, 1)
  // Two tree-node badges plus the two labels in the details panel.
  assert.equal(nodes.filter(node => String(node.props?.className ?? '').split(' ').includes('dshcl-tree-name')).length, 4)
  assert.ok(JSON.stringify(rendered).includes('稳定版'))
  assert.ok(JSON.stringify(rendered).includes('实验版'))
  assert.ok(JSON.stringify(rendered).includes('母版备注'))
  assert.ok(JSON.stringify(rendered).includes('//母版备注'))
  const noteInput = nodes.find(node => node.type === 'textarea' && node.props?.name === 'note')
  assert.equal(noteInput.props.defaultValue, '母版备注')
  assert.ok(source.includes('dshcl-tree-annotation'))
  const promptButton = nodes.find(node => node.props?.role === 'button'
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-prompt-button'))
  assert.equal(String(promptButton.props.className).split(' ').includes('dshcl-tree-prompt-focused'), true)
  assert.equal(promptButton.props['data-dshcl-tree-current'], undefined)
  assert.equal(promptButton.props['aria-current'], undefined)
  assert.equal(JSON.stringify(rendered).includes('tree.current'), false)
  assert.ok(source.includes('.dshcl-tree-prompt-button[data-dshcl-tree-current="1"],.dshcl-tree-answer[data-dshcl-tree-current="1"]{border-color:var(--dsw-alias-state-business-primary)}'))
  assert.ok(source.includes('.dshcl-tree-answer[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover)}'))
  assert.ok(source.includes('.dshcl-tree-prompt-button.dshcl-tree-prompt-focused{background:var(--dsw-alias-interactive-bg-hover)}'))
  assert.equal(source.includes('.dshcl-tree-prompt-button[aria-pressed="true"]'), false)
  assert.equal(source.includes('dshcl-tree-pill-current'), false)
  assert.ok(source.includes('.dshcl-tree-children{min-width:0;margin-top:2px;margin-left:12px;padding-left:12px;border-left:1px solid var(--dsw-alias-border-l1)}'))
  assert.ok(source.includes('.dshcl-tree-replies-flat{margin-left:0;padding-left:0;border-left:0}'))
  const sectionToggles = nodes.filter(node => node.type === 'button'
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-section-toggle'))
  assert.equal(sectionToggles.length, 1)
  assert.equal(sectionToggles.every(node => node.props['aria-expanded'] === 'true'), true)
  assert.equal(nodes.some(node => node.props?.role === 'alert'), false)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.switch')), false)
  assert.ok(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.showVersion')))
  assert.ok(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.deleteVersion')))
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.locateInChat')), false)
  assert.ok(source.includes('.dshcl-tree-detail-secondary{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;flex-basis:100%}'))
  const secondaryActions = nodes.find(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-detail-secondary'))
  assert.ok(secondaryActions)
  assert.equal(JSON.stringify(secondaryActions).includes('tree.showVersion'), true)
  assert.equal(JSON.stringify(secondaryActions).includes('tree.deleteVersion'), true)
  assert.equal(JSON.stringify(secondaryActions).includes('tree.switch'), false)
  assert.ok(source.includes('simpleDelete || active.treeNote === undefined'))
  assert.ok(source.includes("kind !== 'user' && kind !== 'assistant-step'"))
  assert.ok(source.includes('branchTreeOutlineRows(rows)'))
  assert.ok(source.includes("row.closest('[data-conversation-scroll]')"))
  assert.ok(source.includes('if (!inView(user) && typeof user.scrollIntoView'))
  assert.ok(source.includes('const deadline = startedAt + (Number.isFinite(options.timeoutMs) ? options.timeoutMs : 800)'))
  assert.ok(source.includes("window.addEventListener(type, stopWatching, { capture: true, passive: true })"))
  assert.ok(source.includes("t('tree.locateInChat')"))
  assert.equal(source.includes('tree.exitPreview'), false)
  assert.equal(source.includes('dshcl-history-preview'), false)
  assert.ok(source.includes('const historyPreviewStore = createStore({})'))
  assert.ok(source.includes('.dshcl-tree-locate-outline{position:fixed;'))
  assert.ok(source.includes("requestJson('/tree-visibility'"))
  assert.ok(source.includes("requestJson('/tree-delete'"))
  assert.ok(nodes.some(node => String(node.props?.className ?? '').split(' ').includes('dshcl-tree-detail')))
  const textToggles = nodes.filter(node => node.type === 'button'
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-text-toggle'))
  assert.ok(textToggles.length >= 1)
  assert.equal(textToggles.every(node => node.props['aria-expanded'] === 'false'), true)
  const collapsedTexts = nodes.filter(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-text-collapsed'))
  assert.ok(collapsedTexts.length >= 2)
  assert.equal(collapsedTexts.some(node => String(node.props?.className ?? '').split(' ').includes('dshcl-tree-text-expanded')), false)

  const detailTabs = nodes.filter(node => node.props?.role === 'tab')
  assert.equal(detailTabs.length, 2)
  assert.equal(detailTabs[0].props['aria-selected'], 'true')
  assert.equal(detailTabs[1].props['aria-selected'], 'false')
  assert.equal(detailTabs[0].children.includes('tree.detailContent'), true)
  assert.equal(detailTabs[1].children.includes('tree.detailGit'), true)
  const initialContentPanel = nodes.find(node => node.props?.id === 'dshcl-tree-panel-content')
  const initialGitPanel = nodes.find(node => node.props?.id === 'dshcl-tree-panel-git')
  assert.equal(initialContentPanel.props.hidden, false)
  assert.equal(initialGitPanel.props.hidden, true)
  assert.ok(source.includes('.dshcl-tree-detail-tabs{'))
  assert.ok(source.includes('.dshcl-gitbind{'))
  assert.ok(source.includes('.dshcl-dialog.dshcl-gitrefs-dialog{'))
  assert.ok(source.includes('function LinkIcon()'))
  assert.ok(source.includes('label: tooltip ?? label'))
  assert.ok(source.includes("requestJson('/workspace-repos'"))
  assert.ok(source.includes("requestJson('/git-refs'"))
  assert.ok(source.includes("active?.kind === 'gitRefs'"))
  assert.ok(source.includes("kind: 'gitRefs'"))

  hookValues[13] = 'git'
  hookIndex = 0
  const gitTabView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  nodes.length = 0
  visit(gitTabView)
  assert.equal(hookIndex, hookValues.length)
  const gitEditor = nodes.find(node => typeof node.type === 'function' && node.type.name === 'GitRefsEditor')
  assert.ok(gitEditor)
  assert.equal(gitEditor.props.sessionId, 'session-x')
  assert.equal(gitEditor.props.branch2Id, 'a2')
  assert.equal(gitEditor.props.disabled, false)
  assert.equal(gitEditor.props.initialRefs.length, 1)
  assert.equal(gitEditor.props.initialRefs[0].id, 'ref-a2')
  assert.equal(nodes.find(node => node.props?.id === 'dshcl-tree-panel-content').props.hidden, true)
  assert.equal(nodes.find(node => node.props?.id === 'dshcl-tree-panel-git').props.hidden, false)
  hookValues[13] = 'content'

  const defaultChatModePreference = hookValues[12]
  hookValues[12] = { chatModeOnly: true }
  hookIndex = 0
  const nonChatView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
    useProjection: key => (key === 'agentPreset' ? 'standard' : undefined),
  })
  nodes.length = 0
  visit(nonChatView)
  assert.equal(hookIndex, hookValues.length)
  assert.equal(nodes.some(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-detail-secondary')), false)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.showVersion')), false)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.deleteVersion')), false)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.switch')), false)
  const nonChatMulti = nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes('tree.multiSelect'))
  assert.ok(nonChatMulti)
  assert.equal(nonChatMulti.props.disabled, true)

  hookIndex = 0
  const chatModeView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
    useProjection: key => (key === 'agentPreset' ? 'chat' : undefined),
  })
  nodes.length = 0
  visit(chatModeView)
  assert.equal(nodes.some(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-detail-secondary')), true)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.deleteVersion')), true)
  const chatMulti = nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes('tree.multiSelect'))
  assert.ok(chatMulti)
  assert.equal(chatMulti.props.disabled, false)
  assert.ok(source.includes('const multiSelectDisabled = !chatlikeUiVisible || loading || switching !== null'))
  assert.ok(source.includes('if (chatlikeUiVisible || !multiSelect) return'))
  hookValues[12] = defaultChatModePreference

  hookIndex = 0
  hookValues[9] = new Set(['reply:a2'])
  const expandedView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  nodes.length = 0
  visit(expandedView)
  assert.equal(JSON.stringify(expandedView).includes('edited answer full body'), true)
  assert.equal(nodes.filter(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-answer-text')
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-text-expanded')).length, 1)
  assert.equal(nodes.some(node => node.type === 'button'
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-text-toggle')
    && node.props['aria-expanded'] === 'true'), true)

  hookIndex = 0
  hookValues[9] = new Set()
  hookValues[11] = { ...hookValues[11], query: 'edited' }
  const searchView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  nodes.length = 0
  visit(searchView)
  assert.equal(nodes.filter(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-search-input')).length, 1)
  const searchHits = nodes.filter(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-search-hit'))
  assert.equal(searchHits.length, 1)
  assert.equal(JSON.stringify(searchHits[0]).includes('edited answer'), true)

  hookIndex = 0
  hookValues[11] = { ...hookValues[11], query: '', current: true }
  const filterView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  nodes.length = 0
  visit(filterView)
  const heading = nodes.find(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-heading'))
  assert.equal(heading.children.some(child =>
    String(child?.props?.className ?? '').split(' ').includes('dshcl-tree-filter-chips')), true)
  assert.equal(heading.children.some(child =>
    String(child?.props?.className ?? '').split(' ').includes('dshcl-tree-search-results')), true)

  hookIndex = 0
  hookValues[14] = true
  hookValues[15] = new Set(['a1'])
  let batchDialog = null
  const multiView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
    dialog: { set: value => { batchDialog = value } },
  })
  nodes.length = 0
  visit(multiView)
  assert.equal(hookIndex, hookValues.length)
  const buttonWithText = text => nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes(text))
  const checkboxes = nodes.filter(node => node.type === 'input'
    && String(node.props?.className ?? '').split(' ').includes('dshcl-tree-answer-check'))
  assert.equal(checkboxes.length, 2)
  assert.equal(checkboxes[0].props.checked, true)
  assert.equal(checkboxes[1].props.checked, false)
  assert.equal(checkboxes[0].props.disabled, false)
  assert.equal(buttonWithText('tree.multiSelectExit') !== undefined, true)
  assert.equal(buttonWithText('tree.multiHide').props.disabled, false)
  assert.equal(buttonWithText('tree.multiShow').props.disabled, true)
  assert.equal(buttonWithText('tree.multiDelete').props.disabled, false)
  assert.equal(String(buttonWithText('tree.multiDelete').props.className).split(' ').includes('dshcl-tree-tool-danger'), true)
  const selectedCount = nodes.find(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-multi-count'))
  assert.equal(selectedCount.children.includes('tree.multiSelectCount'), true)
  buttonWithText('tree.multiDelete').props.onClick()
  assert.equal(batchDialog.kind, 'delete')
  assert.equal(batchDialog.batch, true)
  assert.equal(batchDialog.hasChildren, true)
  assert.equal(batchDialog.treeNote, 'tree.batchDeleteNote')
  assert.equal(typeof batchDialog.submit, 'function')
  assert.ok(source.includes('.dshcl-tree-answer-shell{position:relative;'))
  assert.ok(source.includes('.dshcl-tree-answer-check-wrap{position:absolute;top:4px;right:4px;'))
  assert.equal(source.includes('.dshcl-tree-answer-shell-multi .dshcl-tree-answer{padding-right:30px}'), false)
  assert.ok(source.includes('.dshcl-tree-batch-note{flex:1 0 100%;'))
  assert.ok(source.includes('.dshcl-tree-tool.dshcl-tree-tool-danger{color:var(--dsw-alias-state-error-primary)}'))

  hookIndex = 0
  hookValues[14] = false
  hookValues[15] = new Set()
  const normalView = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  nodes.length = 0
  visit(normalView)
  assert.equal(buttonWithText('tree.multiSelect') !== undefined, true)
  assert.equal(buttonWithText('tree.multiSelect').props.disabled, false)
  assert.equal(nodes.some(node => String(node.props?.className ?? '').split(' ').includes('dshcl-tree-answer-check')), false)
  assert.equal(nodes.some(node => node.type === 'button' && Array.isArray(node.children)
    && node.children.includes('tree.multiHide')), false)
})

test('the branch tree shows historical and active roots in one ordered forest', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const snapshot = {
    writable: true,
    busy: false,
    roots: ['r0', 'r1'],
    totals: { exchanges: 2, branch1s: 2, branch2s: 2 },
    records: [
      {
        id: 'r0', turn: 1, active: false, parentBranch2Id: null,
        branch1s: [{
          id: 'p0', text: 'old prompt', active: false, activeBranch2Id: 'h1', attachmentCount: 0,
          branch2s: [{
            id: 'h1', kind: 'original', active: false, text: 'old answer',
            hidden: false, unfinished: false, tokens: null,
          }],
        }],
      },
      {
        id: 'r1', turn: 2, active: true, parentBranch2Id: null,
        branch1s: [{
          id: 'p1', text: 'new prompt', active: true, activeBranch2Id: 'a1', attachmentCount: 0,
          branch2s: [{
            id: 'a1', kind: 'original', active: true, text: 'new answer',
            hidden: false, unfinished: false, tokens: null,
          }],
        }],
      },
    ],
  }
  const liveState = { writable: true, busy: false, generation: null }
  const hookValues = [
    snapshot, false, null, null, new Set(), null, null, null, liveState,
    new Set(), new Set(),
    {
      query: '', turnFrom: '', turnTo: '', dateFrom: '', dateTo: '',
      role: 'all', attachments: false, shape: 'all', current: false, statuses: [],
    },
    { chatModeOnly: false },
    'content', false, new Set(),
  ]
  let hookIndex = 0
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState() { return [hookValues[hookIndex++], () => {}] },
    useEffect() {},
    useLayoutEffect() {},
    useRef(value) { return { current: value } },
  }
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
  const component = registrations.find(item => item.key === 'conversation.view').value.component
  const rendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  assert.equal(hookIndex, hookValues.length)
  const nodes = []
  const visit = value => {
    if (Array.isArray(value)) { for (const item of value) visit(item); return }
    if (value === null || typeof value !== 'object') return
    nodes.push(value)
    visit(value.children)
  }
  visit(rendered)
  const rootRows = nodes.filter(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-root'))
  assert.deepEqual(rootRows.map(root => root.props.className), [
    'dshcl-tree-root dshcl-tree-history',
    'dshcl-tree-root',
  ])
  assert.equal(nodes.some(node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-tree-history-divider')), false)
  assert.ok(JSON.stringify(rendered).includes('old prompt'))
  assert.ok(JSON.stringify(rendered).includes('new prompt'))
})

test('branch tree grays compacted records and hides off-surface navigation', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const snapshot = {
    writable: true,
    busy: false,
    roots: ['r1'],
    totals: { exchanges: 1, branch1s: 1, branch2s: 2 },
    records: [{
      id: 'r1', turn: 1, active: true, parentBranch2Id: null, compressed: true, selectable: false,
      branch1s: [{
        id: 'p1', text: 'old prompt', active: true, activeBranch2Id: 'a1', attachmentCount: 0,
        branch2s: [
          {
            id: 'a1', kind: 'original', active: true, hidden: false, text: 'old answer',
            messageId: 'm1', unfinished: false, goalLocked: false, tokens: null,
          },
          {
            id: 'a2', kind: 'edit', active: false, hidden: false, text: 'old alternative',
            messageId: 'm2', unfinished: false, goalLocked: false, tokens: null,
          },
        ],
      }],
    }],
  }
  const liveState = { writable: true, busy: false, generation: null }
  const hookValues = [
    snapshot, false, null, 'a2', new Set(), null, null, null, liveState,
    new Set(), new Set(),
    {
      query: '', turnFrom: '', turnTo: '', dateFrom: '', dateTo: '',
      role: 'all', attachments: false, shape: 'all', current: false, statuses: [],
    },
    { chatModeOnly: false },
    'content', false, new Set(),
  ]
  let hookIndex = 0
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState() { return [hookValues[hookIndex++], () => {}] },
    useEffect() {},
    useLayoutEffect() {},
    useRef(value) { return { current: value } },
  }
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
  const component = registrations.find(item => item.key === 'conversation.view').value.component
  const rendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  assert.equal(hookIndex, hookValues.length)
  const nodes = []
  const visit = value => {
    if (Array.isArray(value)) { for (const item of value) visit(item); return }
    if (value === null || typeof value !== 'object') return
    nodes.push(value)
    visit(value.children)
  }
  visit(rendered)
  const rowWith = className => nodes.filter(node => (
    String(node.props?.className ?? '').split(' ').includes(className)
  ))
  for (const className of ['dshcl-tree-turn-row', 'dshcl-tree-prompt-row', 'dshcl-tree-answer-row']) {
    const rows = rowWith(className)
    assert.ok(rows.length > 0)
    assert.equal(rows.every(row => String(row.props.className).split(' ').includes('dshcl-tree-history')), true)
  }
  const buttonWithText = text => nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes(text))
  for (const label of ['tree.hideVersion', 'tree.deleteVersion']) {
    const button = buttonWithText(label)
    assert.ok(button)
    assert.equal(button.props.disabled, true)
  }
  assert.equal(buttonWithText('tree.switch'), undefined)
  assert.equal(buttonWithText('tree.locateInChat'), undefined)
  const secondSnapshot = {
    ...snapshot,
    records: snapshot.records.map(record => ({ ...record, compressed: false })),
  }
  hookValues[0] = secondSnapshot
  hookIndex = 0
  const secondRendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  const secondNodes = []
  const visitSecond = value => {
    if (Array.isArray(value)) { for (const item of value) visitSecond(item); return }
    if (value === null || typeof value !== 'object') return
    secondNodes.push(value)
    visitSecond(value.children)
  }
  visitSecond(secondRendered)
  const secondButtonWithText = text => secondNodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes(text))
  assert.equal(secondButtonWithText('tree.switch'), undefined)
  assert.equal(secondButtonWithText('tree.deleteVersion').props.disabled, true)
  assert.equal(secondButtonWithText('tree.hideVersion').props.disabled, false)
  const unreachableSnapshot = {
    ...secondSnapshot,
    records: secondSnapshot.records.map(record => ({
      ...record,
      active: false,
      selectable: false,
    })),
  }
  hookValues[0] = unreachableSnapshot
  hookIndex = 0
  const thirdRendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  const thirdNodes = []
  const visitThird = value => {
    if (Array.isArray(value)) { for (const item of value) visitThird(item); return }
    if (value === null || typeof value !== 'object') return
    thirdNodes.push(value)
    visitThird(value.children)
  }
  visitThird(thirdRendered)
  assert.equal(thirdNodes.some(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes('tree.switch')), false)
  assert.equal(thirdNodes.some(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes('tree.locateInChat')), false)
})

test('branch tree shows ordinary actions for a goal-related branch', () => {
  let loaded
  const sandbox = { window: { __ModuleLoader__: { load(entry) { loaded = entry } } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const snapshot = {
    writable: true,
    busy: false,
    roots: ['r1'],
    totals: { exchanges: 1, branch1s: 1, branch2s: 1 },
    records: [{
      id: 'r1', turn: 1, active: true, parentBranch2Id: null, compressed: false, selectable: true,
      branch1s: [{
        id: 'p1', text: 'goal prompt', active: true, activeBranch2Id: 'a1', attachmentCount: 0,
        branch2s: [{
          id: 'a1', kind: 'original', active: true, hidden: false, text: 'goal answer',
          messageId: 'm1', unfinished: false, goalLocked: true, tokens: null,
        }],
      }],
    }],
  }
  const liveState = { writable: true, busy: false, generation: null }
  const hookValues = [
    snapshot, false, null, 'a1', new Set(), null, null, null, liveState,
    new Set(), new Set(),
    {
      query: '', turnFrom: '', turnTo: '', dateFrom: '', dateTo: '',
      role: 'all', attachments: false, shape: 'all', current: false, statuses: [],
    },
    { chatModeOnly: false },
    'content', false, new Set(),
  ]
  let hookIndex = 0
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState() { return [hookValues[hookIndex++], () => {}] },
    useEffect() {},
    useLayoutEffect() {},
    useRef(value) { return { current: value } },
  }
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
  const component = registrations.find(item => item.key === 'conversation.view').value.component
  const rendered = component({
    sessionId: 'session-x',
    controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
    t: key => key,
  })
  assert.equal(hookIndex, hookValues.length)
  const nodes = []
  const visit = value => {
    if (Array.isArray(value)) { for (const item of value) visit(item); return }
    if (value === null || typeof value !== 'object') return
    nodes.push(value)
    visit(value.children)
  }
  visit(rendered)
  const buttonWithText = text => nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes(text))
  const deleteButton = buttonWithText('tree.deleteVersion')
  assert.ok(deleteButton)
  assert.equal(deleteButton.props.disabled, false)
  const hideButton = buttonWithText('tree.hideVersion')
  assert.ok(hideButton)
  assert.equal(hideButton.props.disabled, false)
  const openButton = buttonWithText('tree.openInChat')
  assert.ok(openButton)
  assert.equal(buttonWithText('tree.switch'), undefined)
  assert.ok(JSON.stringify(rendered).includes('tree.goalLocked'))
  assert.equal(JSON.stringify(rendered).includes('error.goalLocked'), false)
})

test('branch tree multi-select batches skip already hidden or visible versions and delete in tree order', async () => {
  let loaded
  const snapshot = {
    ok: true,
    writable: true,
    busy: false,
    roots: ['r1'],
    totals: { exchanges: 2, branch1s: 2, branch2s: 3 },
    records: [
      {
        id: 'r1', turn: 1, active: true, parentBranch2Id: null,
        branch1s: [{
          id: 'p1', active: true, activeBranch2Id: 'a1', text: 'prompt one', attachmentCount: 0,
          branch2s: [
            { id: 'a1', kind: 'original', active: true, hidden: false, text: 'answer one' },
            { id: 'a2', kind: 'edit', active: false, hidden: true, text: 'answer two' },
          ],
        }],
      },
      {
        id: 'r2', turn: 2, active: true, parentBranch2Id: 'a1',
        branch1s: [{
          id: 'c1', active: true, activeBranch2Id: 'a3', text: 'child prompt', attachmentCount: 0,
          branch2s: [
            { id: 'a3', kind: 'original', active: true, hidden: true, text: 'child answer' },
          ],
        }],
      },
    ],
  }
  const liveState = { writable: true, busy: false, generation: null }
  const fetchCalls = []
  const fakeFetch = async (url, init) => {
    const requestPath = String(url)
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
    fetchCalls.push({ path: requestPath, body })
    let data
    if (requestPath.endsWith('/tree')) data = structuredClone(snapshot)
    else if (requestPath.endsWith('/tree-visibility')) data = { ok: true }
    else if (requestPath.endsWith('/tree-delete')) data = { ok: true, flushed: true }
    else data = { ok: true }
    return { ok: true, status: 200, json: async () => data }
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
    fetch: fakeFetch,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const hookValues = [
    snapshot, false, null, null, new Set(), null, null, null, liveState, new Set(), new Set(),
    {
      query: '', turnFrom: '', turnTo: '', dateFrom: '', dateTo: '',
      role: 'all', attachments: false, shape: 'all', current: false, statuses: [],
    },
    { chatModeOnly: false },
    'content',
    true,
    new Set(['a1', 'a2', 'a3']),
  ]
  let hookIndex = 0
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState() { return [hookValues[hookIndex++], () => {}] },
    useEffect() {},
    useLayoutEffect() {},
    useRef(value) { return { current: value } },
  }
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
  const component = registrations.find(item => item.key === 'conversation.view').value.component
  let batchDialog = null
  const renderTree = (selected) => {
    hookValues[15] = selected
    hookIndex = 0
    return component({
      sessionId: 'session-x',
      controller: { get: () => liveState, subscribe: () => () => {}, load: async () => {} },
      t: key => key,
      dialog: { set: value => { batchDialog = value } },
    })
  }
  const collect = (tree) => {
    const nodes = []
    const visit = value => {
      if (Array.isArray(value)) { for (const item of value) visit(item); return }
      if (value === null || typeof value !== 'object') return
      nodes.push(value)
      visit(value.children)
    }
    visit(tree)
    return nodes
  }
  const findButton = (nodes, text) => nodes.find(node => node.type === 'button'
    && Array.isArray(node.children) && node.children.includes(text))
  const tick = () => new Promise(resolve => setImmediate(resolve))
  const waitForTreeReload = async () => {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      if (fetchCalls.some(call => call.path.endsWith('/tree'))) {
        await tick()
        return
      }
      await tick()
    }
    throw new Error('tree reload did not complete')
  }

  fetchCalls.length = 0
  const hideButton = findButton(collect(renderTree(new Set(['a1', 'a2', 'a3']))), 'tree.multiHide')
  assert.ok(hideButton)
  hideButton.props.onClick()
  await waitForTreeReload()
  const hideCalls = fetchCalls.filter(call => call.path.endsWith('/tree-visibility'))
  assert.deepEqual(hideCalls.map(call => call.body.branch2Id), ['a1'])
  assert.equal(hideCalls[0].body.hidden, true)

  fetchCalls.length = 0
  const showButton = findButton(collect(renderTree(new Set(['a1', 'a2', 'a3']))), 'tree.multiShow')
  assert.ok(showButton)
  showButton.props.onClick()
  await waitForTreeReload()
  const showCalls = fetchCalls.filter(call => call.path.endsWith('/tree-visibility'))
  assert.deepEqual(showCalls.map(call => call.body.branch2Id), ['a3', 'a2'])
  assert.equal(showCalls.every(call => call.body.hidden === false), true)

  fetchCalls.length = 0
  batchDialog = null
  const deleteButton = findButton(collect(renderTree(new Set(['a1', 'a3']))), 'tree.multiDelete')
  assert.ok(deleteButton)
  deleteButton.props.onClick()
  assert.ok(batchDialog)
  await batchDialog.submit('only')
  const onlyCalls = fetchCalls.filter(call => call.path.endsWith('/tree-delete'))
  assert.deepEqual(onlyCalls.map(call => call.body), [
    { sessionId: 'session-x', branch2Id: 'a1', mode: 'only' },
    { sessionId: 'session-x', branch2Id: 'a3', mode: 'only' },
  ])

  fetchCalls.length = 0
  await batchDialog.submit('subtree')
  const subtreeCalls = fetchCalls.filter(call => call.path.endsWith('/tree-delete'))
  assert.deepEqual(subtreeCalls.map(call => call.body), [
    { sessionId: 'session-x', branch2Id: 'a1', mode: 'subtree' },
  ])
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
        branch2Id: 'unfinished-reply',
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
    visit(renderRegisteredComponent(component, { ...props, ...extra }))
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
  assert.notEqual(byLabel(assistantButtons, 'action.viewInTree'), undefined)
  assert.equal(byLabel(buttons(userActions, { messageId: 'u1' }), 'action.viewInTree'), undefined)
  snapshot.messages.u1.branch1 = { index: 2, total: 3 }
  snapshot.messages.a1.branch1 = { index: 2, total: 3 }
  snapshot.messages.a1.promptMessageId = 'u1'
  const collectNodes = value => {
    if (Array.isArray(value)) return value.flatMap(collectNodes)
    if (value === null || value === undefined || typeof value !== 'object') return []
    return [value, ...collectNodes(value.children)]
  }
  const assistantTreeNodes = collectNodes(
    renderRegisteredComponent(assistantActions, { ...props, messageId: 'a1' }),
  )
  assert.equal(assistantTreeNodes.some(node => typeof node.props?.onSwitch === 'function'), false)
  const userTreeNodes = collectNodes(
    renderRegisteredComponent(userActions, { ...props, messageId: 'u1' }),
  )
  assert.ok(userTreeNodes.some(node => (
    node.props?.info?.index === 2 && node.props?.info?.total === 3
    && typeof node.props?.onSwitch === 'function'
  )))
  delete snapshot.messages.u1.branch1
  delete snapshot.messages.a1.branch1
  delete snapshot.messages.a1.promptMessageId
  const quickPreferences = plugin.__chatlikeEditor.uiPreferences
  const originalQuickPreferences = quickPreferences.get()
  quickPreferences.set({ ...originalQuickPreferences, enabledQuickButtons: ['viewInTree'] })
  const onlyTreeAssistant = buttons(assistantActions, { messageId: 'a1' })
  assert.notEqual(byLabel(onlyTreeAssistant, 'action.viewInTree'), undefined)
  assert.equal(byLabel(onlyTreeAssistant, 'action.edit'), undefined)
  assert.equal(byLabel(onlyTreeAssistant, 'action.regenerate'), undefined)
  assert.equal(byLabel(onlyTreeAssistant, 'action.hideTurn'), undefined)
  assert.equal(byLabel(onlyTreeAssistant, 'action.showTurn'), undefined)
  assert.equal(byLabel(buttons(userActions, { messageId: 'u1' }), 'action.edit'), undefined)
  assert.equal(byLabel(buttons(turnTail, { turn: { turn: 2 } }), 'action.retry'), undefined)
  quickPreferences.set({ ...originalQuickPreferences, enabledQuickButtons: ['editUser'] })
  assert.notEqual(byLabel(buttons(userActions, { messageId: 'u1' }), 'action.edit'), undefined)
  assert.equal(byLabel(buttons(assistantActions, { messageId: 'a1' }), 'action.edit'), undefined)
  quickPreferences.set({ ...originalQuickPreferences, enabledQuickButtons: ['editAssistant'] })
  assert.equal(byLabel(buttons(userActions, { messageId: 'u1' }), 'action.edit'), undefined)
  assert.notEqual(byLabel(buttons(assistantActions, { messageId: 'a1' }), 'action.edit'), undefined)
  quickPreferences.set(originalQuickPreferences)
  assert.notEqual(byLabel(buttons(turnTail, { turn: { turn: 2 } }), 'action.retry').disabled, true)
  assert.notEqual(byLabel(buttons(turnTail, { turn: { turn: 2 } }), 'action.gitBind'), undefined)
  quickPreferences.set({ ...originalQuickPreferences, quickButtonGitCommit: false })
  assert.equal(byLabel(buttons(turnTail, { turn: { turn: 2 } }), 'action.gitBind'), undefined)
  quickPreferences.set(originalQuickPreferences)

  snapshot.pending = { kind: 'branch2', messageId: 'a1' }
  const pendingUser = buttons(userActions, { messageId: 'u1' })
  const pendingAssistant = buttons(assistantActions, { messageId: 'a1' })
  const pendingTail = buttons(turnTail, { turn: { turn: 2 } })
  assert.equal(byLabel(pendingUser, 'action.edit').disabled, true)
  assert.equal(byLabel(pendingUser, 'action.edit').silentDisabled, true)
  assert.equal(byLabel(pendingAssistant, 'action.edit').disabled, true)
  assert.equal(byLabel(pendingAssistant, 'action.edit').silentDisabled, true)
  assert.equal(byLabel(pendingAssistant, 'action.regenerate').silentDisabled, true)
  assert.equal(byLabel(pendingAssistant, 'action.showTurn').silentDisabled, true)
  assert.equal(byLabel(pendingAssistant, 'action.deleteTurn').silentDisabled, true)
  assert.equal(byLabel(pendingTail, 'action.retry').silentDisabled, true)
  assert.equal(byLabel(pendingTail, 'action.showTurn').silentDisabled, true)
  assert.equal(byLabel(pendingTail, 'action.deleteTurn').silentDisabled, true)
  assert.equal(byLabel(pendingTail, 'action.gitBind').disabled, true)
  assert.equal(byLabel(pendingTail, 'action.gitBind').silentDisabled, true)

  snapshot.pending = null
  snapshot.busy = true
  const busyAssistant = buttons(assistantActions, { messageId: 'a1' })
  assert.equal(byLabel(busyAssistant, 'action.edit').disabled, true)
  assert.notEqual(byLabel(busyAssistant, 'action.edit').silentDisabled, true)
  assert.notEqual(byLabel(busyAssistant, 'action.regenerate').silentDisabled, true)
  snapshot.busy = false

  const injected = registrations.find(item => item.key === 'conversation.chat.user-actions').value.options.inject('session-x')
  injected.setEditing('session-x', { messageId: 'u1', seeded: true })
  const lockedUser = renderRegisteredComponent(userActions, { ...props, messageId: 'u1', editing: injected.editing })
  const lockedAssistant = buttons(assistantActions, { messageId: 'a1', editing: injected.editing })
  const lockedTail = buttons(turnTail, { turn: { turn: 2 }, editing: injected.editing })
  assert.equal(byLabel(buttons(userActions, { messageId: 'u1', editing: injected.editing }), 'action.edit').disabled, true)
  assert.equal(byLabel(lockedAssistant, 'action.edit').disabled, true)
  assert.equal(byLabel(lockedAssistant, 'action.regenerate').disabled, true)
  assert.equal(byLabel(lockedAssistant, 'action.showTurn').disabled, true)
  assert.equal(byLabel(lockedAssistant, 'action.deleteTurn').disabled, true)
  assert.equal(byLabel(lockedTail, 'action.retry').disabled, true)
  assert.equal(byLabel(lockedTail, 'action.showTurn').disabled, true)
  assert.equal(byLabel(lockedTail, 'action.deleteTurn').disabled, true)
  assert.equal(byLabel(lockedTail, 'action.gitBind').disabled, true)
  const lockedTree = JSON.stringify(lockedUser)
  assert.ok(lockedTree.includes('dshcl-editing-badge'))
  assert.ok(lockedTree.includes('edit.mode.editing'))
  assert.equal(JSON.stringify(renderRegisteredComponent(userActions, { ...props, messageId: 'a1', editing: injected.editing })).includes('dshcl-editing-badge'), false)

  injected.setEditing('session-x', null)
  snapshot.messages.u1.goalLocked = true
  snapshot.messages.a1.goalLocked = true
  const enabledGoalAssistant = buttons(assistantActions, { messageId: 'a1', editing: injected.editing })
  assert.equal(byLabel(enabledGoalAssistant, 'action.edit').disabled, false)
  assert.equal(byLabel(enabledGoalAssistant, 'action.regenerate').disabled, false)
  assert.equal(byLabel(enabledGoalAssistant, 'action.deleteTurn').disabled, false)
  const enabledGoalUser = buttons(userActions, { messageId: 'u1', editing: injected.editing })
  assert.equal(byLabel(enabledGoalUser, 'action.edit').disabled, false)
  snapshot.messages.u1.canEdit = false
  snapshot.messages.a1.canEdit = false
  snapshot.messages.a1.canRegenerate = false
  snapshot.messages.a1.canHide = false
  snapshot.messages.a1.canDelete = false
  const goalAssistant = buttons(assistantActions, { messageId: 'a1', editing: injected.editing })
  assert.equal(byLabel(goalAssistant, 'action.edit').disabled, true)
  assert.equal(byLabel(goalAssistant, 'action.regenerate').disabled, true)
  assert.equal(byLabel(goalAssistant, 'action.edit').description, 'error.goalLocked')
  assert.equal(byLabel(goalAssistant, 'action.regenerate').description, 'error.goalLocked')
  assert.equal(byLabel(goalAssistant, 'action.deleteTurn'), undefined)
  const goalUser = buttons(userActions, { messageId: 'u1', editing: injected.editing })
  assert.equal(byLabel(goalUser, 'action.edit').disabled, true)
  assert.equal(byLabel(goalUser, 'action.edit').description, 'error.goalLocked')
  snapshot.messages.a1.canDelete = true
  const deletableGoal = buttons(assistantActions, { messageId: 'a1', editing: injected.editing })
  assert.equal(byLabel(deletableGoal, 'action.deleteTurn').disabled, false)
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
  const tree = renderRegisteredComponent(assistantActions, {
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

test('branch and regeneration work keeps the composer editable instead of raising a full composer block', () => {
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
  let accelerateCalls = 0
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
    async load() {},
    accelerateGenerationSettlement() { accelerateCalls += 1 },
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
  assert.equal(accelerateCalls, 1)

  render({
    busy: true,
    pending: { kind: 'regenerate', messageId: 'a1' },
    generation: { pending: true, mode: 'direct' },
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.length, 0)
  assert.equal(block, undefined)
  assert.equal(accelerateCalls, 1)

  render({
    busy: true,
    pending: { kind: 'branch2', messageId: 'a1' },
    generation: null,
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.length, 0)
  assert.equal(block, undefined)
  assert.equal(accelerateCalls, 1)

  render({
    busy: true,
    pending: null,
    generation: { pending: true, mode: 'direct', continuation: true },
    hiddenTurns: [],
    messages: {},
  })
  assert.equal(blockCalls.length, 0)
  assert.equal(block, undefined)
  assert.equal(accelerateCalls, 1)
  assert.ok(source.includes('[data-conversation-session][data-dshcl-composer-busy="1"] [data-composer-card] button[class$="_primary"]'))
  assert.ok(source.includes('[data-conversation-session][data-dshcl-native-settling="1"] [data-chat-flow] [data-dshcl-reveal="1"] [class*="_actions"]'))
  assert.ok(source.includes('[data-conversation-session][data-dshcl-native-prompt-admission="1"] :is([data-queue-dock],[data-pending-steering],[data-submission-echo])'))
  assert.ok(source.includes("root.setAttribute?.('data-dshcl-native-settling', '1')"))
  assert.ok(source.includes('setNativePromptAdmission(sessionId, true)'))
  assert.equal(source.includes("? t('composer.continueBusy')"), false)
  assert.equal(source.includes("if (event.key !== 'Enter' || event.shiftKey) return"), true)
  assert.equal(source.includes("document.addEventListener('keydown', onKeyDown, true)"), true)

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
      if (selector === '[data-chat-running]') return []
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
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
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
  const observers = []
  const frames = []
  react.useEffect = (callback) => {
    const cleanup = callback()
    if (typeof cleanup === 'function') cleanups.push(cleanup)
  }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document,
    MutationObserver: class {
      constructor(callback) {
        this.callback = callback
        observers.push(this)
      }
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame(callback) {
      frames.push(callback)
      return frames.length
    },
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
        u1: { role: 'user', turn: 1, text: 'first prompt', hidden: true },
        a1: { role: 'assistant', turn: 1, text: 'first answer', hidden: true },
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
  assert.equal(root.children
    .filter(child => child.getAttribute('data-chat-turn') === '1')
    .every(child => child.getAttribute('data-dshcl-model-hidden') === '1'), true)
  assert.equal(root.children
    .filter(child => child.getAttribute('data-chat-turn') === '2')
    .some(child => child.getAttribute('data-dshcl-model-hidden') === '1'), false)
  const oldTail = root.children.find(child => (
    child.getAttribute('data-chat-turn') === '2'
    && child.getAttribute('data-chat-flow-kind') === 'turn-tail'
  ))
  assert.equal(oldTail?.hasAttribute('data-dshcl-reveal'), true)
  const newTail = new FakeElement({
    'data-chat-turn': '2',
    'data-chat-flow-key': '2-tail-latest',
    'data-chat-flow-kind': 'turn-tail',
  })
  newTail.parent = root
  root.children.push(newTail)
  frames.length = 0
  for (const observer of observers) {
    observer.callback([{ type: 'attributes', target: root.children[0], attributeName: 'data-chat-turn' }])
  }
  while (frames.length > 0) {
    const callbacks = frames.splice(0)
    for (const callback of callbacks) callback(0)
  }
  assert.equal(oldTail.hasAttribute('data-dshcl-reveal'), false,
    'the previously revealed tail stops being a force-reveal endpoint')
  assert.equal(newTail.hasAttribute('data-dshcl-reveal'), true,
    'the new last visible row becomes the force-reveal endpoint')
  for (const cleanup of cleanups.splice(0)) cleanup()
  assert.equal(root.children.some(child => child.hasAttribute('data-dshcl-reveal')), false)
  assert.equal(root.children.some(child => child.hasAttribute('data-dshcl-hidden')), false)
  assert.equal(root.children.some(child => child.hasAttribute('data-dshcl-model-hidden')), false)
})

test('the running status hides once the current turn has a visible assistant response', () => {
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
  const observers = []
  class FakeMutationObserver {
    constructor(callback) {
      this.callback = callback
      observers.push(this)
    }
    observe() {}
    disconnect() {}
  }
  const visibleSelector = '[data-chat-flow-key]:not([data-chat-group-key]):not([data-chat-flow-kind="turn-process"])'
  const root = {
    attrs: { 'data-conversation-session': 'session-running' },
    children: [],
    hidden: false,
    parent: null,
    getAttribute(name) { return this.attrs[name] ?? null },
    querySelectorAll(selector) {
      if (selector === '[data-chat-turn]') {
        return this.children.filter(child => child.getAttribute('data-chat-turn') !== null)
      }
      if (selector === visibleSelector) {
        return this.children.filter(child => (
          child.getAttribute('data-chat-flow-key') !== null
          && child.getAttribute('data-chat-group-key') === null
          && child.getAttribute('data-chat-flow-kind') !== 'turn-process'
        ))
      }
      if (selector === '[data-chat-group-key]') return []
      if (selector === '[data-chat-running]') {
        return this.children.filter(child => child.hasAttribute('data-chat-running'))
      }
      if (selector === '[data-dshcl-reveal]') {
        return this.children.filter(child => child.hasAttribute('data-dshcl-reveal'))
      }
      if (selector === '[data-dshcl-hidden]') {
        return this.children.filter(child => child.hasAttribute('data-dshcl-hidden'))
      }
      throw new Error(`unexpected selector: ${selector}`)
    },
  }
  const addRow = (turn, kind, extra = {}) => {
    const item = new FakeElement({
      'data-chat-turn': String(turn),
      'data-chat-flow-key': `${turn}-${kind}`,
      'data-chat-flow-kind': kind,
      ...extra,
    })
    item.parent = root
    root.children.push(item)
    return item
  }
  addRow(1, 'user')
  const runningStatus = new FakeElement({ 'data-chat-running': '' })
  runningStatus.parent = root
  root.children.push(runningStatus)
  const frames = []
  const requestAnimationFrame = (callback) => {
    frames.push(callback)
    return frames.length
  }
  const document = {
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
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
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame,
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
  const state = {
    writable: true, busy: false, pending: null, generation: null, error: null,
    hiddenTurns: [],
    messages: {
      u1: { role: 'user', turn: 1, text: 'prompt' },
      a1: { role: 'assistant', turn: 1, text: 'answer' },
    },
  }
  const controller = {
    get: () => state,
    subscribe: () => () => {},
    ensureLoaded() {},
    async load() {},
  }
  const snapshot = { running: true, openState: 'open', hasMore: false, historyLoadStatus: 'idle' }
  const session = {
    getSnapshot: () => snapshot,
    projections: {
      faceOf: key => key === 'turnOutline'
        ? { getSnapshot: () => [{ turn: 1, seq: 101 }] }
        : { getSnapshot: () => undefined },
    },
    loadThrough() { return Promise.resolve() },
  }
  patcher({
    sessionId: 'session-running',
    controller,
    notice: { get: () => null, set() {} },
    t: key => key,
    useSession: selector => selector(snapshot),
    getComposerBlocks: undefined,
    getSessionBinding: id => id === 'session-running' ? { session } : undefined,
  })
  assert.equal(runningStatus.hidden, false,
    'the running status stays visible while the current turn only has its prompt')
  const response = addRow(1, 'assistant-step', { 'data-chat-group-part': 'response' })
  for (const observer of observers) {
    observer.callback([{
      type: 'attributes', target: response, attributeName: 'data-chat-group-part',
    }])
  }
  while (frames.length > 0) {
    const callbacks = frames.splice(0)
    for (const callback of callbacks) callback(0)
  }
  assert.equal(runningStatus.hidden, true,
    'the running status hides once the current turn has a visible assistant response')
  const toolCall = addRow(1, 'tool-call')
  toolCall.nodeType = 1
  toolCall.matches = () => true
  for (const observer of observers) {
    observer.callback([{ type: 'childList', addedNodes: [toolCall], removedNodes: [] }])
  }
  assert.equal(frames.length, 0,
    'adding a tool-call row does not schedule a transcript patch while only the running status is managed')
  assert.equal(runningStatus.hidden, true,
    'ignoring a tool-call row keeps the visible reply in effect')
  addRow(1, 'turn-tail')
  for (const observer of observers) {
    observer.callback([{
      type: 'attributes', target: response, attributeName: 'data-chat-group-part',
    }])
  }
  while (frames.length > 0) {
    const callbacks = frames.splice(0)
    for (const callback of callbacks) callback(0)
  }
  assert.equal(runningStatus.hidden, true,
    'a later flow row in the same turn keeps the visible reply in effect')
  addRow(2, 'user')
  for (const observer of observers) {
    observer.callback([{
      type: 'attributes', target: root, attributeName: 'data-chat-turn',
    }])
  }
  while (frames.length > 0) {
    const callbacks = frames.splice(0)
    for (const callback of callbacks) callback(0)
  }
  assert.equal(runningStatus.hidden, false,
    'a new turn without a response brings the running status back')
  for (const cleanup of cleanups.splice(0)) cleanup()
})

test('native prompt admission masks native pending input until the turn starts', async () => {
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
  const attrs = new Map([['data-conversation-session', 'session-x']])
  const root = {
    getAttribute(name) { return attrs.get(name) ?? null },
    setAttribute(name, value) { attrs.set(name, String(value)) },
    removeAttribute(name) { attrs.delete(name) },
    hasAttribute(name) { return attrs.has(name) },
    querySelectorAll() { return [] },
    querySelector() { return null },
  }
  const document = {
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll(selector) {
      assert.equal(selector, '[data-conversation-session]')
      return [root]
    },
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
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const patcher = registrations.find(item => item.key === 'conversation.input.overlay').value.component
  let state = {
    loaded: true, loading: false, error: null, busy: false, pending: null, writable: true,
    hiddenTurns: [], messages: {}, generation: null,
  }
  const controller = {
    get: () => state,
    subscribe: () => () => {},
    ensureLoaded() {},
    async load() {},
    accelerateGenerationSettlement() {},
  }
  const sessionSnapshot = { running: false, openState: 'open', hasMore: false, historyLoadStatus: 'idle' }
  const render = (nextState, running) => {
    for (const cleanup of cleanups.splice(0)) cleanup()
    state = nextState
    sessionSnapshot.running = running
    patcher({
      sessionId: 'session-x',
      controller,
      notice: { get: () => null, set() {} },
      t: key => key,
      useSession: selector => selector(sessionSnapshot),
      getComposerBlocks: undefined,
      getSessionBinding: undefined,
      getUiConversation: undefined,
    })
  }
  const pendingState = { ...state, pending: { kind: 'regenerate', messageId: 'a2' } }
  render(pendingState, false)
  assert.equal(attrs.get('data-dshcl-native-prompt-admission'), '1')
  render(pendingState, true)
  assert.equal(attrs.get('data-dshcl-native-prompt-admission'), '1')
  await new Promise(resolve => setTimeout(resolve, 200))
  assert.equal(attrs.has('data-dshcl-native-prompt-admission'), false)
  render({ ...state, pending: null }, false)
  assert.equal(attrs.has('data-dshcl-native-prompt-admission'), false)
  for (const cleanup of cleanups.splice(0)) cleanup()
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
  const call = turn => renderRegisteredComponent(tail.component, {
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
  const fadeStates = []
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
    },
  }
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) { return selector === '[data-chat-flow]' ? fadeTarget : null },
    querySelectorAll() { return [] },
  }
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) { loaded = entry },
      },
    },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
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
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.deepEqual(calls, [
    { url: '/dsh-chatlike/state?sessionId=session-x', method: 'GET' },
    { url: '/dsh-chatlike/regenerate', method: 'POST' },
    { url: '/dsh-chatlike/state?sessionId=session-x', method: 'GET' },
  ])
  sandbox.fetch = async () => { throw new Error('offline') }
  const failed = controller.regenerate('a2')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out'])
  await assert.rejects(failed, error => error.code === 'network')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out', 'in', null])
  assert.equal(controller.get().pending, null)
  assert.equal(controller.get().branchSwitchPending, false)
})

test('a native stream end checks generation settlement without waiting for the regular poll', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer', canRegenerate: true },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: initial.messages,
  }
  const finished = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [],
    generation: {
      pending: false, mode: 'native',
      result: { messageId: 'a2', branch2: { index: 2, total: 2 } },
    },
    messages: {
      a2: {
        role: 'assistant', turn: 2, text: 'new answer',
        canRegenerate: true, branch2: { index: 2, total: 2 },
      },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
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
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const regeneration = controller.regenerate('a2')
  for (let attempt = 0; attempt < 100 && controller.get().generation?.pending !== true; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 2))
  }
  const startedAt = Date.now()
  controller.accelerateGenerationSettlement()
  const result = await regeneration
  assert.ok(Date.now() - startedAt < 500)
  assert.equal(result.ok, true)
  assert.equal(controller.get().generation.pending, false)
  controller.dispose()
})

test('a stopped native regeneration still releases its pending state through the event watch', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer', canRegenerate: true },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: initial.messages,
  }
  const stopped = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [],
    generation: {
      pending: false, mode: 'native', targetMessageId: 'a2',
      error: { code: 'aborted', message: 'The native regeneration was cancelled.' },
    },
    messages: initial.messages,
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let stateRequests = 0
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      return json(stateRequests === 1 ? initial : stopped)
    }
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  let subscriber
  const eventSource = {
    subscribe(listener) {
      subscriber = listener
      return () => { subscriber = undefined }
    },
    getSnapshot() {
      return { change: { entries: [{ event: { type: 'turn/end' } }] } }
    },
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    get(service) {
      return service === 'sessions' ? { binding: () => ({ eventSource }) } : undefined
    },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const regeneration = controller.regenerate('a2')
  for (let attempt = 0; attempt < 100 && controller.get().generation?.pending !== true; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 2))
  }
  assert.equal(controller.get().pending.kind, 'regenerate')
  assert.equal(typeof subscriber, 'function')
  subscriber()
  const result = await regeneration
  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'aborted')
  assert.equal(controller.get().generation.pending, false)
  assert.equal(controller.get().generation.ready, undefined)
  assert.equal(controller.get().pending, null)
  controller.dispose()
})

test('a ready native branch unlocks the regeneration wait without waiting for the final settlement scan', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer', canRegenerate: true },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: initial.messages,
  }
  const ready = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [],
    generation: {
      pending: true, mode: 'native', ready: true, targetMessageId: 'a2',
      result: { messageId: 'a2', branch2: { index: 2, total: 2 } },
    },
    messages: {
      a2: {
        role: 'assistant', turn: 2, text: 'new answer',
        canRegenerate: true, branch2: { index: 2, total: 2 },
      },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let stateRequests = 0
  let branchSwitches = 0
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      if (stateRequests === 1) return json(initial)
      if (stateRequests === 2) return json(ready)
      return new Promise(() => {})
    }
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    if (url === '/dsh-chatlike/branch2' && init?.method === 'POST') {
      branchSwitches += 1
      return json({ ok: true, state: ready })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const regeneration = controller.regenerate('a2')
  for (let attempt = 0; attempt < 100 && controller.get().generation?.pending !== true; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 2))
  }
  controller.accelerateGenerationSettlement()
  const result = await regeneration
  assert.equal(result.ok, true)
  assert.equal(result.state.messages.a2.branch2.total, 2)
  assert.equal(controller.get().generation.pending, true)
  assert.equal(controller.get().generation.ready, true)
  assert.equal(controller.get().busy, false)
  assert.equal(controller.get().pending, null)

  const switched = await controller.selectBranch2('a2', 1)
  assert.equal(switched.ok, true)
  assert.equal(branchSwitches, 1)
  assert.equal(controller.get().pending, null)
  controller.dispose()
})

test('a Chatlike native prompt is filtered out of the native inbox projection', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer', canRegenerate: true },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: initial.messages,
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let resolvePosted
  const posted = new Promise((resolve) => { resolvePosted = resolve })
  let promptRequestId
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      const body = JSON.parse(init.body)
      promptRequestId = body.promptRequestId
      resolvePosted()
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const store = {
    value: undefined,
    apply(key, value) {
      if (key === 'inbox') this.value = value
    },
    get(key) {
      return key === 'inbox' ? this.value : undefined
    },
  }
  plugin.apply({
    get(name) {
      if (name !== 'sessions') return undefined
      return { binding: () => ({ session: { projections: store } }) }
    },
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const rootAttributes = new Map()
  const root = {
    getAttribute(name) {
      return name === 'data-conversation-session' ? 'session-x' : rootAttributes.get(name) ?? null
    },
    setAttribute(name, value) { rootAttributes.set(name, String(value)) },
    removeAttribute(name) { rootAttributes.delete(name) },
    querySelector() { return null },
  }
  sandbox.document = {
    documentElement: { setAttribute() {}, removeAttribute() {} },
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll(selector) {
      assert.equal(selector, '[data-conversation-session]')
      return [root]
    },
  }
  void controller.regenerate('a2')
  await posted
  assert.match(promptRequestId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
  assert.equal(rootAttributes.get('data-dshcl-native-prompt-admission'), '1')
  store.apply('inbox', {
    'next-turn': [
      { source: { kind: 'user', rpcId: promptRequestId } },
      { source: { kind: 'user', rpcId: 'queued-by-human' } },
    ],
    'next-step': [{ source: { kind: 'user', rpcId: promptRequestId } }],
  }, 1)
  assert.deepEqual(store.value['next-turn'].map(row => row.source.rpcId), ['queued-by-human'])
  assert.deepEqual(store.value['next-step'], [])
  store.apply('inbox', {
    'next-turn': [{ source: { kind: 'user', rpcId: 'another-human-message' } }],
    'next-step': [],
  }, 2)
  assert.deepEqual(store.value['next-turn'].map(row => row.source.rpcId), ['another-human-message'])
  controller.dispose()
})

test('a native regeneration reveal fades the message list when the new turn renders', async () => {
  let loaded
  const fadeStates = []
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
    },
  }
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return fadeTarget
      if (selector === '[data-chat-turn="3"]:not([data-chat-group-key])') return {}
      return null
    },
    querySelectorAll() { return [] },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer' },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer' },
      a3: { role: 'assistant', turn: 3, text: 'new partial answer' },
    },
  }
  let serverState = initial
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(serverState)
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      serverState = pending
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const regeneration = controller.regenerate('a2')
  assert.deepEqual(fadeStates, ['out'])
  for (let attempt = 0; attempt < 100 && controller.get().generation?.pending !== true; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 2))
  }
  for (let attempt = 0; attempt < 100 && fadeStates.length < 3; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.equal(controller.get().branchSwitchPending, false)
  assert.equal(controller.get().generation?.pending, true)
  assert.equal(controller.get().messages.a3.text, 'new partial answer')
  controller.dispose()
  await regeneration
})

test('an edit-triggered regeneration keeps the early fade until the new path reveals', async () => {
  let loaded
  const fadeStates = []
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
    },
  }
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return fadeTarget
      if (selector === '[data-chat-turn="3"]:not([data-chat-group-key])') return {}
      return null
    },
    querySelectorAll() { return [] },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      u1: { role: 'user', turn: 1, text: 'old prompt' },
      a1: { role: 'assistant', turn: 1, text: 'old answer' },
    },
  }
  const pending = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a1' },
    messages: {
      u3: { role: 'user', turn: 3, text: 'edited prompt' },
      a3: { role: 'assistant', turn: 3, text: 'new partial answer' },
    },
  }
  let serverState = initial
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let releaseEdit
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(serverState)
    if (url === '/dsh-chatlike/edit' && init?.method === 'POST') {
      return await new Promise(resolve => {
        releaseEdit = () => {
          serverState = pending
          resolve(json({
            ok: true, kind: 'branch1', index: 2, total: 2,
            autoRegenerate: { requested: true, started: true, pending: true, native: true },
            state: pending,
          }))
        }
      })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const editing = controller.applyEdit('u1', 'edited prompt', { regenerate: true })
  assert.deepEqual(fadeStates, ['out'])
  releaseEdit()
  await editing
  assert.equal(controller.get().pending, null)
  assert.equal(controller.get().generation.pending, true)
  assert.equal(controller.get().branchSwitchPending, false)
  for (let attempt = 0; attempt < 100 && fadeStates.length < 3; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.equal(controller.get().branchSwitchPending, false)
  assert.equal(controller.get().generation.pending, true)
  assert.equal(controller.get().messages.u3.text, 'edited prompt')
  controller.dispose()
})

test('a regeneration reveal retries when the shown turn arrives after its row', async () => {
  let loaded
  const fadeStates = []
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
    },
  }
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return fadeTarget
      if (selector === '[data-chat-turn="3"]:not([data-chat-group-key])') return {}
      return null
    },
    querySelectorAll() { return [] },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer' },
    },
  }
  const pendingWithoutTurn = {
    ok: true, writable: true, busy: true, hiddenTurns: [], supersededTurns: [],
    generation: { pending: true, mode: 'native', targetMessageId: 'a2' },
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer' },
    },
  }
  const pendingWithTurn = {
    ...pendingWithoutTurn,
    messages: {
      a2: { role: 'assistant', turn: 2, text: 'old answer' },
      a3: { role: 'assistant', turn: 3, text: 'new partial answer' },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let regenerateStarted = false
  let pollsAfterRegenerate = 0
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      if (!regenerateStarted) return json(initial)
      pollsAfterRegenerate += 1
      return json(pollsAfterRegenerate >= 2 ? pendingWithTurn : pendingWithoutTurn)
    }
    if (url === '/dsh-chatlike/regenerate' && init?.method === 'POST') {
      regenerateStarted = true
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pendingWithoutTurn })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const regeneration = controller.regenerate('a2')
  assert.deepEqual(fadeStates, ['out'])
  for (let attempt = 0; attempt < 200 && fadeStates.length < 3; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.equal(controller.get().branchSwitchPending, false)
  assert.equal(controller.get().generation?.pending, true)
  assert.equal(controller.get().messages.a3.text, 'new partial answer')
  controller.dispose()
  await regeneration
})

test('client controller sends a continuation abort request only while continuation is pending', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const state = {
    ok: true,
    writable: true,
    busy: true,
    hiddenTurns: [],
    generation: { pending: true, continuation: true, targetMessageId: 'a2', startedAt: 1 },
    messages: { a2: { role: 'assistant', turn: 2, text: 'old answer' } },
  }
  const requests = []
  sandbox.fetch = async (url, init) => {
    requests.push({ url, method: init?.method ?? 'GET' })
    if (url === '/dsh-chatlike/state?sessionId=session-x') return { ok: true, status: 200, async json() { return state } }
    if (url === '/dsh-chatlike/continue-abort' && init?.method === 'POST') {
      return { ok: true, status: 200, async json() { return { ok: true, pending: true } } }
    }
    throw new Error('unexpected fetch: ' + url)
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
  const result = await controller.abortContinuation()
  assert.equal(result.ok, true)
  assert.deepEqual(requests.at(-1), { url: '/dsh-chatlike/continue-abort', method: 'POST' })
  controller.dispose()
})

test('client controller renders live continuation progress without waiting for a full state reload', async () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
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
      a2: { role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answer' },
    },
  }
  const pending = {
    ...initial,
    busy: true,
    generation: {
      pending: true, continuation: true, targetMessageId: 'a2', startedAt: 7,
      stream: { text: '', reasoning: false },
    },
  }
  const finished = {
    ...initial,
    generation: {
      pending: false, targetMessageId: 'a2', startedAt: 7,
      stream: { text: 'new excerpt', reasoning: true },
      result: { messageId: 'a2', branch2: { index: 2, total: 2 } },
    },
    messages: {
      a2: { role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answernew excerpt' },
    },
  }
  let stateRequests = 0
  let progressRequests = 0
  let releaseSecondProgress
  const secondProgressGate = new Promise((resolve) => { releaseSecondProgress = resolve })
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      return json(stateRequests === 1 ? initial : finished)
    }
    if (url === '/dsh-chatlike/continue' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    if (url === '/dsh-chatlike/continue-progress?sessionId=session-x') {
      progressRequests += 1
      if (progressRequests === 1) {
        return json({
          ok: true, pending: true, targetMessageId: 'a2', startedAt: 7, finalizing: false,
          stream: { text: 'new excerpt', reasoning: true },
        })
      }
      await secondProgressGate
      return json({ ok: true, pending: false, targetMessageId: 'a2', startedAt: 7 })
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
  let notifications = 0
  const unsubscribe = controller.subscribe(() => { notifications += 1 })
  const pendingResult = controller.continueReply('a2')
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (controller.get().generation?.pending === true) break
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  const baselineNotifications = notifications
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (controller.get().generation?.stream?.text === 'new excerpt') break
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.equal(notifications, baselineNotifications)
  assert.equal(controller.get().generation.stream.text, 'new excerpt')
  assert.equal(controller.get().generation.stream.reasoning, true)
  assert.equal(controller.get().generation.pending, true)
  assert.equal(controller.get().messages.a2.text, 'old answer')
  assert.equal(stateRequests, 1)
  assert.equal(progressRequests, 1)
  releaseSecondProgress()
  const result = await pendingResult
  assert.equal(result.ok, true)
  assert.equal(result.state.messages.a2.text, 'old answernew excerpt')
  assert.equal(controller.get().generation.pending, false)
  assert.equal(stateRequests, 2)
  unsubscribe()
  controller.dispose()
})

test('client controller applies pushed continuation progress without waiting for the 100 ms poll', async () => {
  let loaded
  const sources = []
  class TestEventSource {
    constructor(url) {
      this.url = url
      this.closed = false
      sources.push(this)
    }
    close() { this.closed = true }
    push(progress) {
      if (!this.closed) this.onmessage?.({ data: JSON.stringify(progress) })
    }
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
    EventSource: TestEventSource,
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
      a2: { role: 'assistant', turn: 2, nativeText: 'old answer', text: 'old answer' },
    },
  }
  const pending = {
    ...initial,
    busy: true,
    generation: {
      pending: true, continuation: true, targetMessageId: 'a2', startedAt: 7,
      stream: { text: '', reasoning: false },
    },
  }
  let stateRequests = 0
  let progressRequests = 0
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') {
      stateRequests += 1
      return json(initial)
    }
    if (url === '/dsh-chatlike/continue' && init?.method === 'POST') {
      return json({ ok: true, pending: true, targetMessageId: 'a2', state: pending })
    }
    if (url === '/dsh-chatlike/continue-progress?sessionId=session-x') {
      progressRequests += 1
      return json({
        ok: true, pending: true, targetMessageId: 'a2', startedAt: 7, finalizing: false,
        stream: { text: '', reasoning: false },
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
  let unsubscribe
  let pendingResult
  try {
    await controller.load()
    let notifications = 0
    unsubscribe = controller.subscribeContinuationStream(() => { notifications += 1 })
    pendingResult = controller.continueReply('a2')
    for (let attempt = 0; attempt < 200 && sources.length === 0; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    assert.equal(sources.length, 1)
    assert.equal(sources[0].url, '/dsh-chatlike/continue-progress-stream?sessionId=session-x')
    sources[0].push({
      ok: true, pending: true, targetMessageId: 'a2', startedAt: 7, finalizing: false,
      stream: { text: '快', reasoning: true },
    })
    for (let attempt = 0; attempt < 100 && controller.getContinuationStream().text !== '快'; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    assert.equal(controller.getContinuationStream().text, '快')
    assert.equal(controller.getContinuationStream().reasoning, true)
    for (let attempt = 0; attempt < 100 && notifications === 0; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    assert.equal(notifications > 0, true)
    assert.equal(progressRequests, 0)
    assert.equal(stateRequests, 1)
    sources[0].push({
      ok: true, pending: true, targetMessageId: 'a2', startedAt: 7, finalizing: false,
      stream: { text: '快了', reasoning: true },
    })
    assert.equal(controller.getContinuationStream().text, '快了')
    assert.equal(controller.getContinuationStream().reasoning, true)
    unsubscribe()
    controller.dispose()
    await pendingResult
    assert.equal(sources[0].closed, true)
  } finally {
    if (typeof unsubscribe === 'function') unsubscribe()
    controller.dispose()
    if (pendingResult !== undefined) await pendingResult
  }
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

  const editedAttachments = [{ type: 'file', receiptId: 'receipt-1' }]
  await controller.applyEdit('u1', 'prompt with upload', {
    regenerate: true, attachments: editedAttachments,
  })
  assert.deepEqual(requests.at(-1).body.attachments, editedAttachments)
  assert.equal(requests.at(-1).body.regenerate, true)

  const plainEdit = controller.applyEdit('u1', 'other prompt')
  assert.equal(controller.get().branchSwitchPending, true)
  await plainEdit
  assert.equal(controller.get().branchSwitchPending, false)
  assert.equal(Object.prototype.hasOwnProperty.call(requests.at(-1).body, 'regenerate'), false)

  const deleting = controller.deleteTurn(1, 'subtree')
  assert.equal(controller.get().pending.kind, 'delete')
  assert.equal(controller.get().branchSwitchPending, true)
  const deleted = await deleting
  assert.equal(controller.get().branchSwitchPending, false)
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

test('a branch switch keeps the old suffix visible and hides incoming replay turns until the response', async () => {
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
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])
  assert.equal(controller.get().branchSwitchPending, true)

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
  assert.equal(controller.get().branchSwitchPending, false)

  sandbox.fetch = async () => { throw new Error('offline') }
  const failed = controller.selectBranch2('a-reply-2', 1)
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])
  assert.equal(controller.get().branchSwitchPending, true)
  await assert.rejects(failed, error => error.code === 'network')
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [1])
  assert.equal(controller.get().branchSwitchPending, false)
})

test('a branch switch keeps visible history fragments outside state.messages', async () => {
  let loaded
  const rowFor = (turn, hidden) => ({
    getAttribute(name) {
      return name === 'data-chat-turn' ? String(turn) : null
    },
    hasAttribute(name) {
      return name === 'data-dshcl-hidden' ? hidden : false
    },
    closest(selector) {
      return selector === '[hidden]' && hidden ? {} : null
    },
  })
  const rows = [rowFor(1, true), rowFor(2, false), rowFor(3, false), rowFor(4, true)]
  const root = {
    getAttribute(name) {
      return name === 'data-conversation-session' ? 'session-x' : null
    },
    querySelector() {
      return null
    },
    querySelectorAll(selector) {
      return selector === '[data-chat-turn]:not([data-chat-group-key])' ? rows : []
    },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      visibilityState: 'visible',
      body: { nodeType: 1 },
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      querySelectorAll(selector) {
        return selector === '[data-conversation-session]' ? [root] : []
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
    hiddenTurns: [1, 4],
    supersededTurns: [],
    generation: null,
    messages: {
      'a-visible': {
        role: 'assistant',
        turn: 3,
        text: 'visible answer',
        branch2: { index: 1, total: 2 },
      },
    },
  }
  let releaseSwitch
  const switchResponse = new Promise((resolve) => { releaseSwitch = resolve })
  const json = value => ({
    ok: true,
    status: 200,
    async json() { return value },
  })
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/branch2' && init?.method === 'POST') {
      return await switchResponse
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) {
      fn()
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const switching = controller.selectBranch2('a-visible', 2)
  assert.deepEqual(
    [...controller.get().branchSwitchKeepTurns].sort((left, right) => left - right),
    [2, 3],
  )
  releaseSwitch(json({ ...initial, hiddenTurns: [1, 4] }))
  await switching
  assert.equal(controller.get().branchSwitchPending, false)
})

test('a finalizing continuation hides the suffix before its replayed message can duplicate it', async () => {
  let loaded
  const finalizingScroller = {
    clientHeight: 400,
    scrollHeight: 1000,
    scrollTop: 240,
    getBoundingClientRect() { return { top: 100, bottom: 500 } },
  }
  const finalizingAnchorHolder = {
    getAttribute(name) {
      if (name === 'data-chat-turn') return '2'
      if (name === 'data-chat-flow-kind') return 'assistant-step'
      return null
    },
  }
  const makeScrollAnchor = (key, top) => ({
    getAttribute(name) { return name === 'data-chat-anchor-key' ? key : null },
    getBoundingClientRect() { return { top, bottom: top + 40 } },
    closest(selector) {
      if (selector === '[hidden]') return null
      if (selector === '[data-chat-turn]') return finalizingAnchorHolder
      return null
    },
  })
  let finalizingAnchor = makeScrollAnchor('old-anchor', 300)
  const finalizingRoot = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) {
      if (selector === '[data-conversation-scroll]') return finalizingScroller
      throw new Error(`unexpected selector: ${selector}`)
    },
    querySelectorAll(selector) {
      if (selector === '[data-chat-anchor-key]') return [finalizingAnchor]
      throw new Error(`unexpected selector: ${selector}`)
    },
  }
  const finalizingDocument = {
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
    body: { nodeType: 1 },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-conversation-session]')
      return [finalizingRoot]
    },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: finalizingDocument,
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const finalizing = {
    ok: true,
    writable: true,
    busy: true,
    hiddenTurns: [],
    supersededTurns: [],
    generation: { pending: true, finalizing: true, targetMessageId: 'a-reply-2', startedAt: 1 },
    messages: {
      'u-user-2': { role: 'user', turn: 2, text: 'second prompt' },
      'a-reply-2': { role: 'assistant', turn: 2, text: 'second answer' },
      'u-user-3': { role: 'user', turn: 3, text: 'third prompt' },
    },
  }
  sandbox.fetch = async () => ({
    ok: true,
    status: 200,
    async json() { return finalizing },
  })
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
  assert.deepEqual(Array.from(controller.get().hiddenTurns), [2, 3], JSON.stringify(controller.get()))
  assert.equal(controller.get().generation.finalizing, true)
  finalizingAnchor = makeScrollAnchor('new-anchor', 360)
  sandbox.fetch = async () => ({
    ok: true,
    status: 200,
    async json() {
      return {
        ...finalizing,
        generation: { ...finalizing.generation, pending: false, finalizing: false },
        hiddenTurns: [],
      }
    },
  })
  await controller.load(true)
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(finalizingScroller.scrollTop, 300)
  controller.dispose()
})

test('continuation preview skips reasoning rows and finds response Markdown roots', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { findContinuationTextTarget } = loaded.factory(() => reactStub()).__chatlikeEditor
  const settledFirst = { id: 'settled-first' }
  const settledLast = { id: 'settled-last' }
  const interrupted = { id: 'interrupted' }
  const reasoningBody = { id: 'reasoning-body' }
  const responseRoot = { id: 'response-root' }
  const selectors = []
  const settledRow = {
    getAttribute(name) { return name === 'data-chat-group-part' ? 'response' : null },
    querySelectorAll(selector) {
      selectors.push(selector)
      return selector.includes('[data-text-interaction-source]') ? [settledFirst, settledLast] : [interrupted]
    },
  }
  const settledTarget = findContinuationTextTarget(
    { nodeKey: 'assistant-1' },
    new Map([['assistant-1', [settledRow]]]),
  )
  assert.equal(settledTarget, settledLast)
  assert.equal(selectors.length, 1)
  assert.equal(selectors[0].includes('[data-text-interaction-source]'), true)
  assert.equal(selectors[0].includes('[class*="markdown"]'), true)
  assert.equal(selectors[0].includes(':not([data-markdown-variant="compact"])'), true)
  assert.equal(selectors[0].includes(':not([data-dshcl-variant-content])'), true)

  selectors.length = 0
  const interruptedRow = {
    getAttribute(name) { return name === 'data-chat-group-part' ? 'response' : null },
    querySelectorAll(selector) {
      selectors.push(selector)
      return selector.includes('[data-text-interaction-source]') ? [] : [interrupted]
    },
  }
  const interruptedTarget = findContinuationTextTarget(
    { nodeKey: 'assistant-2' },
    new Map([['assistant-2', [interruptedRow]]]),
  )
  assert.equal(interruptedTarget, interrupted)
  assert.equal(selectors.length, 2)
  assert.equal(selectors[1].includes('[class*="markdown"]'), true)
  assert.equal(selectors[1].includes(':not([data-markdown-variant="compact"])'), true)
  assert.equal(selectors[1].includes(':not([data-dshcl-variant-content])'), true)

  selectors.length = 0
  const reasoningRow = {
    getAttribute(name) { return name === 'data-chat-group-part' ? 'reasoning' : null },
    querySelectorAll() { throw new Error('the reasoning seat must be skipped') },
  }
  const responseRow = {
    getAttribute(name) { return name === 'data-chat-group-part' ? 'response' : null },
    querySelectorAll(selector) {
      selectors.push(selector)
      return [responseRoot]
    },
  }
  const responseTarget = findContinuationTextTarget(
    { nodeKey: 'assistant-3' },
    new Map([['assistant-3', [reasoningRow, responseRow]]]),
  )
  assert.equal(responseTarget, responseRoot)
  assert.equal(selectors.length, 1)

  selectors.length = 0
  const mixedRow = {
    getAttribute() { return null },
    querySelectorAll(selector) {
      selectors.push(selector)
      return selector.includes('[class*="markdown"]') ? [responseRoot] : [reasoningBody]
    },
  }
  const mixedTarget = findContinuationTextTarget(
    { nodeKey: 'assistant-4' },
    new Map([['assistant-4', [mixedRow]]]),
  )
  assert.equal(mixedTarget, responseRoot)

  selectors.length = 0
  const nativePreviewContainer = { id: 'native-preview-container' }
  const nativePreviewMarkdown = {
    id: 'native-preview-markdown',
    closest(selector) {
      return selector.includes('data-dshcl-variant-content')
        || selector.includes('data-dshcl-continuation-content')
        ? nativePreviewContainer : null
    },
  }
  const nativeOriginal = {
    id: 'native-original',
    closest() { return null },
  }
  const nativeRow = {
    getAttribute() { return null },
    querySelectorAll(selector) {
      selectors.push(selector)
      return selector.includes('[data-text-interaction-source]')
        ? []
        : [nativePreviewMarkdown, nativeOriginal]
    },
  }
  const nativeTarget = findContinuationTextTarget(
    { nodeKey: 'assistant-5' },
    new Map([['assistant-5', [nativeRow]]]),
  )
  assert.equal(nativeTarget, nativeOriginal)
  assert.equal(selectors.length, 2)
})

test('a version switch fades out and in while restoring the bottom to the new scroll height', async () => {
  let loaded
  const scroller = {
    clientHeight: 400, scrollHeight: 1000, scrollTop: 600,
    getBoundingClientRect() { return { top: 100, bottom: 500 } },
  }
  const holder = {
    getAttribute(name) {
      if (name === 'data-chat-turn') return '2'
      if (name === 'data-chat-flow-kind') return 'assistant-step'
      return null
    },
  }
  const anchor = {
    getAttribute(name) { return name === 'data-chat-anchor-key' ? 'old-anchor' : null },
    getBoundingClientRect() { return { top: 450, bottom: 490 } },
    closest(selector) {
      if (selector === '[hidden]') return null
      if (selector === '[data-chat-turn]') return holder
      return null
    },
  }
  const fadeStates = []
  const rootAttrs = new Map()
  const turnSpacer = { style: { height: '240px' } }
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
      rootAttrs.set(name, String(value))
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
      rootAttrs.delete(name)
    },
  }
  const root = {
    getAttribute(name) {
      if (name === 'data-conversation-session') return 'session-x'
      return rootAttrs.get(name) ?? null
    },
    querySelector(selector) {
      if (selector === '[data-conversation-scroll]') return scroller
      if (selector === '[data-chat-turn-spacer]') return turnSpacer
      if (selector === '[data-chat-flow]') return fadeTarget
      return null
    },
    querySelectorAll(selector) { return selector === '[data-chat-anchor-key]' ? [anchor] : [] },
  }
  const documentStub = {
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
    body: { nodeType: 1 },
    querySelectorAll(selector) {
      if (selector === '[data-conversation-session]') return [root]
      return []
    },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: documentStub,
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      'u-user-2': { role: 'user', turn: 2, text: 'prompt' },
      'a-reply-2': { role: 'assistant', turn: 2, text: 'a long answer', branch2: { index: 1, total: 2 } },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let releaseSwitch
  sandbox.fetch = async (url) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/branch2') {
      scroller.scrollHeight = 300
      const response = json({
        ok: true,
        state: { ...initial, messages: { ...initial.messages, 'a-reply-2': { ...initial.messages['a-reply-2'], text: 'short' } } },
      })
      return await new Promise(resolve => { releaseSwitch = () => resolve(response) })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  assert.equal(scroller.scrollTop, 600)
  const switching = controller.selectBranch2('a-reply-2', 2)
  assert.deepEqual(fadeStates, ['out'])
  releaseSwitch()
  await switching
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(scroller.scrollTop, 0)
  assert.equal(turnSpacer.style.height, '')
  assert.equal(controller.get().messages['a-reply-2'].text, 'short')
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.equal(rootAttrs.has('data-dshcl-switch-fade'), false)
  controller.dispose()
})

test('a version switch preserves relative scroll position when the old reply anchor disappears and the reply shrinks', async () => {
  let loaded
  const scroller = {
    clientHeight: 400, scrollHeight: 1000, scrollTop: 300,
    getBoundingClientRect() { return { top: 100, bottom: 500 } },
  }
  const holder = {
    getAttribute(name) {
      if (name === 'data-chat-turn') return '2'
      if (name === 'data-chat-flow-kind') return 'assistant-step'
      return null
    },
  }
  const anchor = {
    getAttribute(name) { return name === 'data-chat-anchor-key' ? 'old-version-anchor' : null },
    getBoundingClientRect() { return { top: 300, bottom: 340 } },
    closest(selector) {
      if (selector === '[hidden]') return null
      if (selector === '[data-chat-turn]') return holder
      return null
    },
  }
  let anchors = [anchor]
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) { return selector === '[data-conversation-scroll]' ? scroller : null },
    querySelectorAll(selector) { return selector === '[data-chat-anchor-key]' ? anchors : [] },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      'u-user-2': { role: 'user', turn: 2, text: 'prompt' },
      'a-reply-2': { role: 'assistant', turn: 2, text: 'old answer', branch2: { index: 1, total: 2 } },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  sandbox.fetch = async (url) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/branch2') {
      anchors = []
      scroller.scrollHeight = 500
      scroller.scrollTop = 100
      return json({ ok: true, state: initial })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  assert.equal(scroller.scrollTop, 300)
  await controller.selectBranch2('a-reply-2', 2)
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(scroller.scrollTop, 50)
  controller.dispose()
})

test('edit saves and deletes use the message-switch fade and respect the setting', async () => {
  let loaded
  const fadeStates = []
  const fadeTarget = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-switch-fade') fadeStates.push(null)
    },
  }
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) { return selector === '[data-chat-flow]' ? fadeTarget : null },
    querySelectorAll() { return [] },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) { return selector === '[data-conversation-session]' ? [root] : [] },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const initial = {
    ok: true, writable: true, busy: false, hiddenTurns: [], supersededTurns: [], generation: null,
    messages: {
      u1: { role: 'user', turn: 1, text: 'prompt', canEdit: true, canDelete: true },
    },
  }
  const json = value => ({ ok: true, status: 200, async json() { return value } })
  let releaseEdit
  let releaseDelete
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/edit' && init?.method === 'POST') {
      const payload = JSON.parse(init.body)
      const response = json({
        ok: true,
        state: { ...initial, messages: { u1: { ...initial.messages.u1, text: payload.text } } },
      })
      return await new Promise(resolve => { releaseEdit = () => resolve(response) })
    }
    if (url === '/dsh-chatlike/delete' && init?.method === 'POST') {
      const response = json({ ok: true, mode: 'only', state: initial })
      return await new Promise(resolve => { releaseDelete = () => resolve(response) })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const controller = registrations[0].value.options.inject('session-x').controller
  await controller.load()
  const editing = controller.applyEdit('u1', 'edited')
  assert.deepEqual(fadeStates, ['out'])
  releaseEdit()
  await editing
  assert.deepEqual(fadeStates, ['out', 'in', null])
  const deleting = controller.deleteTurn(1, 'only')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out'])
  releaseDelete()
  await deleting
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out', 'in', null])
  sandbox.fetch = async (url, init) => {
    if (url === '/dsh-chatlike/state?sessionId=session-x') return json(initial)
    if (url === '/dsh-chatlike/delete' && init?.method === 'POST') {
      return json({ ok: true, mode: 'only', state: initial })
    }
    throw new Error(`unexpected fetch: ${url}`)
  }
  const preferences = plugin.__chatlikeEditor.uiPreferences
  preferences.set({ ...preferences.get(), switchAnimation: false })
  await controller.deleteTurn(1, 'only')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out', 'in', null])
  preferences.set({ ...preferences.get(), switchAnimation: true })
  sandbox.fetch = async () => { throw new Error('offline') }
  const failedEdit = controller.applyEdit('u1', 'failed')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out', 'in', null, 'out'])
  await assert.rejects(failedEdit, error => error.code === 'network')
  assert.deepEqual(fadeStates, ['out', 'in', null, 'out', 'in', null, 'out', 'in', null])
  assert.equal(controller.get().branchSwitchPending, false)
  controller.dispose()
})

test('conversation view switches fade the active view area and respect the setting', async () => {
  let loaded
  const fadeStates = []
  const viewArea = {
    setAttribute(name, value) {
      if (name === 'data-dshcl-surface-fade') fadeStates.push(value)
    },
    removeAttribute(name) {
      if (name === 'data-dshcl-surface-fade') fadeStates.push(null)
    },
  }
  const content = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelector(selector) {
      return selector === '[data-slot="conversation.view"]' ? { parentElement: viewArea } : null
    },
  }
  let clickHandler = null
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      addEventListener(type, listener, capture) {
        if (type === 'click' && capture === true) clickHandler = listener
      },
      removeEventListener(type, listener, capture) {
        if (type === 'click' && capture === true && clickHandler === listener) clickHandler = null
      },
      querySelectorAll(selector) {
        return selector === '[data-conversation-content][data-conversation-variant="main"]'
          ? [content] : []
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
    get() { return undefined },
  })
  assert.equal(typeof clickHandler, 'function')
  const makeTab = () => {
    const state = { selected: false, clicks: 0 }
    const tab = {
      isConnected: true,
      disabled: false,
      getAttribute(name) {
        if (name === 'aria-selected') return state.selected ? 'true' : 'false'
        if (name === 'aria-disabled') return null
        return null
      },
      closest(selector) {
        return selector === '[data-conversation-tabs] [role="tab"]' ? tab : null
      },
      click() {
        state.clicks += 1
        state.selected = true
      },
    }
    return { tab, state }
  }
  const click = (tab) => {
    const event = {
      target: tab, button: 0, defaultPrevented: false,
      preventDefault() { event.defaultPrevented = true },
      stopImmediatePropagation() { event.stopped = true },
    }
    clickHandler(event)
    return event
  }
  const first = makeTab()
  const firstEvent = click(first.tab)
  assert.equal(firstEvent.defaultPrevented, true)
  assert.equal(firstEvent.stopped, true)
  assert.equal(first.state.clicks, 0)
  assert.deepEqual(fadeStates, ['out'])
  for (let attempt = 0; attempt < 100 && fadeStates.length < 3; attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  assert.deepEqual(fadeStates, ['out', 'in', null])
  assert.equal(first.state.clicks, 1)

  const preferences = plugin.__chatlikeEditor.uiPreferences
  preferences.set({ ...preferences.get(), switchAnimation: false })
  const second = makeTab()
  const secondEvent = click(second.tab)
  assert.equal(secondEvent.defaultPrevented, false)
  assert.equal(secondEvent.stopped, undefined)
  assert.deepEqual(fadeStates, ['out', 'in', null])
})

test('session switches fade the main conversation surface and restore the workspace method', async () => {
  let loaded
  const fadeStates = new Map()
  const makeSurface = (sessionId) => {
    const states = []
    let fade = null
    fadeStates.set(sessionId, states)
    return {
      getAttribute(name) {
        if (name === 'data-conversation-session') return sessionId
        if (name === 'data-dshcl-surface-fade') return fade
        return null
      },
      setAttribute(name, value) {
        if (name === 'data-dshcl-surface-fade') {
          fade = value
          states.push(value)
        }
      },
      removeAttribute(name) {
        if (name === 'data-dshcl-surface-fade') {
          fade = null
          states.push(null)
        }
      },
    }
  }
  const surfaces = {
    'session-a': makeSurface('session-a'),
    'session-b': makeSurface('session-b'),
    'session-c': makeSurface('session-c'),
  }
  let contents = [surfaces['session-a']]
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      body: { nodeType: 1 },
      visibilityState: 'visible',
      querySelectorAll(selector) {
        return selector === '[data-conversation-content][data-conversation-variant="main"]'
          ? contents : []
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const registrations = []
  const cleanups = []
  const calls = []
  const originalOpenSession = function (target) {
    calls.push(target)
    contents = [surfaces[target]]
  }
  const workspace = new Proxy({ openSession: originalOpenSession }, {
    set() { throw new Error('service method assignment should not be used') },
  })
  plugin.apply({
    effect(fn, label) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push({ label, cleanup })
      return () => {}
    },
    get(name) { return name === 'uiWorkspace' ? workspace : undefined },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  assert.notEqual(workspace.openSession, originalOpenSession)

  workspace.openSession('session-b')
  assert.deepEqual(calls, [])
  assert.deepEqual(fadeStates.get('session-a'), ['out'])
  for (let attempt = 0; attempt < 100
    && (fadeStates.get('session-a').length < 2 || fadeStates.get('session-b').length < 2); attempt += 1) {
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  assert.deepEqual(calls, ['session-b'])
  assert.deepEqual(fadeStates.get('session-a'), ['out', null])
  assert.deepEqual(fadeStates.get('session-b'), ['in', null])

  workspace.openSession('session-b')
  assert.deepEqual(calls, ['session-b', 'session-b'])
  assert.deepEqual(fadeStates.get('session-b'), ['in', null])

  const preferences = plugin.__chatlikeEditor.uiPreferences
  preferences.set({ ...preferences.get(), switchAnimation: false })
  workspace.openSession('session-c')
  assert.deepEqual(calls, ['session-b', 'session-b', 'session-c'])
  assert.deepEqual(fadeStates.get('session-c'), [])

  const sessionAnimation = cleanups.find(item => item.label === 'dsh-chatlike: session switch animation')
  assert.ok(sessionAnimation)
  sessionAnimation.cleanup()
  assert.equal(workspace.openSession, originalOpenSession)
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
    style: {},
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
    value: {
      boldUi: true, chatModeOnly: false, confirmRegenerate: false, confirmContinue: true,
      assistantImageInsertionEnabled: false,
      assistantImageTextEnabled: true, assistantImageText: '[image]',
      quickButtonGitCommit: true,
    },
    writable: true,
    revision: 1,
  }
  const defaults = {
    boldUi: true, chatModeOnly: false, confirmRegenerate: false, confirmContinue: true,
    assistantImageInsertionEnabled: false,
    assistantImageTextEnabled: true, assistantImageText: '[image]',
    quickButtonGitCommit: true,
  }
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
  const settingInjected = setting.value.options.inject()
  assert.equal(settingInjected.configForm, configForm)
  assert.equal(typeof settingInjected.prepareArchive, 'function')
  assert.equal(typeof settingInjected.importArchive, 'function')
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)
  assert.ok(source.includes('[data-plugin-detail="dsh-chatlike"] [class*="_detailSections"]{margin-top:20px}'))
  assert.ok(source.includes('[data-plugin-detail="dsh-chatlike"] [class*="_detailSections"]>[data-plugin-config]:has(.dshcl-settings-section){order:-1}'))
  assert.ok(source.includes("if (view === 'page') resetChatlikeDetailScroll()"))
  assert.ok(source.includes("detail.closest('[data-plugin-body]')"))
  assert.ok(source.includes('scroller.scrollTop = 0'))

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
  const inputsOf = (row) => {
    const found = []
    const visit = node => {
      if (node === null || node === undefined || typeof node !== 'object') return
      if (Array.isArray(node)) { for (const child of node) visit(child); return }
      if (node.type === 'input' && node.props?.type !== 'checkbox') found.push(node)
      if (node.children !== undefined) visit(node.children)
    }
    visit(row)
    return found
  }
  const checkboxesOf = (row) => {
    const found = []
    const visit = node => {
      if (node === null || node === undefined || typeof node !== 'object') return
      if (Array.isArray(node)) { for (const child of node) visit(child); return }
      if (node.type === 'input' && node.props?.type === 'checkbox') found.push(node)
      if (node.children !== undefined) visit(node.children)
    }
    visit(row)
    return found
  }
  const switchWithLabel = (row, label) => switchesOf(row).find(item => item.props['aria-label'] === label)
  const hasText = (node, text) => {
    if (node === text) return true
    if (node === null || node === undefined || typeof node !== 'object') return false
    return Array.isArray(node) ? node.some(child => hasText(child, text)) : hasText(node.children, text)
  }

  const row = renderRow()
  assert.equal(switchesOf(row).length, 9)
  assert.equal(hasText(row, 'deepseekImport.title'), false)
  assert.equal(hasText(row, 'deepseekImport.description'), false)
  assert.equal(hasText(row, 'deepseekImport.action'), false)
  assert.equal(hasText(row, 'settings.group.general'), true)
  assert.equal(hasText(row, 'settings.group.animation'), true)
  assert.equal(hasText(row, 'settings.group.experimental'), true)
  assert.equal(switchWithLabel(row, 'settings.boldUi.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(row, 'settings.chatModeOnly.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.confirmRegenerate.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.confirmContinue.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(row, 'settings.switchAnimation.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(row, 'settings.streamAnimation.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(row, 'settings.editModelOverwrite.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.continueOverwrite.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.assistantImageInsertionEnabled.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(row, 'settings.assistantImageTextEnabled.title'), undefined)
  assert.equal(inputsOf(row).length, 0)
  assert.equal(checkboxesOf(row).length, 9)
  assert.equal(checkboxesOf(row).every(item => item.props.checked === true), true)
  assert.equal(hasText(row, 'settings.quickButtons.title'), true)
  assert.equal(hasText(row, 'settings.quickButtons.gitCommit'), true)
  assert.deepEqual(
    Array.from(plugin.__chatlikeEditor.uiPreferences.get().enabledQuickButtons),
    ['editUser', 'editAssistant', 'regenerate', 'continue', 'hide', 'share', 'delete', 'viewInTree'],
  )
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().assistantImageInsertionEnabled, false)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().editModelOverwrite, false)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().continueOverwrite, false)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().switchAnimation, true)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().streamAnimation, true)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().quickButtonGitCommit, true)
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

  switchWithLabel(renderRow(), 'settings.confirmContinue.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes, [['boldUi', false], ['chatModeOnly', true], ['confirmRegenerate', true], ['confirmContinue', false]])
  assert.equal(switchWithLabel(renderRow(), 'settings.confirmContinue.title').props['aria-checked'], 'false')

  switchWithLabel(renderRow(), 'settings.switchAnimation.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['switchAnimation', false])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().switchAnimation, false)
  assert.equal(switchWithLabel(renderRow(), 'settings.switchAnimation.title').props['aria-checked'], 'false')

  switchWithLabel(renderRow(), 'settings.streamAnimation.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['streamAnimation', false])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().streamAnimation, false)
  assert.equal(switchWithLabel(renderRow(), 'settings.streamAnimation.title').props['aria-checked'], 'false')

  switchWithLabel(renderRow(), 'settings.assistantImageInsertionEnabled.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['assistantImageInsertionEnabled', true])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().assistantImageInsertionEnabled, true)
  assert.equal(switchWithLabel(renderRow(), 'settings.assistantImageInsertionEnabled.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(renderRow(), 'settings.assistantImageTextEnabled.title').props['aria-checked'], 'true')
  assert.equal(inputsOf(renderRow()).length, 0)

  switchWithLabel(renderRow(), 'settings.assistantImageTextEnabled.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['assistantImageTextEnabled', false])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().assistantImageTextEnabled, false)
  assert.equal(inputsOf(renderRow()).length, 0)
  switchWithLabel(renderRow(), 'settings.assistantImageTextEnabled.title').props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['assistantImageTextEnabled', true])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().assistantImageTextEnabled, true)
  assert.equal(inputsOf(renderRow()).length, 0)

  const editQuickBox = checkboxesOf(renderRow())
    .find(item => item.props['aria-label'] === 'settings.quickButtons.editUser')
  assert.equal(editQuickBox.props.checked, true)
  editQuickBox.props.onChange({ target: { checked: false } })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(writes.at(-1)[0], 'quickButtons')
  assert.deepEqual(
    Array.from(writes.at(-1)[1]),
    ['editAssistant', 'regenerate', 'continue', 'hide', 'share', 'delete', 'viewInTree'],
  )
  assert.deepEqual(
    Array.from(plugin.__chatlikeEditor.uiPreferences.get().enabledQuickButtons),
    ['editAssistant', 'regenerate', 'continue', 'hide', 'share', 'delete', 'viewInTree'],
  )
  assert.equal(checkboxesOf(renderRow())
    .find(item => item.props['aria-label'] === 'settings.quickButtons.editUser').props.checked, false)
  assert.equal(checkboxesOf(renderRow())
    .find(item => item.props['aria-label'] === 'settings.quickButtons.editAssistant').props.checked, true)

  const gitQuickBox = checkboxesOf(renderRow())
    .find(item => item.props['aria-label'] === 'settings.quickButtons.gitCommit')
  assert.equal(gitQuickBox.props.checked, true)
  gitQuickBox.props.onChange({ target: { checked: false } })
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(writes.at(-1), ['quickButtonGitCommit', false])
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().quickButtonGitCommit, false)
  assert.equal(checkboxesOf(renderRow())
    .find(item => item.props['aria-label'] === 'settings.quickButtons.gitCommit').props.checked, false)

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
  assert.deepEqual(writes.slice(-12), [
    ['unset', 'boldUi'], ['unset', 'chatModeOnly'], ['unset', 'confirmRegenerate'],
    ['unset', 'confirmContinue'], ['unset', 'editModelOverwrite'], ['unset', 'continueOverwrite'],
    ['unset', 'switchAnimation'], ['unset', 'streamAnimation'],
    ['unset', 'quickButtons'],
    ['unset', 'quickButtonGitCommit'],
    ['unset', 'assistantImageInsertionEnabled'], ['unset', 'assistantImageTextEnabled'],
  ])
  const resetRow = renderRow()
  assert.equal(switchesOf(resetRow).some(item => item.props['aria-checked'] === 'true' && item.props['aria-label'] === 'settings.boldUi.title'), true)
  assert.equal(switchWithLabel(resetRow, 'settings.chatModeOnly.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(resetRow, 'settings.confirmRegenerate.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(resetRow, 'settings.confirmContinue.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(resetRow, 'settings.switchAnimation.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(resetRow, 'settings.streamAnimation.title').props['aria-checked'], 'true')
  assert.equal(switchWithLabel(resetRow, 'settings.assistantImageInsertionEnabled.title').props['aria-checked'], 'false')
  assert.equal(switchWithLabel(resetRow, 'settings.assistantImageTextEnabled.title'), undefined)
  assert.equal(inputsOf(resetRow).length, 0)
  assert.equal(checkboxesOf(resetRow).length, 9)
  assert.equal(checkboxesOf(resetRow).every(item => item.props.checked === true), true)
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().assistantImageInsertionEnabled, false)
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)

  snapshot = {
    ...snapshot, writable: false,
    value: { ...snapshot.value, assistantImageInsertionEnabled: true },
  }
  const readOnlyRow = renderRow()
  assert.equal(switchesOf(readOnlyRow).every(item => item.props.disabled === true), true)
  assert.equal(inputsOf(readOnlyRow).length, 0)
  assert.equal(checkboxesOf(readOnlyRow).every(item => item.props.disabled === true), true)
  assert.equal(buttonWithText(readOnlyRow, 'settings.reset.label').props.disabled, true)

  for (const cleanup of effects.reverse()) cleanup()
  assert.equal(root.getAttribute('data-dshcl-ui-weight'), null)
})

test('streaming animation waits for the first ready settings snapshot', () => {
  let loaded
  const highlights = new Map()
  const observers = []
  const createdStyles = []
  class FakeHighlight {
    constructor() { this.ranges = new Set() }
  }
  class FakeMutationObserver {
    constructor(callback) {
      this.callback = callback
      this.observed = false
      this.disconnected = false
      observers.push(this)
    }
    observe() { this.observed = true }
    disconnect() { this.disconnected = true }
  }
  const head = {
    childNodes: [],
    append(node) { this.childNodes.push(node) },
  }
  const documentElement = {
    attrs: new Map(),
    style: {},
    setAttribute(name, value) { this.attrs.set(name, value) },
    removeAttribute(name) { this.attrs.delete(name) },
    getAttribute(name) { return this.attrs.get(name) ?? null },
  }
  const documentRef = {
    head,
    body: {},
    documentElement,
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll() { return [] },
    querySelector() { return null },
    createTreeWalker() { return { nextNode() { return null } } },
    createRange() { return { setStart() {}, setEnd() {}, toString() { return '' } } },
    createElement(tagName) {
      if (tagName !== 'style') return { nodeType: 1, childNodes: [] }
      const style = {
        attributes: new Map(),
        textContent: '',
        setAttribute(name, value) { this.attributes.set(name, value) },
        remove() { this.removed = true },
      }
      createdStyles.push(style)
      return style
    },
  }
  const windowRef = {
    __ModuleLoader__: { load(entry) { loaded = entry } },
    CSS: { highlights, supports: () => true },
    Highlight: FakeHighlight,
    MutationObserver: FakeMutationObserver,
    Element: class {},
    getComputedStyle() { return {} },
    performance: { now: () => 1000 },
    matchMedia() {
      return { matches: false, addEventListener() {}, removeEventListener() {} }
    },
    requestAnimationFrame() { return 1 },
    cancelAnimationFrame() {},
    setTimeout() { return 1 },
    clearTimeout() {},
    addEventListener() {},
    removeEventListener() {},
  }
  const sandbox = { window: windowRef, document: documentRef, setTimeout, clearTimeout }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.ok(loaded)

  let snapshot = { status: 'loading', writable: true, revision: 0 }
  const listeners = new Set()
  const configForm = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
  const configForms = {
    get(namespace) {
      assert.equal(namespace, 'dsh-chatlike')
      return configForm
    },
    whileServed(namespaces, register) {
      return register(new Set(namespaces))
    },
  }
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
      inject(_key, callback) { callback() },
      register(_options, component) { return component },
    },
  }
  const react = {
    Fragment: Symbol('Fragment'),
    createElement: () => null,
    useState: value => [value, () => {}],
    useEffect: () => {},
    useRef: value => ({ current: value }),
  }
  const plugin = loaded.factory(() => react)
  plugin.apply(ctx)

  assert.equal(createdStyles.length, 0, 'no style is created while settings are loading')
  assert.equal(highlights.size, 0)
  assert.equal(observers.length, 0)

  snapshot = { status: 'ready', value: { streamAnimation: false }, writable: true, revision: 1 }
  for (const listener of [...listeners]) listener()
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().streamAnimation, false)
  assert.equal(createdStyles.length, 0, 'a resolved false preference never starts the animation')
  assert.equal(highlights.size, 0)
  assert.equal(observers.length, 0)

  snapshot = { status: 'ready', value: { streamAnimation: true }, writable: true, revision: 2 }
  for (const listener of [...listeners]) listener()
  assert.equal(plugin.__chatlikeEditor.uiPreferences.get().streamAnimation, true)
  assert.equal(createdStyles.length, 1)
  assert.equal(highlights.size, 32)
  assert.equal(observers.length, 1)
  assert.equal(observers[0].observed, true)

  for (const cleanup of effects.reverse()) cleanup()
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
  const renderUser = () => renderRegisteredComponent(
    component('conversation.chat.user-actions'), { ...baseProps, messageId: 'u1' },
  )
  const renderAssistant = () => renderRegisteredComponent(
    component('conversation.chat.assistant-actions'), { ...baseProps, messageId: 'a1' },
  )
  const renderTail = () => renderRegisteredComponent(
    component('conversation.chat.turnTail'), { ...baseProps, turn: { turn: 2 } },
  )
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
      u1: {
        role: 'user', turn: 1, hidden: false, text: 'prompt', canHide: true, canDelete: true,
        attachments: [{ type: 'image', attachment: { attachmentId: 'shot1', name: 'screen.png', width: 1270, height: 694 } }],
      },
      a1: {
        role: 'assistant', turn: 1, hidden: false, text: 'reply',
        canEdit: true, canRegenerate: true, canContinue: true, canHide: true, canDelete: true,
        usage: { totalTokens: 11 },
      },
      u2: {
        role: 'user', turn: 2, hidden: false, text: 'unfinished prompt',
        hostActions: false, unfinished: true, canContinue: true, canHide: true, canDelete: true,
      },
      u3: {
        role: 'user', turn: 3, hidden: false, text: 'second prompt',
        canHide: true, canDelete: true,
      },
      a2: {
        role: 'assistant', turn: 3, hidden: false, text: 'second reply',
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
        usage: { totalTokens: 22 },
      },
    },
  }
  const calls = []
  const continueCalls = []
  const controller = {
    get: () => actionState,
    subscribe: () => () => {},
    ensureLoaded() {},
    async regenerate(messageId) { calls.push(messageId); return { ok: true } },
    async continueReply(messageId) { continueCalls.push(messageId); return { ok: true } },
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
  const assistant = props => renderRegisteredComponent(
    component('conversation.chat.assistant-actions'), props,
  )
  const tail = props => renderRegisteredComponent(
    component('conversation.chat.turnTail'), props,
  )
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
  const dialogContent = findNode(firstDialog, node => String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(dialogContent.props.className.includes('dshcl-dialog-confirm'), true)
  assert.ok(source.includes('.dshcl-dialog-confirm{width:fit-content;max-width:min(560px,100%)}'))
  assert.ok(source.includes('.dshcl-dialog-confirm h2,.dshcl-dialog-confirm p{text-align:center}'))
  assert.ok(source.includes('.dshcl-dialog-confirm .dshcl-dialog-footer{justify-content:center}'))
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
  activeDialog = null

  // Continue confirmation defaults on and shows the chat-only caution.
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.continue').props.onClick()
  assert.deepEqual(continueCalls, [])
  assert.equal(activeDialog.kind, 'continueConfirm')
  const continueDialog = renderDialog()
  const continueContent = findNode(continueDialog, node => String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(continueContent.props.className.includes('dshcl-dialog-confirm'), true)
  assert.deepEqual(Array.from(visibleText(continueContent)), [
    'continueConfirm.title', 'continueConfirm.note', 'dialog.cancel', 'continueConfirm.confirm',
  ])
  const cancelContinue = findNode(continueDialog, node =>
    node.type === 'button' && Array.isArray(node.children) && node.children.includes('dialog.cancel'))
  cancelContinue.props.onClick()
  assert.equal(activeDialog, null)
  assert.deepEqual(continueCalls, [])

  await configForm.set('confirmContinue', false)
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.continue').props.onClick()
  await tick()
  assert.deepEqual(continueCalls, ['a1'])
  assert.equal(activeDialog, null)

  await configForm.set('confirmContinue', true)
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.continue').props.onClick()
  assert.equal(activeDialog.kind, 'continueConfirm')
  primaryButton(renderDialog()).props.onClick()
  assert.equal(activeDialog, null)
  await tick()
  assert.deepEqual(continueCalls, ['a1', 'a1'])

  // The unfinished turn's Continue action uses the same confirmation.
  buttonByLabel(tail({ ...baseProps, turn: { turn: 2 } }), 'action.continue').props.onClick()
  assert.equal(activeDialog.kind, 'continueConfirm')
  await activeDialog.submit()
  assert.deepEqual(continueCalls, ['a1', 'a1', 'u2'])

  activeDialog = null
  let actionChatSubscriptions = 0
  const actionChatSpy = (selector) => {
    actionChatSubscriptions += 1
    return selector({ nodes: new Map() })
  }
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1', useChat: actionChatSpy }), 'action.share').props.onClick()
  await tick()
  assert.equal(actionChatSubscriptions, 0,
    'ordinary assistant actions do not subscribe every message to chat snapshot updates')
  assert.equal(activeDialog.kind, 'share')
  assert.deepEqual(
    Array.from(activeDialog.shareMessages, message => message.messageId),
    ['a1', 'a2'],
  )
  assert.equal(activeDialog.shareMessages[0].html.includes('reply'), true)
  assert.equal(activeDialog.shareMessages[0].question, 'prompt')
  assert.equal(activeDialog.shareMessages[0].questionAttachments.length, 1)
  assert.equal(activeDialog.shareMessages[0].questionAttachments[0].type, 'image')
  assert.equal(activeDialog.shareMessages[0].preview, 'reply')
  assert.equal(activeDialog.shareMessages[1].question, 'second prompt')
  assert.equal(activeDialog.shareMessages[1].preview, 'second reply')
  assert.deepEqual(
    JSON.parse(JSON.stringify(activeDialog.shareMessages[0].turnDetails)),
    { tokens: 11 },
  )
  assert.deepEqual(
    JSON.parse(JSON.stringify(activeDialog.shareMessages[1].turnDetails)),
    { tokens: 22 },
  )
  activeDialog.conversationTitle = 'Conversation title'
  activeDialog.shareMessages[0].turnDetails = {
    model: 'model-x', provider: 'provider-y', steps: 1, durationMs: 1000,
  }
  const shareView = renderDialog()
  const shareBackdrop = findNode(shareView, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-backdrop'))
  assert.equal(String(shareBackdrop.props.className).split(' ').includes('dshcl-share-preparing'), true)
  assert.equal(shareBackdrop.props['aria-hidden'], 'true')
  assert.equal(shareBackdrop.props.inert, '')
  const shareElement = findNode(shareView, node => node.props?.active === activeDialog)
  assert.equal(typeof shareElement?.type, 'function')
  assert.equal(typeof shareElement.props.onPreviewReady, 'function')
  const shareContent = shareElement.type(shareElement.props)
  assert.ok(Array.from(visibleText(shareContent)).includes('share.title'))
  assert.ok(Array.from(visibleText(shareContent)).includes('share.exportImage'))
  assert.equal(findNode(shareContent, node => node.props?.id === 'dshcl-share-description'), undefined)
  assert.equal(visibleText(shareContent).includes('share.description'), false)
  const shareHeader = findNode(shareContent, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-dialog-header'))
  const shareOptions = findNode(shareHeader, node => node.props?.className === 'dshcl-share-options')
  assert.ok(shareOptions)
  assert.deepEqual(Array.from(visibleText(shareOptions)), [
    'share.includeQuestion', 'share.showConversationTitle', 'share.showTurnDetails', 'share.multiSelect',
  ])
  assert.equal(Array.from(visibleText(shareContent)).includes('share.rendering'), true)
  const shareOptionInputs = []
  const collectInputs = (tree) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return
    if (Array.isArray(tree)) { for (const item of tree) collectInputs(item); return }
    if (tree.type === 'input') shareOptionInputs.push(tree)
    collectInputs(tree.children)
  }
  collectInputs(shareOptions)
  assert.equal(shareOptionInputs.length, 3)
  assert.equal(shareOptionInputs.every(input => input.props.disabled !== true), true)
  const shareCard = findNode(shareContent, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-share-card'))
  assert.equal(shareCard.props['aria-hidden'], 'true')
  assert.ok(findNode(shareContent, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-share-loading')))
  assert.ok(source.includes('.dshcl-share-stage-loading{overflow:hidden}'))
  assert.ok(source.includes('.dshcl-share-loading{position:absolute;inset:0;'))
  assert.ok(source.includes('image.onload = resolve'))
  assert.ok(source.includes('.dshcl-backdrop.dshcl-share-preparing{background:transparent;backdrop-filter:none;pointer-events:none;transform:translateX(-200vw)}'))
  assert.ok(source.includes('onPreviewReady(active)'))
  assert.ok(source.includes('.dshcl-share-options{display:flex;align-items:center;flex-wrap:wrap;gap:6px 16px;margin-top:8px}'))

  let bridgeChatSubscriptions = 0
  const bridgeChatSpy = (selector) => {
    bridgeChatSubscriptions += 1
    return selector({ nodes: new Map() })
  }
  const bridgeHost = assistant({ ...baseProps, messageId: 'a1', useChat: bridgeChatSpy })
  const bridge = findNode(bridgeHost, node => node.type?.name === 'VariantPatchBridge')
  assert.ok(bridge)
  bridge.type({ ...bridge.props, useChat: bridgeChatSpy })
  assert.equal(bridgeChatSubscriptions, 0,
    'ordinary replies do not subscribe their variant bridge to the chat snapshot')
  const patchedBridge = bridge.type({
    ...bridge.props,
    useChat: bridgeChatSpy,
    activeText: 'edited reply',
    nativeText: 'reply',
    hiddenTurns: [],
  })
  const registration = findNode(patchedBridge, node => node.type?.name === 'VariantPatchRegistration')
  assert.ok(registration)
  assert.equal(registration.props.markdownLabels.code.copyLabel, 'markdown.copy')
  assert.equal(registration.props.markdownLabels.code.copiedLabel, 'markdown.copied')
  assert.equal(registration.props.markdownLabels.code.toolbarLabels.codeLabel, 'markdown.codeBlockTitle')
  assert.equal(registration.props.markdownLabels.code.toolbarLabels.wrapLabel, 'markdown.wrapLines')
  assert.equal(registration.props.markdownLabels.code.toolbarLabels.unwrapLabel, 'markdown.unwrapLines')
  assert.equal(registration.props.markdownLabels.footnotes, 'markdown.footnotes')
  registration.type(registration.props)
  assert.equal(bridgeChatSubscriptions, 1,
    'only a message needing a variant patch resolves its Chat node')

  activeDialog = null
  const exportRegistration = registrations.find(item => item.key === 'plugins.detail.actions')
  const exportTree = exportRegistration.value.component({
    subject: { kind: 'bundle', pkg: { name: 'dsh-chatlike', installed: true } },
    t: key => key,
    dialog,
  })
  const exportAction = findNode(exportTree, node => node.type === 'button')
  exportAction.props.onClick()
  assert.equal(activeDialog.kind, 'exportVersionsConfirm')
  const exportDialogView = renderDialog()
  const exportDialogContent = findNode(exportDialogView, node => String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(exportDialogContent.props.className.includes('dshcl-dialog-confirm'), true)
  assert.equal(exportDialogContent.props.role, 'alertdialog')
  assert.deepEqual(Array.from(visibleText(exportDialogContent)), [
    'exportVersions.confirm.title', 'exportVersions.confirm.warning',
    'dialog.cancel', 'exportVersions.confirm.confirm',
  ])
  const cancelExport = findNode(exportDialogView, node =>
    node.type === 'button' && Array.isArray(node.children) && node.children.includes('dialog.cancel'))
  cancelExport.props.onClick()
  assert.equal(activeDialog, null)

  exportAction.props.onClick()
  assert.equal(activeDialog.kind, 'exportVersionsConfirm')
  let finishExport
  let exportSubmits = 0
  activeDialog.submit = () => new Promise(resolve => {
    exportSubmits += 1
    finishExport = resolve
  })
  const exportConfirmView = renderDialog()
  const confirmExport = findNode(exportConfirmView, node =>
    node.type === 'button' && Array.isArray(node.children) && node.children.includes('exportVersions.confirm.confirm'))
  confirmExport.props.onClick()
  assert.equal(exportSubmits, 1)
  assert.ok(activeDialog !== null)
  finishExport()
  await tick()
  assert.equal(activeDialog, null)

  // A childless message uses a compact confirmation with no delete-scope choices.
  const deleteModes = []
  let finishDelete
  activeDialog = {
    kind: 'delete', sessionId: 'session-x', turn: 1, hasChildren: false,
    submit: (mode) => new Promise((resolve) => {
      deleteModes.push(mode)
      finishDelete = resolve
    }),
    reload: async () => {},
  }
  const simpleDeleteView = renderDialog()
  const simpleDeleteContent = findNode(simpleDeleteView, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(simpleDeleteContent.props.className.includes('dshcl-dialog-confirm'), true)
  assert.equal(findNode(simpleDeleteContent, node => node.type === 'fieldset'), undefined)
  assert.equal(findNode(simpleDeleteContent, node => node.props?.type === 'radio'), undefined)
  assert.deepEqual(Array.from(visibleText(simpleDeleteContent)), [
    'delete.confirmTitle', 'delete.warning', 'dialog.cancel', 'delete.confirm',
  ])
  const simpleDeleteWarning = findNode(simpleDeleteContent, node => node.props?.id === 'dshcl-delete-warning')
  assert.equal(simpleDeleteWarning.props.className, 'dshcl-dialog-note')
  const simpleDeleteConfirm = findNode(simpleDeleteContent, node =>
    node.type === 'button' && Array.isArray(node.children) && node.children.includes('delete.confirm'))
  simpleDeleteConfirm.props.onClick()
  assert.equal(activeDialog, null)
  await tick()
  assert.deepEqual(deleteModes, ['only'])
  assert.equal(activeDialog, null)
  finishDelete({ flushed: true })
  await tick()

  // A message with child messages keeps the original scope dialog.
  activeDialog = {
    kind: 'delete', sessionId: 'session-x', turn: 1, hasChildren: true,
    treeNote: 'tree.deleteNote',
    submit: async () => ({ flushed: true }),
    reload: async () => {},
  }
  const scopedDeleteView = renderDialog()
  const scopedDeleteContent = findNode(scopedDeleteView, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(scopedDeleteContent.props.className.includes('dshcl-dialog-confirm'), false)
  assert.deepEqual(Array.from(visibleText(scopedDeleteContent)), [
    'delete.title', '×', 'tree.deleteNote', 'delete.scope',
    'delete.option.current', 'delete.option.currentAndDependents',
    'delete.warning', 'dialog.cancel', 'action.deleteTurn',
  ])
  assert.equal(findNode(scopedDeleteContent, node => node.props?.type === 'radio') !== undefined, true)
  activeDialog = null

  // Batch deletion always offers both scopes, even when no selected row has children.
  activeDialog = {
    kind: 'delete', sessionId: 'session-x', batch: true, hasChildren: false,
    treeNote: 'tree.batchDeleteNote',
    submit: async () => ({ flushed: true }),
    reload: async () => {},
  }
  const batchDeleteView = renderDialog()
  const batchDeleteContent = findNode(batchDeleteView, node =>
    String(node.props?.className ?? '').split(' ').includes('dshcl-dialog'))
  assert.equal(batchDeleteContent.props.className.includes('dshcl-dialog-confirm'), false)
  assert.deepEqual(Array.from(visibleText(batchDeleteContent)), [
    'delete.batchTitle', '×', 'tree.batchDeleteNote', 'delete.scope',
    'delete.option.selected', 'delete.option.selectedAndDependents',
    'delete.warning', 'dialog.cancel', 'action.deleteTurn',
  ])
  assert.equal(findNode(batchDeleteContent, node => node.props?.type === 'radio') !== undefined, true)
  assert.equal(findNode(batchDeleteContent, node => node.type === 'fieldset') !== undefined, true)
  activeDialog = null

  // Message actions hand the dialog the child flag that came from state.
  actionState.messages.a1.hasChildren = false
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.deleteTurn').props.onClick()
  assert.equal(activeDialog.kind, 'delete')
  assert.equal(activeDialog.hasChildren, false)
  activeDialog = null
  actionState.messages.a1.hasChildren = true
  buttonByLabel(assistant({ ...baseProps, messageId: 'a1' }), 'action.deleteTurn').props.onClick()
  assert.equal(activeDialog.hasChildren, true)
  activeDialog = null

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
  const plugin = loaded.factory(() => react)
  plugin.apply(ctx)
  const registration = registrations.find(item => item.key === 'plugins.detail.actions')
  assert.equal(registration.value.options.id, 'chatlike-export-versions')
  const component = registration.value.component
  const injected = registration.value.options.inject()
  const dialog = injected.dialog
  assert.equal(typeof dialog.get, 'function')
  const subject = {
    kind: 'bundle',
    pkg: { name: 'dsh-chatlike', installed: true, enabled: true, availability: 'profile' },
  }
  const t = (key, params) => params === undefined ? key : `${key}:${JSON.stringify(params)}`
  const render = (value) => {
    cursor = 0
    return component({ subject: value, t, dialog })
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
  assert.equal(dialog.get(), null)

  responses.push({ ok: true, exported: [{ sessionId: 'a' }, { sessionId: 'b' }], skipped: 0 })
  button(tree).props.onClick()
  assert.equal(requests.length, 0)
  assert.equal(dialog.get().kind, 'exportVersionsConfirm')
  await dialog.get().submit()
  dialog.set(null)
  tree = render(subject)
  assert.deepEqual(requests.at(-1), {
    url: '/dsh-chatlike/export-versions', method: 'POST', body: '{}',
  })
  assert.equal(status(tree).props.role, 'status')
  assert.equal(status(tree).children[0], 'exportVersions.done:{"count":2}')
  assert.deepEqual(button(tree).children, ['exportVersions.label'])

  responses.push({ ok: true, exported: [{ sessionId: 'a' }], skipped: 2 })
  button(tree).props.onClick()
  assert.equal(dialog.get().kind, 'exportVersionsConfirm')
  await dialog.get().submit()
  dialog.set(null)
  tree = render(subject)
  assert.equal(status(tree).children[0], 'exportVersions.doneSkipped:{"count":1,"skipped":2}')

  responses.push({ ok: true, exported: [], skipped: 0 })
  button(tree).props.onClick()
  assert.equal(dialog.get().kind, 'exportVersionsConfirm')
  await dialog.get().submit()
  dialog.set(null)
  tree = render(subject)
  assert.equal(status(tree).children[0], 'exportVersions.none')

  responses.push(new Error('offline'))
  button(tree).props.onClick()
  assert.equal(dialog.get().kind, 'exportVersionsConfirm')
  await dialog.get().submit()
  dialog.set(null)
  tree = render(subject)
  assert.equal(status(tree).props.role, 'alert')
  assert.equal(status(tree).children[0], 'exportVersions.error')
  assert.equal(String(status(tree).props.className).includes('dshcl-export-error'), true)
  assert.equal(requests.length, 4)

  const repairRegistration = registrations
    .find(item => item.value.options.id === 'chatlike-repair-sessions')
  assert.equal(repairRegistration.value.options.name, 'plugins.detail.actions')
  hookStates.length = 0
  cursor = 0
  const repairComponent = repairRegistration.value.component
  const renderRepair = value => {
    cursor = 0
    return repairComponent({ subject: value, t })
  }
  assert.equal(renderRepair({ kind: 'bundle', pkg: { name: 'another-plugin', installed: true } }), null)
  let repairTree = renderRepair(subject)
  assert.deepEqual(button(repairTree).children, ['repairSessions.label'])
  assert.equal(requests.length, 4)

  responses.push({ ok: true, checked: 3, repaired: 2, skipped: 0 })
  button(repairTree).props.onClick()
  await tick()
  await tick()
  repairTree = renderRepair(subject)
  assert.deepEqual(requests.at(-1), {
    url: '/dsh-chatlike/repair-sessions', method: 'POST', body: '{}',
  })
  assert.equal(status(repairTree).props.role, 'status')
  assert.equal(status(repairTree).children[0], 'repairSessions.done:{"count":2}')

  responses.push({ ok: true, checked: 4, repaired: 1, skipped: 2 })
  button(repairTree).props.onClick()
  await tick()
  await tick()
  repairTree = renderRepair(subject)
  assert.equal(status(repairTree).children[0], 'repairSessions.doneSkipped:{"count":1,"skipped":2}')

  responses.push({ ok: true, checked: 4, repaired: 0, skipped: 0 })
  button(repairTree).props.onClick()
  await tick()
  await tick()
  repairTree = renderRepair(subject)
  assert.equal(status(repairTree).children[0], 'repairSessions.none')

  responses.push(new Error('offline'))
  button(repairTree).props.onClick()
  await tick()
  await tick()
  repairTree = renderRepair(subject)
  assert.equal(status(repairTree).props.role, 'alert')
  assert.equal(status(repairTree).children[0], 'repairSessions.error')
  assert.equal(String(status(repairTree).props.className).includes('dshcl-export-error'), true)
})

test('editing a user message can save an image-only composer draft through the pencil send mode', async () => {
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
  const registration = key => registrations.find(item => item.key === key)
  const userActions = registration('conversation.chat.user-actions').value.component
  const composerEdit = registration('conversation.input.right').value.component
  const injected = registration('conversation.chat.user-actions').value.options.inject('session-x')
  const applied = []
  const controller = {
    get: () => ({
      loaded: true,
      writable: true,
      busy: false,
      pending: null,
      generation: null,
      messages: {
        u1: {
          role: 'user', turn: 1, text: 'original prompt', attachments: [],
          canEdit: true, canHide: true, canDelete: true,
        },
      },
    }),
    subscribe: () => () => {},
    ensureLoaded() {},
    applyEdit: async (messageId, text, options) => {
      applied.push({ messageId, text, options })
      return { ok: true, warnings: [] }
    },
  }
  const notice = { get: () => null, set() {} }
  const t = (key, params) => params === undefined ? key : `${key}:${JSON.stringify(params)}`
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
  const userProps = {
    sessionId: 'session-x', messageId: 'u1', controller, notice, t,
    setEditing: injected.setEditing, useProjection: () => undefined,
  }
  const editButton = findAll(renderRegisteredComponent(userActions, userProps), node => node.props?.label === 'action.edit')[0]
  assert.equal(typeof editButton.props.onClick, 'function')
  editButton.props.onClick()
  assert.deepEqual(JSON.parse(JSON.stringify(injected.editing.get()['session-x'])), {
    messageId: 'u1', seeded: false, turn: 1, preview: 'original prompt',
  })
  assert.equal(registrations.some(item => item.key === 'conversation.chat.user-actions'
    && item.value.options.id !== 'chatlike'), false)

  injected.setEditing('session-x', {
    ...injected.editing.get()['session-x'],
    seeded: true,
    normalSnapshot: { text: 'ordinary draft', references: [] },
    normalAttachmentIds: [],
  })
  const editDock = registration('conversation.input.dock').value.component
  const dock = renderRegisteredComponent(editDock, {
    sessionId: 'session-x', editing: injected.editing, editStatus: injected.editStatus,
    editActions: injected.editActions, t,
  })
  assert.equal(findAll(dock, node => node.props?.className === 'dshcl-edit-dock-title')[0].children[0], 'edit.mode.title')
  const dockLocate = findAll(dock, node => node.props?.className === 'dshcl-edit-dock-locate')[0]
  assert.equal(dockLocate.props['aria-label'], 'edit.mode.locate')
  const dockClose = findAll(dock, node => node.props?.className === 'dshcl-edit-dock-close')[0]
  assert.equal(dockClose.props['aria-label'], 'edit.mode.exit')
  assert.equal(registration('conversation.input.dock').value.options.order, 100)
  let inputState = { draft: '', attachmentIds: ['draft-file'], phase: 'plain' }
  const draftCalls = []
  const removed = []
  const released = []
  const inputActions = {
    setDraft(text) { draftCalls.push(text); inputState = { ...inputState, draft: text } },
    addAttachments() { return true },
    removeAttachment(id) { removed.push(id) },
    submit() { throw new Error('native submit must not run in edit mode') },
  }
  const conversation = {
    serializeDraftAttachments: async ids => {
      assert.equal(JSON.stringify(ids), JSON.stringify(['draft-file']))
      return { attachments: [{ type: 'file', receiptId: 'receipt-1' }] }
    },
    releaseDraftAttachment(id) { released.push(id) },
  }
  const tree = renderRegisteredComponent(composerEdit, {
    ...injected,
    sessionId: 'session-x', controller, notice, t,
    getConversation: () => conversation,
    useInput: selector => selector(inputState),
    inputActions,
  })
  const send = findAll(tree, node => node.props?.className === 'dshcl-edit-submit')[0]
  assert.equal(findAll(tree, node => node.props?.className === 'dshcl-edit-banner').length, 0)
  assert.equal(send.props['aria-label'], 'edit.mode.send')
  assert.equal(send.props.disabled, false)

  send.props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(applied.length, 1)
  assert.equal(applied[0].messageId, 'u1')
  assert.equal(applied[0].text, '')
  assert.equal(applied[0].options.regenerate, true)
  assert.deepEqual(applied[0].options.attachments, [{ type: 'file', receiptId: 'receipt-1' }])
  assert.deepEqual(draftCalls, [{ text: 'ordinary draft', references: [] }])
  assert.deepEqual(removed, ['draft-file'])
  assert.deepEqual(released, ['draft-file'])
  assert.equal(injected.editing.get()['session-x'], undefined)
})

test('entering edit mode overrides the ordinary draft, keeps per-message drafts, and restores the ordinary draft on exit', async () => {
  const effects = []
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect(fn) { effects.push(fn) },
    useRef(value) { return { current: value } },
  }
  let loaded
  const requests = []
  const sandbox = {
    window: {
      __ModuleLoader__: { load(entry) { loaded = entry } },
      addEventListener() {},
      removeEventListener() {},
    },
    fetch: async (url, init) => {
      requests.push({ url, body: init?.body })
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true, kind: 'image', mediaType: 'image/png', name: 'diagram.png', data: 'AQID',
        }),
      }
    },
    atob,
    File,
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
  const registration = key => registrations.find(item => item.key === key)
  const composerEdit = registration('conversation.input.right').value.component
  const injected = registration('conversation.input.right').value.options.inject('session-x')
  const imageBlock = {
    type: 'image',
    attachment: {
      attachmentId: 'saved-image', mediaType: 'image/png', bytes: 3, width: 1, height: 1, name: 'diagram.png',
    },
  }
  let controllerState = {
    loaded: true,
    writable: true,
    busy: false,
    pending: null,
    generation: null,
    messages: {
      u1: {
        role: 'user', turn: 1, text: 'original prompt', attachments: [imageBlock],
        canEdit: true, canHide: true, canDelete: true,
      },
      u2: {
        role: 'user', turn: 2, text: 'second prompt', attachments: [],
        canEdit: true, canHide: true, canDelete: true,
      },
    },
  }
  const controller = {
    get: () => controllerState,
    subscribe: () => () => {},
    ensureLoaded() {},
    applyEdit: async () => ({ ok: true, warnings: [] }),
  }
  const notice = { get: () => null, set() {} }
  const t = (key, params) => params === undefined ? key : `${key}:${JSON.stringify(params)}`
  let currentInput = { draft: 'ordinary composer draft', attachmentIds: ['normal-attachment'], phase: 'plain' }
  const draftCalls = []
  const added = []
  const removed = []
  const liveAttachments = new Set(['normal-attachment'])
  const inputActions = {
    setDraft(value) {
      draftCalls.push(value)
      currentInput = {
        ...currentInput,
        draft: typeof value === 'string' ? value : value.text,
        occurrences: typeof value === 'string' ? currentInput.occurrences : value.references,
      }
    },
    addAttachments(ids) {
      added.push(...ids)
      for (const id of ids) liveAttachments.add(id)
      currentInput = {
        ...currentInput,
        attachmentIds: [...currentInput.attachmentIds, ...ids.filter(id => !currentInput.attachmentIds.includes(id))],
      }
      return true
    },
    removeAttachment(id) {
      removed.push(id)
      currentInput = { ...currentInput, attachmentIds: currentInput.attachmentIds.filter(item => item !== id) }
      return true
    },
    submit() { throw new Error('native submit must not run in edit mode') },
  }
  const created = []
  const conversation = {
    createDrafts(sessionId, files) {
      created.push({ sessionId, files })
      const drafts = files.map((_file, index) => ({ id: `draft-${index + 1}` }))
      for (const draft of drafts) liveAttachments.add(draft.id)
      return drafts
    },
    resolveDraftAttachments(ids) { return ids.filter(id => liveAttachments.has(id)).map(id => ({ id })) },
    releaseDraftAttachment() {},
  }
  const render = () => renderRegisteredComponent(composerEdit, {
    ...injected,
    sessionId: 'session-x', controller, notice, t,
    getConversation: () => conversation,
    useInput: selector => selector(currentInput),
    inputActions,
  })
  const runEffects = () => {
    for (const effect of effects.splice(0)) effect()
  }

  injected.setEditing('session-x', { messageId: 'u1', seeded: false, turn: 1, preview: 'original prompt' })
  render()
  runEffects()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.deepEqual(draftCalls, ['original prompt'])
  assert.equal(requests.length, 1)
  assert.equal(requests[0].url, '/dsh-chatlike/attachment')
  assert.deepEqual(JSON.parse(requests[0].body).block, imageBlock)
  assert.equal(created.length, 1)
  assert.equal(created[0].sessionId, 'session-x')
  assert.equal(created[0].files.length, 1)
  assert.equal(created[0].files[0].name, 'diagram.png')
  assert.equal(created[0].files[0].type, 'image/png')
  assert.equal(created[0].files[0].size, 3)
  assert.deepEqual(added, ['draft-1'])
  assert.equal(injected.editing.get()['session-x'].seeded, true)
  assert.deepEqual(JSON.parse(JSON.stringify(injected.editing.get()['session-x'].normalSnapshot)),
    { text: 'ordinary composer draft', references: [] })
  assert.deepEqual(JSON.parse(JSON.stringify(injected.editing.get()['session-x'].normalAttachmentIds)),
    ['normal-attachment'])
  assert.equal(currentInput.draft, 'original prompt')
  assert.deepEqual(currentInput.attachmentIds, ['draft-1'])
  assert.deepEqual(removed, ['normal-attachment'])

  // Closing without saving stores this message's edit draft and restores the
  // ordinary composer draft that was there before edit mode started.
  effects.length = 0
  render()
  injected.editActions.get('session-x').exit()
  assert.equal(injected.editing.get()['session-x'], undefined)
  assert.equal(currentInput.draft, 'ordinary composer draft')
  assert.deepEqual(currentInput.attachmentIds, ['normal-attachment'])
  assert.deepEqual(JSON.parse(JSON.stringify(injected.getEditDraft('session-x', 'u1'))), {
    snapshot: { text: 'original prompt', references: [] },
    attachmentIds: ['draft-1'],
  })

  // Opening the same message again loads its own saved draft and attachments
  // without fetching or loading the original message again.
  const requestCountBeforeReopen = requests.length
  const addedCountBeforeReopen = added.length
  effects.length = 0
  injected.setEditing('session-x', { messageId: 'u1', seeded: false })
  render()
  runEffects()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(requests.length, requestCountBeforeReopen)
  assert.equal(currentInput.draft, 'original prompt')
  assert.deepEqual(currentInput.attachmentIds, ['draft-1'])
  assert.ok(added.length > addedCountBeforeReopen)
  assert.equal(injected.editing.get()['session-x'].seeded, true)

  // Clearing the saved draft means the next edit falls back to the original
  // message text and attachments.
  effects.length = 0
  render()
  injected.editActions.get('session-x').exit()
  injected.setEditDraft('session-x', 'u1', { snapshot: { text: '', references: [] }, attachmentIds: [] })
  effects.length = 0
  injected.setEditing('session-x', { messageId: 'u1', seeded: false })
  render()
  runEffects()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(requests.length, requestCountBeforeReopen + 1)
  assert.equal(currentInput.draft, 'original prompt')
  assert.deepEqual(currentInput.attachmentIds, ['draft-1'])
  assert.equal(injected.editing.get()['session-x'].seeded, true)

  // Drafts are keyed by message: closing the first message's edit must not
  // make its draft leak into the second user message's edit.
  effects.length = 0
  render()
  injected.editActions.get('session-x').exit()
  const firstMessageDraft = JSON.stringify(injected.getEditDraft('session-x', 'u1'))
  effects.length = 0
  injected.setEditing('session-x', { messageId: 'u2', seeded: false })
  render()
  runEffects()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(currentInput.draft, 'second prompt')
  assert.deepEqual(currentInput.attachmentIds, [])
  assert.equal(requests.length, requestCountBeforeReopen + 1)
  assert.equal(JSON.stringify(injected.getEditDraft('session-x', 'u1')), firstMessageDraft)
  effects.length = 0
  render()
  injected.editActions.get('session-x').exit()
  assert.equal(injected.getEditDraft('session-x', 'u2').snapshot.text, 'second prompt')
  assert.equal(injected.editing.get()['session-x'], undefined)
  assert.equal(currentInput.draft, 'ordinary composer draft')
  assert.deepEqual(currentInput.attachmentIds, ['normal-attachment'])
})

test('edit mode restores sent file and session mentions and quotes as structured draft spans', async () => {
  const text = [
    '@[Session Title](dsh-session:abc) see @"C:\\a b.txt" and @notes/',
    '',
    '> quoted text',
  ].join('\n')
  const sessionMention = '@[Session Title](dsh-session:abc)'
  const fileMention = '@"C:\\a b.txt"'
  const folderMention = '@notes/'
  const quoteText = '> quoted text'
  const span = needle => {
    const start = text.indexOf(needle)
    return { start, end: start + needle.length }
  }
  const sessionSpan = span(sessionMention)
  const fileSpan = span(fileMention)
  const folderSpan = span(folderMention)
  const quoteSpan = span(quoteText)
  const nodes = [
    { id: 'session', ...sessionSpan, data: { label: 'Session Title' } },
    { id: 'file', ...fileSpan, data: { path: 'C:\\a b.txt', label: 'a b.txt' } },
    { id: 'folder', ...folderSpan, data: { path: 'notes/', label: 'notes' } },
    { id: 'quote', ...quoteSpan, data: { text: 'quoted text' } },
  ]
  const effects = []
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect(fn) { effects.push(fn) },
    useRef(value) { return { current: value } },
  }
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: { load(entry) { loaded = entry } },
      addEventListener() {},
      removeEventListener() {},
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
  const registration = key => registrations.find(item => item.key === key)
  const composerEdit = registration('conversation.input.right').value.component
  const injected = registration('conversation.input.right').value.options.inject('session-x')
  const controller = {
    get: () => ({
      loaded: true,
      writable: true,
      busy: false,
      pending: null,
      generation: null,
      messages: {
        u1: {
          role: 'user', turn: 1, text, attachments: [],
          canEdit: true, canHide: true, canDelete: true,
        },
      },
    }),
    subscribe: () => () => {},
    ensureLoaded() {},
  }
  const notice = { get: () => null, set() {} }
  const t = key => key
  const inputState = { draft: '', attachmentIds: [], phase: 'plain' }
  const drafts = []
  const inputActions = {
    setDraft(value) { drafts.push(value) },
    addAttachments() { return true },
    removeAttachment() {},
    submit() { throw new Error('native submit must not run in edit mode') },
  }
  let evaluatorInput
  const conversation = { createDrafts: () => [] }
  const chatSnapshot = {
    nodes: new Map([['node-1', {
      key: 'node-1',
      kind: 'user',
      data: { messageId: 'u1', referenceLabels: ['Session Title'], skillNames: ['test-skill'] },
    }]]),
  }
  injected.setEditing('session-x', { messageId: 'u1', seeded: false, turn: 1, preview: text })
  const tree = renderRegisteredComponent(composerEdit, {
    ...injected,
    sessionId: 'session-x', controller, notice, t,
    getConversation: () => conversation,
    getUiConversation: () => ({
      userText: {
        createEvaluator: () => input => {
          evaluatorInput = input
          return nodes
        },
      },
    }),
    useInput: selector => selector(inputState),
    inputActions,
    useChat: selector => selector(chatSnapshot),
  })
  assert.ok(tree !== null)
  for (const effect of effects.splice(0)) effect()
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.equal(evaluatorInput.text, text)
  assert.deepEqual(JSON.parse(JSON.stringify(evaluatorInput.facts)), {
    sessionLabels: ['Session Title'], skillNames: ['test-skill'],
  })
  assert.equal(drafts.length, 1)
  const draft = drafts[0]
  assert.equal(draft.text, text)
  assert.deepEqual(JSON.parse(JSON.stringify(draft.references)), [
    {
      source: 'reference', ref: sessionMention, label: 'Session Title', appearance: 'session',
      offset: sessionSpan.start, length: sessionMention.length, clipboardText: sessionMention,
    },
    {
      source: 'reference', ref: fileMention, label: 'a b.txt', appearance: 'file',
      offset: fileSpan.start, length: fileMention.length, clipboardText: fileMention,
    },
    {
      source: 'reference', ref: folderMention, label: 'notes/', appearance: 'folder',
      offset: folderSpan.start, length: folderMention.length, clipboardText: folderMention,
    },
  ])
  assert.deepEqual(JSON.parse(JSON.stringify(draft.quotes)), [{
    offset: quoteSpan.start, length: quoteText.length, text: 'quoted text',
  }])
  assert.equal(injected.editing.get()['session-x'].seeded, true)
})

test('edit mode reads the full semantic composer snapshot through the retained session input facade', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const registrations = []
  const cleanups = []
  const scope = { name: 'retained-session-scope' }
  const snapshot = {
    text: 'hello @file.txt',
    references: [{
      source: 'reference', ref: '@file.txt', label: 'file.txt', appearance: 'file',
      offset: 6, length: 9, clipboardText: '@file.txt',
    }],
    quotes: [{ offset: 0, length: 5, text: 'hello' }],
    command: { token: '/goal ' },
  }
  const forCalls = []
  const conversation = {
    input: {
      for(actx) {
        forCalls.push(actx)
        return { draftSnapshot: snapshot }
      },
    },
  }
  const binding = { ctx: scope, sessionId: 'session-x' }
  const sessions = {
    binding(sessionId) { return sessionId === 'session-x' ? binding : undefined },
    scope(sessionId) { return sessionId === 'session-x' ? scope : undefined },
  }
  const ctx = {
    get(name) {
      if (name === 'conversation') return conversation
      if (name === 'sessions') return sessions
      return undefined
    },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return () => {}
    },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  }
  loaded.factory(() => reactStub()).apply(ctx)
  const injected = registrations.find(item => item.key === 'conversation.input.right').value.options.inject('session-x')
  assert.equal(injected.readCurrentDraftSnapshot('session-x'), snapshot)
  assert.deepEqual(forCalls, [scope])
  for (const cleanup of cleanups.reverse()) cleanup()
})

test('the edit dock locate button scrolls the edited user row into view and has a turn fallback', () => {
  const scrolls = []
  const makeRow = (id, attrs) => ({
    id,
    getAttribute(name) { return Object.hasOwn(attrs, name) ? attrs[name] : null },
    scrollIntoView(options) { scrolls.push({ id, options }) },
  })
  const rows = [
    makeRow('edited-node', {
      'data-chat-node-key': 'node-u1', 'data-chat-flow-kind': 'user', 'data-chat-turn': '5',
    }),
    makeRow('reachable-assistant', {
      'data-chat-flow-kind': 'assistant-step', 'data-chat-turn': '5',
    }),
    makeRow('assistant-reasoning', {
      'data-chat-node-key': 'node-a1', 'data-chat-flow-kind': 'assistant-step',
      'data-chat-group-part': 'reasoning', 'data-chat-turn': '5',
    }),
    makeRow('assistant-response', {
      'data-chat-node-key': 'node-a1', 'data-chat-flow-kind': 'assistant-step',
      'data-chat-group-part': 'response', 'data-chat-turn': '5',
    }),
  ]
  const root = {
    getAttribute(name) { return name === 'data-conversation-session' ? 'session-x' : null },
    querySelectorAll(selector) {
      if (selector === '[data-chat-node-key]') return rows.filter(row => row.getAttribute(selector.slice(1, -1)) !== null)
      if (selector === '[data-chat-turn]') return rows.filter(row => row.getAttribute('data-chat-turn') !== null)
      throw new Error(`unexpected selector: ${selector}`)
    },
  }
  const document = {
    documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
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
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: { load(entry) { loaded = entry } },
      matchMedia: () => ({ matches: false }),
    },
    document,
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
  const plugin = loaded.factory(() => react)
  plugin.apply(ctx)
  const dock = registrations.find(item => item.key === 'conversation.input.dock').value.component
  const injected = registrations.find(item => item.key === 'conversation.input.dock').value.options.inject('session-x')
  injected.setEditing('session-x', { messageId: 'u1', seeded: true, turn: 5 })
  const findAll = (node, className, found = []) => {
    if (node === null || node === undefined || typeof node !== 'object') return found
    if (Array.isArray(node)) {
      for (const child of node) findAll(child, className, found)
      return found
    }
    if (node.props?.className === className) found.push(node)
    if (node.children !== undefined) findAll(node.children, className, found)
    return found
  }
  const render = (useChat) => renderRegisteredComponent(dock, {
    sessionId: 'session-x', editing: injected.editing, editStatus: injected.editStatus,
    editActions: injected.editActions, t: key => key, useChat,
  })
  const snapshot = {
    nodes: new Map([['node-u1', { key: 'node-u1', kind: 'user', data: { messageId: 'u1' } }]]),
  }
  let tree = render(selector => selector(snapshot))
  findAll(tree, 'dshcl-edit-dock-locate')[0].props.onClick()
  assert.deepEqual(JSON.parse(JSON.stringify(scrolls)), [{
    id: 'edited-node',
    options: { behavior: 'smooth', block: 'center', inline: 'nearest' },
  }])

  // The model-reply editor locates the response seat of its assistant step.
  assert.equal(plugin.__chatlikeEditor.locateEditedMessage('session-x', 'node-a1', 5, 'assistant'), true)
  assert.equal(scrolls.at(-1).id, 'assistant-response')
  assert.equal(plugin.__chatlikeEditor.locateEditedMessage('session-x', undefined, 5, 'assistant'), true)
  assert.equal(scrolls.at(-1).id, 'assistant-response')

  // If the message node is missing from the Chat snapshot, locating falls back
  // to the visible user row of the stored turn.
  tree = render(selector => selector({ nodes: new Map() }))
  findAll(tree, 'dshcl-edit-dock-locate')[0].props.onClick()
  assert.equal(scrolls.length, 4)
  assert.equal(scrolls[3].id, 'edited-node')
})

test('inline editor Markdown subset round-trips headings, emphasis, blocks, tables and code', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { markdownToEditorHtml, editorHtmlToMarkdown } = plugin.__chatlikeEditor
  const markdown = [
    '# Heading',
    '',
    'A **bold** and *italic* and ~~gone~~ with `code` and [link](https://example.com/a?b=1&c=2).',
    '',
    '- one',
    '- two with **bold**',
    '',
    '1. first',
    '2. second',
    '',
    '> quoted **text**',
    '>',
    '> > nested',
    '',
    '```ts',
    'const x = 1 < 2 && "ok"',
    '```',
    '',
    '| Name | Value |',
    '| :--- | ---: |',
    '| alpha | **one** |',
    '| beta | `two` |',
  ].join('\n')
  const parsed = markdownToEditorHtml(markdown)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.html.includes('<h1>Heading</h1>'), true)
  assert.equal(parsed.html.includes('<strong>bold</strong>'), true)
  assert.equal(parsed.html.includes('<em>italic</em>'), true)
  assert.equal(parsed.html.includes('<del>gone</del>'), true)
  assert.equal(parsed.html.includes('<pre data-dshcl-lang="ts"><code>const x = 1 &lt; 2 &amp;&amp; &quot;ok&quot;</code></pre>'), true)
  assert.equal(parsed.html.includes('<th data-dshcl-align="right" style="text-align:right">Value</th>'), true)
  assert.equal(markdownToEditorHtml('first line\nsecond line').html, '<p>first line<br>second line</p>')
  assert.equal(parsed.html.includes('<blockquote><p>quoted <strong>text</strong></p>\n<blockquote><p>nested</p></blockquote></blockquote>'), true)
  const back = editorHtmlToMarkdown(parsed.html)
  assert.equal(back, markdown)
  const again = markdownToEditorHtml(back)
  assert.equal(again.ok, true)
  assert.equal(editorHtmlToMarkdown(again.html), back)

  // Syntax outside this deliberately small subset is rejected by the strict
  // parser; rawUnsupported mode instead preserves it as raw Markdown blocks.
  assert.equal(markdownToEditorHtml('![image](https://example.com/a.png)'), null)
  const nested = markdownToEditorHtml('- parent\n  - child')
  assert.equal(nested.html, '<ul><li><p>parent</p>\n<ul><li><p>child</p></li></ul></li></ul>')
  assert.equal(editorHtmlToMarkdown(nested.html), '- parent\n  \n  - child')
  const nestedOrdered = markdownToEditorHtml('3. answer\n   - first\n   - second\n4. next')
  assert.equal(nestedOrdered.html, '<ol start="3"><li><p>answer</p>\n<ul><li><p>first</p></li><li><p>second</p></li></ul></li><li><p>next</p></li></ol>')
  assert.equal(editorHtmlToMarkdown(nestedOrdered.html), '3. answer\n   \n   - first\n   - second\n4. next')
  const indented = markdownToEditorHtml('    indented code')
  assert.equal(indented.html, '<pre data-dshcl-lang=""><code>indented code</code></pre>')
  assert.equal(editorHtmlToMarkdown(indented.html), '```\nindented code\n```')
  assert.equal(markdownToEditorHtml('Title\n=====').html, '<h1>Title</h1>')
  assert.equal(markdownToEditorHtml('Sub\n---').html, '<h2>Sub</h2>')
  const autolinks = markdownToEditorHtml('See <https://example.com/a> and <me@example.com>.')
  assert.equal(autolinks.html, '<p>See <a href="https://example.com/a">https://example.com/a</a> and <a href="mailto:me@example.com">me@example.com</a>.</p>')
  assert.equal(editorHtmlToMarkdown(autolinks.html), 'See [https://example.com/a](https://example.com/a) and [me@example.com](mailto:me@example.com).')
  assert.equal(markdownToEditorHtml('<div>hi</div>'), null)
  assert.equal(markdownToEditorHtml('<!-- comment -->'), null)
  const titledLink = markdownToEditorHtml('[site](https://example.com "Example site")')
  assert.equal(titledLink.html, '<p><a href="https://example.com" title="Example site">site</a></p>')
  assert.equal(editorHtmlToMarkdown(titledLink.html), '[site](https://example.com "Example site")')
  const referenced = markdownToEditorHtml('See [the site][site].\n\n[site]: https://example.com "Example site"')
  assert.equal(referenced.html, '<p>See <a href="https://example.com" title="Example site">the site</a>.</p>')
  assert.equal(editorHtmlToMarkdown(referenced.html), 'See [the site](https://example.com "Example site").')
  assert.equal(markdownToEditorHtml('[missing][nowhere]'), null)
  const fencedDefinition = markdownToEditorHtml('```\n[x]: https://example.com\n```\n\n[x] plain')
  assert.equal(fencedDefinition.html.includes('<pre data-dshcl-lang=""><code>[x]: https://example.com</code></pre>'), true)
  assert.equal(fencedDefinition.html.includes('<p>[x] plain</p>'), true)
})

test('continuation preview keeps rendering Markdown around unsupported streaming syntax', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml } = loaded.factory(() => reactStub()).__chatlikeEditor
  const preview = text => markdownToEditorHtml(text, undefined, { tolerant: true })

  const image = preview('Before\n\n![alt](https://example.com/a.png)\n\nAfter **bold**')
  assert.equal(image.ok, true)
  assert.equal(image.html.includes('<img class="dshcl-preview-image" src="https://example.com/a.png" alt="alt">'), true)
  assert.equal(image.html.includes('<p>After <strong>bold</strong></p>'), true)

  assert.equal(preview('Before\n\n![alt](./a.png)\n\nAfter').html,
    '<p>Before</p>\n<p>![alt](./a.png)</p>\n<p>After</p>')
  assert.equal(preview('Hello <b>world</b>').html, '<p>Hello &lt;b&gt;world&lt;/b&gt;</p>')
  assert.equal(preview('footnote[^1]').ok, true)
  assert.equal(preview('See [site][s].').html, '<p>See [site][s].</p>')
  assert.equal(preview('- one\n- two\nnext').ok, true)

  const unclosedMath = preview('Before\n\n$$\nx^2')
  assert.equal(unclosedMath.ok, true)
  assert.equal(unclosedMath.html.includes('<p>Before</p>'), true)
  assert.equal(unclosedMath.html.includes('$$<br>x^2'), true)

  assert.equal(markdownToEditorHtml('![alt](https://example.com/a.png)'), null)
  assert.equal(markdownToEditorHtml('Hello <b>world</b>'), null)
  assert.equal(source.includes('.dshcl-preview-image{'), true)
  assert.equal(source.includes('markdownToEditorHtml(text, undefined, { tolerant: true })'), true)
})

test('inline editor supports block content and deep nesting inside list items', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml, editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const markdown = [
    '- item',
    '',
    '  second paragraph',
    '',
    '  ```js',
    '  const x = 1',
    '  ```',
    '',
    '  > quote',
    '',
    '  - child',
    '    - grandchild',
    '- next',
  ].join('\n')
  const parsed = markdownToEditorHtml(markdown)
  assert.equal(parsed?.ok, true)
  assert.equal(parsed.html.includes('<p>second paragraph</p>'), true)
  assert.equal(parsed.html.includes('<pre data-dshcl-lang="js"><code>const x = 1</code></pre>'), true)
  assert.equal(parsed.html.includes('<blockquote><p>quote</p></blockquote>'), true)
  assert.equal(parsed.html.includes('<ul><li><p>child</p>\n<ul><li><p>grandchild</p></li></ul></li></ul>'), true)
  assert.equal(parsed.html.includes('<li><p>next</p></li>'), true)
  const back = editorHtmlToMarkdown(parsed.html)
  const again = markdownToEditorHtml(back)
  assert.equal(again?.ok, true)
  assert.equal(editorHtmlToMarkdown(again.html), back)
})

test('unclosed fenced code blocks follow DSH rendering instead of falling back to source-only', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml, editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const markdown = [
    'Before',
    '',
    '```markdown',
    '# not a heading',
    '**not bold**',
    '```你这次发送的内容包含 **not bold**',
  ].join('\n')
  const parsed = markdownToEditorHtml(markdown)
  assert.ok(parsed)
  assert.equal(parsed.html,
    '<p>Before</p>\n<pre data-dshcl-lang="markdown"><code># not a heading\n**not bold**\n```你这次发送的内容包含 **not bold**</code></pre>')
  const canonical = editorHtmlToMarkdown(parsed.html)
  assert.equal(canonical, [
    'Before',
    '',
    '````markdown',
    '# not a heading',
    '**not bold**',
    '```你这次发送的内容包含 **not bold**',
    '````',
  ].join('\n'))
  assert.equal(markdownToEditorHtml(canonical)?.ok, true)
})

test('inline editor serialization understands browser formatting markup and escapes literal text', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const html = [
    '<div><b>bold</b> and <i>italic</i> and <code>x</code><br>next</div>',
    '<div><span style="font-weight: 700;">heavy</span> plus <s>old</s></div>',
    '<h2>Head</h2>',
    '<ul><li>item <a href="https://example.com">site</a></li></ul>',
  ].join('')
  assert.equal(editorHtmlToMarkdown(html), [
    '**bold** and *italic* and `x`\nnext',
    '',
    '**heavy** plus ~~old~~',
    '',
    '## Head',
    '',
    '- item [site](https://example.com)',
  ].join('\n'))
  assert.equal(editorHtmlToMarkdown('<p>literal *stars* and [brackets]</p>'), 'literal \\*stars\\* and \\[brackets\\]')
  assert.equal(editorHtmlToMarkdown('<div><br></div>'), '')
})

test('inline editor serialization reads DSH-rendered code, table alignment, and decorative link chrome', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { editorHtmlToMarkdown, markdownToEditorHtml } = loaded.factory(() => reactStub()).__chatlikeEditor
  const dshHtml = [
    '<div class="md-code-block"><div data-code-block-banner>ts copy</div>',
    '<div data-code-block-content><pre class="shiki css-variables" data-dshcl-lang="ts"><code><span class="line"><span>const</span><span> x = 1</span></span></code></pre></div></div>',
    '<div class="tableScroll tableFill"><table><thead><tr><th style="text-align: right">Amount</th><th>Note</th></tr></thead>',
    '<tbody><tr><td style="text-align: right">10</td><td><strong>ok</strong></td></tr></tbody></table></div>',
    '<p>see <a href="https://example.com"><svg><span>icon</span></svg>docs</a></p>',
  ].join('')
  assert.equal(editorHtmlToMarkdown(dshHtml), [
    '```ts',
    'const x = 1',
    '```',
    '',
    '| Amount | Note |',
    '| ---: | --- |',
    '| 10 | **ok** |',
    '',
    'see [docs](https://example.com)',
  ].join('\n'))
  assert.equal(
    markdownToEditorHtml('Math $x + y$ is editable visually.').html,
    '<p>Math <span data-type="inline-math" data-latex="x + y"></span> is editable visually.</p>',
  )
  assert.equal(
    markdownToEditorHtml('a footnote[^1] stays source-only').html,
    '<p>a footnote[^1] stays source-only</p>',
  )
  assert.equal(markdownToEditorHtml('[reference][id]\n\n[id]: https://example.com').html,
    '<p><a href="https://example.com">reference</a></p>')
})

test('unsupported Markdown is kept as raw blocks in the visual editor', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml, editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const parse = markdown => markdownToEditorHtml(markdown, undefined, { rawUnsupported: true })
  const rawOpen = '<div data-dshcl-raw-markdown="1" class="dshcl-raw-markdown">'

  const images = parse('before ![alt](https://example.com/a.png) after\n\nnext **bold**')
  assert.equal(images?.ok, true)
  assert.equal(images.html.includes(`${rawOpen}before ![alt](https://example.com/a.png) after</div>`), true)
  assert.equal(images.html.includes('<img'), false)
  assert.equal(images.html.includes('<p>next <strong>bold</strong></p>'), true)
  assert.equal(editorHtmlToMarkdown(images.html), 'before ![alt](https://example.com/a.png) after\n\nnext **bold**')

  const footnotes = parse('Text[^1].\n\n[^1]: First note.\n[^2]: Unused note.')
  assert.equal(footnotes?.ok, true)
  assert.equal(footnotes.html.includes('<p>Text<sup data-dshcl-footnote-ref="1">1</sup>.</p>'), true)
  assert.equal(footnotes.html.includes(`${rawOpen}[^2]: Unused note.</div>`), true)
  assert.equal(footnotes.html.includes('<ol class="footnotes"><li data-id="1"><p>First note.</p></li></ol>'), true)
  assert.equal(editorHtmlToMarkdown(footnotes.html), 'Text[^1].\n\n[^2]: Unused note.\n\n[^1]: First note.')

  const nested = parse('- first <b>raw</b>\n- second **bold**\n\n| A | B |\n| --- | --- |\n| x | <i>y</i> |\n\n> before <i>quote</i>')
  assert.equal(nested?.ok, true)
  assert.equal(nested.html.includes(`${rawOpen}- first &lt;b&gt;raw&lt;/b&gt;\n- second **bold**</div>`), true)
  assert.equal(nested.html.includes(`${rawOpen}| A | B |\n| --- | --- |\n| x | &lt;i&gt;y&lt;/i&gt; |</div>`), true)
  assert.equal(nested.html.includes('<blockquote><div data-dshcl-raw-markdown="1" class="dshcl-raw-markdown">before &lt;i&gt;quote&lt;/i&gt;</div></blockquote>'), true)
  assert.equal(editorHtmlToMarkdown(nested.html), '- first <b>raw</b>\n- second **bold**\n\n| A | B |\n| --- | --- |\n| x | <i>y</i> |\n\n> before <i>quote</i>')

  const references = parse('Bad [click][bad].\n\n[bad]: javascript:alert(1)\n\nGood [site][ok].\n\n[ok]: https://example.com')
  assert.equal(references?.ok, true)
  assert.equal(references.html.includes(`${rawOpen}[bad]: javascript:alert(1)</div>`), true)
  assert.equal(references.html.includes('<p>Good <a href="https://example.com">site</a>.</p>'), true)
  assert.equal(editorHtmlToMarkdown(references.html),
    'Bad [click][bad].\n\n[bad]: javascript:alert(1)\n\nGood [site](https://example.com).')

  assert.equal(parse('**bold**').html, '<p><strong>bold</strong></p>')
  assert.equal(editorHtmlToMarkdown('<div data-dshcl-raw-markdown="1" class="dshcl-raw-markdown">raw *text*</div>'), 'raw *text*')
})

test('footnote Markdown renders editable Tiptap nodes and round-trips', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const {
    markdownToEditorHtml, editorHtmlToMarkdown,
    editorBlocksFromEditorHtml, editorVisualHtmlFromBlocks,
  } = loaded.factory(() => reactStub()).__chatlikeEditor

  const simple = markdownToEditorHtml('Text[^1].\n\n[^1]: First note.')
  assert.equal(simple.ok, true)
  assert.equal(
    simple.html,
    '<p>Text<sup data-dshcl-footnote-ref="1">1</sup>.</p>\n'
      + '<ol class="footnotes"><li data-id="1"><p>First note.</p></li></ol>',
  )
  assert.equal(editorHtmlToMarkdown(simple.html), 'Text[^1].\n\n[^1]: First note.')

  const multiple = markdownToEditorHtml('A[^a] B[^B] A again[^A].\n\n[^a]: Alpha.\n[^b]: Beta.')
  assert.equal(multiple.html.includes(
    'A<sup data-dshcl-footnote-ref="a">1</sup> B<sup data-dshcl-footnote-ref="b">2</sup>'
      + ' A again<sup data-dshcl-footnote-ref="a">1</sup>.',
  ), true)
  assert.equal(multiple.html.includes(
    '<li data-id="a"><p>Alpha.</p></li>\n<li data-id="b"><p>Beta.</p></li>',
  ), true)
  assert.equal(
    editorHtmlToMarkdown(multiple.html),
    'A[^a] B[^b] A again[^a].\n\n[^a]: Alpha.\n[^b]: Beta.',
  )

  const paragraphs = markdownToEditorHtml(
    'Text[^1].\n\n[^1]: First paragraph.\n\n    Second paragraph.',
  )
  assert.equal(paragraphs.html.includes(
    '<li data-id="1"><p>First paragraph.</p>\n<p>Second paragraph.</p></li>',
  ), true)
  assert.equal(
    editorHtmlToMarkdown(paragraphs.html),
    'Text[^1].\n\n[^1]: First paragraph.\n\n    Second paragraph.',
  )

  const nested = markdownToEditorHtml('Text[^1].\n\n[^1]: Note[^2].\n[^2]: Nested.')
  assert.equal(nested.html.includes(
    '<li data-id="1"><p>Note<sup data-dshcl-footnote-ref="2">2</sup>.</p></li>',
  ), true)
  assert.equal(
    editorHtmlToMarkdown(nested.html),
    'Text[^1].\n\n[^1]: Note[^2].\n[^2]: Nested.',
  )

  assert.equal(
    markdownToEditorHtml('Missing[^x].').html,
    '<p>Missing[^x].</p>',
  )

  const math = markdownToEditorHtml('Text.\n\n$$\n[^1]: not a footnote\n$$')
  assert.equal(math.html.includes('data-type="block-math"'), true)
  assert.equal(math.html.includes('<ol class="footnotes">'), false)
  const fenced = markdownToEditorHtml('```\n[^1]: not a footnote\n```')
  assert.equal(fenced.html.includes('<pre'), true)
  assert.equal(fenced.html.includes('<ol class="footnotes">'), false)

  const generatedId = '550e8400-e29b-41d4-a716-446655440000'
  assert.equal(
    editorHtmlToMarkdown(
      `<p>Text<sup data-dshcl-footnote-ref="${generatedId}">1</sup>.</p>\n`
        + `<ol class="footnotes"><li data-id="${generatedId}"><p>Note.</p></li></ol>`,
    ),
    'Text[^1].\n\n[^1]: Note.',
  )

  const blocks = editorBlocksFromEditorHtml(simple.html)
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0].type, 'text')
  assert.equal(blocks[0].text, 'Text[^1].\n\n[^1]: First note.')
  const visual = editorVisualHtmlFromBlocks(blocks, [])
  assert.equal(visual.includes('data-dshcl-footnote-ref="1"'), true)
  assert.equal(visual.includes('<ol class="footnotes">'), true)
})

test('footnote Tiptap nodes keep numeric ids as strings when parsing HTML', () => {
  const context = { window: { __ModuleLoader__: { load() {} } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  const runtime = context.__DshChatlikeTiptap
  assert.equal(typeof runtime.DshFootnote, 'object')
  assert.equal(typeof runtime.DshFootnoteReference, 'object')
  assert.equal(typeof runtime.DshFootnoteBackrefs, 'object')
  assert.equal(typeof runtime.DshFootnoteEditing, 'object')

  const footnoteAttributes = runtime.DshFootnote.config.addAttributes.call(runtime.DshFootnote)
  const footnoteId = footnoteAttributes['data-id'].parseHTML({
    getAttribute: name => name === 'data-id' ? '1' : null,
  })
  assert.equal(footnoteId, '1')
  assert.equal(typeof footnoteId, 'string')

  const referenceAttributes = runtime.DshFootnoteReference.config.addAttributes.call(
    runtime.DshFootnoteReference,
  )
  const referenceId = referenceAttributes['data-id'].parseHTML({
    getAttribute: name => name === 'data-dshcl-footnote-ref' ? '1' : null,
  })
  assert.equal(referenceId, '1')
  assert.equal(typeof referenceId, 'string')
})

test('the editor runtime exports DSH-style Shiki code highlighting', () => {
  const context = { window: { __ModuleLoader__: { load() {} } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  const runtime = context.__DshChatlikeTiptap
  assert.equal(typeof runtime.DshCodeHighlight, 'object')
  assert.equal(runtime.DshCodeHighlight.name, 'dshCodeHighlight')
  assert.equal(source.includes('--shiki-'), true)
  assert.equal(source.includes('css-variables'), true)
})

test('footnote insertion helper guards invalid selections and picks a unique label', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { editorCanInsertFootnote, editorInsertFootnote } = loaded.factory(() => reactStub()).__chatlikeEditor

  const position = (name, options = {}) => ({
    parent: { inlineContent: options.inlineContent !== false },
    depth: 1,
    marks: () => options.marks ?? [],
    node: () => ({ type: { name } }),
  })
  const doc = (nodes = []) => ({
    descendants(callback) {
      for (const node of nodes) callback(node, 0)
    },
  })
  const guardEditor = (options = {}) => ({
    isDestroyed: options.destroyed === true,
    state: {
      doc: doc(options.nodes ?? []),
      selection: {
        $from: position(options.fromName ?? 'paragraph', { inlineContent: options.fromInline }),
        $to: position(options.toName ?? 'paragraph', {
          inlineContent: options.toInline,
          marks: options.marks,
        }),
      },
    },
  })

  assert.equal(editorCanInsertFootnote(guardEditor(), 0), true)
  assert.equal(editorCanInsertFootnote(guardEditor({ destroyed: true }), 0), false)
  assert.equal(editorCanInsertFootnote(guardEditor({ fromInline: false }), 0), false)
  assert.equal(editorCanInsertFootnote(guardEditor({ toInline: false }), 0), false)
  assert.equal(editorCanInsertFootnote(
    guardEditor({ marks: [{ type: { name: 'code' } }] }), 0,
  ), false)
  assert.equal(editorCanInsertFootnote(guardEditor({ toName: 'codeBlock' }), 0), false)
  assert.equal(editorCanInsertFootnote(guardEditor({ toName: 'dshRawMarkdown' }), 0), false)
  assert.equal(editorCanInsertFootnote(
    guardEditor({ nodes: [{ type: { name: 'image' }, attrs: {} }] }),
  ), false)

  const inserted = []
  let focused = null
  const insertEditor = {
    isDestroyed: false,
    state: {
      doc: doc([
        { type: { name: 'footnote' }, attrs: { 'data-id': '1' } },
        { type: { name: 'footnoteReference' }, attrs: { 'data-id': '2' } },
        {
          type: { name: 'dshRawMarkdown' },
          attrs: {},
          textContent: '[^3]: reserved\n\n[^4]: reserved too',
        },
      ]),
      selection: {
        $from: position('paragraph'),
        $to: position('paragraph'),
        to: 42,
      },
    },
    chain() {
      const chain = {
        focus() { return chain },
        insertContentAt(at, content) {
          inserted.push({ at, content })
          return chain
        },
        run() { return true },
      }
      return chain
    },
    commands: {
      focusFootnote(id) { focused = id },
    },
  }
  assert.equal(editorInsertFootnote(insertEditor), true)
  assert.equal(inserted.length, 1)
  assert.equal(inserted[0].at, 42)
  assert.equal(inserted[0].content.type, 'footnoteReference')
  assert.equal(inserted[0].content.attrs['data-id'], '5')
  assert.equal(focused, '5')
})

test('footnote editing shortcuts remove a footnote from its first paragraph', () => {
  const context = { window: { __ModuleLoader__: { load() {} } }, setTimeout, clearTimeout }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  const extension = context.__DshChatlikeTiptap.DshFootnoteEditing
  const shortcuts = extension.config.addKeyboardShortcuts.call(extension)
  assert.deepEqual(Object.keys(shortcuts).sort(), [
    'Backspace', 'Delete', 'Mod-Backspace', 'Shift-Backspace',
  ])

  const position = (options = {}) => ({
    parentOffset: options.parentOffset ?? 0,
    depth: 3,
    parent: { content: { size: options.parentContentSize ?? 0 } },
    node: depth => {
      if (depth === 3) return { type: { name: 'paragraph' } }
      if (depth === 2) return options.inFootnote === false
        ? { type: { name: 'footnotes' } }
        : { type: { name: 'footnote' }, attrs: { 'data-id': 'a' } }
      return { type: { name: depth === 0 ? 'doc' : 'footnotes' } }
    },
    index: depth => depth === 2 ? (options.index ?? 0) : 0,
  })
  const makeEditor = (selection, references = []) => {
    const deletions = []
    const tr = {
      doc: {
        descendants(callback) {
          for (const [pos, id] of references) {
            callback({
              type: { name: 'footnoteReference' },
              attrs: { 'data-id': id },
              nodeSize: 1,
            }, pos)
          }
        },
      },
      delete(from, to) { deletions.push([from, to]) },
    }
    return {
      deletions,
      editor: {
        state: { selection },
        commands: { command(build) { return build({ tr }) } },
      },
    }
  }
  const selection = (options = {}) => ({
    empty: options.empty !== false,
    $from: position(options),
  })

  const backspace = makeEditor(selection(), [[5, 'a'], [12, 'a']])
  assert.equal(shortcuts.Backspace({ editor: backspace.editor }), true)
  assert.deepEqual(backspace.deletions, [[12, 13], [5, 6]])
  assert.equal(shortcuts['Mod-Backspace']({ editor: makeEditor(selection(), [[3, 'a']]).editor }), true)
  assert.equal(shortcuts['Shift-Backspace']({
    editor: makeEditor(selection({ parentContentSize: 4 }), [[3, 'a']]).editor,
  }), true)
  assert.equal(shortcuts.Backspace({
    editor: makeEditor(selection({ parentOffset: 1 }), [[3, 'a']]).editor,
  }), false)
  assert.equal(shortcuts.Backspace({
    editor: makeEditor(selection({ index: 1 }), [[3, 'a']]).editor,
  }), false)
  assert.equal(shortcuts.Backspace({
    editor: makeEditor(selection({ inFootnote: false }), [[3, 'a']]).editor,
  }), false)
  assert.equal(shortcuts.Backspace({
    editor: makeEditor(selection({ empty: false }), [[3, 'a']]).editor,
  }), false)
  assert.equal(shortcuts.Delete({
    editor: makeEditor(selection({ parentContentSize: 0 }), [[3, 'a']]).editor,
  }), true)
  assert.equal(shortcuts.Delete({
    editor: makeEditor(selection({ parentContentSize: 4 }), [[3, 'a']]).editor,
  }), false)
  assert.equal(shortcuts.Backspace({ editor: makeEditor(selection(), []).editor }), false)
})

test('source mode builds source and visual documents on the same editor surface', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeEditor
  const imageNode = {
    attrs: {
      src: 'blob:preview',
      alt: 'diagram',
      width: 10,
      height: 10,
      attachmentId: 'img-1',
      imageText: 'diagram',
    },
  }
  const blocks = [
    { type: 'text', text: '# Title\n\n**bold**' },
    { type: 'image', attachment: { attachmentId: 'img-1' }, imageText: 'diagram' },
    { type: 'text', text: '![alt](https://example.com/a.png)' },
  ]
  const sourceDoc = helpers.editorSourceDocFromBlocks(blocks, [imageNode])
  assert.equal(sourceDoc.type, 'doc')
  assert.equal(sourceDoc.content.map(node => node.type).join(','), 'dshSourceMarkdown,image,dshSourceMarkdown')
  assert.equal(sourceDoc.content[0].content[0].text, '# Title\n\n**bold**')
  assert.equal(sourceDoc.content[1].attrs.attachmentId, 'img-1')
  assert.equal(sourceDoc.content[2].content[0].text, '![alt](https://example.com/a.png)')
  assert.equal(helpers.editorMarkdownFromBlocks(blocks), '# Title\n\n**bold**\n\n![alt](https://example.com/a.png)')

  const visualHtml = helpers.editorVisualHtmlFromBlocks(blocks, [imageNode])
  assert.equal(visualHtml.includes('<h1>Title</h1>'), true)
  assert.equal(visualHtml.includes('<p><strong>bold</strong></p>'), true)
  assert.equal(visualHtml.includes('src="blob:preview"'), true)
  assert.equal(visualHtml.includes('data-dshcl-attachment-id="img-1"'), true)
  assert.equal(visualHtml.includes('data-dshcl-image-text="diagram"'), true)
  assert.equal(visualHtml.includes('<div data-dshcl-raw-markdown="1" class="dshcl-raw-markdown">![alt](https://example.com/a.png)</div>'), true)

  const imageOnly = helpers.editorSourceDocFromBlocks([
    { type: 'image', attachment: { attachmentId: 'img-1' } },
  ], [imageNode])
  assert.equal(imageOnly.content.some(node => node.type === 'dshSourceMarkdown'), true)
  const trailingImage = helpers.editorSourceDocFromBlocks([
    { type: 'text', text: 'before' },
    { type: 'image', attachment: { attachmentId: 'img-1' } },
  ], [imageNode])
  assert.equal(trailingImage.content[trailingImage.content.length - 1].type, 'dshSourceMarkdown')
  const keptEmpty = helpers.editorSourceDocFromBlocks([
    { type: 'text', text: '' },
    { type: 'image', attachment: { attachmentId: 'img-1' } },
  ], [imageNode], { keepEmptyText: true })
  assert.equal(keptEmpty.content[0].type, 'dshSourceMarkdown')
  assert.equal(helpers.editorBlocksFromEditorHtml(
    '<div data-dshcl-source-markdown="1" class="dshcl-source-markdown"># Title\n\n**bold**</div>',
  ).map(block => block.text).join('|'), '# Title\n\n**bold**')
  assert.equal(helpers.editorDocumentMode({
    forEach(callback) { callback({ type: { name: 'dshSourceMarkdown' } }) },
  }), 'source')
  assert.equal(helpers.editorDocumentMode({
    forEach(callback) { callback({ type: { name: 'paragraph' } }) },
  }), 'visual')
  assert.equal(helpers.editorSourceNodeJson('').type, 'dshSourceMarkdown')
  assert.equal(helpers.editorSourceNodeJson('raw').content[0].text, 'raw')
})

test('mode switches remember near-bottom and exact conversation scroll state', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeEditor
  const scroller = { scrollTop: 420, scrollHeight: 1000, clientHeight: 400, isConnected: true }
  const memory = helpers.captureConversationScrollMemory(scroller)
  assert.equal(memory.nearBottom, false)
  scroller.scrollHeight = 1400
  scroller.scrollTop = 0
  assert.equal(helpers.restoreConversationScrollMemory(memory), true)
  assert.equal(scroller.scrollTop, 420)

  scroller.scrollHeight = 1000
  scroller.scrollTop = 600
  const bottomMemory = helpers.captureConversationScrollMemory(scroller)
  assert.equal(bottomMemory.nearBottom, true)
  scroller.scrollHeight = 1500
  assert.equal(helpers.restoreConversationScrollMemory(bottomMemory), true)
  assert.equal(scroller.scrollTop, 1100)

  scroller.scrollHeight = 800
  scroller.scrollTop = 420
  assert.equal(helpers.restoreConversationScrollMemory(memory), true)
  assert.equal(scroller.scrollTop, 400)

  scroller.isConnected = false
  assert.equal(helpers.restoreConversationScrollMemory(bottomMemory), false)
  assert.equal(helpers.captureConversationScrollMemory(null), null)
})

test('mode switches map cursor markers without colliding with message text', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeEditor
  const previous = '\uE000'
  const sentinels = helpers.editorPickCursorSentinels(`text ${previous}`)
  assert.equal(sentinels.start === previous, false)
  assert.notEqual(sentinels.start, sentinels.end)
  const stripped = helpers.editorStripCursorSentinelsFromBlocks([
    { type: 'text', text: `a${sentinels.start}b${sentinels.end}c` },
    { type: 'image', attachment: { attachmentId: 'img-1' } },
  ], sentinels)
  assert.equal(stripped[0].text, 'abc')
  assert.equal(stripped[1].attachment.attachmentId, 'img-1')

  const markers = helpers.editorFindCursorSentinels({
    descendants(callback) {
      callback({ isText: true, text: `x${sentinels.start}y${sentinels.end}z` }, 3)
    },
  }, sentinels)
  assert.equal(markers.startPos, 4)
  assert.equal(markers.endPos, 6)
  const cursor = helpers.editorCursorSelectionFromMarkers(markers)
  assert.equal(cursor.from, 4)
  assert.equal(cursor.to, 5)
  assert.equal(helpers.editorFindCursorSentinels({
    descendants(callback) { callback({ isText: true, text: 'no markers' }, 0) },
  }, sentinels), null)
})

test('older history pages filter off-branch turns at the event-window boundary', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { filterHistoryEventEntries, installHistoryPrependFilter } = plugin.__chatlikeHistory
  const event = (seq, type, data = {}) => ({ type: 'event', event: { seq, type, data } })
  const page = [
    event(1, 'turn/start', { turn: 1 }),
    event(2, 'step/start', { turn: 1, step: 1 }),
    event(3, 'user/message', { id: 'u1' }),
    event(4, 'assistant/message', { turn: 1, step: 1 }),
    event(5, 'turn/end', { turn: 1 }),
    event(6, 'turn/start', { turn: 2 }),
    event(7, 'step/start', { turn: 2, step: 1 }),
    event(8, 'user/message', { id: 'u2' }),
    event(9, 'assistant/message', { turn: 2, step: 1 }),
    event(10, 'turn/end', { turn: 2 }),
    event(11, 'turn/start', { turn: 3 }),
    event(12, 'step/start', { turn: 3, step: 1 }),
    event(13, 'user/message', { id: 'u3' }),
    event(14, 'assistant/message', { turn: 3, step: 1 }),
    event(15, 'turn/end', { turn: 3 }),
  ]
  const filtered = filterHistoryEventEntries(page, new Set([2]))
  assert.equal(filtered.map(entry => entry.event.seq).join(','), '1,2,3,4,5,11,12,13,14,15')
  assert.equal(filtered.includes(page[7]), false)
  assert.equal(filterHistoryEventEntries(page, new Set()).map(entry => entry.event.seq).join(','),
    page.map(entry => entry.event.seq).join(','))
  const global = event(0, 'session/start', {})
  assert.equal(filterHistoryEventEntries([global], new Set([2]))[0], global)
  const hiddenOnly = filterHistoryEventEntries([
    event(20, 'turn/start', { turn: 2 }),
    event(21, 'user/message', { id: 'hidden' }),
    event(22, 'turn/end', { turn: 2 }),
  ], new Set([2]))
  assert.equal(hiddenOnly.length, 0)

  const calls = []
  const historySource = { prepend(entries, hasMore) { calls.push({ entries, hasMore }) } }
  const uninstall = installHistoryPrependFilter(historySource, new Set([2]))
  historySource.prepend(page, true)
  assert.equal(calls[0].entries.map(entry => entry.event.seq).join(','), '1,2,3,4,5,11,12,13,14,15')
  assert.equal(calls[0].hasMore, true)
  uninstall()
  historySource.prepend(page, false)
  assert.equal(calls[1].entries.length, page.length)
  assert.equal(calls[1].hasMore, false)
})

test('a target history preview allowlists its branch and reprojects cached older pages', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { filterHistoryEventEntries, installHistoryPrependFilter } = plugin.__chatlikeHistory
  const event = (seq, type, data = {}) => ({ type: 'event', event: { seq, type, data } })
  const page = [
    event(1, 'turn/start', { turn: 1 }),
    event(2, 'user/message', { id: 'u1' }),
    event(3, 'assistant/message', { turn: 1, step: 1 }),
    event(4, 'turn/end', { turn: 1 }),
    event(5, 'turn/start', { turn: 2 }),
    event(6, 'user/message', { id: 'u2' }),
    event(7, 'assistant/message', { turn: 2, step: 1 }),
    event(8, 'turn/end', { turn: 2 }),
  ]
  const preview = filterHistoryEventEntries(page, new Set([2]), new Set([1]))
  assert.equal(preview.map(entry => entry.event.seq).join(','), '1,2,3,4')

  const snapshot = { entries: [], hasMore: true }
  const historySource = {
    getSnapshot() { return snapshot },
    prepend(entries, hasMore) {
      snapshot.entries = [...entries, ...snapshot.entries]
      snapshot.hasMore = hasMore
    },
    replace(entries, hasMore) {
      snapshot.entries = entries
      snapshot.hasMore = hasMore
    },
  }
  const stopCurrent = installHistoryPrependFilter(historySource, new Set([1]))
  historySource.prepend(page, false)
  assert.equal(snapshot.entries.some(entry => entry.event.seq === 1), false)
  const stopPreview = installHistoryPrependFilter(historySource, new Set(), new Set([1]))
  assert.equal(snapshot.entries.map(entry => entry.event.seq).join(','), '1,2,3,4')
  stopPreview()
  stopCurrent()
})

test('a read-only history preview hides current-surface turns until it clears', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { installHistoryPrependFilter } = plugin.__chatlikeHistory
  const event = (seq, type, data = {}) => ({ type: 'event', event: { seq, type, data } })
  const turnEntries = (turn, base) => [
    event(base, 'turn/start', { turn }),
    event(base + 1, 'user/message', { id: `u${turn}` }),
    event(base + 2, 'assistant/message', { turn, step: 1 }),
    event(base + 3, 'turn/end', { turn }),
  ]
  const turns = (entries) => {
    const out = []
    let current
    for (const { event } of entries) {
      if (event.type === 'turn/start') current = event.data.turn
      else if (event.type === 'turn/end') current = undefined
      if (event.type === 'user/message') out.push(current)
      else if (event.type === 'assistant/message') out.push(event.data.turn ?? current)
    }
    return out
  }
  const snapshot = { entries: [...turnEntries(1, 0), ...turnEntries(2, 4)], hasMore: true }
  const historySource = {
    getSnapshot() { return snapshot },
    prepend(entries, hasMore) {
      snapshot.entries = [...entries, ...snapshot.entries]
      snapshot.hasMore = hasMore
    },
    replace(entries, hasMore) {
      snapshot.entries = entries
      snapshot.hasMore = hasMore
    },
  }
  const current = installHistoryPrependFilter(historySource, new Set(), undefined)
  const preview = installHistoryPrependFilter(historySource, new Set(), new Set([1]))
  assert.deepEqual(turns(snapshot.entries), [1, 1])
  const cleared = installHistoryPrependFilter(historySource, new Set(), undefined)
  assert.deepEqual(turns(snapshot.entries), [1, 1, 2, 2])
  cleared()
  preview()
  current()
})

test('older pages loaded only for a read-only history preview are removed when it clears', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { installHistoryPrependFilter } = plugin.__chatlikeHistory
  const event = (seq, type, data = {}) => ({ type: 'event', event: { seq, type, data } })
  const turnEntries = (turn, base) => [
    event(base, 'turn/start', { turn }),
    event(base + 1, 'user/message', { id: `u${turn}` }),
    event(base + 2, 'assistant/message', { turn, step: 1 }),
    event(base + 3, 'turn/end', { turn }),
  ]
  const turns = (entries) => {
    const out = []
    let current
    for (const { event } of entries) {
      if (event.type === 'turn/start') current = event.data.turn
      else if (event.type === 'turn/end') current = undefined
      if (event.type === 'user/message') out.push(current)
      else if (event.type === 'assistant/message') out.push(event.data.turn ?? current)
    }
    return out
  }
  const snapshot = { entries: turnEntries(2, 4), hasMore: true }
  const historySource = {
    getSnapshot() { return snapshot },
    prepend(entries, hasMore) {
      snapshot.entries = [...entries, ...snapshot.entries]
      snapshot.hasMore = hasMore
    },
    replace(entries, hasMore) {
      snapshot.entries = entries
      snapshot.hasMore = hasMore
    },
  }
  const current = installHistoryPrependFilter(historySource, new Set(), undefined)
  const preview = installHistoryPrependFilter(historySource, new Set(), new Set([1]))
  historySource.prepend(turnEntries(1, 0), false)
  assert.deepEqual(turns(snapshot.entries), [1, 1])
  const cleared = installHistoryPrependFilter(historySource, new Set(), undefined)
  assert.deepEqual(turns(snapshot.entries), [2, 2])
  assert.equal(snapshot.hasMore, true)
  cleared()
  preview()
  current()
})

test('task lists and inline/display math round-trip through Tiptap-compatible markup', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml, editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const tasks = markdownToEditorHtml('- [ ] todo\n- [x] done')
  assert.equal(tasks.html, '<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><div><p>todo</p></div></li><li data-type="taskItem" data-checked="true"><div><p>done</p></div></li></ul>')
  assert.equal(editorHtmlToMarkdown(tasks.html), '- [ ] todo\n- [x] done')
  const nestedTasks = markdownToEditorHtml('- [ ] parent\n  - [x] child\n- [ ] next')
  assert.equal(nestedTasks?.ok, true)
  assert.equal(nestedTasks.html.includes('<p>parent</p>\n<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><div><p>child</p></div></li></ul>'), true)
  assert.equal(editorHtmlToMarkdown(nestedTasks.html), '- [ ] parent\n  \n  - [x] child\n- [ ] next')
  const mixedTasks = markdownToEditorHtml('- [ ] todo\n- plain\n- [x] again')
  assert.equal(mixedTasks?.ok, true)
  assert.equal(mixedTasks.html.includes('</ul>\n<ul><li><p>plain</p></li></ul>\n<ul data-type="taskList">'), true)
  assert.equal(markdownToEditorHtml(editorHtmlToMarkdown(mixedTasks.html))?.ok, true)
  const tiptapTasks = '<ul data-type="taskList"><li data-checked="false" data-type="taskItem"><label><input type="checkbox"><span></span></label><div><p>todo</p></div></li><li data-checked="true" data-type="taskItem"><label><input type="checkbox" checked="checked"><span></span></label><div><p>done</p></div></li></ul>'
  assert.equal(editorHtmlToMarkdown(tiptapTasks), '- [ ] todo\n- [x] done')

  const inline = markdownToEditorHtml('Inline $x^2$ and $$y+1$$ text')
  assert.equal(inline.html, '<p>Inline <span data-type="inline-math" data-latex="x^2"></span> and <span data-type="inline-math" data-latex="y+1"></span> text</p>')
  assert.equal(editorHtmlToMarkdown(inline.html), 'Inline $x^2$ and $y+1$ text')
  assert.equal(markdownToEditorHtml('$$\n\\sum_{i=1}^n i\n$$').html,
    '<div data-type="block-math" data-latex="\\sum_{i=1}^n i"></div>')
  assert.equal(editorHtmlToMarkdown('<div data-type="block-math" data-latex="\\sum_{i=1}^n i"></div>'),
    '$$\n\\sum_{i=1}^n i\n$$')
  assert.equal(markdownToEditorHtml('```math\nE=mc^2\n```').html,
    '<div data-type="block-math" data-latex="E=mc^2"></div>')
  assert.equal(editorHtmlToMarkdown('<p>cost $5</p>'), 'cost \\$5')
  assert.equal(markdownToEditorHtml('Cost $5 and $10.').html, '<p>Cost $5 and $10.</p>')
})

test('local file links survive visual parsing and serialization without being treated as unsupported Markdown', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const { markdownToEditorHtml, editorHtmlToMarkdown } = loaded.factory(() => reactStub()).__chatlikeEditor
  const links = [
    '[guide](docs/guide.md)',
    '[source](./src/app.ts#L24-L30)',
    '[script](C:\\repo\\src\\file.ts:24:5)',
    '[doc](D:/repo/file.md)',
    '[note](<C:\\Program Files\\note.md>)',
    '[log](/tmp/app.log)',
  ]
  for (const md of links) {
    const parsed = markdownToEditorHtml(md)
    assert.notEqual(parsed, null, md)
    assert.equal(parsed.ok, true)
    assert.equal(editorHtmlToMarkdown(parsed.html), md)
  }
  assert.equal(markdownToEditorHtml('[bad](javascript:alert(1))'), null)
  assert.equal(markdownToEditorHtml('[bad](a.md?download=1)'), null)
  assert.equal(source.includes('isAllowedUri: value => editorLinkAllowed(value)'), true)
  assert.equal(source.includes('if (!editorLinkAllowed(url))'), true)
})

test('editor HTML converts top-level Tiptap images into ordered text/image blocks', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: { documentElement: { style: {}, setAttribute() {}, removeAttribute() {} } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const {
    editorBlocksFromEditorHtml, editorContentBlocks, editorImageTextsForSave, editorImageFit,
  } = loaded.factory(() => reactStub()).__chatlikeEditor
  const html = [
    '<p>before <strong>bold</strong></p>',
    '<img src="" alt="diagram.png" data-dshcl-attachment-id="reply-image-1" class="dshcl-inline-image-node">',
    '<p>after</p>',
    '<img src="data:image/png;base64,AQID" alt="new.png" class="dshcl-inline-image-node">',
    '<p>end</p>',
  ].join('')
  assert.deepEqual(JSON.parse(JSON.stringify(editorBlocksFromEditorHtml(html))), [
    { type: 'text', text: 'before **bold**' },
    { type: 'image', attachment: { attachmentId: 'reply-image-1' } },
    { type: 'text', text: 'after' },
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'new.png' },
    { type: 'text', text: 'end' },
  ])
  assert.equal(editorBlocksFromEditorHtml('<blockquote><p>x</p><img src="" data-dshcl-attachment-id="id"></blockquote>'), undefined)
  const mappedBlocks = editorBlocksFromEditorHtml(
    '<img src="" alt="diagram.png" data-dshcl-attachment-id="reply-image-1" data-dshcl-image-text="第一张 &amp; 第二张">'
    + '<img src="data:image/png;base64,AQID" alt="new.png" data-dshcl-image-text="新的">',
  )
  assert.deepEqual(JSON.parse(JSON.stringify(mappedBlocks)), [
    { type: 'image', attachment: { attachmentId: 'reply-image-1' }, imageText: '第一张 & 第二张' },
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'new.png', imageText: '新的' },
  ])
  assert.deepEqual(JSON.parse(JSON.stringify(editorContentBlocks(mappedBlocks))), [
    { type: 'image', attachment: { attachmentId: 'reply-image-1' } },
    { type: 'image', mediaType: 'image/png', data: 'AQID', name: 'new.png' },
  ])
  const originalContent = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'before' },
    { type: 'image', attachment: { attachmentId: 'one' } },
    { type: 'text', text: 'after' },
    { type: 'image', attachment: { attachmentId: 'two' } },
    { type: 'tool-call', id: 'call' },
    { type: 'image', attachment: { attachmentId: 'outside' } },
  ]
  const savedTexts = editorImageTextsForSave(originalContent, ['old-one', 'old-two', 'outside-text'], [
    { type: 'text', text: 'new' },
    { type: 'image', attachment: { attachmentId: 'one' }, imageText: ' new-one ' },
    { type: 'image', attachment: { attachmentId: 'two' }, imageText: '' },
    { type: 'image', attachment: { attachmentId: 'new' } },
  ])
  assert.deepEqual(JSON.parse(JSON.stringify(savedTexts)), [' new-one ', '', '', 'outside-text'])
  assert.equal(source.includes('data-dshcl-image-text'), true)
  assert.equal(source.includes("'editor.imageMapText': '映射文本'"), true)
  // Match DSH MessageImage's singleFit long-edge 240px rule, including its
  // [1/4, 4] aspect clamp and its never-upscale-small-images rule.
  const fit = (...args) => JSON.parse(JSON.stringify(editorImageFit(...args)))
  assert.deepEqual(fit(800, 600), { width: 240, height: 180 })
  assert.deepEqual(fit(600, 800), { width: 180, height: 240 })
  assert.deepEqual(fit(100, 50), { width: 100, height: 50 })
  assert.deepEqual(fit(1000, 10), { width: 40, height: 10 })
  assert.equal(editorImageFit(0, 120), undefined)
  assert.equal(source.includes('max-width:min(240px,100%)'), true)
  assert.equal(source.includes('width:64px;height:64px;min-width:64px'), true)
  assert.equal(source.includes('.dshcl-inline-image-node + :is(h1,h2,h3,h4,h5,h6){margin-top:0 !important}'), true)
})

test('editor format state keeps inline styles independent and makes block styles exclusive', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: { queryCommandState: () => false, documentElement: { style: {}, setAttribute() {}, removeAttribute() {} } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const { editorFormatStateFromSelection } = loaded.factory(() => reactStub()).__chatlikeEditor
  const field = { nodeType: 1, tagName: 'DIV', parentElement: null }
  field.contains = (node) => {
    for (let at = node; at !== null && at !== undefined; at = at.parentElement) if (at === field) return true
    return false
  }
  const make = (tag, parent) => {
    const element = { nodeType: 1, tagName: tag.toUpperCase(), parentElement: parent ?? field }
    element.closest = (selector) => {
      const names = selector.split(',').map(name => name.trim().toLowerCase())
      for (let at = element; at !== null && at !== undefined; at = at.parentElement) {
        if (typeof at.tagName === 'string' && names.includes(at.tagName.toLowerCase())) return at
      }
      return null
    }
    return element
  }
  const select = node => {
    sandbox.window.getSelection = () => ({ rangeCount: 1, anchorNode: node })
  }

  const paragraph = make('p')
  const strong = make('strong', paragraph)
  const emphasis = make('em', strong)
  select(emphasis)
  let state = editorFormatStateFromSelection(field)
  assert.equal(state.active, true)
  assert.equal(state.bold, true)
  assert.equal(state.italic, true)
  assert.equal(state.strike, false)
  assert.equal(state.block, 'paragraph')

  const code = make('code', paragraph)
  select(code)
  state = editorFormatStateFromSelection(field)
  assert.equal(state.inlineCode, true)
  assert.equal(state.bold, false)
  assert.equal(state.block, 'paragraph')

  const pre = make('pre')
  const blockCode = make('code', pre)
  select(blockCode)
  state = editorFormatStateFromSelection(field)
  assert.equal(state.block, 'codeBlock')
  assert.equal(state.inlineCode, false)

  const heading = make('h2')
  select(heading)
  assert.equal(editorFormatStateFromSelection(field).block, 'h2')
  const unordered = make('ul')
  const bullet = make('li', unordered)
  select(bullet)
  assert.equal(editorFormatStateFromSelection(field).block, 'bulletList')
  const ordered = make('ol')
  select(make('li', ordered))
  assert.equal(editorFormatStateFromSelection(field).block, 'numberedList')
  select(make('blockquote'))
  assert.equal(editorFormatStateFromSelection(field).block, 'quote')
  select(make('p', { parentElement: null }))
  assert.equal(editorFormatStateFromSelection(field).active, false)
})

test('the assistant pencil opens the in-place editor state and locks other message actions', () => {
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    cloneElement(element, props) {
      return { ...element, props: { ...(element.props ?? {}), ...(props ?? {}) } }
    },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const registrations = []
  const plugin = loaded.factory(() => react)
  plugin.apply({
    effect(fn) { fn(); return () => {} },
    locale: { register: () => () => {} },
    slots: {
      inject(key, callback) { registrations.push({ key, value: callback() }) },
      register(options, component) { return { options, component } },
    },
  })
  const assistantActions = props => renderRegisteredComponent(
    registrations.find(item => item.key === 'conversation.chat.assistant-actions').value.component, props,
  )
  const userActions = props => renderRegisteredComponent(
    registrations.find(item => item.key === 'conversation.chat.user-actions').value.component, props,
  )
  const injected = registrations.find(item => item.key === 'conversation.chat.assistant-actions').value.options.inject('session-x')
  assert.equal(typeof injected.inlineEditing.get, 'function')
  assert.equal(typeof injected.setInlineEditing, 'function')
  const inlineDockRegistration = registrations.find(item => item.key === 'conversation.input.dock'
    && item.value.options.id === 'chatlike-inline-editor')
  assert.ok(inlineDockRegistration)
  const inlineDock = props => renderRegisteredComponent(inlineDockRegistration.value.component, props)

  const snapshot = {
    loaded: true, writable: true, busy: false, pending: null,
    messages: {
      u1: {
        role: 'user', turn: 1, text: 'prompt', canEdit: true, canHide: true, canDelete: true,
      },
      a1: {
        role: 'assistant', turn: 1, text: 'a **bold** reply', nativeText: 'a **bold** reply',
        content: [
          { type: 'reasoning', text: 'think' },
          { type: 'text', text: 'a **bold** reply' },
          {
            type: 'image',
            attachment: {
              attachmentId: 'reply-image-1', mediaType: 'image/png', bytes: 3, width: 1, height: 1, name: 'diagram.png',
            },
          },
        ],
        canEdit: true, canRegenerate: true, canHide: true, canDelete: true,
      },
    },
  }
  const controller = { get: () => snapshot, subscribe: () => () => {}, ensureLoaded() {} }
  let dialogSets = 0
  const common = {
    sessionId: 'session-x', controller, dialog: { set() { dialogSets += 1 } }, notice: { set() {} },
    editing: injected.editing, inlineEditing: injected.inlineEditing, setInlineEditing: injected.setInlineEditing,
    t: key => key, useChat: selector => selector({ nodes: new Map() }), useProjection: () => undefined,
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
  const assistantTree = assistantActions({ ...common, messageId: 'a1' })
  const editButton = findAll(assistantTree, node => node.props?.label === 'action.edit')[0]
  assert.equal(typeof editButton.props.onClick, 'function')
  editButton.props.onClick()
  assert.equal(dialogSets, 0)
  assert.equal(injected.inlineEditing.get()['session-x'].messageId, 'a1')
  assert.equal(injected.inlineEditing.get()['session-x'].text, 'a **bold** reply')

  const editingTree = assistantActions({ ...common, messageId: 'a1' })
  assert.equal(findAll(editingTree, node => String(node.props?.className ?? '').split(' ').includes('dshcl-inline-shell')).length, 0)
  assert.equal(findAll(editingTree, node => node.props?.className === 'dshcl-editing-badge').length, 1)
  const editingLabels = findAll(editingTree, node => typeof node.props?.label === 'string').map(node => node.props.label)
  assert.ok(editingLabels.includes('action.edit'))
  assert.ok(editingLabels.includes('action.viewInTree'))
  assert.equal(findAll(editingTree, node => node.props?.label === 'action.edit')[0].props.disabled, true)
  assert.equal(findAll(editingTree, node => node.props?.label === 'action.viewInTree')[0].props.disabled, undefined)
  for (const action of findAll(editingTree, node => typeof node.props?.label === 'string')) {
    if (action.props.label === 'action.viewInTree') continue
    assert.equal(action.props.disabled, true, `${action.props.label} must be disabled while editing`)
  }

  const editorTree = inlineDock({ ...common, messageId: 'a1' })
  assert.equal(findAll(editorTree, node => String(node.props?.className ?? '').split(' ').includes('dshcl-inline-shell')).length, 1)
  assert.equal(findAll(editorTree, node => String(node.props?.className ?? '').split(' ').includes('dshcl-inline-dock')).length, 1)
  const toolbar = findAll(editorTree, node => node.props?.className === 'dshcl-inline-toolbar')[0]
  assert.ok(toolbar !== undefined)
  const inlineLocate = findAll(toolbar, node => node.props?.className === 'dshcl-inline-locate')[0]
  assert.ok(inlineLocate)
  assert.equal(inlineLocate.props['aria-label'], 'edit.mode.locate')
  assert.equal(findAll(editorTree, node => node.props?.title !== undefined).length, 0)
  assert.equal(findAll(editorTree, node => node.type?.name === 'HoverTip'
    && node.props?.label === 'editor.source').length, 0)
  const boldTip = findAll(editorTree, node => node.type?.name === 'HoverTip'
    && node.props?.label === 'editor.bold')[0]
  assert.ok(boldTip)
  const boldTrigger = findAll(boldTip.type({ ...boldTip.props, children: boldTip.children[0] }), node => node.type === 'button'
    && node.props?.['aria-label'] === 'editor.bold')[0]
  assert.ok(boldTrigger)
  assert.equal(typeof boldTrigger.props.onPointerEnter, 'function')
  assert.equal(typeof boldTrigger.props.onFocus, 'function')
  assert.equal(boldTrigger.props.title, undefined)
  const actionRow = findAll(editorTree, node => node.props?.className === 'dshcl-inline-actions')[0]
  assert.ok(actionRow !== undefined)
  assert.deepEqual(
    findAll(actionRow, node => node.type === 'button').map(button => button.children[0]),
    ['dialog.cancel', 'edit.save'],
  )
  assert.equal(findAll(actionRow, node => node.props?.className === 'dshcl-inline-note')[0]?.children?.[0], 'editor.hint')
  assert.equal(findAll(toolbar, node => node.type === 'button').some(button =>
    Array.isArray(button.children)
    && (button.children.includes('dialog.cancel') || button.children.includes('edit.save'))), false)
  assert.ok(source.includes('.dshcl-inline-actions{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:6px;width:100%}'))
  assert.ok(source.includes('.dshcl-inline-actions .dshcl-inline-note{flex:1 1 220px;min-width:0;text-align:left}'))
  const imageAddButton = node => node.props?.className === 'dshcl-inline-tool dshcl-inline-image-add'
  assert.equal(findAll(editorTree, imageAddButton).length, 0)
  const experimental = plugin.__chatlikeEditor.uiPreferences
  experimental.set({ ...experimental.get(), assistantImageInsertionEnabled: true })
  const enabledEditorTree = inlineDock({ ...common, messageId: 'a1' })
  assert.equal(findAll(enabledEditorTree, imageAddButton).length, 1)
  assert.equal(findAll(enabledEditorTree, node => node.type?.name === 'HoverTip'
    && node.props?.label === 'editor.addImage').length, 0)
  experimental.set({ ...experimental.get(), assistantImageInsertionEnabled: false })
  // Images now live inside the Tiptap document, so the static render before
  // the editor effect runs must not contain the old bottom-only image list.
  assert.equal(findAll(editorTree, node => node.props?.className === 'dshcl-inline-images').length, 0)
  const toolButtons = findAll(editorTree, node => node.type === 'button')
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.bold'))
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.italic'))
  assert.equal(toolButtons.find(button => button.props['aria-label'] === 'editor.bold').props['aria-pressed'], false)
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.undo'))
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.redo'))
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.h6'))
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.horizontalRule'))
  assert.ok(toolButtons.some(button => button.props['aria-label'] === 'editor.clearFormatting'))
  const footnoteButton = toolButtons.find(button => button.props['aria-label'] === 'editor.footnote')
  assert.ok(footnoteButton)
  assert.equal(footnoteButton.children[0], '†')
  assert.equal(footnoteButton.props.disabled, true)
  assert.equal(findAll(editorTree, node => node.type?.name === 'HoverTip'
    && node.props?.label === 'editor.footnote').length, 1)
  assert.equal(source.includes('editor.can().undo()'), true)
  assert.equal(source.includes('chain.toggleBulletList()'), true)
  assert.equal(source.includes('chain.addRowBefore()'), true)
  assert.equal(source.includes("kind: 'codeLanguage'"), true)
  assert.equal(source.includes('TiptapRuntime.DshImage.configure'), true)
  assert.equal(source.includes('controller.continueReply(messageId)'), true)
  assert.equal(source.includes('controller.continueReply(userMessageId)'), true)
  assert.equal(source.includes("label: t('action.continue')"), true)
  assert.equal(source.includes('h(ContinueIcon)'), true)
  assert.equal(source.includes("id: 'chatlike-continue-stop'"), true)
  assert.equal(source.includes("className: 'dshcl-continue-stop'"), true)
  assert.equal(source.includes('controller.abortContinuation()'), true)
  assert.equal(source.includes('dshcl-edit-submit, .dshcl-continue-stop'), true)
  assert.equal(source.includes("className: 'dshcl-continue-thinking'"), true)
  assert.equal(source.includes('streamText: continuationStreamText'), true)
  assert.equal(source.includes('function useContinuationStream'), true)
  assert.equal(source.includes('/continue-progress-stream?sessionId='), true)
  assert.equal(source.includes('subscribeContinuationStream'), true)
  assert.equal(source.includes('streamAppend: continuationStreamAppend'), true)
  assert.equal(source.includes('function alignContinuationChatNodes'), true)
  assert.equal(source.includes('source.replace(entries, window.hasMore)'), true)
  assert.equal(source.includes("entry.event?.type !== 'assistant/message'"), true)
  assert.equal(source.includes("clone.setAttribute('data-dshcl-continuation-content', '1')"), true)
  assert.equal(source.includes('function paintContinuationMarkdown'), true)
  assert.equal(source.includes('const parsed = markdownToEditorHtml(text)'), true)
  assert.equal(source.includes('reconcileContinuationChildren(state.clone, next)'), true)
  assert.equal(source.includes("setContinuationStreamingMarker(created.clone, streamActive)"), true)
  assert.equal(source.includes("setContinuationStreamingMarker(state.clone, streamActive)"), true)
  assert.equal(source.includes("clone.setAttribute('data-dshcl-streaming', '1')"), true)
  assert.equal(source.includes('paintContinuationMarkdown(next, streamActive ? streamText : descriptor.activeText)'), true)
  assert.equal(source.includes('function findContinuationTextTarget'), true)
  assert.equal(source.includes('if (appendNew) parent.appendChild(created.clone)'), true)
  assert.equal(source.includes('paintContinuationPlainText'), false)
  assert.equal(source.includes('.dshcl-continuation-suffix'), false)

  const priorInlineEditing = injected.inlineEditing.get()['session-x']
  injected.setInlineEditing('session-x', null)
  snapshot.generation = {
    pending: true, continuation: true, targetMessageId: 'a1', startedAt: 1,
    stream: { text: '', reasoning: false },
  }
  const beforeReasoningTree = assistantActions({ ...common, messageId: 'a1' })
  assert.equal(findAll(beforeReasoningTree, node => node.props?.className === 'dshcl-continue-thinking').length, 0)
  snapshot.generation = { ...snapshot.generation, stream: { text: '', reasoning: true } }
  const thinkingTree = assistantActions({ ...common, messageId: 'a1' })
  assert.equal(findAll(thinkingTree, node => node.props?.className === 'dshcl-continue-thinking').length, 1)
  const thinkingBridge = findAll(thinkingTree, node => typeof node.props?.streamText === 'string')[0]
  assert.equal(thinkingBridge.props.activeText, 'a **bold** reply')
  assert.equal(thinkingBridge.props.streamText, '')
  assert.equal(thinkingBridge.props.streamAppend, false)
  snapshot.generation = {
    ...snapshot.generation,
    stream: { text: ' streamed suffix', reasoning: true },
  }
  const streamingTree = assistantActions({ ...common, messageId: 'a1' })
  assert.equal(findAll(streamingTree, node => node.props?.className === 'dshcl-continue-thinking').length, 0)
  const streamingBridge = findAll(streamingTree, node => typeof node.props?.streamText === 'string')[0]
  assert.equal(streamingBridge.props.activeText, 'a **bold** reply')
  assert.equal(streamingBridge.props.streamText, ' streamed suffix')
  assert.equal(streamingBridge.props.streamAppend, true)
  const originalContent = snapshot.messages.a1.content
  snapshot.messages.a1.content = [
    { type: 'reasoning', text: 'think' },
    { type: 'text', text: 'a **bold** reply' },
  ]
  const extendingTree = assistantActions({ ...common, messageId: 'a1' })
  const extendingBridge = findAll(extendingTree, node => typeof node.props?.streamText === 'string')[0]
  assert.equal(extendingBridge.props.streamText, 'a **bold** reply streamed suffix')
  assert.equal(extendingBridge.props.streamAppend, false)
  snapshot.messages.a1.content = originalContent
  snapshot.generation = null
  injected.setInlineEditing('session-x', priorInlineEditing)



  assert.equal(source.includes('TiptapRuntime.DshCodeBlock.configure({'), true)
  assert.equal(source.includes('dshcl-code-banner'), true)
  assert.equal(source.includes('dshcl-code-language'), true)
  assert.equal(source.includes('dshcl-code-copy'), true)
  assert.equal(source.includes('split(/[ \\t]+/)[0]'), true)
  assert.equal(source.includes('.dshcl-inline-editor .tableWrapper th{'), true)
  assert.equal(source.includes('.tableWrapper td:last-child{padding-right:0}'), true)
  assert.equal(source.includes('TiptapRuntime.TaskList'), true)
  assert.equal(source.includes('TiptapRuntime.Mathematics.configure'), true)
  assert.equal(source.includes('chain.toggleTaskList()'), true)
  assert.equal(source.includes('insertInlineMath({ latex })'), true)
  assert.equal(source.includes('insertBlockMath({ latex })'), true)
  assert.equal(source.includes('editorSetTableColumnAlign(editor, align)'), true)
  assert.equal(source.includes('editorBlocksFromEditorHtml(editor.getHTML())'), true)
  assert.equal(source.includes('onClick: () => removeImage(index)'), true)
  assert.equal(source.includes('const image = editor.state.doc.nodeAt(position)'), true)
  // The editor attaches once and keeps its ordered-block baseline. Switching
  // between visual and source is a document transaction in the same editor,
  // not a remount or a second textarea.
  const inlineEditorStart = source.indexOf('function InlineReplyEditor(')
  const inlineEditorEnd = source.indexOf('function AssistantMessageActions(', inlineEditorStart)
  const inlineEditorSource = source.slice(inlineEditorStart, inlineEditorEnd)
  assert.equal(inlineEditorSource.includes("createElement('textarea')"), false)
  assert.equal(inlineEditorSource.includes('locateEditedMessage('), true)
  assert.equal(inlineEditorSource.includes(
    "Number.isInteger(info?.turn) ? info.turn : undefined, 'assistant'",
  ), true)
  assert.equal(inlineEditorSource.includes('dshcl-inline-source-input'), false)
  assert.equal(inlineEditorSource.includes('sourceImageBlocks'), false)
  assert.equal(inlineEditorSource.includes('TiptapRuntime.DshSourceMarkdown'), true)
  assert.equal(inlineEditorSource.includes('TiptapRuntime.DshFootnotes.configure'), true)
  assert.equal(inlineEditorSource.includes('TiptapRuntime.DshFootnoteReference'), true)
  assert.equal(inlineEditorSource.includes('editorSourceDocFromBlocks(blocks, imageNodes)'), true)
  assert.equal(inlineEditorSource.includes('editorVisualHtmlFromBlocks(blocks, imageNodes)'), true)
  assert.equal(inlineEditorSource.includes('editorDocumentMode(currentEditor.state.doc)'), true)
  assert.equal(inlineEditorSource.includes('dshcl-source-mode'), true)
  assert.equal(inlineEditorSource.includes('handlePaste'), true)
  assert.equal(inlineEditorSource.includes('editor.sourceWithImages'), false)
  assert.equal(inlineEditorSource.includes('scheduleModeNormalization'), true)
  assert.equal(inlineEditorSource.includes(
    "trailingNode: { notAfter: ['dshSourceMarkdown', 'footnotes'] }",
  ), true)
  assert.equal(inlineEditorSource.includes("setMeta('addToHistory', false)"), true)
  assert.equal(inlineEditorSource.includes('if (nextMode !== modeRef.current) updateEditorMode(nextMode)'), false)
  assert.equal(inlineEditorSource.includes('captureInlineScrollState()'), true)
  assert.equal(inlineEditorSource.includes('modeScrollMemoryRef'), true)
  assert.equal(inlineEditorSource.includes('restoreConversationScrollMemory(memory)'), true)
  assert.equal(inlineEditorSource.includes('editorFocusEnd(editor, { scrollIntoView: false })'), true)
  assert.equal(inlineEditorSource.includes('editorPickCursorSentinels'), true)
  assert.equal(inlineEditorSource.includes('editorSelectionDocWithSentinels'), true)
  assert.equal(inlineEditorSource.includes('editorHtmlForDoc'), true)
  assert.equal(inlineEditorSource.includes('editorDocFromHtml'), true)
  assert.equal(inlineEditorSource.includes('editorFindCursorSentinels'), true)
  assert.equal(inlineEditorSource.includes('setTextSelection(cursor)'), true)
  assert.equal(inlineEditorSource.includes('focus(null, { scrollIntoView: false })'), true)
  // Opening the editor hides every sibling of the response MarkdownText root
  // (other MarkdownText blocks and native image-gallery slot output), not
  // just the final text root. Images stay Tiptap nodes in both visual and
  // source mode.
  assert.equal(source.includes('for (const sibling of target.parentElement?.children ?? [])'), true)
  assert.equal(source.includes('dshcl-inline-image-thumb'), false)
  assert.equal(source.includes("mode === 'source' && sourceImageBlocks.length > 0"), false)
  assert.equal(source.includes('.dshcl-inline-editor .ProseMirror,.dshcl-inline-editor .ProseMirror:focus,.dshcl-inline-editor .ProseMirror:focus-visible{outline:none !important}'), true)
  assert.equal(source.includes('.dshcl-inline-live-editor'), false)
  assert.equal(source.includes("'editor.linkText'"), true)
  assert.equal(source.includes("'editor.linkTitle'"), true)
  assert.equal(source.includes("updateInputRequest('title', event.target.value)"), false)
  assert.equal(source.includes('.setLink({ href: url, title }).run()'), true)
  assert.equal((source.match(/TiptapRuntime\.TaskItem\.configure\(\{ nested: true \}\)/g) ?? []).length, 2)
  assert.equal(source.includes("key: 'split-paragraph'"), true)
  assert.equal(source.includes('runRich(chain => chain.splitBlock())'), true)
  const actionStart = source.indexOf('const actionTools =')
  const actionEnd = source.indexOf('const tableTools =', actionStart)
  assert.ok(actionStart >= 0 && actionEnd > actionStart)
  assert.equal(source.slice(actionStart, actionEnd).includes("key: 'split-paragraph'"), false)
  assert.equal((source.match(/key: 'split-paragraph'/g) ?? []).length, 1)
  assert.equal(source.includes("marks: [{ type: 'link', attrs: { href: url, title } }]"), true)
  assert.equal(source.includes('removeLinkRequest'), false)
  assert.equal(findAll(editorTree, node => node.props?.['aria-label'] === 'editor.blockGroup'
    && node.props?.role === 'group').length, 1)
  assert.equal(findAll(editorTree, node => node.type === 'select' || node.type === 'option').length, 0)
  assert.equal(source.includes('hideSiblingsAlongPath'), false)
  assert.equal(source.includes("sibling.style.display = 'none'"), true)
  assert.equal(source.includes("row.style.height = 'auto'"), false)
  assert.equal(source.includes("className: 'dshcl-inline-shell dshcl-inline-dock'"), true)
  assert.equal(source.includes('.dshcl-inline-shell.dshcl-inline-dock{'), true)
  assert.equal(source.includes("id: 'chatlike-inline-editor'"), true)
  assert.equal(source.includes('function InlineReplyEditorDock(props)'), true)
  assert.equal(source.includes('bindingObserver'), true)
  assert.equal(source.includes('window.prompt'), false)
  assert.equal(source.includes('editor.commands.exitCode()'), true)
  assert.equal(source.includes('injectCSS: false'), true)
  assert.equal(source.includes('new TiptapRuntime.Editor'), true)
  assert.equal(source.includes('editorHtmlToMarkdown(editor.getHTML())'), true)
  assert.equal(source.includes('let nativeMarkdownClass ='), true)
  assert.equal(source.includes('editor.view.dom.classList.add(name)'), true)
  assert.equal(source.includes("root.className = nativeMarkdownClass === ''"), true)
  assert.equal(source.includes('markdownToEditorHtml(block.text, undefined, {'), true)
  assert.equal(source.includes('disableFootnotes: true'), true)
  assert.equal(source.includes('disableFootnotes,'), true)
  assert.equal(source.includes('markdownToEditorHtml(initialText, undefined, { rawUnsupported: true })'), true)
  assert.equal(source.includes('markdownToEditorHtml(candidate, undefined, { rawUnsupported: true })'), false)
  assert.equal(source.includes('markdownToEditorHtml(draftRef.current, undefined, { rawUnsupported: true })'), true)
  assert.equal(source.includes('TiptapRuntime.DshRawMarkdown'), true)
  assert.equal((source.match(/TiptapRuntime\.DshCodeHighlight/g) ?? []).length, 2)
  assert.equal((source.match(/TiptapRuntime\.DshRawMarkdown/g) ?? []).length, 2)
  assert.equal((source.match(/TiptapRuntime\.DshFootnoteBackrefs/g) ?? []).length, 2)
  assert.equal((source.match(/TiptapRuntime\.DshFootnoteEditing/g) ?? []).length, 1)
  assert.equal((source.match(/TiptapRuntime\.DshSourceMarkdown/g) ?? []).length, 1)
  assert.equal(source.includes('dshRawMarkdown'), true)
  assert.equal((source.match(/\/\* dsh-chatlike tiptap runtime begin \*\//g) ?? []).length, 1)
  assert.equal((source.match(/\/\* dsh-chatlike tiptap runtime end \*\//g) ?? []).length, 1)
  assert.equal(source.includes('.dshcl-inline-editor .dshcl-raw-markdown{'), true)

  // Unsupported Markdown stays in visual mode; it no longer forces source
  // mode. Images remain regular Tiptap image nodes.
  const originalA1Content = snapshot.messages.a1.content
  snapshot.messages.a1.content = [
    { type: 'text', text: '![image](https://example.com/a.png)' },
    { type: 'image', attachment: { attachmentId: 'reply-image-1', name: 'diagram.png' } },
  ]
  snapshot.messages.a1.imageTexts = ['diagram mapping']
  const rawEditorTree = inlineDock({
    ...common,
    messageId: 'a1',
    getUiConversation: () => ({ peekImageUrl: () => 'data:image/png;base64,AA==' }),
  })
  assert.equal(findAll(rawEditorTree, node => node.type === 'button'
    && node.children?.[0] === 'editor.source').length, 1)
  assert.equal(findAll(rawEditorTree, node => node.type?.name === 'HoverTip'
    && node.props?.label === 'editor.source').length, 0)
  assert.equal(findAll(rawEditorTree, node => node.props?.title !== undefined).length, 0)
  assert.equal(findAll(rawEditorTree, node => String(node.props?.className ?? '').split(' ').includes('dshcl-inline-source-images')).length, 0)
  snapshot.messages.a1.content = originalA1Content
  delete snapshot.messages.a1.imageTexts

  const userTree = userActions({ ...common, messageId: 'u1' })
  assert.equal(findAll(userTree, node => node.props?.label === 'action.edit')[0].props.disabled, true)
})

test('share snapshot keeps visible reply text and images but skips reasoning and tool calls', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const share = loaded.factory(() => reactStub()).__chatlikeShare.shareAnswerFromMessage
  const seen = []
  const rich = share({
    text: '**bold**\n\n## next',
    content: [
      { type: 'reasoning', text: 'hidden reasoning' },
      { type: 'text', text: '**bold**' },
      { type: 'image', attachment: { attachmentId: 'img-1', name: 'chart.png', width: 320, height: 200 } },
      { type: 'text', text: '## next' },
      { type: 'tool-call', name: 'never-share-this-tool' },
    ],
  }, {
    peekImageUrl(sessionId, attachment) {
      seen.push([sessionId, attachment.attachmentId])
      return 'data:image/png;base64,AA=='
    },
  }, 'session-x')
  assert.equal(rich.plainText, null)
  assert.equal(rich.html.includes('<strong>bold</strong>'), true)
  assert.equal(rich.html.includes('<h2>next</h2>'), true)
  assert.equal(rich.html.includes('data-dshcl-attachment-id="img-1"'), true)
  assert.equal(rich.html.includes('src="data:image/png;base64,AA=="'), true)
  assert.equal(rich.html.includes('hidden reasoning'), false)
  assert.equal(rich.html.includes('never-share-this-tool'), false)
  assert.deepEqual(seen, [['session-x', 'img-1']])
  assert.equal(rich.images.length, 1)

  const fallback = share({ text: '![image](https://example.com/a.png)', content: null }, undefined, 'session-x')
  assert.equal(fallback.html, '')
  assert.equal(fallback.plainText, '![image](https://example.com/a.png)')
})

test('share prompt snapshot keeps image previews and native-like file metadata', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeShare
  const seen = []
  const attachments = helpers.shareQuestionAttachments([
    { type: 'text', text: 'text is rendered separately' },
    { type: 'image', attachment: { attachmentId: 'shot', name: 'screen.png', width: 1270, height: 694 } },
    { type: 'file', attachment: { attachmentId: 'doc', name: 'report.pdf', bytes: 1536 } },
    { type: 'unknown' },
  ], {
    peekImageUrl(sessionId, attachment) {
      seen.push([sessionId, attachment.attachmentId])
      return 'blob:share-shot'
    },
  }, 'session-x')
  assert.deepEqual(seen, [['session-x', 'shot']])
  assert.equal(attachments.length, 2)
  assert.equal(attachments[0].type, 'image')
  assert.equal(attachments[0].src, 'blob:share-shot')
  assert.equal(attachments[1].type, 'file')
  assert.equal(attachments[1].attachment.name, 'report.pdf')
  assert.equal(helpers.shareFileMeta(attachments[1].attachment), 'PDF 1.5KB')
  assert.equal(helpers.shareFileMeta({ name: 'plain', bytes: 12 }), '12B')
  assert.equal(helpers.shareImagePosition({ width: 100, height: 1000 }), 'center top')
  assert.equal(helpers.shareImagePosition({ width: 1000, height: 100 }), 'left center')
})

test('share turn details read native model, duration, steps and turn counters', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeShare
  const snapshot = {
    timeline: {
      turns: new Map([[3, {
        start: { time: 1000 },
        end: { time: 64000 },
        steps: [{}, {}, {}],
      }]]),
    },
    nodes: {
      get(key) {
        return key === 'assistant-node'
          ? { data: { finalNode: { providerMetadata: { provider: 'deepseek', model: 'deepseek-chat' } } } }
          : undefined
      },
      values() {
        return [
          { kind: 'turn-process', data: { turn: 3, toolCallCount: 2, subagentCount: 1 } },
          { kind: 'turn-tail', data: { turn: 3, tokenUsage: { totalTokens: 1234 } } },
          { kind: 'turn-process', data: { turn: 4, toolCallCount: 99, subagentCount: 99 } },
        ]
      },
    },
  }
  assert.deepEqual(JSON.parse(JSON.stringify(helpers.shareTurnDetailsFromChat(snapshot, 'assistant-node', 3))), {
    model: 'deepseek-chat',
    provider: 'deepseek',
    durationMs: 63000,
    steps: 3,
    toolCalls: 2,
    subagents: 1,
    tokens: 1234,
  })
  assert.equal(helpers.shareTurnDetailsFromChat(snapshot, 'assistant-node', 5), undefined)
  assert.equal(helpers.shareTurnDetailsFromChat(undefined, 'assistant-node', 3), undefined)
})

test('share message helpers expose one-line previews, question and detail availability', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeShare
  assert.equal(helpers.shareableMessage({ text: 'reply' }), true)
  assert.equal(helpers.shareableMessage({ text: '  ', content: [] }), false)
  assert.equal(helpers.shareableMessage({ text: '', content: [{ type: 'image', attachment: {} }] }), true)
  assert.equal(helpers.shareMessagePreview({ text: 'line one\n\nline two' }), 'line one line two')
  assert.equal(helpers.shareMessageHasQuestion({ question: 'q' }), true)
  assert.equal(helpers.shareMessageHasQuestion({ questionAttachments: [{ type: 'image' }] }), true)
  assert.equal(helpers.shareMessageHasQuestion({ question: '   ', questionAttachments: [] }), false)
  const details = {
    model: 'm', provider: 'p', durationMs: 2000, steps: 2,
    toolCalls: 1, subagents: 0, tokens: 1234,
  }
  assert.equal(helpers.shareMessageTurnDetails({ turnDetails: details }), details)
  assert.equal(helpers.shareMessageTurnDetails({}), undefined)
  assert.deepEqual(Array.from(helpers.shareTurnDetailParts(details, key => key)), [
    'share.turnModel',
    'share.turnDuration',
    'share.turnSteps',
    'share.turnToolCalls',
    'share.turnTokens',
  ])
  assert.deepEqual(Array.from(helpers.shareTurnDetailParts(undefined, key => key)), [])
  assert.deepEqual(
    JSON.parse(JSON.stringify(helpers.shareTurnDetailsWithUsage({ model: 'm' }, { totalTokens: 50 }))),
    { model: 'm', tokens: 50 },
  )
  assert.equal(helpers.shareTurnDetailsWithUsage(undefined, { totalTokens: 0 }), undefined)

  const history = helpers.shareHistoryMessages([{
    shareId: 'history:r1:r1:p1:a1',
    turn: 7,
    question: 'old question',
    questionAttachments: [{ type: 'image', attachment: { attachmentId: 'q1', name: 'question.png' } }],
    answerText: 'old answer',
    answerContent: [
      { type: 'text', text: '**old answer**' },
      { type: 'image', attachment: { attachmentId: 'a1', name: 'answer.png' } },
    ],
    answerMessageId: 'm-old',
    usage: { totalTokens: 15 },
    unfinished: false,
  }, {
    shareId: 'history:empty',
    turn: 8,
    answerText: '  ',
    answerContent: [],
  }], {
    ui: {
      peekImageUrl(sessionId, attachment) {
        return `blob:${sessionId}:${attachment.attachmentId}`
      },
    },
    sessionId: 'session-x',
    hiddenTurns: [],
  })
  assert.equal(history.length, 1)
  assert.equal(history[0].messageId, 'history:r1:r1:p1:a1')
  assert.equal(history[0].question, 'old question')
  assert.equal(history[0].questionAttachments[0].src, 'blob:session-x:q1')
  assert.equal(history[0].preview, 'old answer')
  assert.equal(history[0].html.includes('<strong>old answer</strong>'), true)
  assert.equal(history[0].images.length, 1)
  assert.equal(history[0].rawText, 'old answer')
  assert.equal(history[0].turnDetails.tokens, 15)
})

test('message sharing loads detached history fragments through the tree endpoint', () => {
  const start = source.indexOf('const startShare = async () => {')
  const end = source.indexOf('const toggleHidden =', start)
  assert.ok(start > 0 && end > start)
  const block = source.slice(start, end)
  assert.ok(block.includes("requestJson('/tree'"))
  assert.ok(block.includes('share: true'))
  assert.ok(block.includes('historicalShareMessages'))
  assert.ok(block.includes('shareHistoryMessages(historicalEntries'))
  assert.ok(source.includes('shareHistoryMessages,'))
  const serverSource = fs.readFileSync(path.join(here, '..', 'index.js'), 'utf8')
  assert.ok(serverSource.includes('historicalShareMessages(records, activeMessageIds)'))
  assert.ok(serverSource.includes('body.share === true'))
})

test('share dialog multi-selects current-branch messages and applies options to every selected reply', async () => {
  let loaded
  const states = []
  const refs = []
  let hookIndex = 0
  let tree
  let rootProps
  let scheduled = false
  let ShareDialog
  const render = () => {
    hookIndex = 0
    tree = ShareDialog(rootProps)
  }
  const scheduleRender = () => {
    if (scheduled) return
    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      render()
    })
  }
  const react = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) { return { type, props: props ?? {}, children } },
    useState(initial) {
      const index = hookIndex++
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial
      return [states[index], (value) => {
        const next = typeof value === 'function' ? value(states[index]) : value
        if (Object.is(next, states[index])) return
        states[index] = next
        scheduleRender()
      }]
    },
    useEffect() { hookIndex += 1 },
    useRef(initial) {
      const index = hookIndex++
      if (!(index in refs)) refs[index] = { current: initial }
      return refs[index]
    },
  }
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => react).__chatlikeShare
  ShareDialog = helpers.ShareDialog
  const flush = () => new Promise(resolve => setImmediate(resolve))
  const findNode = (node, predicate) => {
    if (node === null || node === undefined || typeof node !== 'object') return undefined
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = findNode(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (predicate(node)) return node
    return node.children === undefined ? undefined : findNode(node.children, predicate)
  }
  const findNodes = (node, predicate) => {
    if (node === null || node === undefined || typeof node !== 'object') return []
    if (Array.isArray(node)) return node.flatMap(child => findNodes(child, predicate))
    return [...(predicate(node) ? [node] : []), ...findNodes(node.children, predicate)]
  }
  const visibleText = (node) => {
    if (typeof node === 'string') return [node]
    if (node === null || node === undefined || typeof node !== 'object') return []
    if (Array.isArray(node)) return node.flatMap(visibleText)
    return node.children === undefined ? [] : visibleText(node.children)
  }
  const message = (messageId, turn, label, answer, question) => ({
    messageId,
    turn,
    preview: label,
    question,
    questionAttachments: [],
    nativeAnswerHtml: `<p>${answer}</p>`,
    html: `<p>${answer}</p>`,
    plainText: null,
    rawText: answer,
    images: [],
    unfinished: false,
    turnDetails: { model: 'm', provider: 'p', steps: 1, durationMs: 1000 },
  })
  rootProps = {
    active: {
      messageId: 'a2',
      conversationTitle: '',
      resolveImageUrl: undefined,
      shareMessages: [
        message('a1', 1, 'first reply', 'first answer', 'first prompt'),
        message('a2', 2, 'second reply', 'second answer', 'second prompt'),
      ],
    },
    close() {},
    t: key => key,
    onPreviewReady() {},
  }
  render()
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-answer').length, 1)
  const toggle = findNode(tree, node =>
    node.props?.className === 'dshcl-share-multiselect-toggle')
  assert.ok(toggle)
  toggle.props.onClick()
  await flush()
  const pickerNow = () => findNode(tree, node => node.props?.className === 'dshcl-share-picker')
  const optionFor = (preview) => findNodes(pickerNow(), node =>
    node.type === 'label' && node.props?.className === 'dshcl-share-message-option')
    .find(node => visibleText(node).includes(preview))
  const secondRow = optionFor('second reply')
  const firstRow = optionFor('first reply')
  assert.ok(firstRow)
  assert.ok(secondRow)
  assert.notEqual(pickerNow().props.ref, undefined)
  assert.equal(firstRow.props['data-share-message-id'], 'a1')
  assert.equal(secondRow.props['data-share-message-id'], 'a2')
  assert.notEqual(findNode(secondRow, node => node.type === 'input').props.disabled, true)
  assert.notEqual(findNode(firstRow, node => node.type === 'input').props.disabled, true)

  findNode(optionFor('first reply'), node => node.type === 'input').props.onChange({ target: { checked: true } })
  await flush()
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-message').length, 2)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-question').length, 2)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-answer').length, 2)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-turn-details').length, 2)

  const optionLabel = findNodes(tree, node =>
    node.type === 'label' && node.props?.className === 'dshcl-share-option')
    .find(node => visibleText(node).includes('share.includeQuestion'))
  assert.ok(optionLabel)
  findNode(optionLabel, node => node.type === 'input').props.onChange({ target: { checked: false } })
  await flush()
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-message').length, 2)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-question').length, 0)

  findNode(optionFor('second reply'), node => node.type === 'input').props.onChange({ target: { checked: false } })
  await flush()
  findNode(optionFor('first reply'), node => node.type === 'input').props.onChange({ target: { checked: false } })
  await flush()
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-message').length, 0)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-card').length, 0)
  assert.equal(findNode(tree, node => node.props?.className === 'dshcl-share-loading'), undefined)
  assert.equal(findNode(tree, node =>
    node.type === 'button' && String(node.props?.className ?? '').includes('dshcl-btn-primary')).props.disabled, true)

  findNode(optionFor('first reply'), node => node.type === 'input').props.onChange({ target: { checked: true } })
  await flush()
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-card').length, 1)
  assert.equal(findNodes(tree, node => node.props?.className === 'dshcl-share-answer').length, 1)
})

test('share message picker scrolls the opened list to the current message checkbox', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helper = loaded.factory(() => reactStub()).__chatlikeShare
    .scrollShareMessageOptionIntoView
  assert.equal(typeof helper, 'function')
  const makePicker = (rowTops, { clientHeight = 132, scrollHeight = 600, scrollTop = 0 } = {}) => {
    const rows = Object.entries(rowTops).map(([id, top]) => ({
      getAttribute(name) { return name === 'data-share-message-id' ? id : null },
      getBoundingClientRect() {
        return { top: 50 + top - picker.scrollTop, height: 22 }
      },
    }))
    const picker = {
      clientHeight,
      scrollHeight,
      scrollTop,
      getBoundingClientRect() { return { top: 50 } },
      querySelectorAll() { return rows },
    }
    return picker
  }
  const picker = makePicker({ a1: 0, a2: 180, a3: 360, a4: 540 })
  assert.equal(helper(picker, 'a2'), true)
  assert.equal(picker.scrollTop, 125,
    'the message being shared is centered in the opened picker')
  picker.scrollTop = 300
  assert.equal(helper(picker, 'a1'), true)
  assert.equal(picker.scrollTop, 0, 'a target near the start clamps to the top')
  picker.scrollTop = 0
  assert.equal(helper(picker, 'a4'), true)
  assert.equal(picker.scrollTop, 468, 'a target near the end clamps to the bottom')
  const beforeMissing = picker.scrollTop
  assert.equal(helper(picker, 'missing'), false)
  assert.equal(picker.scrollTop, beforeMissing, 'an unknown message leaves the picker alone')
})

test('chat node lookup excludes hidden-turn replay duplicates and prefers the visible copy', () => {
  let loaded
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeEditor
  const staleAssistant = {
    kind: 'assistant-step', key: 'stale-assistant', visibility: 'visible', anchorSeq: 90,
    location: { turn: { turn: 55 } },
    data: { finalNode: { messageId: 'same-assistant' } },
  }
  const visibleAssistant = {
    kind: 'assistant-step', key: 'visible-assistant', visibility: 'visible', anchorSeq: 40,
    location: { turn: { turn: 60 } },
    data: { finalNode: { messageId: 'same-assistant' } },
  }
  const hiddenVisibilityAssistant = {
    kind: 'assistant-step', key: 'hidden-visibility-assistant', visibility: 'hidden', anchorSeq: 100,
    location: { turn: { turn: 60 } },
    data: { finalNode: { messageId: 'same-assistant' } },
  }
  const staleUser = {
    kind: 'user', key: 'stale-user', visibility: 'visible', anchorSeq: 80,
    location: { turn: { turn: 55 } },
    data: { messageId: 'same-user' },
  }
  const visibleUser = {
    kind: 'user', key: 'visible-user', visibility: 'visible', anchorSeq: 30,
    location: { turn: { turn: 60 } },
    data: { messageId: 'same-user' },
  }
  const other = {
    kind: 'assistant-step', key: 'other', visibility: 'visible', anchorSeq: 100,
    data: { finalNode: { messageId: 'other-message' } },
  }
  let nodeReads = 0
  const snapshot = {
    nodes: {
      values: () => {
        nodeReads += 1
        return [staleAssistant, staleUser, visibleAssistant, hiddenVisibilityAssistant, visibleUser, other]
      },
    },
  }
  assert.equal(helpers.findChatNodeKey(snapshot, 'assistant', 'same-assistant', [55]), 'visible-assistant')
  assert.equal(helpers.findChatNodeKey(snapshot, 'user', 'same-user', [55]), 'visible-user')
  assert.equal(helpers.findChatNodeKey(snapshot, 'assistant', 'same-assistant', [55, 60]), undefined)
  assert.equal(helpers.findChatNodeKey(snapshot, 'assistant', 'missing'), undefined)
  assert.equal(helpers.findChatUserNode(snapshot, 'same-user', [55]).key, 'visible-user')
  assert.equal(helpers.findChatNodeKey(snapshot, 'assistant', undefined), undefined)
  assert.equal(helpers.findChatUserNode(snapshot, undefined), undefined)
  assert.equal(nodeReads, 1, 'missing message ids do not build or scan the chat node lookup')
})

test('the inline editor finds an interrupted assistant body without a settled text source', () => {
  let loaded
  const target = {
    closest() {
      return null
    },
    getAttribute() {
      return null
    },
  }
  const row = {
    getAttribute(name) {
      if (name === 'data-chat-node-key') return 'assistant-a3'
      return null
    },
    querySelectorAll(selector) {
      if (selector.includes('data-text-interaction-source')) return []
      if (selector.includes('class*="markdown"')) return [target]
      return []
    },
  }
  const root = {
    getAttribute(name) {
      if (name === 'data-conversation-session') return 'session-x'
      return null
    },
    querySelectorAll(selector) {
      if (selector === '[data-chat-node-key]') return [row]
      return []
    },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      visibilityState: 'visible',
      body: { nodeType: 1 },
      documentElement: { style: {}, setAttribute() {}, removeAttribute() {} },
      querySelectorAll(selector) {
        return selector === '[data-conversation-session]' ? [root] : []
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const helpers = loaded.factory(() => reactStub()).__chatlikeEditor
  assert.equal(helpers.findInlineReplyTarget('session-x', 'assistant-a3'), target)
})

test('the input-dock inline editor owns the reply editor and rebinds after view unmounts', () => {
  assert.equal((source.match(/h\(InlineReplyEditor,/g) ?? []).length, 1)
  assert.equal(source.includes('if (inlineActive !== undefined && inlineActive.messageId === messageId)'), false)
  const start = source.indexOf('const rebindTarget = () => {')
  const end = source.indexOf('const scheduleRebind = () => {', start)
  assert.ok(start > 0 && end > start)
  const rebind = source.slice(start, end)
  assert.ok(rebind.includes('findInlineReplyTarget(sessionId, nodeKey)'))
  assert.ok(rebind.includes("target.setAttribute('data-dshcl-inline-hidden', '1')"))
  assert.ok(rebind.includes('target.parentNode.insertBefore(root, target)'))
  assert.ok(source.includes('bindingObserver.observe(conversation, { childList: true, subtree: true })'))
  const resizeStart = source.indexOf("if (typeof ResizeObserver === 'function')", source.indexOf('const placeEditorAboveComposer'))
  const resizeEnd = source.indexOf('const rebindTarget = () => {', resizeStart)
  assert.ok(resizeStart > 0 && resizeEnd > resizeStart)
  const resize = source.slice(resizeStart, resizeEnd)
  assert.ok(resize.includes('const shell = shellRef.current'))
  assert.ok(resize.includes('const watched = [root, shell,'))
})

test('streaming text fades only new chunks and leaves text heights untouched', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const createStreamingTextAnimation = plugin.__chatlikeEditor.createStreamingTextAnimation

  let documentRef = null
  const matchesSimple = (element, selector) => {
    for (const raw of selector.split(',')) {
      const part = raw.trim()
      if (part === '') continue
      if (part.startsWith('[')) {
        const attribute = /^\[([^\]=*]+)(\*)?(?:="([^"]*)")?\]$/.exec(part)
        if (attribute === null) continue
        const value = element.getAttribute(attribute[1])
        if (attribute[2] === '*') {
          if (typeof value === 'string' && value.includes(attribute[3] ?? '')) return true
        } else if (attribute[3] === undefined) {
          if (element.hasAttribute(attribute[1])) return true
        } else if (value === attribute[3]) return true
        continue
      }
      if (element.tagName.toLowerCase() === part.toLowerCase()) return true
    }
    return false
  }

  class FakeNode {
    constructor(nodeType) {
      this.nodeType = nodeType
      this.parentNode = null
      this.childNodes = []
    }
    get parentElement() {
      return this.parentNode !== null && this.parentNode.nodeType === 1 ? this.parentNode : null
    }
    get isConnected() {
      for (let node = this; node !== null; node = node.parentNode) {
        if (node === documentRef.body) return true
      }
      return false
    }
    remove() {
      const parent = this.parentNode
      if (parent === null) return
      parent.childNodes.splice(parent.childNodes.indexOf(this), 1)
      this.parentNode = null
    }
  }
  class FakeText extends FakeNode {
    constructor(data) {
      super(3)
      this.data = data
    }
  }
  class FakeElement extends FakeNode {
    constructor(tagName) {
      super(1)
      this.tagName = tagName.toUpperCase()
      this.attributes = new Map()
      this.style = {
        height: '', minHeight: '', maxHeight: '',
        transition: '', overflow: '', overflowX: '', overflowY: '', clipPath: '',
        setProperty(name, value) { this[name] = String(value) },
        getPropertyValue(name) { return Object.hasOwn(this, name) ? String(this[name]) : '' },
        removeProperty(name) { delete this[name] },
      }
      this.computed = {
        color: 'rgb(17, 17, 17)', boxSizing: 'content-box',
        paddingTop: '0px', paddingBottom: '0px',
        borderTopWidth: '0px', borderBottomWidth: '0px',
        display: 'block', visibility: 'visible',
        overflowX: 'visible', overflowY: 'visible',
        clipPath: 'none',
      }
      this.rect = { width: 300, height: 24 }
      this.scrollHeightValue = null
      this.clientHeightValue = 500
      this._scrollTop = 0
      this.sheet = null
    }
    get scrollHeight() {
      return this.scrollHeightValue ?? this.rect.height
    }
    get clientHeight() {
      return this.clientHeightValue
    }
    get scrollTop() {
      return this._scrollTop
    }
    set scrollTop(value) {
      const next = Number(value)
      if (!Number.isFinite(next)) return
      this._scrollTop = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, next))
    }
    scrollTo(options) {
      const raw = typeof options === 'number' ? options : options?.top
      const next = Number(raw)
      if (!Number.isFinite(next)) return
      this._scrollTop = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, next))
    }
    append(...nodes) {
      for (const node of nodes) {
        if (node.parentNode !== null) node.remove()
        node.parentNode = this
        this.childNodes.push(node)
      }
    }
    addEventListener() {}
    removeEventListener() {}
    getAttribute(name) {
      return this.attributes.has(name) ? this.attributes.get(name) : null
    }
    setAttribute(name, value) {
      this.attributes.set(name, String(value))
    }
    removeAttribute(name) {
      this.attributes.delete(name)
    }
    hasAttribute(name) {
      return this.attributes.has(name)
    }
    matches(selector) {
      return matchesSimple(this, selector)
    }
    closest(selector) {
      for (let node = this; node !== null; node = node.parentNode) {
        if (node.nodeType === 1 && matchesSimple(node, selector)) return node
      }
      return null
    }
    querySelectorAll(selector) {
      const found = []
      const visit = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType !== 1) continue
          if (matchesSimple(child, selector)) found.push(child)
          visit(child)
        }
      }
      visit(this)
      return found
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null
    }
    getBoundingClientRect() {
      return { width: this.rect.width, height: this.rect.height }
    }
  }
  class FakeStyleElement extends FakeElement {
    constructor() {
      super('style')
      this.sheet = {
        cssRules: [],
        insertRule(text, index) {
          const rule = { cssText: text, style: { color: 'transparent' } }
          this.cssRules.splice(index, 0, rule)
          return index
        },
      }
    }
  }
  class FakeHighlight {
    constructor() {
      this.ranges = new Set()
    }
    get size() {
      return this.ranges.size
    }
    add(range) {
      this.ranges.add(range)
    }
    delete(range) {
      this.ranges.delete(range)
    }
    clear() {
      this.ranges.clear()
    }
  }
  class FakeMutationObserver {
    constructor(callback) {
      this.callback = callback
      this.target = null
      this.disconnected = false
      observers.push(this)
    }
    observe(target, options) {
      this.target = target
      this.options = options
    }
    disconnect() {
      this.disconnected = true
    }
  }

  const body = new FakeElement('body')
  const head = new FakeElement('head')
  documentRef = {
    head,
    body,
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll(selector) {
      const found = []
      const visit = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType !== 1) continue
          if (matchesSimple(child, selector)) found.push(child)
          visit(child)
        }
      }
      visit(body)
      return found
    },
    createElement(tagName) {
      return tagName === 'style' ? new FakeStyleElement() : new FakeElement(tagName)
    },
    createTreeWalker(root) {
      const nodes = []
      const visit = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType === 3) nodes.push(child)
          else if (child.nodeType === 1) visit(child)
        }
      }
      visit(root)
      let index = 0
      return {
        nextNode() {
          if (index >= nodes.length) return null
          const node = nodes[index]
          index += 1
          return node
        },
      }
    },
    createRange() {
      return {
        startContainer: null,
        startOffset: 0,
        endContainer: null,
        endOffset: 0,
        setStart(node, offset) {
          this.startContainer = node
          this.startOffset = offset
        },
        setEnd(node, offset) {
          this.endContainer = node
          this.endOffset = offset
        },
        get collapsed() {
          return this.startContainer === this.endContainer
            && this.startOffset === this.endOffset
        },
        toString() {
          return this.startContainer === this.endContainer
            && this.startContainer !== null && this.startContainer.nodeType === 3
            ? this.startContainer.data.slice(this.startOffset, this.endOffset)
            : ''
        },
      }
    },
  }
  const registry = new Map()
  const observers = []
  const frames = new Map()
  const timers = new Map()
  let frameId = 0
  let timerId = 0
  let currentTime = 1000
  const window = {
    Element: FakeElement,
    CSS: { highlights: registry },
    Highlight: FakeHighlight,
    MutationObserver: FakeMutationObserver,
    getComputedStyle(element) { return element.computed },
    performance: { now: () => currentTime },
    matchMedia() {
      return { matches: false, addEventListener() {}, removeEventListener() {} }
    },
    requestAnimationFrame(callback) {
      frameId += 1
      frames.set(frameId, callback)
      return frameId
    },
    cancelAnimationFrame(id) {
      frames.delete(id)
    },
    setTimeout(callback) {
      timerId += 1
      timers.set(timerId, callback)
      return timerId
    },
    clearTimeout(id) {
      timers.delete(id)
    },
    addEventListener() {},
    removeEventListener() {},
  }
  const runFrame = (at) => {
    currentTime = at
    const callbacks = [...frames.values()]
    frames.clear()
    for (const callback of callbacks) callback(at)
  }
  const runTimers = () => {
    const callbacks = [...timers.values()]
    timers.clear()
    for (const callback of callbacks) callback()
  }
  let preferencesValue = { streamAnimation: true }
  let preferenceListener = null
  const preferences = {
    get: () => preferencesValue,
    subscribe(listener) {
      preferenceListener = listener
      return () => { preferenceListener = null }
    },
  }

  const root = new FakeElement('div')
  root.setAttribute('data-streaming', 'true')
  const markdown = new FakeElement('div')
  markdown.setAttribute('class', 'GRA1Wq_markdown')
  const paragraph = new FakeElement('p')
  paragraph.append(new FakeText('Hello'))
  markdown.append(paragraph)
  root.append(markdown)
  body.append(root)

  const engine = createStreamingTextAnimation(documentRef, window, preferences)
  assert.notEqual(engine, null)
  const activeEntries = () => [...registry.entries()]
    .filter(([, highlight]) => highlight.size > 0)
  const activeTexts = () => [...registry.values()]
    .flatMap(highlight => Array.from(highlight.ranges, range => range.toString()))
  const collapseRangesFor = (node) => {
    for (const highlight of registry.values()) {
      for (const range of highlight.ranges) {
        if (range.startContainer === node || range.endContainer === node) {
          range.setStart(node, 0)
          range.setEnd(node, 0)
        }
      }
    }
  }
  const styleElement = head.childNodes.find(node => node.tagName === 'STYLE')
  assert.ok(styleElement)
  assert.equal((styleElement.textContent.match(/::highlight\(/g) ?? []).length, 32)
  assert.equal(styleElement.textContent.includes('--dshcl-stream-base'), true)
  assert.equal(registry.size, 32)
  assert.equal(activeEntries().length, 0, 'existing streamed text is not replayed')
  assert.equal(paragraph.style.height, '')
  assert.equal(paragraph.style.transition, '')
  assert.equal(paragraph.style.clipPath, '')
  assert.equal(paragraph.style.getPropertyValue('--dshcl-stream-base'), '')
  assert.equal(observers.length, 1)
  assert.ok(observers[0].options.attributeFilter.includes('hidden'))
  assert.ok(observers[0].options.attributeFilter.includes('data-dshcl-hidden'))
  assert.ok(observers[0].options.attributeFilter.includes('data-dshcl-streaming'))

  paragraph.rect.height = 48
  const added = new FakeText(' world')
  paragraph.append(added)
  observers[0].callback([{
    type: 'childList', target: paragraph, addedNodes: [added], removedNodes: [],
  }])

  const firstActive = activeEntries()
  assert.equal(firstActive.length, 1)
  assert.match(firstActive[0][0], /-0$/)
  assert.deepEqual(Array.from(firstActive[0][1].ranges, range => range.toString()), [' world'])
  assert.equal(paragraph.style.getPropertyValue('--dshcl-stream-base'), 'rgb(17, 17, 17)')
  assert.equal(paragraph.style.height, '')
  assert.equal(paragraph.style.transition, '')
  assert.equal(paragraph.style.clipPath, '')
  assert.equal(paragraph.style.overflow, '')

  runFrame(1400)
  const midActive = activeEntries()
  assert.equal(midActive.length, 1)
  assert.match(midActive[0][0], /-18$/)
  assert.deepEqual(Array.from(midActive[0][1].ranges, range => range.toString()), [' world'])
  runFrame(1700)
  assert.equal(activeEntries().length, 0, 'the fade ends after 700ms')
  assert.equal(paragraph.style.getPropertyValue('--dshcl-stream-base'), '')
  assert.equal(paragraph.style.height, '')
  assert.equal(paragraph.style.transition, '')
  assert.equal(paragraph.style.overflow, '')
  assert.equal(paragraph.style.clipPath, '')

  const lateRoot = new FakeElement('div')
  lateRoot.setAttribute('data-streaming', 'true')
  const lateMarkdown = new FakeElement('div')
  lateMarkdown.setAttribute('class', 'GRA1Wq_markdown')
  const lateParagraph = new FakeElement('p')
  lateParagraph.append(new FakeText('Root inserted mid-stream.'))
  lateMarkdown.append(lateParagraph)
  lateRoot.append(lateMarkdown)
  const lateFlow = new FakeElement('div')
  lateFlow.setAttribute('data-chat-flow-kind', 'assistant-step')
  lateFlow.append(lateRoot)
  body.append(lateFlow)
  observers[0].callback([{
    type: 'childList', target: body, addedNodes: [lateFlow], removedNodes: [],
  }])
  assert.equal(activeEntries().length, 0, 'a new streaming root starts from its current text')

  const lateAdded = new FakeText(' Next chunk.')
  lateParagraph.append(lateAdded)
  observers[0].callback([{
    type: 'childList', target: lateParagraph, addedNodes: [lateAdded], removedNodes: [],
  }])
  assert.equal(activeEntries().length, 1)
  assert.deepEqual(
    Array.from(activeEntries()[0][1].ranges, range => range.toString()),
    [' Next chunk.'],
  )

  const spawned = new FakeElement('p')
  spawned.append(new FakeText('New paragraph.'))
  markdown.append(spawned)
  observers[0].callback([{
    type: 'childList', target: markdown, addedNodes: [spawned], removedNodes: [],
  }])
  assert.equal(spawned.style.height, '')
  assert.equal(spawned.style.transition, '')
  assert.equal(spawned.style.clipPath, '')
  assert.ok([...activeEntries().flatMap(([, highlight]) => Array.from(highlight.ranges))]
    .some(range => range.toString() === 'New paragraph.'))

  const liveRoot = new FakeElement('div')
  liveRoot.setAttribute('data-streaming', 'true')
  const liveMarkdown = new FakeElement('div')
  liveMarkdown.setAttribute('class', 'GRA1Wq_markdown')
  const liveParagraph = new FakeElement('p')
  const liveText = new FakeText('Alpha')
  liveParagraph.append(liveText)
  liveMarkdown.append(liveParagraph)
  liveRoot.append(liveMarkdown)
  body.append(liveRoot)
  observers[0].callback([{
    type: 'childList', target: body, addedNodes: [liveRoot], removedNodes: [],
  }])
  liveText.data = 'Alpha beta'
  observers[0].callback([{
    type: 'characterData', target: liveText,
  }])
  assert.ok(activeTexts().includes(' beta'))
  runFrame(currentTime + 30)
  liveText.data = 'Alpha beta gamma'
  collapseRangesFor(liveText)
  observers[0].callback([{
    type: 'characterData', target: liveText,
  }])
  assert.ok(activeTexts().includes(' beta'), 'older fade ranges survive in-place text replacement')
  assert.ok(activeTexts().includes(' gamma'), 'the new suffix still fades after replacement')
  const liveBuckets = [...registry.values()].filter(highlight =>
    Array.from(highlight.ranges).some(range => range.startContainer === liveText))
  assert.equal(liveBuckets.length, 1, 'rapid chunks within a block share one fade bucket')
  liveRoot.removeAttribute('data-streaming')
  liveText.data = 'Alpha beta gamma delta'
  collapseRangesFor(liveText)
  observers[0].callback([
    { type: 'attributes', target: liveRoot, attributeName: 'data-streaming' },
    { type: 'characterData', target: liveText },
  ])
  assert.ok(activeTexts().includes(' beta'), 'settling keeps existing fades alive')
  assert.ok(activeTexts().includes(' gamma'))
  assert.equal(activeTexts().includes(' delta'), false, 'settling does not replay the whole block')

  const hiddenRow = new FakeElement('div')
  hiddenRow.setAttribute('hidden', '')
  hiddenRow.setAttribute('data-dshcl-hidden', '1')
  const hiddenRoot = new FakeElement('div')
  hiddenRoot.setAttribute('data-streaming', 'true')
  const hiddenMarkdown = new FakeElement('div')
  hiddenMarkdown.setAttribute('class', 'GRA1Wq_markdown')
  const hiddenParagraph = new FakeElement('p')
  const hiddenText = new FakeText('Accumulated while hidden.')
  hiddenParagraph.append(hiddenText)
  hiddenMarkdown.append(hiddenParagraph)
  hiddenRoot.append(hiddenMarkdown)
  hiddenRow.append(hiddenRoot)
  body.append(hiddenRow)
  observers[0].callback([{
    type: 'childList', target: body, addedNodes: [hiddenRow], removedNodes: [],
  }])
  assert.equal(activeTexts().includes('Accumulated while hidden.'), false)
  hiddenRow.removeAttribute('hidden')
  hiddenRow.removeAttribute('data-dshcl-hidden')
  observers[0].callback([
    { type: 'attributes', target: hiddenRow, attributeName: 'hidden' },
    { type: 'attributes', target: hiddenRow, attributeName: 'data-dshcl-hidden' },
  ])
  assert.equal(activeTexts().includes('Accumulated while hidden.'), false)
  assert.equal(hiddenParagraph.style.height, '')
  const hiddenAdded = new FakeText(' Next.')
  hiddenParagraph.append(hiddenAdded)
  observers[0].callback([{
    type: 'childList', target: hiddenParagraph, addedNodes: [hiddenAdded], removedNodes: [],
  }])
  assert.equal(activeTexts().includes('Accumulated while hidden. Next.'), false,
    'a revealed block is baselined instead of replaying its accumulated text')
  assert.ok(activeTexts().includes(' Next.'))
  assert.equal(hiddenParagraph.style.height, '')

  const continuationRoot = new FakeElement('div')
  continuationRoot.setAttribute('data-dshcl-variant-content', '1')
  continuationRoot.setAttribute('data-dshcl-streaming', '1')
  continuationRoot.setAttribute('class', 'GRA1Wq_markdown')
  const continuationParagraph = new FakeElement('p')
  const continuationText = new FakeText('Continuation base')
  continuationParagraph.append(continuationText)
  continuationRoot.append(continuationParagraph)
  body.append(continuationRoot)
  observers[0].callback([{
    type: 'childList', target: body, addedNodes: [continuationRoot], removedNodes: [],
  }])
  assert.equal(activeTexts().includes('Continuation base'), false,
    'a new continuation stream starts from its existing text')
  continuationText.data = 'Continuation base plus'
  collapseRangesFor(continuationText)
  observers[0].callback([{ type: 'characterData', target: continuationText }])
  assert.ok(activeTexts().includes(' plus'), 'new continuation stream text fades in')
  continuationRoot.removeAttribute('data-dshcl-streaming')
  continuationText.data = 'Continuation base plus later'
  collapseRangesFor(continuationText)
  observers[0].callback([
    { type: 'attributes', target: continuationRoot, attributeName: 'data-dshcl-streaming' },
    { type: 'characterData', target: continuationText },
  ])
  assert.equal(activeTexts().includes(' later'), false,
    'removing the continuation stream marker settles the root')

  const scrollScroller = new FakeElement('div')
  scrollScroller.setAttribute('data-conversation-scroll', '')
  scrollScroller.scrollHeightValue = 1000
  scrollScroller.scrollTop = 500
  const scrollRoot = new FakeElement('div')
  scrollRoot.setAttribute('data-streaming', 'true')
  const scrollMarkdown = new FakeElement('div')
  scrollMarkdown.setAttribute('class', 'GRA1Wq_markdown')
  const scrollParagraph = new FakeElement('p')
  scrollMarkdown.append(scrollParagraph)
  scrollRoot.append(scrollMarkdown)
  scrollScroller.append(scrollRoot)
  body.append(scrollScroller)
  observers[0].callback([{
    type: 'childList', target: body, addedNodes: [scrollScroller], removedNodes: [],
  }])
  assert.ok(Object.getOwnPropertyDescriptor(scrollScroller, 'scrollTop'))
  scrollScroller.scrollHeightValue = 1200
  const scrollAdded = new FakeText('follow this')
  scrollParagraph.append(scrollAdded)
  observers[0].callback([{
    type: 'childList', target: scrollParagraph, addedNodes: [scrollAdded], removedNodes: [],
  }])
  for (let index = 0; index < 120 && frames.size > 0; index += 1) {
    currentTime += 16
    runFrame(currentTime)
  }
  assert.equal(frames.size, 0, 'the adaptive follow animation settles')
  assert.equal(scrollScroller.scrollTop, 700,
    'streaming content changes scroll the follower to the new bottom')
  scrollScroller.setAttribute('hidden', '')
  observers[0].callback([{
    type: 'attributes', target: scrollScroller, attributeName: 'hidden',
  }])
  assert.equal(Object.getOwnPropertyDescriptor(scrollScroller, 'scrollTop'), undefined,
    'hiding the only streaming view stops scroll ownership immediately')

  preferencesValue = { streamAnimation: false }
  preferenceListener()
  assert.equal(activeEntries().length, 0)
  assert.equal(Object.getOwnPropertyDescriptor(scrollScroller, 'scrollTop'), undefined)
  assert.equal(paragraph.style.height, '')
  assert.equal(paragraph.style.transition, '')
  assert.equal(paragraph.style.clipPath, '')
  assert.equal(paragraph.style.getPropertyValue('--dshcl-stream-base'), '')
  assert.equal(lateParagraph.style.getPropertyValue('--dshcl-stream-base'), '')
  assert.equal(observers[0].disconnected, true)
  assert.equal(head.childNodes.includes(styleElement), false,
    'stopping the stream animation releases its global style')
  assert.equal(registry.size, 0,
    'stopping the stream animation unregisters its CSS highlights')
  preferencesValue = { streamAnimation: true }
  preferenceListener()
  const restartedStyle = head.childNodes.find(node => node.tagName === 'STYLE')
  assert.notEqual(restartedStyle, undefined)
  assert.equal(registry.size, 32)
  preferencesValue = { streamAnimation: false }
  preferenceListener()
  assert.equal(head.childNodes.includes(restartedStyle), false)
  assert.equal(registry.size, 0)

  engine.dispose()
  assert.equal(head.childNodes.includes(styleElement), false)
  assert.equal(registry.size, 0)
})

test('continuation DOM reconciliation preserves existing nodes', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const reconcile = plugin.__chatlikeEditor.reconcileContinuationChildren
  assert.equal(typeof reconcile, 'function')

  class FakeNode {
    constructor(nodeType) {
      this.nodeType = nodeType
      this.parentNode = null
      this.childNodes = []
    }
    appendChild(node) {
      if (node.parentNode !== null) node.parentNode.removeChild(node)
      node.parentNode = this
      this.childNodes.push(node)
      return node
    }
    removeChild(node) {
      const index = this.childNodes.indexOf(node)
      if (index < 0) throw new Error('not a child')
      this.childNodes.splice(index, 1)
      node.parentNode = null
      return node
    }
    replaceChild(node, replaced) {
      const index = this.childNodes.indexOf(replaced)
      if (index < 0) throw new Error('not a child')
      if (node.parentNode !== null) node.parentNode.removeChild(node)
      node.parentNode = this
      replaced.parentNode = null
      this.childNodes[index] = node
      return replaced
    }
  }
  class FakeText extends FakeNode {
    constructor(data) {
      super(3)
      this.data = data
    }
  }
  class FakeElement extends FakeNode {
    constructor(tagName) {
      super(1)
      this.tagName = tagName.toUpperCase()
      this.attributeMap = new Map()
    }
    get attributes() {
      return [...this.attributeMap].map(([name, value]) => ({ name, value }))
    }
    hasAttribute(name) { return this.attributeMap.has(name) }
    getAttribute(name) { return this.attributeMap.get(name) ?? null }
    setAttribute(name, value) { this.attributeMap.set(name, String(value)) }
    removeAttribute(name) { this.attributeMap.delete(name) }
  }

  const container = new FakeElement('div')
  const paragraph = new FakeElement('p')
  paragraph.setAttribute('class', 'lead')
  paragraph.setAttribute('style', '--dshcl-stream-base: red')
  const base = new FakeText('Base ')
  const strong = new FakeElement('strong')
  const strongText = new FakeText('bold')
  strong.appendChild(strongText)
  const tail = new FakeText(' old')
  paragraph.appendChild(base)
  paragraph.appendChild(strong)
  paragraph.appendChild(tail)
  const extra = new FakeElement('span')
  container.appendChild(paragraph)
  container.appendChild(extra)

  const nextRoot = new FakeElement('div')
  const nextParagraph = new FakeElement('p')
  nextParagraph.setAttribute('class', 'lead active')
  nextParagraph.appendChild(new FakeText('Base '))
  const nextStrong = new FakeElement('strong')
  nextStrong.appendChild(new FakeText('bold plus'))
  nextParagraph.appendChild(nextStrong)
  const added = new FakeElement('em')
  added.appendChild(new FakeText('new'))
  nextParagraph.appendChild(added)
  nextRoot.appendChild(nextParagraph)

  reconcile(container, nextRoot)
  assert.equal(container.childNodes.length, 1)
  assert.equal(container.childNodes[0], paragraph)
  assert.equal(paragraph.childNodes.length, 3)
  assert.equal(paragraph.childNodes[0], base)
  assert.equal(paragraph.childNodes[1], strong)
  assert.equal(paragraph.childNodes[2], added)
  assert.equal(strong.childNodes[0], strongText)
  assert.equal(strongText.data, 'bold plus')
  assert.equal(paragraph.getAttribute('class'), 'lead active')
  assert.equal(paragraph.getAttribute('style'), '--dshcl-stream-base: red',
    'the fade base property survives continuation DOM updates')
  assert.equal(tail.parentNode, null)
  assert.equal(extra.parentNode, null)
})

test('continuation preview renders live Markdown through DSH MarkdownText', () => {
  const React = {
    Fragment: Symbol('Fragment'),
    createElement(type, props) { return { type, props: props ?? {} } },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
    useEffect() {},
    useRef(value) { return { current: value } },
  }
  // DSH's MarkdownText is a React.memo component object, not a plain function.
  const MarkdownText = { $$typeof: Symbol.for('react.memo'), type: function MarkdownText() {} }
  const containers = []
  const roots = []
  let loaded
  let flushSyncCalls = 0
  let activeOriginal = null
  const renderSawOriginalHidden = []
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    document: {
      documentElement: { style: {} },
      createElement(tagName) {
        const attributes = new Map()
        const container = {
          tagName: String(tagName),
          style: {},
          setAttribute(name, value) { attributes.set(name, String(value)) },
          getAttribute(name) { return attributes.get(name) ?? null },
          removeAttribute(name) { attributes.delete(name) },
        }
        containers.push(container)
        return container
      },
    },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return { MarkdownText }
    if (id === 'react-dom/client') {
      return {
        createRoot(container) {
          const root = {
            container,
            renders: [],
            unmounted: false,
            render(element) {
              renderSawOriginalHidden.push(activeOriginal === null ? null : activeOriginal.hidden)
              this.renders.push(element)
            },
            unmount() { this.unmounted = true },
          }
          roots.push(root)
          return root
        },
      }
    }
    if (id === 'react-dom') {
      return {
        flushSync(callback) {
          flushSyncCalls += 1
          callback()
        },
      }
    }
    throw new Error(`unexpected module ${id}`)
  })
  const helpers = plugin.__chatlikeEditor

  const original = {
    cloneNode() { throw new Error('native preview should not clone the host Markdown') },
  }
  const preview = helpers.createPreviewElement({ role: 'assistant' }, original, 'stream')
  assert.ok(preview.native)
  assert.equal(preview.clone, containers[0])
  assert.equal(preview.clone.getAttribute('data-dshcl-variant-content'), '1')
  assert.equal(preview.clone.getAttribute('data-dshcl-continuation-content'), '1')
  assert.equal(preview.clone.style.display, 'contents')
  assert.equal(preview.native.support.MarkdownText, MarkdownText)
  assert.equal(roots.length, 1)

  const variant = helpers.createPreviewElement({ role: 'assistant' }, original, 'variant')
  assert.equal(variant.clone.getAttribute('data-dshcl-continuation-content'), null)
  assert.equal(roots.length, 2)

  const strings = {
    'markdown.copy': '复制',
    'markdown.copied': '复制成功',
    'markdown.codeBlockTitle': '代码块',
    'markdown.wrapLines': '自动换行',
    'markdown.unwrapLines': '取消自动换行',
    'markdown.footnotes': '脚注',
  }
  const labels = helpers.markdownLabelsFor(key => strings[key] ?? key)
  assert.equal(labels.code.copyLabel, '复制')
  assert.equal(labels.code.copiedLabel, '复制成功')
  assert.equal(labels.code.toolbarLabels.codeLabel, '代码块')
  assert.equal(labels.code.toolbarLabels.wrapLabel, '自动换行')
  assert.equal(labels.code.toolbarLabels.unwrapLabel, '取消自动换行')
  assert.equal(labels.footnotes, '脚注')

  const state = {
    nativeRoot: preview.native.root,
    nativeSupport: preview.native.support,
    nativeText: undefined,
    nativeStreaming: undefined,
    nativeLabels: undefined,
    markdownText: undefined,
    streamText: undefined,
  }
  helpers.paintContinuationMarkdown(state, '# 标题\n\n- **条目**', true, labels)
  assert.equal(preview.native.root.renders.length, 1)
  assert.equal(preview.native.root.renders[0].type, MarkdownText)
  assert.equal(preview.native.root.renders[0].props.text, '# 标题\n\n- **条目**')
  assert.equal(preview.native.root.renders[0].props.streaming, true)
  assert.equal(preview.native.root.renders[0].props.labels, labels)
  assert.equal(flushSyncCalls, 1,
    'the first native frame commits before the original root is hidden')
  assert.equal(helpers.getNativeMarkdownSupport().MarkdownText, MarkdownText)

  helpers.paintContinuationMarkdown(state, '# 标题\n\n- **条目**', true, labels)
  assert.equal(preview.native.root.renders.length, 1,
    'unchanged streaming text does not resubmit the React preview')
  helpers.paintContinuationMarkdown(state, '# 标题\n\n- **条目**\n\n完成。', true, labels)
  assert.equal(preview.native.root.renders.length, 2)
  assert.equal(flushSyncCalls, 1, 'later streaming frames stay asynchronous')
  helpers.paintContinuationMarkdown(state, '# 标题\n\n- **条目**\n\n完成。', false, labels)
  assert.equal(preview.native.root.renders.length, 3)
  assert.equal(preview.native.root.renders[2].props.streaming, false)
  helpers.paintContinuationMarkdown(state, 'Inline $x^2$ math', true, labels)
  assert.equal(preview.native.root.renders.at(-1).props.streaming, false,
    'a completed TeX expression switches the DSH native preview to its settled math renderer')
  helpers.paintContinuationMarkdown(state, 'Open $$x^2', true, labels)
  assert.equal(preview.native.root.renders.at(-1).props.streaming, true,
    'an unfinished display formula keeps the streaming renderer')
  helpers.paintContinuationMarkdown(state, 'Display $$x^2$$', true, labels)
  assert.equal(preview.native.root.renders.at(-1).props.streaming, false,
    'a completed display formula uses the settled native renderer')
  helpers.paintContinuationMarkdown(state, 'Escaped \\$5 and \\$10', true, labels)
  assert.equal(preview.native.root.renders.at(-1).props.streaming, true,
    'escaped dollar signs do not switch to the settled renderer')
  helpers.paintContinuationMarkdown(state, 'Inline \\(x^2\\) math', true, labels)
  assert.equal(preview.native.root.renders.at(-1).props.streaming, false,
    'backslash-delimited TeX also uses the settled DSH math renderer')
  assert.equal(source.includes('const created = createPreviewElement(descriptor, original, mode)'), true,
    'variant patches mount the native preview path')

  let appliedOriginalHidden = false
  const appliedOriginal = {
    parentNode: { insertBefore() {}, appendChild() {} },
    get hidden() { return appliedOriginalHidden },
    set hidden(value) { appliedOriginalHidden = value === true },
    setAttribute() {},
    getAttribute() { return null },
  }
  activeOriginal = appliedOriginal
  renderSawOriginalHidden.length = 0
  const flushBeforeApply = flushSyncCalls
  helpers.applyVariantPatch('native-first-frame-test', {
    sessionId: 'session-native',
    role: 'assistant',
    nodeKey: 'native-node',
    activeText: 'original answer',
    nativeText: 'original answer',
    streamText: 'original answer plus',
    streamAppend: false,
    markdownLabels: labels,
  }, new Map([['native-node', [{
    getAttribute(name) { return name === 'data-chat-group-part' ? 'response' : null },
    querySelectorAll() { return [appliedOriginal] },
  }]]]))
  activeOriginal = null
  assert.equal(renderSawOriginalHidden[0], false,
    'the first native render happens before the original Markdown root is hidden')
  assert.equal(appliedOriginal.hidden, true)
  assert.equal(flushSyncCalls, flushBeforeApply + 1)
})

test('continuation preview falls back to DOM Markdown when native modules are unavailable', () => {
  const React = {
    Fragment: Symbol('Fragment'),
    createElement(type, props) { return { type, props: props ?? {} } },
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
  const plugin = loaded.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') throw new Error('native Markdown unavailable')
    throw new Error(`unexpected module ${id}`)
  })
  const helpers = plugin.__chatlikeEditor
  assert.equal(helpers.getNativeMarkdownSupport(), null)

  const clone = {
    id: '',
    attrs: new Map(),
    setAttribute(name, value) { this.attrs.set(name, String(value)) },
    getAttribute(name) { return this.attrs.get(name) ?? null },
    removeAttribute(name) { this.attrs.delete(name) },
    querySelectorAll() { return [] },
  }
  const original = { cloneNode() { return clone } }
  const preview = helpers.createPreviewElement({ role: 'assistant' }, original, 'stream')
  assert.equal(preview.native, undefined)
  assert.equal(preview.clone, clone)
  assert.equal(preview.clone.getAttribute('data-dshcl-variant-content'), '1')
  assert.equal(preview.clone.getAttribute('data-dshcl-continuation-content'), '1')
})

test('streaming scroll follows content with smooth bounded acceleration and yields to the reader', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const createStreamingScrollFollower = plugin.__chatlikeEditor.createStreamingScrollFollower
  assert.equal(typeof createStreamingScrollFollower, 'function')
  const lowerUiReady = plugin.__chatlikeEditor.streamingScrollLowerUiReady
  assert.equal(typeof lowerUiReady, 'function')
  let lowerUiRunning = true
  const lowerUiScope = {
    querySelector(selector) {
      return selector === '[data-chat-running]' && lowerUiRunning ? {} : null
    },
  }
  const lowerUiScroller = {
    closest(selector) {
      return selector === '[data-conversation-session]' ? lowerUiScope : null
    },
  }
  assert.equal(lowerUiReady(lowerUiScroller), false,
    'the completion hold waits while the turn running status is still present')
  lowerUiRunning = false
  assert.equal(lowerUiReady(lowerUiScroller), true,
    'the completion hold is ready once the turn actions replace the running status')
  assert.ok(source.includes('completionReady: () => streamingScrollLowerUiReady(scroller)'),
    'the streaming animation installs the lower-UI completion gate')

  let currentTime = 1000
  let nextFrameId = 0
  const frames = new Map()
  const runFrame = (at) => {
    currentTime = at
    const callbacks = [...frames.values()]
    frames.clear()
    for (const callback of callbacks) callback(at)
  }
  const finishAnimation = () => {
    let guard = 0
    while (frames.size > 0 && guard < 400) {
      runFrame(currentTime + 16)
      guard += 1
    }
    assert.equal(frames.size, 0, 'the smoothed scroll settles without a leftover frame')
  }

  class FakeScrollElement {
    constructor() {
      this._top = 0
      this.scrollHeight = 1000
      this.clientHeight = 500
      this.isConnected = true
      this.listeners = new Map()
    }
    get scrollTop() { return this._top }
    set scrollTop(value) {
      const next = Number(value)
      if (!Number.isFinite(next)) return
      this._top = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, next))
    }
    addEventListener(type, listener, options) {
      const capture = typeof options === 'boolean' ? options : options?.capture === true
      const list = this.listeners.get(type) ?? []
      list.push({ listener, capture })
      this.listeners.set(type, list)
    }
    removeEventListener(type, listener, options) {
      const capture = typeof options === 'boolean' ? options : options?.capture === true
      const list = this.listeners.get(type) ?? []
      this.listeners.set(type, list.filter(record => record.listener !== listener || record.capture !== capture))
    }
    querySelector() { return null }
    closest() { return null }
  }

  const windowListeners = new Map()
  const addWindowListener = (type, listener, options) => {
    const capture = typeof options === 'boolean' ? options : options?.capture === true
    const list = windowListeners.get(type) ?? []
    list.push({ listener, capture })
    windowListeners.set(type, list)
  }
  const removeWindowListener = (type, listener, options) => {
    const capture = typeof options === 'boolean' ? options : options?.capture === true
    const list = windowListeners.get(type) ?? []
    windowListeners.set(type, list.filter(record => record.listener !== listener || record.capture !== capture))
  }
  const windowRef = {
    Element: FakeScrollElement,
    performance: { now: () => currentTime },
    requestAnimationFrame(callback) {
      nextFrameId += 1
      frames.set(nextFrameId, callback)
      return nextFrameId
    },
    cancelAnimationFrame(id) {
      frames.delete(id)
    },
    addEventListener: addWindowListener,
    removeEventListener: removeWindowListener,
  }

  const scroller = new FakeScrollElement()
  scroller.scrollTop = 500
  const nativeTop = Object.getOwnPropertyDescriptor(FakeScrollElement.prototype, 'scrollTop')
  assert.ok(nativeTop?.set)
  let seenScrolls = 0
  scroller.addEventListener('scroll', () => { seenScrolls += 1 }, { passive: true })

  const dispatchScroll = (element = scroller) => {
    const event = {
      type: 'scroll',
      target: element,
      stopped: false,
      stopImmediatePropagation() { this.stopped = true },
      stopPropagation() { this.stopped = true },
    }
    for (const record of windowListeners.get('scroll') ?? []) {
      if (!record.capture) continue
      record.listener(event)
      if (event.stopped) return event
    }
    for (const record of element.listeners.get('scroll') ?? []) {
      if (record.capture) continue
      record.listener(event)
    }
    return event
  }
  const dispatchScrollerEvent = (element, type, props = {}) => {
    const event = { type, target: element, ...props }
    for (const record of element.listeners.get(type) ?? []) {
      if (record.capture) record.listener(event)
    }
  }

  const mainFollowScope = {
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return {}
      if (selector === '[data-chat-following-tail]') return {}
      return null
    },
  }
  scroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let disposed = 0
  const controller = createStreamingScrollFollower({}, windowRef, scroller, {
    active: true,
    onDispose: () => { disposed += 1 },
  })
  assert.ok(controller)
  assert.ok(Object.getOwnPropertyDescriptor(scroller, 'scrollTop'))
  assert.equal(frames.size, 0)

  // Any meaningful growth starts a rAF animation right away; there is no fixed
  // three-line chunk threshold.
  scroller.scrollHeight = 1012
  scroller.scrollTop = 512
  assert.equal(scroller.scrollTop, 500, 'the host follow write is deferred to the rAF curve')
  assert.equal(frames.size, 1, 'small content growth starts the rAF ease immediately')
  runFrame(currentTime + 16)
  const firstEasedTop = scroller.scrollTop
  assert.ok(firstEasedTop > 500 && firstEasedTop < 512,
    'the position advances instead of jumping')
  assert.ok(firstEasedTop - 500 < 0.6,
    'the follower starts from rest with a bounded first acceleration step')
  const midAnimation = dispatchScroll()
  assert.equal(midAnimation.stopped, true, 'the follower hides its own animated scroll events')
  assert.equal(seenScrolls, 0)
  assert.equal(frames.size, 1, 'the next animation frame is scheduled')
  finishAnimation()
  assert.equal(scroller.scrollTop, 512)
  const finalAnimationEvent = dispatchScroll()
  assert.equal(finalAnimationEvent.stopped, true, 'the final animation event is hidden too')
  assert.equal(seenScrolls, 0)

  // Continuous content updates retarget the same rAF loop without resetting its
  // velocity. Faster output shortens the lag in frames, and the frame-to-frame
  // velocity change stays bounded by the acceleration limit.
  let previousMotionStep = null
  let maxMotionStepChange = 0
  const followRate = (growthPerFrame, framesToRun) => {
    let gapTotal = 0
    let gapSamples = 0
    let previousTop = scroller.scrollTop
    let maxStep = 0
    for (let index = 0; index < framesToRun; index += 1) {
      scroller.scrollHeight += growthPerFrame
      const floor = scroller.scrollHeight - scroller.clientHeight
      scroller.scrollTop = floor
      runFrame(currentTime + 16)
      const step = scroller.scrollTop - previousTop
      assert.ok(step >= -0.001, 'the follower never moves backward while following growth')
      maxStep = Math.max(maxStep, step)
      if (previousMotionStep !== null) {
        maxMotionStepChange = Math.max(maxMotionStepChange, Math.abs(step - previousMotionStep))
      }
      previousMotionStep = step
      previousTop = scroller.scrollTop
      if (index >= framesToRun - 10) {
        gapTotal += floor - scroller.scrollTop
        gapSamples += 1
      }
    }
    assert.ok(maxStep < 20, 'a single rAF step stays smooth under continuous growth')
    return (gapTotal / gapSamples) / growthPerFrame
  }
  const slowLagFrames = followRate(2, 60)
  const fastLagFrames = followRate(6, 60)
  assert.ok(fastLagFrames < slowLagFrames,
    'faster streaming shortens the adaptive response and reduces the lag in frames')
  const liveFloor = scroller.scrollHeight - scroller.clientHeight
  assert.ok(scroller.scrollTop < liveFloor,
    'the follower may trail the true bottom slightly while content is still streaming')
  assert.ok(liveFloor - scroller.scrollTop < 80,
    'the intentional trailing during streaming stays small')
  followRate(1, 30)
  assert.equal(frames.size, 1,
    'output slowing below the follower speed does not settle it mid-stream')
  assert.ok(maxMotionStepChange < 0.6,
    'frame-to-frame velocity changes stay bounded while content streams')

  // A sudden content burst must not turn into a velocity spike.
  const beforeBurst = scroller.scrollTop
  scroller.scrollHeight += 200
  const burstFloor = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = burstFloor
  runFrame(currentTime + 16)
  const burstStep = scroller.scrollTop - beforeBurst
  assert.ok(burstStep > 0 && burstStep < 10,
    'an abrupt content burst accelerates instead of jumping')
  if (previousMotionStep !== null) {
    maxMotionStepChange = Math.max(maxMotionStepChange, Math.abs(burstStep - previousMotionStep))
  }
  previousMotionStep = burstStep
  assert.ok(maxMotionStepChange < 0.6,
    'a content burst also respects the acceleration limit')

  const streamedFloor = scroller.scrollHeight - scroller.clientHeight
  finishAnimation()
  assert.equal(scroller.scrollTop, streamedFloor, 'the follower settles exactly at the final bottom')

  scroller.scrollTop = 300
  assert.equal(scroller.scrollTop, streamedFloor,
    'a non-bottom host write is ignored while following')
  scroller.scrollHeight += 40
  const nearFloor = scroller.scrollHeight - scroller.clientHeight
  nativeTop.set.call(scroller, nearFloor - 8)
  const heldTop = scroller.scrollTop
  scroller.scrollTop = nearFloor
  assert.equal(scroller.scrollTop, heldTop,
    'an intermediate host position is held until the rAF follower retargets')
  assert.equal(frames.size, 1, 'the next growth starts with the same rAF follower')
  finishAnimation()
  assert.equal(scroller.scrollTop, nearFloor)

  scroller.scrollHeight += 120
  const readerFloor = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = readerFloor
  assert.equal(frames.size, 1)
  const animationStartedAt = currentTime
  runFrame(animationStartedAt + 150)
  const beforeReader = scroller.scrollTop
  assert.ok(beforeReader > nearFloor && beforeReader < readerFloor,
    'the eased animation is in flight')
  assert.equal(frames.size, 1)
  dispatchScrollerEvent(scroller, 'wheel', { deltaY: -1 })
  assert.equal(frames.size, 0, 'wheel cancels the in-flight animation')
  nativeTop.set.call(scroller, beforeReader - 200)
  const userTop = scroller.scrollTop
  const userScroll = dispatchScroll()
  assert.equal(userScroll.stopped, false)
  assert.equal(seenScrolls, 1, 'reader scroll events reach the host')

  scroller.scrollHeight += 40
  const cooldownFloor = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = cooldownFloor
  assert.equal(scroller.scrollTop, userTop, 'a follow write during the reader gesture is deferred')
  assert.equal(frames.size, 1, 'the deferred follow retries after the cooldown')
  for (let index = 0; index < 20; index += 1) {
    runFrame(currentTime + 16)
  }
  assert.equal(scroller.scrollTop, userTop, 'the reader position is not pulled back after the cooldown')
  assert.equal(frames.size, 0)

  nativeTop.set.call(scroller, scroller.scrollHeight - scroller.clientHeight - 8)
  const nearBottom = scroller.scrollTop
  scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight
  assert.equal(scroller.scrollTop, nearBottom, 'a follow write near the bottom re-enters following')
  assert.equal(frames.size, 1, 'the remaining gap starts the rAF ease')
  finishAnimation()
  assert.equal(scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight)

  scroller.scrollHeight += 40
  const finalFloor = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = finalFloor
  assert.equal(scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight - 40,
    'the final growth waits for the rAF ease')
  assert.equal(frames.size, 1, 'the final partial growth starts an eased flush')
  controller.setActive(false)
  assert.equal(scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight - 40)
  assert.ok(Object.getOwnPropertyDescriptor(scroller, 'scrollTop'),
    'the follower stays installed until the final animation finishes')
  assert.equal(disposed, 0)
  for (let index = 0; index < 200 && scroller.scrollTop !== finalFloor; index += 1) {
    runFrame(currentTime + 16)
  }
  assert.equal(scroller.scrollTop, finalFloor,
    'the in-flight scroll finishes smoothly after streaming ends')
  assert.equal(disposed, 0, 'a short completion window keeps the follower installed')
  assert.ok(Object.getOwnPropertyDescriptor(scroller, 'scrollTop'),
    'the follower remains available for late layout growth')

  scroller.scrollHeight += 30
  const lateFloor = scroller.scrollHeight - scroller.clientHeight
  scroller.scrollTop = lateFloor
  assert.equal(scroller.scrollTop, finalFloor,
    'late layout growth during the completion window is deferred to the follower')
  assert.equal(frames.size, 1, 'late layout growth starts a final smooth scroll')
  runFrame(currentTime + 16)
  assert.ok(scroller.scrollTop > finalFloor && scroller.scrollTop < lateFloor,
    'the final adjustment moves smoothly rather than jumping to the bottom')
  finishAnimation()
  assert.equal(scroller.scrollTop, lateFloor)
  assert.equal(disposed, 1)
  assert.equal(Object.getOwnPropertyDescriptor(scroller, 'scrollTop'), undefined)

  scroller.scrollTop = 200
  assert.equal(scroller.scrollTop, 200, 'native scrolling is restored after the final animation')
  const seenBefore = seenScrolls
  dispatchScroll()
  assert.equal(seenScrolls, seenBefore + 1)
  controller.dispose()
  assert.equal(disposed, 1)

  const gatedScroller = new FakeScrollElement()
  gatedScroller.scrollTop = 500
  gatedScroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let completionReady = false
  let gatedDisposed = 0
  const gatedController = createStreamingScrollFollower({}, windowRef, gatedScroller, {
    active: true,
    completionReady: () => completionReady,
    onDispose: () => { gatedDisposed += 1 },
  })
  assert.ok(gatedController)
  gatedScroller.scrollHeight = 1040
  gatedScroller.scrollTop = 540
  assert.equal(frames.size, 1, 'the initial growth starts the follow animation')
  gatedController.setActive(false)
  for (let index = 0; index < 80; index += 1) runFrame(currentTime + 16)
  assert.equal(gatedScroller.scrollTop, 540, 'the final follow animation completes')
  assert.equal(gatedDisposed, 0, 'the follower waits for the lower UI before finishing')
  assert.ok(Object.getOwnPropertyDescriptor(gatedScroller, 'scrollTop'),
    'the follower remains installed while the lower UI is pending')
  for (let index = 0; index < 40; index += 1) runFrame(currentTime + 16)
  assert.equal(gatedDisposed, 0,
    'the lower-UI wait is not cut off by the ordinary completion window')
  gatedScroller.scrollHeight += 60
  const lowerUiFloor = gatedScroller.scrollHeight - gatedScroller.clientHeight
  completionReady = true
  runFrame(currentTime + 16)
  assert.equal(frames.size, 1, 'late lower-UI growth starts a smooth follow animation')
  assert.equal(gatedScroller.scrollTop, 540,
    'late lower-UI growth is not applied as a jump')
  runFrame(currentTime + 16)
  assert.ok(gatedScroller.scrollTop > 540 && gatedScroller.scrollTop < lowerUiFloor,
    'late lower-UI growth moves gradually')
  finishAnimation()
  assert.equal(gatedScroller.scrollTop, lowerUiFloor)
  assert.equal(gatedDisposed, 1,
    'the follower finishes after the lower UI is loaded and stops growing')

  const markerScroller = new FakeScrollElement()
  markerScroller.scrollTop = 500
  let markerPresent = false
  const markerScope = {
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return {}
      if (selector === '[data-chat-following-tail]') return markerPresent ? {} : null
      return null
    },
  }
  markerScroller.closest = selector => (
    selector === '[data-conversation-session]' ? markerScope : null
  )
  const markerController = createStreamingScrollFollower({}, windowRef, markerScroller, {
    active: true,
  })
  assert.ok(markerController)
  markerScroller.scrollHeight = 1200
  markerScroller.scrollTop = 700
  assert.equal(markerScroller.scrollTop, 700, 'a non-following DSH scroll is not taken over')
  assert.equal(frames.size, 0)
  markerPresent = true
  markerScroller.scrollHeight = 1400
  nativeTop.set.call(markerScroller, 300)
  markerScroller.scrollTop = 900
  assert.equal(markerScroller.scrollTop, 300, 'the animation starts from the captured position')
  assert.equal(frames.size, 1)
  finishAnimation()
  assert.equal(markerScroller.scrollTop, 900)
  markerPresent = false
  markerScroller.scrollHeight = 1500
  markerScroller.scrollTop = 1000
  assert.equal(markerScroller.scrollTop, 1000, 'losing follow intent yields to the next host write')
  assert.equal(frames.size, 0)
  markerController.dispose()

  const completionScroller = new FakeScrollElement()
  completionScroller.scrollTop = 500
  completionScroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let completionDisposed = 0
  const completionController = createStreamingScrollFollower({}, windowRef, completionScroller, {
    active: true,
    onDispose: () => { completionDisposed += 1 },
  })
  assert.ok(completionController)
  completionScroller.scrollHeight = 1040
  completionScroller.scrollTop = 540
  assert.equal(frames.size, 1)
  finishAnimation()
  completionController.setActive(false)
  completionScroller.scrollTop = 500
  assert.equal(completionScroller.scrollTop, 500,
    'a non-spacer non-bottom host write during the completion window is preserved')
  assert.equal(completionDisposed, 1,
    'a non-spacer completion layout adjustment still hands scroll ownership back')
  assert.equal(Object.getOwnPropertyDescriptor(completionScroller, 'scrollTop'), undefined)
  assert.equal(frames.size, 0)

  const foldScroller = new FakeScrollElement()
  const foldSpacer = { style: { height: '' }, isConnected: true }
  foldScroller.querySelector = selector => selector === '[data-chat-turn-spacer]' ? foldSpacer : null
  foldScroller.scrollTop = 500
  foldScroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let foldDisposed = 0
  const foldController = createStreamingScrollFollower({}, windowRef, foldScroller, {
    active: true,
    onDispose: () => { foldDisposed += 1 },
  })
  assert.ok(foldController)
  foldScroller.scrollHeight = 1040
  foldScroller.scrollTop = 540
  finishAnimation()
  foldController.setActive(false)
  foldSpacer.style.height = '40px'
  foldScroller.scrollHeight = 1120
  foldScroller.scrollTop = 580
  assert.equal(foldScroller.scrollTop, 540,
    'a fold-room compensation write does not jump the viewport before the follow animation')
  assert.equal(foldDisposed, 0,
    'a completion fold keeps scroll ownership while it eases to the new bottom')
  assert.ok(Object.getOwnPropertyDescriptor(foldScroller, 'scrollTop'))
  assert.equal(frames.size, 1)
  runFrame(currentTime + 16)
  assert.ok(foldScroller.scrollTop > 540 && foldScroller.scrollTop < 620,
    'the follower eases through the fold-room gap')
  finishAnimation()
  assert.equal(foldScroller.scrollTop, 620,
    'the follower lands on the new floor including the fold room')
  assert.equal(foldDisposed, 1,
    'the follower releases after the new bottom and completion UI settle')
  assert.equal(Object.getOwnPropertyDescriptor(foldScroller, 'scrollTop'), undefined)
  assert.equal(frames.size, 0)

  const bottomSpacerScroller = new FakeScrollElement()
  const bottomSpacer = { style: { height: '' }, isConnected: true }
  bottomSpacerScroller.querySelector = selector => (
    selector === '[data-chat-turn-spacer]' ? bottomSpacer : null
  )
  bottomSpacerScroller.scrollTop = 500
  bottomSpacerScroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let bottomSpacerDisposed = 0
  const bottomSpacerController = createStreamingScrollFollower({}, windowRef, bottomSpacerScroller, {
    active: true,
    onDispose: () => { bottomSpacerDisposed += 1 },
  })
  assert.ok(bottomSpacerController)
  bottomSpacerScroller.scrollHeight = 1040
  bottomSpacerScroller.scrollTop = 540
  finishAnimation()
  bottomSpacerController.setActive(false)
  bottomSpacer.style.height = '40px'
  bottomSpacerScroller.scrollHeight = 1080
  bottomSpacerScroller.scrollTop = 580
  assert.equal(bottomSpacerScroller.scrollTop, 540,
    'a bottom-directed fold-room write is eased instead of applied before paint')
  assert.equal(bottomSpacerDisposed, 0)
  assert.ok(Object.getOwnPropertyDescriptor(bottomSpacerScroller, 'scrollTop'))
  assert.equal(frames.size, 1)
  finishAnimation()
  assert.equal(bottomSpacerScroller.scrollTop, 580)
  assert.equal(bottomSpacerDisposed, 1)
  assert.equal(Object.getOwnPropertyDescriptor(bottomSpacerScroller, 'scrollTop'), undefined)
  assert.equal(frames.size, 0)

  const measuredSpacerScroller = new FakeScrollElement()
  const measuredSpacer = { style: { height: '' }, isConnected: true }
  measuredSpacerScroller.querySelector = selector => (
    selector === '[data-chat-turn-spacer]' ? measuredSpacer : null
  )
  measuredSpacerScroller.scrollTop = 500
  measuredSpacerScroller.closest = selector => (
    selector === '[data-conversation-session]' ? mainFollowScope : null
  )
  let measuredSpacerDisposed = 0
  const measuredSpacerController = createStreamingScrollFollower({}, windowRef, measuredSpacerScroller, {
    active: true,
    onDispose: () => { measuredSpacerDisposed += 1 },
  })
  assert.ok(measuredSpacerController)
  measuredSpacerScroller.scrollHeight = 1040
  measuredSpacerScroller.scrollTop = 540
  finishAnimation()
  measuredSpacerController.setActive(false)
  measuredSpacer.style.height = '40px'
  measuredSpacerScroller.scrollHeight = 1120
  measuredSpacerController.wake()
  assert.equal(frames.size, 1)
  measuredSpacerScroller.scrollTop = 580
  assert.equal(measuredSpacerScroller.scrollTop, 540,
    'a fold-room compensation written after the follower measured the growth stays on the ease')
  assert.equal(measuredSpacerDisposed, 0)
  finishAnimation()
  assert.equal(measuredSpacerScroller.scrollTop, 620)
  assert.equal(measuredSpacerDisposed, 1)
  assert.equal(frames.size, 0)
})

test('streaming scroll snaps a far session-entry landing instead of animating from the earlier position', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const createStreamingScrollFollower = plugin.__chatlikeEditor.createStreamingScrollFollower
  assert.equal(typeof createStreamingScrollFollower, 'function')
  const frames = new Map()
  let nextFrameId = 0
  const currentTime = 1000
  class FakeScrollElement {
    constructor() {
      this._top = 0
      this.scrollHeight = 500
      this.clientHeight = 500
      this.isConnected = true
    }
    get scrollTop() { return this._top }
    set scrollTop(value) {
      const next = Number(value)
      if (!Number.isFinite(next)) return
      this._top = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, next))
    }
    addEventListener() {}
    removeEventListener() {}
    querySelector() { return null }
    closest() { return null }
  }
  const windowRef = {
    Element: FakeScrollElement,
    performance: { now: () => currentTime },
    requestAnimationFrame(callback) {
      nextFrameId += 1
      frames.set(nextFrameId, callback)
      return nextFrameId
    },
    cancelAnimationFrame(id) { frames.delete(id) },
    addEventListener() {},
    removeEventListener() {},
  }
  const followingScope = {
    querySelector(selector) {
      if (selector === '[data-chat-flow]') return {}
      if (selector === '[data-chat-following-tail]') return {}
      return null
    },
  }
  const makeScroller = (scrollHeight) => {
    const scroller = new FakeScrollElement()
    scroller.scrollHeight = scrollHeight
    scroller.closest = selector => (
      selector === '[data-conversation-session]' ? followingScope : null
    )
    return scroller
  }

  const entryScroller = makeScroller(4000)
  const entryController = createStreamingScrollFollower({}, windowRef, entryScroller, { active: true })
  assert.ok(entryController)
  assert.equal(entryScroller.scrollTop, 3500,
    'opening a busy Session from an earlier position lands directly at the tail')
  assert.equal(frames.size, 0, 'the session-entry landing is not replayed as a long scroll ease')
  entryScroller.scrollHeight += 12
  entryScroller.scrollTop = 3512
  assert.equal(frames.size, 1,
    'streaming growth after the initial landing still uses the smooth follower')
  entryController.dispose()

  // DSH may attach the follower while the scroller is still at the top and
  // restore the tail in the following layout pass.
  const restoreScroller = makeScroller(500)
  const restoreController = createStreamingScrollFollower({}, windowRef, restoreScroller, { active: true })
  assert.ok(restoreController)
  assert.equal(restoreScroller.scrollTop, 0)
  restoreScroller.scrollHeight = 4000
  restoreScroller.scrollTop = 3500
  assert.equal(restoreScroller.scrollTop, 3500,
    'the host initial tail restore is applied at once rather than deferred to an animation')
  assert.equal(frames.size, 0, 'the host initial restore leaves no scroll animation behind')
  restoreController.dispose()
})

test('assistant messages open the Git binding dialog with their reply refs', () => {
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
  const refs = [{
    id: 'ref-1', repo: 'C:/repo', commit: 'abcdef0123456789',
    subject: 'Add feature', committedAt: 1000, name: 'Feature', note: 'note',
  }]
  const snapshot = {
    writable: true,
    busy: false,
    pending: null,
    hiddenTurns: [],
    generation: null,
    messages: {
      a1: {
        role: 'assistant', turn: 1, hidden: false, text: 'reply',
        canEdit: true, canRegenerate: true, canContinue: true, canHide: true, canDelete: true,
        branch2Id: 'reply-a1', gitRefs: refs,
      },
    },
  }
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
    load: async () => snapshot,
  }
  let activeDialog = null
  const dialog = { set(value) { activeDialog = value } }
  const component = registrations.find(item => item.key === 'conversation.chat.assistant-actions').value.component
  const view = renderRegisteredComponent(component, {
    sessionId: 'session-x',
    messageId: 'a1',
    controller,
    dialog,
    notice: { get: () => null, set() {} },
    t: key => key,
  })
  const find = (tree, predicate) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = find(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (predicate(tree)) return tree
    return find(tree.children, predicate)
  }
  const action = find(view, node => (
    typeof node.type === 'function' && node.type.name === 'IconButton'
    && node.props?.label === 'action.gitBind'
  ))
  assert.ok(action)
  assert.equal(action.props.disabled, false)
  assert.equal(action.props.tooltip, 'action.gitBindDescription')
  assert.equal(action.children.some(child => (
    typeof child?.type === 'function' && child.type.name === 'LinkIcon'
  )), true)
  const actionTip = action.type(action.props)
  assert.equal(actionTip.type.name, 'HoverTip')
  assert.equal(actionTip.props.label, 'action.gitBindDescription')
  action.props.onClick()
  assert.equal(activeDialog.kind, 'gitRefs')
  assert.equal(activeDialog.sessionId, 'session-x')
  assert.equal(activeDialog.branch2Id, 'reply-a1')
  assert.deepEqual(activeDialog.refs, refs)
  assert.equal(activeDialog.disabled, false)
  assert.equal(typeof activeDialog.onChanged, 'function')
})

test('unfinished turn actions show and open the Git binding dialog', () => {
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
  const refs = [{
    id: 'ref-unfinished', repo: 'C:/repo', commit: 'abcdef0123456789',
    subject: 'Unfinished work', committedAt: 1000, name: 'Unfinished', note: 'tail ref',
  }]
  const snapshot = {
    writable: true,
    busy: false,
    pending: null,
    hiddenTurns: [],
    generation: null,
    messages: {
      u2: {
        role: 'user', turn: 2, hidden: false, text: 'unfinished prompt',
        hostActions: false, unfinished: true, canHide: true, canDelete: true,
        branch2Id: 'unfinished-reply', gitRefs: refs,
      },
    },
  }
  const controller = {
    get: () => snapshot,
    subscribe: () => () => {},
    ensureLoaded() {},
    load: async () => snapshot,
  }
  let activeDialog = null
  const dialog = { set(value) { activeDialog = value } }
  const component = registrations.find(item => item.key === 'conversation.chat.turnTail').value.component
  const props = {
    sessionId: 'session-x',
    turn: { turn: 2 },
    controller,
    dialog,
    notice: { get: () => null, set() {} },
    t: key => key,
  }
  const find = (tree, predicate) => {
    if (tree === null || tree === undefined || typeof tree !== 'object') return undefined
    if (Array.isArray(tree)) {
      for (const child of tree) {
        const found = find(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }
    if (predicate(tree)) return tree
    return find(tree.children, predicate)
  }
  const gitAction = node => (
    typeof node.type === 'function' && node.type.name === 'IconButton'
    && node.props?.label === 'action.gitBind'
  )
  const view = renderRegisteredComponent(component, props)
  const action = find(view, gitAction)
  assert.ok(action)
  assert.equal(action.props.tooltip, 'action.gitBindDescription')
  assert.equal(action.children.some(child => (
    typeof child?.type === 'function' && child.type.name === 'LinkIcon'
  )), true)
  action.props.onClick()
  assert.equal(activeDialog.kind, 'gitRefs')
  assert.equal(activeDialog.sessionId, 'session-x')
  assert.equal(activeDialog.branch2Id, 'unfinished-reply')
  assert.deepEqual(activeDialog.refs, refs)
  assert.equal(activeDialog.disabled, false)

  const preferences = plugin.__chatlikeEditor.uiPreferences
  const originalPreferences = preferences.get()
  preferences.set({ ...originalPreferences, quickButtonGitCommit: false })
  assert.equal(find(renderRegisteredComponent(component, props), gitAction), undefined)
  preferences.set(originalPreferences)
})

test('Git binding editor renders inline refs, an add form, and a read-only mode', () => {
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
  const { GitRefsEditor, GitRefsDialog } = plugin.__chatlikeGitBindings
  const refs = [{
    id: 'ref-1', repo: 'C:/repo', commit: 'abcdef0123456789',
    subject: 'Add feature', committedAt: 1000, name: 'Feature', note: 'Line one\nLine two',
  }]
  const t = key => key
  const collect = (tree, found = []) => {
    if (tree === null || tree === undefined) return found
    if (Array.isArray(tree)) {
      for (const child of tree) collect(child, found)
      return found
    }
    if (typeof tree !== 'object') return found
    found.push(tree)
    if (tree.children !== undefined) collect(tree.children, found)
    return found
  }
  const strings = (tree) => {
    if (typeof tree === 'string') return [tree]
    if (Array.isArray(tree)) return tree.flatMap(strings)
    if (tree === null || tree === undefined || typeof tree !== 'object') return []
    return strings(tree.children)
  }
  const editor = GitRefsEditor({
    sessionId: 'session-x', branch2Id: 'reply-a1', initialRefs: refs, t,
  })
  const nodes = collect(editor)
  const repoLine = nodes.find(node => node.props?.className === 'dshcl-gitbind-repo')
  assert.equal(repoLine.children[0], 'C:/repo')
  const subjectLine = nodes.find(node => node.props?.className === 'dshcl-gitbind-subject')
  assert.equal(subjectLine.children[0], 'Add feature')
  const nameLine = nodes.find(node => node.props?.className === 'dshcl-gitbind-name')
  assert.equal(nameLine.children[0], 'Feature')
  const noteLine = nodes.find(node => node.props?.className === 'dshcl-gitbind-note')
  assert.equal(noteLine.children[0], 'Line one\nLine two')
  assert.ok(nodes.some(node => node.type === 'details' && node.props?.className === 'dshcl-gitbind-add'))
  assert.equal(nodes.filter(node => (
    node.type === 'button' && node.props?.className === 'dshcl-gitbind-inline-btn'
  )).length, 2)
  assert.equal(nodes.filter(node => node.type === 'input').length, 3)
  assert.equal(nodes.filter(node => node.type === 'textarea').length, 1)
  const labels = nodes.filter(node => (
    node.type === 'label' && node.props?.className === 'dshcl-gitbind-field'
  )).map(label => strings(label).join(''))
  assert.deepEqual(labels, ['gitBind.repo', 'gitBind.commit', 'gitBind.name', 'gitBind.note'])
  assert.ok(source.includes("requestJson('/workspace-repos'"))
  assert.equal(source.includes('workspaceRepos[0]'), false)
  assert.ok(source.includes('repo: repos[0]'))

  const readOnly = collect(GitRefsEditor({
    sessionId: 'session-x', branch2Id: 'reply-a1', initialRefs: refs, disabled: true, t,
  }))
  assert.equal(readOnly.some(node => node.type === 'details' && node.props?.className === 'dshcl-gitbind-add'), false)
  assert.equal(readOnly.some(node => (
    node.type === 'button' && node.props?.className === 'dshcl-gitbind-inline-btn'
  )), false)

  const dialog = GitRefsDialog({
    active: {
      sessionId: 'session-x', branch2Id: 'reply-a1', refs, disabled: false,
      onChanged() {},
    },
    close() {},
    t,
    focusRef: { current: null },
  })
  const dialogNodes = collect(dialog)
  assert.ok(dialogNodes.some(node => node.type === 'h2' && node.children.includes('gitBind.title')))
  assert.ok(dialogNodes.some(node => typeof node.type === 'function' && node.type.name === 'GitRefsEditor'))
})

test('branch tree search matches Git commit hashes and bound reference names and notes', () => {
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => reactStub())
  const { branchTreeModel, branchTreeSearchMatches } = plugin.__chatlikeTree
  const tree = {
    roots: ['r1'],
    records: [{
      id: 'r1', turn: 1, active: true, parentBranch2Id: null,
      branch1s: [{
        id: 'p1', text: 'prompt text', active: true, activeBranch2Id: 'a1',
        branch2s: [{
          id: 'a1', kind: 'original', active: true, text: 'reply text',
          name: 'Message label', note: 'Message note',
          gitRefs: [{
            id: 'ref-1',
            repo: 'C:/repo',
            commit: 'abc123def4567890',
            subject: 'Feature subject',
            name: 'Feature branch',
            note: 'Important Git note',
          }, {
            id: 'ref-2',
            repo: 'C:/repo',
            commit: '998877665544',
            name: 'Other branch',
            note: 'Needs review',
          }],
        }],
      }],
    }],
  }
  const model = branchTreeModel(tree)
  const hits = query => branchTreeSearchMatches(model, query, {})
  assert.equal(hits('abc123def4567890').length, 1)
  assert.equal(hits('ABC123D')[0].kind, 'reply')
  assert.equal(hits('feature branch').length, 1)
  assert.equal(hits('IMPORTANT GIT NOTE').length, 1)
  assert.equal(hits('needs review')[0].branch2Id, 'a1')
  assert.equal(hits('message label').length, 1)
  assert.equal(hits('message note').length, 1)
  assert.equal(hits('prompt text').length, 1)
  assert.equal(hits('missing-commit').length, 0)
})

test('completion avoids remounting message actions and redundant visibility scans', () => {
  assert.ok(source.includes(
    '[data-conversation-session][data-dshcl-actions-running="1"] .dshcl-actions',
  ))
  assert.equal(source.includes(
    '[data-conversation-session][data-dshcl-actions-running="1"] .dshcl-branch-group',
  ), false)
  assert.ok(source.includes("root.setAttribute?.('data-dshcl-actions-running', '1')"))
  assert.ok(source.includes("root.removeAttribute?.('data-dshcl-actions-running')"))
  assert.equal(source.includes('messageActionsRunning'), false)
  assert.equal(source.includes('gateMessageActions'), false)
  assert.ok(source.includes('}, UserMessageActions)'))
  assert.ok(source.includes('}, AssistantMessageActions)'))
  assert.ok(source.includes('}, UnfinishedTurnActions)'))
  assert.ok(source.includes('const runningStatusOnly = running === true && !fullVisibilityActive'))
  assert.ok(source.includes(
    '[sessionId, hiddenKey, historyPreviewKey, modelHiddenKey, nativeSettling, runningStatusOnly]',
  ))
  assert.ok(source.includes('// A settled root only needs to repair blocks with live fades.'))
  assert.ok(source.includes('root.contains(fade.block)'))
})

test('the live opening window drops replaced branch turns instead of leaving them above new ones', () => {
  const react = { Fragment: Symbol('Fragment'), createElement: () => null }
  let loaded
  const sandbox = {
    window: { __ModuleLoader__: { load(entry) { loaded = entry } } },
    setTimeout,
    clearTimeout,
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  const plugin = loaded.factory(() => react)
  const { installHistoryPrependFilter } = plugin.__chatlikeHistory
  const makeEntry = (seq, type, data) => ({ type: 'event', event: { type, seq, time: seq, data } })
  const turnEntries = (turn, base) => [
    makeEntry(base, 'turn/start', { turn }),
    makeEntry(base + 1, 'user/message', { id: `u${turn}`, role: 'user', content: [] }),
    makeEntry(base + 2, 'assistant/message', {
      turn,
      step: 1,
      message: { id: `a${turn}`, role: 'assistant', content: [] },
    }),
    makeEntry(base + 3, 'turn/end', { turn }),
  ]
  const turnsOf = (entries) => {
    const out = []
    let currentTurn
    for (const entry of entries) {
      const event = entry.event
      if (event.type === 'turn/start') currentTurn = event.data.turn
      else if (event.type === 'turn/end') currentTurn = undefined
      if (event.type === 'user/message') out.push(currentTurn)
      else if (event.type === 'assistant/message') out.push(event.data.turn ?? currentTurn)
    }
    return out
  }
  let window = { entries: [...turnEntries(1, 0), ...turnEntries(2, 4)], hasMore: true }
  const fakeSource = {
    getSnapshot: () => window,
    subscribe: () => () => {},
    prepend(entries, hasMore) {
      window = { entries: [...entries, ...window.entries], hasMore }
    },
    replace(entries, hasMore) {
      window = { entries: entries.slice(), hasMore }
    },
    append(entry) {
      window = { entries: [...window.entries, entry], hasMore: window.hasMore }
    },
  }
  const first = installHistoryPrependFilter(fakeSource, new Set([2]), undefined)
  // The opening snapshot is now filtered before DSH builds conversation nodes.
  assert.deepEqual(turnsOf(window.entries), [1, 1])
  // The user switches branch; the new replay turn arrives as a live append.
  const replay = turnEntries(3, 8)
  for (const entry of replay) fakeSource.append(entry)
  const second = installHistoryPrependFilter(fakeSource, new Set([1, 2]), undefined)
  // The replaced turns from the opening window disappear above the new turn.
  assert.deepEqual(turnsOf(window.entries), [3, 3])
  first()
  second()
})
