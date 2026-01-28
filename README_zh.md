# Agent UI Vue

[English](./README.md)

一个基于 Vue 3 + Vite 的高性能 AI Agent 聊天界面，专注于多模态交互与极致的会话管理体验。

## 🌟 核心特性

- 🚀 **流式响应**: 支持 AI 生成内容的实时流式输出，提供丝滑的阅读体验。
- 🎙️ **多模态支持**: 内置音频播放器、视频播放器及图片查看器，全方位支持多媒体交互。
- 📂 **会话管理**: 完善的会话创建、切换、删除及持久化存储功能。
- 🌍 **多语言支持**: 内置中英文（zh/en）国际化支持，适配全球用户。
- 🎨 **现代化 UI**: 基于 Vuetify 3 构建，支持响应式布局，提供美观且易用的交互界面。
- ⚙️ **灵活配置**: 支持模式选择（ModeSelector）与实体选择（EntitySelector），满足多样化 Agent 配置需求。

## 🛠️ 技术栈

- **框架**: [Vue 3](https://vuejs.org/) (Composition API)
- **构建工具**: [Vite](https://vitejs.dev/)
- **状态管理**: [Pinia](https://pinia.vuejs.org/) + [persistedstate](https://prazdevs.github.io/pinia-plugin-persistedstate/)
- **UI 组件库**: [Vuetify 3](https://vuetifyjs.com/)
- **国际化**: [vue-i18n](https://vue-i18n.intlify.dev/)
- **Markdown 渲染**: [Marked](https://marked.js.org/) + [Highlight.js](https://highlightjs.org/)
- **工具库**: [VueUse](https://vueuse.org/), [date-fns](https://date-fns.org/)
- **编程语言**: [TypeScript](https://www.typescriptlang.org/)

## 📂 项目结构

```text
src/
├── api/            # API 调用及后端通信逻辑
├── assets/         # 静态资源及全局样式
├── components/     # 组件库
│   ├── chat/       # 聊天相关核心组件
│   ├── sidebar/    # 侧边栏及会话管理组件
│   ├── common/     # 通用基础组件
│   └── ui/         # 基础原子 UI 组件
├── composables/    # 通用组合式函数
├── hooks/          # 业务逻辑钩子（流处理、加载器等）
├── locales/        # 国际化语言包
├── stores/         # Pinia 状态管理
├── views/          # 页面视图
└── App.vue         # 根组件
```

## 🚀 快速开始

### 前置条件

- [Node.js](https://nodejs.org/) (建议 v18+)
- [pnpm](https://pnpm.io/) (建议 v9+)

### 安装与运行

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd agent-ui-vue
   ```

2. **安装依赖**
   ```bash
   pnpm install
   ```

3. **启动开发服务器**
   ```bash
   pnpm dev
   ```

4. **构建生产版本**
   ```bash
   pnpm build
   ```

## 📜 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 项目打包编译 |
| `pnpm lint` | 代码风格检查与修复 |
| `pnpm format` | 代码格式化 (Prettier) |
| `pnpm typecheck` | TypeScript 类型检查 |

## 📄 开源协议

本项目遵循 MIT 协议。
