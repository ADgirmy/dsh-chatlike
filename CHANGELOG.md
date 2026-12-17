# Changelog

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
