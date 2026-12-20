# Changelog

## 1.4.6 — 2026-12-21

### 中文
- **修复关闭流式动画后长会话在工具调用时出现长帧。** 流式文字动画引擎不再在用户设置加载前以默认开启状态启动一次；只有设置快照就绪后才创建，且在 `streamAnimation: false` 时保持未启动。引擎停止时立即释放全局 `<style>` 和 `CSS.highlights` 注册，重新启用时再创建，消除了约 1900 行会话在每次工具调用前后出现约 290ms 长帧的问题。
- **流式跟随滚动的速度更平滑。** 跟随尾部时不再在每次内容增长时重置一段缓动曲线，而是在 `requestAnimationFrame` 中维护连续滚动速度：从静止按最大加速度（1800px/s²）平滑起步，速度变化受加速度上限约束；响应时间随最近的内容增长速度（240ms 窗口平滑）在 96–180ms 间自适应，峰值速度上限为 900–3000px/s。流式输出期间允许视口略微落后于真实底部（底部正文可能短暂溢出可见区域），短暂追平当前底部时也不会中途停住或重置速度；输出停止后会平滑减速到精确底部。滚轮、触摸等操作仍会立即取消跟随并让出控制，全程只写 `scrollTop`，不调用 `scrollTo`。
- **生成结束后的收尾滚动更平滑。** 流式标记消失后不再立即卸载滚动跟随器；到达当前底部后会继续跟随，直到 DSH 的运行状态被本轮操作栏替换（下方 UI 加载完成），之后等待约 300ms 没有新的高度变化才恢复原生滚动。这样最后出现的内容、操作栏和 Chatlike 消息按钮带来的高度变化都会由同一个动画平滑接住。滚轮、触摸等用户操作仍会立即取消跟随。
- **降低生成期间的每帧开销。** 普通消息操作栏和版本桥不再让每条消息在每次 DSH Chat 快照更新时都执行节点查询：普通消息不订阅 Chat 快照，只在需要替换版本正文、续写流或分享时按需解析节点；没有编辑目标时编辑栏也直接返回，不再构建 Chat 节点索引。流式文字淡入会跳过代码、公式、隐藏内容等不可淡入子树，移除逐帧重复的 Range 校验，并把短时间内的连续新文本合并到同一个淡入分组，减少 DOM 遍历和高亮范围迁移。滚动跟随器每帧只读取一次 `scrollTop`。
- **降低工具调用时的帧开销。** 流式文字淡入的 mutation 处理跳过 tool-call／tool-result 等非 assistant-step 流程子树，不再扫描工具参数和结果 DOM 来找流式根；版本替换观察器也忽略这些流程行的更新，并在应用时只查询当前需要替换的节点键。没有隐藏轮次、模型隐藏或收尾切换时，TranscriptPatcher 在运行期间只更新运行状态条的可见性，不再每次结构变化都重建全部 reveal 端点和轮次／分组隐藏状态；隐藏与模型隐藏集合为空时也跳过对应扫描。

### English
- **Fix long frames around tool calls in long sessions when streaming animation is off.** The streaming text animation engine is no longer started with its default-on preference before the user's settings load; it is created only after the settings snapshot is ready and stays inactive when `streamAnimation: false`. Stopping the engine now immediately releases its global `<style>` and `CSS.highlights` registrations and recreates them if the setting is enabled again, eliminating the roughly 290ms long frames previously observed around tool calls in a ~1900-row session.
- **Smoother streaming follow-scroll velocity.** While following the tail, each content update no longer restarts an easing curve; the follower keeps a continuous scroll velocity in `requestAnimationFrame`. It accelerates from rest under a maximum acceleration (1800px/s²), and velocity changes are acceleration-limited. The response time adapts between 96ms and 180ms to the recent content-growth speed (smoothed over a 240ms window), with peak speed capped at 900–3000px/s. While output is streaming, the viewport may trail the true bottom slightly (bottom text can briefly overflow below the visible area); briefly catching the current bottom does not stop the follower or reset its velocity. Stopping output decelerates smoothly onto the exact bottom; wheel, touch, and other reader input still cancel following immediately and yield control, and the follower writes only `scrollTop` without calling `scrollTo`.
- **Smoother post-generation settle.** When streaming ends, the scroll follower is no longer removed immediately. After reaching the current bottom it keeps following until DSH replaces its running status with the completed turn's actions row (the lower UI), then waits for about 300ms without further height growth before restoring native scrolling. Late content, action-row, and Chatlike message-button height changes are therefore picked up by the same animation. Wheel, touch, and other user input still cancel following immediately.
- **Reduce per-frame overhead during generation.** Ordinary message action rows and variant bridges no longer make every message run a Chat node lookup on every DSH Chat snapshot update: ordinary messages do not subscribe to the Chat snapshot, and the node is resolved on demand only for variant text replacement, a continuation stream, or sharing; without an edit target the composer edit controls also return before building the Chat node index. Streaming text fades now skip non-fadeable subtrees such as code, math, and hidden content, stop re-validating ranges every frame, and merge rapid consecutive chunks into one fade bucket to reduce DOM walks and highlight range moves. The scroll follower reads `scrollTop` once per frame.
- **Reduce frame cost during tool calls.** The streaming-fade mutation handler skips non-assistant-step flow subtrees such as tool-call and tool-result rows instead of scanning tool argument and result DOM for streaming roots; the variant-patch observer also ignores those row updates and queries only the node keys it needs when applying. While running with no hidden turns, model-hidden turns, or settling switch, TranscriptPatcher only updates the running-status visibility instead of rebuilding every reveal endpoint and turn/group hidden state on each structural change; empty hidden/model-hidden sets skip their scans too.

## 1.4.5 — 2026-12-20

### 中文
- **修复分支编辑、切换后 DSH 上下文占用虚高。** 每次替换会话 surface 前按 DSH 的 shadow-price 协议写入 `compaction/prune` 计量事件，让 token-meter 的上下文占用投影扣除被替换的旧路径；宿主不支持该事件时跳过计量并继续替换。
- **修复重放回合把整回合 token 用量当成一次请求造成的上下文突增。** 重放回答优先按原回合每个 assistant 步骤恢复用量，最终回答保留最后一次请求的样本；可分摊的失败尝试差额移到较早步骤，避免整回合累计值被当作一次请求采样上下文占用。
- **流式跟随滚动改为连续、自适应速度的 rAF 缓动。** 跟随尾部时不再等待累计约三行，内容底部每次增长都会刷新目标；全程只保留一条 `requestAnimationFrame` 循环，以当前视口为起点、最新底部为目标，按进度用 `easeOutCubic` 取位置，基础缓动时长随最近的内容增长速度在 140–320ms 间自适应——输出越快，跟随越紧凑；大距离追赶会按峰值速度上限延长时长，避免跳变。全程不调用原生平滑滚动 `scrollTo`；输出停止后按剩余距离收拢到底部，用户滚轮、触摸等操作会立即取消当前动画并让出控制。
- **修复正文开始后“深度求索中，用时…”状态仍然显示。** Chatlike 在会话运行期间也会维护 DSH 独立的 `data-chat-running` 状态；当前轮次出现可见的 assistant 正文回复行后隐藏该状态（分支切换保护期间仍照旧隐藏），开始新轮次、正文尚未出现时恢复显示。

### English
- **Fix inflated DSH context occupancy after branch edits and switches.** Each session surface replacement is now preceded by a DSH shadow-price `compaction/prune` metering event so token-meter's context occupancy projection subtracts the old path; hosts without that event skip the metering and keep the replacement.
- **Fix context jumps caused by treating a replayed turn's whole-turn token usage as one request.** Replayed replies now restore usage per original assistant step so the closing answer retains its final request sample; allocatable failed-attempt residuals move to earlier steps instead of sampling the whole-turn total for context occupancy.
- **Continuous adaptive-speed rAF easing for streaming follow scrolling.** While following the tail, the follower no longer waits for roughly three new lines: every content growth refreshes the target. One `requestAnimationFrame` loop runs at a time, easing from the current viewport to the latest bottom with `easeOutCubic`; the base duration adapts between 140ms and 320ms to the recent content-growth speed, and long catch-ups stretch so their peak speed stays capped. It never calls native smooth `scrollTo`; once output stops it settles onto the remaining bottom gap, and wheel or touch input cancels the in-flight animation immediately and yields control.
- **Fix the “Deep diving for …” status remaining visible after the reply body starts.** Chatlike now maintains DSH's separate `data-chat-running` status while a session runs: once the current turn has a visible assistant response row, it hides the status (branch-switch guards already hide it), and shows it again when a new turn has no reply body yet.

## 1.4.4 — 2026-12-20

### 中文
- **新增“动画”设置与切换过渡。** 设置面板新增“动画”分组和“切换动画”开关（默认开启）。版本切换、重新生成、编辑保存和删除时，消息列表会整体淡出再淡入；对话／树／轨迹标签切换及普通会话切换也使用同样的淡出淡入。过渡在点击操作时即开始，删除确认弹窗会立即关闭；树视图在首帧前先稳定文字布局。关闭开关、启用“减少动态效果”或页面不可见时直接切换。
- **新增流式文字淡入与按行跟随滚动。** 普通回答、原生重新生成和续写中新流出的 Markdown 文字在约 700ms 内柔和淡入，不改变段落、标题或列表的高度与换行；续写更新改为协调已有 DOM 节点，避免整块重建打断淡入。跟随尾部时，内容底部每新增约三行调用一次原生 `scrollTo({ behavior: 'smooth' })` 追到底，流结束时补齐最后不足三行的增量；DSH 仍标记跟随时忽略其非底部中间写入，避免滚动条回退。滚轮上滚、触摸、键盘上滚、拖动滚动条以及 Chatlike 自身的滚动恢复仍会立即让出控制。
- **原生生成结束后的操作更快可用。** Chatlike 会响应 DSH 的流结束和状态事件，及时唤醒原生收尾结算；原生重新生成的版本切换和消息操作不再等待固定轮询或最终 flush。重新生成开始前后会隐藏内部排队／插话提示和抢先出现的原生操作行，避免界面短暂闪烁。
- **修复向更早历史滚动时翻出隐藏分支的问题。** 自动加载更早历史时不再把隐藏分支的历史翻出到当前路径，滚动停在已加载的可见路径，避免列表回弹。

### English
- **New Animation settings and transition fades.** The settings panel adds an Animation group and a Switch animation toggle (on by default). On version switches, regeneration, edit saves, and deletion, the message list fades out and back in; conversation/tree/trajectory tab switches and ordinary session switches use the same fade. The fade starts as soon as the action is clicked, delete confirmations close immediately, and the tree settles its text layout before the first paint. Disabling the toggle, enabling reduced motion, or hiding the page switches directly.
- **New streaming text fade and line-based follow scrolling.** Newly streamed Markdown text in ordinary replies, native regeneration, and continuation fades from 20% to full color over about 700ms without changing paragraph, heading, or list heights or line wrapping; continuation updates now reconcile existing DOM nodes so whole-subtree rebuilds do not break the fade. While following the tail, the follower calls the native `scrollTo({ behavior: 'smooth' })` once for roughly every three new lines and flushes any remaining sub-three-line gap when output ends; while DSH still reports following, its intermediate non-bottom writes are ignored so the scrollbar does not jump back. Wheel-up, touch, upward keyboard scrolling, scrollbar drags, and Chatlike's own scroll restores still yield control immediately.
- **Faster availability after native generation ends.** Chatlike reacts to DSH stream-end and status events to wake native settlement promptly; version switching and message actions for a native regeneration no longer wait for the regular polling or final flush. Internal queue/steering notices and prematurely shown native action bars are hidden around regeneration start to avoid brief UI flashes.
- **Fix scrolling into hidden branch history when loading older turns.** Automatic older-history loading no longer pages through hidden branches outside the current path; scrolling stops at the loaded visible path, preventing list bounce.

## 1.4.3 — 2026-12-20

### 中文
- **修复删除消息时重放内容在下方闪出的问题。** 删除当前版本并保留后续消息时，服务端会重放后代路径；客户端现在在删除请求期间沿用版本切换的重放保护，隐藏新到的重放行，等服务端返回权威状态后再统一显示，避免旧消息下方短暂闪现重复内容。
- **短操作期间消息操作按钮改为静默禁用。** 切换版本、删除、编辑保存和隐藏等短操作期间按钮仍不可点击，但保持正常外观，不再整排变灰；版本切换箭头同样处理，版本边界箭头仍显示禁用态。生成、重新生成、续写和编辑模式等长过程继续显示灰色禁用态。
- **隐藏消息的显示效果调整。** “已对模型隐藏”标记缩短为“隐藏”（英文为 Hidden）；当前隐藏版本的用户提问和模型回答正文整体增加去色＋半透明效果，保持原文可读并明确区分模型可见状态。该效果只作用于消息正文，不影响操作按钮和隐藏标记。

### English
- **Fix replayed rows flashing below messages after deletion.** When deleting the current version while preserving later messages, the server replays descendant paths. The client now applies the same switch replay guard during the deletion request, hiding incoming replay rows until the authoritative server state arrives, so duplicates no longer flash below the old messages.
- **Silently disable message actions during short operations.** During version switches, deletions, inline edit saves, and hide operations, message actions remain non-clickable but keep their normal appearance instead of graying out the whole row. Version-switcher arrows follow the same rule, while arrows disabled at version boundaries still look disabled. Long processes such as generation, regeneration, continuation, and edit mode continue to use the visibly disabled state.
- **Updated hidden-message presentation.** The “Hidden from model” badge is shortened to **Hidden**; the user prompt and model reply bodies of the currently hidden version are desaturated and semi-transparent, keeping the original text readable while clearly showing model visibility. This effect applies only to message bodies and does not affect action buttons or the hidden badge.

## 1.4.2 — 2026-12-20

### 中文
- **修复上文包含工具调用历史的回答续写失败。** 当待续写回答之前的会话包含 `tool_calls` 或 `tool` 消息时，DeepSeek Chat Completions 前缀续写接口会以 `function call should not be used with prefix` 拒绝请求。现在续写请求会把历史工具调用和结果改写为可读文本，合并连续的 user／assistant 消息，并把 system／developer 文本集中到开头；请求中不再出现 `tool_calls` 或 `tool` 角色消息。改写只作用于请求副本，会话日志和界面内容保持不变。
- **普通消息在上文含 Goal 历史时仍可续写，Goal 轮本身仍不可续写。** 普通回答的续写请求只把历史 Goal 来源用户消息转换为普通文本；Goal 轮的编辑、重新生成、隐藏、恢复、删除、切换版本和续写仍被只读策略拒绝。
- **续写失败只显示一个提示。** 修复按钮回调和 generation 状态监听分别显示错误、互相抢占位置的问题；生成失败现在统一由状态提示显示，并附带底层 API 错误信息。
- **消息操作栏与版本切换按钮的悬浮提示更新。** 消息操作按钮改用与 DSH 原生按钮一致的 tooltip 样式；版本切换箭头提示缩短为“上一个”和“下一个”（英文为 Previous／Next）。

### English
- **Fix continuation failures when the history above the reply contains tool calls.** When prior history includes `tool_calls` or `tool` messages, the DeepSeek Chat Completions prefix endpoint rejects the request with `function call should not be used with prefix`. Continuation requests now flatten historical tool calls and results into readable text, merge consecutive user/assistant messages, and gather system/developer text at the start; no `tool_calls` or `tool`-role messages are sent. The rewrite applies only to the request copy, leaving the session log and UI content unchanged.
- **Ordinary messages can still continue when Goal history appears above them; Goal turns themselves remain non-continuable.** Continuation requests for ordinary replies convert historical Goal-sourced user messages to plain text only; Goal-turn editing, regeneration, hide/restore, deletion, version switching, and continuation are still rejected by the read-only policy.
- **Only one continuation failure notice is shown.** Fix duplicate notices from the button callback and the generation-state listener competing for the same position; generation failures now use the state notice and include the underlying API error.
- **Updated hover labels for message actions and version switching.** Message action buttons now use tooltip styling that matches DSH's native buttons; the version-switcher arrows are shortened to **Previous** and **Next** (Chinese: 上一个／下一个).

## 1.4.1 — 2026-12-20

### 中文
- **性能优化。** 树视图的 Goal 保护改为一次扫描会话日志生成，不再为每个回答版本重新索引并折叠日志；树模型、搜索索引和聊天节点查找按快照缓存；续写流式进度只更新流式订阅者，不再唤醒全部已挂载的旧版本；隐藏轮次与变体补丁的 DOM 观察器只响应结构性变化。版本较多的会话在打开树视图、续写和操作消息时更轻快。
- **修复回答版本覆盖与续写后的后代归属。** 未开启“编辑模型消息时覆盖原消息”时，编辑回答产生的新版本会紧接在原版本之后并占用原编号+1；开启覆盖时，后续子消息会迁移到替换后的分支。续写时，未开启覆盖且原内容仍有后续消息的情况下，这些消息保留在旧内容分支，完成、中止或失败后会把可见路径同步到当前续写分支；开启覆盖时，后续消息继续归属续写分支。
- **移除自动状态修复，改为显式修复。** 不再在读取或操作时自动修补旧版遗留的分支归属、版本升级、缺失 content／usage、重复提问 id 或陈旧模板重放；只有插件详情页的“修复损坏的会话”按钮会执行这些修复。
- **树视图与设置细节整理。** 树顶部搜索、筛选条和结果列表重新排布，版本详情缩短标签并分组次要操作；开启“仅在聊天模式中显示 Chatlike UI”后，非聊天模式会话的树详情不再显示隐藏／恢复与删除，但路径切换仍可用；设置标签与说明同步精简。
- **插件详情页与文档更新。** 插件标题／描述与设置区域合并显示，长描述滚动区移到下方；进入详情页自动回到顶部；插件短描述与 README 重新组织，README 先介绍核心功能与原生会话流体验，详细规则集中在 `docs/REFERENCE.md`。

### English
- **Performance improvements.** Goal protection for the tree is now computed in one pass over the session log instead of reindexing and folding the log for every reply version. Tree models, search indexes, and chat node lookups are cached per snapshot; continuation stream progress updates only its stream subscribers instead of waking every mounted old version; DOM observers for hidden turns and reply variants react only to structural changes. Sessions with many versions are lighter when opening the tree, continuing a reply, and using message actions.
- **Fix descendant ownership after reply overwrites and continuations.** With "Overwrite model messages when editing" off, an edited reply's new version is inserted immediately after the original and keeps the original number + 1; with overwrite on, child messages move to the replacement branch. For continuations with overwrite off and existing descendants, those messages stay on the old-content branch while completion, cancellation, or failure aligns the visible path with the active continuation branch; with overwrite on, descendants stay with the continuation.
- **Legacy state repair is now explicit.** Loading state and normal operations no longer silently repair legacy branch ownership, old version upgrades, missing content/usage, duplicate prompt ids, or stale template replay. Only the plugin detail page's "Repair damaged sessions" button performs those repairs.
- **Tree and settings polish.** Tree search, filter chips, and results are rearranged; version details use shorter labels and grouped secondary actions. With "Show Chatlike only in Chat mode" enabled, hide/restore and delete are hidden from tree details in non-Chat-mode conversations while path switching remains available. Setting labels and descriptions were tightened as well.
- **Plugin detail page and docs.** The title/description area and settings now form the upper block, with the scrollable long description below; entering the page resets it to the top. The short plugin description and README were reorganized so the README leads with core features and the native conversation flow, with detailed rules collected in `docs/REFERENCE.md`.

## 1.4.0 — 2026-12-20

### 中文
- **新增“编辑模型消息时覆盖原消息”和“续写消息时覆盖原消息”两个默认关闭的设置。** 开启后仍先走原来的回答版本创建／续写流程，成功后再静默删除被覆盖的旧回答版本，并把新回答版本放进旧版本原来的编号位置，使回答版本数量保持不变。普通续写会在开始生成前静默移除旧副本并保留续写分支原编号，原分支的后续子消息继续挂在续写分支上，因此续写过程中显示的分支编号也不会暂时 +1；未完成回复的续写同样支持覆盖。默认关闭时不删除旧版本。
- **分支切换、重新生成和编辑保存的闪烁／跳动修复。** 切换版本或重新生成时先隐藏新重放行、保留旧行，等新正文就绪后再一次替换；同时保护旧操作栏和输入框状态，隐藏运行指示与轮次轨道，保留或按比例恢复滚动位置，清理切换后的滚动占位高度，并避免重开多版本会话时旧版本闪现。保存行内编辑现在也会进入同样的切换保护，不再在下方闪出新消息。
- **行内编辑器排版与输入体验优化。** 编辑器在打开、在可视／源码模式间切换、底部格式工具栏稍后增高后，都会继续贴合输入框上方；快捷提示移到操作行。链接、LaTeX 和表格在新建时仍保留“应用／取消”，应用成功后改为实时编辑，不再抢输入焦点；新建期间会在正文当前 selection 处显示标记，并跟随点击正文后的新选区。链接地址或 LaTeX 文本清空时只是暂时不渲染（链接文本保留为普通文本），失焦才删除；空值不再显示报错。新建链接的显示文本默认留空并回退到 URL，移除了链接标题与“移除链接”按钮，编辑已有链接时保留实际显示文本。
- **性能优化。** 合并树消息宽度测量、跳过尺寸未变化的更新；非切换窗口的隐藏轮次 DOM 修补合并到动画帧，减少整棵树和会话 DOM 的重复扫描；跳过多余的旧版本扫描，并减少切换时的布局与重排工作。
- **续写流式刷新改为服务器推送，并按动画帧合并。** 模型每写一个 delta，服务端立即通过新增的 `GET /dsh-chatlike/continue-progress-stream`（Server-Sent Events）推送进度；客户端的 EventSource 在 `requestAnimationFrame` 中合并到独立的续写文本订阅，只重渲染对应的 `VariantPatchBridge`，不再等 100ms 轮询才看到新正文。原有的 100ms `/continue-progress` 轮询、完整 state 读取、`finalizing` 隐藏窗口和完成收尾都保留为兜底；EventSource 不可用或连接中断时仍无缝回退。

### English
- **Add two default-off settings: Overwrite model messages when editing and Overwrite messages when continuing.** When enabled, the normal reply-version creation or continuation path still runs first; after success the overwritten old reply version is silently removed and the new reply version takes its old version slot, so the version count stays unchanged. Ordinary continuation silently removes the old copy before generation starts so the continuation keeps the old branch number, and existing descendants remain attached to the continued branch; the displayed branch number therefore never temporarily increments. Continuing an unfinished reply supports overwrite as well. While both settings are off, no old version is deleted.
- **Fix flicker and jumping around branch switches, regeneration, and edit saves.** Version switches and regeneration hide incoming replay rows while keeping old rows visible until the new text is ready, protect the old action row and composer state, hide running indicators and the turn rail, preserve or proportionally restore scroll position, clear stale scroll spacer height, and prevent old versions flashing when reopening a session with many branches. Saving an inline edit now arms the same switch guard, so a new message no longer flashes lower in the transcript.
- **Polish inline-editor layout and input behavior.** The editor stays aligned above the composer after opening, switching visual/source modes, and when the format toolbar grows in late; the shortcut hint moves to the action row. Link, LaTeX, and table creation keeps the original Apply/Cancel buttons, then switches to live editing without stealing input focus; while creating, a marker shows at the editor selection and follows new selections made by clicking in the document. Clearing a link URL or LaTeX temporarily stops rendering the object (link text remains as plain text), and only removes it on blur; empty values no longer show an error. New links have an empty display-text field by default and fall back to the URL; the link title field and Remove link button are gone, and existing link display text is preserved while editing.
- **Performance improvements.** Coalesce branch-tree width measurements and skip unchanged widths; batch hidden-turn DOM patches outside active switches with animation frames to reduce repeated tree and transcript scans; skip unnecessary scans of inactive answer versions and reduce layout work during switches.
- **Continuation streaming now updates from server push, coalesced by animation frame.** As soon as the model writes a delta, the server pushes progress through the new `GET /dsh-chatlike/continue-progress-stream` (Server-Sent Events) endpoint. The client’s EventSource coalesces updates with `requestAnimationFrame` into a dedicated continuation-text subscription, rerendering only the matching `VariantPatchBridge` instead of waiting for the 100ms poll. The existing 100ms `/continue-progress` poll, full-state reads, `finalizing` replay gate and completion settlement remain as fallback; when EventSource is unavailable or the push connection fails, behavior falls back without interruption.

## 1.3.1 — 2026-12-19

### 中文
- **修复隐藏消息的零宽占位仍被模型看到并被称为“空白”的问题。** DSH 的 hide 投影会把每个隐藏目标替换成只含 `\u200b` 的占位消息（assistant 保持 `assistant` 角色，user／提醒／工具／系统消息变成 `user` 角色，并带 `chatlikeHiddenPlaceholder: true`）；实测隐藏一次产生 2 条 user 占位和 1 条 assistant 占位。此前只过滤路径切换载体，所以这些占位仍进入普通、续写与重新生成请求。现在 `llm/stream` 及续写／重新生成消息构建会统一过滤隐藏占位，模型既看不到原文，也不会收到空白占位消息；DSH 的隐藏投影继续保留用于消息结构，直接重新生成隐藏版本时仍会用该版本的原始提问文本创建新的可见回答版本。
- **续写现在是无缝、流畅的流式渲染。** 点击续写后，新增正文直接在原消息的 DSH 原生块位置流式显示，并按原生布局实时渲染 Markdown；思考提示只在收到 reasoning 时出现，输入框保持可编辑且只拦截 Enter 发送。完成后最终内容原地更新并交回 DSH 原生 Markdown／KaTeX 渲染，全程不切换版本、不重放路径、不闪烁、不跳位、不短暂消失。取消或失败会保留已生成内容。分支、事件和锚点的具体机制见 `docs/REFERENCE.md`。
- **修复带图片的续写消息打开编辑器后看不到图片的问题。** 续写追加的嵌套列表此前不在编辑器 Markdown 子集内，会触发整条消息退回源码编辑，图片块因此从编辑视图中消失；现在编辑器支持嵌套有序／无序列表并能正确往返序列化，带图片的续写消息会继续进入可视编辑并识别图片。即使因其它不支持的语法仍退回源码模式，编辑器也会显示图片缩略图、名称和逐图映射文本输入；保存文字编辑时保留原图片块和顺序。同一轮还扩展了可视编辑器的 Markdown 支持：列表项内可含多段文字、引用块、围栏代码块及任意深度嵌套列表，任务列表支持嵌套和与普通列表混排，编辑器再接受缩进代码、Setext 标题、引用式链接、链接标题和尖括号自动链接。工具栏的链接表单新增可选“链接标题”字段，编辑已有链接时也会带回原标题；任务条目启用 Tiptap 的 nested 模式，因此可用 Tab／Shift-Tab 创建和提升嵌套任务项；光标在列表内时工具栏提供“拆分段落”按钮，可在当前列表项内新建第二个段落或继续插入引用块／代码块。

### English
- **Fix hidden zero-width placeholders still reaching the model and being described as blank input.** DSH's hide projection replaces each hidden target with a placeholder containing only `\u200b` (the assistant stays `assistant`; user, reminder, tool and system messages become `user`, and every placeholder carries `chatlikeHiddenPlaceholder: true`). In a measured hide operation this produced two user placeholders and one assistant placeholder. Previously only path-switch carriers were filtered, so those placeholders still reached ordinary, continuation and regeneration requests. `llm/stream`, continuation and regeneration message builders now filter hidden placeholders too: the model receives neither the original text nor blank placeholder messages. DSH's hide projection remains for message structure, and directly regenerating a hidden version still restores that version's original prompt text for the new visible reply.
- **Continuation is now a seamless, fluid streaming experience.** After Continue, new text streams directly in the original assistant message’s DSH-native block layout with live Markdown rendering; the thinking status appears only after reasoning arrives, the composer stays editable with only Enter-to-send intercepted, and the finished text is updated in place and handed to DSH’s native Markdown/KaTeX renderer—with no version switch, path replay, flicker, position jump, or temporary disappearance. Cancellation or failure keeps the generated text. See `docs/REFERENCE.md` for the branch, event, and anchor mechanics.
- **Fix images disappearing from the editor after a continued reply.** Nested lists appended by the continuation were not part of the editor’s Markdown subset, so the entire message fell back to source editing and its image blocks vanished from the editor; the editor now parses nested ordered/unordered lists and round-trips them correctly, so a continued reply with images stays in visual editing with its images recognized. Even when other unsupported syntax still falls back to source mode, the editor now shows image thumbnails, names, and per-image mapping inputs, and saving a text edit preserves the original image blocks and their order. The same round broadened visual-editor Markdown support: list items can contain multiple paragraphs, blockquotes, fenced code blocks and arbitrarily deep nested lists; task lists support nesting and mixed task/regular lists; and indented code blocks, setext headings, reference-style links, link titles and angle-bracket autolinks now parse as well. The toolbar’s link form now has an optional Link title field and existing links reload their title; task items enable Tiptap’s nested mode so Tab/Shift-Tab create and lift nested task items; inside a list the toolbar also offers a Split paragraph button to start a second paragraph within the current list item or continue inserting quotes/code blocks.

## 1.3.0 — 2026-12-19

### 中文
- **新增“树”视图，预览并切换整棵分支树。** 会话顶部视图标签现在按“对话｜树｜轨迹”排列（“轨迹”仍只在开启开发者工具时显示）。树视图展示全部提问版本、回答版本、各自的后续回合，标出当前路径、隐藏和未完成状态；树节点与详情不再显示回答来源标签。单击版本在右侧查看详情，点“切换到此版本”可一次跨多层切换并自动回到对话。更早、已不在当前对话表面上的历史片段收起为只读预览；树数据通过独立的 `/tree` 接口按需读取，不加入状态轮询。
- **修复树视图页面无法滚动。** 树视图根节点使用 DSH 的 `data-conversation-composer-overlay` 视图约定，让外层会话区域把滚动交给树自己的滚动容器，并让输入栏正确覆盖在底部。
- **让分支树贴左并使用可用宽度。** 去掉树视图内容区的 1040px 居中限宽，树与详情栏从左侧标准内边距开始并填满会话视图宽度，不再在左边留下大片空白。
- **高亮只标在当前路径的分支消息上。** 移除树节点和详情里的“当前”文字标签；只有当前路径上且自身有同级并列版本的提问／回答才用 DSH 蓝色强调色的高亮边框，没有并列版本就不显示高亮。提问和回答统一为纯边框高亮，去掉回答消息内部的淡蓝色背景填充；“已隐藏”和“未完成”仍用文字状态标签。
- **焦点灰底只用于回答消息。** 选中的回答文本框不再只在鼠标悬浮时出现灰色背景，而持续使用同样的灰色底色；点击或键盘激活提问时不把焦点和灰底留在提问上，而是选中该提问当前激活的回答并显示该回答的详情。蓝色分支高亮和纯边框规则保持不变。
- **在数据层过滤 DSH 轮次导航里的已删除或移出表面的轮次。** DSH 的 `turnOutline` 来自全日志投影，删除 carrier 不会从该投影中移除旧轮次。插件不再用 DOM 隐藏按钮（那会破坏轮次导航虚拟列表的索引和间距），而是在 `hiddenTurns` 变化时同时过滤 Chat 快照的 `navigation.items()` 和 `turnOutline` 投影值，并通知 Chat 视图重新读取、隐藏项从数组源头消失，索引和间距保持连续。原始事件日志不做删除。
- **修复长对话经过 compaction 后分支树刷新卡在旧记录的问题。** 当前 surface 从历史中途开始时，`ensureTreeLocked` 会把第一条已有记录当成新根；若该轮已有父链，`tree-inconsistent` 被 state 的 catch 吞掉，后续新轮次无法写入。现在首条可见记录沿用已保存的 `parentBranch2Id`，后续新轮次可以继续接回原树。
- **修复 compaction 后树中的轮次序号重新从第 1 轮开始。** 历史被 compaction 切成多个根块时，根块内部仍按路径层级递增，块之间从前一个根块的最大轮次继续编号，不再出现前面是第 13 轮、后面又回到第 1 轮。
- **进入树时默认落到最后一条可见回答。** 没有焦点记忆时选中并滚动到当前显示路径的最后一条回答（也能处理历史根块失去 active 标记的情况）；有焦点记忆时恢复并滚动到该焦点消息。进入后的自动刷新不再改变阅读滚动位置。
- **分支树新增搜索与筛选。** 树顶搜索框按不区分大小写、空白折叠的文本匹配提问和回答；筛选可选全部消息、只看当前分支、隐藏版本、未完成或 Goal 保护。点击结果（或搜索框按 Enter 跳到第一条）会选中对应版本、展开祖先路径、必要时打开更早的历史片段，并滚动到命中的提问／回答。搜索只改变本地视图，不切换会话版本。
- **分支树支持给版本命名和写备注。** 在详情面板的“名称与备注”里可给提问版本或回答版本分别设置短名称（最多 80 字符）和备注（最多 2000 字符），名称显示在树节点和详情；搜索框直接匹配名称和备注，不需要单独的筛选。名称/备注保存在本地 exchange 记录中，不改变当前分支、隐藏状态、会话日志或模型 surface；新建版本不继承旧名称。
- **版本的名称和备注改为输入时自动保存。** 去掉“保存名称和备注”按钮；每次输入变化都立即写入，不再使用延迟计时、失焦或 Enter 提交。连续输入时同一版本始终提交最新的内容，避免旧请求晚到覆盖新值。名称输入还会立即就地更新当前树中的节点名称标签和详情，不再等整棵树重新加载；保存返回后再同步服务器规范化后的值。
- **修复输入名称时刷新按钮持续繁忙，并让备注带 `//` 显示。** 名称保存只就地更新树节点和详情，不触发整树重读。备注在详情和搜索结果中显示时前置 `//`，输入框和存储值不带前缀，空备注不显示斜杠。
- **模型消息下方新增“在树中查看”。** 按钮是与其他消息操作同尺寸的图标按钮，使用 Lucide tree-pine 图标，悬停提示／aria-label 为“在树中查看”，点击后切换到树视图，自动选中对应回答版本，展开到该节点的折叠路径，并滚动到该消息的位置；只加在模型消息操作行，用户消息下没有。
- **性能大优化：模型上下文里的 186 条空白噪音清零。** 路径切换载体在 DSH surface 上是内容为零宽字符 `\u200b` 的 user 消息，之前会随普通请求和续写上下文一起发给模型。实测受影响会话的模型可见消息从 **190 条降至 4 条（-97.9%）**，其中 186 条全是 Chatlike 自己的路径切换占位 user 消息。现在普通模型请求（所有 provider）及续写／重新生成消息构建都会过滤 `source.kind` 属于 Chatlike 插件载体的用户消息，只保留真实对话、system reminder 和隐藏版本原有占位；每轮请求直接少背 186 条无用消息，DSH 明显更流畅，模型也不会再因一条消息夹着上百条空白用户消息而提到“空白”。
- **修复图片结尾续写时前缀被多插换行的问题。** 转换为 DeepSeek Chat Completions 时，assistant 的相邻 text block（包括图片的逐图映射文本）改为无分隔地直接拼接，不再额外插入 `\n\n`；图片结尾处的映射文本因此会与前后文字连续进入前缀，不会让续写突然变成逐字换行。
- **“续写前确认”改为默认开启并添加使用提示。** 续写确认弹窗现在显示小字“续写模型无法读取或编辑工作区内容，只建议聊天使用。”；`Config.confirmContinue` 默认值改为 `true`，恢复默认设置也会回到开启。
- **修复“续写”并未真正从截断处继续的问题。** 对 `deepseek-account` / `deepseek-official` 的普通续写改用 DeepSeek Chat Completions Beta 的官方前缀续写（最后一条 assistant 带 `prefix: true`）：用现有 `deepseekAuth` 凭据发送对话，保留已有 reasoning 为 `reasoning_content`，并把当前 `thinking` / `reasoning_effort` 映射到 Chat Completions 参数，再按流式 delta 接回原回答版本。此前把截断的 assistant 作为普通历史发给 Anthropic Messages 接口时没有强制前缀语义，模型可能把它当上一轮内容而重新起笔。assistant 图片会按该版本的逐图映射文本先转成文本再发送；用户／工具消息里的图片、文件等仍回退原路径。若前缀请求返回空内容，会仅在该请求的最后一条 assistant 后临时补一个换行重试一次（不改原文），修复已写完的回答再次续写时报 empty-answer 的问题。
- **没有子消息的版本改用简化删除确认弹窗。** 当前回答版本没有任何后续依赖消息时，弹窗不再显示删除范围选项，改为标题“确认删除消息？”、小字“删除后无法撤销。”、按钮“取消”“确认”；确认只删除当前消息。有子消息时保留原来的两种删除范围弹窗。
- **新增“快捷按钮启用”设置列表。** 通用设置里提供八个复选框：编辑用户消息、编辑模型消息、重新生成／重试、续写、隐藏／显示、分享、删除、在树中查看，默认全部勾选。旧的单项 `edit` 配置值会兼容映射为同时启用这两个编辑按钮。取消勾选后，对应 Chatlike 按钮不会在用户消息、模型消息或未完成回合尾部的操作行中渲染；设置通过 volatile `quickButtons` 字符串数组实时同步到客户端。
- **模型消息图片支持逐图映射文本。** 设置页的全局“替换文本”输入框和 `assistantImageText` 设置已移除，只保留默认开启的“启用文本映射”开关。模型回复编辑器在每张图片旁显示独立的“映射文本”输入框，留空默认 `[image]`，映射随回答版本保存。DeepSeek 请求侧会按 `branch2.imageTexts` 把每个 assistant 图片块原位替换成该图片自己的文本；编辑文字、续写、复制或保留相同图片块的重新生成会沿用映射。
- **扩展分支树筛选。** 筛选改为可展开的筛选面板：按第 m–n 轮、日期范围、仅提问／仅回答、仅带附件、仅分支点／仅叶子节点筛选；状态类可多选隐藏版本／未完成／Goal 保护，并可叠加只看当前分支。类别之间取交集，多项状态取并集；启用的条件显示为可单独移除的标签。
- **精简分支树标题区。** 删除标题下方重复说明文字，把搜索框、筛选和搜索结果移到标题正下方，减少标题区的空白和纵向冗余；标题区宽度上限增加约 10%，让搜索框更长。
- **分支树内可隐藏、恢复和删除版本。** 详情面板新增“隐藏此版本／恢复此版本”，通过 `/tree-visibility` 操作任意回答对的 `hiddenPairs`；新增“删除此版本…”并复用原有两种删除范围的确认弹窗，通过 `/tree-delete` 选中目标后沿用原删除、重连与合并规则。树内不新增编辑、重新生成或续写。
- **分支树补齐 Goal 保护、自动刷新和切换后定位。** 每个回答版本会携带 `goalLocked`，带 Goal 保护的节点显示“Goal 保护”并拒绝切换、隐藏或删除；会话状态变化后自动刷新树；切换成功后回到对话并滚动、短暂高亮目标提问回合。
- **分支树只给分支节点提供一键展开整条分支。** 只有自身或直接子版本有多个版本的提问／回答节点才有 ▸/▾ 控件；回合标题和单版本节点没有展开按钮。展开一次会显示该节点的完整消息分支子树，并把其下所有分支节点的折叠状态一并清除，不再需要逐层点开。工具栏仍可展开全部／收起全部；首次打开仅展开当前路径，刷新会重置为该默认状态。
- **修复移除回合展开按钮后轮次标题没有对齐。** “第 N 轮”现在按照下方第一个提问消息的左边距同步缩进，进入子分支时也会跟随同一偏移。
- **记住树的展开形态与焦点消息。** 离开树视图时保存折叠状态和当前选中的版本，下一次进入同一会话时恢复并滚动到该选中节点；如果该版本已被删除，则回退到当前显示路径的最后一条回答。该记忆在同一页面会话内跨树视图切换有效，整页刷新仍重置。
- **修复分支树的依赖缩进和轮次显示。** 回答版本下面的新回合现在会按层级向右缩进并显示连接线；树里的“第 N 轮”改为从所属根开始按路径层级计算，不再使用切换版本时会增长的 DSH 实际回合号。
- **修复深层缩进时的文本溢出并支持展开全文。** 树中的提问和回答文本框宽度随文本适应，最大 720px；超出宽度自动换行，占满三行后第三行末尾显示“展开”按钮（按实际布局测量，不按固定字数截断），点击后纵向展开全文并改为“收起”。主树节点忽略模型原文换行、折叠空白以显示更多信息，右侧详情保留原始换行。树按内容的最宽需求保留横向尺寸，超出时只有左侧树列横向滚动，右侧详情栏及操作按钮固定在右栏内，不再随内容横向滚动。
- **主树和右侧详情改为各自独立滚动。** 树的左侧列表是独立的纵向／横向滚动容器，横向滚动条固定在列表可视区域的底部，不再随树内容一起上下移动；右侧版本详情在自己的面板内纵向滚动，与主树的纵向滚动互不影响。
- **缩进改为以每个提问版本／回答版本节点为单位判断。** 每个节点同时检查自身的并行版本和直接子版本：提问有多个并行提问版本，或有多个回答版本时，缩进它的回答列表；回答有多个并行回答版本，或有多个后续提问版本时，缩进它的子提问组。再看整轮或祖级的其他分支也不会多缩进；完全没有分支的单线对话从根到叶子保持同一列。
- **树视图定位后的高亮覆盖整组问答。** 从“在对话中查看”或切换版本回到对话时，滚动到目标提问，并用同一个蓝色边框同时框住该提问和对应的模型回答；边框随平滑滚动更新位置，约 1.8 秒后消失。
- **修复原位置很深时切换后没有重新定位。** 返回对话后会持续检查目标是否进入可视区；如果 Chat 挂载时的滚动恢复把位置拉回原处，会再次对准目标。只有带实际尺寸的目标行参与测量，避免把隐藏旧行当成滚动目标。
- **缩短定位检查窗口并在用户操作时立即停止。** 自动对准只持续约 800ms；检测到滚轮、指针按下、触摸或键盘操作后会立刻停止重试，不再把用户从正在操作的位置拉回高亮目标。
- **修复树内切换到子版本后仍定位到根消息。** `/tree-select` 返回的 `turn` 现在取目标回答迁移后的 turn，而不是共同前缀根节点的 turn；滚动和高亮会落在选中的子问答上。

### English
- **Add a Tree view for previewing and switching the whole branch tree.** The top-level view tabs are now **Chat | Tree | Trajectory** (Trajectory still requires DSH developer tools). Tree shows every prompt version, reply version, and its own following turns, marking the current path, hidden versions, and unfinished versions. Nodes and details do not show reply-source labels. Selecting a version opens its details; **Switch to this version** can cross several levels in one action and then returns to Chat. Older history fragments no longer on the conversation surface stay folded as read-only previews. Tree data is fetched on demand through a separate `/tree` endpoint and is not added to state polling.
- **Fix the Tree view being unable to scroll.** The view root now uses DSH’s `data-conversation-composer-overlay` view contract, so the outer conversation area hands scrolling to the tree’s own scrollport and the composer overlays the bottom correctly.
- **Align the branch tree left and use the available width.** Remove the centered 1040px cap on the tree content, so the tree and details column start at the normal left inset and fill the conversation view instead of leaving a large blank margin on the left.
- **Highlight only branch messages on the current path.** Remove the Current text badge from tree nodes and details; only prompts and replies on the current path that have parallel sibling versions get a border in DSH’s blue accent color, while nodes without sibling versions show no highlight. Prompt and reply highlights share one border-only treatment with the answer tint removed; Hidden and Unfinished remain text state badges.
- **Apply the persistent hover-gray focus background only to replies.** A selected reply text box keeps the same gray background as hover; clicking or activating a prompt now selects its currently active reply and shows that reply’s details instead of leaving focus or gray on the prompt. Blue branch highlights and border-only treatment stay unchanged.
- **Filter deleted or off-surface turns out of DSH’s turn-rail data.** DSH’s `turnOutline` is a whole-log projection and delete carriers do not remove old turns from it. Rather than hiding buttons in the DOM (which broke the turn navigator virtualizer’s indices and spacing), the plugin now filters both the Chat snapshot’s `navigation.items()` and the `turnOutline` projection value when `hiddenTurns` changes, and asks Chat to re-read so hidden turns vanish from the source arrays and indices and spacing stay continuous. The raw event log is never deleted.
- **Fix tree refreshes stalling after compaction in long conversations.** When the current surface starts mid-history, `ensureTreeLocked` mistook its first existing record for a new root; that parent mismatch raised `tree-inconsistent`, which state’s catch swallowed, so later turns were never recorded. The first visible record now keeps its saved `parentBranch2Id`, letting subsequent turns continue the existing tree.
- **Fix Turn N resetting to 1 after compaction.** When compaction splits history into root blocks, levels within each block still follow path depth, but the next block continues after the previous block’s deepest turn number instead of restarting at 1.
- **Land on the last visible reply when entering the Tree.** Without remembered focus, the Tree now selects and scrolls to the last reply on the currently displayed path (including paths whose first root has lost its active flag after compaction); with remembered focus it restores and scrolls to that message. Background refreshes after entry no longer change the reading scroll position.
- **Add search and filtering to the branch tree.** The Tree search box matches normalized prompt and reply text case-insensitively; filters cover all messages, current branch only, hidden versions, unfinished, and Goal protected. Clicking a result (or pressing Enter for the first) selects the matching version, expands its ancestor path, opens Earlier history fragments when needed, and scrolls to the matched prompt or reply. Search only changes local view state and does not switch the session version.
- **Name and annotate prompt/reply versions in the branch tree.** The Name and note form in version details lets each prompt or reply version have a short name (up to 80 characters) and note (up to 2000 characters). Names appear on tree nodes and in details; search matches names and notes directly with no separate filter. Annotations live in the local exchange record and do not change active branches, hidden state, the session log, or the model surface; newly created versions do not inherit them.
- **Save version names and notes automatically while typing.** Remove the Save name and note button; every input change writes immediately, with no delay timer, blur, or Enter submission. During continuous input the same version always submits the latest text after the in-flight write, so an older request cannot overwrite newer text. Name input also updates the current tree’s node label and details in place immediately instead of waiting for a full tree reload; the server-normalized value is synced after the save returns.
- **Stop the Refresh button staying busy while typing a name, and prefix rendered notes with `//`.** A name save updates the local tree and details in place and does not trigger a full tree reload. Notes render with a leading `//` in details and search results; the input and stored value remain unprefixed, and empty notes show no slashes.
- **Add View in tree under model messages.** The button is an icon button matching the size of the other message actions, using Lucide’s tree-pine icon with the tooltip / aria-label “View in tree”. Clicking switches to the Tree view, selects the matching reply version, expands its ancestor path, and scrolls to that message; the action appears only in model-message action rows, not under user messages.
- **Major performance win: 186 blank messages removed from model context.** Chatlike’s path-switch carrier is a zero-width `\u200b` user message on DSH’s surface and previously traveled into ordinary requests and continuation context. In a measured affected session, model-visible messages drop from **190 to 4 (-97.9%)**; all 186 removed messages were Chatlike’s own path-switch placeholder user messages. Ordinary model requests (all providers) and continuation/regeneration message builders now filter user messages whose `source.kind` belongs to Chatlike’s plugin carriers, keeping real conversation messages, system reminders and hidden-version placeholders intact. Every request sheds 186 useless messages, DSH is noticeably snappier, and the model no longer talks about a wall of blank input.
- **Fix extra newlines inserted into an image-ending continuation prefix.** When converting an assistant message to DeepSeek Chat Completions, adjacent text blocks (including per-image mapping text) are now concatenated directly with no inserted `\n\n`. The mapping text at an image-ending prefix therefore stays contiguous with the surrounding text instead of making the model answer one character per line.
- **Turn “Confirm before continuing” on by default and add its usage note.** The continuation confirmation dialog now shows the small text “The continuation model cannot read or edit workspace content; use it for chat only.” `Config.confirmContinue` now defaults to `true`, and Restore defaults also returns it to on.
- **Fix Continue not actually resuming from the cut-off point.** Ordinary continuation on `deepseek-account` / `deepseek-official` now uses DeepSeek Chat Completions Beta’s official prefix completion (the last assistant message carries `prefix: true`): it sends the conversation with the existing `deepseekAuth` credential, passes existing reasoning as `reasoning_content`, maps the current `thinking` / `reasoning_effort` to Chat Completions parameters, and joins streamed deltas back onto the reply version. Sending a truncated assistant as ordinary history to the Anthropic Messages endpoint had no forced-prefix semantics, so the model could treat it as a previous turn and start over. Assistant images are first converted to that version’s per-image mapping text; images in user/tool messages, files and other unconvertible contexts still fall back to the legacy path. If a prefix request returns no content, it retries once with a temporary trailing newline on the last assistant message in that request only (the original is unchanged), fixing the empty-answer error when continuing an already completed reply again.
- **Use a simplified delete confirmation for versions with no child messages.** When the current reply has no dependent messages, the dialog hides the delete-scope options and shows the title “Delete this message?”, the small note “This cannot be undone.”, and the buttons “Cancel” and “Confirm”; confirming deletes only the current message. Messages with child messages keep the original two-scope dialog.
- **Add an “Enable quick buttons” setting list.** General settings now has eight checkboxes: edit user message, edit model message, regenerate / retry, continue, hide / show, share, delete, and view in tree; all are checked by default. A legacy `edit` config value maps to enabling both edit buttons. Unchecking one prevents that Chatlike button from rendering in user-message, model-message, or turn-tail unfinished action rows. The setting is a volatile `quickButtons` string array synchronized live to the client.
- **Support per-image mapping text for model-message images.** Remove the global Replacement text input and `assistantImageText` setting, keeping only the default-on Enable text mapping switch. The model reply editor now shows an independent Mapping text input beside each image (blank means `[image]`), saved with that reply version. DeepSeek requests use `branch2.imageTexts` to replace each assistant image block in place with its own text; text edits, continuation, copying, and regeneration that retains the same image blocks carry the mapping forward.
- **Expand branch-tree filtering.** The filter control is now an expandable Filters panel with turn range, date range, prompts only / replies only, attachments only, and branch points only / leaf nodes only. Hidden / unfinished / Goal-protected states can be multi-selected and combined with current branch only. Categories are ANDed, selected statuses are ORed, and active conditions appear as individually removable chips.
- **Tighten the branch-tree header.** Remove the redundant subtitle under the title and move the search box, filter, and search results directly below the title; raise the header width cap by about 10% so the search box is longer.
- **Hide, restore, and delete versions from the branch tree.** Details now offer Hide this version / Restore this version through `/tree-visibility`, changing the selected reply pair’s `hiddenPairs`; Delete this version… reuses the existing two-scope confirmation dialog and `/tree-delete` selects an off-path target before the existing delete, reconnect, and merge logic. Tree does not add edit, regenerate, or continue actions.
- **Goal protection, auto-refresh, and post-switch locating for the tree.** Every reply version carries `goalLocked`; protected nodes show Goal protected and refuse switching, hiding, and deletion. Tree refreshes when Session state changes, and a successful switch returns to Chat, scrolls to the target prompt turn, and briefly highlights it.
- **Only branch nodes get a control that expands the whole branch at once.** Only prompt/reply nodes with multiple parallel versions themselves or multiple direct child versions have a ▸/▾ control; turn headers and single-version nodes have no expand button. Expanding one clears collapse state across its full message-branch subtree, so it no longer takes message-by-message clicks. Expand all / Collapse all remain in the toolbar; first open expands only the current path, and refresh resets to that default.
- **Fix turn-label alignment after removing the turn expand button.** “Turn N” now follows the left offset of the first prompt message below it, including the same indent inside child branches.
- **Remember the tree’s expanded shape and focused message.** Leaving the Tree saves its collapse state and currently selected version; returning to the same Session restores both and scrolls to the selected node. If that version was deleted, it falls back to the last message on the currently displayed conversation path. This memory survives Tree tab switches within the same page session; a full reload still resets it.
- **Fix nested indentation and round labels in the branch tree.** New turns that depend on a reply version are now indented and connected to that reply; “Turn N” is derived from the path depth beneath its root instead of the mutable DSH turn number that grows when versions switch.
- **Fix text overflow under deep indentation and allow full-text expansion.** Prompt and reply text boxes size to their content up to 720px and wrap longer text; once measured text reaches three lines, an Expand button appears at the end of line three (no fixed character cutoff) and becomes Collapse when expanded. Tree nodes ignore original model newlines and collapse whitespace for more information density, while details keep the original line breaks. The tree keeps its content’s horizontal size for horizontal scrolling; only the left tree pane scrolls, while the right-hand details and action buttons stay fixed in the right column.
- **Give the tree list and details independent vertical scrolling.** The left tree pane owns both its vertical and horizontal scroll, keeping the horizontal scrollbar fixed at the bottom of its viewport while content scrolls vertically. The right version-details panel scrolls vertically inside its own bounds, independently of the tree list.
- **Decide indentation per prompt or reply version node.** Each node checks both its own parallel versions and its direct children: a prompt indents its reply list when it has multiple parallel prompt versions or multiple reply versions; a reply indents its child-prompt group when it has multiple parallel reply versions or multiple following prompt versions. Other branches or ancestors do not add extra indentation, and a completely branchless conversation stays in one column from root to leaf.
- **Highlight the whole question-and-answer block after tree navigation.** Open in Chat or a successful version switch scrolls to the target prompt and frames the prompt together with its model reply using one blue border; the outline follows smooth scrolling and disappears after about 1.8 seconds.
- **Fix missing relocation when switching from a deep scroll position.** After returning to Chat, the target is checked repeatedly and scrolled into view again if Chat’s mount-time scroll restore pulls the viewport back. Only target rows with real geometry are measured, so hidden old rows cannot absorb the scroll.
- **Shorten the relocation window and stop on user input.** Automatic alignment now lasts about 800ms; a wheel, pointerdown, touchstart, or keydown immediately cancels the retries so a user who starts interacting is not pulled back to the highlighted target.
- **Fix tree switches to a child version locating the root message instead.** The `turn` returned by `/tree-select` now comes from the migrated target reply, not the shared-prefix root turn; the scroll and highlight land on the selected child Q&A.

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

## 1.0.0 — 2026-12-17

### 中文
- 使用原生轮次导航，只隐藏真正被删除的轮次。
- 将原生轮次轨道过滤到当前可见路径。
- 刷新用户文档，并确定包名范围。
- 保留现有的 `dsh-chatlike` 包名。

### English
- Use native turn navigation and hide only deleted turns.
- Filter the native turn rail to the current visible path.
- Refresh user docs and scope the package name.
- Keep the existing `dsh-chatlike` package name.

## 0.9.7 — 2026-12-17

### 中文
- 过滤轮次轨道，并加载更早的可见历史。

### English
- Filter the turn rail and load earlier visible history.

## 0.9.6 — 2026-12-17

### 中文
- 只为真实可见的端点显示消息操作行。

### English
- Reveal action rows only for real visible endpoints.

## 0.9.5 — 2026-12-17

### 中文
- 将其他被动的 next-step 上下文提示纳入忙碌状态判定。
- 提升子交换记录时，保留已删除版本的槽位。

### English
- Cover other passive next-step context notices in busy audit.
- Preserve deleted version slots when promoting child exchanges.

## 0.9.4 — 2026-12-17

### 中文
- 修复权限变更提示导致会话卡在忙碌状态的问题。

### English
- Stop permission-change notices from wedging session busy state.

## 0.9.3 — 2026-12-17

### 中文
- 原生重新生成期间允许使用 DSH 的忙碌输入框。

### English
- Allow DSH busy composer during native regeneration.

## 0.9.2 — 2026-12-17

### 中文
- 在加载状态时修复被污染的分支重放。

### English
- Heal polluted branch replays on state load.

## 0.9.1 — 2026-12-17

### 中文
- 修复隐藏版本的编辑操作，并恢复每个分支自己的模板。

### English
- Fix hidden edit actions and restore each branch's own template.

## 0.9.0 — 2026-12-17

### 中文
- 首次公开发布。
- 初始提交：Chatlike 0.9.0。
- 精简界面标签与弹窗文案。
- 完善删除选项，并稳定选项光标位置。
- 将版本切换器放在前面，并允许无改动的编辑。
- 修复 `TurnLocation` 所有者的未完成回合尾部控件。
- 将分支版本物化为真实的 DSH 回合。
- 修复分支切换后用户提问消失的问题。
- 在 Chatlike 对话中隐藏 DSH 内置历史分页器。
- 切换分支版本时隐藏被替换的后缀。
- 插件卸载前导出每个叶子对话版本。

### English
- Initial public release.
- Initial commit: Chatlike 0.9.0.
- Simplify UI labels and dialog copy.
- Refine delete options and stabilize option cursor.
- Place version switcher first and allow unchanged edits.
- Fix unfinished turn-tail controls for TurnLocation owners.
- Materialize branch versions as real DSH turns.
- Fix vanished user prompts after branch switches.
- Hide DSH built-in history pager in Chatlike chats.
- Hide replaced suffix while switching branch versions.
- Export every leaf conversation version before plugin uninstall.

[Full behavior and implementation reference](docs/REFERENCE.md)
