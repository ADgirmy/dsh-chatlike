# Changelog

[中文](#中文) · [English](#english)

## 中文


### Unreleased — 2026-12-23

- **修复分享图片包含滚动条的问题。** 分享图片渲染表格、图表等可滚动内容时，不再把横向或纵向滚动条绘制进图片。
- **Goal 轮次现在可以像普通轮次一样操作。** 对话和分支树中的 Goal 轮次支持编辑、重新生成、隐藏/恢复、续写、版本切换和删除（包括树的多选批量操作）。Goal 状态与轮次计数保留在原始日志中，不会因这些操作回退；历史 Goal 提问在重放时标记为 `dsh-chatlike:goal-replay`，原始 Goal 事件保留，DSH goal fold 不会报错。



### 2.0.0 — 2026-12-23

- **⚠️重构了 Chatlike 底层分支存储结构。⚠️** 现在Chatlike的分支存储将直接依赖 DSH 的原始会话日志，不再读取 Surface 或独立储存，增强了对话信息都稳定性，优化储存空间。旧会话须手动点击插件详情页“修复损坏的会话”进行新结构迁移，否则无法使用。
- **优化树历史消息的显示。** 树的历史消息（已被压缩、不在 surface 中的消息）现在会与当前树显示在同一结构中，不再用分隔线单独分区，只以灰色显示。
- **修复进入生成中会话时的异常滚动判定。** 当存在会话流时进入会话，不再从之前的位置播放长距离滚动；贴底后的流式输出仍保持平滑跟随。
- **优化分享多选列表的定位。** 点击“多选消息”展开列表时，列表会默认滚动到当前分享消息的勾选框并尽量居中，长列表里更容易找到正在分享的消息。
- **优化了生成结束时的卡顿。** 现在生成结束时不必要的开销减少。



### 1.4.10 — 2026-12-22

- **分享允许选中多条消息。** 现在分享消息可以选中历史消息生成多消息长图。
- **树视图允许多选消息进行操作。** 现在树视图中可以多选消息进行批量隐藏或删除。
- **扩大了新分支的继承范围。** 现在通过编辑消息/续写新生成的分支会继承原消息的token信息。



### 1.4.9 — 2026-12-22

- **富文本编辑器支持脚注。** 现在富文本编辑器可以渲染和操作脚注 Markdown。对于含图片或者有多个文本块的消息暂不支持脚注。



### 1.4.8 — 2026-12-21

- **新增消息手动绑定 Git commit 功能。** 每个消息可在git绑定里手动绑定commit hash。目前只支持手动绑定，未做自动快照。该功能可关闭。
- **富文本编辑器新增消息定位按钮。** 现在富文本编辑器可以通过按钮快速定位到正在编辑的消息。
- **续写流式支持实时渲染 LaTeX 公式。** LaTeX 公式可在续写流式里实时渲染。



### 1.4.7 — 2026-12-21

- **修复了可能导致会话损坏的重大异常。** 修复了一个插件在写入 turn 时与 DSH 逻辑对不上的问题。已损坏会话可通过插件详情”修复损坏的对话“按钮修复。
- **续写流式支持实时 Markdown 渲染。** 续写流式过程中支持实时渲染 Markdown，复用了DSH原生的 Markdown 风格，改进预览体验。
- **修复续写流式的显示异常问题。** 修复在前文含有 Markdown，特殊内容时续写流式可能不显示的问题。
- **优化富文本编辑器的回退逻辑。** 现在富文本编辑器遇到无法识别的 Markdown 时，会按照块回退，而不是整个文本都回退。
- **合并可视化与源码模式。** 富文本编辑器的源码模式不再使用单独的文本框：它复用同一个可视化编辑区，只把 Markdown 显示为未渲染的源文本；图片仍保留在原位置。
- **优化富文本编辑器的长消息编辑体验。** 编辑器移到输入区状态栏固定可见，不会随滚动消失。
- **修复更早消息加载的异常。** 不再错误隐藏 DSH 自带的“加载更早”历史分页条；在更早历史页进入事件窗口前，会按 Chatlike 的隐藏回合集合过滤掉不在当前分支、已删除或被替代的回合，正常的历史加载与分页继续工作。



### 1.4.6 — 2026-12-21

- **优化了流式过程中的性能表现。** 减少了流式过程中的额外性能开销，正文流式和工具调用不再明显掉帧。
- **优化流式动画的收尾动画。** 流式动画结束后额外增加了平滑过渡。

### 1.4.5 — 2026-12-20

- **修复不同分支上下文占用的异常统计。** 分支编辑、切换或重新生成后，模型上下文占用不再异常增长，用量统计也更准确。
- **优化了流式动画的平滑度。** 流式动画的滚动更加平滑。
- **修复思考标识会出现在正文的问题。** 回答正文开始后不再异常显示“深度求索中，用时x秒”；

### 1.4.4 — 2026-12-20

- **新增切换动画和流式动画。** 设置页新增“动画”分组和“切换动画”开关（默认开启）；版本切换、重新生成、编辑保存、删除和视图切换都可使用切换动画，流式生成过程中可使用流式动画。动画跟随系统的“减少动态效果”。
- **优化重新生成结束后的 UI 延迟。** 重新生成结束时，版本切换和消息按钮更早恢复。
- **修复顶部滚动会触发历史消息加载的问题。** 不同分支滚动到的顶部时，不再会误触发 DSH 的历史消息加载机制。

### 1.4.3 — 2026-12-20

- **优化删除消息后的短暂闪烁。** 删除消息后，旧消息下方不再短暂出现重复内容。
- **优化短操作时的视觉表现。** 切换版本、删除、保存编辑和隐藏版本时，按钮会处于静默禁用，不再闪烁变灰；耗时较长的操作仍显式禁用。
- **隐藏版本更容易分辨。** 隐藏标记简化为“隐藏”，隐藏版本的正文整体去色并半透明。

### 1.4.2 — 2026-12-20

- **支持上文包含 Goal 轮次的普通消息的续写。** 普通消息上文的 Goal 轮次加入了文本映射，使其能够进入续写上文；Goal 轮本身仍保持只读。
- **优化续写报错提示。** 续写失败现在会包含具体原因。
- **优化UI按钮的悬浮文本样式。** 消息按钮的悬浮提示现在保持与 DSH 风格一致。

### 1.4.1 — 2026-12-20

- **集中优化了静默状态下和多分支会话切换时的性能。** 减少了静默状态下的额外开销，优化多分支会话的逻辑复杂度。
- **修复覆盖消息时的分支归属错误。** 开启“覆盖原消息”后，编辑回答或续写时会正确继承后续消息。
- **插件详情页新增“修复损坏的会话”。** 把原本ai修bug时过度防御乱加的“自动修复”“自动兼容”统一改成显式按钮，使得会话性能不再被拖累。
- **“树”优化搜索 UI。** 分支树搜索现在不会挤占其他ui的位置，而是改为覆盖。
- **修复“仅聊天模式”下树视图仍然能隐藏或删除消息的问题。** 开启“仅聊天模式下启用 Chatlike ”后，非聊天模式的会话不再支持隐藏或删除消息。
- **优化插件详情页布局。** 插件详情页布局更紧凑，不再和README混合。

### 1.4.0 — 2026-12-20

- **新增“编辑模型消息时覆盖原消息”和“续写消息时覆盖原消息”设置。** 开启后，编辑或续写会用新内容替换旧版本，分支数量保持不变（默认关闭）。
- **优化分支切换、重新生成和保存编辑的视觉表现。** 相关操作不再出现明显闪烁、跳动或闪现消息的现象，滚动位置更稳定。
- **改善了模型消息编辑器的体验。** 编辑器布局、链接、公式、表格操作和源码切换的逻辑更严密，不再出现歧义。
- **优化续写流式的视觉表现。** 续写流式的帧率现在更快，对齐dsh原生流式。

### 1.3.1 — 2026-12-19

- **续写支持实时流式输出。** 续写内容可直接接在原回答中流式出现，且支持随时停止。
- **清除了消息上下文的额外巨大负担。** 以前隐藏分支会把大量空白字符作为上文发送给模型，现在已全部过滤。
- **消息编辑器支持更多 Markdown。** 新增嵌套列表、引用、围栏代码块、Setext 标题、引用式链接等语法；带图片的续写也能继续可视化编辑。

### 1.3.0 — 2026-12-19

- **新增“树”视图。** 新增对话分支的树状结构视图，可查看整段对话的提问、回答和后续分支。支持展开/收起、搜索与筛选、给版本命名和写备注。对话视图下新增“在树中查看”，树中也支持“在对话中查看”。

### 1.2.3 — 2026-12-18

- **拆分分支按钮新增确认窗口。** 插件详情页的“拆分所有分支会话”现在先要求确认并提示不可逆。
- **优化UI和界面视觉细节。** 优化编辑器、确认弹窗和分享窗口的按钮与布局调整。

### 1.2.2 — 2026-12-18

- **修复代码块可视化编辑判定。** 代码块包含 Markdown 符号或缺少闭合围栏时，会自动补齐格式。代码块支持编辑标题。

### 1.2.1 — 2026-12-18

- **新增实验性功能设置。** 设置分为“通用设置”和“实验性功能”，并新增“允许在模型消息中插入图片”开关（默认关闭，可能不完全受 DSH 支持）。
- **优化编辑链接和 LaTeX 公式的体验。** 光标移到链接或公式旁时会自动打开对应工具，可直接原地修改。
- **修复编辑和分享中的各种问题。** 修复版本切换后点击编辑报错、含图片的消息续写后无法重新生成、分享图片中公式显示与 DSH 不一致等问题。

### 1.2.0 — 2026-12-18

- **新增“续写”功能。** 可选择续写消息，使内容从当前回答末尾继续生成，结果保存为新分支；可在设置中开启“续写前确认”，生成中可停止并保留已生成内容。
- **新增“分享”功能。** 可导出包含提问、会话标题和本轮详情的 PNG 图片。

### 1.1.0 — 2026-12-18

- **新增无缝富文本编辑器。** 编辑模型消息时，可无缝进入编辑器，支持标题、列表、代码块、表格、LaTeX 公式、链接等格式，支持撤销/重做、源码模式与快捷键。
- **优化用户消息编辑的原生体验。** 取消编辑弹窗，改为复用dsh原生输入框，保留附件、模型、推理等级、权限和 `@` 引用等控件，每条消息可保存独立草稿，保存后立即重新生成。
- **不再支持 Goal 轮次的操作。** Goal 轮及其工具调用历史保持只读，避免与 DSH 严格的校验冲突。

### 1.0.0 — 2026-12-17

- **正式发布。** 评估发布了第一个稳定性版本。

### 0.9.7 — 2026-12-17

- **优化轮次导航的表现。** 轮次导航只保留当前分支；向上加载更早历史时不再翻出隐藏分支。

### 0.9.6 — 2026-12-17

- **修复隐藏的消息会出现操作按钮的问题。** 隐藏或切换后的旧消息不再出现多余的操作按钮。

### 0.9.5 — 2026-12-17

- **修复其它会话忙碌状态判定的异常。** 更多系统提示不会再让会话一直显示正在等待或生成。
- **优化后续消息在删除原消息时的继承判定。** 保留后续消息时，版本编号按被删除版本原来的位置合并，不会错位。

### 0.9.4 — 2026-12-17

- **修复模型权限变更导致会话忙碌状态的判定异常。** 修改审批或权限设置后，会话会正常恢复为空闲。

### 0.9.3 — 2026-12-17

- **优化原生重新生成时的输入体验。** 原生重新生成期间，输入框恢复原生行为，可继续排队或插话，原生停止按钮保持可用；直接重新生成和分支操作仍会锁定输入框。
### 0.9.2 — 2026-12-17

- **修复旧会话的分支消息显示异常。** 受影响的分支记录会在加载会话时自动修正。
### 0.9.1 — 2026-12-17

- **支持隐藏消息的编辑操作。** 隐藏消息仍可正常编辑；
- **修复切换分支时的异常显示问题。** 切回某个消息时不再显示其他分支消息的内容。

### 0.9.0 — 2026-12-17

- **完善核心内容。** 现在可以直接在 DSH 中编辑、重新生成、切换、隐藏和删除消息，同时保留完整的分支历史。




完整行为参考：[docs/REFERENCE.md](docs/REFERENCE.md)

---

## English

### Unreleased — 2026-12-23

- **Fixed scrollbars appearing in shared images.** Tables, charts, and other scrollable content no longer render horizontal or vertical scrollbars into the exported image.
- **Goal turns can now be operated on like ordinary turns.** Goal rounds in Chat and the branch tree support editing, regeneration, hiding/showing, continuation, switching, and deletion (including tree multi-select batch operations). Goal state and round counters remain in the raw log and are not rolled back by these operations; replayed historical Goal prompts are marked `dsh-chatlike:goal-replay` while original Goal events remain, so DSH's goal fold does not reject the log.

### 2.0.0 — 2026-12-23

- **⚠️ Rebuilt Chatlike's underlying branch storage. ⚠️** Chatlike's branch storage now relies directly on DSH's raw session logs, no longer reading the surface or a separate content store, improving conversation-data stability and reducing storage usage. Older sessions must be migrated manually by clicking **Repair damaged sessions** on the plugin details page; otherwise they cannot be used.
- **Improved the display of historical tree messages.** Historical messages in the tree (messages compacted out of the surface) now appear in the same tree structure, with no separate divider section and only gray styling.
- **Fixed abnormal scrolling when entering a generating session.** Entering a session with an active stream no longer plays a long scroll from a previous position; streaming output continues to follow the bottom smoothly after landing.
- **Improved positioning in the Share multi-select list.** When **Select messages** expands the list, it now scrolls to and centers the checkbox of the message being shared, making that message easier to find in long lists.
- **Reduced stutter when generation finishes.** Unnecessary work at the end of generation is now reduced.

### 1.4.10 — 2026-12-22

- **Sharing now supports selecting multiple messages.** The Share dialog can now select multiple messages from the history to generate a multi-message long image.
- **The tree view now supports multi-selecting messages for actions.** Multiple messages can now be selected in the tree view for batch hiding or deletion.
- **Expanded inheritance for new branches.** Branches newly created by editing or continuing a message now inherit the original message's token information.

### 1.4.9 — 2026-12-22

- **The rich-text editor now supports footnotes.** The rich-text editor can now render and edit footnote Markdown. Footnotes are not yet supported for messages with images or multiple text blocks.

### 1.4.8 — 2026-12-21

- **Added manual Git commit binding for messages.** Each message can manually bind commit hashes in Git bindings. Only manual binding is supported; no automatic snapshots are taken. This feature can be disabled.
- **Added a “Go to edited message” button to the rich-text editor.** The rich-text editor can now quickly jump to the message being edited.
- **Streaming continuations support live LaTeX formula rendering.** LaTeX formulas can now render in real time during streaming continuations.

### 1.4.7 — 2026-12-21

- **Fix a critical issue that could corrupt sessions.** Fixed a case where the plugin's turn writes did not match DSH's logic. Damaged sessions can now be repaired with the button on the plugin detail page.
- **Streaming continuations support live Markdown rendering.** Continuation streams now render Markdown in real time, reusing DSH's native Markdown style and improving the preview experience.
- **Fix display issues in streaming continuations.** Fixed an issue where streaming continuations could fail to display when earlier text contains Markdown or special content.
- **Improve the rich-text editor's fallback behavior.** When the rich-text editor encounters unrecognized Markdown, it now falls back block by block instead of falling back for the entire text.
- **Merged visual and source modes.** Source mode in the rich-text editor no longer uses a separate text box: it reuses the same visual editing area and only displays Markdown as unrendered source text; images remain in place.
- **Better editing for long messages in the rich-text editor.** The editor moves to the input area's status bar, stays visible, and does not scroll out of view.
- **Fix earlier-history loading.** DSH's built-in “Load earlier” history pager is no longer wrongly hidden; before an older history page enters the event window, Chatlike filters out turns outside the current branch, deleted turns, and superseded turns using Chatlike's hidden-turn set, and normal history loading and pagination continue to work.

### 1.4.6 — 2026-12-21

- **Improved streaming performance.** Reduced extra performance overhead during streaming; text streaming and tool calls no longer drop frames noticeably.
- **Improved the streaming animation's ending.** Added an extra smooth transition after the streaming animation ends.

### 1.4.5 — 2026-12-20

- **Fix abnormal context usage.** After branch edits, switches, or regeneration, model context usage no longer grows abnormally, and usage statistics are more accurate.
- **Improved streaming animation smoothness.** Streaming animation scrolling is smoother.
- **Fix the thinking indicator appearing in the reply body.** After the reply body begins, “Deep diving for …” no longer appears incorrectly.

### 1.4.4 — 2026-12-20

- **New switch and streaming animations.** Settings now includes an Animation group and a Switch animation toggle (enabled by default); switch animations are available for version switches, regeneration, edit saving, deletion, and view switching, and streaming animations can be used during streaming generation. Animations follow the system's “reduce motion” setting.
- **Reduce UI delay after regeneration finishes.** When regeneration ends, version switching and message buttons become available sooner.
- **Fix history loading triggered by scrolling to the top.** Scrolling to the top in different branches no longer mistakenly triggers DSH's history loading mechanism.

### 1.4.3 — 2026-12-20

- **Reduce brief flicker after deleting a message.** After a message is deleted, duplicate content no longer briefly appears below the old messages.
- **Smoother visuals during quick actions.** During version switching, deletion, edit saving, and version hiding, buttons are silently disabled instead of flickering gray; longer operations remain visibly disabled.
- **Hidden versions are easier to recognize.** The hidden badge is simplified to “Hidden”, and hidden version bodies are desaturated and semi-transparent.

### 1.4.2 — 2026-12-20

- **Support continuing ordinary messages whose earlier history contains Goal turns.** Goal turns in the history above an ordinary message now receive text mapping so they can enter the continuation context; Goal turns themselves remain read-only.
- **Better continuation error notices.** Continuation failures now include the specific reason.
- **Improve UI button tooltip styling.** Message button tooltips now match DSH's style.

### 1.4.1 — 2026-12-20

- **Focused performance improvements for idle states and multi-branch session switching.** Reduced extra overhead while idle and simplified the logic complexity of multi-branch sessions.
- **Fix branch ownership when overwriting messages.** With “Overwrite original message” enabled, editing a reply or continuing now correctly inherits later messages.
- **New “Repair damaged sessions” on the plugin detail page.** The over-defensive “auto-repair” and “auto-compatibility” behavior added by the AI while fixing bugs has been consolidated into explicit buttons, so session performance is no longer dragged down.
- **Improve the Tree search UI.** Branch-tree search no longer takes space from other UI and now overlays it.
- **Fix the Tree view still allowing messages to be hidden or deleted in Chat-only mode.** With “Enable Chatlike only in Chat mode” on, sessions outside Chat mode no longer support hiding or deleting messages.
- **Improve the plugin detail page layout.** The plugin detail page is more compact and no longer mixed with the README.

### 1.4.0 — 2026-12-20

- **New “Overwrite model messages when editing” and “Overwrite messages when continuing” settings.** When enabled, editing or continuing replaces the old version with the new content without changing the number of branches (off by default).
- **Improved visuals for version switching, regeneration, and edit saves.** These operations no longer noticeably flicker, jump, or flash messages, and scroll position is more stable.
- **Improved model-message editor experience.** The editor layout, links, formulas, table operations, and source-mode switching are more consistent and no longer ambiguous.
- **Improved visuals for streaming continuations.** Continuation streaming now has a higher frame rate, aligned with DSH's native streaming.

### 1.3.1 — 2026-12-19

- **Continuations support live streaming.** Continuation content can stream directly into the original reply and can be stopped at any time.
- **Removed a huge extra burden on message context.** Previously, hidden branches sent large amounts of whitespace to the model as context; all of it is now filtered out.
- **The message editor supports more Markdown.** Added nested lists, block quotes, fenced code blocks, Setext headings, reference-style links, and more; continuations with images also remain visually editable.

### 1.3.0 — 2026-12-19

- **New Tree view.** Added a tree-structured view of conversation branches that shows the prompts, replies, and later branches of the whole conversation. Supports expand/collapse, search and filtering, version naming, and notes. Chat view gains “View in tree”, and Tree also supports “View in chat”.

### 1.2.3 — 2026-12-18

- **Branch split button now opens a confirmation dialog.** “Split all branch conversations” on the plugin detail page now requires confirmation and warns that the action is irreversible.
- **UI and visual detail improvements.** Adjusted buttons and layout in the editor, confirmation dialogs, and Share window.

### 1.2.2 — 2026-12-18

- **Fix code-block visual editing detection.** When a code block contains Markdown symbols or lacks a closing fence, formatting is now completed automatically. Code block titles are editable.

### 1.2.1 — 2026-12-18

- **New experimental feature settings.** Settings are divided into “General settings” and “Experimental features”, with a new “Allow inserting images into model messages” switch (off by default; may not be fully supported by DSH).
- **Improved editing of links and LaTeX formulas.** Moving the cursor beside a link or formula opens the corresponding tool, allowing direct in-place editing.
- **Fix various editing and sharing issues.** Fixed errors when clicking edit after a version switch, messages with images becoming non-regenerable after continuation, and formula rendering in shared images not matching DSH.

### 1.2.0 — 2026-12-18

- **New Continue feature.** You can choose to continue a message so content keeps generating from the end of the current reply, with the result saved as a new branch; enable “Confirm before continuing” in settings, and you can stop during generation while keeping generated content.
- **New Share feature.** Export a PNG image including the prompt, conversation title, and current-turn details.

### 1.1.0 — 2026-12-18

- **New seamless rich-text editor.** When editing a model message, you enter the editor seamlessly, with support for headings, lists, code blocks, tables, LaTeX formulas, links, and more, plus undo/redo, source mode, and keyboard shortcuts.
- **Improved the native experience for editing user messages.** Removed the edit popup and reused DSH's native composer, keeping controls for attachments, model, reasoning effort, permissions, and `@` references; each message can save an independent draft, and saving immediately regenerates the reply.
- **Goal turns are no longer operable.** Goal turns and their tool-call history remain read-only to avoid conflicts with DSH's strict validation.

### 1.0.0 — 2026-12-17

- **Official release.** Released the first stable version after evaluation.

### 0.9.7 — 2026-12-17

- **Improved turn navigation.** Turn navigation keeps only the current branch; loading earlier history upward no longer reveals hidden branches.

### 0.9.6 — 2026-12-17

- **Fix action buttons appearing on hidden messages.** Hidden or switched-away old messages no longer show extra action buttons.

### 0.9.5 — 2026-12-17

- **Fix incorrect busy-state detection in other cases.** More system notices no longer leave the session stuck showing waiting or generating.
- **Improved inheritance handling when later messages are kept after deleting the original message.** When later messages are kept, version numbers merge at the deleted version's original position and no longer shift.

### 0.9.4 — 2026-12-17

- **Fix busy-state detection after model permission changes.** After changing approval or permission settings, the session returns to idle normally.

### 0.9.3 — 2026-12-17

- **Improved the typing experience during native regeneration.** During native regeneration, the composer returns to its native behavior so you can keep queueing or steering, and the native Stop button remains available; direct regeneration and branch operations still lock the composer.

### 0.9.2 — 2026-12-17

- **Fix branch message display issues in old sessions.** Affected branch records are corrected automatically when the session loads.

### 0.9.1 — 2026-12-17

- **Support editing hidden messages.** Hidden messages can still be edited normally.
- **Fix display issues when switching branches.** Switching back to a message no longer shows content from other branches.

### 0.9.0 — 2026-12-17

- **Complete the core features.** You can now edit, regenerate, switch, hide, and delete messages directly in DSH while preserving the full branch history.

[Full behavior reference](docs/REFERENCE.md)
