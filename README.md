# Agent UI Vue

[中文版](./README_zh.md)

A high-performance AI Agent chat interface based on Vue 3 + Vite, focusing on multi-modal interaction and ultimate session management experience.

## 🌟 Key Features

- 🚀 **Streaming Response**: Supports real-time streaming output of AI-generated content for a smooth reading experience.
- 🎙️ **Multi-modal Support**: Built-in audio player, video player, and image viewer for comprehensive multimedia interaction.
- 📂 **Session Management**: Complete functions for session creation, switching, deletion, and persistent storage.
- 🌍 **Multi-language Support**: Built-in internationalization support (zh/en) to adapt to global users.
- 🎨 **Modern UI**: Built with Vuetify 3, supporting responsive layout and providing a beautiful, easy-to-use interface.
- ⚙️ **Flexible Configuration**: Supports Mode Selection (ModeSelector) and Entity Selection (EntitySelector) to meet diverse Agent configuration needs.

## 🛠️ Tech Stack

- **Framework**: [Vue 3](https://vuejs.org/) (Composition API)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **State Management**: [Pinia](https://pinia.vuejs.org/) + [persistedstate](https://prazdevs.github.io/pinia-plugin-persistedstate/)
- **UI Component Library**: [Vuetify 3](https://vuetifyjs.com/)
- **Internationalization**: [vue-i18n](https://vue-i18n.intlify.dev/)
- **Markdown Rendering**: [Marked](https://marked.js.org/) + [Highlight.js](https://highlightjs.org/)
- **Utility Libraries**: [VueUse](https://vueuse.org/), [date-fns](https://date-fns.org/)
- **Programming Language**: [TypeScript](https://www.typescriptlang.org/)

## 📂 Project Structure

```text
src/
├── api/            # API calls and backend communication logic
├── assets/         # Static assets and global styles
├── components/     # Component library
│   ├── chat/       # Chat-related core components
│   ├── sidebar/    # Sidebar and session management components
│   ├── common/     # Common base components
│   └── ui/         # Basic atomic UI components
├── composables/    # Common composable functions
├── hooks/          # Business logic hooks (stream processing, loaders, etc.)
├── locales/        # I18n language packs
├── stores/         # Pinia state management
├── views/          # Page views
└── App.vue         # Root component
```

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (v9+ recommended)

### Installation and Running

1. **Clone the project**
   ```bash
   git clone <repository-url>
   cd agent-ui-vue
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Start development server**
   ```bash
   pnpm dev
   ```

4. **Build for production**
   ```bash
   pnpm build
   ```

## 📜 Common Commands

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start development server |
| `pnpm build` | Build project for production |
| `pnpm lint` | Lint and fix code style |
| `pnpm format` | Format code with Prettier |
| `pnpm typecheck` | Run TypeScript type check |

## 📄 License

This project is licensed under the MIT License.
