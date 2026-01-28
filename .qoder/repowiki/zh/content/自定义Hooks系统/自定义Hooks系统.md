# 自定义Hooks系统

<cite>
**本文引用的文件**
- [useChatActions.ts](file://src/hooks/useChatActions.ts)
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts)
- [useAnimation.ts](file://src/composables/useAnimation.ts)
- [useQueryParams.ts](file://src/composables/useQueryParams.ts)
- [types/index.ts](file://src/types/index.ts)
- [stores/index.ts](file://src/stores/index.ts)
- [layouts/MainLayout.vue](file://src/layouts/MainLayout.vue)
- [components/sidebar/Sidebar.vue](file://src/components/sidebar/Sidebar.vue)
- [components/chat/ChatArea.vue](file://src/components/chat/ChatArea.vue)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录：开发与测试指南](#附录开发与测试指南)

## 简介
本文件系统性梳理 Agent UI Vue 的自定义 Hooks 体系，重点覆盖以下方面：
- 核心 Hook 设计理念与实现细节：useChatActions、useAIResponseStream、useSessionLoader
- 组合式 API 使用模式、响应式数据处理与副作用管理
- 通用 Hook：useAnimation（动画）、useQueryParams（路由参数状态）
- Hook 在组件中的典型用法、最佳实践、性能优化建议
- 自定义 Hook 开发指南、测试策略与扩展方法

## 项目结构
该系统围绕“聊天交互”“会话加载”“流式响应”“查询参数同步”“动画控制”五大维度构建，通过 Pinia Store 提供全局状态，Vue Router 提供 URL 同步能力，API 层负责与后端交互。

```mermaid
graph TB
subgraph "布局层"
ML["MainLayout.vue"]
SA["Sidebar.vue"]
CA["ChatArea.vue"]
end
subgraph "Hook 层"
H1["useChatActions.ts"]
H2["useAIResponseStream.ts"]
H3["useSessionLoader.ts"]
H4["useAIStreamHandler.ts"]
C1["useAnimation.ts"]
C2["useQueryParams.ts"]
end
subgraph "状态层"
S["stores/index.ts"]
end
subgraph "类型层"
T["types/index.ts"]
end
ML --> SA
ML --> CA
SA --> H1
SA --> C2
CA --> H4
CA --> H2
H1 --> S
H2 --> S
H3 --> S
H4 --> S
H1 --> T
H2 --> T
H3 --> T
H4 --> T
C1 --> S
C2 --> S
```

图表来源
- [MainLayout.vue](file://src/layouts/MainLayout.vue#L1-L87)
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L1-L302)
- [ChatArea.vue](file://src/components/chat/ChatArea.vue#L1-L19)
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L1-L169)
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L1-L181)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L1-L178)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L1-L193)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L1-L222)
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L1-L95)
- [stores/index.ts](file://src/stores/index.ts#L1-L252)
- [types/index.ts](file://src/types/index.ts#L1-L266)

章节来源
- [MainLayout.vue](file://src/layouts/MainLayout.vue#L1-L87)
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L1-L302)
- [ChatArea.vue](file://src/components/chat/ChatArea.vue#L1-L19)

## 核心组件
- useChatActions：封装聊天初始化、实体选择、消息增删、输入聚焦等动作，统一与 Store 交互，简化 UI 组件逻辑。
- useAIResponseStream：封装流式响应解析与分块回调，兼容新旧事件格式，支持错误与完成回调。
- useSessionLoader：封装会话列表与单次会话加载、删除操作，统一消息结构转换与异常处理。
- useAIStreamHandler：封装基于 SSE 的流式处理，维护用户/助手消息、会话 ID、工具调用与多媒体字段更新。
- useAnimation：提供 Web Animations API 封装，暴露统一的动画状态与多种预设动画函数。
- useQueryParams：提供查询参数的读取、写入、解析与双向绑定，实现 URL 与组件状态的同步。

章节来源
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L1-L169)
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L1-L181)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L1-L178)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L1-L193)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L1-L222)
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L1-L95)

## 架构总览
下图展示从布局到 Hook 再到 Store 的调用链路与数据流向。

```mermaid
sequenceDiagram
participant L as "MainLayout.vue"
participant SB as "Sidebar.vue"
participant CH as "useChatActions"
participant SL as "useSessionLoader"
participant SH as "useAIStreamHandler"
participant RS as "useAIResponseStream"
participant ST as "Pinia Store"
participant API as "后端API"
L->>SB : 渲染侧边栏
SB->>CH : initialize()/focusChatInput()
CH->>ST : 更新配置/实体/状态
CH->>API : 获取状态/Agents/Teams
API-->>CH : 返回状态/列表
CH->>ST : 设置 agents/teams/模式
SB->>SL : getSessions()/getSession()
SL->>API : 查询会话/消息
API-->>SL : 返回会话数据
SL->>ST : 转换并设置消息
SB->>SH : 触发流式请求
SH->>API : 发送消息并接收SSE
API-->>SH : 流式事件/内容
SH->>ST : 追加消息/更新会话
SB->>RS : streamResponse(可选)
RS->>API : Fetch流式数据
API-->>RS : 分块数据
RS->>ST : 回调onChunk/onComplete/onError
```

图表来源
- [MainLayout.vue](file://src/layouts/MainLayout.vue#L1-L87)
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L1-L302)
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L1-L169)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L1-L178)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L1-L193)
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L1-L181)
- [stores/index.ts](file://src/stores/index.ts#L1-L252)

## 详细组件分析

### useChatActions：聊天动作与初始化
- 设计目标
  - 将“端点健康检查、实体列表获取、默认实体选择、消息管理、输入聚焦”等复杂流程封装为一组可复用的动作。
  - 通过 Store 统一管理全局状态，避免在组件中分散处理。
- 关键行为
  - 初始化：检查端点状态，拉取 Agents/Teams，根据当前模式与可用实体自动选择默认实体，并设置模型与模式。
  - 消息管理：添加消息时生成唯一 ID；清空聊天时重置会话 ID 并清空消息。
  - 输入聚焦：延迟与帧调度确保 DOM 已渲染后再聚焦。
- 响应式与副作用
  - 通过 Store 的响应式状态驱动 UI 更新；异步操作包裹 try/catch/finaly，保证状态一致性。
- 典型使用
  - 在侧边栏挂载时调用 initialize；点击“新建对话”时调用 clearChat 与 focusChatInput。

```mermaid
flowchart TD
Start(["initialize 入口"]) --> CheckEndpoint["检查端点状态"]
CheckEndpoint --> StatusOK{"状态为 200?"}
StatusOK -- 否 --> SetInactive["设置端点不可用<br/>重置模式/实体"] --> End
StatusOK -- 是 --> LoadLists["并发加载 Agents/Teams"]
LoadLists --> HasEntities{"存在可用实体?"}
HasEntities -- 否 --> Fallback["回退到可用实体或清空"] --> SetState["设置 teams/agents/模式/实体"] --> End
HasEntities -- 是 --> SelectMode["按当前模式选择实体"] --> SetState --> End
End(["返回 agents/teams"])
```

图表来源
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L61-L158)
- [stores/index.ts](file://src/stores/index.ts#L17-L237)

章节来源
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L1-L169)
- [stores/index.ts](file://src/stores/index.ts#L1-L252)

### useAIResponseStream：流式响应解析与分块回调
- 设计目标
  - 抽象流式数据读取与解析，兼容新旧事件格式，提供 onChunk/onError/onComplete 钩子。
- 关键行为
  - 解析缓冲区：逐段提取 JSON 片段，支持字符串与对象两种数据形态。
  - 格式兼容：将新格式转换为旧格式，统一事件处理。
  - 错误处理：优先解析后端错误 detail，兜底为通用错误文本。
- 性能与健壮性
  - 使用 TextDecoder 流式解码，避免一次性解析大块数据。
  - 递归读取 Reader，直到 done，确保完整消费。
- 典型使用
  - 作为独立 Hook，在需要直接发起流式请求时使用；与 useAIStreamHandler 协作时，后者负责 SSE，前者用于通用 Fetch 场景。

```mermaid
flowchart TD
Enter(["streamResponse 入口"]) --> Fetch["发起 fetch 请求"]
Fetch --> Ok{"response.ok?"}
Ok -- 否 --> ParseErr["解析错误详情"] --> OnError["触发 onError"] --> End
Ok -- 是 --> GetReader["获取 Reader 与 TextDecoder"]
GetReader --> Loop["循环读取流"]
Loop --> Decode["解码片段并拼接到缓冲区"]
Decode --> Parse["parseBuffer 提取 JSON 片段"]
Parse --> Dispatch["onChunk 分发事件"]
Dispatch --> Loop
Loop --> Done{"done?"}
Done -- 是 --> Flush["清空缓冲区并触发 onComplete"] --> End
Done -- 否 --> Loop
```

图表来源
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L112-L179)

章节来源
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L1-L181)

### useSessionLoader：会话加载与删除
- 设计目标
  - 统一封装会话列表与单次会话加载，处理消息结构转换与异常。
- 关键行为
  - 列表加载：根据实体类型与 ID 拉取会话，映射为内部 SessionEntry 结构。
  - 单次加载：将后端 ChatEntry 转换为 ChatMessage 数组，处理多模态字段与工具调用。
  - 删除会话：区分 agent/team 的删除接口，返回布尔结果。
- 数据转换
  - 将后端 message/response 字段映射为前端 ChatMessage，处理 content 类型差异与时间戳转换。
- 典型使用
  - 在侧边栏 Sessions 中调用 getSessions；在会话切换时调用 getSession。

```mermaid
flowchart TD
Start(["getSession 入口"]) --> Validate["校验端点/实体/会话ID/dbId"]
Validate --> CallAPI["调用 getSessionAPI"]
CallAPI --> RespOK{"响应有效且为数组?"}
RespOK -- 否 --> LogErr["记录错误并返回 null"] --> End
RespOK -- 是 --> MapMsgs["映射 ChatEntry -> ChatMessage"]
MapMsgs --> Normalize["规范化 content/时间戳/多媒体字段"]
Normalize --> SetStore["store.setMessages"] --> Return(["返回消息数组"]) --> End
```

图表来源
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L49-L144)
- [types/index.ts](file://src/types/index.ts#L176-L235)

章节来源
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L1-L178)
- [types/index.ts](file://src/types/index.ts#L1-L266)

### useAIStreamHandler：SSE 流式处理
- 设计目标
  - 封装基于 SSE 的流式响应处理，维护用户/助手消息、会话 ID、工具调用与多媒体字段。
- 关键行为
  - 用户消息：发送前先插入一条用户消息占位。
  - 助手消息：插入一条空的助手消息，后续增量追加内容。
  - 会话管理：首次事件携带 session_id 时创建会话并更新 Store。
  - 完成判断：监听 RunCompleted/TeamRunCompleted 事件结束流。
- 错误处理
  - 解析 HTTP 错误体，设置 streamingError 标记并抛出错误。
- 典型使用
  - 在 ChatInput 提交消息时调用 handleStreamResponse。

```mermaid
sequenceDiagram
participant UI as "ChatInput"
participant H as "useAIStreamHandler"
participant API as "后端SSE"
participant ST as "Store"
UI->>H : handleStreamResponse(消息)
H->>ST : 插入用户消息
H->>ST : 插入助手消息
H->>API : 发起 runAgent/runTeam 请求
API-->>H : data : JSON片段
H->>ST : 追加内容/更新extra_data/images等
API-->>H : 事件 : RunCompleted
H->>ST : 设置 isStreaming=false
H-->>UI : 完成
```

图表来源
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L9-L189)

章节来源
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L1-L193)

### useAnimation：动画控制
- 设计目标
  - 通过 Web Animations API 提供统一的动画状态与多种预设动画（淡入淡出、滑入、缩放、旋转、进入/离开）。
- 关键行为
  - animate：通用动画封装，返回 Promise，完成时更新 isAnimating。
  - 预设：useFade/useSlide/useScale/useRotate/useTransition 提供常用动效。
- 典型使用
  - 在消息出现/消失、侧边栏展开/收起、按钮反馈时使用。

```mermaid
classDiagram
class useAnimation {
+isAnimating : Ref<boolean>
+animate(element, keyframes, options) Promise<void>
}
class useFade {
+fadeIn(element) Promise<void>
+fadeOut(element) Promise<void>
}
class useSlide {
+slideInFromLeft(element) Promise<void>
+slideInFromRight(element) Promise<void>
+slideInFromTop(element) Promise<void>
+slideInFromBottom(element) Promise<void>
}
class useScale {
+scaleIn(element) Promise<void>
+scaleOut(element) Promise<void>
+pulse(element) Promise<void>
}
class useRotate {
+rotate(element, degrees) Promise<void>
}
class useTransition {
+onEnter(element, done) void
+onLeave(element, done) void
}
useAnimation <.. useFade
useAnimation <.. useSlide
useAnimation <.. useScale
useAnimation <.. useRotate
useAnimation <.. useTransition
```

图表来源
- [useAnimation.ts](file://src/composables/useAnimation.ts#L9-L35)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L37-L68)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L70-L127)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L129-L174)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L176-L194)
- [useAnimation.ts](file://src/composables/useAnimation.ts#L196-L222)

章节来源
- [useAnimation.ts](file://src/composables/useAnimation.ts#L1-L222)

### useQueryParams：查询参数状态同步
- 设计目标
  - 提供查询参数的读取、写入、解析与双向绑定，实现 URL 与组件状态的同步。
- 关键行为
  - getQueryParam/setQueryParam：读取/写入单个参数，支持 push/replace 历史策略。
  - parseQueryParam：将路由参数解析为指定类型并返回 Ref。
  - useQueryState：返回 [computedValue, setValue]，内部同时维护内部值与计算值，监听路由变化并同步。
- 典型使用
  - 在 MainLayout 中同步 session 参数；在 Sidebar 中同步 agent/team 参数。

```mermaid
flowchart TD
Init(["useQueryState(key)"]) --> Watch["监听 route.query[key] 变化"]
Watch --> Parse["解析为指定类型/默认值"]
Parse --> SetVals["更新 internalValue/computedValue"]
SetVals --> Bind["setValue 写入 query 并同步 internalValue"]
Bind --> Watch
```

图表来源
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L45-L86)

章节来源
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L1-L95)
- [MainLayout.vue](file://src/layouts/MainLayout.vue#L29-L50)
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L105-L200)

## 依赖关系分析
- 组件与 Hook
  - Sidebar 依赖 useChatActions 与 useQueryParams；ChatArea 依赖 useAIStreamHandler 与 useAIResponseStream。
- Hook 与 Store
  - useChatActions/useSessionLoader/useAIStreamHandler 均依赖 Pinia Store，集中管理全局状态。
- Hook 与类型
  - 所有 Hook 使用 types/index.ts 中的类型定义，确保数据结构一致。
- Hook 与路由
  - useQueryParams 依赖 vue-router，实现 URL 与状态的双向绑定。

```mermaid
graph LR
SB["Sidebar.vue"] --> H1["useChatActions"]
SB --> C2["useQueryParams"]
CA["ChatArea.vue"] --> H4["useAIStreamHandler"]
CA --> H2["useAIResponseStream"]
H1 --> S["Pinia Store"]
H2 --> S
H3["useSessionLoader"] --> S
H4 --> S
H1 --> T["types/index.ts"]
H2 --> T
H3 --> T
H4 --> T
C2 --> R["vue-router"]
```

图表来源
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L95-L119)
- [ChatArea.vue](file://src/components/chat/ChatArea.vue#L1-L19)
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L1-L169)
- [useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L1-L181)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L1-L178)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L1-L193)
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L1-L95)
- [stores/index.ts](file://src/stores/index.ts#L1-L252)
- [types/index.ts](file://src/types/index.ts#L1-L266)

章节来源
- [Sidebar.vue](file://src/components/sidebar/Sidebar.vue#L1-L302)
- [ChatArea.vue](file://src/components/chat/ChatArea.vue#L1-L19)
- [stores/index.ts](file://src/stores/index.ts#L1-L252)
- [types/index.ts](file://src/types/index.ts#L1-L266)

## 性能考量
- 流式解析
  - useAIResponseStream 与 useAIStreamHandler 均采用流式读取，避免一次性解析大块数据，降低内存峰值。
- 异步并发
  - useChatActions 在端点健康检查成功后并发获取 Agents/Teams，缩短初始化时间。
- 状态最小化
  - Store 中仅保存必要字段，避免冗余响应数据驻留内存。
- 动画与渲染
  - useAnimation 使用 Web Animations API，由浏览器合成器优化，减少主线程压力。
- URL 同步
  - useQueryParams 支持 push/replace，合理选择历史策略以平衡用户体验与性能。

## 故障排查指南
- 端点不可用
  - 现象：初始化失败、端点状态显示断开。
  - 排查：检查端点 URL 与认证令牌；确认网络连通性；查看 Store 中 endpoint.status 与 isEndpointActive。
- 流式响应异常
  - 现象：助手消息不更新、isStreaming 持续为 true。
  - 排查：检查后端 SSE 是否正常；确认事件类型是否包含 RunCompleted；查看 Store 中 streamingError 与 messages 最后一条内容。
- 会话加载失败
  - 现象：会话列表为空或报错。
  - 排查：确认 dbId、entityType、entityId 是否正确；检查 API 返回结构与 ChatEntry 映射逻辑。
- 查询参数不同步
  - 现象：URL 未更新或状态未联动。
  - 排查：确认 useQueryState 的 defaultValue 与 history 策略；检查路由守卫与 watch 逻辑。

章节来源
- [useChatActions.ts](file://src/hooks/useChatActions.ts#L146-L158)
- [useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L51-L75)
- [useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L41-L47)
- [useQueryParams.ts](file://src/composables/useQueryParams.ts#L75-L80)

## 结论
本系统的自定义 Hooks 通过清晰的职责划分与统一的状态管理，实现了“聊天初始化、流式响应、会话加载、URL 同步、动画控制”的高内聚低耦合设计。结合 Pinia Store 与 Vue Router，既保证了开发效率，也兼顾了可维护性与性能。建议在新增功能时遵循现有模式：将副作用封装进 Hook，将状态收敛至 Store，将 UI 逻辑保持简洁。

## 附录：开发与测试指南

### 自定义 Hook 开发指南
- 设计原则
  - 单一职责：每个 Hook 负责一类业务或交互。
  - 副作用隔离：将网络、DOM、定时器等副作用封装在 Hook 内部。
  - 类型安全：严格使用 types/index.ts 中的类型定义。
  - 可测试性：尽量将外部依赖（API、Router、Store）抽象为可注入的参数或依赖注入容器。
- 结构建议
  - 返回值：优先返回函数集合与只读状态；避免直接修改外部状态。
  - 错误处理：提供 onError/onComplete 回调或抛出错误，便于上层捕获。
  - 性能：对高频操作进行节流/防抖；对大对象进行浅拷贝或惰性处理。
- 示例路径
  - 参考：[useChatActions.ts](file://src/hooks/useChatActions.ts#L6-L169)
  - 参考：[useAIResponseStream.ts](file://src/hooks/useAIResponseStream.ts#L112-L179)
  - 参考：[useSessionLoader.ts](file://src/hooks/useSessionLoader.ts#L12-L177)
  - 参考：[useAIStreamHandler.ts](file://src/hooks/useAIStreamHandler.ts#L6-L192)
  - 参考：[useAnimation.ts](file://src/composables/useAnimation.ts#L9-L35)
  - 参考：[useQueryParams.ts](file://src/composables/useQueryParams.ts#L4-L94)

### 测试策略
- 单元测试
  - 对纯函数与无副作用逻辑进行单元测试（如 parseBuffer、格式转换）。
  - 使用 Mock Store 与 Mock Router，验证 Hook 行为与状态变更。
- 集成测试
  - 模拟 API 返回，验证 Hook 与 Store 的协作；覆盖错误分支与边界条件。
- E2E 测试
  - 在真实浏览器中验证 URL 同步、动画效果、流式响应的端到端体验。

### 扩展方法
- 新增 Hook
  - 在 src/hooks 或 src/composables 下新增文件，遵循现有命名与导出规范。
  - 通过 Store 与 Router 注入依赖，避免硬编码。
- 与现有 Hook 协作
  - useAIStreamHandler 与 useAIResponseStream 可分别用于 SSE 与通用 Fetch 场景，按需组合使用。
  - useQueryParams 与 useAnimation 可在任意组件中复用，提升一致性与可维护性。