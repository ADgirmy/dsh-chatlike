# Changelog

## 1.2.3 — 2026-12-18

### 中文
- **调整分支拆分操作并增加不可逆确认。** 插件详情页按钮由“导出各版本会话”改名为“拆分所有分支会话”；点击后先弹出“确认拆分所有分支为独立会话？”确认框，并以小字提示“此操作不可逆！”。选择“取消”不会发送请求，只有“确认”才会执行拆分。
- **调整模型回复编辑器的操作按钮位置。** “取消”和“保存”移出主工具栏，放到其下一行并右对齐；从左到右依次为“取消”“保存”。
- **居中确认弹窗内容并让窗口贴合文字。** “确认重新生成？”“确认开始续写？”和“确认拆分所有分支为独立会话？”三个确认窗口的标题、说明文字及底部按钮统一居中，确认按钮文案统一为“确认”；窗口宽度改为随内容收缩，不再固定占满 560px。
- **调整分享消息窗口的选项布局。** 删除标题下方的说明文字；把“包含提问”“显示会话标题”“显示本轮详情”三个勾选框移到标题下方并紧密并排，不再分散在预览区下面或撑满整行。
- **为续写设置专用的输入框提示。** 续写进行中，下方禁用的输入框显示“正在续写消息，可能需要等待一段时间”；直接重新生成和普通分支操作仍显示原来的忙碌提示。

### English
- **Rename the branch-splitting action and require confirmation.** The plugin detail page button is now **Split all branch conversations**. Clicking it first opens a **Split all branches into independent conversations?** dialog with the small warning **This action cannot be undone!**. Cancel sends no request; only Confirm runs the split.
- **Move the reply editor’s action buttons to a separate right-aligned row.** Cancel and Save now sit on their own row below the main toolbar, with Cancel on the left and Save on the right.
- **Center confirmation dialog content and fit the window to it.** The titles, supporting text, and footer buttons of the Regenerate, Continue, and Split-all-branches confirmation dialogs are centered, and their Confirm button text is unified to **Confirm**; their width now shrinks to the content instead of always filling 560px.
- **Tidy the Share message window.** Remove the explanatory line under the title and move the Include question, Show conversation title, and Show turn details checkboxes together directly below the title, closely grouped instead of spread across a row beneath the preview.
- **Use a continuation-specific composer notice.** While a continuation is running, the blocked composer shows “正在续写消息，可能需要等待一段时间” instead of the generic branch-update/direct-regeneration notice; those other operations keep their original busy text.

## 1.2.2 — 2026-12-18

### 中文
- **修复代码块内的 Markdown 文本导致回复无法进入可视化编辑的问题。** 与 DSH 所用 Markdown 解析一致，围栏代码块没有合法闭合行时会一直延伸到文末；闭合行后紧跟非空文本（例如反引号后直接接正文）不会被视为闭合。编辑器不再把这种内容判定为不支持的 Markdown，而是把整个残段保留为同一个代码块；代码块里的 `#`、`**`、`>` 等只作为代码显示，不会当作文档结构解析。保存时会补齐合法的闭合围栏，并在代码本身含反引号时自动使用更长的围栏以保持内容不变。

### English
- **Fix reply editing falling back as unsupported when a code block contains Markdown-looking text.** Matching the Markdown parser DSH uses, a fenced code block without a valid closing line now extends to the end of the document; a closing-looking line followed immediately by non-whitespace text is not a close fence. The editor keeps that whole remainder as one code block instead of rejecting the reply, so `#`, `**`, `>` and similar text inside the block stays literal code and is not parsed as document structure. Saving adds a valid closing fence and uses a longer fence when the code itself contains backticks, preserving the content.

## 1.2.1 — 2026-12-18

### 中文
- **新增“允许模型消息中插入图片”实验性开关并分组设置。** Chatlike 详情页现在分为“通用设置”（加粗图标、仅聊天模式、重新生成前确认、续写前确认）与“实验性功能”（插入图片与图片文本映射）。新开关 `assistantImageInsertionEnabled` 是默认关闭的 volatile boolean，并在说明中警告：模型消息内插入图片并不完全被 DSH 支持，开启后可能损坏消息。关闭时，模型回复编辑器不渲染“添加图片”按钮，插入函数也直接返回；开启后才显示按钮。原先的图片映射开关与替换文本框只在总开关开启后显示；“恢复默认设置”也会一并清除新开关。
- **修复版本切换后点击编辑仍报“这条消息暂时不能创建新版本”的重复实例竞争。** 重放留下多份同 messageId 的助手操作栏，它们都会因 `inlineEditing.messageId` 相同而渲染 `InlineReplyEditor`；即使节点查找已选到可见消息行，多个实例也会抢同一个可见 Markdown 根：第一份隐藏根节点并插入编辑器，其余实例随后找不到目标并显示错误。现在挂载前检查本实例的 `shellRef` 是否位于隐藏的 flowItem 内，隐藏副本直接退出，只有可见操作栏能挂载编辑器。
- **修复重放后编辑消息误报“这条消息暂时不能创建新版本”的问题。** DSH 重放会保留多个共享同一 messageId 的 `assistant-step` 节点；旧节点在 Chat snapshot 里仍可能是 `visibility: visible`，但它的 flowItem 已被 Chatlike 按 `hiddenTurns` 隐藏。`findChatNodeKey` 之前取第一个匹配项，`findInlineReplyTarget` 因而只能看到 `display: none` 的旧根节点并失败。现在会把 controller state 的 `hiddenTurns` 传入 `findChatNodeKey`／`findChatUserNode`（覆盖 VariantPatchBridge、InlineReplyEditor、ComposerEditBar、EditDock 等调用点），先排除隐藏回合，再优先 `visibility: visible` 和最新 `anchorSeq`。
- **修复图片消息续写后无法重新生成。** `canRegenerate` 现在允许连续 text／image 可编辑区域中的多个文本块（例如原消息为文本→图片→文本、续写又接到最后文本之后）。原生重新生成仍重建整轮回答；直接回退路径用新回答替换整段 text／image 区域，不会因 `replaceTextContent` 只接受单一文本块而报错或误判不可用。普通单文本回答继续保持原有行为。
- **修复分享图片中的 LaTeX 公式与 DSH 原生渲染不一致。** html-to-image 导出时不再跳过网页字体，而是嵌入 DSH 的 KaTeX 字体后栅格化，让分数、根号及求和／积分上下限等恢复原生字形与度量。
- **模型消息编辑器的上下文工具。** 创建链接或 LaTeX 公式后表单会留在原处并预填内容；把光标移到已有链接旁、行内／块级公式旁或选中公式时，会自动弹出对应的链接或 LaTeX 工具，分别预填 URL／显示文本和原 LaTeX，并原位更新链接（改文本或地址不重复插入）或公式节点。上下文表单不会抢走编辑器焦点，保存仍可用；离开元素后关闭，取消后再次点击元素可重开。表格的行列增删和对齐工具条仍在进入表格时显示。

### English
- **Add an experimental “Allow inserting images in model messages” switch and group the settings.** The Chatlike detail page now has **General settings** (bold icons, Chat-mode-only visibility, confirm-before-regenerating, confirm-before-continuing) and **Experimental features** (image insertion and image-to-text mapping). `assistantImageInsertionEnabled` is a volatile boolean defaulting to off, and its description warns that inserting images into model messages is not fully supported by DSH and may corrupt messages. When off, the reply editor does not render Add images and the insertion function returns early; when on, the button becomes available. The previous image-mapping switch and replacement-text field appear only after the master switch is on; Restore default settings clears the new switch too.
- **Fix the remaining “this message cannot create a new version” error after a version switch caused by duplicate editor instances.** Replay leaves several assistant action rows for one messageId, and all of them rendered `InlineReplyEditor` while `inlineEditing.messageId` matched. Even after node lookup picked the visible node, the instances raced for the same visible Markdown root: the first hid the root and inserted its editor, while the rest found no target and showed the error. Attach now checks whether its own `shellRef` is inside a hidden flowItem and returns early for hidden copies, so only the visible action row can mount the editor.
- **Fix the false “this message cannot create a new version” error after replay.** DSH replays keep several `assistant-step` nodes sharing one messageId; an old copy can still have `visibility: visible` in the Chat snapshot even though Chatlike has already hidden its flowItem via `hiddenTurns`. `findChatNodeKey` previously picked the first match, so `findInlineReplyTarget` only saw a `display: none` root and failed. Controller-state `hiddenTurns` is now passed into `findChatNodeKey` / `findChatUserNode` (including VariantPatchBridge, InlineReplyEditor, ComposerEditBar and EditDock), excluding hidden turns first and then preferring a `visibility: visible` node with the latest `anchorSeq`.
- **Fix replies becoming non-regenerable after continuing a message with an inserted image.** `canRegenerate` now accepts multiple text blocks inside a continuous editable text/image region (for example text → image → text with continuation appended to the last text block). Native regeneration still recreates the whole turn; the direct fallback replaces the complete text/image region with the new reply text instead of failing in the single-text-block-only `replaceTextContent` path.
- **Fix LaTeX math differing from native DSH rendering in shared images.** The html-to-image export no longer skips web fonts and embeds DSH’s KaTeX fonts before rasterizing, restoring native glyphs and metrics for fractions, radicals and sum/integral limits.
- **Contextual editor tools for links and LaTeX.** Creating a link or math formula now leaves its form open with the created values; moving the caret beside an existing link or inline/display math node (or selecting math) automatically opens the matching link or LaTeX tool prefilled with the URL/display text or original LaTeX, and applies changes in place instead of inserting duplicates. The contextual form does not take editor focus and Save remains available; it closes when the caret leaves the element and reopens when the same element is clicked after cancelling. Table row/column and alignment tools still appear inside a table.

## 1.2.0 — 2026-12-18

### 中文
- **续写回答。** 回答操作栏新增“续写”：把当前回答版本的完整 content 作为 assistant 前缀继续生成，不插入“继续”用户消息；流式 reasoning／text 直接接到末尾同类型 block，结果保存为新的 branch2（kind 为 continue），原版本不变。未完成的 tool-call 不进入前缀或新版本；已完成的 tool-call 会连同匹配的 tool result 一起发送。 续写期间新增的 reasoning 会合回已有 reasoning block 或放在 text 前，不会把文本拆成多个区块，让续写后的回答仍可编辑和重新生成。 续写完成前会先通知页面隐藏将被替换的旧行，再提交路径切换，避免完成时在下方闪出相同的重放消息。 续写期间输入框的发送按钮会被同款停止按钮覆盖；停止后续写的部分内容会保留为新的未完成版本。 设置中新增“续写前确认”：开启后点击续写先显示“确认开始续写？”，可选“取消”或“开始”。
- **分享回答为图片。** 回答操作栏新增“分享”按钮，打开带实际 PNG 预览的分享窗口；可勾选“包含提问”并导出图片。分享图优先直接克隆 DSH 已渲染的回答 DOM，和原生聊天排版一致（保留公式、脚注等完整 Markdown）；不可用时回退到内嵌 Tiptap。图片由内嵌的 html-to-image 生成。提问显示为 DSH 原生气泡并支持图片／文件附件，回答排版向 DSH Markdown 的字体与间距 token 对齐。分享窗口还新增“显示会话标题”和“显示本轮详情”复选框，在用户气泡上方显示会话标题及模型、耗时、步数（并尽可能带工具调用、子代理、token 用量）；续写、编辑、未完成等非 DSH 原生回合不提供详情。

### English
- **Continue reply.** A Continue action sends the complete current reply content as an assistant prefix, with no synthetic “continue” user prompt; streamed reasoning/text joins the trailing same-type block and the result is saved as a new branch2 with kind continue. Unresolved tool calls are dropped from the prefix/new version, while completed tool calls carry their matching tool results. New reasoning is merged into the existing reasoning block (or placed before the text), keeping one editable text region after a continuation. Before committing the final path switch, the page now gets a state read that hides the rows about to be replaced, removing the duplicate replay message that flashed below. While a continuation runs, the composer Send button is covered by the matching Stop button; stopping preserves the partial continuation as a new unfinished version. A new “Confirm before continuing” setting shows a Start-continuation? dialog with Cancel and Start before the request is sent.
- **Share a reply as an image.** A Share action in the reply bar opens a dialog with an actual PNG preview, an Include question option, and an Export image action. The card preferentially clones DSH’s already-rendered answer DOM so the result matches the native transcript (including math and footnotes); it falls back to the bundled Tiptap renderer only when that snapshot is unavailable. PNG export uses the bundled html-to-image runtime. Prompt rows follow DSH’s native bubble and show image/file attachments; answer typography follows DSH Markdown tokens. The dialog also offers Show conversation title and Show turn details checkboxes above the user bubble, including model, duration, steps and any available tool-call, subagent and token counts; non-native flows such as continuation and edit do not offer turn details.


## 1.1.0 — 2026-12-18

### 中文

- **模型回复的会话内富文本编辑。** 使用随客户端打包的 Tiptap／ProseMirror 编辑器原地编辑回复；支持标题、段落、加粗／斜体／删除线／行内代码、链接、引用、无序／有序／任务列表、代码块、行内与块级数学公式和 GFM 表格。提供撤销／重做、分隔线、换行、清除格式、表格行列与整列对齐工具、源码切换和快捷键。
- **回答图片进入有序 text／image blocks。** 编辑器显示回答原有的图片，并支持在顶层段落中插入、移除新图片；保存时保留思考、工具调用、图片引用及其他未知／自定义内容块。纯图片无正文回答仍不支持编辑。
- **用户消息的编辑模式。** 直接使用 DSH 原生输入框编辑提问：可按消息保存独立草稿，处理 `@` 引用和附件，保留模型／推理等级／权限控件，并用发送按钮或圆形铅笔保存并重新生成。
- **版本内容快照。** 回答版本保存完整 `content`，切换、编辑、重新生成和分支操作保留原 block 顺序及非文本内容；编辑提问时可以携带自己的附件。
- **目标轮次保护。** `/goal` 及其相关工具调用轮次作为只读历史进入版本树，普通消息仍可操作。
- **设置。** 新增“将模型消息中的图片映射成文本”和“重新生成前确认”；图片映射默认开启，占位文本可由用户修改，默认 `[image]`，只影响请求侧，不改聊天记录或其他 provider。
- **本地文件链接。** 视觉编辑器接受 DSH 风格的本地文件链接（相对路径、盘符与反斜杠路径、行号后缀、百分号转义及含空格路径），Tiptap 的链接校验与编辑表单使用同一规则。
- **代码块与表格显示。** 编辑区内的代码块显示来自围栏 info string 的语言标题与复制按钮，表格采用 DSH Markdown 的字号、分隔线和宽表滚动样式；对应的围栏语言与表格对齐仍正常往返 Markdown。
- 更新第三方声明与完整行为参考；166 个逻辑／路由／Client 模块测试和 13 个真实 DSH 契约检查通过。


### English

- **In-place rich-text editing for model replies.** Replies open in a bundled Tiptap/ProseMirror editor with headings, paragraphs, emphasis/strikethrough/inline code, links, block quotes, bulleted/ordered/task lists, code blocks, inline and display math, and GFM tables. Also includes undo/redo, horizontal rule, line break, clear formatting, table row/column and whole-column alignment tools, source-mode switching, and keyboard shortcuts.
- **Reply images are ordered text/image blocks.** Existing reply images render as editor nodes; new images can be inserted in top-level paragraphs or removed. Saves preserve reasoning, tool calls, image references, and unknown/custom blocks. Image-only replies without text remain non-editable.
- **Editing user messages in the native composer.** Edit a prompt with message-specific drafts, `@` references, attachments, and the native model/reasoning/permission controls; send or use the round pencil action to save and regenerate.
- **Complete version content snapshots.** Reply versions keep the full assistant `content`, preserving block order and non-text blocks across switching, editing, regeneration, and branching. Edited prompts can carry their own attachments.
- **Goal-round protection.** `/goal` and related tool-call rounds are recorded as read-only history; ordinary neighboring messages remain operable.
- **Settings.** Adds “Map images in model messages to text” (enabled by default with a customizable `[image]` placeholder, request-side only) and “Confirm before regenerate”.
- **Local file links.** The visual editor accepts DSH-style local links (relative, drive-letter and backslash paths, line suffixes, percent escapes, and space-containing angle-bracket destinations). The Tiptap link validator and link form share the same rules.
- **Code-block and table presentation.** Edited code blocks show a language title from the fence info string plus a copy action; edited tables follow DSH Markdown’s type scale, separators, and wide-table scrolling while still round-tripping their language and alignment to Markdown.
- Updated third-party notices and the full behavior reference. All 166 tests and 13 real-DSH contract checks pass.

[Full behavior and implementation reference](docs/REFERENCE.md)
