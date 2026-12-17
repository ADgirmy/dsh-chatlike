# Chatlike

在 DeepSeek Harness（DSH）中获得接近 DeepSeek Chat 的对话体验：在同一个会话里编辑、重新生成、切换、隐藏或删除提问和回答版本，不必为每次尝试新建对话。

## 安装

已在 DSH `0.3.0-rc.3` 上验证；支持范围以 `package.json` 的 `engines` 为准。

### 方式一：DSH 官方插件安装器（推荐）

1. 在 DSH 中打开 **插件（Plugins）**。
2. 点击 **添加插件（Add plugin）** → **安装第三方插件（Install a third-party plugin）**。
3. 输入 `dsh-chatlike`，确认安装并启用 Chatlike。
4. 如果界面提示需要重启，请重启 DSH；之后刷新当前对话页面。

安装器也支持输入 Git 仓库地址、tarball，或本地包目录／压缩包的绝对路径。

### 方式二：命令行

下面的命令适用于由 CLI 管理的 profile，例如 `web`：

```sh
dsh plugin --profile web add dsh-chatlike
```

移除：

```sh
dsh plugin --profile web remove dsh-chatlike
```

名为 `desktop` 的 profile 归 DSH Desktop 管理，不能通过 CLI 的 `dsh plugin` 修改；请使用桌面应用里的插件页安装。其它 profile 请把 `web` 换成对应的 profile 名。

### 方式三：从源码或本地安装

```sh
git clone https://github.com/ADgirmy/dsh-chatlike.git
```

插件不需要构建。克隆后，在 **添加插件** 里填入克隆目录的绝对路径；或者在管理 CLI profile 时运行：

```sh
dsh plugin --profile web add /绝对路径/dsh-chatlike
```

也可以先在源码目录运行 `npm pack`，再把生成的 `.tgz` 绝对路径填进安装器。

## 界面在哪里

Chatlike 的操作都放在 DSH 的消息操作栏里。**将鼠标悬停在用户消息或模型回复上**（或键盘聚焦该消息）即可看到；当前末尾的回复通常会直接显示。

![模型回复下方的操作栏：复制、赞、踩、隐藏、编辑、重新生成、删除、分叉](docs/images/answer-actions.png)

![用户消息下方的操作栏：时间、复制、编辑](docs/images/user-actions.png)

- **用户消息**（第二张图）：铅笔按钮用于编辑提问。存在多个提问版本时，最左侧会显示 `‹ 1/N ›` 版本切换器。
- **模型回复**（第一张图）：眼睛＝隐藏／显示，铅笔＝编辑回答，环形箭头＝重新生成，垃圾桶＝删除当前版本。复制、赞／踩和分叉样式按钮属于 DSH 原生操作栏，保持原样。
- 只有 **一个版本** 时不会出现版本切换器。按钮不可用时会变淡，并在鼠标悬停的提示中说明原因。
- 没有可读最终正文的中断或错误回复，会在轮次末尾显示 **未完成** 标记；重新生成、隐藏和删除入口也位于那里。当前版本被隐藏时，会出现 **已对模型隐藏** 标记。

### 设置：加粗 Chatlike 的图标

打开 DSH 的 **插件 → 已安装插件 → Chatlike** 详情页，在设置中找到 **“加粗 Chatlike 的按钮图标”**。该选项默认开启，对应原来的粗线图标；更醒目的轮廓有助于辨认按钮、提醒防误触。关闭后图标的大小、间距和排列不变，只换回普通线宽，并立即生效。

同一个详情页还有 **“仅在聊天模式中显示 Chatlike UI”**。它默认关闭；开启后，只有聊天模式（Chat mode）的对话显示 Chatlike 的消息按钮、版本切换器和隐藏标记，标准模式、创造模式等其他模式不显示这些 UI，使用 DSH 原生界面。切换会话模式后会立即生效。

同一个详情页还有 **“重新生成前确认”**，默认关闭。开启后，点击消息操作栏的“重新生成”或未完成回答的“重试”会先出现确认窗口；确认后才发送模型请求。编辑提问并保存时已有自己的编辑确认，不会再次弹窗。

详情页底部的 **“恢复默认设置”** 会一次清除上述设置的自定义值，恢复为：加粗图标开启、仅聊天模式关闭、重新生成前确认关闭。它不会改动对话内容或分支历史。

编辑弹窗的保存、换行提示直接引用 DSH 当前的固定发送／换行快捷键（`fixed.send` 与 `fixed.newline`），默认显示为 Enter 保存、Shift+Enter 换行；提示与实际按键判断会随 DSH 的这两个快捷键对象更新。

## 功能

- 在同一个会话内编辑提问或回答、重新生成回答，并切换不同版本。
- 版本形成嵌套的对话树：切换提问版本时，会连同它的所有回答版本和后续分支一起切换；切换回答版本时，只切换该回答版本自己的后续分支。旧路径会保留。
- 把当前选中的提问＋回答版本对模型隐藏，或随时恢复；不影响同轮其它版本。
- 删除当前版本并保留后续消息，或连同所有后续依赖消息一起删除。
- 重新生成走 DSH 原生流式回合，可能调用工具。停止或出错的尝试会保留为“未完成”版本，之后可以重新生成、切换或删除。
- 旧版本会继续保留在分支历史中；新版本初始没有后续内容，之后发送的消息属于当时选中的版本路径。

## 容易混淆的地方

- **隐藏不是删除，也不是保密处理。** 隐藏只让当前选中的提问＋回答版本不再被后续模型请求读取；同轮其它版本、后续分支和界面原文都不受影响，可以通过“显示”恢复。原文仍在本地会话日志中，搜索或原始日志读取器仍可能看到它。
- **提问版本和回答版本不是一回事。** `‹ 1/N ›` 在用户消息上时切换的是提问版本，会同时切换该提问下的回答版本及全部后续子树；在模型回复上时切换的是回答版本，只切换该回答版本自己的后续子树。
- **编辑和重新生成不是同一件事。** 编辑模型回复只保存一个新的回答版本，不会调用模型。编辑提问并保存后，会立即用新提问自动重新生成回答。重新生成会走真实模型回合，可能请求审批、调用工具并产生副作用。新版本默认从空的后代开始，旧版本的后续消息只留在旧版本下。
- **删除有两种范围。** “删除当前消息”只删除当前选中的回答版本；如果它是该提问版本唯一的回答，提问版本也会一并删除。同轮其它版本和后续消息会尽量保留并重新接续，但在同轮仍有多版本且被删版本有后续消息时，会发生版本合并、层级和分组改变，这种变化直接体现在消息位置和分组上。“删除当前以及后续依赖消息”会删除当前版本和它的所有后续依赖消息。正常清理后，被删版本不能再通过切换恢复；原始日志仍保留。
- **新发送的消息属于当前选中的版本路径。** 切换到哪个版本后再发消息，新消息就成为那个版本的后代；想回到原来的分支，请在消息下方的版本切换器里切回，而不是继续在当前分支发送。
- **“未完成”也可以是版本。** 被停止、出错或没有生成可读正文的尝试会作为未完成回答版本保留。即使当前没有可读回答，也可能仍能在轮次尾部切换旧回答版本，或重新生成、隐藏、删除它。
- **左侧轮次导航不是版本切换器。** 它是 DSH 原生的整段会话日志时间线，可能包含历史重放或旧版本的轮次。要切换版本，请使用消息操作栏里的 `‹ 1/N ›` 切换器。
- **权限是整个会话共用的。** DSH 的权限、沙盒和审批策略对同一会话内的所有版本生效；切换提问或回答版本不会回退权限，也不会影响其它会话。
- **顶部提示不再报告常规操作结果。** 编辑、重新生成（包括停止）、隐藏／恢复和删除（包括发生版本合并）的结果直接体现在版本选择器、消息内容和按钮状态上。只有真正的操作失败、警告或无法确认写入等错误仍会提示。

## 注意事项

- 分支操作要求会话空闲；生成过程中这些按钮可能暂时禁用。原生重新生成期间仍可使用 DSH 原有的输入、权限、附件和停止控件。
- 切换版本会追加真实的 DSH 回合来重放选中路径，因此会话日志会变长；这不是压缩操作。原始日志、搜索和导出仍可能看到旧副本。
- **导出需要手动点击，和卸载没有关系。** 在 **插件 → 已安装 → Chatlike** 详情页点击 **“导出各版本会话”**，插件会把带版本历史的各叶子路径导出成独立会话，并在按钮旁显示导出结果。原会话不会改变，插件也不会被卸载；卸载或更新不会自动导出。
- 不要在分支操作进行中重启、热重载或禁用插件。重要对话建议先在副本或新会话中试用。
- Chatlike 依赖 DSH 的部分内部接口，DSH 升级后可能需要适配。完整的行为、内部机制和已知限制见 [详细行为参考](docs/REFERENCE.md)。

欢迎在 [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues) 反馈问题。许可：[MIT](LICENSE)。

---

# Chatlike (English)

A DeepSeek Chat-like conversation experience for DeepSeek Harness (DSH): edit, regenerate, switch, hide, and delete prompt or reply versions inside one conversation without starting a new session.

## Install

Tested on DSH `0.3.0-rc.3`; package compatibility ranges are in `engines` in `package.json`.

### Option 1: DSH plugin installer (recommended)

1. Open **Plugins** in DSH.
2. Choose **Add plugin** → **Install a third-party plugin**.
3. Enter `dsh-chatlike`, then install and enable Chatlike.
4. Restart DSH if prompted, then refresh the current conversation page.

The installer also accepts a Git repository URL, a tarball, or the absolute path to a local package directory or archive.

### Option 2: Command line

For a profile managed by the DSH CLI, such as `web`:

```sh
dsh plugin --profile web add dsh-chatlike
```

Remove it with:

```sh
dsh plugin --profile web remove dsh-chatlike
```

The `desktop` profile belongs to DSH Desktop and cannot be managed with `dsh plugin`; use the Plugins page in the desktop app instead. For another CLI profile, replace `web` with its name.

### Option 3: From source or a local package

```sh
git clone https://github.com/ADgirmy/dsh-chatlike.git
```

There is no build step. For a local install, enter the cloned directory’s absolute path in **Add plugin**, or run:

```sh
dsh plugin --profile web add /absolute/path/to/dsh-chatlike
```

You can also run `npm pack` in the checkout and provide the resulting `.tgz` path to the installer.

## Where the controls are

Chatlike adds controls to DSH’s message action rows. Hover or focus a user message or model reply to reveal them; the latest reply’s row is usually visible without hovering.

![Action row below a model reply: copy, like, dislike, hide, edit, regenerate, delete, branch](docs/images/answer-actions.png)

![Action row below a user message: time, copy, edit](docs/images/user-actions.png)

- **User message** (second image): the pencil edits the prompt. When there is more than one prompt version, a `‹ 1/N ›` version switcher appears at the left end of the row.
- **Model reply** (first image): eye = hide/show, pencil = edit reply, circular arrow = regenerate, trash = delete this version. Copy, like/dislike, and the branch-style icon are DSH’s native actions and are left unchanged.
- A version switcher only appears when there is more than one version. Unavailable buttons fade and explain why in their tooltip.
- A stopped or errored reply with no readable final body shows an **Unfinished** marker at the turn tail, with regenerate, hide, and delete controls there. A hidden current version shows a **Hidden from model** marker.

### Setting: bold Chatlike icons

Open **Plugins → Installed plugins → Chatlike** to see Chatlike’s settings on its detail page. **Bold Chatlike icons** is on by default and uses the original heavier strokes; the stronger outline makes the buttons easier to notice and helps remind you to avoid accidental clicks. Turning it off keeps the same icon sizes, spacing, and layout while using regular-weight strokes. The change applies immediately.

The same detail page has **Show Chatlike only in Chat mode**. It is off by default. When on, only conversations using Chat mode show Chatlike’s message buttons, version switchers, and hidden markers; Standard, Creator, and other modes show no Chatlike UI and keep the native DSH interface. Switching a conversation’s mode applies the choice immediately.

The same detail page also has **Confirm before regenerating**, off by default. When on, clicking Regenerate on a message action row or Retry on an unfinished reply opens a confirmation dialog first. Saving an edited prompt already has its own edit confirmation and is not asked again.

**Restore default settings** at the bottom of the detail page clears the overrides for these settings: bold icons on, Chat-mode-only off, and confirm-before-regenerating off. It does not change conversation content or branch history.

The edit dialog’s save and newline hint and key handling follow DSH’s current fixed send/newline shortcut objects (`fixed.send` and `fixed.newline`). By default these show Enter to save and Shift+Enter for a new line; both the label and the actual key matching update when those DSH shortcut objects change.

## What it does

- Edit prompts or replies, regenerate replies, and switch between versions without leaving the conversation.
- Versions form a nested conversation tree: switching a prompt version also switches all of its reply versions and descendant branches; switching a reply version switches only that reply’s descendants. Old paths remain stored.
- Hide or restore the currently selected prompt+reply pair from the model’s future context without affecting sibling versions.
- Delete the current version while keeping later messages, or delete it together with its dependent messages.
- Regenerate through a native DSH streaming turn that can call tools. A stopped or errored attempt is kept as an unfinished reply version that can be regenerated, switched to, or deleted.
- Old versions remain in branch history. A new version starts with no descendants; messages sent later belong to whichever version path is selected at the time.

## Easy to confuse

- **Hide is not delete, and it is not a privacy guarantee.** It removes only the selected prompt+reply version from future model context. Sibling versions, descendants, and visible transcript text are unaffected, and you can restore it with Show. The original text remains in the local session log and may still appear in search or other raw-log readers.
- **Prompt versions and reply versions are different.** A `‹ 1/N ›` switcher on a user message switches the prompt version and its whole tree of replies and descendants. One on a model reply switches only that reply’s own descendant subtree.
- **Edit is not regenerate.** Editing a reply only saves a new reply version and does not call the model. Saving an edited prompt immediately regenerates a reply from that new prompt. Regenerate runs a real model turn and may request approvals, call tools, and have side effects. New versions start with no descendants; later messages from the old version stay with the old version.
- **There are two delete scopes.** “Delete this message” removes the selected reply version (and its prompt version if that was the only reply). Sibling versions and later messages are preserved and reattached, but when siblings remain and the deleted version had later messages, versions are structurally merged and levels/grouping change; the change is shown directly in the message positions and grouping. “Delete this message and its dependent messages” removes the selected version and all of its dependent messages. After normal cleanup a deleted version cannot be recovered with the switcher; the raw log is still append-only.
- **New messages belong to the selected path.** After switching versions, a new message becomes a descendant of the selected version. To return to an old branch, switch back with the version switcher before sending.
- **Unfinished is still a version.** A stopped, errored, or no-readable-text attempt is kept as an unfinished reply version. Even without readable reply text, the turn tail may still let you switch back to an older answer version, regenerate, hide, or delete it.
- **The left turn rail is not the version switcher.** It is DSH’s native chronological navigation over the session log and may include replay or old-version turns. Use the message action-row switcher to change versions.
- **Permissions are session-wide.** DSH permission, sandbox, and approval policies apply to every version in the session. Switching versions does not revert them or affect other sessions.
- **Top toasts no longer report ordinary results.** Edit, regenerate (including Stop), hide/show, and delete (including structural merges) are shown by the selected version, the text, and the button state. Only genuine operation failures, warnings, or unconfirmed writes still raise a notice.

## Notes

- Branch actions require an idle session and may be disabled while generating. Native DSH input, permissions, attachments, and Stop remain usable during native regeneration.
- Switching versions appends real DSH turns to replay the selected path, so the session log grows; this is not compaction. Raw logs, search, and exports may still show old copies.
- **Export is a separate manual action and is unrelated to uninstall.** On the **Plugins → Installed plugins → Chatlike** detail page, click **Export version conversations**. Chatlike exports each leaf path with version history as an independent Session and shows the result beside the button. The source conversations and the installed plugin are left unchanged; uninstalling or updating does not export automatically.
- Do not restart, reload, or disable the plugin during a branch operation. Try it on a copy or a new conversation first if the conversation is important.
- Chatlike relies on some DSH internal interfaces and may need adaptation after a DSH upgrade. See the [detailed behavior reference](docs/REFERENCE.md) for internals and known limitations.

Feedback is welcome in [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues). License: [MIT](LICENSE).
