---
name: glassify-module
description: Glassify 的 Spotify 原生界面对照和定位入口。用于按截图、症状或区域快速找 JS、CSS、状态与回归测试，微调交通灯、顶栏、搜索、资料库、播放器、进度、Connect、播客、封面、右栏 Canvas、全屏或布局接缝。
---

# Glassify 模块定位

先查 `git worktree list`。默认产品是 **main**；`blurred`、`blur-all` 是历史试验，`solarized` 已合并，旧工作树可能是 detached HEAD。实际安装位置看 `spicetify path -s folder`，软链接取真实目标。**当前目录、main、已安装目录可能是三处**。本索引基于 `b75a439`；修改前用目标版本的符号、选择器和测试定位，不依赖行号。

`Glassify/theme.js` 是单个 IIFE，负责注入、持久化、标记和观察；`Glassify/user.css` 是嵌套 CSS，负责视觉与命中区域；`Glassify/color.ini` 是安装色表。三者没有构建步骤。`tests/theme.spec.js` 是 Playwright DOM 夹具；`Screenshots/` 是视觉参考，不是选择器契约。不要改 Spotify 安装包内的生成文件、把早期 `tahoe-playbar.js` 当现行入口或另起扩展。

## 按截图/需求选最短路径

下表只列主题作用于原生节点的差异，不假定每版 Spotify 原生值都一样。最后一列为 `sh .agents/skills/glassify-workflow/scripts/test.sh <组>` 的参数。

| 原生位置 → Glassify 改动 | JS 入口 / 状态 | CSS 锚点 | 组 |
| --- | --- | --- | --- |
| 桌面壳、交通灯 → 顶栏全宽、缩放补偿、正文在下方 | `syncWindowFocus` | `.Root__globalNav`, `--nav-clearance`, `--zoom-level`, `--titlebar-offset` | layout |
| 资料库 → 隐藏 / 封面窄栏 / 完整浮层；进详情页自动隐藏 | `setupLibrary`, `data-library-open`, `--library-width` | `.glass-library-toggle`, `.Root__nav-bar`, `.main-yourLibraryX-headerIsCollapsed` | layout |
| 搜索框 → 居中底线、隐藏提示、居中单双列结果 | 原生 `aria-expanded`，无独立 JS 搜索器 | `.main-globalNav-searchContainer`, `#search-dropdown`, `--search-backdrop` | layout |
| 首页筛选、列表表头、播客标签页 → 吸顶避让、滚动遮罩 | 原生滚动状态 | `.main-view-container__scroll-node-child`, `.main-trackList-trackListHeader`, `[data-testid="episode"]`, `@container scroll-state` | layout |
| 专辑、歌单、艺人详情 → 头图延伸至操作栏、媒体上白字 | `watchArtwork`, `watchCover`, `data-glass-cover` | `--artwork-actions`, `--artwork-height`, `.before-scroll-node`, `.main-actionBar-ActionBarRow` | artwork |
| 右栏 → 初始原生最大宽、可拖、收起为窄条、接缝直角 | `maximizePanel`, `watchCanvas` | `.LayoutResizer__inline-start`, `[data-npv-root]::after`, `[data-canvas-surface]` | canvas |
| 浮动控制栏 → 固定 / 自动 / 收缩、曲目说明、封面光晕 | `setupPlayerMode`, `watchCaption`, `watchPreview` | `.main-nowPlayingBar-nowPlayingBar`, `.glass-player-mode`, `--preview-color` | player |
| 时间与进度 → 悬浮计时、跳转不补间、收缩贴底 | `attachTooltip`, `data-glass-jump`, `data-glass-hidden` | `.playback-bar`, `.prog-tooltip`, `--progress-timing` | player |
| Spotify Connect → 仅保留设备文字按钮；播客窄窗仍居中 | 原生 live region / 15s seek | `.encore-bright-accent-set`, `[data-testid="control-button-seek-back-15"]`, `.volume-bar` | player |
| 账户面板、长菜单、加入歌单通知 → 紧凑、可滚、提示不挡播放 | `setupAppearance`, `registerMenu`, `Choice` | `--account-switcher-tray-width`, `[role="menu"]`, `.notistack-Snackbar` | menu |
| 窗口失焦、玻璃、关灯 → 分效果与明暗独立处理 | `applyEffect`, `syncWindowFocus` | `data-glass-effect`, `data-glass-inactive`, `--content-dim`, `--panel-surface` | menu |
| 主题切换 → 分组、跟系统、离线切换 | `colorTokens`, `palettes`, `applyAppearance` | `data-glass-light`, `data-glass-palette`, `--spice-*` | theme |
| 字体 → 10 个独立菜单，UI 与歌词各自分语种 | `createFontsMenu`, `watchLyricLanguage` | `--glass-font-*`, `--blackout-*`, `data-glass-lyric-script` | font |
| 歌词、全屏 → 主题底色、灰阶文字、分档字重与明暗、二次点击封面退出 | `watchLyricLanguage`, `watchLyricBrowsing`, `start` 的捕获监听 | `--lyrics-color-active`, `--cinema-mode-bg-color-from`, `#lyrics-cinema`, `.over-cinema-scroll` | lyrics |
| 动态主题 → 专辑色阶、随歌刷新 | `dynamicPalette`, `albumSeed`, `applyDynamic`, `dynamicRefresh` | `data-glass-dynamic`, `--spice-*` | theme |

按需读 [窗口、左右栏、搜索、头图与 Canvas](references/layout.md) 或 [播放栏、进度、播客和 Connect](references/player.md)。改菜单与玻璃用 `glassify-appearance`；配色用 `glassify-theme`；字体用 `spicetify-font`；语言/强调色用 `glassify-lyrics`；开销用 `glassify-performance`；安装、测试、实机、发布用 `glassify-workflow`。

## 先辨别问题在哪一层

1. 只改间距、遮罩、颜色、命中范围：从表中 CSS 锚点和上游变量入手。区分 `html` 根属性、`.Root__top-container` 壳属性、播放器自身属性。先找原生 `data-testid`、ARIA、容器和伪元素，避免全局 `.encore-*` 或所有 `video` 误伤。
2. 控件失效、重新导航后失效：`setupAppearance()` 先独立启动；`start()` 等待 History、PlayerAPI 和 Player，300ms 一次，最多重试 100 次。外观正常不代表播放器已挂载。`watchSlot(root, selector, mount, direct)` 初始查询，缺席时看新增节点，命中后只观察祖先链。`direct=true` 只适合后续直接子节点；`mount` 返回清理函数，移除时断监听、清属性、释放 DOM 引用。
3. 弹层点不到：在真实页面查目标中心的 `elementFromPoint`、遮罩伪元素、`pointer-events`、层叠上下文、`-webkit-app-region`，再动层级。Spotify 更新造成散列类名失效时从可见语义节点重新取证。不要给所有按钮全局增大 z-index。
4. 只做用户要的分支/模块，验证耦合处：宽资料库 ↔ 临时收缩；右栏拖动 ↔ 头图尺寸与滚动条；歌词原生底色 ↔ 当前句与 compact 光晕；效果 ↔ 焦点与明暗。夹具未覆盖的交通灯、真实菜单、设备按钮和视觉接缝要单独看实机。
