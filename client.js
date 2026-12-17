window.__ModuleLoader__.load({
  id: 'dsh-chatlike',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef } = React

    const NS = 'chatlike'
    const API = '/dsh-chatlike'
    const SETTINGS_NAMESPACE = 'dsh-chatlike'
    const BOLD_UI_FIELD = 'boldUi'
    const CHAT_MODE_ONLY_FIELD = 'chatModeOnly'
    const CONFIRM_REGENERATE_FIELD = 'confirmRegenerate'
    const UI_SETTING_FIELDS = [BOLD_UI_FIELD, CHAT_MODE_ONLY_FIELD, CONFIRM_REGENERATE_FIELD]
    const BUILT_IN_LOCALES = ['en', 'zh', 'ja', 'es', 'fr', 'de', 'ru', 'pt']

    const EN = {
      'action.edit': 'Edit',
      'action.regenerate': 'Regenerate',
      'action.retry': 'Retry',
      'action.hideTurn': 'Hide',
      'action.showTurn': 'Show',
      'hidden.badge': 'Hidden from model',
      'unfinished.badge': 'Unfinished',
      'action.deleteTurn': 'Delete',
      'branch.previous': 'Previous version',
      'branch.next': 'Next version',
      'branch.label': '{index}/{total}',
      'branch.current': 'Version {index} of {total}',
      'clock.md': '{m}/{d}',
      'clock.ymd': '{y}/{m}/{d}',
      'edit.title.user': 'Edit user message',
      'edit.title.assistant': 'Edit model reply',
      'edit.caution.user': 'Editing will regenerate the reply.',
      'edit.placeholder': 'Write a message...',
      'edit.hint': '{save} to save · {newline} for a new line',
      'edit.save': 'Save',
      'edit.saving': 'Saving...',
      'delete.title': 'Delete',
      'delete.scope': 'What to delete',
      'delete.option.current': 'Delete this message',
      'delete.option.currentAndDependents': 'Delete this message and its dependent messages',
      'delete.warning': 'This cannot be undone.',
      'delete.deleting': 'Deleting...',
      'delete.unflushed': 'The current version was removed from this view, but DSH could not confirm its deletion was saved to disk. It may return after a reload or restart.',
      'dialog.cancel': 'Cancel',
      'dialog.close': 'Close',
      'notice.dismiss': 'Close',
      'notice.deletedMerged': 'Deleted the current version. Later messages were kept, and the following turn now occupies the deleted version’s slot alongside the remaining same-turn versions.',
      'notice.deletedPromptOnly': 'Deleted the prompt; later messages were kept.',
      'notice.deletedPromptSubtree': 'Deleted the prompt and all later messages.',
      'notice.deletedQuestionKept': 'The question version and its other answer versions remain.',
      'notice.deletedQuestionRemoved': 'The question version was removed too.',
      'notice.deletedReattached': 'Deleted the current version. Later messages were kept and reattached.',
      'notice.deletedSubtree': 'Deleted the current version and all its later messages.',
      'notice.deletedVersion': 'Deleted the current version.',
      'notice.edited': 'Saved as version {index}/{total}.',
      'notice.hidden': 'This version is hidden from the model. Other versions keep their own states; later messages and descendants are unaffected.',
      'notice.regenerated': 'Created a new reply version, {index}/{total}.',
      'notice.regenerateAbortedKept': 'Regeneration was stopped. This attempt was kept as an unfinished version.',
      'notice.regenerateFailedKept': 'Regeneration failed. This attempt was kept as an unfinished version.',
      'notice.shown': 'This version is visible to the model again.',
      'error.busy': 'The session is generating or compacting. Try again when it is idle.',
      'error.pending': 'Another action is already running for this session.',
      'error.stale': 'This message is no longer in the current context.',
      'error.unavailable': 'This turn cannot be changed right now.',
      'error.empty': 'The message body cannot be empty.',
      'error.unsupported': 'This session or message type does not support this action.',
      'error.multiText': 'This message has several text blocks; editing it here would reorder its content.',
      'error.branchFailed': 'Could not save or switch the version.',
      'error.deleteFailed': 'Could not delete the selected version.',
      'error.visibilityFailed': 'Could not change whether the model can read this version.',
      'error.visibilityFlush': 'DSH could not confirm the visibility change was saved to disk; it may revert after a reload.',
      'error.service': 'A required DSH service is unavailable.',
      'error.forbidden': 'This action is only available from the local DSH window.',
      'error.invalid': 'The request was invalid.',
      'error.tooLarge': 'The message is too large.',
      'error.workspaceAttach': 'The branch was created, but it was not added to the workspace and may not appear in the sidebar.',
      'error.storage': 'The branch store is unavailable. Check DSH storage.',
      'error.network': 'Could not reach the DSH session service.',
      'error.editUnavailable': 'This message cannot create a new version. It needs a completed question and reply, and the edited side needs exactly one text block.',
      'error.regenerateUnavailable': 'This reply cannot be regenerated because it or its prompt does not have a single editable text block.',
      'error.regenerateFailed': 'Could not regenerate the reply.',
      'error.regenerateAborted': 'Regeneration was cancelled.',
      'error.nativeRequired': 'This unfinished reply needs the native streaming path; file attachments or an unavailable session agent prevent retry.',
      'error.unfinishedNotPreserved': 'The unfinished attempt could not be saved as a branch version (the branch may have changed during generation).',
      'error.branchUpdateFailed': 'The new reply remains on the conversation surface, but its branch version could not be recorded. Refresh the conversation to retry.',
      'error.nativeTimeoutKept': 'The native turn did not reach a terminal outcome in time. It remains on the conversation surface; refresh after it stops to materialize its branch version.',
      'error.treeInconsistent': 'The visible branch tree does not match the saved paths. Refresh the conversation and try again.',
      'composer.branchBusy': 'Updating branches or running direct regeneration. Wait for this operation to finish.',
      'error.branchFlush': 'The version changed, but DSH could not confirm the session log was saved; it may revert after a reload.',
      'error.generationLost': 'The regenerated reply was not saved; the generation may have been interrupted.',
      'error.recoveryPending': 'An interrupted native regeneration could not be finished automatically. Refresh the conversation; if this persists, check the session log before making branch changes.',
      'error.generic': 'The action failed.',
      'settings.boldUi.title': 'Bold Chatlike icons',
      'settings.boldUi.description': 'Use bolder lines for the icons and arrows in Chatlike’s message actions. The stronger outline makes the buttons easier to notice and helps remind you to avoid accidental clicks. Turning this off keeps the same icon sizes and spacing with regular strokes.',
      'settings.boldUi.error': 'Could not save this setting. Try again.',
      'settings.boldUi.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.chatModeOnly.title': 'Show Chatlike only in Chat mode',
      'settings.chatModeOnly.description': 'When on, Chatlike’s message actions, version switchers, and hidden markers appear only in conversations using Chat mode. Standard, Creator, and other modes keep the native DSH interface. When off, Chatlike appears in every mode. Default: off.',
      'settings.chatModeOnly.error': 'Could not save this setting. Try again.',
      'settings.chatModeOnly.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.confirmRegenerate.title': 'Confirm before regenerating',
      'settings.confirmRegenerate.description': 'Ask for confirmation before Regenerate or Retry is sent. Regenerating sends a real model request, may call tools, use tokens, and have real side effects. Saving an edited prompt already has its own confirmation and is not asked again. Default: off.',
      'settings.confirmRegenerate.error': 'Could not save this setting. Try again.',
      'settings.confirmRegenerate.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.reset.label': 'Restore default settings',
      'settings.reset.note': 'Resets only Chatlike’s settings. Conversations and branch history are not changed.',
      'settings.reset.error': 'Could not restore the defaults. Try again.',
      'exportVersions.label': 'Export version conversations',
      'exportVersions.description': 'Export every leaf version with branch history as an independent conversation. This does not uninstall the plugin.',
      'exportVersions.busy': 'Exporting...',
      'exportVersions.done': 'Exported {count} conversations',
      'exportVersions.doneSkipped': 'Exported {count} conversations; skipped {skipped}',
      'exportVersions.none': 'No version conversations to export',
      'exportVersions.error': 'Could not export the version conversations. Try again.',
      'regenerateConfirm.title': 'Confirm regenerate?',
      'regenerateConfirm.confirm': 'Regenerate',
    }

    const ZH = {
      'action.edit': '编辑',
      'action.regenerate': '重新生成',
      'action.retry': '重试',
      'action.hideTurn': '隐藏',
      'action.showTurn': '显示',
      'hidden.badge': '已对模型隐藏',
      'unfinished.badge': '未完成',
      'action.deleteTurn': '删除',
      'branch.previous': '上一个版本',
      'branch.next': '下一个版本',
      'branch.label': '{index}/{total}',
      'branch.current': '第 {index} 个版本，共 {total} 个',
      'clock.md': '{m}月{d}日',
      'clock.ymd': '{y}年{m}月{d}日',
      'edit.title.user': '编辑用户消息',
      'edit.title.assistant': '编辑模型回复',
      'edit.caution.user': '编辑后会重新生成',
      'edit.placeholder': '输入消息…',
      'edit.hint': '{save} 保存 · {newline} 换行',
      'edit.save': '保存',
      'edit.saving': '保存中…',
      'delete.title': '删除',
      'delete.scope': '删除范围',
      'delete.option.current': '删除当前消息',
      'delete.option.currentAndDependents': '删除当前以及后续依赖消息',
      'delete.warning': '删除后无法撤销。',
      'delete.deleting': '删除中…',
      'delete.unflushed': '当前版本已从当前视图移除，但无法确认已写入磁盘；刷新页面或重启后可能恢复。',
      'dialog.cancel': '取消',
      'dialog.close': '关闭',
      'notice.dismiss': '关闭',
      'notice.deletedMerged': '已删除当前版本；后续消息已保留，后续第一个消息已放到被删除版本原来的位置，同轮剩余版本也一并保留。',
      'notice.deletedPromptOnly': '已删除该提问；后续消息保留。',
      'notice.deletedPromptSubtree': '已删除该提问及所有后续消息。',
      'notice.deletedQuestionKept': '提问版本和其它回答版本保留。',
      'notice.deletedQuestionRemoved': '提问版本也一并删除。',
      'notice.deletedReattached': '已删除当前版本；后续消息已保留并重新接续到上一轮。',
      'notice.deletedSubtree': '已删除当前版本及其所有后续消息。',
      'notice.deletedVersion': '已删除当前版本。',
      'notice.edited': '已保存为第 {index}/{total} 个版本。',
      'notice.hidden': '当前版本已对模型隐藏；同轮其它版本各有自己的状态，后续消息和后代不受影响。',
      'notice.regenerated': '已生成新的回答版本，第 {index}/{total} 个。',
      'notice.regenerateAbortedKept': '重新生成已停止；这次尝试已作为未完成版本保留。',
      'notice.regenerateFailedKept': '重新生成失败；这次尝试已作为未完成版本保留。',
      'notice.shown': '当前版本已恢复模型读取。',
      'error.busy': '会话正在生成或压缩中，请稍后再试。',
      'error.pending': '这个会话已有操作正在进行，请稍候。',
      'error.stale': '这条消息已经不在当前上下文中。',
      'error.unavailable': '当前无法操作这一轮消息。',
      'error.empty': '消息正文不能为空。',
      'error.unsupported': '当前会话或消息类型不支持这个操作。',
      'error.multiText': '这条消息包含多个文本块，直接编辑会打乱内容顺序。',
      'error.branchFailed': '无法保存或切换版本。',
      'error.deleteFailed': '无法删除当前选中的版本。',
      'error.visibilityFailed': '无法改变模型是否可以读取当前版本。',
      'error.visibilityFlush': '无法确认这次的隐藏状态已写入磁盘；刷新页面后可能回退。',
      'error.service': '所需的 DSH 服务当前不可用。',
      'error.forbidden': '这个操作只能从本机 DSH 窗口发起。',
      'error.invalid': '请求内容无效。',
      'error.tooLarge': '消息内容过大。',
      'error.workspaceAttach': '分支已创建，但未能加入工作区，可能不会出现在侧边栏中。',
      'error.storage': '无法读写分支存储，请检查 DSH 的存储服务。',
      'error.network': '无法连接到 DSH 会话服务。',
      'error.editUnavailable': '这条消息暂时不能创建新版本；需要一轮完整的问答，并且被编辑的一侧只有一个文本块。',
      'error.regenerateUnavailable': '这条回答暂时不能重新生成；回答和对应提问都需要有可编辑的文本。',
      'error.regenerateFailed': '重新生成失败。',
      'error.regenerateAborted': '重新生成已取消。',
      'error.nativeRequired': '这个未完成回答需要走原生流式路径；带文件附件或当前会话代理不可用，暂时无法重试。',
      'error.unfinishedNotPreserved': '这次未完成尝试未能保存为分支版本（生成期间分支可能发生了变化）。',
      'error.branchUpdateFailed': '新回答仍留在对话表面，但未能记录为分支版本；刷新对话后会再次尝试补齐。',
      'error.nativeTimeoutKept': '原生回合未在等待时间内结束；它会保留在对话表面，待停止后刷新以补建分支版本。',
      'error.treeInconsistent': '当前显示的分支路径与保存的分支树不一致，请刷新对话后重试。',
      'composer.branchBusy': '正在更新分支或直接重生成，请稍候。',
      'error.branchFlush': '版本已经切换，但无法确认会话日志已写入磁盘；刷新后可能回退。',
      'error.generationLost': '重新生成的结果没有保存；生成过程可能被中断。',
      'error.recoveryPending': '一次中断的原生重新生成未能自动完成恢复。请刷新对话；如果仍然存在，先检查会话日志再进行分支操作。',
      'error.generic': '操作失败。',
      'settings.boldUi.title': '加粗 Chatlike 的按钮图标',
      'settings.boldUi.description': '加粗 Chatlike 在消息操作栏里的图标和箭头，让按钮更醒目，也提醒你留意点击，帮助减少误触。关闭后图标大小和排列不变，只换回普通线宽。',
      'settings.boldUi.error': '无法保存这个设置，请重试。',
      'settings.boldUi.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.chatModeOnly.title': '仅在聊天模式中显示 Chatlike UI',
      'settings.chatModeOnly.description': '开启后，只有使用聊天模式的对话才显示 Chatlike 的消息按钮、版本切换器和隐藏标记；标准模式、创造模式等其他模式保持 DSH 原生界面。关闭时所有模式都显示 Chatlike。默认关闭。',
      'settings.chatModeOnly.error': '无法保存这个设置，请重试。',
      'settings.chatModeOnly.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.confirmRegenerate.title': '重新生成前确认',
      'settings.confirmRegenerate.description': '点击消息操作栏的“重新生成”或未完成回答的“重试”时，先弹出确认窗口。重新生成会发送真实的模型请求，可能调用工具、消耗用量并产生实际副作用。编辑提问后保存的自动重新生成已有编辑确认，不会重复询问。默认关闭。',
      'settings.confirmRegenerate.error': '无法保存这个设置，请重试。',
      'settings.confirmRegenerate.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.reset.label': '恢复默认设置',
      'settings.reset.note': '只恢复 Chatlike 的设置，不会改动对话内容或分支历史。',
      'settings.reset.error': '无法恢复默认设置，请重试。',
      'exportVersions.label': '导出各版本会话',
      'exportVersions.description': '把带版本历史的每个分支叶子版本导出成独立会话。不会卸载插件。',
      'exportVersions.busy': '正在导出…',
      'exportVersions.done': '已导出 {count} 个会话',
      'exportVersions.doneSkipped': '已导出 {count} 个会话，跳过 {skipped} 个',
      'exportVersions.none': '没有可导出的版本会话',
      'exportVersions.error': '导出失败，请重试。',
      'regenerateConfirm.title': '确认重新生成？',
      'regenerateConfirm.confirm': '确认重新生成',
    }

    const CSS = `
[data-dshcl-hidden="1"]{display:none!important}
/* DSH's built-in history pager can leave a materialized Chatlike path half reloaded. */
html:not([data-dshcl-ui-visible="0"]) [data-chat-history]{display:none!important}
html[data-dshcl-ui-visible="0"] .dshcl-backdrop,html[data-dshcl-ui-visible="0"] .dshcl-notice{display:none!important}
[class*="_actions"]:has(.dshcl-branch-group){opacity:1!important}
[class*="_actions"]:has(.dshcl-hidden-tag){opacity:1!important}
[class*="_actions"]:has(.dshcl-unfinished-tag){opacity:1!important}
[data-dshcl-reveal="1"] [class*="_actions"]{opacity:1!important}
/* Host message actions are flex: lift the switcher left of copy/feedback, after the user clock. */
[data-clock="start"]:has(.dshcl-branch-group)>:first-child{order:-2}
.dshcl-actions{display:inline-flex;align-items:center;gap:8px}
.dshcl-branch-group{display:inline-flex;align-items:center;order:-1}
.dshcl-branch-label{font-size:12px;line-height:1;color:var(--dsw-alias-label-secondary);padding:0 2px;font-variant-numeric:tabular-nums;user-select:none;white-space:nowrap}
.dshcl-hidden-tag,.dshcl-unfinished-tag{display:inline-flex;align-items:center;height:22px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1;white-space:nowrap;margin-right:2px;user-select:none}
.dshcl-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dshcl-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-icon-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshcl-icon-btn[aria-disabled="true"]{opacity:.45;cursor:default}
.dshcl-icon-btn[aria-disabled="true"]:hover{background:transparent;color:var(--dsw-alias-label-secondary)}
.dshcl-icon{display:inline-flex;pointer-events:none}
.dshcl-icon svg{width:calc(18px + var(--dsh-content-font-delta,0px));height:calc(18px + var(--dsh-content-font-delta,0px));flex:none}
[data-clock="start"] .dshcl-icon svg{width:calc(17px + var(--dsh-content-font-delta,0px));height:calc(17px + var(--dsh-content-font-delta,0px))}
html[data-dshcl-ui-weight="regular"] .dshcl-icon svg{stroke-width:1.05}
.dshcl-setting-row{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:16px 0;border-bottom:.5px solid var(--dsw-alias-border-l2)}
.dshcl-setting-copy{min-width:0}
.dshcl-setting-title{font-size:14px;line-height:20px}
.dshcl-setting-description{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dshcl-setting-readonly{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dshcl-setting-error{margin-top:4px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
.dshcl-setting-switch{box-sizing:border-box;flex:none;width:36px;height:20px;padding:2px;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer;position:relative}
.dshcl-setting-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.dshcl-setting-switch:disabled{cursor:default;opacity:.5}
.dshcl-setting-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dshcl-setting-thumb{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb);transition:transform .12s}
.dshcl-setting-switch[aria-checked="true"] .dshcl-setting-thumb{background:var(--dsw-alias-label-primary-foreground);transform:translate(16px)}
.dshcl-settings-footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding-top:12px}
.dshcl-settings-note{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
[class*="_detailActions"]:has(.dshcl-export-action){flex-wrap:wrap;row-gap:8px}
.dshcl-export-action{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-width:0}
.dshcl-export-button{height:28px;padding:0 10px;font-size:12px}
.dshcl-export-status{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:16px}
.dshcl-export-error{color:var(--dsw-alias-state-error-primary)}
.dshcl-backdrop{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--dsw-alias-bg-mask-1);backdrop-filter:var(--dsw-mask-blur);pointer-events:auto}
.dshcl-dialog{box-sizing:border-box;width:min(560px,100%);max-height:min(82vh,720px);overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);padding:20px;box-shadow:var(--dsw-elevation-prominent)}
.dshcl-dialog h2{margin:0 0 10px;font-size:17px;line-height:1.35;font-weight:600}
.dshcl-dialog-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}
.dshcl-dialog-header h2{margin:0}
.dshcl-dialog-close{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:18px;line-height:1;cursor:pointer}
.dshcl-dialog-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-dialog-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-dialog-close[aria-disabled="true"]{opacity:.45;cursor:default}
.dshcl-dialog p{margin:0 0 10px;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.dshcl-dialog p.dshcl-warning{color:var(--dsw-alias-state-error-primary)}
.dshcl-dialog textarea{box-sizing:border-box;width:100%;min-height:160px;resize:vertical;margin:4px 0 0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:1.55}
.dshcl-dialog textarea:focus{outline:none;border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}
.dshcl-delete-options{display:grid;gap:8px;margin:8px 0 12px;padding:10px 12px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;min-width:0}
.dshcl-delete-options legend{padding:0 4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}
.dshcl-delete-options[disabled]{opacity:.6}
.dshcl-delete-options .dshcl-delete-option{display:flex;align-items:flex-start;gap:8px;cursor:pointer;user-select:none}
.dshcl-delete-options[disabled] .dshcl-delete-option{cursor:default}
.dshcl-delete-options .dshcl-delete-option *{cursor:inherit}
.dshcl-delete-option input{flex:none;margin:3px 0 0;accent-color:var(--dsw-alias-brand-primary)}
.dshcl-delete-option-title{color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.45}
.dshcl-error{margin:10px 0 0!important;color:var(--dsw-alias-state-error-primary)!important}
.dshcl-dialog-footer{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:14px}
.dshcl-hint{margin-right:auto!important;font-size:12px!important;color:var(--dsw-alias-label-secondary)!important}
.dshcl-btn{height:32px;padding:0 14px;border:1px solid transparent;border-radius:8px;font:inherit;font-size:13px;cursor:pointer;background:transparent;color:var(--dsw-alias-label-primary)}
.dshcl-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-btn:disabled,.dshcl-btn[aria-disabled="true"]{opacity:.5;cursor:default}
.dshcl-btn-secondary{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.dshcl-btn-primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.dshcl-btn-danger{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-bg-base)}
.dshcl-notice{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:10001;display:flex;align-items:center;gap:10px;max-width:min(520px,calc(100vw - 32px));padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);font-size:13px;line-height:1.5;pointer-events:auto}
.dshcl-notice-text{min-width:0}
.dshcl-notice-action{flex:none;padding:3px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12px;cursor:pointer}
.dshcl-notice-action:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dshcl-notice-action:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-notice-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;border-radius:4px}
.dshcl-notice-close:hover{color:var(--dsw-alias-label-primary)}
`

    const ERROR_KEYS = {
      busy: 'error.busy',
      pending: 'error.pending',
      'not-on-surface': 'error.stale',
      'not-available': 'error.unavailable',
      'native-required': 'error.nativeRequired',
      empty: 'error.empty',
      unsupported: 'error.unsupported',
      'multiple-text-blocks': 'error.multiText',
      'fork-failed': 'error.branchFailed',
      'branch-create-failed': 'error.branchFailed',
      'agent-preset-failed': 'error.branchFailed',
      'model-selection-failed': 'error.branchFailed',
      'followup-failed': 'error.branchFailed',
      'invalid-branch': 'error.branchFailed',
      'branch-record-failed': 'error.branchFailed',
      'branch-store-failed': 'error.branchFailed',
      'projection-unavailable': 'error.branchFailed',
      'branch-unavailable': 'error.service',
      'regenerate-failed': 'error.regenerateFailed',
      'empty-answer': 'error.regenerateFailed',
      'model-unavailable': 'error.regenerateFailed',
      aborted: 'error.regenerateAborted',
      'target-gone': 'error.generationLost',
      'idle-timeout': 'error.generationLost',
      'generation-lost': 'error.generationLost',
      'tree-inconsistent': 'error.treeInconsistent',
      'recovery-pending': 'error.recoveryPending',
      disposed: 'error.generic',
      'delete-failed': 'error.deleteFailed',
      'service-unavailable': 'error.service',
      'storage-unavailable': 'error.storage',
      'storage-failed': 'error.storage',
      network: 'error.network',
      forbidden: 'error.forbidden',
      invalid: 'error.invalid',
      'too-large': 'error.tooLarge',
      'session-not-found': 'error.stale',
      'session/not-found': 'error.stale',
      'session/agent-busy': 'error.busy',
      'gateway/internal': 'error.generic',
    }

    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        get() { return value },
        set(next) {
          value = next
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    function useStore(store) {
      const [value, setValue] = useState(() => store.get())
      useEffect(() => {
        const update = () => { setValue(store.get()) }
        const unsubscribe = store.subscribe(update)
        update()
        return unsubscribe
      }, [store])
      return value
    }

    const uiPreferences = createStore({ chatModeOnly: false, confirmRegenerate: false })
    const DEFAULT_FIXED_SHORTCUTS = {
      send: { id: 'fixed.send', keys: ['Enter'], bindings: [{ code: 'Enter', modifiers: [] }] },
      newline: { id: 'fixed.newline', keys: ['Shift+Enter'], bindings: [{ code: 'Enter', modifiers: ['shift'] }] },
    }
    const fixedShortcuts = createStore(DEFAULT_FIXED_SHORTCUTS)

    function useNoopProjection() {
      return undefined
    }

    function useChatlikeUiVisible(useProjection) {
      const preferences = useStore(uiPreferences)
      const readProjection = typeof useProjection === 'function' ? useProjection : useNoopProjection
      const agentPreset = readProjection('agentPreset')
      return preferences.chatModeOnly !== true || agentPreset === 'chat'
    }

    function fixedShortcutLabel(shortcut, fallback) {
      const keys = Array.isArray(shortcut?.keys) ? shortcut.keys.filter(key => typeof key === 'string' && key.length > 0) : []
      return keys.length > 0 ? keys.join(' / ') : fallback
    }

    function matchesFixedShortcut(event, shortcut) {
      if (event === null || event === undefined) return false
      const code = typeof event.code === 'string' && event.code.length > 0 ? event.code : event.key
      if (typeof code !== 'string') return false
      const bindings = Array.isArray(shortcut?.bindings) ? shortcut.bindings : []
      return bindings.some(binding => {
        if (binding === null || binding === undefined || binding.code !== code) return false
        const modifiers = new Set(Array.isArray(binding.modifiers) ? binding.modifiers : [])
        return (modifiers.has('control') === true) === (event.ctrlKey === true)
          && (modifiers.has('meta') === true) === (event.metaKey === true)
          && (modifiers.has('shift') === true) === (event.shiftKey === true)
          && (modifiers.has('alt') === true) === (event.altKey === true)
      })
    }

    let noticeSequence = 0
    function showNotice(store, message, options = {}) {
      noticeSequence += 1
      const notice = {
        id: noticeSequence,
        message,
        tone: options.tone === 'error' ? 'error' : 'info',
        persistent: options.persistent === true,
        actionLabel: options.actionLabel,
        onAction: options.onAction,
      }
      store.set(notice)
      return notice
    }

    function localizedError(error, t) {
      const key = error === null || error === undefined ? undefined : ERROR_KEYS[error.code]
      if (key !== undefined) return t(key)
      return t('error.generic')
    }

    function localizedGenerationError(error, t, generation) {
      const warnings = []
      if (generation?.preserveWarning === 'unfinished-not-preserved') {
        warnings.push(t('error.unfinishedNotPreserved'))
      } else if (generation?.preserveWarning === 'branch-update-failed') {
        warnings.push(t('error.branchUpdateFailed'))
      } else if (generation?.preserveWarning === 'native-outcome-timeout') {
        warnings.push(t('error.nativeTimeoutKept'))
      }
      const warningText = warnings.join(' ')
      if (error?.code === 'aborted') return warningText
      const base = generation?.result !== undefined
        ? t('notice.regenerateFailedKept')
        : localizedError(error, t)
      return warningText === '' ? base : `${base} ${warningText}`
    }

    function formatWarnings(warnings, t) {
      if (!Array.isArray(warnings) || warnings.length === 0) return ''
      const keys = {
        'workspace-attach-failed': 'error.workspaceAttach',
        'branch-flush-failed': 'error.branchFlush',
      }
      return warnings.map((warning) => {
        if (typeof warning === 'string' && keys[warning] !== undefined) return t(keys[warning])
        return t('error.generic')
      }).join(' ')
    }

    function hiddenCacheKey(sessionId) {
      return `dsh-chatlike:hidden:${sessionId}`
    }

    function readHiddenCache(sessionId) {
      try {
        if (typeof localStorage === 'undefined') return []
        const raw = localStorage.getItem(hiddenCacheKey(sessionId))
        if (raw === null) return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed
          .filter(value => Number.isInteger(value) && value > 0)
          .sort((a, b) => a - b)
      } catch {
        return []
      }
    }

    function writeHiddenCache(sessionId, turns) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(hiddenCacheKey(sessionId), JSON.stringify(turns))
      } catch {
        // The cache is an optional flash-prevention aid; the host remains authoritative.
      }
    }

    async function requestJson(path, init) {
      let response
      try {
        response = await fetch(API + path, {
          credentials: 'same-origin',
          ...(init === undefined ? {} : init),
          headers: {
            'content-type': 'application/json',
            ...(init?.headers === undefined ? {} : init.headers),
          },
        })
      } catch {
        const error = new Error('network')
        error.code = 'network'
        throw error
      }
      let data
      try {
        data = await response.json()
      } catch {
        data = undefined
      }
      if (!response.ok || data?.ok !== true) {
        const error = new Error(data?.error || `HTTP ${response.status}`)
        error.code = data?.code || (response.ok ? 'invalid-response' : `http-${response.status}`)
        throw error
      }
      return data
    }

    function pendingError() {
      const error = new Error('pending')
      error.code = 'pending'
      return error
    }

    const GENERATION_POLL_MS = 700

    function branch2TotalOf(state, messageId) {
      const info = state?.messages?.[messageId]
      return info?.branch2?.total ?? 1
    }

    function createController(ctx, sessionId) {
      let snapshot = {
        loaded: false,
        loading: false,
        error: null,
        busy: false,
        pending: null,
        writable: false,
        hiddenTurns: readHiddenCache(sessionId),
        messages: {},
        generation: null,
      }
      const listeners = new Set()
      const waiters = []
      let disposed = false
      let loadPromise = null
      let pollActive = false
      let pollTimer = null

      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        snapshot = { ...snapshot, ...patch }
        emit()
      }
      const setPending = (pending) => {
        if (disposed) return
        snapshot = { ...snapshot, pending }
        emit()
      }

      function applyServerState(data) {
        if (disposed) return
        snapshot = {
          ...snapshot,
          loaded: true,
          loading: false,
          error: null,
          busy: data?.busy === true,
          writable: data?.writable === true,
          hiddenTurns: [...new Set([
            ...(Array.isArray(data?.hiddenTurns) ? data.hiddenTurns : []),
            ...(Array.isArray(data?.supersededTurns) ? data.supersededTurns : []),
          ])].sort((a, b) => a - b),
          messages: data?.messages !== null && typeof data?.messages === 'object' ? data.messages : {},
          generation: data?.generation !== null && typeof data?.generation === 'object' ? data.generation : null,
        }
        writeHiddenCache(sessionId, snapshot.hiddenTurns)
        emit()
        if (snapshot.generation?.pending === true) startGenerationPolling()
      }

      function load(force = false) {
        if (disposed) return Promise.resolve()
        if (loadPromise !== null) return loadPromise
        if (!force && snapshot.loaded) return Promise.resolve()
        update({ loading: true })
        loadPromise = requestJson(`/state?sessionId=${encodeURIComponent(sessionId)}`)
          .then((data) => {
            applyServerState(data)
          })
          .catch((error) => {
            if (disposed) return
            snapshot = {
              ...snapshot,
              loading: false,
              error: { code: error?.code, message: error?.message },
            }
            emit()
          })
          .finally(() => { loadPromise = null })
        return loadPromise
      }

      function ensureLoaded() {
        if (disposed || snapshot.loaded || snapshot.loading || loadPromise !== null) return
        void load(false)
      }

      function startGenerationPolling() {
        if (disposed || pollActive) return
        if (snapshot.generation?.pending !== true) return
        pollActive = true
        const tick = async () => {
          if (disposed) {
            pollActive = false
            return
          }
          await load(true)
          if (disposed) {
            pollActive = false
            return
          }
          if (snapshot.generation?.pending !== true) {
            pollActive = false
            pollTimer = null
            drainWaiters()
            return
          }
          pollTimer = setTimeout(() => { void tick() }, GENERATION_POLL_MS)
        }
        pollTimer = setTimeout(() => { void tick() }, GENERATION_POLL_MS)
      }

      function drainWaiters() {
        if (waiters.length === 0) return
        const result = { state: snapshot, error: snapshot.generation?.error ?? null }
        for (const resolve of waiters.splice(0)) resolve(result)
      }

      function waitForGeneration() {
        if (snapshot.generation?.pending !== true) {
          return Promise.resolve({ state: snapshot, error: snapshot.generation?.error ?? null })
        }
        return new Promise((resolve) => {
          waiters.push(resolve)
          startGenerationPolling()
        })
      }

      function assertCanMutate() {
        if (snapshot.pending !== null) throw pendingError()
        if (snapshot.generation?.pending === true) throw pendingError()
      }

      async function applyMutation(path, payload, pending, options = {}) {
        assertCanMutate()
        const previousHiddenTurns = snapshot.hiddenTurns
        let optimisticHidden = false
        if (Number.isInteger(options.hideFromTurn)) {
          // A path switch keeps the old rows in the DOM until the response
          // arrives, while DSH's live stream can already render the replayed
          // copies below them. Hide the replaced suffix first to avoid a
          // one-frame duplicate of the same messages.
          const hidden = new Set(snapshot.hiddenTurns)
          hidden.add(options.hideFromTurn)
          for (const message of Object.values(snapshot.messages ?? {})) {
            if (Number.isInteger(message?.turn) && message.turn >= options.hideFromTurn) hidden.add(message.turn)
          }
          const nextHidden = [...hidden].sort((left, right) => left - right)
          if (nextHidden.length !== snapshot.hiddenTurns.length
            || nextHidden.some((turn, index) => turn !== snapshot.hiddenTurns[index])) {
            update({ hiddenTurns: nextHidden })
            optimisticHidden = true
          }
        }
        setPending(pending)
        try {
          const data = await requestJson(path, {
            method: 'POST',
            body: JSON.stringify({ sessionId, ...payload }),
          })
          if (data?.state !== undefined) applyServerState(data.state)
          else await load(true)
          return data
        } catch (error) {
          if (optimisticHidden) update({ hiddenTurns: previousHiddenTurns })
          throw error
        } finally {
          setPending(null)
        }
      }

      function applyEdit(messageId, text, options = {}) {
        const body = { messageId, text }
        if (options?.regenerate === true) body.regenerate = true
        return applyMutation('/edit', body, { kind: 'edit', messageId })
      }

      function selectBranch1(messageId, index) {
        return applyMutation(
          '/branch1',
          { messageId, index },
          { kind: 'branch1', messageId },
          { hideFromTurn: snapshot.messages?.[messageId]?.turn },
        )
      }

      function selectBranch2(messageId, index) {
        return applyMutation(
          '/branch2',
          { messageId, index },
          { kind: 'branch2', messageId },
          { hideFromTurn: snapshot.messages?.[messageId]?.turn },
        )
      }

      function deleteTurn(turn, mode = 'only') {
        return applyMutation('/delete', { turn, mode }, { kind: 'delete', turn, mode })
      }

      function setHidden(turn, hidden) {
        return applyMutation(
          '/visibility',
          { turn, hidden },
          { kind: 'visibility', turn, hidden },
        )
      }

      async function regenerate(messageId) {
        assertCanMutate()
        setPending({ kind: 'regenerate', messageId })
        try {
          const beforeTotal = branch2TotalOf(snapshot, messageId)
          const data = await requestJson('/regenerate', {
            method: 'POST',
            body: JSON.stringify({ sessionId, messageId }),
          })
          if (data?.state !== undefined) applyServerState(data.state)
          else await load(true)
          const result = snapshot.generation?.pending === true
            ? await waitForGeneration()
            : { state: snapshot, error: snapshot.generation?.error ?? null }
          if (snapshot.generation?.pending === true) {
            return {
              ok: false,
              error: { code: 'pending', message: 'pending' },
              state: snapshot,
            }
          }
          if (result.error !== null && result.error !== undefined) {
            return { ok: false, error: result.error, state: result.state ?? snapshot }
          }
          if (snapshot.generation?.result !== undefined) {
            return {
              ok: true,
              error: null,
              state: result.state ?? snapshot,
              messageId: snapshot.generation.result.messageId,
              branch2: snapshot.generation.result.branch2,
            }
          }
          if (branch2TotalOf(result.state ?? snapshot, messageId) <= beforeTotal) {
            return {
              ok: false,
              error: { code: 'generation-lost', message: 'generation-lost' },
              state: result.state ?? snapshot,
            }
          }
          return {
            ok: true,
            error: null,
            state: result.state ?? snapshot,
            messageId,
            branch2: (result.state ?? snapshot).messages?.[messageId]?.branch2,
          }
        } finally {
          setPending(null)
        }
      }

      function dispose() {
        disposed = true
        if (pollTimer !== null) clearTimeout(pollTimer)
        pollTimer = null
        pollActive = false
        const error = { code: 'disposed', message: 'The conversation was closed.' }
        for (const resolve of waiters.splice(0)) resolve({ state: snapshot, error })
        listeners.clear()
      }

      return {
        get: () => snapshot,
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        load,
        ensureLoaded,
        applyEdit,
        selectBranch1,
        selectBranch2,
        deleteTurn,
        setHidden,
        regenerate,
        dispose,
      }
    }

    const variantPatchDescriptors = new Map()
    const variantPatchDom = new Map()
    let variantPatchObserver = null
    let variantPatchFrame = 0

    function cloneWithoutIds(node) {
      if (typeof node.id === 'string' && node.id !== '') node.removeAttribute('id')
      if (typeof node.querySelectorAll === 'function') {
        for (const child of node.querySelectorAll('[id]')) child.removeAttribute('id')
      }
    }

    function rowsByNodeKeyForSession(sessionId) {
      const map = new Map()
      const roots = sessionRoots(sessionId)
      const scopes = roots.length > 0 ? roots : [document]
      for (const scope of scopes) {
        for (const row of scope.querySelectorAll('[data-chat-node-key]')) {
          const key = row.getAttribute('data-chat-node-key')
          if (typeof key !== 'string' || key === '') continue
          let list = map.get(key)
          if (list === undefined) {
            list = []
            map.set(key, list)
          }
          list.push(row)
        }
      }
      return map
    }

    function findVariantTarget(descriptor, rowsByNodeKey) {
      if (typeof descriptor.nodeKey !== 'string' || descriptor.nodeKey === '') return undefined
      const rows = rowsByNodeKey.get(descriptor.nodeKey)
      if (rows === undefined) return undefined
      if (descriptor.role === 'user') {
        for (const row of rows) {
          const bubble = row.querySelector('[data-message-bubble]:not([data-dshcl-variant-bubble])')
          if (bubble !== null) return bubble
        }
        return undefined
      }
      for (const row of rows) {
        const root = row.querySelector(
          '[data-text-interaction-source]:not([data-markdown-variant="compact"]):not([data-dshcl-variant-content])',
        )
        if (root !== null) return root
      }
      return undefined
    }

    function restoreVariantDom(id) {
      const state = variantPatchDom.get(id)
      if (state === undefined) return
      if (state.clone !== undefined && state.clone.isConnected === true) state.clone.remove()
      if (state.original !== undefined && state.original.isConnected === true
        && state.original.hasAttribute('data-dshcl-variant-hidden')) {
        state.original.hidden = state.priorHidden === true
        state.original.removeAttribute('data-dshcl-variant-hidden')
      }
      variantPatchDom.delete(id)
    }

    function createVariantClone(descriptor, original) {
      const clone = original.cloneNode(true)
      cloneWithoutIds(clone)
      if (descriptor.role === 'user') {
        clone.removeAttribute('data-message-bubble')
        clone.setAttribute('data-dshcl-variant-bubble', '1')
        let textRoot
        for (const child of clone.children) {
          if (child.tagName === 'SPAN') {
            textRoot = child
            break
          }
        }
        if (textRoot === undefined) {
          textRoot = document.createElement('span')
          clone.appendChild(textRoot)
        }
        textRoot.textContent = descriptor.activeText
        textRoot.style.whiteSpace = 'pre-wrap'
        return { clone, textRoot }
      }
      clone.removeAttribute('data-text-interaction-source')
      clone.setAttribute('data-dshcl-variant-content', '1')
      clone.textContent = descriptor.activeText
      clone.style.whiteSpace = 'pre-wrap'
      return { clone, textRoot: undefined }
    }

    function applyVariantPatch(id, descriptor, rowsByNodeKey) {
      const wants = typeof descriptor.nodeKey === 'string'
        && descriptor.nodeKey !== ''
        && typeof descriptor.activeText === 'string'
        && typeof descriptor.nativeText === 'string'
        && descriptor.activeText !== descriptor.nativeText
      if (!wants) {
        restoreVariantDom(id)
        return
      }
      let state = variantPatchDom.get(id)
      const original = findVariantTarget(descriptor, rowsByNodeKey)
      if (original === undefined) {
        if (state !== undefined) restoreVariantDom(id)
        return
      }
      if (state !== undefined && (state.original !== original
        || state.nodeKey !== descriptor.nodeKey
        || state.role !== descriptor.role)) {
        restoreVariantDom(id)
        state = undefined
      }
      if (state === undefined) {
        const parent = original.parentNode
        if (parent === null) return
        const created = createVariantClone(descriptor, original)
        const priorHidden = original.hidden === true
        parent.insertBefore(created.clone, original)
        original.hidden = true
        original.setAttribute('data-dshcl-variant-hidden', '1')
        variantPatchDom.set(id, {
          original,
          clone: created.clone,
          textRoot: created.textRoot,
          priorHidden,
          nodeKey: descriptor.nodeKey,
          role: descriptor.role,
        })
        return
      }
      if (state.clone.isConnected !== true) {
        if (state.clone.parentNode !== null) state.clone.remove()
        const parent = original.parentNode
        if (parent === null) return
        const created = createVariantClone(descriptor, original)
        parent.insertBefore(created.clone, original)
        state.clone = created.clone
        state.textRoot = created.textRoot
      }
      if (original.hidden !== true) original.hidden = true
      if (original.getAttribute('data-dshcl-variant-hidden') !== '1') {
        original.setAttribute('data-dshcl-variant-hidden', '1')
      }
      if (descriptor.role === 'user' && state.textRoot !== undefined && state.textRoot.isConnected === true) {
        if (state.textRoot.textContent !== descriptor.activeText) state.textRoot.textContent = descriptor.activeText
      } else if (state.clone.textContent !== descriptor.activeText) {
        state.clone.textContent = descriptor.activeText
      }
    }

    function applyAllVariantPatches() {
      if (typeof document === 'undefined' || variantPatchDescriptors.size === 0) return
      const cache = new Map()
      for (const [id, descriptor] of [...variantPatchDescriptors]) {
        let rows = cache.get(descriptor.sessionId)
        if (rows === undefined) {
          rows = rowsByNodeKeyForSession(descriptor.sessionId)
          cache.set(descriptor.sessionId, rows)
        }
        applyVariantPatch(id, descriptor, rows)
      }
    }

    function scheduleVariantApply() {
      if (variantPatchFrame !== 0) return
      if (typeof requestAnimationFrame === 'function') {
        variantPatchFrame = requestAnimationFrame(() => {
          variantPatchFrame = 0
          applyAllVariantPatches()
        })
        return
      }
      variantPatchFrame = setTimeout(() => {
        variantPatchFrame = 0
        applyAllVariantPatches()
      }, 0)
    }

    function ensureVariantObserver() {
      if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return
      if (variantPatchObserver !== null) return
      variantPatchObserver = new MutationObserver(scheduleVariantApply)
      variantPatchObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-chat-node-key', 'data-chat-flow-key'],
      })
    }

    function registerVariantPatch(id, descriptor) {
      variantPatchDescriptors.set(id, descriptor)
      ensureVariantObserver()
      scheduleVariantApply()
    }

    function updateVariantPatch(id, descriptor) {
      if (!variantPatchDescriptors.has(id)) {
        registerVariantPatch(id, descriptor)
        return
      }
      variantPatchDescriptors.set(id, descriptor)
      scheduleVariantApply()
    }

    function removeVariantPatch(id) {
      variantPatchDescriptors.delete(id)
      restoreVariantDom(id)
      if (variantPatchDescriptors.size === 0) {
        if (variantPatchObserver !== null) {
          variantPatchObserver.disconnect()
          variantPatchObserver = null
        }
        if (variantPatchFrame !== 0) {
          if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(variantPatchFrame)
          else clearTimeout(variantPatchFrame)
          variantPatchFrame = 0
        }
      }
    }

    function disposeVariantPatches() {
      for (const id of [...variantPatchDescriptors.keys()]) {
        variantPatchDescriptors.delete(id)
        restoreVariantDom(id)
      }
      if (variantPatchObserver !== null) {
        variantPatchObserver.disconnect()
        variantPatchObserver = null
      }
      if (variantPatchFrame !== 0) {
        if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(variantPatchFrame)
        else clearTimeout(variantPatchFrame)
        variantPatchFrame = 0
      }
    }

    function findChatNodeKey(snapshot, role, messageId) {
      const store = snapshot?.nodes
      if (store === undefined || store === null || typeof store.values !== 'function') return undefined
      for (const node of store.values()) {
        if (role === 'user') {
          if (node.kind === 'user' && String(node.data?.messageId) === String(messageId)) return node.key
        } else if (node.kind === 'assistant-step'
          && String(node.data?.finalNode?.messageId) === String(messageId)) {
          return node.key
        }
      }
      return undefined
    }

    function useNoopChat() {
      return undefined
    }

    function formatBranchClock(ms, t, now = Date.now()) {
      const date = new Date(ms)
      const current = new Date(now)
      const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      if (date.getFullYear() === current.getFullYear()
        && date.getMonth() === current.getMonth()
        && date.getDate() === current.getDate()) return clock
      const params = { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }
      return `${t(date.getFullYear() === current.getFullYear() ? 'clock.md' : 'clock.ymd', params)} ${clock}`
    }

    function useVariantPatch({ id, sessionId, role, nodeKey, activeText, nativeText }) {
      const enabled = typeof nodeKey === 'string' && nodeKey !== ''
        && typeof activeText === 'string' && typeof nativeText === 'string'
        && activeText !== nativeText
      useEffect(() => {
        if (!enabled) return undefined
        registerVariantPatch(id, { sessionId, role, nodeKey, activeText, nativeText })
        return () => { removeVariantPatch(id) }
      }, [id, enabled])
      useEffect(() => {
        if (!enabled) return
        updateVariantPatch(id, { sessionId, role, nodeKey, activeText, nativeText })
      }, [id, enabled, sessionId, role, nodeKey, activeText, nativeText])
    }

    function VariantPatchBridge({
      sessionId, role, messageId, activeText, nativeText, displayTime, useChat, t,
    }) {
      const chatHook = typeof useChat === 'function' ? useChat : useNoopChat
      const nodeKey = chatHook(snapshot => findChatNodeKey(snapshot, role, messageId))
      const timeAnchor = useRef(null)
      useVariantPatch({
        id: `${sessionId}:${role}:${messageId}`,
        sessionId,
        role,
        nodeKey,
        activeText,
        nativeText,
      })
      useEffect(() => {
        const anchor = timeAnchor.current
        if (anchor === null || typeof displayTime !== 'number') return
        const row = anchor.closest('[data-clock]')
        if (row === null) return
        const target = row.querySelector(
          row.getAttribute('data-clock') === 'start' ? '[class*="timeStart"]' : '[class*="timeEnd"]',
        )
        if (target === null) return
        const label = formatBranchClock(displayTime, t)
        if (target.textContent !== label) target.textContent = label
      }, [displayTime, nodeKey, t])
      return typeof displayTime === 'number'
        ? h('span', { ref: timeAnchor, hidden: true, 'aria-hidden': 'true' })
        : null
    }

    function Icon({ children }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 18,
        height: 18,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, children)
    }

    function EditIcon() {
      return h(Icon, null,
        h('path', { d: 'M11.4 2.6l2 2M3.2 12.8l.6-2.6 7.2-7.2 2 2-7.2 7.2-2.6.6z' }),
      )
    }

    function RegenerateIcon() {
      return h(Icon, null,
        h('path', { d: 'M13 6.2A5.2 5.2 0 1 0 13.3 9.6' }),
        h('path', { d: 'M13.2 2.6v3.9H9.3' }),
      )
    }

    function TrashIcon() {
      return h(Icon, null,
        h('path', { d: 'M3 4.5h10M6 4.5V3h4v1.5M4.6 4.5l.6 8.2h5.6l.6-8.2M6.6 7v3.4M9.4 7v3.4' }),
      )
    }

    function EyeOffIcon() {
      return h(Icon, null,
        h('path', { d: 'M2.1 8s2.1-3.6 5.9-3.6S13.9 8 13.9 8s-2.1 3.6-5.9 3.6S2.1 8 2.1 8z' }),
        h('circle', { cx: '8', cy: '8', r: '1.6' }),
        h('path', { d: 'M2.8 2.8l10.4 10.4' }),
      )
    }

    function EyeIcon() {
      return h(Icon, null,
        h('path', { d: 'M2.1 8s2.1-3.6 5.9-3.6S13.9 8 13.9 8s-2.1 3.6-5.9 3.6S2.1 8 2.1 8z' }),
        h('circle', { cx: '8', cy: '8', r: '1.6' }),
      )
    }

    function ChevronLeftIcon() {
      return h(Icon, null, h('path', { d: 'M10 3.2L5.2 8 10 12.8' }))
    }

    function ChevronRightIcon() {
      return h(Icon, null, h('path', { d: 'M6 3.2L10.8 8 6 12.8' }))
    }

    function IconButton({ label, description, disabled, ongoing, onClick, children }) {
      return h('button', {
        type: 'button',
        className: 'dshcl-icon-btn',
        title: label,
        'aria-label': label,
        'aria-description': description !== undefined && description !== label ? description : undefined,
        'aria-disabled': disabled === true ? 'true' : undefined,
        'data-action-ongoing': ongoing === true ? '' : undefined,
        onClick: disabled === true ? undefined : onClick,
      }, h('span', { className: 'dshcl-icon', 'aria-hidden': 'true' }, children))
    }

    function BranchSwitcher({ info, onSwitch, disabled, t }) {
      const previousIndex = info.index - 1
      const nextIndex = info.index + 1
      const label = t('branch.label', { index: info.index, total: info.total })
      return h('span', { className: 'dshcl-branch-group' },
        h(IconButton, {
          label: t('branch.previous'),
          disabled: disabled || previousIndex < 1,
          onClick: () => { if (!disabled && previousIndex >= 1) onSwitch(previousIndex) },
        }, h(ChevronLeftIcon)),
        h('span', {
          className: 'dshcl-branch-label',
          'aria-label': t('branch.current', { index: info.index, total: info.total }),
        }, label),
        h(IconButton, {
          label: t('branch.next'),
          disabled: disabled || nextIndex > info.total,
          onClick: () => { if (!disabled && nextIndex <= info.total) onSwitch(nextIndex) },
        }, h(ChevronRightIcon)),
      )
    }

    function showResultWarnings(notice, result, t) {
      if (Array.isArray(result?.warnings) && result.warnings.length > 0) {
        showNotice(notice, formatWarnings(result.warnings, t), { tone: 'error' })
        return true
      }
      return false
    }

    function changeModelVisibility(controller, notice, turn, hidden, t) {
      return controller.setHidden(turn, hidden)
        .then((result) => {
          if (Array.isArray(result?.warnings) && result.warnings.length > 0) {
            showNotice(notice, t('error.visibilityFlush'), { tone: 'error' })
          }
          return result
        })
        .catch((error) => {
          const message = error?.code === 'branch-record-failed'
            || error?.code === 'branch-store-failed'
            || error?.code === 'branch-flush-failed'
            ? t('error.visibilityFailed')
            : localizedError(error, t)
          showNotice(notice, message, { tone: 'error' })
          void controller.load(true).catch(() => {})
          return null
        })
    }

    function HiddenTag({ t }) {
      return h('span', {
        className: 'dshcl-hidden-tag',
      }, t('hidden.badge'))
    }

    function UnfinishedTag({ t }) {
      return h('span', {
        className: 'dshcl-unfinished-tag',
      }, t('unfinished.badge'))
    }

    function UserMessageActions({ sessionId, messageId, controller, dialog, notice, t, useChat, useProjection }) {
      const state = useStore(controller)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      const info = state.messages?.[messageId]
      if (!chatlikeUiVisible || info === undefined || state.writable !== true) return null

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const hidden = info.hidden === true
      const switchBranch1 = (index) => {
        if (busy) return
        controller.selectBranch1(messageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startEdit = () => {
        if (busy || info.canEdit !== true) return
        dialog.set({
          kind: 'edit',
          sessionId,
          messageId,
          role: 'user',
          text: info.text,
          submit: (text) => controller.applyEdit(messageId, text, { regenerate: true }),
        })
      }
      const editDescription = info.canEdit !== true
        ? t('error.editUnavailable')
        : busy ? busyTitle : undefined
      const branch1 = info.branch1
      return h(React.Fragment, null,
        branch1 !== undefined && branch1.total > 1
          ? h(BranchSwitcher, { info: branch1, onSwitch: switchBranch1, disabled: busy, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          h(IconButton, {
            label: t('action.edit'),
            description: editDescription,
            disabled: busy || info.canEdit !== true,
            onClick: startEdit,
          }, h(EditIcon)),
          hidden ? h(HiddenTag, { t }) : null,
          h(VariantPatchBridge, {
            sessionId,
            role: 'user',
            messageId,
            activeText: info.text,
            nativeText: info.nativeText,
            displayTime: info.createdAt,
            useChat,
            t,
          }),
        ),
      )
    }

    function AssistantMessageActions({ sessionId, messageId, controller, dialog, notice, t, useChat, useProjection }) {
      const state = useStore(controller)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const [regenerating, setRegenerating] = useState(false)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      const info = state.messages?.[messageId]
      if (!chatlikeUiVisible || info === undefined || state.writable !== true) return null

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const locked = busy || regenerating
      const hidden = info.hidden === true
      const switchBranch2 = (index) => {
        if (locked) return
        controller.selectBranch2(messageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startEdit = () => {
        if (locked || info.canEdit !== true) return
        dialog.set({
          kind: 'edit',
          sessionId,
          messageId,
          role: 'assistant',
          text: info.text,
          submit: (text) => controller.applyEdit(messageId, text),
        })
      }
      const startDelete = () => {
        if (locked || info.canDelete !== true) return
        dialog.set({
          kind: 'delete',
          sessionId,
          turn: info.turn,
          reload: () => controller.load(true),
          submit: (mode) => controller.deleteTurn(info.turn, mode),
        })
      }
      const startRegenerate = () => {
        if (locked || info.canRegenerate !== true) return
        const run = () => {
          setRegenerating(true)
          return controller.regenerate(messageId)
            .then((result) => {
              if (result?.ok !== true || result?.error !== null && result?.error !== undefined) {
                const message = localizedGenerationError(
                  result?.error ?? { code: 'regenerate-failed' },
                  t,
                  result?.state?.generation,
                )
                if (message !== '') showNotice(notice, message, { tone: 'error' })
                return
              }
            })
            .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
            .finally(() => { setRegenerating(false) })
        }
        if (uiPreferences.get().confirmRegenerate === true) {
          dialog.set({ kind: 'regenerateConfirm', submit: run })
          return
        }
        void run()
      }
      const toggleHidden = () => {
        if (locked || (!hidden && info.canHide !== true)) return
        void changeModelVisibility(controller, notice, info.turn, !hidden, t)
      }
      const editDescription = info.canEdit !== true
        ? t('error.editUnavailable')
        : locked ? busyTitle : undefined
      const regenerateDescription = info.canRegenerate !== true
        ? t('error.regenerateUnavailable')
        : locked ? busyTitle : undefined
      const hideDescription = locked
        ? busyTitle
        : hidden
          ? undefined
          : info.canHide === true ? undefined : t('error.unavailable')
      const deleteDescription = locked ? busyTitle : undefined
      const branch2 = info.branch2
      return h(React.Fragment, null,
        branch2 !== undefined && branch2.total > 1
          ? h(BranchSwitcher, { info: branch2, onSwitch: switchBranch2, disabled: locked, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          hidden ? h(HiddenTag, { t }) : null,
          info.unfinished === true ? h(UnfinishedTag, { t }) : null,
          hidden || info.canHide === true
            ? h(IconButton, {
              label: hidden ? t('action.showTurn') : t('action.hideTurn'),
              description: hideDescription,
              disabled: locked || (!hidden && info.canHide !== true),
              ongoing: hidden,
              onClick: toggleHidden,
            }, hidden ? h(EyeIcon) : h(EyeOffIcon))
            : null,
          h(IconButton, {
            label: t('action.edit'),
            description: editDescription,
            disabled: locked || info.canEdit !== true,
            onClick: startEdit,
          }, h(EditIcon)),
          h(IconButton, {
            label: t('action.regenerate'),
            description: regenerateDescription,
            disabled: locked || info.canRegenerate !== true,
            ongoing: regenerating,
            onClick: startRegenerate,
          }, h(RegenerateIcon)),
          info.canDelete === true
            ? h(IconButton, {
              label: t('action.deleteTurn'),
              description: deleteDescription,
              disabled: locked,
              onClick: startDelete,
            }, h(TrashIcon))
            : null,
          h(VariantPatchBridge, {
            sessionId,
            role: 'assistant',
            messageId,
            activeText: info.text,
            nativeText: info.nativeText,
            displayTime: info.createdAt,
            useChat,
            t,
          }),
        ),
      )
    }

    function UnfinishedTurnActions({ sessionId, turn: turnOwner, controller, dialog, notice, t, useProjection }) {
      const state = useStore(controller)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const [regenerating, setRegenerating] = useState(false)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      // DSH passes a TurnLocation here; older builds passed its numeric turn.
      const turn = typeof turnOwner === 'number' ? turnOwner : turnOwner?.turn
      const entry = Number.isSafeInteger(turn)
        ? Object.entries(state.messages ?? {}).find(
          ([, item]) => item?.role === 'user' && item.turn === turn,
        )
        : undefined
      if (!chatlikeUiVisible || entry === undefined || state.writable !== true || entry[1].hostActions !== false) return null
      const [userMessageId, info] = entry

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const locked = busy || regenerating
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const hidden = info.hidden === true
      const toggleHidden = () => {
        if (locked || (!hidden && info.canHide !== true)) return
        void changeModelVisibility(controller, notice, turn, !hidden, t)
      }
      const startRegenerate = () => {
        if (locked || info.unfinished !== true) return
        const run = () => {
          setRegenerating(true)
          return controller.regenerate(userMessageId)
            .then((result) => {
              if (result?.ok !== true || result?.error !== null && result?.error !== undefined) {
                const message = localizedGenerationError(
                  result?.error ?? { code: 'regenerate-failed' },
                  t,
                  result?.state?.generation,
                )
                if (message !== '') showNotice(notice, message, { tone: 'error' })
                return
              }
            })
            .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
            .finally(() => { setRegenerating(false) })
        }
        if (uiPreferences.get().confirmRegenerate === true) {
          dialog.set({ kind: 'regenerateConfirm', submit: run })
          return
        }
        void run()
      }
      const switchBranch2 = (index) => {
        if (locked) return
        controller.selectBranch2(userMessageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startDelete = () => {
        if (locked || info.canDelete !== true) return
        dialog.set({
          kind: 'delete',
          sessionId,
          turn,
          reload: () => controller.load(true),
          submit: (mode) => controller.deleteTurn(turn, mode),
        })
      }
      const hideDescription = locked
        ? busyTitle
        : hidden ? undefined : info.canHide === true ? undefined : t('error.unavailable')
      const retryDescription = locked ? busyTitle : undefined
      const deleteDescription = locked ? busyTitle : undefined
      return h(React.Fragment, null,
        info.branch2 !== undefined && info.branch2.total > 1
          ? h(BranchSwitcher, { info: info.branch2, onSwitch: switchBranch2, disabled: locked, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          hidden ? h(HiddenTag, { t }) : null,
          info.unfinished === true ? h(UnfinishedTag, { t }) : null,
          hidden || info.canHide === true
            ? h(IconButton, {
              label: hidden ? t('action.showTurn') : t('action.hideTurn'),
              description: hideDescription,
              disabled: locked || (!hidden && info.canHide !== true),
              ongoing: hidden,
              onClick: toggleHidden,
            }, hidden ? h(EyeIcon) : h(EyeOffIcon))
            : null,
          info.unfinished === true
            ? h(IconButton, {
              label: t('action.retry'),
              description: retryDescription,
              disabled: locked,
              ongoing: regenerating,
              onClick: startRegenerate,
            }, h(RegenerateIcon))
            : null,
          info.canDelete === true
            ? h(IconButton, {
              label: t('action.deleteTurn'),
              description: deleteDescription,
              disabled: locked,
              onClick: startDelete,
            }, h(TrashIcon))
            : null,
        ),
      )
    }

    function sessionRoots(sessionId) {
      const roots = []
      if (typeof document === 'undefined') return roots
      for (const element of document.querySelectorAll('[data-conversation-session]')) {
        if (element.getAttribute('data-conversation-session') === sessionId) roots.push(element)
      }
      return roots
    }

    function TranscriptPatcher({ sessionId, controller, notice, useSession, useProjection, t, getComposerBlocks, getSessionBinding }) {
      const state = useStore(controller)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const running = useSession(snapshot => snapshot.running)
      const historyOpenState = useSession(snapshot => snapshot.openState)
      const historyHasMore = useSession(snapshot => snapshot.hasMore)
      const historyLoadStatus = useSession(snapshot => snapshot.historyLoadStatus)
      const visibleTurnNumbers = [...new Set(
        Object.values(state.messages ?? {})
          .filter(message => Number.isInteger(message?.turn))
          .map(message => message.turn),
      )].sort((left, right) => left - right)
      const visibleTurnKey = visibleTurnNumbers.join(',')
      const lastError = useRef(null)
      const errorNoticeId = useRef(null)
      const lastGenerationError = useRef(null)
      const nativePending = state.generation?.pending === true && state.generation?.mode === 'native'
      const generationPending = state.generation?.pending === true
      // Native regeneration runs on the ordinary DSH agent loop, which already
      // supports the stock busy composer (queue or steer). Leave the input,
      // permission picker, attachment button, and Stop control to DSH. Only a
      // branch mutation (edit/switch/delete/visibility) or the direct-model
      // fallback, which bypasses that loop, needs the temporary block.
      const composerBusyReason = nativePending
        ? undefined
        : generationPending || state.pending !== null
          ? t('composer.branchBusy')
          : undefined

      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        const root = document.documentElement
        if (root === undefined || root === null) return undefined
        root.setAttribute('data-dshcl-ui-visible', chatlikeUiVisible ? '1' : '0')
        return () => {
          root.removeAttribute('data-dshcl-ui-visible')
        }
      }, [chatlikeUiVisible, sessionId])

      useEffect(() => {
        void controller.load(true)
      }, [controller, running])

      useEffect(() => {
        if (typeof document === 'undefined' || visibleTurnNumbers.length === 0) return undefined
        if (historyOpenState !== 'open' || historyHasMore !== true || historyLoadStatus !== 'idle') return undefined
        if (typeof getSessionBinding !== 'function') return undefined
        const binding = getSessionBinding(sessionId)
        const session = binding?.session
        if (session === undefined || typeof session.loadThrough !== 'function') return undefined
        const outline = session.projections?.faceOf?.('turnOutline')?.getSnapshot?.()
        if (!Array.isArray(outline)) return undefined
        const firstVisible = visibleTurnNumbers[0]
        const target = outline.find(entry => Number(entry?.turn) === firstVisible)
        if (target === undefined || typeof target.seq !== 'number') return undefined
        // Native history is a tail page. Branching appends many hidden replay
        // turns, so the current visible path's first turn can be older than that
        // page. Load only through that visible turn (turn/start is the jump
        // anchor) instead of hiding the native "load earlier" control forever.
        void Promise.resolve(session.loadThrough(target.seq)).catch(() => {})
      }, [sessionId, visibleTurnKey, historyOpenState, historyHasMore, historyLoadStatus, getSessionBinding])

      useEffect(() => {
        const composerBlocks = typeof getComposerBlocks === 'function' ? getComposerBlocks() : undefined
        if (composerBusyReason === undefined || composerBlocks === undefined) return undefined
        if (typeof composerBlocks.storeFor !== 'function' || typeof composerBlocks.set !== 'function') return undefined
        const store = composerBlocks.storeFor(sessionId)
        const current = typeof store?.getSnapshot === 'function' ? store.getSnapshot() : undefined
        // Respect a block another plugin already raised; this registry stores
        // one block per session. The Stop control remains available through the
        // composer while the host agent turn is running.
        if (current !== undefined && current.reason !== composerBusyReason) return undefined
        composerBlocks.set(sessionId, { reason: composerBusyReason })
        return () => {
          const now = typeof store?.getSnapshot === 'function' ? store.getSnapshot() : undefined
          if (now?.reason === composerBusyReason) composerBlocks.set(sessionId, undefined)
        }
      }, [sessionId, getComposerBlocks, composerBusyReason])

      useEffect(() => {
        if (state.error === null || state.error === undefined) {
          if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
          errorNoticeId.current = null
          lastError.current = null
          return
        }
        if (lastError.current === state.error) return
        lastError.current = state.error
        const shown = showNotice(notice, localizedError(state.error, t), {
          tone: 'error',
          persistent: true,
          actionLabel: t('action.retry'),
          onAction: () => {
            if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
            errorNoticeId.current = null
            lastError.current = null
            void controller.load(true)
          },
        })
        errorNoticeId.current = shown.id
      }, [state.error, notice, t, controller])

      useEffect(() => () => {
        if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
        errorNoticeId.current = null
      }, [notice])

      const generationError = state.generation?.error
      const generationStartedAt = state.generation?.startedAt ?? ''
      const generationPreserveWarning = state.generation?.preserveWarning ?? ''
      useEffect(() => {
        if (generationError === null || generationError === undefined) {
          lastGenerationError.current = null
          return
        }
        if (state.error !== null && state.error !== undefined) return
        const key = `${generationStartedAt}:${generationError.code ?? ''}:${generationError.message ?? ''}:${generationPreserveWarning}`
        if (lastGenerationError.current === key) return
        lastGenerationError.current = key
        const message = localizedGenerationError(generationError, t, state.generation)
        if (message !== '') showNotice(notice, message, { tone: 'error' })
      }, [generationError, generationStartedAt, generationPreserveWarning, state.error, notice, t])

      const hiddenKey = state.hiddenTurns.join(',')
      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        if (state.hiddenTurns.length === 0) return undefined
        const hidden = new Set(state.hiddenTurns)
        let frame = 0

        const markElement = (element, shouldHide) => {
          const wasMarked = element.hasAttribute('data-dshcl-hidden')
          if (shouldHide) {
            if (!wasMarked && element.hidden === true) element.setAttribute('data-dshcl-was-hidden', '1')
            if (element.hidden !== true) element.hidden = true
            element.setAttribute('data-dshcl-hidden', '1')
          } else if (wasMarked) {
            element.removeAttribute('data-dshcl-hidden')
            element.hidden = element.getAttribute('data-dshcl-was-hidden') === '1'
            element.removeAttribute('data-dshcl-was-hidden')
          }
        }

        const patch = () => {
          for (const root of sessionRoots(sessionId)) {
            for (const marked of root.querySelectorAll('[data-dshcl-reveal]')) {
              marked.removeAttribute('data-dshcl-reveal')
            }
            for (const row of root.querySelectorAll('[data-chat-turn]')) {
              if (row.hasAttribute('data-chat-group-key')) continue
              const turn = Number(row.getAttribute('data-chat-turn'))
              markElement(row, Number.isFinite(turn) && hidden.has(turn))
            }
            for (const group of root.querySelectorAll('[data-chat-group-key]')) {
              const leaves = group.querySelectorAll('[data-chat-turn]:not([data-chat-group-key])')
              let hasLeaf = false
              let visibleLeaf = false
              for (const leaf of leaves) {
                const turn = Number(leaf.getAttribute('data-chat-turn'))
                if (!Number.isFinite(turn)) {
                  visibleLeaf = true
                  break
                }
                hasLeaf = true
                if (!hidden.has(turn)) {
                  visibleLeaf = true
                  break
                }
              }
              markElement(group, hasLeaf && !visibleLeaf)
            }
            // DSH fades an action row when its message has another visible
            // message after it. Its selectors also count DOM rows that this
            // plugin hid with [hidden], and its state-based last-response
            // check still sees superseded turns. Restore only the real visible
            // endpoints: the last visible message/tail and the last visible
            // user or steering prompt. Other messages keep the native fade.
            const visible = [...root.querySelectorAll(
              '[data-chat-flow-key]:not([data-chat-group-key]):not([data-chat-flow-kind="turn-process"])',
            )].filter((item) => (
              item.closest('[hidden]') === null
              && item.getAttribute('data-chat-flow-kind') !== null
            ))
            if (visible.length === 0) continue
            visible[visible.length - 1].setAttribute('data-dshcl-reveal', '1')
            for (let index = visible.length - 1; index >= 0; index -= 1) {
              const kind = visible[index].getAttribute('data-chat-flow-kind')
              if (kind === 'user' || kind === 'steering') {
                visible[index].setAttribute('data-dshcl-reveal', '1')
                break
              }
            }
          }
        }

        const schedule = () => {
          if (frame !== 0) return
          frame = requestAnimationFrame(() => {
            frame = 0
            patch()
          })
        }

        patch()
        const observer = new MutationObserver(schedule)
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-chat-turn', 'data-chat-flow-key', 'data-chat-group-key'],
        })
        return () => {
          observer.disconnect()
          if (frame !== 0) cancelAnimationFrame(frame)
          for (const root of sessionRoots(sessionId)) {
            for (const marked of root.querySelectorAll('[data-dshcl-reveal]')) {
              marked.removeAttribute('data-dshcl-reveal')
            }
            for (const marker of root.querySelectorAll('[data-dshcl-hidden]')) {
              marker.removeAttribute('data-dshcl-hidden')
              marker.hidden = marker.getAttribute('data-dshcl-was-hidden') === '1'
              marker.removeAttribute('data-dshcl-was-hidden')
            }
          }
        }
      }, [sessionId, hiddenKey])

      return null
    }

    function focusConversationFallback() {
      if (typeof document === 'undefined') return
      const selectors = '[contenteditable="true"], textarea, [role="textbox"]'
      for (const scope of document.querySelectorAll('[data-conversation-session]')) {
        const candidate = scope.querySelector(selectors)
        if (candidate !== null && typeof candidate.focus === 'function') {
          candidate.focus()
          return
        }
      }
      const fallback = document.querySelector(selectors)
      if (fallback !== null && typeof fallback.focus === 'function') fallback.focus()
    }

    function DialogHost({ dialog, notice, t }) {
      const active = useStore(dialog)
      const toast = useStore(notice)
      const shortcuts = useStore(fixedShortcuts)
      const [text, setText] = useState('')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const [completed, setCompleted] = useState(false)
      const [deleteMode, setDeleteMode] = useState(null)
      const previousFocus = useRef(null)
      const textareaRef = useRef(null)
      const cancelRef = useRef(null)
      const completedCloseRef = useRef(null)
      const dialogRef = useRef(null)

      useEffect(() => {
        setBusy(false)
        setError(null)
        setCompleted(false)
        setDeleteMode(null)
        if (active?.kind === 'edit') setText(active.text ?? '')
        else setText('')
        if (active !== null) {
          previousFocus.current = document.activeElement
          const timer = setTimeout(() => {
            if (active.kind === 'edit') {
              const element = textareaRef.current
              if (element !== null) {
                element.focus()
                const end = element.value.length
                try { element.setSelectionRange(end, end) } catch { /* non-text controls */ }
              }
            } else if (cancelRef.current !== null) {
              cancelRef.current.focus()
            }
          }, 0)
          return () => { clearTimeout(timer) }
        }
        const previous = previousFocus.current
        previousFocus.current = null
        if (previous !== null) {
          if (previous !== document.body
            && previous.isConnected !== false
            && typeof previous.focus === 'function') {
            previous.focus()
          } else {
            focusConversationFallback()
          }
        }
        return undefined
      }, [active])

      useEffect(() => {
        if (toast === null || toast.persistent === true) return undefined
        const timer = setTimeout(() => {
          if (notice.get()?.id === toast.id) notice.set(null)
        }, 6000)
        return () => { clearTimeout(timer) }
      }, [toast, notice])

      useEffect(() => {
        if (completed && completedCloseRef.current !== null) completedCloseRef.current.focus()
      }, [completed])

      useEffect(() => {
        if (active === null) return undefined
        const onKeyDown = (event) => {
          if (event.isComposing) return
          if (event.key === 'Escape' && !busy) {
            event.preventDefault()
            event.stopPropagation()
            dialog.set(null)
            return
          }
          if (event.key !== 'Tab' || dialogRef.current === null) return
          const focusables = [...dialogRef.current.querySelectorAll(
            'button:not(:disabled), textarea:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
          )]
          if (focusables.length === 0) return
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => { window.removeEventListener('keydown', onKeyDown, true) }
      }, [active, busy, dialog])

      const close = () => {
        if (!busy) dialog.set(null)
      }

      const saveEdit = async () => {
        if (busy || active?.kind !== 'edit') return
        if (text.trim() === '') {
          setError(t('error.empty'))
          return
        }
        setBusy(true)
        setError(null)
        try {
          const result = await active.submit(text)
          showResultWarnings(notice, result, t)
          if (result?.autoRegenerate?.error !== undefined) {
            showNotice(notice, localizedError(result.autoRegenerate.error, t), { tone: 'error' })
          }
          dialog.set(null)
        } catch (submitError) {
          setCompleted(true)
          setError(localizedError(submitError, t))
          setBusy(false)
        }
      }

      const confirmDelete = async () => {
        if (busy || active?.kind !== 'delete' || deleteMode === null) return
        setBusy(true)
        setError(null)
        try {
          const mode = deleteMode
          const result = await active.submit(mode)
          if (result?.flushed !== true) {
            setCompleted(true)
            setError(t('delete.unflushed'))
            setBusy(false)
            if (typeof active.reload === 'function') void active.reload().catch(() => {})
            return
          }
          dialog.set(null)
        } catch (submitError) {
          setError(localizedError(submitError, t))
          setBusy(false)
          if (typeof active.reload === 'function') void active.reload().catch(() => {})
        }
      }

      const confirmRegenerate = () => {
        if (busy || active?.kind !== 'regenerateConfirm') return
        const submit = active.submit
        setBusy(true)
        setError(null)
        // controller.regenerate() resolves only after the new reply finishes.
        // Close the confirmation now; the existing action flow reports results
        // or errors itself when the request returns.
        dialog.set(null)
        Promise.resolve().then(() => submit()).catch((submitError) => {
          showNotice(notice, localizedError(submitError, t), { tone: 'error' })
        })
      }

      const onTextKeyDown = (event) => {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return
        if (matchesFixedShortcut(event, shortcuts.send)) {
          event.preventDefault()
          void saveEdit()
          return
        }
        if (matchesFixedShortcut(event, shortcuts.newline)) {
          event.preventDefault()
          const target = event.target
          if (target !== null && target !== undefined && typeof target.setRangeText === 'function') {
            const start = typeof target.selectionStart === 'number' ? target.selectionStart : target.value.length
            const end = typeof target.selectionEnd === 'number' ? target.selectionEnd : start
            target.setRangeText('\n', start, end, 'end')
            setText(target.value)
          } else {
            setText(current => `${current}\n`)
          }
        }
      }

      const deleteConfirmDisabled = busy || deleteMode === null
      const deleteConfirmLabel = busy ? t('delete.deleting') : t('action.deleteTurn')
      const editCaution = active?.kind === 'edit' && active.role === 'user'
        ? t('edit.caution.user')
        : null
      const editDescribedBy = [
        editCaution === null ? null : 'dshcl-edit-caution',
        'dshcl-edit-hint',
        error === null ? null : 'dshcl-dialog-error',
      ].filter(Boolean).join(' ')
      const editShortcutHint = t('edit.hint', {
        save: fixedShortcutLabel(shortcuts.send, 'Enter'),
        newline: fixedShortcutLabel(shortcuts.newline, 'Shift+Enter'),
      })
      let body = null
      if (active?.kind === 'edit') {
        body = h(React.Fragment, null,
          h('div', { className: 'dshcl-dialog-header' },
            h('h2', { id: 'dshcl-dialog-title' },
              t(active.role === 'assistant' ? 'edit.title.assistant' : 'edit.title.user')),
            h('button', {
              type: 'button',
              className: 'dshcl-dialog-close',
              'aria-label': t('dialog.close'),
              title: t('dialog.close'),
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { if (!busy) dialog.set(null) },
            }, '×'),
          ),
          editCaution === null ? null : h('p', { id: 'dshcl-edit-caution' }, editCaution),
          h('textarea', {
            ref: textareaRef,
            className: 'dshcl-textarea',
            value: text,
            rows: 8,
            spellCheck: true,
            placeholder: t('edit.placeholder'),
            'aria-label': t(active.role === 'assistant' ? 'edit.title.assistant' : 'edit.title.user'),
            'aria-describedby': editDescribedBy,
            readOnly: busy,
            onChange: (event) => { setText(event.target.value) },
            onKeyDown: onTextKeyDown,
          }),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            h('span', { id: 'dshcl-edit-hint', className: 'dshcl-hint' }, editShortcutHint),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-secondary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: close,
            }, t('dialog.cancel')),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-primary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { void saveEdit() },
            }, busy ? t('edit.saving') : t('edit.save')),
          ),
        )
      } else if (active?.kind === 'regenerateConfirm') {
        body = h(React.Fragment, null,
          h('h2', { id: 'dshcl-dialog-title' }, t('regenerateConfirm.title')),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            h('button', {
              type: 'button',
              ref: cancelRef,
              className: 'dshcl-btn dshcl-btn-secondary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: close,
            }, t('dialog.cancel')),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-primary',
              disabled: busy,
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { void confirmRegenerate() },
            }, t('regenerateConfirm.confirm')),
          ),
        )
      } else if (active?.kind === 'delete') {
        body = h(React.Fragment, null,
          h('div', { className: 'dshcl-dialog-header' },
            h('h2', { id: 'dshcl-dialog-title' }, t('delete.title')),
            h('button', {
              type: 'button',
              className: 'dshcl-dialog-close',
              'aria-label': t('dialog.close'),
              title: t('dialog.close'),
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { if (!busy) dialog.set(null) },
            }, '×'),
          ),
          completed ? null : h('fieldset', {
            className: 'dshcl-delete-options',
            disabled: busy,
          },
            h('legend', null, t('delete.scope')),
            h('label', {
              className: 'dshcl-delete-option',
            },
              h('input', {
                id: 'dshcl-delete-mode-only',
                type: 'radio',
                name: 'dshcl-delete-mode',
                value: 'only',
                checked: deleteMode === 'only',
                disabled: busy,
                'aria-labelledby': 'dshcl-delete-only-title',
                onChange: () => { setDeleteMode('only') },
              }),
              h('span', { id: 'dshcl-delete-only-title', className: 'dshcl-delete-option-title' }, t('delete.option.current')),
            ),
            h('label', {
              className: 'dshcl-delete-option',
            },
              h('input', {
                id: 'dshcl-delete-mode-subtree',
                type: 'radio',
                name: 'dshcl-delete-mode',
                value: 'subtree',
                checked: deleteMode === 'subtree',
                disabled: busy,
                'aria-labelledby': 'dshcl-delete-subtree-title',
                onChange: () => { setDeleteMode('subtree') },
              }),
              h('span', { id: 'dshcl-delete-subtree-title', className: 'dshcl-delete-option-title' }, t('delete.option.currentAndDependents')),
            ),
          ),
          completed ? null : h('p', { id: 'dshcl-delete-warning', className: 'dshcl-warning' }, t('delete.warning')),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            completed
              ? h('button', {
                type: 'button',
                ref: completedCloseRef,
                className: 'dshcl-btn dshcl-btn-secondary',
                onClick: close,
              }, t('dialog.close'))
              : [
                h('button', {
                  key: 'delete-cancel',
                  type: 'button',
                  ref: cancelRef,
                  className: 'dshcl-btn dshcl-btn-secondary',
                  'aria-disabled': busy ? 'true' : undefined,
                  onClick: close,
                }, t('dialog.cancel')),
                h('button', {
                  key: 'delete-confirm',
                  type: 'button',
                  className: 'dshcl-btn dshcl-btn-danger',
                  disabled: deleteConfirmDisabled,
                  'aria-disabled': deleteConfirmDisabled ? 'true' : undefined,
                  onClick: () => { void confirmDelete() },
                }, deleteConfirmLabel),
              ],
          ),
        )
      }

      const describedBy = active?.kind === 'delete'
        ? [
          completed ? null : 'dshcl-delete-warning',
          error === null ? null : 'dshcl-dialog-error',
        ].filter(Boolean).join(' ') || undefined
        : active?.kind === 'regenerateConfirm'
          ? [
            error === null ? null : 'dshcl-dialog-error',
          ].filter(Boolean).join(' ') || undefined
        : active?.kind === 'edit'
          ? [
            editCaution === null ? null : 'dshcl-edit-caution',
            error === null ? null : 'dshcl-dialog-error',
          ].filter(Boolean).join(' ') || undefined
          : undefined

      return h(React.Fragment, null,
        h('style', { 'data-dshcl-style': '1' }, CSS),
        active === null || body === null ? null : h('div', {
          className: 'dshcl-backdrop',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) close()
          },
        }, h('div', {
          ref: dialogRef,
          className: 'dshcl-dialog',
          role: active?.kind === 'delete' ? 'alertdialog' : 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dshcl-dialog-title',
          'aria-describedby': describedBy,
          'aria-busy': busy ? 'true' : undefined,
        }, body)),
        toast === null ? null : h('div', {
          className: 'dshcl-notice',
          role: toast.tone === 'error' ? 'alert' : 'status',
        },
          h('span', { className: 'dshcl-notice-text' }, toast.message),
          toast.actionLabel === undefined || typeof toast.onAction !== 'function' ? null : h('button', {
            type: 'button',
            className: 'dshcl-notice-action',
            onClick: () => {
              const action = toast.onAction
              notice.set(null)
              action()
            },
          }, toast.actionLabel),
          h('button', {
            type: 'button',
            className: 'dshcl-notice-close',
            'aria-label': t('notice.dismiss'),
            title: t('notice.dismiss'),
            onClick: () => { notice.set(null) },
          }, '×'),
        ),
      )
    }

    function useConfigFormSnapshot(form) {
      const [snapshot, setSnapshot] = useState(() => form.getSnapshot())
      useEffect(() => {
        const update = () => { setSnapshot(form.getSnapshot()) }
        const unsubscribe = form.subscribe(update)
        update()
        return unsubscribe
      }, [form])
      return snapshot
    }

    function ChatlikeSettingsPanel({ configForm, view, t }) {
      const snapshot = useConfigFormSnapshot(configForm)
      const [saving, setSaving] = useState(null)
      const [failed, setFailed] = useState(null)
      if (view === 'summary' || snapshot.status !== 'ready') return null
      const values = snapshot.value ?? {}
      const writable = snapshot.writable === true
      const toggle = (field, next) => {
        if (saving !== null || !writable) return
        setFailed(null)
        setSaving(field)
        Promise.resolve(configForm.set(field, next))
          .then(saved => { if (saved === false) setFailed(field) }, () => { setFailed(field) })
          .finally(() => { setSaving(current => current === field ? null : current) })
      }
      const resetDefaults = async () => {
        if (saving !== null || !writable) return
        setFailed(null)
        setSaving('reset')
        try {
          for (const field of UI_SETTING_FIELDS) {
            const saved = await configForm.unset(field)
            if (saved === false) {
              setFailed('reset')
              return
            }
          }
        } catch {
          setFailed('reset')
        } finally {
          setSaving(null)
        }
      }
      const settingRow = (field, key, enabled) => {
        const prefix = `settings.${key}`
        const descriptionId = `dshcl-settings-${key}-description`
        return h('div', { className: 'dshcl-setting-row' },
          h('div', { className: 'dshcl-setting-copy' },
            h('div', { className: 'dshcl-setting-title' }, t(`${prefix}.title`)),
            h('div', { className: 'dshcl-setting-description', id: descriptionId }, t(`${prefix}.description`)),
            writable ? null : h('div', { className: 'dshcl-setting-readonly' }, t(`${prefix}.readOnly`)),
            failed === field ? h('div', { className: 'dshcl-setting-error', role: 'alert' }, t(`${prefix}.error`)) : null,
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'dshcl-setting-switch',
            'aria-checked': enabled ? 'true' : 'false',
            'aria-label': t(`${prefix}.title`),
            'aria-describedby': descriptionId,
            title: t(`${prefix}.title`),
            disabled: saving !== null || !writable,
            onClick: () => { toggle(field, !enabled) },
          }, h('span', { className: 'dshcl-setting-thumb' })),
        )
      }
      return h(React.Fragment, null,
        settingRow(BOLD_UI_FIELD, 'boldUi', values.boldUi !== false),
        settingRow(CHAT_MODE_ONLY_FIELD, 'chatModeOnly', values.chatModeOnly === true),
        settingRow(CONFIRM_REGENERATE_FIELD, 'confirmRegenerate', values.confirmRegenerate === true),
        h('div', { className: 'dshcl-settings-footer' },
          h('button', {
            type: 'button',
            className: 'dshcl-btn dshcl-btn-secondary',
            disabled: saving !== null || !writable,
            onClick: () => { void resetDefaults() },
          }, t('settings.reset.label')),
          h('span', { className: 'dshcl-settings-note' }, t('settings.reset.note')),
        ),
        failed === 'reset' ? h('div', { className: 'dshcl-setting-error', role: 'alert' }, t('settings.reset.error')) : null,
      )
    }

    function ExportVersionsButton({ subject, t }) {
      const target = subject?.kind === 'bundle'
        && subject.pkg?.name === SETTINGS_NAMESPACE
        && subject.pkg?.installed === true
      const [busy, setBusy] = useState(false)
      const [result, setResult] = useState(null)
      if (!target) return null
      const run = () => {
        if (busy) return
        setBusy(true)
        setResult(null)
        requestJson('/export-versions', {
          method: 'POST',
          body: '{}',
        })
          .then((answer) => {
            const count = Array.isArray(answer.exported) ? answer.exported.length : 0
            const skipped = Number.isSafeInteger(answer.skipped) ? answer.skipped : 0
            if (count === 0 && skipped === 0) {
              setResult({ tone: 'status', key: 'exportVersions.none' })
            } else if (skipped > 0) {
              setResult({ tone: 'status', key: 'exportVersions.doneSkipped', params: { count, skipped } })
            } else {
              setResult({ tone: 'status', key: 'exportVersions.done', params: { count } })
            }
            setBusy(false)
          })
          .catch(() => {
            setResult({ tone: 'error', key: 'exportVersions.error' })
            setBusy(false)
          })
      }
      return h('div', { className: 'dshcl-export-action' },
        h('button', {
          type: 'button',
          className: 'dshcl-btn dshcl-btn-secondary dshcl-export-button',
          title: t('exportVersions.description'),
          disabled: busy,
          onClick: run,
        }, busy ? t('exportVersions.busy') : t('exportVersions.label')),
        result === null ? null : h('span', {
          className: `dshcl-export-status${result.tone === 'error' ? ' dshcl-export-error' : ''}`,
          role: result.tone === 'error' ? 'alert' : 'status',
        }, t(result.key, result.params)),
      )
    }

    function apply(ctx) {
      const dialogStore = createStore(null)
      const noticeStore = createStore(null)
      const controllers = new Map()
      const configForms = typeof ctx.get === 'function' ? ctx.get('configForms') : undefined
      const settingsForm = configForms !== undefined && configForms !== null && typeof configForms.get === 'function'
        ? configForms.get(SETTINGS_NAMESPACE)
        : null
      const shortcuts = typeof ctx.get === 'function' ? ctx.get('shortcuts') : undefined
      const getComposerBlocks = () => {
        try {
          return typeof ctx.get === 'function' ? ctx.get('conversation')?.blocks : undefined
        } catch {
          return undefined
        }
      }
      const getSessionBinding = (sessionId) => {
        try {
          return typeof ctx.get === 'function' ? ctx.get('sessions')?.binding(sessionId) : undefined
        } catch {
          return undefined
        }
      }

      const controllerFor = (sessionId) => {
        let controller = controllers.get(sessionId)
        if (controller === undefined) {
          controller = createController(ctx, sessionId)
          controllers.set(sessionId, controller)
        }
        return controller
      }

      ctx.effect(() => () => {
        for (const controller of controllers.values()) controller.dispose()
        controllers.clear()
        disposeVariantPatches()
        dialogStore.set(null)
        noticeStore.set(null)
      }, 'dsh-chatlike: per-session state')

      ctx.effect(() => {
        const disposers = BUILT_IN_LOCALES.map(locale =>
          ctx.locale.register(NS, locale, locale === 'zh' ? ZH : EN))
        return () => {
          for (const dispose of disposers) dispose()
        }
      }, 'dsh-chatlike: dictionaries')

      if (settingsForm !== null) {
        ctx.effect(() => {
          const applyUiPreferences = () => {
            const snapshot = settingsForm.getSnapshot()
            const value = snapshot.status === 'ready' ? snapshot.value : undefined
            const root = typeof document === 'undefined' ? undefined : document.documentElement
            if (root !== undefined && root !== null) {
              if (value?.boldUi === false) root.setAttribute('data-dshcl-ui-weight', 'regular')
              else root.removeAttribute('data-dshcl-ui-weight')
            }
            const chatModeOnly = value?.chatModeOnly === true
            const confirmRegenerate = value?.confirmRegenerate === true
            const previous = uiPreferences.get()
            if (previous.chatModeOnly !== chatModeOnly || previous.confirmRegenerate !== confirmRegenerate) {
              uiPreferences.set({ chatModeOnly, confirmRegenerate })
            }
          }
          applyUiPreferences()
          const unsubscribe = settingsForm.subscribe(applyUiPreferences)
          return () => {
            unsubscribe()
            const root = typeof document === 'undefined' ? undefined : document.documentElement
            if (root !== undefined && root !== null) root.removeAttribute('data-dshcl-ui-weight')
            uiPreferences.set({ chatModeOnly: false, confirmRegenerate: false })
          }
        }, 'dsh-chatlike: ui preferences')

        if (typeof configForms.whileServed === 'function') {
          ctx.effect(() => configForms.whileServed([SETTINGS_NAMESPACE], () =>
            ctx.slots.inject('plugins.bundle.config', () =>
              ctx.slots.register({
                name: 'plugins.bundle.config',
                key: SETTINGS_NAMESPACE,
                locale: NS,
                inject: () => ({ configForm: settingsForm }),
              }, ChatlikeSettingsPanel),
            ),
          ), 'dsh-chatlike: plugin detail settings')
        }
      }

      const fixedCatalog = shortcuts?.fixedCatalog
      if (fixedCatalog !== undefined && fixedCatalog !== null
        && typeof fixedCatalog.getSnapshot === 'function'
        && typeof fixedCatalog.subscribe === 'function') {
        ctx.effect(() => {
          const sync = () => {
            const rows = fixedCatalog.getSnapshot()
            const byId = id => Array.isArray(rows) ? rows.find(row => row?.id === id) : undefined
            fixedShortcuts.set({
              send: byId('fixed.send') ?? DEFAULT_FIXED_SHORTCUTS.send,
              newline: byId('fixed.newline') ?? DEFAULT_FIXED_SHORTCUTS.newline,
            })
          }
          sync()
          const unsubscribe = fixedCatalog.subscribe(sync)
          return () => {
            unsubscribe()
            fixedShortcuts.set(DEFAULT_FIXED_SHORTCUTS)
          }
        }, 'dsh-chatlike: fixed shortcut references')
      }

      const injectSession = sessionId => ({
        controller: controllerFor(sessionId),
        dialog: dialogStore,
        notice: noticeStore,
        getComposerBlocks,
        getSessionBinding,
      })

      ctx.slots.inject('conversation.chat.user-actions', () =>
        ctx.slots.register({
          name: 'conversation.chat.user-actions',
          id: 'chatlike',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, UserMessageActions),
      )

      ctx.slots.inject('conversation.chat.assistant-actions', () =>
        ctx.slots.register({
          name: 'conversation.chat.assistant-actions',
          id: 'chatlike',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, AssistantMessageActions),
      )

      ctx.slots.inject('conversation.chat.turnTail', () =>
        ctx.slots.register({
          name: 'conversation.chat.turnTail',
          id: 'chatlike-turn-tail',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, UnfinishedTurnActions),
      )

      ctx.slots.inject('conversation.input.overlay', () =>
        ctx.slots.register({
          name: 'conversation.input.overlay',
          id: 'chatlike-hidden-rows',
          order: 60,
          locale: NS,
          inject: injectSession,
        }, TranscriptPatcher),
      )

      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register({
          name: 'shell.overlay',
          id: 'chatlike-dialog',
          order: 200,
          locale: NS,
          inject: () => ({ dialog: dialogStore, notice: noticeStore }),
        }, DialogHost),
      )

      ctx.slots.inject('plugins.detail.actions', () =>
        ctx.slots.register({
          name: 'plugins.detail.actions',
          id: 'chatlike-export-versions',
          order: 0,
          locale: NS,
          inject: () => ({}),
        }, ExportVersionsButton),
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms', 'shortcuts'],
      apply,
    }
  },
})
