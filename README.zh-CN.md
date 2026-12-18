# Glassify

[English](README.md) · 简体中文

Glassify 是一款适用于 Spotify 桌面客户端的 [Spicetify](https://spicetify.app/) 主题。你可以展开资料库、折叠为封面栏，或让它完全隐藏。浮动播放栏始终居中，不会随侧栏宽度改变。

本分支保留 `main` 的布局和交互，提供 **Solarized Dark**（默认）和 11 套从 Ghostty 适配的配色。主背景、全屏歌词、遮罩、玻璃描边和强调色都会跟随所选配色。

## main 分支性能实测

以下数据采集自 `main`，不代表两个玻璃分支；`solarized` 分支只修改颜色，布局和脚本与 `main` 相同。前台静止播放时，完整播放栏的 CPU 占用为 **25.5%**；连续滚动时，收缩播放栏的占用略低。

| 场景 | 上次测试（完整播放栏） | 完整播放栏 | 收缩播放栏 |
| --- | ---: | ---: | ---: |
| 前台静止播放 | 32.6% | 25.5% | 27.9% |
| 失焦播放 | 14.1% | 12.8% | 15.1% |
| 搜索展开 | 32.4% | 27.5% | 28.0% |
| 连续滚动 | 81.1% | 85.0% | 81.4% |
| RSS（MiB） | 1775–2035 | 1315–1374 | 1282–1379 |

**与原生 Spotify 对比（另测，完整播放栏）：** 静止播放时，`main` 的 CPU 占用为 36.6%，比原生的 27.0% 高 9.6 个百分点。连续滚动时为 88.0%，比原生的 104.0% 低 16.0 个百分点。差值包含 Spicetify 本身的开销。

**设计目标：极速滚动（Ultra-fast）。** 在这台 Mac 上，`main` 每秒收到 100–103 次动画帧回调，原生为 107–111 次。回调次数不等于屏幕实际显示的帧数。此次对照与上表分开采样，原生测两轮、主题测三轮，每个场景每轮两秒，CPU 取一秒样本的中位数。

**测试条件：** Apple M5 Pro，macOS 27.3，Spotify 1.3.14.3042。首页窗口 1056 × 672 CSS 像素，左侧为封面窄栏，右栏收起，无视频播放。复测时以零音量播放同一首歌，最近搜索有 30 条记录，滚动时每秒向下 780 像素再回到原位。

**读数说明：** CPU 为 Spotify 及其辅助进程的总占用，100% 代表一个核心。每格取两轮共 4 个一秒样本的中位数。RSS 为各场景的常驻内存合计范围，可能重复计算共享内存。缓存和系统负载会影响不同批次的结果。

## 选择分支

| 分支 | Spotify 在前台 | 切换到其他应用后 |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | 顶栏、侧栏和播放栏使用玻璃效果 | 保留玻璃效果，页面不变暗 |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | 顶栏、侧栏和播放栏使用玻璃效果 | 关闭玻璃效果，压暗主内容 |
| [main](https://github.com/reachy426/glassify/tree/main)（默认） | 仅完整播放栏保留玻璃效果。展开资料库时压暗主内容，播放栏自动收缩 | 关闭玻璃效果，压暗主内容 |
| [solarized](https://github.com/reachy426/glassify/tree/solarized) | 内置 Solarized Dark 和 Ghostty 配色，浅色配色不压暗页面 | 仅深色配色压暗页面 |

**main**：顶栏和侧栏透明，艺人页的背景图可以直接延伸到窗口顶部。

### `solarized` 的内置配色

从 `color.ini` 中选择配色，使用 `spicetify config color_scheme <名称>` 切换（名称含空格时加引号），再执行 `spicetify apply`。

| 配色 | 来源 | 背景 | 主文字 | 强调色 | 顶栏播放键 |
| --- | --- | --- | --- | --- | --- |
| `Solarized-dark`（默认） | Solarized Dark | `#002b36` | `#93a1a1` | `#268bd2` | `#2aa198` |
| `Urple` | Ghostty Urple | `#1b1b23` | `#877a9b` | `#a063eb` | `#867aed` |
| `Grok Day` | Ghostty Grok Day（浅色） | `#f5f5f5` | `#262626` | `#2f64d2` | `#7d4bc6` |
| `Hardcore` | Ghostty Hardcore | `#121212` | `#ccccc6` | `#66d9ef` | `#f92672` |
| `GitHub` | Ghostty GitHub（浅色） | `#f4f4f4` | `#3e3e3e` | `#003e8a` | `#970b16` |
| `Nord Light` | Ghostty Nord Light（浅色） | `#e5e9f0` | `#414858` | `#4c566a` | `#416c80` |
| `Cyberpunk` | Ghostty Cyberpunk | `#332a57` | `#e5e5e5` | `#00bfff` | `#21f6bc` |
| `Adventure Time` | Ghostty Adventure Time | `#1f1d45` | `#f8dcc0` | `#c8faf4` | `#efbf38` |
| `Alien Blood` | Ghostty Alien Blood | `#0f1610` | `#73fa91` | `#18e000` | `#00e0c4` |
| `Black Metal` | Ghostty Black Metal | `#000000` | `#c1c1c1` | `#aaaaaa` | `#dd9999` |
| `C64` | Ghostty C64 | `#40318d` | `#f7f7f7` | `#bfce72` | `#67b6bd` |
| `Django` | Ghostty Django | `#0b2f20` | `#f8f8f8` | `#73da70` | `#ff943b` |

- 每套配色都定义了独立的背景、浮层、卡片、播放栏、文字、描边和强调色，CSS 会跟随这些变量切换。
- 全屏歌词与影院模式底色跟随当前配色背景，右栏歌词卡片跟随当前配色的浮层颜色。歌词字体保留专辑取色；对比度低于 3:1 时，深色配色回退白色，浅色配色（如 Grok Day）回退到当前配色主文字色。
- 浅色配色不压暗页面。深色配色在封面栏显示时压暗 25%，完整资料库展开时压暗 35%，窗口失焦时压暗 60%。搜索展开时使用 90% 不透明的主题主背景色。主区域和右栏滚动时，顶部渐变也使用这个颜色。
- 在 Solarized Dark 下，强调色分别使用蓝色 `#268bd2`、青色 `#2aa198`、绿色 `#859900` 和红色 `#dc322f`。
- 专辑封面、歌单封面和收缩播放栏的专辑取色微光保持动态。

![鱼韵艺人页，右侧显示《怪獣》歌词，底部为完整玻璃播放栏](Screenshots/sakanaction.png)

![窗口失焦时的鱼韵艺人页、左侧封面栏与收缩播放控件](Screenshots/sakanaction-compact.png)

## 使用方式

### 资料库的三种状态

- **完全隐藏**：打开歌单、专辑或艺人页时，左栏连同封面图标一起隐藏。点击后退键旁的侧栏按钮即可恢复。
- **封面栏**：左击后退键旁的侧栏按钮显示悬浮封面，再次左击隐藏。右击同一按钮可直接切换到完整资料库，再次右击隐藏。也可用 Tab 聚焦后按 Shift+Enter 切换完整资料库。按钮图标随栏宽变化。
- **完整资料库**：在当前页面上方浏览、搜索和筛选收藏，不会挤动下方内容。`main` 在封面栏显示时将主内容压暗 15%，完整展开时压暗 25%，完全隐藏时恢复原亮度。切换到其他应用时压暗 50%。

### 浮动播放栏

三个分支都可以点击播放键上方的小圆点切换三档，主题会记住你的选择。

- **固定（实心点）**：完整播放栏常驻。
- **自动隐藏（空心环）**：滚动时隐藏，停止滚动后重新显示。
- **收缩（环中点）**：控制键下方悬浮显示「歌手 - 歌名」，文字不挡点击。窗口底边的进度条仍可拖动。

展开完整资料库时，播放栏临时收缩。关闭宽栏后恢复上次手动选择的档位。

在大图模式中，点击唱片图标显示封面，再点一次返回浏览界面。右栏默认使用最大宽度，仍可拖动。窗口宽度达到 960px 时，搜索建议以双列显示。

### 浏览与播放

- 收起「正在播放」后，右侧只保留一条窄边。点击箭头即可重新展开。
- Canvas 动态封面滚出可视区域、右栏收起或 Spotify 最小化时，视频会暂停。重新可见且音乐仍在播放时，视频会继续播放。
- `main` 和 `blurred` 在窗口失焦时保留左栏封面、艺人头像和播放控件，暂时隐藏播放栏里的封面。切回 Spotify 后自动恢复。
- 在 `main` 中，左栏收窄或隐藏后向下滚动，顶栏内会出现静态渐变，回到页首后消失。打开搜索框时背景会变暗，最近搜索列表会根据记录数量和窗口高度调整。
- 主页筛选按钮独立浮在内容上方。macOS 上的导航按钮与窗口控制按钮对齐。

## 安装

### 手动安装

1. 安装 Spotify 桌面版和 [Spicetify](https://spicetify.app/docs/advanced-usage/installation/)，然后[下载 solarized 分支 ZIP](https://github.com/reachy426/glassify/archive/refs/heads/solarized.zip) 并解压。
2. 在终端或 PowerShell 运行 `spicetify path userdata`，打开输出的目录。把解压后的 `Glassify` 文件夹复制到其中的 `Themes` 下，确认路径为 `Themes/Glassify/user.css`。
3. 运行以下两条命令启用主题：

```sh
spicetify config current_theme Glassify color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

首次使用若提示需要备份，把第二条命令换成 `spicetify backup apply`。

### 切换分支与配色

**先确认安装位置。** 在终端或 PowerShell 运行：

```sh
spicetify path userdata
spicetify path -s folder
spicetify config current_theme
spicetify config color_scheme
```

第一条显示用户数据目录，第二条显示当前主题目录。`current_theme` 是 `Themes` 下的目录名，不是 Git 分支名。单独安装时沿用上面的 `Glassify`；要并存多个版本，把各 ZIP 内层的 `Glassify` 分别复制并改名为下表中的 `Glassify-main` 等。每个目录应直接包含 `color.ini`、`user.css` 和 `theme.js`。已有其他目录名时，替换命令中的目录名即可。

| 分支下载 | 终端命令（按示例目录名，选一条） |
| --- | --- |
| [main](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) | `spicetify config current_theme Glassify-main color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [solarized](https://github.com/reachy426/glassify/archive/refs/heads/solarized.zip) | `spicetify config current_theme Glassify-solarized color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [blurred](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | `spicetify config current_theme Glassify-blurred color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [blur-all](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | `spicetify config current_theme Glassify-blur-all color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |

执行所选命令后运行 `spicetify apply`。它会应用配置并重启 Spotify。不想中断播放可改用 `spicetify apply -n`，之后手动重启。只改配色不会切换分支；若出现 “Color scheme not found”，检查当前目录的 `color.ini`，再按上表恢复该分支的基础配色。

#### main：深色、浅色、跟随系统

`main` 的 `color.ini` 只有 `Glass-dark`，三种模式都保留这个值。点击 **头像 → Appearance** 即时切换，默认跟随系统，选择保存在本机。这里的 **Nord Light** 不是终端配色名。

也可在终端运行一次 `spicetify enable-devtools`，然后在 **Spotify 桌面客户端** 按 macOS 的 `⌘⌥I` 或 Windows/Linux 的 `Ctrl+Shift+I`，进入 **Console**。以下是 JavaScript，不是终端命令；执行后会重新加载客户端，无需再运行 `spicetify apply`。

| 外观 | Spotify 控制台命令（只运行一行） |
| --- | --- |
| Glass Dark（深色） | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Nord Light（浅色） | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System（跟随系统） | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

在 Console 运行 `localStorage.getItem("glassify:appearance") ?? "system"` 查看偏好；`document.documentElement.hasAttribute("data-glass-light")` 返回 `true` 表示当前为浅色。若没有 Appearance 菜单，确认选中的是 `main`，再运行 `spicetify config inject_theme_js 1` 和 `spicetify apply`。

#### solarized、blurred、blur-all：固定配色

这三个分支共享 12 套配色。`solarized` 默认为 `Solarized-dark`；`blurred` 和 `blur-all` 另有默认的 `Glass-dark`。保留含空格名称的引号。

| 配色 | 终端命令（选一条，然后执行 `spicetify apply`） |
| --- | --- |
| Glass-dark（仅两个玻璃分支） | `spicetify config color_scheme Glass-dark` |
| Grok Day（浅色） | `spicetify config color_scheme "Grok Day"` |
| GitHub（浅色） | `spicetify config color_scheme GitHub` |
| Nord Light（浅色） | `spicetify config color_scheme "Nord Light"` |
| Solarized-dark | `spicetify config color_scheme Solarized-dark` |
| Urple | `spicetify config color_scheme Urple` |
| Hardcore | `spicetify config color_scheme Hardcore` |
| Cyberpunk | `spicetify config color_scheme Cyberpunk` |
| Adventure Time | `spicetify config color_scheme "Adventure Time"` |
| Alien Blood | `spicetify config color_scheme "Alien Blood"` |
| Black Metal | `spicetify config color_scheme "Black Metal"` |
| C64 | `spicetify config color_scheme C64` |
| Django | `spicetify config color_scheme Django` |

例如，切到浅色 Nord Light：

```sh
spicetify config color_scheme "Nord Light"
spicetify apply
```

**日文歌词字体：** 在系统中安装源流明朝 `GenRyuMin2 JP` 常规和粗体后重启 Spotify。主题不附带字体。标记为日文或含假名的歌词整句使用 JP 字族，当前句加粗；未安装时回退到系统字体。

### AI 安装提示词

把这段话发给能操作你电脑的 AI 助手：

> 请用 Spicetify 帮我安装并启用 Spotify 桌面主题 Glassify (https://github.com/reachy426/glassify/tree/solarized/Glassify)。只复制该目录下的三个文件到 Spicetify 的 Themes/Glassify，选用 Solarized-dark，启用主题 CSS、JS 和配色替换，应用后确认生效。保留其他自定义设置。

## 致谢

- Glassify 的设计灵感和初始代码来自 [john-json 的 twinni6glass](https://github.com/john-json/twinni6glass)。
- 原主题基于 [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish)。
- 原版展示使用了 [ohitstom 提供的 No Controls 扩展](https://github.com/ohitstom/spicetify-extensions)，该扩展并非必需。

## 许可证

Glassify 的原创部分采用 [MIT 许可证](LICENSE)。上游代码和第三方素材仍遵循各自的许可条款。
