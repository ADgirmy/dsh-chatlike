# Chatlike

在 DSH 中获得接近聊天端的操作和体验：编辑消息、重新生成、分支树，隐藏或删除等多样会话功能。

## 核心功能

- **聊天端会话的操作和功能：** 编辑提问或回答、重新生成、续写、切换分支、隐藏／恢复或删除。
- **原生的操作体验：** 操作界面复用 DSH 原生输入框，UI，流式动画等，不使用突兀的新开窗口或提示，获得接近原生 DSH 使用体验。
- **分支树：** 可查看整个会话的分支结构，并提供搜索、筛选、多选批量操作、快速定位、命名与备注预览等功能。
- **简易动画：** 可开启消息切换动画或生成流式动画，使对话体验更流畅。
- **自定义设置：** 可设置每一个按钮的启用状态，以及动画的启用等，自定义你的Chatlike体验。

## 界面在哪里

Chatlike 的核心操作都在 DSH 的消息操作栏中：悬停或聚焦用户消息／模型回复即可看到。

![回答消息操作栏](docs/images/answer-actions.png)

![提问消息操作栏](docs/images/user-actions.png)

![分支树入口](docs/images/tree.png)



- 提问（用户消息）：编辑、版本切换。
- 回答（模型回复）：编辑、重新生成、续写、隐藏／显示、删除、分享、在树中查看。
- 顶部视图为「对话｜树｜轨迹」。

## 安装

已在 DSH `0.3.0-rc.4` 上验证；支持范围以 `package.json` 的 `engines` 为准。

### DSH 插件安装器（推荐）

1. 在 DSH 中打开 **插件**。
2. 点击 **添加插件** → **输入包名**。
3. 输入 `dsh-chatlike`，确认安装并启用 Chatlike。
4. 如果界面提示需要重启，请重启 DSH；之后刷新当前对话页面。

安装器也支持输入 Git 仓库地址、tarball，或本地包目录／压缩包的绝对路径。

### 命令行

下面的命令适用于由 CLI 管理的 profile，例如 `web`：

```sh
dsh plugin --profile web add dsh-chatlike
```

移除：

```sh
dsh plugin --profile web remove dsh-chatlike
```

名为 `desktop` 的 profile 归 DSH Desktop 管理，不能通过 CLI 的 `dsh plugin` 修改；请使用桌面应用里的插件页。其它 profile 请把 `web` 换成对应的 profile 名。


## 使用

### 编辑提问

点击用户消息下方的铅笔，DSH 输入框会进入**编辑模式**，支持操作附件、模型、推理等级、权限和 `@` 引用。保存后立即重新生成回答；每条消息有独立的编辑草稿，退出编辑不会发送消息。完整行为见[详细行为参考](docs/REFERENCE.md)。

### 编辑回答

点击模型回复下方的铅笔，正文原地切换为富文本编辑器，编辑器工具栏在输入框上方的状态区。可视化模式下提供多样 Markdown 工具栏，以及 TipTap 为核心的渲染支持；切到源码后不渲染任何 Markdown，直接显示并编辑源文本。开启实验性功能之后，可使用图片工具添加，删除或映射图片。支持格式和限制见详细参考。

### 重新生成

重新生成走 DSH 原生流式回合，可能调用工具，读写工作区文件，或发生其他不可逆行为。重新生成会创建一个新的消息分支，不会继承原消息的下文，此点和 DeepSeek 聊天端保持一致。

### 续写
续写以当前回答的完整内容作为 assistant 前缀，发送请求给外部 DeepSeek 模型继续生成（原生 DSH 不支持续写功能）。续写模型无法读取或操作工作区，因此仅建议聊天时使用。续写过程有独立的流式渲染逻辑，已生成的内容会实时用 DSH 原生 `MarkdownText` 渲染；

### 分支树

树视图可以预览该会话的全部消息，以及各个分支的依赖结构。支持搜索、筛选、快速定位、隐藏／恢复、删除、版本命名／备注，以及多选批量隐藏／恢复／删除。开启“仅在聊天模式中启用 Chatlike”后，非聊天模式会话的树视图会禁用多选。只要根块中还有活动消息，它仍归入当前树；已离开当前会话表面的历史根会和当前树按根记录顺序显示在同一个树视图中，不再用分隔线单独分区；这些旧根仍显示为灰色并只读预览，但支持切换；切换优先使用目标分支已折叠的历史 surface，目标消息不在该 surface 中时则切换为空 surface；对于仍有原始日志锚点的历史版本，树提供只读“在对话中定位”，通过 DSH 历史分页过滤显示目标分支及其后续上下文并滚动到该版本，不改变当前 surface、分支或后续发送上下文。DSH compaction 可能使历史片段分成多个根块、实际轮次不连续，缺失的分支记录不会从原始日志补齐。旧版中途插话遗留的无效孤立根会被排除，不会占用展示轮次。压缩若移走某轮原始提问但留下后续插话与回答，该轮保持原有分支归属并变为只读，不会被误判成新的根。活动路径中被压缩移出当前 surface 的记录在树中显示为灰色，删除、隐藏和对话内打开按钮禁用，切换仍可用；有原始日志锚点的版本仍可只读“在对话中定位”；根提问已离开 surface 时，该根下记录的删除按钮禁用，切换仍可用。

所有会话现在都使用独立的关系存储：新会话首次访问时打上 v2 标签，不再按创建时间判断。正文只留在 DSH 原始事件日志中，分支树只保存关系、选中状态、事件引用和元数据；缺少对应原始事件的版本会写入不进入 surface 的内容锚点。分支操作、状态、树、历史分享、导出、标注和 Git 引用都不再读写旧分支表。旧分支树不再作为运行时后端；只有显式点击「修复损坏的会话」才会把旧分支树映射到新存储，并从旧表行中移除已经迁移的正文。

### 分享回答为图片

回答操作栏的分享可导出 PNG，可选择包含提问、会话标题和本轮详情；优先使用 DSH 已渲染的正文，保留原生排版。分享窗口可点击“多选消息”勾选当前分支以及树中灰色历史片段的当前选中路径；展开多选列表时会自动滚动到当前分享消息的勾选框并尽量居中；历史回答从分支记录读取正文、提问附件和图片，缺少当前 DSH 渲染节点时回退到内嵌 Markdown 渲染；选中后生成包含每条回答及其提问、本轮详情的长图；三个勾选项统一控制所有选中的回答。也可以不勾选任何消息，此时不生成预览图，且“导出图片”按钮禁用。续写或编辑模型消息产生的新版本会继承被替换版本的 token 用量等本轮详情。

### 设置

在 **插件 → 已安装插件 → Chatlike** 详情页修改，分为「通用设置」「动画」和「实验性功能」。

- 通用设置：加粗图标（默认开）、仅聊天模式（默认关）、重新生成前确认（默认关）、续写前确认（默认开）、编辑模型消息时覆盖（默认关）、续写消息时覆盖（默认关）、快捷按钮启用（默认全选）。
- 动画：切换动画（默认开）、流式动画（默认开）。
- 实验性功能：允许模型消息中插入图片（默认关，可能损坏消息）；开启后显示逐图文本映射（默认开）。
- 「恢复默认设置」按钮。

## 容易混淆的地方

- **隐藏不是删除。** 隐藏只让当前选中的提问＋回答版本不再进入后续模型请求，可随时恢复；原文仍在本地日志中，界面也继续显示。
- **提问和回答的分支不同。** 切换提问会连同它的回答和后续分支一起切换；切换回答只切换该回答自己的后续子树。
- **删除有两种范围。** 仅删除当前消息时，后续消息会尽量保留并重新接续；也可选择连同后续依赖消息一起删除。被删除消息正常清理后不能再恢复。
- **新消息属于当前选中的路径。** 切换消息后发送的消息会挂在切换后的消息下；要回到旧分支，请先切回再发送。
- **树不是第二套编辑器。** 树负责预览、切换、隐藏／恢复和删除；编辑、重新生成、续写只在对话中操作。

## 注意事项

- 消息操作要求会话空闲，生成期间可能禁用。
- 切换版本会追加真实 DSH 回合重放选中路径，因此会话日志会变长；这不是压缩操作。
- 可在 Chatlike 详情页点击「拆分所有分支会话」，将分支对话拆成多个独立会话，原会话不变。
- 不要在分支操作进行中重启、热重载或禁用插件；重要对话建议先在副本或新会话中试用。
- `/goal` 自动轮次及 Goal 工具调用轮次会进入版本树，并和其他轮次一样支持编辑、重新生成、隐藏/恢复、续写、切换和删除。Goal 状态与轮次计数不会因这些操作回退；历史 Goal 提问在重放时标记为 `dsh-chatlike:goal-replay`，原始 Goal 事件保留，DSH goal fold 不会报错。
- Chatlike 依赖部分 DSH 内部接口，升级后可能需要适配；完整行为和已知限制见[详细行为参考](docs/REFERENCE.md)。

更新日志见 [CHANGELOG.md](CHANGELOG.md)；欢迎在 [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues) 反馈问题。许可：[MIT](LICENSE)。

---

# Chatlike (English)

Get chat-client-like controls and experience in DSH: edit messages, regenerate replies, use the branch tree, hide or delete versions, and more.

## Core features

- **Chat-client conversation controls:** Edit prompts or replies, regenerate, continue, switch branches, hide/restore, or delete.
- **Native interaction experience:** The controls reuse DSH's native composer, UI, streaming animation, and more, without abrupt new windows or notices, giving an experience close to native DSH.
- **Branch tree:** View the branch structure of the entire conversation, with search, filtering, multi-select batch operations, quick navigation, version naming, and note previews.
- **Simple animations:** Enable message switch animations or streaming animations for a smoother conversation experience.
- **Custom settings:** Configure whether each button is enabled, whether animations are on, and more to customize your Chatlike experience.

## Where are the controls

Chatlike's core controls are in DSH's message action bar: hover or focus a user message / model reply to see them.

![Reply message action bar](docs/images/answer-actions.png)

![Prompt message action bar](docs/images/user-actions.png)

![Branch tree entry](docs/images/tree.png)



- Prompt (user message): edit, version switching.
- Reply (model reply): edit, regenerate, continue, hide/show, delete, share, view in tree.
- The top views are **Chat | Tree | Trajectory**.

## Install

Verified on DSH `0.3.0-rc.4`; the supported range follows `engines` in `package.json`.

### DSH plugin installer (recommended)

1. Open **Plugins** in DSH.
2. Click **Add plugin** → **Enter package name**.
3. Enter `dsh-chatlike`, confirm the installation, and enable Chatlike.
4. If the UI prompts for a restart, restart DSH, then refresh the current conversation page.

The installer also accepts Git repository URLs, tarballs, or the absolute path to a local package directory or archive.

### Command line

The commands below are for profiles managed by the CLI, such as `web`:

```sh
dsh plugin --profile web add dsh-chatlike
```

Remove it:

```sh
dsh plugin --profile web remove dsh-chatlike
```

The `desktop` profile is managed by DSH Desktop and cannot be modified through the CLI's `dsh plugin`; use the Plugins page in the desktop app. For other profiles, replace `web` with the corresponding profile name.

## Usage

### Editing a prompt

Click the pencil under a user message to put DSH's composer into **edit mode**; attachments, model, reasoning effort, permissions, and `@` references remain available. Saving immediately regenerates the reply; each message has its own edit draft, and leaving edit mode does not send a message. See the [detailed behavior reference](docs/REFERENCE.md) for the full behavior.

### Editing a reply

Click the pencil under a model reply to switch its body in place to the rich-text editor; the editor toolbar is in the status area above the composer. Visual mode provides various Markdown toolbar tools and TipTap-based rendering support, including DSH-style Shiki syntax highlighting for code blocks; switching to source mode does not render any Markdown and directly displays and edits the source text. After enabling the experimental feature, you can use image tools to add, delete, or map images. See the detailed reference for supported formats and limitations.

### Regenerate

Regeneration runs a native DSH streaming turn and may call tools, read or write workspace files, or have other irreversible effects. Regeneration creates a new message branch and does not inherit the original message's following messages; this matches the DeepSeek chat client.

### Continue

Continuation uses the complete content of the current reply as an assistant prefix and sends a request to an external DeepSeek model to continue generating (native DSH does not support continuation). The continuation model cannot read or operate on the workspace, so it is recommended for chat only. Continuation has its own streaming rendering logic; generated content is rendered in real time with DSH's native `MarkdownText`.

### Branch tree

The Tree view previews all messages in the conversation and the dependency structure of each branch. It supports search, filtering, quick navigation, hide/restore, deletion, version naming/notes, and multi-select batch hide, restore, and delete. When Enable Chatlike only in Chat mode is on, multi-select is disabled in the tree for non-Chat conversations. A root still belongs to the current tree while any exchange below it has an active message. Historical roots that have left the current conversation surface appear in the same tree view in root-record order, with no separate divider section; they remain connected normally, are shown in gray, and are read-only previews, but switching is available: it uses the target branch's folded historical surface when one exists, and yields an empty surface when the target message is no longer in that surface (for example, after compaction). Historical versions with a raw-log anchor offer a read-only Locate in Chat action that loads DSH's history pages filtered to the target branch and its continuation, then scrolls to that version, without changing the active surface, branch, or later send context. DSH compaction can split them into multiple root blocks with non-consecutive actual turns. Legacy orphan mid-turn steer roots are excluded and do not shift later display turn numbers. If compaction removes a turn's original prompt while leaving a later steer message and reply, the turn keeps its original branch ownership and becomes read-only instead of creating a new root. Active-path records whose selected prompt or durable reply has been compacted out of the current surface are shown in gray in the tree, with delete, hide, and open-in-chat disabled but switching available; Locate in Chat remains available when raw history exists; when the root prompt has left the surface, delete is disabled for records under that root while switching remains available. All sessions use the event-referencing relation store for branch operations, state, the tree, historical sharing, annotation, export, and Git references; new sessions are tagged v2 on first use, with no creation-time cutoff. The legacy exchange table is no longer a runtime branch backend. Old branch trees are brought into the new store only when you explicitly run Repair damaged sessions; after mapping, the legacy rows lose their message bodies while retaining relationship metadata as a backup.

### Share a reply as an image

The Share action in the reply action bar can export a PNG, optionally including the prompt, conversation title, and current-turn details; it prefers DSH's already-rendered body to preserve native formatting. Use Select messages in the share window to pick multiple replies from the current branch plus the currently selected path of the tree's gray historical fragments, and opening that list scrolls it to and centers the checkbox for the message being shared; historical replies read their prompts, attachments, and images from the event-referencing branch store (resolving content from the DSH log) and fall back to embedded Markdown rendering when no current DSH-rendered node exists, then render a long image with each reply's own prompt and turn details; the three checkboxes apply to every selected reply. No message may be selected; then no preview is generated and Export image is disabled. New versions created by continuing or editing a model reply inherit the replaced version's turn details, including token usage.

### Settings

Change these on the **Plugins → Installed plugins → Chatlike** detail page, under **General settings**, **Animation**, and **Experimental features**.

- General settings: bold icons (on by default), chat-only mode (off by default), confirm before regenerating (off by default), confirm before continuing (on by default), overwrite model messages when editing (off by default), overwrite messages when continuing (off by default), enable quick buttons (all selected by default).
- Animation: switch animation (on by default), streaming animation (on by default).
- Experimental features: allow inserting images in model messages (off by default; may corrupt messages); when enabled, show per-image text mapping (on by default).
- A **Restore default settings** button.

## Easy to confuse

- **Hide is not delete.** Hiding only prevents the currently selected prompt + reply version from entering subsequent model requests and can be restored at any time; the original text remains in the local log and continues to be displayed in the UI.
- **Prompt and reply branches are different.** Switching the prompt switches its replies and subsequent branches together; switching the reply switches only that reply's own descendant subtree.
- **Delete has two scopes.** When deleting only the current message, later messages are kept and reconnected where possible; you can also choose to delete it together with its dependent messages. A deleted message cannot be restored after normal cleanup.
- **New messages belong to the currently selected path.** A message sent after switching messages attaches under the switched-to message; to return to an old branch, switch back first and then send.
- **The tree is not a second editor.** The tree handles previewing, switching, hide/restore, and deletion; editing, regeneration, and continuation are only done in Chat.

## Notes

- Message actions require the session to be idle and may be disabled during generation.
- Switching versions appends real DSH turns to replay the selected path, so the session log grows; this is not a compaction operation.
- You can click **Split all branch conversations** on the Chatlike detail page to split a branched conversation into multiple independent conversations; the original conversation remains unchanged.
- Do not restart, hot-reload, or disable the plugin while a branch operation is in progress; for important conversations, try it first in a copy or a new conversation.
- `/goal` automatic rounds and Goal tool-call turns enter the version tree and, like any other turn, support editing, regeneration, hiding/showing, continuation, switching, and deletion. Goal state and round counters are not rolled back by these operations; replayed historical Goal prompts are marked `dsh-chatlike:goal-replay` while original Goal events remain, so DSH's goal fold does not reject the log.
- Chatlike relies on some DSH internal interfaces and may need adaptation after upgrades; see the [detailed behavior reference](docs/REFERENCE.md) for full behavior and known limitations.

See [CHANGELOG.md](CHANGELOG.md) for the changelog; feedback is welcome at [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues). License: [MIT](LICENSE).
