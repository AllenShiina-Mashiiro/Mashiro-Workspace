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

Mashiro-Workspace 是一个本地优先的桌面工作空间，目标是把文档、项目文件、终端和开发者工具收进一个统一的 IDE 式界面中。

它当前不是完整的 IDE，也不是网站式管理后台：

- 界面骨架参考 JetBrains 桌面 IDE：启动卡片 → Welcome 项目入口 → Workbench 工作台。
- 可以真正选择本地项目文件夹，在 Explorer 中浏览文件树，并以只读方式查看代码文件。
- 内置 PowerShell 终端，可以直接在项目目录中执行命令。
- 文档、最近项目与设置都留在本机，不依赖云服务。
- 已实现的功能和仍处于规划中的模块在界面与文档中明确区分，不提供点击后没有下文的假入口。

当前版本为 **0.1.0**。Welcome、Workbench、原生文件树、代码查看器、PowerShell 终端、Markdown、Settings 与中英文切换已经可用；Vault、可视化画布和插件平台仍在路线图中。

## 🧩 功能模块

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| 启动卡片 | 已实现 | 启动时显示 Mashiro Workspace 品牌卡片，初始化完成后淡出进入 Welcome |
| Welcome | 已实现 | 最近项目、项目搜索、原生文件夹选择、Markdown 与 Settings 快捷入口 |
| Workbench | 已实现 | 标题栏、Activity Bar、工作区侧栏、标签页、底部状态栏 |
| Explorer / 文件树 | 已实现 | 使用 Tauri 原生文件夹选择器读取真实目录，按需展开文件夹 |
| 代码查看器 | 已实现 | 只读标签页、语法高亮、行号、语言识别、文件大小与行数、复制 |
| PowerShell 终端 | 已实现 | 底部面板，支持命令历史、清空和相对目录切换 |
| Markdown | 已实现 | 新建、编辑、预览、重命名、删除、搜索、导入、导出与本地持久化 |
| Settings | 已实现 | IDE 风格设置窗口：分类搜索、常规、外观、编辑器、终端、存储、关于 |
| 中英文切换 | 已实现 | 简体中文 / English，可跟随系统语言或手动切换并持久化 |
| Projects | 开发中 | Explorer 文件树已经可用；Projects 模块本身仍是占位页 |
| Vault | 规划中 | 加密本地存储、密钥管理与恢复流程尚未实现 |
| Visual Workspace | 规划中 | React Flow 画布与领域操作尚未接入 |
| Plugins | 仅预留 | 目前只有 `plugins/README.md` 与设计说明，没有插件运行时 |

## 🎨 设计方向

- **桌面 IDE，而非网页后台：** 深色主题、紧凑的层级、清晰的面板边界和稳定的键盘焦点。
- **Welcome 是工作入口：** 展示最近项目、搜索、打开文件夹和可用快捷入口，不使用营销式 Hero 或宣传卡片。
- **启动卡片：** 在读取本地设置、等待字体并准备工作区期间显示品牌卡片，完成后以淡出过渡进入 Welcome；不伪造多步骤进度。
- **界面字号随窗口变化：** 界面以 `rem` 为基准，根字号通过 `clamp()` 随窗口连续变化；侧栏、标签页、状态栏、按钮、图标和间距一起缩放。
- **编辑区字号独立：** Markdown 编辑器和预览、代码查看器的字号（12–24 px）与行距（1.4–2.2）在 Settings 中单独调整，不随窗口缩放。
- **界面与编辑器分工：** 控制界面使用系统 UI 字体（Windows 下优先 `Segoe UI Variable Text` / `Segoe UI`），Markdown 编辑区、预览和代码使用 `JetBrains Mono → Cascadia Code → Cascadia Mono → Consolas`。
- **IDE 式设置窗口：** 设置以独立窗口呈现，包含搜索、分类导航、OK / Cancel / Apply 语义和未保存状态提示。
- **宽窗口更舒展，窄窗口先收起辅助面板：** 工作区侧栏在小于 1280 px 时自动折叠，可通过标题栏按钮重新打开。
- **不伪造状态：** 未实现的模块显示“Planned / In development”，已知限制在界面和本文档中如实说明。

## 🚧 当前版本：`0.1.0`

### 🛠️ 最近一轮更新

- **启动卡片回归：** 新增 `StartupCard` 品牌卡片与淡出过渡，启动时清楚展示应用名称、版本、加载状态和视觉面板；不再使用 `index.html` 中的内联启动画面。
- **IDE 式设置窗口：** 设置从编辑器标签页改为覆盖式窗口；支持设置搜索、分类导航，以及 OK / Cancel / Apply。界面语言、密度、Markdown/代码字号与行距都在这里调整。
- **中英文切换：** 新增轻量 i18n 层；简体中文与 English 覆盖 Welcome、Workbench、文件树、代码查看器、终端、Markdown 与设置窗口。首次启动跟随浏览器/系统语言，之后读取已保存的选择。
- **原生文件树：** 通过 `tauri-plugin-dialog` 选择本地文件夹，由 Rust 提供目录枚举与文本读取；文件树忽略 `.git`、`.idea`、`.vscode`、`node_modules`、`target`、`dist`，按需展开。
- **代码查看器：** 文件在标签页中打开，使用 `highlight.js` 做语法高亮，支持行号、语言识别、文件大小、行数、复制与只读标记；对二进制文件和超过 2 MB 的文件给出明确提示。
- **PowerShell 终端：** 工作台底部新增终端面板，由 Rust 调用本机 Windows PowerShell 执行命令，显示 stdout/stderr 与退出码，并记住 `cd` 后的工作目录。
- **路径与文件安全：** 只允许读取当前项目根目录内的路径，拒绝绝对路径、`..` 越界和符号链接逃逸；目录与文件命令都经过路径规范化。
- **Markdown / Welcome / Workbench 重构延续：** 保留响应式排版、IDE 式项目启动页、可折叠侧栏和状态栏，并统一使用新的组件与样式。

### 📦 已实现能力

- Markdown 文档：新建、编辑、预览、重命名、搜索、删除、导入 `.md`、导出 `.md`
- 原生文件夹选择、真实文件树、按需展开与手动刷新
- 只读代码查看：TypeScript / JavaScript / JSON / HTML / CSS / Markdown / Python / Rust / Go / Java / C / C++ / C# / PHP / Ruby / Swift / Shell / PowerShell / SQL / YAML / TOML / XML 等常见扩展名
- Windows PowerShell 终端：执行命令、显示输出、退出码、命令历史、清空、关闭
- 设置窗口：界面语言、Comfortable / Compact 密度、编辑器字号与行距
- 启动卡片：品牌、版本、加载状态与淡出过渡
- 响应式工作台：标题栏/侧栏/标签页/状态栏随窗口尺寸缩放，窄窗口自动收起工作区侧栏
- 本地优先：应用本身不依赖账号、云服务或远程存储

## 🛠️ 技术栈

| 分类 | 技术 |
| --- | --- |
| 桌面外壳 | Tauri 2 |
| 界面 | React 19、TypeScript 6 |
| 构建 | Vite 8 |
| 原生层 | Rust |
| 文件夹选择 | `@tauri-apps/plugin-dialog` / `tauri-plugin-dialog` |
| 文件读取 | Rust 自定义命令（受项目根目录约束） |
| 命令执行 | Windows PowerShell（`powershell.exe`），由 Rust 启动 |
| 代码高亮 | `highlight.js`，在查看代码时按需加载 |
| 样式 | 原生 CSS 变量 + 响应式 `clamp()` / `rem` |
| 状态 | React 本地状态 + 轻量本地存储 Hook |
| 文档存储 | WebView `localStorage`（Markdown 文档与项目元数据） |
| 国际化 | 内置中英文词条与 React Context |
| 规划中的存储 | 原生文件编辑/保存、SQLite |
| 规划中的画布 | React Flow（`@xyflow/react`） |

## 🚀 本地开发

### 1. 准备环境

| 项目 | 要求 |
| --- | --- |
| 操作系统 | Windows 10 / 11 x64（当前主要验证平台） |
| Node.js | LTS（本机验证使用 Node 24.x） |
| Rust | stable（包含 `rustfmt` 与 `clippy`，当前 Tauri 依赖需要 Rust 1.94+） |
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

启动完整 Tauri 桌面应用（推荐；原生文件树与 PowerShell 终端需要此模式）：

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

1. 启动应用，在启动卡片显示期间读取本地偏好并准备界面。
2. 进入 Welcome：搜索、打开或移除最近项目，或直接进入 Markdown / Settings。
3. 点击 **Open Folder** 选择本地项目文件夹（Tauri 原生对话框）；进入 Workbench 后，Explorer 显示真实文件树。
4. 展开文件夹并点击文件，在标签页中查看只读代码与语法高亮。
5. 点击 Activity Bar 底部的终端图标，打开 PowerShell 面板；命令默认在当前项目根目录执行。
6. 点击标题栏齿轮或 Activity Bar 的 Settings，打开设置窗口；调整语言、密度或编辑区排版后按 Apply 或 OK。

## 🗂️ 项目结构

```text
src/
  App.tsx                    应用级状态、启动阶段、设置窗口与文件夹选择
  app-info.ts                应用名称与版本
  types.ts                   共享类型
  main.tsx                   应用入口
  components/
    BrandMark.tsx            应用品牌标记
    Icon.tsx                 内联 SVG 图标
    StartupCard.tsx          启动卡片
    WelcomeScreen.tsx        IDE 风格项目启动页
    Workbench.tsx            标题栏、侧栏、标签页、代码标签与状态栏
    FileTree.tsx             原生文件树（按需展开）
    CodeViewer.tsx           只读代码查看器
    TerminalPanel.tsx        PowerShell 终端面板
    SettingsDialog.tsx       IDE 风格设置窗口
    OverviewPage.tsx         工作区概览
    ModulePage.tsx           规划中/开发中模块的占位页
    MarkdownWorkspace.tsx    Markdown 文档管理
    MarkdownPreview.tsx      Markdown 预览渲染
    MarkdownWorkspace.css    Markdown 模块样式
  lib/
    i18n.tsx                 中英文词条、Provider 与翻译函数
    tauri.ts                 Tauri 命令/对话框封装与类型
    code.ts                  扩展名到语言、文件图标的映射
    storage.ts               localStorage 读写与持久化 Hook
    preferences.ts           设置默认值、范围与校验
    format.ts                相对时间格式化
    id.ts                    ID 生成
  styles/
    tokens.css               设计令牌与响应式字号
    app.css                  Welcome、Workbench 与通用样式
    startup.css              启动卡片
    settings.css             设置窗口
    workspace-tools.css      文件树、代码查看器、终端与高亮主题
src-tauri/
  capabilities/default.json  Tauri 权限（dialog:allow-open 等）
  src/lib.rs                 文件树/读取/项目根目录/PowerShell 命令
  tauri.conf.json            Tauri 窗口与构建配置
index.html                   精简后的 HTML 入口
plugins/README.md            预留的插件平台说明
```

## 🧪 检查与构建

前端类型检查与构建：

```powershell
npm run build
```

Rust 单元测试（路径安全、文本解码、PowerShell 命令执行）：

```powershell
cargo test --manifest-path src-tauri/Cargo.toml --lib
```

本次界面与工具功能还使用无头 Chrome 结合模拟的 Tauri 桥接做了交互验证：覆盖启动卡片、Welcome、原生文件树、代码高亮标签页、PowerShell 终端、设置窗口、语言切换和编辑区字号应用。真实 PowerShell 命令通过上面的 Rust 测试执行。

当前仓库没有前端自动化测试套件与 GitHub Actions CI；上述构建与测试不能替代在真实 Windows 桌面会话中的完整验收。

### 响应式字号验证

| 窗口尺寸 | 界面根字号（Comfortable） | 界面根字号（Compact） |
| --- | --- | --- |
| 1440 × 900 | 17 px | 16 px |
| 1920 × 1080 | 约 18 px | 约 17 px |
| 2560 × 1440 | 约 20 px | 约 19 px |

代码查看器默认使用编辑区字号（14 px）；在设置中改为 18 px 后，界面根字号仍保持 17 px，只有编辑区/代码字号发生变化。

## 📝 兼容性与已知限制

- 当前主要面向 Windows 10 / 11 x64；PowerShell 终端使用 Windows PowerShell（`powershell.exe`）。
- 终端采用非交互式的一次命令执行：每次输入运行一个命令，捕获 stdout/stderr 和退出码；`cd` 后的工作目录会保留，但变量、函数、别名和交互式程序状态不会跨命令保留。长时间运行的命令没有取消按钮。
- 浏览器预览只能使用后备文件夹选择器，无法读取原生路径；真实文件树、代码查看和 PowerShell 终端请使用 `npm run tauri dev` 或安装后的桌面应用。
- 代码查看器是只读的：当前不能编辑和保存项目文件，Explorer 中打开的 `.md` 文件也是只读高亮，不会进入 Markdown 文档列表或写入磁盘。
- 文件树隐藏 `.git`、`.idea`、`.vscode`、`node_modules`、`target`、`dist`；不会自动监听外部文件变化，需要手动刷新。
- 代码查看器读取文本文件（UTF-8、带 BOM 的 UTF-8、UTF-16 LE/BE），其他编码按 UTF-8 容错显示；二进制文件和超过 2 MB 的文件不会渲染内容。
- Markdown 文档、最近项目和设置仍保存在 WebView 的 `localStorage` 中；清理 WebView 数据会丢失内容。它们不是 SQLite 或原生文件存储。
- Projects 页面仍是开发中的占位页；文件树和代码查看器位于 Explorer，不依赖 Projects 页面。
- Vault 尚未实现，应用不会存储真实密码或密钥；在这些能力完成前，请勿把敏感信息写入 Markdown。
- Visual Workspace、React Flow 画布与插件平台仍未实现；`plugins/` 目前只有文档和规范预留。
- 界面面板可以折叠（工作区侧栏），但还没有拖拽调整面板宽度的能力；终端面板高度暂时固定。
- 没有前端自动化测试与 GitHub Actions CI；`npm run build` 通过只能说明类型检查与前端构建通过，不能替代完整功能测试。

## 💾 本地数据

| 存储键 | 内容 |
| --- | --- |
| `mashiro.workspace.markdown.v1` | Markdown 文档数组：标题、正文、创建/更新时间 |
| `mashiro.workspace.recent.v1` | 最近项目：ID、名称、显示名、可选的本地根路径、打开时间 |
| `mashiro.workspace.settings.v1` | 界面密度、界面语言、编辑器字号与行距 |

这些数据位于当前 WebView 的本地存储中，不会上传到服务器。代码文件和目录通过原生命令实时读取，不复制到 WebView 存储。原型阶段不提供跨设备同步、自动备份或加密存储。

## 🔐 安全与隐私

- 应用本身不包含登录、遥测或远程存储；PowerShell 命令可能访问网络，这取决于用户执行的命令。
- 文件读取与目录枚举只接受所选项目根目录内的相对路径；Rust 层会规范化路径并阻止 `..`、绝对路径和符号链接逃逸。
- 文件读取限制为 2 MB，二进制文件不会被解码为文本。
- 文件夹选择通过 Tauri 官方 dialog 插件完成，能力配置只授予 `dialog:allow-open`。
- PowerShell 以当前 Windows 用户权限执行，不是沙箱；请只运行你信任的命令。
- Vault 的威胁模型、密钥生命周期、加密格式和恢复机制尚未设计完成；在实现并验证之前，界面不会声称支持安全存储。

## 🌿 分支与版本

- 当前开发在 `main` 分支进行。
- 版本采用 `0.x.y`：结构性调整增加 minor，修复增加 patch。
- 当前版本仍为 `0.1.0`；本次新增能力属于该版本开发线内的更新。
- Tauri 安装包尚未发布到 GitHub Releases。

## 📄 License

Copyright © 2026 AllenShiina-Mashiiro

This project is licensed under the GNU General Public License v3.0. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  🌸 Made with care · Mashiro-Workspace
</p>
