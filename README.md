# 🌸 Mashiro-Workspace

<p align="center">
  <strong>以本地工作为核心、采用 IDE 交互体验的模块化桌面工作空间</strong><br />
  基于 Tauri 2、React 19、TypeScript、Vite 与 Rust 构建
</p>

<p align="center">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="Rust" src="https://img.shields.io/badge/Rust-stable-000000?logo=rust&logoColor=white" />
  <img alt="License: GPL v3" src="https://img.shields.io/badge/License-GPLv3-blue.svg" />
</p>

---

## ✨ 项目简介

Mashiro-Workspace 是一个本地优先的桌面工作空间，目标是把文档、项目、敏感信息管理和可视化操作工具收进一个统一的 IDE 式界面中。

它当前不是完整的 IDE，也不是网站式管理后台：

- 界面骨架参考 JetBrains 桌面 IDE：启动画面 → Welcome 项目入口 → Workbench 工作台。
- 文档、最近项目与设置都留在本机，不依赖云服务。
- 已实现的功能和仍处于规划中的模块在界面与文档中明确区分，不提供点击后没有下文的假入口。

当前版本为 **0.1.0**。Welcome、Workbench、Markdown、Settings 已经可用；原生文件树、Vault、可视化画布和插件平台仍在路线图中。

## 🧩 功能模块

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| 启动画面 | 已实现 | 前端加载期间的启动画面，完成后直接进入 Welcome |
| Welcome | 已实现 | 最近项目、项目搜索、打开文件夹、Markdown 与 Settings 快捷入口 |
| Workbench | 已实现 | 标题栏、Activity Bar、可折叠工作区侧栏、标签页、状态栏 |
| Markdown | 已实现 | 新建、编辑、预览、重命名、删除、搜索、导入、导出与本地持久化 |
| Settings | 已实现 | Comfortable / Compact 界面密度，Markdown 编辑区字号与行距 |
| Projects | 开发中 | 最近项目记录可用；真实目录路径与文件树尚未接入 |
| Vault | 规划中 | 加密本地存储、密钥管理与恢复流程尚未实现 |
| Visual Workspace | 规划中 | React Flow 画布与领域操作尚未接入 |
| Plugins | 仅预留 | 目前只有 `plugins/README.md` 与设计说明，没有插件运行时 |

## 🎨 设计方向

- **桌面 IDE，而非网页后台：** 深色主题、紧凑的层级、清晰的面板边界和稳定的键盘焦点。
- **Welcome 是工作入口：** 展示最近项目、搜索、打开文件夹和可用快捷入口，不使用营销式 Hero 或宣传卡片。
- **启动过程诚实：** `index.html` 中的内联启动画面只在前端包真正加载时显示，不人为延长等待时间，也不伪造复杂进度。
- **界面字号随窗口变化：** 界面以 `rem` 为基准，根字号通过 `clamp()` 随窗口连续变化；侧栏、标签页、状态栏、按钮、图标和间距一起缩放。
- **编辑区字号独立：** Markdown 编辑器和预览的字号（12–24 px）与行距（1.4–2.2）在 Settings 中单独调整，不随窗口缩放。
- **界面与编辑器分工：** 控制界面使用系统 UI 字体（Windows 下优先 `Segoe UI Variable Text` / `Segoe UI`），Markdown 编辑区、预览和代码使用 `JetBrains Mono → Cascadia Code → Cascadia Mono → Consolas`。
- **宽窗口更舒展，窄窗口先收起辅助面板：** 工作区侧栏在较窄窗口自动折叠，可通过标题栏按钮重新打开。
- **不伪造状态：** 未实现的模块显示“Planned / In development”，已知限制在界面和本文档中如实说明。

## 🚧 当前版本：`0.1.0`

### 🛠️ 最近一轮更新

- **响应式界面排版：** 重写界面样式，使用一套基于 `rem` 的响应式尺度；窗口根字号随尺寸增大，编辑器字号通过独立设置控制。新增的编辑区字号和行距设置不会影响侧栏、标签页或状态栏。
- **Welcome 重写：** 移除营销式 Hero，改为类似 IDE 的项目启动页：左侧分类导航、项目搜索、最近项目列表、最近使用时间、移除最近项目，以及打开文件夹和 Markdown 快捷入口。
- **Workbench 重写：** 重新组织标题栏、Activity Bar、可折叠的工作区侧栏、标签页和底部状态栏；移除了点击后没有实际作用的控件，并修复了页面内容高度与小窗口溢出问题。
- **Settings 扩展：** 保留并持久化 Comfortable / Compact 界面密度，同时增加 Markdown 编辑区字号与行距设置和实时预览。
- **启动流程：** 启动画面移入 `index.html` 的关键 CSS 与首屏标记中，只在真实加载期间显示；读取本地状态后直接渲染界面，不再保留固定的 900 ms 等待。
- **Markdown 模块重构：** 保留原有文档功能，拆出预览渲染组件，整理状态与导入错误处理，并统一使用新的界面组件与样式。

### 📦 已实现能力

- Markdown 文档：新建、编辑、预览、重命名、搜索、删除、导入 `.md`、导出 `.md`
- 最近项目：记录文件夹显示名称、打开时间，支持搜索、移除和重新打开
- 设置：界面密度、Markdown 字号、Markdown 行距，全部写入本机 WebView 存储
- 响应式工作台：标题栏/侧栏/标签页/状态栏随窗口尺寸缩放，窄窗口自动收起工作区侧栏
- 启动画面：品牌图标、应用名称与加载状态
- 本地优先：运行时不发起网络请求，不依赖账号或远程服务

## 🛠️ 技术栈

| 分类 | 技术 |
| --- | --- |
| 桌面外壳 | Tauri 2 |
| 界面 | React 19、TypeScript 6 |
| 构建 | Vite 8 |
| 原生层 | Rust |
| 样式 | 原生 CSS 变量 + 响应式 `clamp()` / `rem` |
| 状态 | React 本地状态 + 轻量本地存储 Hook |
| 文档存储 | WebView `localStorage`（当前原型阶段） |
| 规划中的存储 | 原生文件系统、SQLite |
| 规划中的画布 | React Flow（`@xyflow/react`） |

## 🚀 本地开发

### 1. 准备环境

| 项目 | 要求 |
| --- | --- |
| 操作系统 | Windows 10 / 11 x64（当前主要验证平台） |
| Node.js | LTS（本机验证使用 Node 24.x） |
| Rust | stable（包含 `rustfmt` 与 `clippy`） |
| 构建工具 | Microsoft C++ Build Tools（MSVC）与 Windows SDK |
| WebView2 | Microsoft Edge WebView2 Runtime |

### 2. 克隆仓库并安装依赖

```powershell
git clone https://github.com/AllenShiina-Mashiiro/Mashiro-Workspace.git
cd Mashiro-Workspace
npm install
```

### 3. 启动开发

只启动前端开发服务器：

```powershell
npm run dev
```

启动完整 Tauri 桌面应用（推荐）：

```powershell
npm run tauri dev
```

### 4. 构建

构建前端并进行 TypeScript 类型检查：

```powershell
npm run build
```

构建 Windows 安装包：

```powershell
npm run tauri build
```

前端产物位于 `dist/`，Tauri 安装包位于 `src-tauri/target/release/bundle/`。

## 🧭 使用流程

1. 启动应用，前端包加载期间显示 Mashiro Workspace 启动画面。
2. 进入 Welcome：搜索、打开或移除最近项目，或直接进入 Markdown / Settings。
3. 打开一个文件夹后进入 Workbench；也可以从 Welcome 直接打开 Markdown。
4. 在 Activity Bar、模块侧栏或标签页之间切换 Overview、Markdown、Projects、Vault 与 Settings。
5. 在 Settings 中调整界面密度，以及编辑区字号和行距。

## 🗂️ 项目结构

```text
src/
  App.tsx                    应用级状态：Welcome / Workbench、最近项目、设置
  main.tsx                   应用入口
  types.ts                   共享类型与模块标签
  components/
    BrandMark.tsx            应用品牌标记
    Icon.tsx                 内联 SVG 图标
    WelcomeScreen.tsx        IDE 风格项目启动页
    Workbench.tsx            标题栏、Activity Bar、侧栏、标签页、状态栏
    OverviewPage.tsx         工作区概览
    ModulePage.tsx           规划中/开发中模块的占位页
    SettingsPage.tsx         界面密度、编辑区排版与存储说明
    MarkdownWorkspace.tsx    Markdown 文档管理
    MarkdownPreview.tsx      Markdown 预览渲染
    MarkdownWorkspace.css    Markdown 模块样式
  lib/
    storage.ts               localStorage 读写与持久化 Hook
    preferences.ts           设置默认值、范围与校验
    format.ts                相对时间格式化
    id.ts                    ID 生成
  styles/
    tokens.css               设计令牌与响应式字号
    app.css                  Welcome、Workbench、Settings 与通用样式
src-tauri/
  tauri.conf.json            Tauri 窗口与构建配置
  src/                       Rust 入口
index.html                   启动画面与 HTML 入口
plugins/README.md            预留的插件平台说明
```

## 🧪 检查与构建

当前仓库没有自动化测试套件与 CI；已有的验证方式是：

```powershell
npm run build
```

该命令会先执行 `tsc` 类型检查，再执行 Vite 生产构建。

本次界面重构还使用无头 Chrome 在多个窗口尺寸下做了渲染检查：

| 窗口尺寸 | 界面根字号（Comfortable） | 界面根字号（Compact） |
| --- | --- | --- |
| 1440 × 900 | 17 px | 16 px |
| 1920 × 1080 | 约 18 px | 约 17 px |
| 2560 × 1440 | 约 20 px | 约 19 px |

Markdown 编辑区在以上尺寸下保持设置中的独立字号与行距，不随窗口变化。

## 📝 兼容性与已知限制

- 当前主要面向 Windows 10 / 11 x64；需要 WebView2 运行时。
- “Open Folder”使用浏览器文件夹选择器，只记录所选文件夹的显示名称；无法获得可靠的绝对路径，也不会枚举或读写文件夹中的真实文件。
- 最近项目、Markdown 文档和设置保存在 WebView 的 `localStorage` 中，清理 WebView 数据会丢失内容；它们不是 SQLite 或原生文件存储。
- Projects 页面仍是开发中的占位页；“真实文件树”需要 Tauri Dialog / Filesystem 能力与项目模型，尚未实现。
- Vault 尚未实现，应用不会存储真实密码或密钥；在这些能力完成前，请勿把敏感信息写入 Markdown。
- Visual Workspace、React Flow 画布与插件平台仍未实现；`plugins/` 目前只有文档和规范预留。
- 界面面板可以折叠（工作区侧栏），但还没有拖拽调整面板宽度的能力。
- 没有自动化测试与 GitHub Actions CI；`npm run build` 通过只能说明类型检查与前端构建通过，不能替代功能测试。

## 💾 本地数据

| 存储键 | 内容 |
| --- | --- |
| `mashiro.workspace.markdown.v1` | Markdown 文档数组：标题、正文、创建/更新时间 |
| `mashiro.workspace.recent.v1` | 最近项目：ID、名称、文件夹显示名、打开时间 |
| `mashiro.workspace.settings.v1` | 界面密度、Markdown 编辑区字号与行距 |

这些数据都位于当前 WebView 的本地存储中，不会上传到服务器。原型阶段不提供跨设备同步、自动备份或加密存储。

## 🔐 安全与隐私

- 应用当前不包含登录、遥测或远程请求。
- 最近的 Markdown 内容和项目名称仅保存在本机 WebView 存储中。
- Vault 的威胁模型、密钥生命周期、加密格式和恢复机制尚未设计完成；在实现并验证之前，界面不会声称支持安全存储。
- 文件夹选择只记录显示名称，不获取任何文件内容或持久权限。

## 🌿 分支与版本

- 当前开发在 `main` 分支进行。
- 版本采用 `0.x.y`：结构性调整增加 minor，修复增加 patch。
- 当前版本仍为 `0.1.0`；本次重构属于该版本开发线内的界面与文档更新。
- Tauri 安装包尚未发布到 GitHub Releases。

## 📄 License

Copyright © 2026 AllenShiina-Mashiiro

This project is licensed under the GNU General Public License v3.0. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  🌸 Made with care · Mashiro-Workspace
</p>
