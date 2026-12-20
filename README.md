# Chatlike

在 DSH 中获得接近聊天端的对话体验：编辑消息、重新生成、分支树，隐藏或删除等多样会话功能。

## 核心看点

- **一个会话，多种分支。** 提问和回答都可以编辑、重新生成、续写、切换版本、隐藏／恢复或删除；每次尝试都留在自己的版本路径上，不需要复制会话。
- **原生会话流体验。** 编辑提问直接使用 DSH 原生输入框，保留附件、模型、推理等级、权限和 `@` 引用；重新生成走原生流式回合，保留思考、工具调用、审批和停止控制；回答编辑器在消息内原地打开。复制、点赞、分叉等 DSH 原生操作继续可用。
- **嵌套分支树。** 在「对话｜树」中查看整个会话的分支结构，搜索、筛选、预览任意版本，切换完整路径，隐藏／恢复或删除版本，并给版本命名和备注。
- **不给上下文添噪音。** 插件用于版本切换和隐藏的内部记录会在模型请求前过滤，不进入对话上下文；不删除日志，也不压缩历史。

## 界面在哪里

Chatlike 的操作都在 DSH 的消息操作栏中：悬停或聚焦用户消息／模型回复即可看到，最新回复通常直接显示。

![模型回复下方的操作栏](docs/images/answer-actions.png)

![用户消息下方的操作栏](docs/images/user-actions.png)

- 用户消息：编辑、版本切换。
- 模型回复：编辑、重新生成、续写、隐藏／显示、删除、分享、在树中查看。
- 顶部视图为「对话｜树｜轨迹」；「轨迹」仍取决于 DSH 开发者工具设置。
- 只有一个版本时不显示 `‹ 1/N ›`；不可用按钮会变淡并说明原因。
- 当前版本隐藏后显示「隐藏」，消息正文同步变灰；没有可读正文的停止／错误尝试显示「未完成」。

## 安装

已在 DSH `0.3.0-rc.4` 上验证；支持范围以 `package.json` 的 `engines` 为准。

### DSH 插件安装器（推荐）

1. 在 DSH 中打开 **插件（Plugins）**。
2. 点击 **添加插件（Add plugin）** → **安装第三方插件（Install a third-party plugin）**。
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

### 从源码或本地安装

```sh
git clone https://github.com/ADgirmy/dsh-chatlike.git
```

安装不需要构建——插件自带的 `client.js` 已包含打包好的编辑器运行时。克隆后，在 **添加插件** 里填入克隆目录的绝对路径；或者在管理 CLI profile 时运行：

```sh
dsh plugin --profile web add /绝对路径/dsh-chatlike
```

也可以先在源码目录运行 `npm pack`，再把生成的 `.tgz` 绝对路径填进安装器。修改可视编辑器源码时，先运行 `npm install`，再运行 `npm run build:editor-runtime` 重新生成 `client.js` 顶部的编辑器运行时块。

## 使用

### 编辑提问

点击用户消息下方的铅笔，DSH 输入框会进入**编辑模式**，可继续使用附件、模型、推理等级、权限和 `@` 引用。保存后立即重新生成回答；每条消息有独立的编辑草稿，退出编辑不会发送消息。完整行为见[详细行为参考](docs/REFERENCE.md)。

### 编辑回答

点击模型回复下方的铅笔，正文原地切换为富文本编辑器，也支持 Markdown 源码模式。`Ctrl/Cmd+Enter` 保存，`Esc` 取消；没有改动时不会创建新版本。支持格式和限制见详细参考。

### 重新生成与续写

重新生成走 DSH 原生流式回合，可能调用工具；停止或出错的尝试会保留为「未完成」版本。续写以当前回答的完整内容作为 assistant 前缀继续生成，不插入「继续」用户消息，结果成为该回答下的新版本。

### 分支树

树视图预览全部提问／回答版本及各自后续回合，支持搜索、筛选、切换完整路径、隐藏／恢复、删除和版本命名／备注。编辑、重新生成、续写仍在「对话」中操作；已离开当前会话表面的历史片段仅只读预览。

### 分享回答为图片

回答操作栏的分享可导出 PNG，可选择包含提问、会话标题和本轮详情；优先使用 DSH 已渲染的正文，保留原生排版。

### 设置

在 **插件 → 已安装插件 → Chatlike** 详情页修改，分为「通用设置」「动画」和「实验性功能」。

- 通用设置：加粗图标（默认开）、仅聊天模式（默认关）、重新生成前确认（默认关）、续写前确认（默认开）、编辑模型消息时覆盖（默认关）、续写消息时覆盖（默认关）、快捷按钮启用（默认全选）。
- 动画：切换动画（默认开），在版本切换、重新生成、编辑保存和删除时让消息列表淡出再淡入，并在对话／树／轨迹标签切换和普通会话切换时淡出再淡入当前内容；流式动画（默认开）让普通回答、原生重新生成和续写中新流出的文字在更宽的尾部范围内柔和淡入，并在视口跟随输出时用连续的 rAF 平滑跟随：从静止开始按最大加速度（1800px/s²）平滑起步，响应时间随最近的内容增长速度在约 96–180ms 间自适应，速度变化受加速度上限约束，峰值速度上限为 900–3000px/s；流式输出期间允许视口略微落后于真实底部，输出停止后再平滑回到精确底部；流式标记消失后继续跟随，直到 DSH 的运行状态被本轮操作栏替换（下方 UI 加载完成），再等约 300ms 没有新的高度变化才恢复原生滚动；只写 `scrollTop`，不调用 `scrollTo`；滚轮或触摸滚动会立即取消跟随并让出控制。
- 实验性功能：允许模型消息中插入图片（默认关，可能损坏消息）；开启后显示逐图文本映射（默认开）。
- 「恢复默认设置」清除上述设置，不改变对话内容或分支历史。

## 容易混淆的地方

- **隐藏不是删除。** 隐藏只让当前选中的提问＋回答版本不再进入后续模型请求，可随时恢复；原文仍在本地日志中，界面也继续显示。
- **提问版本和回答版本不同。** 切换提问版本会连同它的回答和后续分支一起切换；切换回答版本只切换该回答自己的后续子树。
- **编辑不是重新生成。** 编辑回答只创建新版本，不调用模型；保存编辑后的提问会立即重新生成回答；重新生成会运行真实模型回合，可能请求审批、调用工具并产生副作用。
- **删除有两种范围。** 仅删除当前版本时，后续消息会尽量保留并重新接续；也可连同后续依赖消息一起删除。被删除版本正常清理后不能再通过切换恢复。
- **新消息属于当前选中的路径。** 切换版本后发送的消息会挂在切换后的版本下；要回到旧分支，请先切回再发送。
- **树不是第二套编辑器。** 树负责预览、切换、隐藏／恢复和删除；编辑、重新生成、续写只在对话中操作。

## 注意事项

- 分支操作要求会话空闲，生成期间可能禁用。
- 切换版本会追加真实 DSH 回合重放选中路径，因此会话日志会变长；这不是压缩操作。
- **拆分需要手动确认，和卸载无关。** 可在 Chatlike 详情页点击「拆分所有分支会话」，原会话不变，卸载或更新不会自动拆分。
- 不要在分支操作进行中重启、热重载或禁用插件；重要对话建议先在副本或新会话中试用。
- `/goal` 自动轮次会进入版本树但保持只读，以保证 DSH 的目标轮次重放规则。
- Chatlike 依赖部分 DSH 内部接口，升级后可能需要适配；完整行为和已知限制见[详细行为参考](docs/REFERENCE.md)。

更新日志见 [CHANGELOG.md](CHANGELOG.md)；欢迎在 [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues) 反馈问题。许可：[MIT](LICENSE)。

---

# Chatlike (English)

Get a near chat-client conversation experience in DeepSeek Harness (DSH): edit messages, regenerate replies, use the branch tree, hide or delete versions, and more.

## Highlights

- **One conversation, many branches.** Edit, regenerate, continue, switch, hide/show, or delete prompts and replies; every attempt stays on its own version path without cloning the conversation.
- **Native conversation flow.** Prompt editing uses DSH's native composer with attachments, model, reasoning effort, permissions, and `@` mentions. Regeneration runs through DSH's native streaming turns with reasoning, tool calls, approvals, and Stop. Reply editing opens inline. Native actions such as copy, like, and branch keep working.
- **Nested branch tree.** Use **Chat | Tree** to see the whole conversation structure, search it, filter versions, preview any branch, switch a full path, hide/show or delete a version, and give versions a name and note.
- **Cleaner model context.** Chatlike filters its own internal version-switching and hiding records before model requests; they do not enter the conversation context. Logs are not deleted and history is not compacted.

## Where the controls are

Chatlike adds controls to DSH's message action rows. Hover or focus a user message or model reply to reveal them; the latest reply's row is usually visible without hovering.

![Action row below a model reply](docs/images/answer-actions.png)

![Action row below a user message](docs/images/user-actions.png)

- User message: edit, version switching.
- Model reply: edit, regenerate, continue, hide/show, delete, share, and view in tree.
- The top views are **Chat | Tree | Trajectory**; Trajectory still depends on DSH developer tools.
- A `‹ 1/N ›` switcher appears only when there is more than one version. Unavailable buttons fade and explain why.
- A hidden current version shows **Hidden** and its message body is grayed out; a stopped or errored attempt with no readable text shows **Unfinished**.

## Install

Tested on DSH `0.3.0-rc.4`; package compatibility ranges are in `engines` in `package.json`.

### DSH plugin installer (recommended)

1. Open **Plugins** in DSH.
2. Choose **Add plugin** → **Install a third-party plugin**.
3. Enter `dsh-chatlike`, then install and enable Chatlike.
4. Restart DSH if prompted, then refresh the current conversation page.

The installer also accepts a Git repository URL, a tarball, or the absolute path to a local package directory or archive.

### Command line

For a profile managed by the DSH CLI, such as `web`:

```sh
dsh plugin --profile web add dsh-chatlike
```

Remove it with:

```sh
dsh plugin --profile web remove dsh-chatlike
```

The `desktop` profile belongs to DSH Desktop and cannot be managed with `dsh plugin`; use the Plugins page in the desktop app instead. For another CLI profile, replace `web` with its name.

### From source or a local package

```sh
git clone https://github.com/ADgirmy/dsh-chatlike.git
```

Installing requires no build step — the shipped `client.js` already contains the bundled editor runtime. For a local install, enter the cloned directory's absolute path in **Add plugin**, or run:

```sh
dsh plugin --profile web add /absolute/path/to/dsh-chatlike
```

You can also run `npm pack` in the checkout and provide the resulting `.tgz` path to the installer. When changing the visual editor source, run `npm install` and then `npm run build:editor-runtime` to regenerate the editor runtime block at the top of `client.js`.

## Usage

### Editing a prompt

Click the pencil under a user message to put DSH's composer into **edit mode**. Attachments, model, reasoning effort, permissions, and `@` mentions remain available. Saving immediately regenerates the reply; each message keeps its own edit draft, and leaving edit mode sends nothing. See the [detailed behavior reference](docs/REFERENCE.md) for the full behavior.

### Editing a reply

Click the pencil under a model reply to turn its body into an in-place rich-text editor, with Markdown source mode also available. `Ctrl/Cmd+Enter` saves, and `Esc` cancels. Saving with no changes creates no new version. See the reference for supported formatting and limitations.

### Regenerate and continue

Regeneration runs a native DSH streaming turn and can call tools; a stopped or errored attempt is kept as an **Unfinished** version. Continue uses the selected reply's complete content as the final assistant prefix, without inserting a synthetic "continue" user message, and saves the result as a new version under that reply.

### Branch tree

Tree previews every prompt/reply version and its descendants, with search, filters, full-path switching, hide/restore, delete, and version names/notes. Edit, regenerate, and continue stay in Chat; historical fragments no longer on the current conversation surface remain read-only previews.

### Share a reply as an image

The Share action on a reply exports a PNG, optionally including the prompt, conversation title, and turn details. It prefers DSH's rendered reply body so native formatting is preserved.

### Settings

Change these on **Plugins → Installed plugins → Chatlike**, under **General settings**, **Animation**, and **Experimental features**.

- General: bold icons (on), show Chatlike only in Chat mode (off), confirm before regenerating (off), confirm before continuing (on), overwrite model messages when editing (off), overwrite messages when continuing (off), enable quick buttons (all on).
- Animation: Switch animation (on) fades the message list out and back in for version switches, regeneration, edit saves, and deletion, and applies the same fade to conversation/tree/trajectory tab switches and ordinary session switches. Streaming animation (on) fades newly streamed text in softly over a wider tail for ordinary replies, native regeneration, and continuation, and while the conversation is following the output, follows with continuous rAF velocity: it accelerates from rest under a maximum acceleration (1800px/s²), the response time adapts between roughly 96ms and 180ms to the recent content-growth speed, velocity changes stay acceleration-limited, and peak speed is capped at 900–3000px/s; while output is streaming the viewport may trail the true bottom slightly and settles onto the exact bottom after output stops; after the streaming marker disappears the follower keeps following until DSH replaces its running status with the completed turn's actions row (the lower UI), then waits for about 300ms without further height growth before restoring native scrolling; the follower only writes `scrollTop` and never calls `scrollTo`. Wheel or touch scrolling cancels the follower and yields control immediately.
- Experimental: allow inserting images in model messages (off; may corrupt messages). When enabled, per-image text mapping appears (on by default).
- Restore default settings clears these overrides without changing conversation content or branch history.

## Easy to confuse

- **Hide is not delete.** Hiding only removes the selected prompt+reply version from future model requests and can be restored at any time. The original text stays in the local log and remains visible in the UI.
- **Prompt versions and reply versions are different.** Switching a prompt version switches its replies and later branches too; switching a reply version switches only that reply's descendant subtree.
- **Edit is not regenerate.** Editing a reply only creates a new version and does not call the model. Saving an edited prompt immediately regenerates a reply. Regeneration runs a real model turn that may request approvals, call tools, and have side effects.
- **Delete has two scopes.** Deleting only the current version keeps and reconnects later messages where possible; you can also delete the current version with its dependent messages. After normal cleanup, a deleted version cannot be restored with the switcher.
- **New messages belong to the selected path.** A message sent after switching versions attaches below the selected version; switch back first to return to an old branch.
- **Tree is not a second editor.** It previews, switches, hides/restores, and deletes; edit, regenerate, and continue stay in Chat.

## Notes

- Branch actions require an idle session and may be disabled while generating.
- Switching versions appends real DSH turns to replay the selected path, so the session log grows; this is not compaction.
- **Splitting is a separate manual action and is unrelated to uninstall.** Click **Split all branch conversations** on the Chatlike detail page. The source conversations are left unchanged; uninstalling or updating does not split automatically.
- Do not restart, reload, or disable the plugin during a branch operation. Try important conversations on a copy or in a new conversation first.
- `/goal` automatic rounds enter the version tree but stay read-only so DSH's goal-round replay rules remain intact.
- Chatlike relies on some DSH internal interfaces and may need adaptation after an upgrade. See the [detailed behavior reference](docs/REFERENCE.md) for complete behavior and known limitations.

See [CHANGELOG.md](CHANGELOG.md) for release history. Feedback is welcome in [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues). License: [MIT](LICENSE).
