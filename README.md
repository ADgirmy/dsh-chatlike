# Chatlike

Chatlike 为 DSH 带来类似 DeepSeek Chat 的对话体验：在同一个对话窗口里切换消息版本，不创建新的会话。数据模型内部把提问版本称为“分支1”，把回答版本称为“分支2”；这些名称只用于代码和数据区分，界面不显示，只显示版本计数、箭头和编辑/隐藏/删除/重新生成按钮。

现在分支是**嵌套对话树**，不再只是每轮各自独立的版本：

- 一个分支1是一个提问版本，它的分支2是该提问下的回答版本。
- **每个分支2拥有在它之后发送的后续轮次**；后续轮次又有自己的分支1、分支2 和更多后代，逐层嵌套。
- 切换任一版本（分支1或分支2）时，这个版本的整棵后续子树一起进入当前显示路径；切换点之前的公共祖先保持不变，同一层的其他版本及其子树隐藏。
- 旧子树不删除。切回旧版本时，它上次选中的完整后代路径会恢复。
- 后续消息归属于它发送时选中的回答版本，不跨兄弟分支共享；切换分支时，发给模型的历史也只沿当前选中的这条路径。
- 新版本默认从空的后代开始：编辑用户消息、重新生成回答或编辑模型正文产生的新分支不会复制旧版本的后文；旧后文仍留在旧版本下。
- 编辑用户消息后会自动重新生成回答：新回答放入新分支1的第一个分支2（替换创建分支时复制的回答），不会作为第二个回答版本追加。
- 重新生成仍然优先走官方会话的代理循环，界面原生流式显示思考、工具和正文。
- **每个版本都是真实的 DSH 回合**：编辑、重新生成或切换后，当前路径会以真实的 `user/message`、`assistant/message`（含该回合适用的思考、工具调用与工具结果）写回当前会话表面，旧回合仍保留在只追加的日志中但不再处于表面。回答版本保存稳定的宿主消息 id、创建时间和 token 用量；提问每次重放使用新的宿主消息 id（DSH 会按用户消息 id 合并输入气泡）。因此宿主的复制、点赞/点踩、分叉到新对话、轮次导航、耗时显示和 token 统计都随当前选中的版本变化，而不是都指向同一条原始消息。
- **版本隐藏**：可以只隐藏当前选中的提问+回答版本，不影响同轮其它版本或后续分支；界面保留原文并显示“已对模型隐藏”标记，可随时恢复。隐藏是模型可见性的投影，不是删除日志。
- **版本删除**：可以只删除当前选中的提问+回答版本并保留/重接后续消息，也可以连同它的所有后续消息一起删除；同轮其它版本保留。
- **未完成回答版本**：手动停止、因错误终止或没有产生可读最终正文的回合会保留为未完成回答版本，刷新后仍进入分支树；用户提问可编辑，回答没有可读最终正文时在该轮尾部提供重新生成、隐藏/恢复和删除入口。
- **原生分支重新生成的崩溃恢复**：原生重新生成和编辑后的自动原生重新生成在遮蔽旧路径前，先把操作意图写入会话日志并确认已持久化；如果进程在原生回合尚未对账时退出，下一次加载状态或执行分支操作时会恢复成功回答、未完成回答或旧路径。

0.1.x 中“每条分支创建一个独立会话”的做法已经移除。

## 使用

- 悬停用户消息：提问版本切换器（有多个版本时出现，位于操作按钮最左侧）、编辑。用户消息下不提供隐藏/删除按钮，也没有重新生成按钮。
- 悬停模型最终回复：回答版本切换器（有多个版本时出现，位于操作按钮最左侧）、编辑正文、重新生成、隐藏/恢复（眼睛按钮）、删除当前版本（会打开两种删除方式的选择）。当前版本隐藏后，用户和回答两侧仍显示“已对模型隐藏”标记，恢复按钮位于回答下方；界面仍显示原文。
- 动作栏的自动淡出沿用 DSH：有真实可见下文的旧消息在悬停前淡出，但 Chatlike 已隐藏的旧路径行即使仍在 DOM 中也不再算作下文。当前可见路径的最后一个用户/steering 消息和最后一个回复尾部的动作栏会保持可见。
- 没有产生可读最终回答的轮次（被停止、出错或没有文本输出）会显示“未完成”标记，用户提问仍可编辑。模型回答有可读正文时，操作按钮位于回答下方；没有可读最终正文时，重新生成、隐藏/恢复和删除会出现在该轮尾部。未完成版本会保留在分支历史中，重新生成成功后成为可切换的旧版本。
- 如果分支重新生成被停止或出错，且这次尝试没有可读回答正文，旧的已完成回答版本会暂时不在当前视图；它们仍保存在分支历史中。此时轮次尾部的“未完成”操作区会显示回答版本切换器（有多个版本时），可直接切回旧版本，不必先重新生成成功。
- 提问版本切换器会同时切换该分支1下的所有分支2及其全部后续子树；回答版本切换器会切换该回答版本自己的后续子树。
- 新发送的用户消息会挂到当前选中的最后一个回答版本下面。切换分支之后再发送消息，新消息属于切换后选中的版本路径。
- 编辑弹窗：Enter 保存，Shift+Enter 换行，Esc 取消；保存按钮显示“保存”。即使正文没有改动，保存也会创建一个新版本。编辑用户消息时，弹窗只简短提示保存后会重新生成回答、可能调用工具。
- 编辑用户气泡并保存后，会立即自动重新生成回答。旧提问版本及其全部下文、分支折叠为旧路径并隐藏；新提问版本没有旧下文。点击“重新生成”仍可在当前回答版本下再追加一个回答版本。
- 编辑模型正文只创建新的回答版本，不自动重新生成；旧回答版本及其后续子树隐藏保留。
- 删除当前版本时，可选择“删除当前消息”或“删除当前以及后续依赖消息”；弹窗不会预选删除方式，必须先明确选择后才能确认，确认按钮显示“删除”。同轮其它提问/回答版本会保留；当前提问版本下还有其它回答版本时，只删除当前回答版本，它是该提问版本唯一回答时，提问版本也会一起删除。
- 当前版本隐藏只影响模型后续读取“当前选中的提问+回答版本”，不会删除分支记录、界面文本或影响同轮其它版本/后续分支，也不会阻止继续切换版本、编辑、重新生成或在该轮下面发送后续消息。隐藏不妨碍编辑提问、编辑回答或重新生成回答；新产生的版本默认可见，原版本对仍保持隐藏。
- 左侧轮次导航继续使用 DSH 原生实现和时间顺序，保留历史版本回合；只把通过删除操作明确删掉的回合从导航中隐藏，已删除回合不会再出现在左侧列表。
- 进入或刷新对话后，如果 DSH 初始只载入了日志尾部，Chatlike 会自动按当前可见路径最早的回合调用 DSH `loadThrough`，把该回合及其之后的历史载入，恢复缺失的上文。原生“加载更早”分页条仍保持隐藏，避免它与物化路径状态叠加导致显示异常。

切换、编辑、删除或直接重生成提交期间，当前页面输入框会临时禁用并显示原因；其他标签页、客户端或直接接口仍可能向同一会话追加消息，可能和正在复制的分支路径交错。原生重新生成期间不锁定输入框，保留 DSH 原本的输入、权限设置、加号附件和停止控件。

**原生重新生成期间**：

- 目标轮和它的后续路径会从当前表面隐藏，新的官方回合流式显示。
- 分支操作、编辑和删除会被锁定；可以使用宿主自带的停止按钮取消。
- 输入框、权限设置、加号附件按钮等保持 DSH 原生行为，可以照常输入；DSH 的“排队发送”会把消息作为新回答之后的下一轮，并归到新的回答版本下面；“插话发送”会在当前原生回合中追加输入和后续回答。生成结束时，当前原生回合（包括插话产生的后续步骤）整体作为该回答版本的原始回合。分支操作、编辑和删除仍锁定到生成结束。
- 成功时，目标锚点迁移到新的原生回合，旧回答版本和它的后代保留在旧路径下；**新的回答版本不会继承旧后代**。
- 在生成期间被停止或出错时，不再回滚丢弃临时回合，而是把这次尝试保存为未完成回答版本；原回答版本及其后代仍保留在存储中。只有原生提示在生成开始前未被接受、回合已完成但最终正文格式不可用，或等待超时且提交的提问还没有出现在对话表面时，才按原逻辑回滚。
- 如果目标提问含文件附件或无法重送的块，会退回直接重生成，不产生原生流式过程。

## 未完成回答版本

- 关闭的轮次只要没有成功的最终可读回答，也会建立“未完成回答版本”。用户提问、可持久化的部分回答文本和后续分支关系都会保留；刷新或重新打开会话时，插件会为当前可见的完整轮次补齐分支记录，不需要先手动触发分支操作。
- 手动停止普通生成、模型/网络错误，以及只留下 `assistant/attempt` 的轮次，都会以未完成回答版本出现在分支历史中。能拿到持久化助手消息时用该消息作为回答锚点；完全没有助手消息时使用虚拟的未完成锚点。
- 有可读最终正文的中断回答会在回答操作行显示“未完成”标记。是否出现回答操作行取决于原始轮次是否有持久的最终助手正文，而不是当前选中的回答版本是否有正文：原始轮次有持久正文时，即使当前选中的回答版本是空的未完成版本，也保留正常回答操作行和切换器。没有持久最终正文时，DSH 不渲染插件的回答操作行（可能仍显示宿主自带的复制/分支图标），插件会在该轮尾部显示“未完成”、重新生成、隐藏/恢复和删除。
- 用户提问的编辑仍然可用；编辑被停止的提问后会立即用新提问重新生成（原生路径可用时）。也可以直接点轮次尾部的重新生成。成功后的新回答成为回答版本，原来的未完成版本和其他旧版本保留。
- 分支原生重新生成在生成期间被停止或出错时，不再回滚丢弃这次尝试，而是把它保存为当前回答版本，原回答版本及其后代继续保存在存储中。直接重生成在失败或停止时也会保存已经输出的部分文本（没有文本则保存空版本）。如果停止/错误后分支记录保存失败，临时回合不会回滚，插件会显示保留失败的警告，并在后续加载状态时继续尝试补建树记录。如果原生回合已经出现在表面但等待超时仍未结束，临时回合也保留并显示超时警告，待回合结束后刷新补建分支记录。如果直接生成期间分支发生变化、无法把尝试挂到原目标，插件会显示“未能保存为分支版本”的警告，不会静默丢弃。
- 没有持久最终助手正文的未完成轮次也会在轮次尾部显示回答版本切换器（有多个版本时）；旧回答版本和未完成版本都保留在历史中并可切换。重新生成成功得到带正文的真实回答后，该轮恢复普通的回答操作行。
- 只有原生提示在生成开始前被拒绝、回合已经成功完成但最终正文格式不可用，或等待超时且提交的提问还没有出现在对话表面时，才会按旧逻辑隐藏临时回合并回放旧路径。停止/错误终态后的分支记录保存失败不会回滚，临时回合会保留并显示警告。已完成回合的工具副作用不会撤销。

## 嵌套分支树的行为

以你的例子，`a`、`b` 是同一位置的两个分支1；`a1`、`a2`、`a3` 是 `a` 下的分支2，各自还拥有后续提问和回答：

```text
分支1 a
├─ 分支2 a1
│  ├─ 后续分支1 a1-x
│  │  └─ 分支2 a1-x1 ...
│  └─ 后续分支1 a1-y ...
├─ 分支2 a2
│  └─ 后续分支1 a2-x ...
└─ 分支2 a3
   └─ ...
分支1 b
└─ 分支2 b1
   └─ 后续分支1 b1-x ...
```

- 在 `a` 内切换 `a1`↔`a2`：只替换 `a1`/`a2` 各自的后续子树，`a` 不变。
- 切换 `a`→`b`：`a` 的全部回答版本、它们各自的后续消息和嵌套分支整体隐藏；显示 `b` 及其上次选中的子树。切回 `a` 时恢复 `a` 的路径。
- 切换发生在哪一层，就从那一层开始替换以下全部内容；它上面的公共祖先保持不变。
- 如果切换后的版本还没有后续消息，对话就在该版本的最终回答处结束；之后发送的新消息成为这个版本路径的后代。

## 隐藏与删除

- **隐藏当前版本**：隐藏对象是当前选中的提问+回答版本（提问当前版本、回答当前版本，以及属于该回合的中间模型消息）。同轮其它提问/回答版本、后续消息和它们的后代都不受影响；在隐藏的叶子下面继续发送消息，新消息照常进入模型上下文。
- 隐藏状态按“提问版本+回答版本”记录。用户和回答两侧仍显示“已对模型隐藏”；当前版本隐藏后，切到同轮其它版本时会按那个版本自己的隐藏状态显示（未隐藏则可见），切回仍隐藏。隐藏/恢复的眼睛按钮和删除按钮都在回答下方，用户消息下不再提供这些按钮。
- 隐藏通过会话消息投影实现：日志中追加 hide 记录，把该回合的模型消息替换成不含可读内容的占位消息；之后的版本切换、真实回合重放、编辑回答正文或其他轮次的生成不会改变各版本自己的隐藏状态。恢复时追加 show 记录和当前生效文本，重新允许模型读取。
- 隐藏是“模型不可读”，不是从会话日志中删除：原始文本、工具结果和推理仍保存在只追加的日志中，本插件的界面继续显示当前版本原文。被隐藏的当前版本在模型请求中仍会留下空的占位消息（不是原文）；工具/系统类消息会变成空的 user 占位，以保证消息结构合法。
- 隐藏不妨碍编辑提问、编辑回答或重新生成回答；这些操作产生的新版本不继承隐藏状态（切回旧版本时仍按原来的隐藏状态显示）。切换版本、发送后续消息和删除也仍可用。
- **删除**：打开删除弹窗后，必须明确选择以下两种方式之一；未选择前不会执行删除：
  - **删除当前消息**：删除当前选中的回答版本；如果它是该提问版本的最后一个回答版本，提问版本也一起删除。同轮其它版本保留，后续消息继续存在并重新接到上一轮版本下。若同轮仍有其它版本且当前版本有后续消息，当前树不能把两个后续同时挂在上一轮同一个回答版本下，插件会把剩余版本合并到被提升的下一个后续轮次中；**被提升的后续轮次（组）会插入被删除版本原来的版本位置**，前后剩余版本的相对顺序不变。只删回答版本而提问版本仍保留时，后续轮次紧接在该提问版本之后（例如删除第 2 个回答版本，后续第一个消息就位于第 2 个版本）。这会改变层级和分组，成功提示会说明。
  - **删除当前以及后续依赖消息**：删除当前选中的回答版本（若为最后一个回答则连同提问版本）以及它下面的整棵后续子树。同轮其它版本保留；若还有其它版本，自动切换到一个保留版本，否则删除这一轮节点。
- 当当前提问版本下还有其它回答版本时，删除只作用于当前回答版本，提问版本会保留；只有当前回答是该提问版本唯一回答时才会连提问版本一起删除。
- 即使这一轮还没有分支记录，弹窗也会显示两个删除范围选项。成功提示会综合说明提问版本是否保留、后续消息的处理方式和是否发生版本合并；发生合并时提示不会自动消失，需手动关闭。
- 实现上，可见后续子树用删除载体从表面移除；保留后续消息时，会在存储中重新接续分支归属。正常完成清理后，被删除的版本不能再通过版本切换恢复；原始会话日志仍只追加，不会被物理擦除。
- 左侧会话列表的“删除会话”不在本插件的功能范围内；当前安装的会话管理插件已经提供该入口。

## 重新生成与编辑的行为

- 手动点击“重新生成”：创建一个新的分支2并选中；旧分支2及其后续子树隐藏，新分支2没有后代。生成期间被停止或出错时，这次尝试会保留为未完成的新分支2；旧分支2及其后代仍保存在存储中。
- 编辑用户消息（新增分支1）：新分支1建立后立即自动重新生成；如果原生路径可用则走原生代理，否则走直接生成。回答成功后，生成结果占据新分支1的第一个分支2；如果目标回答没有单一可用正文块或会话没有可用模型，新分支1仍保留复制回答作为回退并显示错误。
- 编辑模型正文：创建新分支2，不自动调用模型；旧分支2的后续子树隐藏。
- 任何新版本的后续路径都默认是空的；只有它被选中后继续发送消息，才会产生属于它的后代。
- 选项显式给出时，用户编辑后的重新生成可走原生代理；不走原生时会退化为直接模型调用，不执行工具。

## 原生流式路径

对普通文字/图片提问，点击“重新生成”或保存编辑后的用户消息后：

1. **临时遮蔽**：从目标提问到当前表面末尾的区域被替换为一条无可见文本的 surface-replace 载体；旧的表面节点仍保留在日志里。
2. **官方提示**：提交当前选中的提问文本（以及可重送的图片）到 `sessionController.prompt`，走官方会话的代理循环。模型看到目标之前的当前生效版本，以及重新提交的目标提问。
3. **原生流式**：正常模型回合在聊天界面里流式显示；使用**当前会话的模型和工具**，可能调用工具、请求审批并产生真实副作用。
4. **保存结果**：回合结束后，新的回答正文保存为当前提问版本下的回答版本；目标轮锚点迁移到新的原生回合。**旧的后续轮次不会重放到新回答下面**，它们继续属于旧版本；新的回答版本没有后代。
5. **停止/错误保留**：回合在生成期间被停止或出错时，新的临时回合会保留为未完成回答版本，旧目标及其可见后续路径继续留在存储中。若停止/错误后保存分支记录失败，临时回合也保留并显示警告。提示未被接受、回合已完成但最终没有单一可用正文，或等待超时且提交的提问尚未出现在对话表面时，才隐藏临时回合并把旧目标及其可见后续路径重放回表面。

> 成功原生路径要求目标提问有可提交的文本，最终回答恰好有一个可识别正文文本块；已完成回合只有工具专用最终回答、空正文或多正文块时会失败并回滚。在生成完成前被停止或出错的回合走未完成版本路径。原生回合会真实写入回合、请求头、工具、用量和携带的工具副作用。

### 直接重生成回退

以下情况不走原生代理路径：

- 目标提问含文件附件，或带无法重送的未知内容块；
- 宿主没有可用的 `sessionController.prompt`，或目标图片读取失败；
- 宿主版本没有所需的官方 surface 能力。

直接重生成不经过代理循环，不调用工具，只把最终文本保存为回答版本；成功时同样会把旧选择的后续子树隐藏在新版本之外，不会复制旧后代。

## 原生分支重新生成的崩溃恢复

- 每次原生分支重新生成（包括编辑提问后的自动重新生成）在写入遮蔽载体之前，先向会话日志追加一条仅日志的 `plugin:dsh-chatlike/operation` 插件记录，并通过宿主 flush 确认已经持久化。记录包含目标锚点、操作开始时的交换记录快照、是否替换新提问的第一个回答、旧提问和回答文本以及被遮蔽的旧表面节点。
- 这条记录不会进入模型上下文，也不会成为聊天消息。它带有 `sessionId`；复制到 fork 子会话的旧操作记录不会在子会话里误恢复父会话的操作。
- 插件第一次读取该会话状态或执行分支操作时，如果发现未结算的原生操作，会先进行对账（需要会话空闲）：
  - 只有操作日志、没有遮蔽载体：没有造成界面变更，直接结算为 `aborted`。
  - 有遮蔽但没有临时原生提问：重放旧目标及其当时可见的后续路径，恢复旧界面。
  - 临时原生回合已完成且有一个可读正文：保存为新的回答版本；编辑提问后的自动重新生成会替换新提问版本的初始回答。
  - 临时原生回合被停止、出错或中断：保存为未完成回答版本，旧回答版本及后续路径继续保留。
  - 临时原生回合已完成但没有可用正文，或原生提问没有被接受：回滚到旧路径。
  - 分支交换记录已经指向新回答：只清理旧交换记录并补齐文本投影，不重复创建回答版本；如果回滚重放的完成标记已经落盘，会补完交换记录迁移/校验后再结算。
- 恢复时可能通过 `sessionController.resolveAgent` 打开可写会话；DSH 读取时补出的 `interrupted` 结束事件和工具错误结果会随之写入日志。结算记录写入后必须成功 flush；如果 flush 失败，已经改动表面或交换记录的操作会再追加一条待恢复记录，分支操作继续被 `recovery-pending` 拒绝，直到后续 flush 或恢复成功。恢复结束后，下一次自动补树会把后续可见普通轮次接到恢复后的路径上。
- 如果临时回合尚未结束、会话仍忙或无法安全判断，插件会推迟恢复，不会把临时轮次插入成重复分支；此时状态自动补树也会暂时跳过，分支操作返回 `recovery-pending`。等会话空闲后刷新或重新打开即可重试。
- 回滚重放写入完成后会先追加并 flush 一个 `rollback-replay-complete` 标记，再迁移交换记录。如果进程在重放中途或标记落盘前退出，恢复会遮蔽该操作前缀之后的当前路径，从原始目标重新重放旧路径；如果标记已落盘，则只补完交换记录迁移和校验。只有部分重放副本时不会被当作回滚成功。仍无法得到一致结果时会保持待恢复状态。
- 交换记录迁移必须成功删除旧键后才会结算；旧键删除失败会让操作保持待恢复并在后续重试。无法解析的操作计划如果没有任何遮蔽载体，会直接作废；如果已有遮蔽载体，插件无法安全重建，会保持 `recovery-pending`，不会删除旧分支版本。

## 分支切换如何落到会话表面

- 加载状态和每次分支操作前，当前可见的完整轮次会补入树记录：缺少 `parentBranch2Id` 的旧记录会补上父亲；没有记录的无分支旧轮次会按可见顺序建立父子链。这就是“未安装插件前、没有任何分支的旧会话按原顺序作为父子依赖”的迁移方式。过去被忽略、没有可读最终正文的轮次也会补成未完成回答版本；如果它插在已有树中间，后续轮次会自动挂到它下面。
- 选择或编辑新版本时，先把目标提问到当前表面末尾的区域用路径切换载体替换，再**把新版本当前选中的完整路径作为真实 DSH 回合重放**：追加 `turn/start`、步骤、`user/message`、`assistant/message`、配对的工具调用/结果和 `turn/end`。当前版本的正文、消息 id、时间和 token 用量会写入这些真实消息/回合；被替换的目标回合和旧后代仍留在日志与树记录中，但不在表面上。
- 回答版本保存稳定的宿主消息 id（`branch2.messageId`）；它的重放沿用该 id，因此点赞/点踩会跟着这个回答版本走。提问每次重放都生成新的宿主消息 id 并更新当前分支1/交换记录：DSH 的对话读取器以 `user/message.data.id` 为 key 保存输入消息，如果重放沿用旧 id，新用户气泡会被并入旧的输入节点而不显示。轮次号会随着追加新回合增长；回答版本可能被重放多次，日志里可以存在同 id 的隐藏旧副本，但用户提问不会复用可见 id。
- 当前版本的正文、思考、工具调用/结果等来自其锚定回合的完整内容。编辑操作以当时选中的回合为模板替换文字；原生重新生成会产生带自己工具副作用、用量和结束状态的新回合；切回旧版本时，会按该回答版本稳定 messageId 最早出现的原始回合恢复它自己的思考、工具调用/结果和提问内容，不会借用最近显示的其他分支模板。
- 从旧版本升级后，读取状态时会比较当前已物化回合与各版本原始回合的模板；如果发现旧问题留在当前消息里的其他分支推理或工具内容，会在空闲时自动重放当前路径修复。模板本身一致的会话不会额外重放。
- 重放到的版本如果当前选中的版本对处于隐藏状态，会保留其 `hiddenPairs` 记录；插件会为新副本追加 hide 投影，界面仍显示原文和“已对模型隐藏”标记。
- 在隐藏版本与同轮未隐藏版本之间切换时，切换会追加 show 或 hide 投影，但不会删除隐藏记录；切回仍保持原来的隐藏状态。
- 旧后代仍留在日志和存储中，只是不在表面上。以后切回旧版本时，它们会被再次作为真实回合重放出来。当前表面上只保留选中路径进入模型上下文。

## 卸载前的独立会话导出（最后一道防线）

- 只有通过 DSH 插件管理器发起的卸载（其内部是 `removeBundle`）才会触发。普通禁用、热重载、直接删除插件文件，或 DSH 启动时插件已不存在，都不会触发；按确认的方案不提供手动导出按钮。
- 卸载操作开始时，插件在异步卸载清理中等待自动导出完成，再让卸载继续。它会扫描 `dsh_chatlike` 的 `exchanges` 表中**所有含 Chatlike 版本历史的会话**；没有分支的普通会话不复制。
- 对每个有版本历史的会话，枚举版本树的所有叶子路径（每个提问版本、回答版本逐层选择，直到没有后续轮次的最终回答）。每个叶子路径创建一条新的普通 DSH 会话，放进源会话所在工作区，标题为“原会话标题 · 版本 N”。叶子路径数量可能很大，每个叶子都会生成一个窗口。
- 新会话的日志从该叶子第一次成为当前可见版本时的已完成回合快照重建：只包含该路径当前表面的用户/助手消息、步骤和配对工具消息，使用全新的消息 id，不包含被替换的旧分支、路径切换载体、变体/隐藏记录或 Chatlike 插件记录。源会话保持不变。
- 如果某个叶子版本找不到已完成快照（例如没有可读回答事件的纯虚拟未完成分支），会跳过并写警告。某个版本导出失败也只记录警告后继续，插件卸载仍会完成。
- 这是尽力而为的最后一道防线：如果卸载清理中进程被杀或 DSH 退出，可能只留下部分导出会话；卸载完成后没有手动入口或自动续跑。

## 行为

- **会话日志只追加**：分支版本和当前文本主要以真实 DSH 回合重放到表面；旧表面由路径切换载体遮蔽。隐藏通过 hide/show message projection 表达；原生重生成使用官方 surface 遮蔽、正式提示和新回合，并在遮蔽前追加操作日志、结束后追加结算日志。原始事件不改写。旧的文本变体投影仍保留，用于兼容升级前已有记录以及版本隐藏。
- **存储**：`dsh_chatlike` 的 `exchanges` 表保存分支1/分支2、当前选中项、`parentBranch2Id`（父回答版本）、`hiddenPairs`（哪些提问+回答版本对模型隐藏），以及每个版本的 `messageId`、`createdAt`、文本和可选 `usage`（DSH 回合 token 统计摘要）。分支2 可以标记为 `unfinished`（未完成回答）；没有持久化助手消息时，回答锚点使用虚拟 id，并在状态中标记为未完成。旧交换记录仍可读取；含旧 `hidden` 布尔的 v3 记录会在第一次操作时升级，并把当时的选中版本对迁移为隐藏记录。
- **切换时先隐藏将被替换的路径**：点击版本切换后，客户端先隐藏从目标轮开始到当前可见末尾的旧行，再等待服务端返回新的表面和隐藏轮次；这样 DSH 实时流抢先渲染重放副本时不会在旧消息下方闪出重复消息。请求失败会恢复原来的可见状态。
- **空闲要求**：只有普通会话提供这些操作；生成中、有排队输入、存在未结束轮次或压缩进行中会拒绝分支操作。排队输入只包括 next-turn 队列，以及 `source.kind = "user"` 的 next-step 插话；DSH 为权限修改等注入的被动 context 不算生成工作。原生重新生成、分支切换和编辑期间，同一会话的并发分支变更会被拒绝。
- **被动 next-step 提示不会再卡住空闲判定**：DSH 切换 approval policy 时会通过 `agent.inject` 留下一条 `source.kind = "user-approval"` 的 next-step 提示，它不会自己启动回合。该提示以及其他非用户 next-step context（已审计：working-directory、cua-inputs-released、schedule、cordis-host-runner、plan、timeline、job 通知等）都不再被视为 pending input；权限修改完成后会话立即恢复空闲，分支操作也不用重启 DSH。会真正唤醒模型的 next-turn 队列（包括定时任务）、用户 steer、goal round 和 subagent 投放仍计入 busy。
- **权限是会话级，不是分支级**：DSH 的 `permission/preset`、`sandbox/mode`、`approval/policy` 状态属于整个会话。在一个会话里用权限按钮切换后，同一会话的所有分支版本共用这个权限，切换分支不会回退，也不需要逐分支修改；它不会同步到其他会话。
- **版本隐藏**：`hiddenPairs` 按当前选中版本对生效；恢复只更新当前版本对。隐藏的版本只从模型读取中屏蔽，不删除树记录，也不影响同轮其它版本或后续分支。
- **版本删除**：`only` 模式删除当前版本并在需要时把后续轮次重接到上一轮（同轮剩余版本会被合并到下一后续轮次；被提升的后续轮次会插入被删除版本原来的位置，保留前后剩余版本的顺序）；`subtree` 模式删除当前版本及其后代子树。两种模式都保留同轮其它版本，正常完成时被删版本不能再通过切换恢复。
- **未完成版本与自动补树**：关闭后没有成功的最终可读回答的轮次会得到未完成回答版本；读取状态时，空闲且可写会话的当前可见完整轮次会自动补齐树记录。没有可读回答时，前端在轮次尾部提供重新生成、隐藏/恢复和删除入口；编辑用户提问仍通过正常的提问编辑入口。
- **原生操作崩溃恢复**：未结算的原生操作日志会在首次状态读取或分支操作前对账；成功、未完成和回滚三条路径都保留旧分支版本。存在无法完成的待恢复操作时，分支操作和自动补树不会继续写入。
- **旧重复提问 id 自愈**：读取状态时如果发现当前可见提问的宿主消息 id 在日志中已重复（旧轮次遗留），会自动把最早的那一轮及其后代用新 id 重放一次，修复那些已被 DSH 合并而消失的用户气泡。

## 已知限制

1. **崩溃恢复的范围**：原生分支重新生成和编辑后的自动原生重新生成会在遮蔽旧路径前写入操作日志并确认持久化，下一次加载状态或执行分支操作时对账；覆盖只有操作日志、仅有遮蔽、临时回合中断/成功/失败、编辑自动、已写入交换记录、部分回滚重放和回滚迁移等阶段。分支切换、后代复制、版本隐藏/删除和直接模型重生成不在这个恢复日志范围内；进程在这些操作的写入中途退出时，树记录、表面载体、隐藏对记录和投影仍可能不一致。分支切换没有事务级回滚：载体或后代副本写入后，如果文本投影或分支存储写入失败，可能留下表面副本而树记录未更新。删除在写入删除载体后才清理分支记录；如果存储删除失败，插件只能记录日志，残留的历史记录可能在后续切换父分支版本时重新出现。恢复或回滚重放本身再次中断时，操作可能停在待恢复状态（`recovery-pending`），此时不要继续分支操作。状态加载触发的自动恢复没有用户点击确认；空闲检查与实际恢复写入之间仍可能有其他标签页、直接接口或以后启用的 DSH auto-resume 提交新轮次，恢复回滚可能把这些新轮次一并遮在旧路径之后。
2. **迁移旧分支会话**：没有任何分支历史的旧会话会按可见顺序补成父子链；已经存在分支历史的旧会话会按当前可见路径挂到当前选中的分支版本上。旧版本历史上曾共享出去的下文不会自动重新分配给历史分支；从本版本开始产生的新后代有完整归属。
3. **切换会追加真实回合重放**：每次切分支、恢复旧路径或仍会发生的失败回滚（例如原生提示未被接受）都会重放选中的提问/回答及其后代，轮次号会增长，日志和隐藏轮次列表会增长；回答版本的消息 id 保持稳定，同一回答 id 可能有多份文本相同的隐藏副本，提问重放则每次取得新 id。宿主搜索、导出和其他原始日志读取器仍可能看到旧副本或隐藏行；聊天页左侧轮次导航沿用 DSH 原生的时间顺序历史回合，仅按 Chatlike 的删除记录隐藏明确删除的回合。分支切换不是压缩操作。当前页的分支操作期间输入框会被禁用，但其他标签页、客户端或接口仍可在同一会话发送消息；并发输入可能和重放路径交错，请一次只从一处操作。
4. **重放会省略部分上下文**：重放回合时会省略系统/运行时消息、内嵌 stream、逐次尝试和重试的明细；token 用量由当前版本保存的整个回合 DSH 统计重新挂到最终回答消息上。工具调用与结果按配对重放，工具不会重新执行；原生重新生成本身执行的工具会真实执行。
5. **编辑版本以原回合为模板**：编辑正文只替换一个文本块，编辑提问会保留原提问的附件并复制当时回答的正文；思考、工具调用/结果等结构沿用该版本的模板回合。原生重新生成会建立自己的完整新回合。纯文本编辑版本不是模型的重新输出，不能虚构新的思考或工具过程。
6. **原生提示是真实用户输入**：重新提交可能触发自动标题、自动化、目标驱动等订阅用户消息的其他插件；当前模型和工具、审批和副作用都生效。
7. **编辑自动触发也可能失败**：新提问版本仍会保存，但会话没有可用模型，或已有回答不是单一正文块时，自动重新生成不会启动或被拒绝；旧路径隐藏、复制回答作为回退并显示错误。稍后仍可手动重试。
8. **隐藏是空占位投影，不是物理删除**：模型请求不会收到隐藏版本的可读原文，但仍会收到一组内容为零宽字符的占位消息；工具/系统类消息会转成空的 user 占位，消息数量和顺序仍然存在。隐藏状态属于选中的提问+回答版本对；切换同轮版本时按那个版本自己的状态显示。隐藏不会禁用编辑提问、编辑回答和重新生成回答；这些操作产生的新版本不会自动隐藏，原版本对仍保持隐藏。原始日志、搜索、标题、导出及其他直接读取日志的功能仍可能看到原文。
9. **没有可读最终正文的回合**：没有可读最终回答的回合（例如只有工具输出或只留下 `assistant/attempt`）会成为未完成回答版本，而不是普通的有正文回答。它们保存在树中，但回答本身没有可读正文；DSH 不渲染插件的回答操作行时，操作入口位于轮次尾部。
10. **版本都是宿主消息**：切换、编辑或重新生成后的版本都会作为真实 DSH 消息由宿主渲染（包括 Markdown 与原生复制按钮）；宿主复制到的就是当前选中版本的真实消息内容。
11. **文件附件不原生流式**：带文件附件的提问退回直接重生成；图片可重送并会被重新规范化/存储；提示中的多个文本块合并为一个文本块重提交。
12. **目标回答格式**：成功完成的原生回合必须以一个可用正文文本块结束；已完成回合遇到工具专用、空正文或多正文块最终回答时仍会失败并回滚，已发生的工具副作用不会撤销。生成期间被停止或出错不走这条回滚路径，而是保留为未完成版本。
13. **压缩/非常规轮次**：压缩、并行改写、forked 轮次或其他非常规结构不在当前保证范围内；可能回滚或留下需要人工处理的结构。
14. **禁用/非插件管理器卸载**：message projection 定义保留到当前进程结束；路径切换载体、隐藏/恢复记录和重放回合都是普通会话事件，禁用后仍留在日志里。普通禁用、热重载、直接删插件文件或 DSH 启动时插件已不存在，都不会走卸载导出；分支按钮消失，当前已物化的路径仍是真实消息，但不能切换版本，旧的隐藏轮次也可能重新出现；版本隐藏依赖本插件的投影，在 DSH 重启后没有本插件时隐藏内容会重新可读。不要在操作进行中重载或禁用；如果存在未结算的原生操作日志，恢复要等插件重新启用并再次加载会话时才会发生。
15. **旧版本分支会话**：0.1.x 创建的分支会话仍是普通侧边栏会话，本版本不删除也不合并，需要手动清理。
16. **没有页面内点击验收**：Host/Client 槽位、路由、事件格式、真实 surface 校验和控制器测试通过，但本环境没有浏览器控制或截图能力；真实页面的切换渲染、回答下方的隐藏/删除按钮、用户侧隐藏标记、未完成轮次尾部操作区与“未完成”标记、保留失败提示、禁用状态与焦点恢复、删除方式单选、合并后的版本分组、滚动、停止和后代复制仍需手动验证。
17. **宿主动作行与原生轮次导航样式耦合**：隐藏标记常显依赖宿主动作行的 CSS 结构和 `data-action-ongoing` 属性（版本切换器也依赖宿主动作行 CSS 结构）；已删除回合从原生轮次导航隐藏依赖 `nav button[data-index]` 的本地化 `aria-label` 回合数字；宿主修改动作行或轮次导航的样式、标记结构或措辞后可能需要适配。
18. **保留后续消息时会合并同级版本**：在 `only` 模式删除一个有后续消息、且同轮还有其它版本的当前版本时，为满足“每个回答版本最多挂一个后续轮次”，剩余版本会被合并到被提升的下一个后续轮次中。被提升的后续轮次（组）会插入被删除版本原来的位置：删掉第 2 个提问版本，后续第一个消息就位于第 2 个版本；只删回答版本而提问版本仍保留时，后续轮次紧接在该提问版本之后。前后剩余版本保持相对顺序，但层级和版本分组仍会改变；这不是纯删除。当前提问版本下还有其它回答版本时，提问版本也会保留。若不想发生结构合并，可先改用“删除当前以及后续依赖消息”，或在删除前处理掉同轮其它版本。
19. **并发切换版本**：删除弹窗针对打开时的目标轮次，不锁定具体版本；实际的隐藏/删除请求由服务端按执行时的当前版本处理。如果另一个标签页、客户端或直接接口在弹窗打开或请求期间切换了版本，操作可能作用于新的当前版本；失败的请求也不会自动刷新其它客户端。请不要在多个客户端同时操作同一会话的版本，并在确认删除前核对当前版本。
20. **未完成版本的回答切换入口**：原始轮次没有持久的最终助手正文时，回答版本的切换器、隐藏/删除/重新生成入口都位于轮次尾部。没有持久化助手消息的错误回合同样可以切换已保存的回答版本；未完成版本没有可读正文，重新生成成功后会恢复普通的回答操作行。
21. **已丢弃的旧临时回合不能自动恢复**：本版本改变之后的停止/错误处理和原生重生成失败行为，但不会把旧版本已经回滚、遮掉的临时回合自动重新拉回表面。那些原始事件可能仍在会话日志里，但当前界面不会恢复它们。
22. **未完成轮次重试需要原生路径**：从提问重新生成未完成回答时必须能走原生流式路径；带文件附件、无法重送的内容或没有 `sessionController.prompt` 时会返回专门的“需要原生路径”错误，不会退化为直接生成。直接重生成失败时会保留已有的部分文本或空未完成版本。
23. **只有 assistant/attempt 的流式片段不保存为正文**：如果停止/出错回合只留下 `assistant/attempt`，没有持久的 `assistant/message`，未完成版本通常只有空的回答文本；尝试流中的临时推理、工具块和界面上的合成部分内容不会保存为持久回答正文。重新生成会生成新的回答版本，旧未完成版本仍保留提问和虚拟锚点。
24. **DSH Session auto-resume 与本插件恢复没有专门联动**：当前 profile 没有启用 DSH 的 `Session auto-resume`。如果以后启用它，DSH 可能在重启后自动恢复会话并追加续跑轮次；本插件会在首次加载状态时对账，但两者的执行顺序、续跑消息是否应该成为恢复路径的后续，尚未验证。DSH 自动续跑追加的 `user/message` 使用 `source.kind = "session-auto-resume"`，不是普通 `user`；当前分支树只把普通用户提问建为分支节点，所以自动续跑回合不会成为版本节点，它之后的人工提问也不会把它当作父节点。如果本插件在 DSH auto-resume 之前回滚并追加了 `turn/end`，DSH 也可能因此跳过续跑。不要用 DSH auto-resume 来替代插件的分支恢复，启用前应先测试两者的组合。
25. **直接模型重生成不在崩溃日志中**：配置为直接生成（例如带文件附件）时，插件不创建原生会话轮次。进程在这类生成过程中退出，旧分支树保持原状，但这次尝试和内存中的部分文本无法恢复，也不会生成未完成版本；只有原生流式路径会写操作日志。
26. **崩溃阶段测试是日志级模拟**：测试构造了重启后的会话日志（操作记录、遮蔽载体、临时回合、DSH 的 `interrupted` 闭合、重放前缀、已写入的交换记录和失败的 flush/旧键删除）并覆盖各阶段，没有自动启动并强制杀死真实 DSH Host 进程；真实强制退出的持久性依赖 DSH 的 flush/fsync 和上面的日志恢复路径。
27. **卸载导出的触发与覆盖面**：导出依赖插件管理器先发出 remove 操作事件，再由 Cordis 在卸载时等待异步清理。它不覆盖普通禁用、直接删文件、DSH 未运行时删除或插件启动失败后的卸载；按确认的方案没有手动入口。导出失败不会阻止卸载，也不会在卸载后自动重试；进程在清理中被杀可能只留下部分导出窗口。没有可用已完成快照的纯虚拟未完成分支不会生成窗口。导出会为**每个**叶子路径新建一个会话，叶子组合很多时窗口数可能很多。

## 兼容性与验证

- DSH `0.3.0-rc.3`（desktop profile），插件版本 `0.9.8`。
- 自己实现依赖 DSH 内部接口：`sessionController.prompt`、surface-replace、`agent.phase` 轮次同步、会话消息投影、存储域、插件日志记录（`appendPluginRecord`）和槽位 owner 的 `TurnLocation` 结构；DSH 升级后可能需要适配。
- 当前测试：131 个逻辑、路由和 Client 模块测试通过；13 个针对真实 DSH surface 校验器和 token-meter 的契约检查通过，包括原生操作日志记录、未完成错误回合及其重放、隐藏/恢复投影、子树删除载体、分支/原生载体、路径切换加后代复制、失败回滚、工具配对重放，以及重放回合的 DSH token 用量保持。新增测试还覆盖真实消息正文/回答稳定消息 id/版本创建时间的物化、提问重放的新消息 id、旧重复 id 的自愈、旧回合隐藏、切换时先隐藏被替换后缀避免重复闪烁、叶子版本路径枚举、干净独立会话快照构建、卸载触发识别、完整卸载导出模拟，以及隐藏版本仍可编辑/重新生成并产生可见新版本、切回旧版本时恢复自己的推理和工具调用而不是借用其他分支模板、状态加载时修复已被旧问题污染的重放、原生重新生成时输入框不被禁用、同回合插话和排队后续消息的保存、权限提示不再让会话永久处于生成中、保留后续消息删除时按被删除版本原位置合并版本、只显示真实可见消息尾部的动作栏，以及刷新后自动载入可见路径最早回合并从原生轮次导航隐藏已删除回合。
- 发布包注册 Host 条目 `dsh-chatlike`，并注册 Client 的 user-actions、assistant-actions、turn-tail、弹窗和隐藏行槽位；安装后请在插件页及插槽查看器中确认它们实际处于 active 状态。
- 建议先在新建的小对话里测试：停止普通生成和分支重新生成、确认未完成版本保留且可编辑/重试；再测试原生重新生成过程中强制退出/重启后，重新打开会话能否恢复为回答版本、未完成版本或旧路径；然后测试隐藏一个版本并切到同轮其它版本、恢复隐藏版本、分别测试两种删除方式（含同轮多版本和后续消息），最后检查更早轮次的后续消息是否随父版本隐藏并能随旧版本恢复。不要在重要长对话中首次尝试，也不要在生成或切换期间收起重启、重载或禁用插件。
- 如果页面上的按钮或文案没有出现，刷新当前的 DSH Web GUI 页面。
- 重放写入逻辑改编自 MIT 许可的 `dsh-rerun-turn`；许可与署名见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。

---

# Chatlike (English)

Chatlike brings a DeepSeek Chat-like conversation experience to DSH: switch message versions inside one conversation window without creating new sessions. The data model calls user-prompt versions “Branch 1” and reply-body versions “Branch 2”; those names exist only in code, not in the UI, which shows version counts, arrows, and edit/hide/delete/regenerate buttons.

Branches are now a **nested conversation tree**, not independent per-turn versions:

- A Branch 1 is a question version; its Branch 2 nodes are reply versions.
- **Every Branch 2 owns the turns created after it**; those turns have their own Branch 1/Branch 2 versions and further descendants, recursively.
- Selecting any version (Branch 1 or Branch 2) brings that version's whole descendant subtree into the visible path. Ancestors above the switch stay common; sibling versions and their subtrees are hidden.
- Old subtrees are not deleted. Switching back restores the full descendant path that version last had selected.
- Later messages belong to the reply version that was selected when they were sent; they are not shared across sibling branches. The model context only follows the currently selected path.
- New versions start with no descendants: editing a user message, regenerating a reply, or editing a reply body does not copy old later messages into the new version. Old descendants remain under the old version.
- Editing a user message automatically regenerates its reply: the generated answer occupies the new Branch 1's first Branch 2 (replacing the reply copied at creation), not an additional second reply version.
- Regeneration still prefers the official session agent loop and streams reasoning, tools, and answer text.
- **Every version is a real DSH turn**: after an edit, regeneration or switch, the selected path is materialized on the current surface as real `user/message` and `assistant/message` events (with that turn's reasoning, tool calls, and tool results). Old turns stay in the append-only log but leave the surface. Each reply version stores a stable host message id, creation time and token usage; every prompt replay gets a fresh host message id (DSH merges input bubbles by user-message id). The host's copy, like/dislike, fork-to-new-conversation, turn navigation, time display, and token accounting all follow the selected version instead of a shared original message.
- **Version hiding**: only the currently selected question+answer version is removed from later model context; sibling versions and later branches are unaffected. The transcript keeps the original text with a “Hidden from model” marker, and the version can be restored at any time. Hiding is a model-visibility projection, not log deletion.
- **Version deletion**: delete only the current question+answer version while keeping/reattaching later messages, or delete that version together with all its descendants; sibling versions are preserved.
- **Unfinished reply versions**: stopped or error-terminated generations, and turns that ended without a readable final reply, are preserved as unfinished versions and enter the branch tree; the user prompt stays editable, and retry/hide/delete controls appear at the turn tail when there is no readable final reply body.
- **Crash recovery for native branch regeneration**: native regeneration and edit-triggered native regeneration durably record their intent before masking; if the process exits before the native turn is reconciled, the next state load or branch action recovers the completed answer, the unfinished version, or the old path.

The 0.1.x design that created one separate session per branch has been removed.

## Usage

- Hover a user message: Branch 1 switcher (when there are multiple versions, leftmost among the action buttons) and edit. There are no hide/delete buttons under user messages, and no regenerate button.
- Hover the final model reply: Branch 2 switcher (when there are multiple versions, leftmost among the action buttons), edit body, Regenerate, hide/restore (eye button), and delete the current version (which opens a choice of two deletion modes). While the current version is hidden, both the user and reply rows still show a “Hidden from model” marker; the restore button is under the reply. The original text remains visible.
- DSH's automatic action-row fade is preserved: older messages with a genuinely visible next message fade until hover, but rows hidden by Chatlike no longer count as a next message even while they remain in the DOM. The action rows of the last visible user/steering prompt and the final reply tail stay visible.
- Turns without a readable final reply (stopped, errored, or no text output) show an “Unfinished” marker and keep the user prompt editable. When the reply has readable final text, its controls sit under the reply; when there is no readable final reply body, Regenerate, hide/restore, and delete appear at the turn tail. Unfinished versions stay in branch history and become switchable old versions after a later reply succeeds.
- If a branch regeneration is stopped or errors and the attempt has no readable reply body, old completed reply versions temporarily fall out of the current view. They remain in branch history. The turn-tail “Unfinished” controls now include the answer-version switcher when multiple versions exist, so you can return to an old version without first producing another successful reply.
- Switching Branch 1 also switches every Branch 2 beneath it and all of their later subtrees; switching Branch 2 swaps that reply version's own descendant subtree.
- A newly sent user message attaches under the currently selected last reply version. After switching branches, new messages belong to the newly selected path.
- Editor: Enter saves, Shift+Enter inserts a newline, Esc cancels; the save button reads “Save”. Saving always creates a new version, even if the text is unchanged. Editing a user message shows only a brief note that saving regenerates the reply and may call tools.
- Saving an edited user bubble immediately regenerates the reply. The old question version with its entire subtree folds into the old path and hides; the new question version has no old descendants. Regenerate can still append another reply version under the current Branch 1.
- Editing a reply body creates a new Branch 2 without regenerating; the old Branch 2 and its descendant subtree hide and remain stored.
- Deleting offers “Delete this message” or “Delete this message and its dependent messages”; no mode is preselected, and Delete cannot be confirmed until one is chosen. The confirm button reads “Delete”. Other question/reply versions of the same turn are preserved. If the question version has other answer versions, only the current answer version is deleted; the question version is removed only when it was the last answer version.
- Hiding the current version affects only what later model requests read for the selected question+answer version; it removes no branch records or transcript text and leaves sibling versions and later branches unaffected. Hidden versions still allow editing the question, editing the reply, and Regenerate; a newly created version is visible by default while the original pair stays hidden.
- The left turn navigator stays on DSH's native implementation and chronological order, including historical branch-version turns. Only turns explicitly removed through a delete operation are hidden from the rail.
- On entering or refreshing a conversation, if DSH initially loaded only the tail of the log, Chatlike automatically calls DSH `loadThrough` for the earliest visible turn. That restores the earlier context up to the start of the visible path. The native “Load earlier” history pager stays hidden because using it with Chatlike's materialized path state can display the conversation incorrectly.

While a switch, edit, delete, or direct-regeneration request is in flight, this page's composer is temporarily blocked with a reason. Other tabs, clients, or APIs can still append messages to the same session and can interleave with the branch path being copied. Native regeneration does not lock the composer: DSH's stock input, permission settings, attachment button and Stop control stay available.

**While native regeneration runs**:

- The target turn and its descendant path disappear from the current surface while the new official turn streams.
- Branch operations, edit, and delete are locked; the host Stop control cancels.
- The composer, permission settings and attachment button keep DSH's stock behavior and remain usable. DSH's queued send becomes a later turn owned by the new reply version; its steer send adds input and a following reply step inside the current native turn. On completion, the whole native turn (including those interjection steps) is saved as that reply version's original turn. Branch operations, edit and delete remain locked until generation ends.
- On success, target anchors move to the new native turn while the old reply versions and their descendants stay on the old path. **The new reply version has no inherited descendants.**
- On Stop or an error while generating, the temporary turn becomes an unfinished reply version instead of rolling back; old reply versions and their descendants remain stored. If saving branch records fails after that terminal outcome, the temporary turn is still kept and a warning is shown. Rollback still applies when the native prompt is refused before generation starts, when a completed turn has no single usable final text, or when waiting times out before the submitted prompt appears on the surface.
- Prompts with file attachments or unknown blocks fall back to direct regeneration without native streaming.

## Unfinished reply versions

- A closed turn without a successful readable final reply gets an unfinished reply version. Its user prompt, persistable partial answer text, and descendant relations are preserved. When state loads or the session is reopened, the plugin fills branch records for the current visible complete turns; no branch action is needed before the turn appears in the tree.
- Ordinary manual stops, model/network errors, and turns that only leave an `assistant/attempt` become unfinished reply versions. When a durable assistant message exists, it anchors the answer; when no assistant message exists, a virtual unfinished anchor is stored.
- An interrupted answer with readable final text shows an “Unfinished” marker in its reply action row. Whether DSH renders that row depends on whether the raw turn has durable final assistant text, not on whether the currently selected reply version has text: a raw turn with durable text keeps the normal reply row and switcher even when the selected version is an empty unfinished one. With no durable final text, DSH does not render the plugin's reply action row (it may still render its built-in copy/branch icons), so the plugin shows the Unfinished marker plus Regenerate, hide/restore, and delete at the turn tail.
- Editing the user prompt remains available. Saving an edited stopped prompt immediately regenerates from the new question when the native path is available. Regenerate at the turn tail also starts a new reply. The successful reply becomes an answer version while the unfinished version and other old versions stay in history.
- Stopping or erroring during branch native regeneration no longer rolls back and discards the attempt; it becomes the active reply version while the old reply versions and their descendants remain stored. A failed or stopped direct regeneration also preserves its partial text (or an empty unfinished version) when its target is still current. If branch records cannot be saved after a stopped/errored generation, the temporary turn is kept, a preservation warning is shown, and later state loads keep trying to materialize the tree. If a native turn is already visible but a wait times out before it ends, the temporary turn is kept with a timeout warning; refresh after it stops to materialize its branch record. If the branch changes during direct generation so the attempt cannot be attached to its target, the plugin reports that the unfinished version could not be saved instead of silently discarding it.
- Unfinished turns without durable final assistant text also show the answer-version switcher at the turn tail when multiple versions exist. The unfinished and old versions remain stored and switchable. A successful Regenerate restores the normal reply action row.
- Rollback still happens when the native prompt is refused before generation starts, when a completed turn's final body has no single usable text block, or when waiting times out before the submitted prompt appears on the surface. A terminal stopped/errored turn stays on the surface even if branch-record preservation fails; a warning is shown. Completed tool side effects are not undone.

## How the nested tree behaves

With `a` and `b` as Branch 1 versions at the same position, `a1`/`a2`/`a3` as Branch 2 versions under `a`, each with its own later turns:

```text
Branch 1 a
├─ Branch 2 a1
│  ├─ later Branch 1 a1-x
│  │  └─ Branch 2 a1-x1 ...
│  └─ later Branch 1 a1-y ...
├─ Branch 2 a2
│  └─ later Branch 1 a2-x ...
└─ Branch 2 a3
   └─ ...
Branch 1 b
└─ Branch 2 b1
   └─ later Branch 1 b1-x ...
```

- Switching `a1`↔`a2` inside `a` replaces only their respective descendant subtrees; `a` stays.
- Switching `a`→`b` hides all of `a`'s reply versions, their later messages, and all nested branches; only `b` and `b`'s selected subtree appear. Switching back restores `a`'s path.
- A switch at any depth replaces everything below that node; common ancestors above it stay.
- If a selected version has no later messages, the conversation ends at that version; messages sent afterwards become descendants of that path.

## Hiding and deleting

- **Hide the current version**: the hidden unit is the currently selected question+answer version (the current question version, the current answer version, and that turn's intermediate model messages). Sibling question/reply versions, later messages, and their descendants are unaffected; a new message sent below a hidden leaf still enters model context normally.
- Hidden state is recorded per “question version + answer version” pair. Both the user and reply rows still show the “Hidden from model” marker. After the current version is hidden, switching to another version of the same turn shows that version according to its own hidden state (visible if it was not hidden), and switching back hides it again. The hide/restore eye button and the delete button are under the reply; user messages no longer offer these buttons.
- Hiding uses session message projections: a hide record makes the turn's model messages content-free stand-ins. Later branch switches, turn replays, editing the reply body, and generation of other turns leave each version's own hidden state unchanged. Restoring appends a show record and the active branch text so the model can read it again.
- Hiding means “unreadable to the model”, not “erased from the session log”: the original text, tool results, and reasoning remain in the append-only log, and the plugin UI keeps showing the current version's text. A hidden current version still leaves empty placeholder messages in model requests (never the original content); tool/system messages become empty user placeholders so the message structure stays valid.
- Hidden versions still allow editing the question, editing the reply, and regenerating the reply. The newly created version does not inherit hidden state (switching back to the old version uses its original hidden state); switching versions, sending follow-ups, and deleting also remain available.
- **Delete**: the delete dialog requires an explicit choice of one of the following; nothing is deleted until one is selected:
- **Delete this message**: removes the selected answer version; if it is the last answer version of its question version, the question version is removed too. Sibling versions are preserved, and later messages remain and are reattached under the previous version. If sibling versions remain while the deleted version has later messages, the tree cannot attach two continuations to the same previous answer version, so the plugin merges the remaining versions into the promoted following turn. **The promoted following turn (group) is inserted at the deleted version's original slot**, keeping surviving versions before and after it in order. If only an answer was deleted and its question version survives, the following turn goes directly after that question version (for example, deleting reply version 2 leaves the following message at version 2). Levels and grouping still change, and the success notice says so.
  - **Delete this message and its dependent messages**: removes the selected answer version (and the question version when it was its last answer) together with its whole descendant subtree. Sibling versions are preserved; if any versions remain the turn automatically switches to one of them, otherwise the turn node is removed.
- When the current question version still has other answer versions, deletion only removes the current answer version and the question version is preserved. The question version is removed together with the answer only when it was the question's last answer version.
- Even before a turn has branch records, the dialog shows the two deletion-scope options. Success feedback states whether the question version survived, how later messages were handled, and whether versions were merged; a merge notice stays visible until dismissed manually.
- Visible descendants are removed from the surface with delete carriers; keeping later messages rewrites branch ownership in storage. After normal cleanup, deleted versions cannot be restored by switching versions. The raw session log remains append-only and is not physically erased.
- The sidebar's “Delete conversation” action is outside this plugin; an installed session-management plugin already provides it.

## Regeneration, editing, and branching

- Manual Regenerate creates and selects a new Branch 2; the old Branch 2 and its descendant subtree hide, and the new Branch 2 has no descendants. If generation is stopped or errors, the attempt is preserved as an unfinished new Branch 2; the old Branch 2 and its descendants remain stored.
- Editing a user message creates a Branch 1 and immediately regenerates through the native agent when available, otherwise through direct generation. On success, the generated reply fills the new Branch 1's first Branch 2. If the target cannot be regenerated (no single usable reply body or no model selected), the new Branch 1 still keeps the copied reply as fallback and shows an error.
- Editing a reply body creates a new Branch 2 without calling the model; the old Branch 2's descendants hide.
- Every new version starts with an empty descendant path. Descendants exist only for messages sent while that version is selected.
- With the explicit request option, user-edit regeneration uses the native path; without it, its direct model fallback does not run tools.

## Native streaming path

For ordinary text/image prompts, pressing Regenerate or saving an edited user message does this:

1. **Temporary mask**: the target prompt through the surface tail is replaced by a silent surface-replace carrier; the raw log events remain.
2. **Official prompt**: the selected prompt text (plus re-admitted images) is submitted through `sessionController.prompt`, entering the official agent loop. The model sees the active prefix through the target, then the re-submitted prompt.
3. **Native stream**: the normal agent turn streams in the chat UI with the **current session model and tools**; it may execute tools, request approvals, and cause real side effects.
4. **Save result**: the final body becomes a reply version under the current Branch 1; target anchors move to the new native turn. **Old later turns are not replayed under the new answer**; they stay with the old version. The new reply version has no descendants.
5. **Stop/error preservation**: when the turn is stopped or errors during generation, the temporary turn is preserved as an unfinished reply version, and the old target plus its visible descendant path continue to be stored. If saving branch records fails after that terminal outcome, the temporary turn is still kept and a warning is shown. A refused native prompt, a completed turn whose final body has no single usable text block, or a wait timeout before the submitted prompt appears on the surface hides the temporary turn and replays the old target and its visible descendant path back onto the surface.

> A successful native regeneration requires a prompt with text and a final answer with exactly one readable body text block. Completed turns with tool-only/no-text or multi-text final answers fail and roll back; turns stopped or errored before completion take the unfinished-version path. Native turns durably add turns, request headers, tools, usage, and real side effects.

### Direct-regeneration fallback

The old direct model call remains when:

- the target question has file attachments or unknown content blocks;
- the host lacks `sessionController.prompt`, or a target image cannot be read for re-admission;
- the host lacks the required official surface capabilities.

The fallback bypasses the agent loop and tools, stores only the final text as a reply version, and hides the old selected descendant subtree instead of copying it into the new version.

## Crash recovery for native branch regeneration

- Every native branch regeneration (including an edit-triggered automatic native regeneration) first appends a log-only `plugin:dsh-chatlike/operation` record to the session log and flushes it through the host before writing the mask carrier. The record holds the target anchors, a snapshot of the exchange at operation start, whether the new question's first reply should be replaced, the old question/reply text, and the old surface nodes being masked.
- The record never enters model context and is not a chat message. It carries a `sessionId`, so an old operation record copied into a forked child session does not recover the parent session's operation there.
- On the first state read or branch action for a session, the plugin reconciles any unsettled native operation while the session is idle:
  - Operation record only, no mask carrier: nothing changed on the surface; settle it as `aborted`.
  - Mask carrier but no temporary native prompt: replay the old target and its then-visible descendant path, restoring the old surface.
  - Temporary native turn completed with one readable body: save a new reply version; edit-triggered automatic regeneration replaces the new question version's initial reply.
  - Temporary native turn stopped, errored, or interrupted: save it as an unfinished reply version while old reply versions and descendant paths remain stored.
  - Temporary native turn completed without a usable body, or native prompt not accepted: roll back to the old path.
  - Exchange records already point at the new answer: clean up only the retired old record and reapply text projections without creating another reply version; when the rollback replay-complete marker is durable, finish migrating/verifying the exchange records and then settle.
- Recovery may open a writable session through `sessionController.resolveAgent`; the `interrupted` turn end and tool error results that DSH synthesizes on read are then persisted. A settlement record must flush successfully; if the flush fails for an operation that changed the surface or exchange records, the plugin appends another pending record for it, branch actions stay refused with `recovery-pending`, and a later successful flush or recovery retires it. The next automatic tree materialization attaches later visible ordinary turns under the recovered path.
- If the temporary turn has not ended, the session is busy, or the state cannot be judged safely, recovery is deferred rather than inserting the temporary turn as a duplicate branch. State materialization is skipped while recovery is pending, and branch actions return `recovery-pending`. Refresh or reopen after the session is idle to retry.
- Rollback replay writes are followed by a `rollback-replay-complete` marker and a durable flush before exchange migration. If the process exits during replay or before the marker is durable, recovery masks the current path after the operation prefix and replays the old path from the original targets; if the marker is durable, it only completes exchange migration and verification. A partial replay prefix is never treated as a successful rollback. If consistency still cannot be reached, the operation stays pending.
- Exchange migration must retire old keys before settlement; a failed old-key delete leaves the operation pending for a later retry. A malformed operation plan with no mask carrier is retired as `aborted`; a malformed plan that already has a mask carrier is kept as `recovery-pending` instead of deleting old branch versions.

## How branch switching reaches the surface

- When state loads and before a branch operation, visible complete turns are reconciled into tree records: old records missing `parentBranch2Id` get it, and legacy unrecorded branchless turns are linked in visible order. This is the migration rule for pre-plugin branchless sessions: their existing sequence becomes a linear parent-child chain. Turns skipped historically because they had no readable final text now receive unfinished versions; if such a turn is inserted in the middle of an existing tree, later turns are reparented below it.
- Selecting or editing a version masks the region from the target prompt to the current surface tail with a path-switch carrier, then **replays the newly selected complete path as real DSH turns**: `turn/start`, steps, `user/message`, `assistant/message`, paired tool calls/results and `turn/end`. The selected version's text, message id, time and token usage are written to those real messages. The replaced target and old descendants remain in the log and tree records but leave the surface.
- A reply version keeps its stable host message id (`branch2.messageId`); replays reuse that id, so like/dislike follows this reply version. Every prompt replay gets a fresh host message id and updates the active Branch 1 and exchange anchor. DSH's conversation reader keys its input-message context by `user/message.data.id`; reusing a prompt id would merge the new user bubble into the old context and hide it. Turn numbers grow as new turns are appended. A reply may be replayed repeatedly, leaving hidden same-id copies in the raw log, but visible user prompts never reuse a host id.
- The active content — text, reasoning, tool calls/results — comes from the complete turn anchored to the selected version. Edits use the selected turn as a template and replace text; native regeneration creates a fresh turn with its own tool side effects, usage and terminal state; switching back uses the original turn where that reply version's stable messageId first appeared, restoring its own reasoning, tool calls/results and prompt content instead of borrowing the most recent other branch's template.
- After upgrading from an older build, state reads compare the currently materialized turns with each version's original-turn template. When an idle current path still contains another branch's reasoning or tool content from the old bug, the plugin automatically replays that path to repair it. A healthy template comparison performs no replay.
- A replayed descendant whose selected version pair is hidden carries its `hiddenPairs` record; the plugin appends a hide projection for the new copy, and the UI still shows the original text with the “Hidden from model” marker.
- Switching between a hidden and an unhidden version at the same turn appends a show or hide projection without deleting the recorded hidden state; switching back restores the previous state.
- Old descendants remain in the log and storage, just off-surface. Switching back replays them again as real turns. Only the selected path enters the model context.

## Standalone conversation export before uninstall (last-resort safety net)

- This triggers only when DSH Plugin Manager removes the plugin (internally `removeBundle`). Plain disable, hot reload, deleting the plugin files directly, or starting DSH with the plugin already absent do not trigger it; per the confirmed design there is no manual export button.
- When the removal operation starts, the plugin waits for the automatic export inside its asynchronous unload cleanup before the removal continues. It scans `dsh_chatlike`'s `exchanges` table for **every Session with Chatlike version history**; unbranched ordinary Sessions are not copied.
- For each versioned Session it enumerates every leaf path of the version tree (choose a question version and answer version at each level until a final reply with no later turns). Every leaf becomes a new ordinary DSH Session in the source Session's workspace, titled “original title · 版本 N”. The number of leaves can be large, and each leaf produces a window.
- The new Session's log is rebuilt from the completed-turn snapshot where that leaf first became the visible current version: only that path's current user/assistant messages, steps and paired tool messages are replayed with fresh message ids, without superseded branches, path-switch carriers, variant/hide records or Chatlike plugin records. The source Session is unchanged.
- If a leaf has no completed snapshot (for example a purely virtual unfinished branch with no readable reply event), it is skipped with a warning. A failed export of one version also logs a warning and continues; the plugin still uninstalls.
- This is a best-effort last resort: if the process dies or DSH exits during the unload export, only some exported Sessions may remain; after uninstall there is no manual entry and no automatic resume.

## Behavior

- **Append-only log**: the active version's text is mainly on the surface as real replayed DSH turns; old surface regions are replaced by path-switch carriers. Hiding uses hide/show message projections; native regeneration uses official surface replacement, the official prompt path, and a new turn, with an operation journal appended before the mask and a settlement appended at the end. Original events are never rewritten. Legacy text-version projections remain installed for records created before this change and for version hiding.
- **Storage**: the `dsh_chatlike` `exchanges` table stores Branch 1/Branch 2, active selections, `parentBranch2Id` (the parent reply version), `hiddenPairs` (which question+answer versions are hidden from the model), and each version's `messageId`, `createdAt`, text, and optional `usage` (a DSH turn token-usage summary). Branch 2 can be marked `unfinished`; when no durable assistant message exists, the answer anchor uses a virtual id and state marks it unfinished. Legacy exchange records remain readable; v3 records with the old boolean `hidden` flag are upgraded on the first operation, migrating the then-selected version pair into a hidden pair record.
- **Hide the replaced suffix before a switch completes**: on a version switch, the client immediately hides the old rows from the target turn to the visible tail while the request is in flight. DSH's live stream can therefore render the replayed copies without flashing duplicates below the old messages. A failed request restores the previous visibility.
- **Idle required**: only ordinary sessions expose these actions. Busy generation, queued input, an open turn, or unfinished compaction refuses branch operations. Queued input means the next-turn queue plus next-step steers with `source.kind = "user"`; passive context injected by DSH (for example permission-change notices) is not generation work. Concurrent branch mutations are refused during native regeneration, switches, and edits.
- **Passive next-step notices no longer wedge busy**: when approval policy changes, DSH uses `agent.inject` to leave a `source.kind = "user-approval"` next-step notice. It does not start a turn. That notice and other non-user next-step context (audited: working-directory, cua-inputs-released, schedule, cordis-host-runner, plan, timeline, job notices, and similar) no longer count as pending input; the session becomes idle immediately after a permission change and branch actions work without restarting DSH. next-turn queue entries that really wake the model (including scheduled work), user steers, goal rounds and subagent delivery still count as busy.
- **Permissions are session-wide, not branch-wide**: DSH's `permission/preset`, `sandbox/mode`, and `approval/policy` state belongs to the whole session. Changing the permission button affects every branch version in that session; switching branches neither reverts it nor needs per-branch changes. Other sessions are unaffected.
- **Version hiding**: `hiddenPairs` applies to the currently selected version pair; restoring updates only that pair. Hiding suppresses model reads without deleting tree records or affecting sibling versions or later branches.
- **Version deletion**: `only` mode removes the current version and, when needed, reattaches later turns to the previous version (merging remaining same-turn versions into the following turn, with the promoted turn inserted at the deleted version's original slot); `subtree` mode removes the current version and its descendant subtree. Both modes preserve sibling versions; after normal cleanup deleted versions cannot be restored by switching.
- **Unfinished versions and automatic tree materialization**: closed turns without a successful readable final reply get unfinished reply versions; when state is read for an idle writable session, the plugin materializes branch records for the current visible complete turns. With no readable reply, the turn-tail fallback offers Regenerate, hide/restore, and delete; user prompt edits remain available through the normal question action.
- **Native-operation crash recovery**: unsettled native operation records are reconciled before the first state materialization or branch action; success, unfinished, and rollback paths preserve old branch versions. While an operation remains unrecovered, neither branch actions nor automatic materialization continue writing.
- **Self-healing old duplicate prompt ids**: when state is read and a visible prompt's host message id is already duplicated in the raw log by an older replay, the plugin re-materializes the earliest such turn and its descendants with fresh ids, restoring user bubbles that DSH had merged away.

## Known limitations

1. **Scope of crash recovery**: native branch regeneration and edit-triggered automatic native regeneration write an operation journal before masking and reconcile it on the next load or branch action; this covers journal-only, mask-only, interrupted/completed/failed temporary turns, edit-triggered replacement, an already-written exchange record, partial rollback replays, and rollback migration. Branch switches, descendant copying, version hide/delete, and direct model regeneration are not covered by this journal; if the process exits during their writes, tree records, surface carriers, hidden-pair records, and projections can still disagree. Branch switching has no transactional rollback: if text projection or branch storage fails after carriers/copies are written, the surface can contain copies without matching tree records. Delete clears branch records only after the delete carrier is written; if that cleanup fails, the plugin can only log it, and residual history may reappear when a parent branch version is switched later. If recovery/replay itself is interrupted, the operation can remain pending (`recovery-pending`); do not continue branch operations in that state. State-triggered recovery has no user confirmation; another tab, direct endpoint, or a future DSH auto-resume can append turns between the idle check and recovery writes, and a rollback may mask those new turns behind the old path.
2. **Migration of legacy branched sessions**: branchless legacy sessions get a linear parent chain in visible order; sessions that already have branch history are attached along the currently visible path to the currently selected versions. Old descendants that were shared historically are not retroactively reassigned to historical sibling branches. Descendants created from this version onward get full ownership.
3. **Switching appends real-turn replays**: every switch, restored path, or remaining rollback path (for example a refused native prompt) replays the selected prompt/reply and its descendants; turn numbers, the log, and the hidden-turn list grow. A reply keeps a stable message id and may have several hidden copies with the same text; prompt replays get fresh ids. Host search, exports, and other raw-log readers may still show old copies or hidden rows; the chat page's left turn navigator stays on DSH's chronological history and only hides turns explicitly removed through Chatlike's delete records. Switching is not compaction. This page blocks its composer during branch operations, but other tabs, clients, or APIs can still send messages; concurrent input can interleave with the replay, so operate from one place at a time.
4. **Replays omit some context**: system/runtime messages, embedded streams, per-attempt and retry details are omitted. Token usage is restored from the version's saved whole-turn DSH summary on its closing answer message. Tool calls/results are replayed in pairs; tools in replayed turns do not re-run. Tools executed by a new native turn are real.
5. **Edited versions use a turn template**: editing a reply replaces one text block in the selected turn's content; editing a question keeps the original question's attachments and copies the current reply. Reasoning, tool calls/results and other structure come from that version's template turn. Native regeneration creates its own complete turn. A text edit is not model output and does not invent new reasoning or tool history.
6. **Native prompts are real user input**: re-submission can trigger auto-title, automation, goal, or other user-message listeners. Current model/tools, approvals, and side effects apply.
7. **Automatic edit-triggered regeneration can fail**: the new question version is still saved, but if the session has no usable model or an existing reply lacks a single usable body text block, automatic regeneration does not start or is refused; old descendants hide, the copied reply remains as fallback, and an error shows. Manual retry is possible.
8. **Hiding is an empty-placeholder projection, not physical deletion**: the model request does not receive the hidden version's readable text, but it still receives placeholder messages containing a zero-width character; tool/system messages become empty user placeholders, so message count and order remain. Hidden state belongs to the selected question+answer version pair; switching versions uses that version's own state. Hidden versions still allow editing the question, editing the reply, and regenerating; the new version is visible by default and the original pair remains hidden. The raw log, search, titles, exports, and other raw-log readers can still expose the original text.
9. **Turns with no readable final text**: turns with no readable final reply (for example tool-only output or only an `assistant/attempt`) become unfinished versions instead of ordinary text replies. They stay in the tree but have no readable reply body; when DSH renders no plugin reply action row, the controls are at the turn tail.
10. **Versions are host messages**: switched, edited, and regenerated versions are rendered by DSH as real messages (including Markdown and the native copy button). The host copies the selected version's real message content.
11. **File-attached prompts have no native stream**: they fall back to direct regeneration. Images are supported and re-normalized/stored. Multiple prompt text blocks are collapsed into one.
12. **Native final answer format**: a successfully completed native turn must end with one usable body text block; completed turns with tool-only, empty, or multi-block final answers still fail and roll back, and completed tool side effects are not undone. Turns stopped or errored during generation take the unfinished-version path instead of this rollback.
13. **Compaction/exotic turns**: compaction, parallel rewrites, forked turns, or other unusual structures are not guaranteed; operations may fail/rollback or leave structures needing manual repair.
14. **Disable/non-Plugin-Manager uninstall**: the message projection definition remains for this process; path-switch carriers, hide/show records, and replayed turns are ordinary session events and remain in the log. Plain disable, hot reload, deleting the plugin files directly, or starting DSH with the plugin already absent do not run the uninstall export; branch controls disappear, but the currently materialized path remains as real messages. Version hiding depends on this plugin's projection, so after a DSH restart without the plugin hidden content is readable again. Do not reload/disable mid-operation; an unsettled native operation journal is recovered only after the plugin is enabled again and the session is loaded.
15. **Old 0.1.x branch sessions**: sessions created as branches by 0.1.x are ordinary sidebar sessions and are neither deleted nor merged; clean them up manually.
16. **No in-page click-through acceptance**: host/client slots, routes, event shapes, real surface validation, and controllers are tested, but this environment has no browser control or screenshots. Real-page switching rendering, hide/delete controls under replies, the hidden marker on user messages, turn-tail fallback controls and the Unfinished marker, preservation-failure notices, disabled states and focus restoration, the delete-mode radio choice, merged version grouping, scrolling, Stop, and descendant copying still need manual verification.
17. **Host action-row and native-rail styling coupling**: keeping the hidden and unfinished markers visible relies on the host action row's CSS structure and the `data-action-ongoing` attribute (version switchers rely on the host action row CSS structure too). Hiding deleted turns from DSH's native rail relies on the turn number in `nav button[data-index]`'s localized `aria-label`; a host change to rail markup or wording may require adaptation.
18. **Keeping later messages merges sibling versions**: in `only` mode, deleting a version that has later messages and whose turn still has sibling versions merges the remaining versions into the promoted following turn, because each reply version can own at most one following turn. The promoted following turn (group) is inserted at the deleted version's original slot: deleting question version 2 leaves the following message at version 2; if only an answer was deleted and its question version survives, the following turn goes directly after that question version. Surviving versions before and after keep their relative order, but levels and version grouping still change; this is not a pure deletion. When the current question version still has other answer versions, the question version is preserved. To avoid the structural merge, use “Delete this message and its dependent messages”, or clear sibling versions first.
19. **Concurrent version switches**: the delete dialog targets the turn that was open when it was opened and does not pin a specific version, while hide/delete requests act on whichever version is current when the server executes them. If another tab, client, or direct endpoint switches versions while the dialog is open or the request is pending, the operation can target the new current version; failed requests do not automatically refresh other clients. Use one client when switching versions, and check the selected version before confirming a delete.
20. **Answer-version switching for unfinished versions**: when the raw turn has no durable final assistant text, the answer-version switcher, hide/delete, and Regenerate controls all live at the turn tail. Error turns with no durable assistant message can still switch among stored answer versions; unfinished versions have no readable reply body. A successful Regenerate restores the normal reply action row.
21. **Previously rolled-back temporary turns are not recovered**: this version changes stop/error handling and native-regeneration failure behavior from this point on. Temporary turns already hidden by an older rollout are not automatically brought back onto the surface; their raw events may remain in the session log, but the current UI will not restore them.
22. **Retrying an unfinished turn requires the native path**: regenerating from a prompt with no readable final reply needs native streaming; file-attached prompts, unsendable content, or a missing `sessionController.prompt` return a specific “native path required” error instead of falling back to direct generation. A failed direct regeneration preserves its partial text or an empty unfinished version.
23. **Stream fragments left only in `assistant/attempt` are not saved as the reply body**: if a stopped/errored turn leaves only an `assistant/attempt` and no durable `assistant/message`, its unfinished version usually has empty reply text; transient reasoning, tool blocks, and host-synthesized partial content from the attempt stream are not stored as durable reply body text. Regeneration creates a new reply version; the old unfinished version keeps its prompt and virtual anchor.
24. **DSH Session auto-resume is not integrated with this recovery**: the current profile does not enable DSH `Session auto-resume`. If enabled later, DSH may restore a session after restart and append a continuation turn before or after this plugin's reconciliation. Their execution order and whether the continuation belongs under the recovered path have not been verified. A DSH auto-resume continuation is a `user/message` with `source.kind = "session-auto-resume"`, not ordinary `user`; the branch tree currently creates branch nodes only for ordinary user prompts, so the continuation is not a version node and a later human prompt does not parent through it. If this plugin rolls back and appends a `turn/end` before auto-resume acts, DSH may also skip the continuation. Do not use DSH auto-resume as a replacement for branch recovery; test the combination first.
25. **Direct model regeneration is outside the crash journal**: when direct generation is used (for example with file-attached prompts), no native session turn is created. If the process exits during it, the old branch tree remains intact, but the attempt and in-memory partial text cannot be recovered and no unfinished version is created; only the native streaming path writes the operation journal.
26. **Crash-phase tests are log-level simulations**: tests construct post-restart logs (operation records, mask carriers, temporary turns, DSH `interrupted` closers, replay prefixes, written exchange records, and failed flush/old-key deletes) and cover each phase; they do not automatically start and kill a real DSH Host process. Real forced-exit durability depends on DSH flush/fsync and the recovery path above.
27. **Uninstall-export trigger and coverage**: export relies on Plugin Manager emitting its remove operation first and Cordis awaiting the asynchronous cleanup during unload. It does not cover plain disable, direct file deletion, removal while DSH is not running, or uninstall after plugin startup failure; there is no manual entry, as confirmed. Export failures do not block uninstall and are not retried after removal; killing the process during cleanup can leave only some exported windows. A purely virtual unfinished branch with no completed snapshot gets no window. Export creates **one Session per leaf path**, so many leaf combinations can create many windows.

## Compatibility and verification

- DSH `0.3.0-rc.3` (desktop profile); plugin version `0.9.8`.
- The implementation depends on internal DSH surfaces: `sessionController.prompt`, surface replacement, `agent.phase` turn sync, message projections, storage domains, plugin log records (`appendPluginRecord`), and the `TurnLocation` slot-owner structure. A DSH upgrade may require changes.
- 131 logic, route, and Client module tests pass; 13 contract checks against the real DSH surface validator and token-meter pass, including the native operation journal record, an unfinished error turn and its replay, the hide/restore projection, subtree delete carriers, branch/native carriers, path switching with descendant copies, rollback, paired-tool replay, and token-usage preservation across a replayed turn. Added tests also cover materialized text/stable reply ids/branch timestamp, fresh ids on prompt replay, self-healing duplicate prompt ids, hiding superseded turns, optimistic suffix hiding during a switch, leaf-version path enumeration, clean standalone snapshot building, removal-trigger detection, a full export simulation, editing/regenerating hidden versions into visible siblings, restoring a version's own reasoning and tool calls instead of another branch's template, state-load repair of a polluted replay, keeping the composer unblocked for native-regeneration steering and queueing, permission notices not wedging busy, slot-preserving merge ordering when keeping later messages after a delete, force-revealing only real visible action-row endpoints after hidden turns are marked, automatically loading through the earliest visible turn on refresh, hiding only explicitly deleted turns from DSH's native left turn rail, and the answer-version switcher at the turn tail for unfinished replies.
- The package registers Host entry `dsh-chatlike` and Client slots for user-actions, assistant-actions, turn-tail, dialog, and hidden rows; confirm their actual active state in Plugin Manager and the Slot inspector after installation.
- Test first in a new, small conversation: stop an ordinary generation and a branch regeneration and confirm the unfinished version remains editable and retryable; force-exit/restart during native regeneration and verify that reopening the session recovers an answer version, an unfinished version, or the old path; then hide one version and switch to sibling versions, restore it, try both delete modes with sibling versions and later messages, and check that earlier turns' descendants hide with the parent version and return with the old version. Do not try this first on an important long conversation, and do not restart/reload/disable the plugin during an operation that you are not prepared to test.
- If controls or copy do not appear, refresh the DSH Web GUI page.
- Replay-writing helpers are adapted from the MIT-licensed `dsh-rerun-turn`; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
