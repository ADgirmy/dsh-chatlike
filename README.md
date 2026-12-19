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

安装不需要构建——插件自带的 `client.js` 已包含打包好的 Tiptap 运行时。克隆后，在 **添加插件** 里填入克隆目录的绝对路径；或者在管理 CLI profile 时运行：

```sh
dsh plugin --profile web add /绝对路径/dsh-chatlike
```

也可以先在源码目录运行 `npm pack`，再把生成的 `.tgz` 绝对路径填进安装器。

修改可视编辑器源码时，先运行 `npm install`，再运行 `npm run build:editor-runtime` 重新生成 `client.js` 顶部的 Tiptap 运行时块。

## 界面在哪里

Chatlike 的操作都放在 DSH 的消息操作栏里。**将鼠标悬停在用户消息或模型回复上**（或键盘聚焦该消息）即可看到；当前末尾的回复通常会直接显示。

![模型回复下方的操作栏：复制、赞、踩、隐藏、编辑、重新生成、删除、分叉](docs/images/answer-actions.png)

![用户消息下方的操作栏：时间、复制、编辑](docs/images/user-actions.png)

- **用户消息**（第二张图）：铅笔按钮用于编辑提问。存在多个提问版本时，最左侧会显示 `‹ 1/N ›` 版本切换器。
- **模型回复**（第一张图）：眼睛＝隐藏／显示，铅笔＝编辑回答，环形箭头＝重新生成，垃圾桶＝删除当前版本。复制、赞／踩和分叉样式按钮属于 DSH 原生操作栏，保持原样。
- 只有 **一个版本** 时不会出现版本切换器。按钮不可用时会变淡，并在鼠标悬停的提示中说明原因。
- 没有可读最终正文的中断或错误回复，会在轮次末尾显示 **未完成** 标记；重新生成、隐藏和删除入口也位于那里。当前版本被隐藏时，会出现 **已对模型隐藏** 标记。
- **分支树：** 会话内容上方的视图标签现在是 **对话｜树｜轨迹**（“轨迹”仍只在开启 DSH 开发者工具时显示）。切到 **树** 可以预览所有提问版本、回答版本和它们各自的后续回合；当前路径、隐藏和未完成状态会直接标出。单击版本只在右侧查看详情，可 **切换到此版本**、**隐藏此版本／恢复此版本** 或 **删除此版本…**。切换成功后回到 **对话**，滚动到目标提问并高亮整组问答（该提问及其对应的模型回答）；编辑、重新生成、续写不在树里提供，仍使用 **对话** 的原有操作。默认只展开当前路径；只有自身或子消息有多个版本的提问／回答节点才有 ▸/▾ 展开按钮，展开一次会显示完整的分支子树。离开树时会记住展开形态和焦点消息，下次进入同一会话时恢复；若焦点消息已删除，则退回当前显示路径的最后一条回答。树顶可以搜索提问和回答文本；打开“筛选”可按轮次起止、日期范围、仅提问／仅回答、仅带附件、仅分支点／仅叶子节点，以及只看当前分支、隐藏版本、未完成或 Goal 保护筛选。点击结果（或在搜索框按 Enter 跳到第一条）会选中对应版本、展开到它的祖先路径并滚动到位。树中还可以给任意提问或回答版本设置短名称和备注（输入后自动保存，无需点保存）；名称显示在树节点和详情，备注显示时自动以 `//` 开头（输入框不加），搜索会同时匹配名称和备注。模型消息操作行提供“在树中查看”：会打开树视图、选中对应回答版本、展开路径并滚动到该消息。更早、已不在当前对话表面上的历史片段折叠在底部，仅供只读预览。

### 编辑用户消息：在原生输入框中

点击用户消息下方的铅笔后，不打开单独的编辑弹窗，而是进入 DSH 原生输入框的**编辑模式**。输入框的上下文区域会与“目标”“进行中的任务”等条并排显示一条“正在编辑消息”，默认排在最下面，带 **×** 退出按钮；右侧还有定位按钮，点击后会把对话平滑滚动到被编辑消息并居中显示其上下文；原生发送按钮的位置会显示一个相同大小的圆形铅笔按钮。被编辑的消息下方显示 **正在编辑**，编辑期间该会话的编辑、重新生成、删除、隐藏等消息操作会暂时失效。

- 进入编辑模式会先把输入框当前的普通草稿暂存起来，再在输入框中显示这条消息自己的编辑草稿：每个用户消息单独保存一份。没有草稿（或草稿为空）时载入原消息的文字、引用和附件；已有草稿时载入该草稿。普通草稿与编辑草稿互相独立。
- 原消息里的 `@` 文件／文件夹引用、`@[标题](dsh-session:…)` 会话引用和 Markdown 引用块会先按 DSH 的文字识别规则还原成编辑器里的引用，而不是退化成普通文本。
- 附件也是有效内容：没有文字、只有图片或文件的草稿可以保存并重新生成；原消息只有图片而没有文字时也能进入编辑模式，其模型回复的“编辑回答”和“重新生成”也同样可用。
- 可以用 DSH 原生的加号、粘贴或拖入调整附件；保存时使用输入框当前的文字和附件作为这条提问的新版本。编辑时仍可切换模型、推理等级和权限；这些选择会改变当前会话，保存后也对后续消息有效，不会随版本切换回退。
- 点 **×** 会保存当前消息的编辑草稿并退出编辑模式：不发送消息，也不调用模型；同时恢复进入编辑模式之前的普通草稿。再次点这条消息的铅笔会重新载入刚才保存的草稿。
- 点圆形铅笔按钮或按 DSH 的发送键（默认 Enter；也可用 Ctrl+Enter）会保存修改并立即重新生成回复；Shift+Enter 仍是换行。编辑模式下原生发送按钮暂时隐藏，避免把它作为一条新消息发到对话末尾。保存成功后，这条消息的编辑草稿会被清除，并恢复进入编辑前的普通草稿。

### 目标（`/goal`）自动轮次

`/goal` 的指令输入本身是 DSH 的 `command-input` 投影，不是普通消息；goal round driver 自动生成的轮次则是 `source.kind = "goal"` 的 `user/message`。Chatlike 会把这些 goal 轮记录进版本树（`goalLocked: true`），但它们只用于保存和展示，不会作为可写分支参与操作。

只有 goal 轮提示、它的模型回复，以及带 `tool-goal` 通知或 `create_goal`／`update_goal` 工具调用的轮次会标记为 `goalLocked` 并变成只读：这些消息的编辑、重新生成、隐藏／显示、删除和版本切换按钮全部禁用，宿主也会以 `goal-locked` 拒绝；相邻的普通消息仍可正常操作。为让普通消息切回包含 goal 轮的分支时不被 DSH 的严格重放误判，重放副本的 `source.kind` 会改成 `dsh-chatlike:goal-replay` 并保留 `goalId/revision/round`，不再被当成新的 goal round；原始 goal 来源事件仍完整保留。只读规则由 `goal-policy.js` 的可替换策略接口提供（默认策略为只读），未来可以注入新实现而不用改 goal 轮检测或按钮结构；启用能力前仍需解决 DSH 的目标轮次严格重放限制。

### 编辑模型回复：会话内可视化编辑器

点击模型回复的铅笔后，Chatlike 会把该回复当前渲染的正文原地切换为可编辑的富文本区域，不再打开弹窗。工具栏提供加粗、斜体、删除线、行内代码、链接，以及 H1–H6、正文、无序／有序／任务列表、引用块、代码块、行内／块级公式和表格；另有撤销／重做、分隔线、换行、清除格式，以及进入表格后的行列增删、整列左中右对齐和代码块语言设置。Ctrl/Cmd+Enter 保存（代码块内先退出代码块），Esc 取消。也可以切到 Markdown 源码编辑。链接、行内／块级公式和表格带有上下文工具：创建链接或公式后表单会保留并预填刚创建的内容，光标停在已有链接或公式旁时也会自动打开对应表单，可直接原位修改链接地址／显示文本或 LaTeX；离开对应元素后关闭，取消后在原元素上再次点击可重开。表格的行列与整列对齐工具条继续在光标进入表格时显示。正文未改、图片也未改时，保存只退出编辑，不产生新版本。

可视模式现在使用随客户端打包的 **Tiptap 3／ProseMirror** 富文本编辑器（不再克隆或改写 DSH 自己渲染的正文 DOM）：原正文节点仍由 DSH 管理，只暂时隐藏，保存／取消时销毁编辑器并恢复。编辑期间原生复制、分支以及 Chatlike 的重新生成等原操作按钮会隐藏，编辑器工具栏显示在消息下方并占据文档流。加粗、斜体、删除线、行内代码和链接可以独立叠加；块类型由 Tiptap 对当前选区的真实状态计算，撤销／重做和列表行为也是编辑器内置的。按钮的选中状态不是静态装饰。

- 可视编辑器编辑回答里连续的 text／image 区段：按钮调用 Tiptap/ProseMirror 的结构化命令，保存时用 `editor.getHTML()` 转回 Markdown，并把 Tiptap 文档拆成有序的 text／image blocks 交给后端，只替换可编辑区段。标题、强调、删除线、行内代码、链接、段落、无序／有序／任务列表（含嵌套列表）、引用块、围栏代码块、GFM 表格（含列对齐）、行内 `$…$` 与块级 `$$…$$` 数学公式可来回转换（`math` 语言围栏会转换为 `$$` 形式）；可视模式下的代码块使用 DSH 原生 CodeBlock 样式的语言标题栏（就是围栏 info string，例如 `text`）和复制按钮，表格使用 DSH 原生表格的字号、分隔线与宽表滚动排版，保存后仍由 DSH 自己渲染。另外支持缩进代码块、Setext 标题、引用式链接、链接标题和尖括号自动链接；列表项可包含多段文字、引用块、代码块及嵌套／混排任务列表。Markdown 图片语法、HTML 块／注释、脚注等仍不在这个子集内，会退回源码模式，不会冒险改写；源码模式仍会在编辑区下方显示消息的图片缩略图、名称和逐图映射文本输入，只修改文字并保存时保留原图片块和顺序。
- **续写回答（新分支）。** 回答操作栏新增“续写”按钮：把当前回答版本完整的 content 作为请求最后一条 assistant 前缀继续生成，不插入任何“继续”用户消息；流式返回的 text 接到末尾 text block；reasoning 合回已有 reasoning block，没有则放在 text 前（接缝处不加入或裁掉空白），让回答仍保持可编辑的单一文本区域。text、reasoning、image 等原有 block 按原顺序保留；没有紧随 tool result 的未完成 tool-call 不进入前缀，也不进入新版本；已完成的 tool-call 会连同对应的 tool result 一并发送。点击续写时先生成新分支再请求模型：当前显示的 branch2 变成续写版本（kind 为 continue，沿用它自己的消息锚点），原内容复制为紧邻其前的新 branch2，分支编号仍保持旧内容在前、续写版本在后；未开启“续写消息后覆盖原消息”时，后续子消息归属旧内容副本，开启覆盖时才继续归属当前显示的续写分支。没有旧子消息时，完成时只更新已显示的续写 branch2 的 content，不再切换路径。若未开启覆盖且旧内容分支有后续子消息，结束时才重放当前续写分支路径以隐藏那些子消息。被截断的纯 reasoning 回复也可以续写；隐藏的版本、goal 锁定或不在模型上下文中的回复不可续写。provider 必须支持 assistant 前缀续写，否则显示错误，不会退化为普通“继续”提示词。续写正文会在生成期间按 DSH 原生 assistant block 的排布实时渲染 Markdown：末尾是 text 时在原 text block 原位重渲染“原文本＋新增文本”，末尾是图片等非 text block 时在该 assistant 的块列末尾新增 text block，并沿用 DSH Markdown 根节点的样式。续写正文刷新由同源 SSE（`/dsh-chatlike/continue-progress-stream`）按 delta 推送，并用 `requestAnimationFrame` 合并到独立的 stream 订阅；高频文本不再等 100ms 轮询，轮询保留为兜底。完成后客户端把当前 Session 事件窗口中对应的 `assistant/message` 的 `message.content` 更新为续写后的完整内容，并 `eventSource.replace` 重建 DSH 聊天节点；原生节点就绪后才移除临时克隆，恢复 DSH 原生 Markdown 渲染。`nativeText` 在服务端仍是旧原文。只有已经收到续写 reasoning 且还没有正文时，才在操作行显示“正在思考…”小状态，不流式展示 reasoning 内容；续写期间输入框保持可编辑，只拦截 composer 内的 Enter 发送（Shift+Enter 换行仍可用），发送按钮由停止按钮覆盖。对 `deepseek-account` 和 `deepseek-official` provider，只要历史能转换成 Chat Completions 消息，`continueReply` 会通过 `deepseekAuth` 的现有凭据直接调用 DeepSeek Chat Completions Beta（`/beta/chat/completions`）的官方对话前缀续写：最后一条 assistant 带 `prefix: true`，思考模式传回 `reasoning_content` 并映射 `thinking`／`reasoning_effort`；assistant 图片 block 会先按该版本的逐图映射文本转成文本（开启“启用文本映射”时），再与相邻 text block 按原顺序直接拼接进这个 Chat Completions 请求（不额外插入换行）；用户或工具消息里的图片、文件等其余无法转换的上下文及其他 provider 仍使用原来的 `llm.stream` 路径。如果模型对前缀请求返回空内容，会在请求里给最后一条 assistant 临时补一个换行空段落重试一次（不会改写原文），让已写完的回答也能再次续写。续写运行期间，输入框右下角的发送按钮会被同款停止按钮覆盖；点击会中止续写，并把已生成的内容（即使尚未收到新文本）保存在当前显示的续写分支中，标记为 unfinished；新复制出的旧内容分支不变。
- 回答里的 assistant image 块成为 Tiptap 官方 Image 扩展的 block node（带 attachmentId 属性）；已有的图片按原顺序显示，可以用 `uiConversation.imageUrl` 解析预览。图片大小沿用 DSH `MessageImage` 的原生 `singleFit`：单张最长边最多 240px、保持宽高比、小图不放大；连续多张按原生图库显示为 64px 方形瓦片。在设置中开启“允许模型消息中插入图片”后，把光标放在顶层段落才会显示工具栏的「添加图片」按钮；该按钮通过 FileReader 取得 PNG／JPEG／WebP／GIF 的 data-URL 预览，并把新图片节点插在光标位置（不是追加到末尾）；可在任意段落之间这样插入，列表／引用／表格／代码块内不行。工具栏下方的图片索引按文档顺序列出当前图片并可逐张移除。保存发送有序 `blocks`：旧图按 attachmentId 引用、新图走 DSH attachment admission；完整的版本 content 快照继续保存结果。
- **图片编辑目前是试验性能力，并带 DeepSeek 请求兼容。** assistant 的 image 块会保存在回答里并继续在编辑器和 DSH 画布中显示；发往名称含 `deepseek` 的 provider 时，Chatlike 在请求侧把 assistant 消息中的每个 image 原位投影成 `[image]` 文本（保留块位置与回放索引，不修改日志、UI 或其他 provider）。这样不会再触发 `UNSUPPORTED_CONTENT`，但模型只看到 `[image]` 占位，看不到原图内容。存在图片时编辑器显示 `editor.imageWarning` 提示。

### 分享回答为图片

回答操作栏的“分享”按钮打开分享窗口，先显示当前选中回答版本的图片预览，可以勾选“包含提问”、是否显示会话标题和本轮详情，再点“导出图片”下载 PNG。回答优先直接克隆 DSH 当前对话中已经渲染好的 Markdown DOM（保留标题、强调、列表、引用、代码块、表格、公式、脚注、图片等全部原生排版），所以外观与聊天正文一致，不会因为 Chatlike 的小编辑器不支持某种 Markdown 语法就退化成源码。只有 DSH DOM 不可用，或当前分支正处于 Chatlike 的编辑态临时替换时，才回退到内嵌 Tiptap 的编辑器渲染；连该子集也不支持的文本才显示为保留换行的纯文本。图片由随客户端打包的 html-to-image 生成，导出时会嵌入 DSH 使用的 KaTeX 字体，让分数、根号、求和／积分上下限等公式的字形与度量保持和原生聊天一致；不依赖 DSH 的内部 MarkdownText 组件。提问按 DSH 原生的右侧气泡显示，并带上提问的图片／文件附件：单图沿用 DSH 的最长边 240px 适配，多张图用 64px 瓦片，文件卡显示扩展名与大小。分享窗口还提供“显示会话标题”和“显示本轮详情”两个可选复选框：标题取 DSH 当前会话的显示标题，本轮详情从 DSH 原生 Chat snapshot 读取模型、耗时、步数，以及可用的工具调用、子代理和 token 用量。它们显示在用户气泡上方；续写、编辑、未完成等非 DSH 原生回合不提供本轮详情（仍可显示会话标题）。

### 设置：通用设置与实验性功能

DSH 的 **插件 → 已安装插件 → Chatlike** 详情页把设置分为 **“通用设置”** 和 **“实验性功能”**。

**通用设置**包括：

- **“加粗 Chatlike 的按钮图标”**，默认开启。它对应原来的粗线图标，更醒目的轮廓有助于辨认按钮；关闭后图标的大小、间距和排列不变，只换回普通线宽，并立即生效。
- **“仅在聊天模式中显示 Chatlike UI”**，默认关闭。开启后，只有聊天模式（Chat mode）的对话显示 Chatlike 的消息按钮、版本切换器和隐藏标记；标准模式、创造模式等其他模式使用 DSH 原生界面。切换会话模式后立即生效。非聊天模式会话的树视图仍可打开和切换，但右侧详情不显示“隐藏／恢复”和“删除”按钮。
- **“重新生成前确认”**，默认关闭。开启后，点击消息操作栏的“重新生成”或未完成回答的“重试”会先出现确认窗口；确认后才发送模型请求。编辑提问后用输入框的圆形铅笔按钮直接保存并重新生成，不会再经过这个确认窗口。
- **“续写前确认”**，默认开启。开启后，点击“续写”会先出现“确认开始续写？”窗口，只有选择“确认”才发送续写请求；弹窗内的小字提示：“续写模型无法读取或编辑工作区内容，只建议聊天使用。”
- **“编辑模型消息时覆盖原消息”**，默认关闭。开启后，保存模型回复编辑仍先创建新的回答版本，成功后静默删除被覆盖的旧版本，并让新版本占用旧版本的编号位置，不新增回答版本。编辑用户消息不受影响。
- **“续写消息时覆盖原消息”**，默认关闭。开启后，续写仍走原流程，但会删除被覆盖的旧版本并让续写分支继承其编号，后续分支仍接续在覆盖后的分支下；生成过程中也不会暂时显示 +1 的版本编号。
- **“快捷按钮启用”**，默认全部勾选。列表中有编辑用户消息、编辑模型消息、重新生成／重试、续写、隐藏／显示、分享、删除、在树中查看八个复选框；取消任一勾选后，对应 Chatlike 按钮不会再渲染到任何对话消息的操作行里。

**实验性功能**先显示 **“允许模型消息中插入图片”**，默认关闭。设置说明带警告：模型消息内插入图片并不完全被 DSH 支持，开启后可能损坏消息。关闭时，模型回复编辑器不会渲染“添加图片”按钮；开启后才会显示该按钮并允许插入图片。

该实验性开关开启后，下方还会显示 **“启用文本映射”**（默认开启）。开启文本映射后，模型回复编辑器里每张图片旁都有一个独立的 **“映射文本”** 输入框；留空表示使用 `[image]`。映射文本随回答版本保存；请求侧只对名称含 `deepseek` 的 provider 生效，把 assistant 消息里的每个图片块原位替换成该图片自己的映射文本，从而避免后续轮次报 `UNSUPPORTED_CONTENT`。聊天记录、编辑器和其他 provider 不受影响；模型只看到映射文本，看不到图片内容。关闭该开关后，包含 assistant 图片历史的 DeepSeek 请求会再次报错。

详情页底部的 **“恢复默认设置”** 会一次清除上述设置的自定义值，恢复为：加粗图标开启、仅聊天模式关闭、重新生成前确认关闭、续写前确认开启、编辑模型消息时覆盖原消息关闭、续写消息时覆盖原消息关闭、快捷按钮全部启用、允许模型消息中插入图片关闭、文本映射开启。它不会改动对话内容或分支历史。

模型回复使用上面的会话内编辑器，保存快捷键是 Ctrl/Cmd+Enter，Esc 取消；用户消息的编辑直接沿用 DSH 输入框的原生发送和换行行为。

## 功能

- 在同一个会话内编辑提问或回答、重新生成回答，并切换不同版本。
- 在编辑提问时可以像发送普通消息一样使用原生输入框的附件、模型、推理等级和权限控件。
- 版本形成嵌套的对话树：切换提问版本时，会连同它的所有回答版本和后续分支一起切换；切换回答版本时，只切换该回答版本自己的后续分支。旧路径会保留。
- 把当前选中的提问＋回答版本对模型隐藏，或随时恢复；不影响同轮其它版本。
- 删除当前版本并保留后续消息，或连同所有后续依赖消息一起删除。
- 重新生成走 DSH 原生流式回合，可能调用工具。停止或出错的尝试会保留为“未完成”版本，之后可以重新生成、切换或删除。
- 旧版本会继续保留在分支历史中；新版本初始没有后续内容，之后发送的消息属于当时选中的版本路径。

## 性能亮点：给模型上下文真·瘦身

Chatlike 的路径切换需要在 DSH surface 上放置遮蔽载体。它们以前是内容为零宽字符 `\u200b` 的 user 消息，会被 `deriveMessages()` 当成真实用户输入送进模型上下文。在一次实际受影响的会话中，模型可见的 190 条消息里，有 **186 条**都是这种纯空白、只用于内部记录的 user 消息。

现在 Chatlike 会在发出模型请求前清除自己的内部载体，效果立竿见影：

- **模型可见消息 190 → 4，直接砍掉 97.9% 的上下文消息数**（该实测会话）。
- **普通对话、续写、重新生成全部受益**，且对所有 provider 生效。
- 只过滤 Chatlike 自己的内部投影（路径切换载体和隐藏版本占位）；真实用户消息、日期 reminder 和工具调用原样保留。
- 不删日志、不压缩历史；只是把**本来就不该进入模型**的内部消息挡在门外。

这不是小修小补，而是把每轮请求里积攒的“空白噪音”彻底清零：模型不用再读上百条无意义消息，也不会再莫名其妙地说“你发了一大串空白”。修完之后 DSH 明显更流畅。

## 容易混淆的地方

- **隐藏不是删除，也不是保密处理。** 隐藏只让当前选中的提问＋回答版本不再被后续模型请求读取；同轮其它版本、后续分支和界面原文都不受影响，可以通过“显示”恢复。原文仍在本地会话日志中，搜索或原始日志读取器仍可能看到它。
- **提问版本和回答版本不是一回事。** `‹ 1/N ›` 在用户消息上时切换的是提问版本，会同时切换该提问下的回答版本及全部后续子树；在模型回复上时切换的是回答版本，只切换该回答版本自己的后续子树。
- **编辑和重新生成不是同一件事。** 编辑模型回复只保存一个新的回答版本，不会调用模型。编辑提问并保存后，会立即用新提问自动重新生成回答。重新生成会走真实模型回合，可能请求审批、调用工具并产生副作用。新版本默认从空的后代开始，旧版本的后续消息只留在旧版本下。
- **回答版本保存完整 content 快照。** 每个回答版本记录该 assistant message 的全部内容块：Markdown 源码位于 `text` 块中，标题、列表、代码块、链接、引用块和原始空白按原文保存；`reasoning`、工具调用、图片引用和未知／自定义块也随版本保留。编辑正文只替换唯一的文本块，切换版本时恢复整份快照，不会重新排版 Markdown 或借用其他分支的块。
- **删除有两种范围。** “删除当前消息”只删除当前选中的回答版本；如果它是该提问版本唯一的回答，提问版本也会一并删除。同轮其它版本和后续消息会尽量保留并重新接续，但在同轮仍有多版本且被删版本有后续消息时，会发生版本合并、层级和分组改变，这种变化直接体现在消息位置和分组上。“删除当前以及后续依赖消息”会删除当前版本和它的所有后续依赖消息。正常清理后，被删版本不能再通过切换恢复；原始日志仍保留。如果当前消息没有任何子消息，弹窗不再显示范围选项，标题变为“确认删除消息？”，小字“删除后无法撤销。”，按钮为“取消”“确认”，确认后按只删除当前消息处理。
- **新发送的消息属于当前选中的版本路径。** 切换到哪个版本后再发消息，新消息就成为那个版本的后代；想回到原来的分支，请在消息下方的版本切换器里切回，而不是继续在当前分支发送。
- **“未完成”也可以是版本。** 被停止、出错或没有生成可读正文的尝试会作为未完成回答版本保留。即使当前没有可读回答，也可能仍能在轮次尾部切换旧回答版本，或重新生成、隐藏、删除它。
- **左侧轮次导航不是版本切换器。** 它是 DSH 原生的整段会话日志时间线；插件会根据 `hiddenTurns` 隐藏其中已删除或移出当前表面的轮次标记，避免出现无法定位的残留项。要切换版本，请使用消息操作栏里的 `‹ 1/N ›` 切换器。
- **权限是整个会话共用的。** DSH 的权限、沙盒和审批策略对同一会话内的所有版本生效；切换提问或回答版本不会回退权限，也不会影响其它会话。
- **“树”负责预览、切换、隐藏／恢复和删除，不做第二套编辑工具栏。** 详情面板可以切换完整路径、隐藏或恢复版本，也可以用与对话相同的确认弹窗删除版本；编辑、重新生成、续写只在 **对话** 中操作。历史片段如果已没有消息位于当前对话表面，可以预览但不能从树里切回，也不能从树里修改。
- **顶部提示不再报告常规操作结果。** 编辑、重新生成（包括停止）、隐藏／恢复和删除（包括发生版本合并）的结果直接体现在版本选择器、消息内容和按钮状态上。只有真正的操作失败、警告或无法确认写入等错误仍会提示。

## 注意事项

- 分支操作要求会话空闲；生成过程中这些按钮可能暂时禁用。原生重新生成期间仍可使用 DSH 原有的输入、权限、附件和停止控件。
- 切换版本会追加真实的 DSH 回合来重放选中路径，因此会话日志会变长；这不是压缩操作。原始日志、搜索和导出仍可能看到旧副本。
- **拆分需要手动确认，和卸载没有关系。** 在 **插件 → 已安装 → Chatlike** 详情页点击 **“拆分所有分支会话”**，会先弹出“确认拆分所有分支为独立会话？”确认框，并提示“此操作不可逆！”。确认后插件才会把带版本历史的各叶子路径拆分成独立会话，并在按钮旁显示结果。原会话不会改变，插件也不会被卸载；卸载或更新不会自动拆分。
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

Installing requires no build step — the shipped `client.js` already contains the bundled Tiptap runtime. For a local install, enter the cloned directory’s absolute path in **Add plugin**, or run:

```sh
dsh plugin --profile web add /absolute/path/to/dsh-chatlike
```

You can also run `npm pack` in the checkout and provide the resulting `.tgz` path to the installer.

When changing the visual editor source, run `npm install` and then `npm run build:editor-runtime` to regenerate the Tiptap runtime block at the top of `client.js`.

## Where the controls are

Chatlike adds controls to DSH’s message action rows. Hover or focus a user message or model reply to reveal them; the latest reply’s row is usually visible without hovering.

![Action row below a model reply: copy, like, dislike, hide, edit, regenerate, delete, branch](docs/images/answer-actions.png)

![Action row below a user message: time, copy, edit](docs/images/user-actions.png)

- **User message** (second image): the pencil edits the prompt. When there is more than one prompt version, a `‹ 1/N ›` version switcher appears at the left end of the row.
- **Model reply** (first image): eye = hide/show, pencil = edit reply, circular arrow = regenerate, trash = delete this version. Copy, like/dislike, and the branch-style icon are DSH’s native actions and are left unchanged.
- A version switcher only appears when there is more than one version. Unavailable buttons fade and explain why in their tooltip.
- A stopped or errored reply with no readable final body shows an **Unfinished** marker at the turn tail, with regenerate, hide, and delete controls there. A hidden current version shows a **Hidden from model** marker.

### Editing a user message: in the native composer

Clicking the pencil under a user message no longer opens a separate edit dialog. It puts the composer into an **edit mode**: an **Editing message** strip sits in the same context-dock stack as **Goal** and **Ongoing tasks**, last by default, with an **×** to leave; a locate button to its right scrolls the conversation smoothly to the edited message and centers it with its surrounding context. The native send button is replaced by a same-sized round pencil button. The edited message shows an **Editing** badge below it, and that session’s edit, regenerate, delete, hide, and version-switch actions are temporarily disabled.

- Entering edit mode stashes the composer’s ordinary draft and shows that message’s own edit draft in the composer. Each user message has a separate saved draft. With no saved draft (or an empty one), the original message text, references, and attachments are loaded; otherwise the saved draft is loaded. Ordinary and edit drafts stay independent.
- `@` file/folder mentions, canonical `@[title](dsh-session:…)` session mentions, and Markdown quoted blocks from the original message are restored as composer references using DSH’s own text-recognition rules instead of remaining plain text.
- Attachments count as content: an edit with images/files but no text can be saved and regenerated, and an image-only prompt can enter edit mode; Edit reply and Regenerate remain available on its model reply too.
- The native plus button, paste, and drop still manage attachments. Saving uses the composer’s current text and attachments as the new question version. Model, reasoning effort, and permission controls also stay available; changing them changes the current Session immediately and keeps applying to later messages (switching versions does not restore an earlier choice).
- **×** saves this message’s edit draft and leaves edit mode: nothing is sent and no model is called; the ordinary draft from before edit mode is restored. Clicking that message’s pencil again reloads the saved edit draft.
- The round pencil button (or DSH’s normal send gesture, Enter by default; Ctrl+Enter also works) saves the edit and immediately regenerates the reply. Shift+Enter still inserts a new line. The native send button is temporarily hidden so the edited text is not sent as a new message at the end. After a successful save, that message’s edit draft is removed and the ordinary draft from before edit mode is restored.

### Goal (`/goal`) automatic rounds

The `/goal` command input itself is a DSH `command-input` projection, not an ordinary message. Rounds created by the goal round driver are `user/message` events with `source.kind = "goal"`. Chatlike records them in the version tree with `goalLocked: true`, but they are preserved as read-only history, not writable branches.

Only goal-round prompts, their model replies, and turns with `tool-goal` notices or `create_goal` / `update_goal` tool calls are marked `goalLocked` and read-only: edit, regenerate, hide/show, delete, and version switching are disabled, and the host rejects them with `goal-locked`; neighboring ordinary messages remain fully operable. So ordinary messages can still switch back to a branch that contains a goal round without triggering DSH’s strict replay check, replay copies change their `source.kind` to `dsh-chatlike:goal-replay` while keeping `goalId/revision/round`; they are no longer counted as new goal rounds. The original goal-sourced events stay intact. The read-only rule comes from the replaceable policy interface in `goal-policy.js` (read-only by default), so a future implementation can be injected without changing goal-round detection or the button structure; any provider enabling a capability must first address DSH’s strict goal-round replay validation.

### Editing model replies: an in-place visual editor

Clicking a reply’s pencil now replaces that reply’s rendered body in place with an editable rich-text region instead of opening a dialog. The toolbar provides bold, italic, strikethrough, inline code and links, plus H1–H6 headings, paragraphs, bulleted/numbered/task lists, block quotes, code blocks, inline/display math and tables; it also has undo/redo, horizontal rule, line break, clear formatting, table row/column tools, whole-column alignment while in a table, and a code-block language field. Ctrl/Cmd+Enter saves (inside a code block it exits the code block first) and Esc cancels; a Markdown source mode is also available. Links, inline/display math and tables have contextual tools: after creating a link or formula the tool form stays open with the created content, and when the caret is in or next to an existing link or formula node the matching form opens automatically so its URL/display text or LaTeX can be changed in place. It closes when the caret leaves that element, and clicking the element again after cancelling reopens it; the table row/column and column-alignment toolbar still appears whenever the caret is inside a table. Saving with neither text nor images changed only leaves editing and does not create a new version.

Visual mode now uses a bundled **Tiptap 3 / ProseMirror** rich-text editor instead of cloning or mutating DSH’s rendered Markdown DOM. The original body node stays under DSH’s control and is only hidden; saving or cancelling destroys the editor and restores it. While editing, the original copy/branch and Chatlike regenerate controls are hidden and the editor toolbar occupies the message footer in normal flow. Bold, italic, strikethrough, inline code and link can combine. Block state comes from Tiptap’s live selection, and undo/redo and list behavior come from the editor itself. Button pressed state is never static decoration.

- The visual editor edits the reply’s contiguous text/image region: toolbar buttons invoke Tiptap/ProseMirror structured commands, and save converts `editor.getHTML()` back to Markdown while splitting the Tiptap document into ordered text/image blocks for the host, replacing only the editable region. Headings, emphasis, strikethrough, inline code, links, paragraphs, bulleted/ordered/task lists (including nested lists), block quotes, fenced code blocks, GFM table column alignment, inline `$…$` / display `$$…$$` math (a `math` fence is canonicalized to `$$` on save) round-trip. Code blocks use a DSH-native CodeBlock-style language banner (the fence info string, for example `text`) and copy button, and tables use DSH’s native type, separators and wide-table scrolling while remaining editable; saved replies are rendered by DSH itself. Additional support covers indented code blocks, setext headings, reference-style links, link titles and angle-bracket autolinks; list items may contain multiple paragraphs, blockquotes, code blocks and nested/mixed task lists. Markdown image syntax, HTML blocks/comments, footnotes and other syntax outside this subset fall back to source mode rather than being rewritten blindly; in source mode the editor still shows the message’s image thumbnails, names and per-image mapping inputs, and saving a text-only edit preserves the original image blocks and their order.
- **Continue reply (new branch).** A Continue button appears in the reply actions. It sends the selected reply version’s complete content as the final assistant prefix of a model request, with no synthetic “continue” user prompt; streamed text joins the trailing text block and streamed reasoning joins the existing reasoning block (or goes before the text when none exists), without adding or trimming boundary whitespace, keeping one editable text region. Existing text, reasoning, image and other blocks keep their order. A tool call with no following tool result is dropped from both the prefix and the new version, while a completed tool call is sent together with its matching tool result. Clicking Continue creates the branch before requesting the model: the currently displayed branch2 becomes the continuation version (kind continue, keeping its own message anchors), while the old content is copied into a new branch2 immediately before it. Version numbering therefore keeps the old content first and the continuation second. When Overwrite messages after continuing is off, existing descendants belong to the old-content copy; only with overwrite on do they stay owned by the displayed continued branch. When there are no old descendants, completion updates only the already displayed continuation branch’s content with no path switch. When overwrite is off and the old-content branch has following messages, completion replays the active continuation path to hide them. Truncated reasoning-only replies can continue too; hidden versions, goal-locked messages and replies outside the model context cannot. The provider must support assistant-prefix continuation; otherwise an error is shown and no ordinary “continue” prompt is substituted. While generated, the new text re-renders Markdown in place following DSH’s native assistant-block layout: if the reply ends with text, the same text block shows “original text + new text”; if it ends with an image or another non-text block, a new text block is appended at the end of that assistant’s block column, reusing the DSH Markdown root’s styling. Continuation progress is pushed by same-origin SSE (`/dsh-chatlike/continue-progress-stream`) on each delta and coalesced with `requestAnimationFrame` into a dedicated stream subscription; high-frequency text no longer waits for the 100ms poll, which remains the fallback. On completion the client replaces the matching `assistant/message`’s `message.content` in the current Session event window with the complete continuation content and calls `eventSource.replace` to rebuild DSH’s chat nodes. Only after the native node is ready does it remove the temporary clone and restore DSH’s native Markdown rendering. `nativeText` is still the old original on the server. Only after continuation reasoning has arrived while no text has arrived yet does the action row show a small “Thinking…” status; reasoning content itself is not streamed. During continuation the input stays editable: only Enter inside the composer is blocked from sending (Shift+Enter still inserts a newline), and the Send button is covered by Stop. For the `deepseek-account` and `deepseek-official` providers, a history that can be converted to Chat Completions messages uses `deepseekAuth`'s existing credential to call DeepSeek’s official Chat Completions Beta endpoint (`/beta/chat/completions`) with `prefix: true` on the last assistant message, passing `reasoning_content` and mapping `thinking` / `reasoning_effort` in thinking mode. Assistant image blocks are first replaced by that version’s per-image mapping text when **Enable text mapping** is on, then concatenated directly with adjacent text blocks in order for the same Chat Completions request (no newline is injected). Images in user or tool messages, files, other unconvertible contexts and other providers still use the previous `llm.stream` path. If the model returns no content for a prefix request, the plugin retries once after temporarily appending a blank paragraph (a newline) to the last assistant message in that request only — the original content is not changed — so a reply that already ends with a complete sentence can be continued again. While a continuation is running, the composer's bottom-right Send button is covered by the matching Stop button. Stopping aborts the request and keeps whatever was generated (even if no new text had arrived yet) in the currently displayed continuation branch, marked unfinished; the copied old-content branch stays unchanged.
- Assistant image blocks are Tiptap official Image-extension block nodes carrying an attachmentId attribute. Existing images render in their original order and use `uiConversation.imageUrl` for preview resolution. Their size follows DSH `MessageImage`’s native `singleFit`: a lone image’s long edge is capped at 240px, its aspect ratio clamps to [0.25, 4], and small images are never upscaled; consecutive images use the native 64px gallery tiles. After enabling Allow inserting images in model messages in Settings, place the cursor in a top-level paragraph to see Add images; the button reads PNG/JPEG/WebP/GIF files into data-URL previews and inserts image nodes at that cursor instead of appending them at the end; images can be placed between any top-level text blocks (not inside lists, blockquotes, tables or code blocks). An image index below the toolbar follows document order and can remove individual images. Saving sends ordered `blocks`: old images stay attachment references and new images go through DSH attachment admission; the full reply-version content snapshot remains the source of truth.
- **Image editing is experimental and now has a DeepSeek request compatibility path.** Assistant image blocks stay in the reply and remain visible in the editor and DSH canvas. For providers whose name contains `deepseek`, Chatlike projects each assistant image block in place to configurable text on the request side only (default `[image]`; keeping block positions and replay indexes, without modifying the log, UI or other providers). This avoids `UNSUPPORTED_CONTENT`, but the model sees only the placeholder and not the original picture. The editor shows `editor.imageWarning` whenever images are present.

### Sharing a reply as an image

The Share action in a reply's action bar opens a dialog with a generated preview of the active reply version. Toggle Include question and the optional Show conversation title / Show turn details boxes if wanted, then choose Export image to download a PNG. The answer preferentially clones the Markdown DOM DSH has already rendered in the live transcript (headings, emphasis, lists, quotes, code blocks, tables, math, footnotes and images), so it looks like the native reply and never falls back to Markdown source merely because Chatlike's small editor subset cannot parse a construct. The bundled Tiptap editor renderer is used only when the DSH DOM snapshot is unavailable or the branch is temporarily represented by Chatlike's edit-mode clone; only text outside that subset falls back to whitespace-preserving plain text. Images are generated by the bundled html-to-image runtime, which embeds the KaTeX fonts used by DSH so formula glyphs and metrics (fractions, radicals, sum/integral limits) match the native transcript; it does not use DSH internal MarkdownText. The prompt is shown as a right-aligned native-style bubble with its image/file attachments: a lone image follows DSH’s 240px long-edge fit, multiple images use 64px tiles, and file cards show extension and size. The dialog also offers Show conversation title and Show turn details checkboxes above the prompt bubble. The title is DSH’s current session display title; the turn details come from DSH’s native Chat snapshot (model, duration, steps, and available tool-call, subagent and token counts). Non-native reply flows such as continuation, edit and unfinished branches do not offer turn details (the conversation title remains available).

### Settings: general and experimental

The **Plugins → Installed plugins → Chatlike** detail page groups its settings into **General settings** and **Experimental features**.

**General settings** includes:

- **Bold Chatlike icons**, on by default. It uses the original heavier strokes; the stronger outline makes the buttons easier to notice and helps remind you to avoid accidental clicks. Turning it off keeps the same icon sizes, spacing, and layout while using regular-weight strokes. The change applies immediately.
- **Show Chatlike only in Chat mode**, off by default. When on, only conversations using Chat mode show Chatlike’s message buttons, version switchers, and hidden markers; Standard, Creator, and other modes show no Chatlike UI and keep the native DSH interface. Switching a conversation’s mode applies the choice immediately. The tree view of a non-Chat-mode conversation remains viewable and switchable, but its right-hand details omit Hide/Restore and Delete.
- **Confirm before regenerating**, off by default. When on, clicking Regenerate on a message action row or Retry on an unfinished reply opens a confirmation dialog first. Saving an edited prompt with the composer’s round pencil button goes straight into the edit flow without this confirmation.
- **Confirm before continuing**, on by default. When on, clicking Continue opens a **Start continuation?** dialog with Cancel and Confirm; only Confirm sends the continuation request. The dialog also shows the small note “The continuation model cannot read or edit workspace content; use it for chat only.”
- **Overwrite model messages when editing**, off by default. When on, saving a model-reply edit still creates the new reply version first, then silently removes the overwritten old version and gives the new version its number slot without increasing the answer-version count. Editing user messages is unaffected.
- **Overwrite messages when continuing**, off by default. When on, Continue still runs its normal path, but removes the overwritten old version and lets the continuation branch inherit its number while keeping descendants attached; the version number never temporarily increases during generation.
- **Enable quick buttons**, all checked by default. The list has eight checkboxes: edit user message, edit model message, regenerate / retry, continue, hide / show, share, delete, and view in tree. Unchecking one prevents that Chatlike button from rendering in any conversation message action row.

**Experimental features** starts with **Allow inserting images in model messages**, off by default. Its description warns: inserting images into model messages is not fully supported by DSH, and enabling this may corrupt messages. When off, the reply editor does not render the Add images button; when on, the button becomes available.

While this experimental toggle is on, the setting **Enable text mapping** (on by default) also appears below it. With text mapping on, each image in the model reply editor has its own **Mapping text** field; leave it blank to use `[image]`. Mapping text is saved with that reply version. For providers whose name contains `deepseek`, each image block in assistant messages is replaced in place with that image’s own mapping text before sending, avoiding `UNSUPPORTED_CONTENT` on later turns. The transcript, editor and other providers are unchanged, and the model sees only the mapping text rather than the image content. Turning the mapping option off makes DeepSeek requests with assistant-image history fail again.

**Restore default settings** at the bottom of the detail page clears the overrides for these settings: bold icons on, Chat-mode-only off, confirm-before-regenerating off, confirm-before-continuing on, overwrite-model-edits off, overwrite-continuations off, all quick buttons on, allow inserting images in model messages off, and text mapping on. It does not change conversation content or branch history.

Model replies use the in-place editor above: Ctrl/Cmd+Enter saves and Esc cancels. Editing a user message instead uses the native composer’s own send and newline behavior.

## What it does

- Edit prompts or replies, regenerate replies, and switch between versions without leaving the conversation.
- Edit prompts with the native composer’s attachments, model, reasoning-effort, and permission controls.
- Versions form a nested conversation tree: switching a prompt version also switches all of its reply versions and descendant branches; switching a reply version switches only that reply’s descendants. Old paths remain stored.
- The top-level views are now **Chat | Tree | Trajectory** (Trajectory still requires DSH developer tools). **Tree** previews every prompt and reply version with its own descendants and marks the current path, hidden versions, and unfinished versions. Selecting a version only opens its details, with **Switch to this version**, **Hide / Restore this version**, and **Delete this version…** actions. A switch returns to Chat, scrolls to the target prompt, and highlights the full question-and-answer block (the prompt and its model reply); edit, regenerate, and continue stay in Chat rather than Tree. Only the current path is expanded by default; only prompt or reply nodes whose own or child versions branch have a ▸/▾ expand button, and one click expands the whole branch subtree. Leaving the Tree remembers its expanded shape and focused message and restores them on the next visit to the same Session; if that focus was deleted, it falls back to the last message on the currently displayed conversation path. At the top of the Tree you can search prompt and reply text; Filters lets you narrow results by turn range, date range, prompts only / replies only, attachments only, branch points only / leaf nodes only, and current branch only, hidden versions, unfinished versions, or Goal-protected versions. Clicking a result (or pressing Enter in the search box for the first result) selects that version, expands its ancestor path, and scrolls it into view. Any prompt or reply version can also get a short name and note (saved automatically as you type, with no Save button); names appear on tree nodes and in details, notes display with a `//` prefix (not in the input), and search matches names and notes too. Model-message action rows offer **View in tree**: it opens the Tree view, selects the matching reply version, expands its path, and scrolls to that message. Earlier fragments that no longer sit on the conversation surface stay folded as read-only previews.
- Hide or restore the currently selected prompt+reply pair from the model’s future context without affecting sibling versions.
- Delete the current version while keeping later messages, or delete it together with its dependent messages.
- Regenerate through a native DSH streaming turn that can call tools. A stopped or errored attempt is kept as an unfinished reply version that can be regenerated, switched to, or deleted.
- Old versions remain in branch history. A new version starts with no descendants; messages sent later belong to whichever version path is selected at the time.

## Performance highlight: a real context diet

Chatlike’s path switching needs mask carriers on DSH’s surface. They used to be user messages containing only the zero-width character `\u200b`, which `deriveMessages()` passed to the model as if they were real user input. In one real affected session, **186 of the 190 model-visible messages** were these blank, bookkeeping-only user messages.

Chatlike now removes its own internal carriers before every model request, with immediate results:

- **190 → 4 model-visible messages: 97.9% fewer contextual messages** in that measured session.
- **Ordinary chat, Continue and Regenerate all benefit**, across every provider.
- Only Chatlike’s own internal projections (mask/path-switch carriers and hidden-version placeholders) are filtered; real user messages, date reminders and tool calls stay intact.
- No logs are deleted and no history is compacted; this simply keeps **internal messages that never belonged in model input** out of the request.

This is not a cosmetic tweak: it wipes the accumulated “blank noise” out of every request. The model no longer has to read hundreds of meaningless messages — and no longer complains that you sent “a huge wall of blanks”. DSH is noticeably snappier after the fix.

## Easy to confuse

- **Hide is not delete, and it is not a privacy guarantee.** It removes only the selected prompt+reply version from future model context. Sibling versions, descendants, and visible transcript text are unaffected, and you can restore it with Show. The original text remains in the local session log and may still appear in search or other raw-log readers.
- **Prompt versions and reply versions are different.** A `‹ 1/N ›` switcher on a user message switches the prompt version and its whole tree of replies and descendants. One on a model reply switches only that reply’s own descendant subtree.
- **Edit is not regenerate.** Editing a reply only saves a new reply version and does not call the model. Saving an edited prompt immediately regenerates a reply from that new prompt. Regenerate runs a real model turn and may request approvals, call tools, and have side effects. New versions start with no descendants; later messages from the old version stay with the old version.
- **Reply versions store a full content snapshot.** Each reply version records every content block of its assistant message: Markdown source lives in the `text` block, and headings, lists, code fences, links, block quotes, and original whitespace are preserved verbatim; `reasoning`, tool calls, image references, and unknown/custom blocks remain with that version too. Editing the body replaces only the single text block, and switching versions restores the whole snapshot without reflowing Markdown or borrowing blocks from another branch.
- **There are two delete scopes.** “Delete this message” removes the selected reply version (and its prompt version if that was the only reply). Sibling versions and later messages are preserved and reattached, but when siblings remain and the deleted version had later messages, versions are structurally merged and levels/grouping change; the change is shown directly in the message positions and grouping. “Delete this message and its dependent messages” removes the selected version and all of its dependent messages. After normal cleanup a deleted version cannot be recovered with the switcher; the raw log is still append-only. If the selected message has no child messages, the dialog no longer shows the two scope options: its title is “Delete this message?”, the small note reads “This cannot be undone.”, and the buttons are “Cancel” and “Confirm”. Confirming then deletes only the current message.
- **New messages belong to the selected path.** After switching versions, a new message becomes a descendant of the selected version. To return to an old branch, switch back with the version switcher before sending.
- **Unfinished is still a version.** A stopped, errored, or no-readable-text attempt is kept as an unfinished reply version. Even without readable reply text, the turn tail may still let you switch back to an older answer version, regenerate, hide, or delete it.
- **The left turn rail is not the version switcher.** It is DSH’s native chronological navigation over the session log; the plugin hides marks for deleted or off-surface turns according to `hiddenTurns`, avoiding stale entries that cannot be located. Use the message action-row switcher to change versions.
- **Permissions are session-wide.** DSH permission, sandbox, and approval policies apply to every version in the session. Switching versions does not revert them or affect other sessions.
- **Tree handles preview, switching, hide/restore, and delete; it is not a second editing toolbar.** Details can switch a complete path, hide or restore a version, and delete with the same confirmation dialog as Chat; edit, regenerate, and continue stay in Chat. A historical fragment with no message on the current conversation surface remains preview-only.
- **Top toasts no longer report ordinary results.** Edit, regenerate (including Stop), hide/show, and delete (including structural merges) are shown by the selected version, the text, and the button state. Only genuine operation failures, warnings, or unconfirmed writes still raise a notice.

## Notes

- Branch actions require an idle session and may be disabled while generating. Native DSH input, permissions, attachments, and Stop remain usable during native regeneration.
- Switching versions appends real DSH turns to replay the selected path, so the session log grows; this is not compaction. Raw logs, search, and exports may still show old copies.
- **Splitting is a separate manual action and is unrelated to uninstall.** On the **Plugins → Installed plugins → Chatlike** detail page, click **Split all branch conversations**. A confirmation asks **Split all branches into independent conversations?** and warns **This action cannot be undone!** Only after confirmation does Chatlike split each leaf path with version history into an independent Session and show the result beside the button. The source conversations and the installed plugin are left unchanged; uninstalling or updating does not split automatically.
- Do not restart, reload, or disable the plugin during a branch operation. Try it on a copy or a new conversation first if the conversation is important.
- Chatlike relies on some DSH internal interfaces and may need adaptation after a DSH upgrade. See the [detailed behavior reference](docs/REFERENCE.md) for internals and known limitations.

Feedback is welcome in [GitHub Issues](https://github.com/ADgirmy/dsh-chatlike/issues). License: [MIT](LICENSE).
