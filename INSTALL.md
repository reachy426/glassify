# Glassify installation · 全部主题与配色安装指南

Choose **one** ZIP. All three include 13 shared palettes. **main** also includes the [Ghostty Top 50](#ghostty-top-50--main), transparent navigation and system appearance.

只需下载一个版本。三个版本共用 13 套配色，**main** 另含 [Ghostty Top 50](#ghostty-top-50--main)，支持透明导航栏及跟随系统外观。

| Download · 下载 | Appearance · 效果 | Default · 默认配色 |
| --- | --- | --- |
| [main ZIP](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) | Glass player only · 仅播放栏使用玻璃效果 | Follow System · 跟随系统 |
| [blurred ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | Glass navigation, sidebars and player while focused · 失焦时关闭玻璃，仅深色配色压暗页面 | `Glass-dark` |
| [blur-all ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | Always-on glass · 顶栏、侧栏和播放栏始终保留玻璃效果 | `Glass-dark` |

## 1. Copy the theme · 安装主题文件

Install Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/). Unzip your download. In Terminal or PowerShell, run:  
安装 Spotify 桌面版和 Spicetify，解压下载的 ZIP。在终端或 PowerShell 中运行：

```sh
spicetify path userdata
```

Open the printed directory. Copy the inner `Glassify` folder into `Themes`. Check that `Themes/Glassify/` directly contains `color.ini`, `user.css` and `theme.js`.  
打开命令输出的目录，把解压后的内层 `Glassify` 文件夹放进 `Themes`。确认上述三个文件直接位于 `Themes/Glassify/`，不要多套一层目录。

## 2. Enable one version · 启用所选版本

**main / blurred / blur-all**

```sh
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

### New York

**main · macOS** — Chromium cannot select Apple's hidden New York family by name. To use the system font locally for album and playlist headings, run the following after selecting the theme. Without it, Latin text falls back to Georgia. Do not distribute the font with the theme.

**main · macOS** — Chromium 无法按名称直接调用系统内置的 New York。选定主题后运行以下命令，仅在本机为专辑和歌单大标题启用。未启用时英文大标题回退到 Georgia。请勿打包分发苹果字体。

```sh
assets="$(spicetify path -s folder)/assets"
mkdir -p "$assets"
cp /System/Library/Fonts/NewYork.ttf "$assets/GlassifyNewYork.ttf"
spicetify config overwrite_assets 1
spicetify apply
```

### Solarized Dark

**Solarized Dark on main:** Use the same ZIP as above. To migrate, replace all three files with those from **main**, keeping the installed folder name. Substitute that name for `Glassify` below.

**在 main 上使用 Solarized Dark**：原独立分支已合并。请用 **main** 的三个文件替换旧文件，保留目录名，并将下面的 `Glassify` 换成实际目录名。

```sh
spicetify config current_theme Glassify color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

If prompted for an initial backup, run `spicetify backup apply` instead of `spicetify apply`.  
首次使用若提示需要备份，把第二条命令换成 `spicetify backup apply`。

## 3. Switch palettes · 切换配色

**main**: Open **profile picture → Appearance → Themes**. Choose **Follow System** (Grok Day in light mode, Glass Dark in dark mode) or any of the 63 palettes. Changes are immediate, including lyrics, and persist across restarts. No terminal command is needed after installation.

**main**：打开 **头像 → Appearance → Themes**，选择跟随系统（浅色 Grok Day，深色 Glass Dark），或直接选择 63 套配色之一。界面和歌词立即切换，重启后保留，无需再执行终端命令。

For commands, run `spicetify enable-devtools` in Terminal, then open **Spotify → DevTools → Console** (macOS: `Cmd+Option+I`; Windows/Linux: `Ctrl+Shift+I`). Run one line below to save the preference and reload Spotify. No `spicetify apply` needed.

也可在终端执行 `spicetify enable-devtools`，然后在 **Spotify 客户端** 按上述快捷键打开 **Console**。以下命令选一条运行，保存偏好并重新加载，不要粘贴到终端。多版本并存与配置排查见 [README](README.md#switch-branches-and-colors) · [中文说明](README.zh-CN.md#切换分支与配色)。

| 外观 | Spotify 控制台命令（只运行一行） |
| --- | --- |
| Glass Dark（深色） | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Grok Day（浅色） | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System（跟随系统） | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

The CLI selects the base palette. On **main**, Appearance stays available with every base. Menu choices are remembered separately for each base. The Console shortcuts above assume the default `Glass-dark` base.

终端命令设置基础配色。**main** 的所有基础配色都能打开 Appearance，每个基础配色分别记住菜单选择。上方控制台快捷命令适用于默认的 `Glass-dark` 基础配色。

| Palette · 配色 | Command · 命令 |
| --- | --- |
| Grok Day (light · 浅色) | `spicetify config color_scheme "Grok Day"` |
| GitHub (light · 浅色) | `spicetify config color_scheme GitHub` |
| Nord Light (light · 浅色) | `spicetify config color_scheme "Nord Light"` |
| Solarized Dark | `spicetify config color_scheme Solarized-dark` |
| Urple | `spicetify config color_scheme Urple` |
| Hardcore | `spicetify config color_scheme Hardcore` |
| Cyberpunk | `spicetify config color_scheme Cyberpunk` |
| Adventure Time | `spicetify config color_scheme "Adventure Time"` |
| Alien Blood | `spicetify config color_scheme "Alien Blood"` |
| Black Metal | `spicetify config color_scheme "Black Metal"` |
| C64 | `spicetify config color_scheme C64` |
| Django | `spicetify config color_scheme Django` |

### Ghostty Top 50 · main

On **main**, scroll past Django in **Appearance → Themes**. The next 50 entries are in rank order. Or run one command below and then `spicetify apply`. Glassify uses the [Ghostty](https://ghostty.org/docs/features/theme) 1.4.0 background and ANSI colors, adjusting foreground contrast for Spotify surfaces.

**main** 用户打开 **Appearance → Themes**，在 Django 后按排名选择配色。也可以执行下表中的一条命令，再运行 `spicetify apply`。保留 Ghostty 1.4.0 原始背景色，按 Spotify 界面的对比度要求调整前景色。

**Sample, 2026-12-20 UTC.** First 1,000 GitHub Code Search results each for [config](https://github.com/search?q=theme+filename%3Aconfig+path%3Aghostty&type=code) and [config.ghostty](https://github.com/search?q=theme+filename%3Aconfig.ghostty&type=code), default relevance order, public non-forks only. Of 1,632 distinct file URLs ending in `ghostty/config` or `config.ghostty`, 1,178 matched built-ins across 1,176 owners. Count the last uncommented `theme` assignment, splitting light/dark pairs and ignoring case, accents, spaces, hyphens and underscores. Rank by distinct owners per theme, then distinct file blobs, then name. Public configurations favor dotfile publishers; these are not install counts.

**统计口径（2026-12-20 UTC）：** 上述两条 GitHub 搜索各取相关性排序前 1,000 条，只保留公开、非 fork 的指定文件。按 URL 去重后共 1,632 份，其中 1,178 份匹配内置主题，涉及 1,176 个账号。取最后一条未注释的 `theme`，拆分浅深色，忽略大小写、重音、空格、连字符和下划线。每个账号对同一主题只计一次，同票按不同文件内容数降序、名称升序排列。这是公开配置样本，不是官方安装量。

| # | Ghostty | Owners · 账号 | Blobs · 文件内容 | Mode | Background | CLI |
| ---: | --- | ---: | ---: | --- | --- | --- |
| 1 | Catppuccin Mocha | 245 | 241 | Dark | `#1e1e2e` | `spicetify config color_scheme "Catppuccin Mocha"` |
| 2 | Catppuccin Latte | 74 | 73 | Light | `#eff1f5` | `spicetify config color_scheme "Catppuccin Latte"` |
| 3 | Catppuccin Frappe | 49 | 48 | Dark | `#303446` | `spicetify config color_scheme "Catppuccin Frappe"` |
| 4 | TokyoNight Night | 44 | 44 | Dark | `#1a1b26` | `spicetify config color_scheme "TokyoNight Night"` |
| 5 | TokyoNight | 41 | 41 | Dark | `#1a1b26` | `spicetify config color_scheme "TokyoNight"` |
| 6 | Gruvbox Dark | 40 | 40 | Dark | `#282828` | `spicetify config color_scheme "Gruvbox Dark"` |
| 7 | Catppuccin Macchiato | 39 | 39 | Dark | `#24273a` | `spicetify config color_scheme "Catppuccin Macchiato"` |
| 8 | Dracula | 38 | 39 | Dark | `#282a36` | `spicetify config color_scheme "Dracula"` |
| 9 | Rose Pine | 32 | 32 | Dark | `#191724` | `spicetify config color_scheme "Rose Pine"` |
| 10 | Nord | 29 | 29 | Dark | `#2e3440` | `spicetify config color_scheme "Nord"` |
| 11 | TokyoNight Moon | 26 | 25 | Dark | `#222436` | `spicetify config color_scheme "TokyoNight Moon"` |
| 12 | Ayu | 23 | 23 | Dark | `#0b0e14` | `spicetify config color_scheme "Ayu"` |
| 13 | Atom One Dark | 22 | 22 | Dark | `#21252b` | `spicetify config color_scheme "Atom One Dark"` |
| 14 | Gruvbox Dark Hard | 19 | 19 | Dark | `#1d2021` | `spicetify config color_scheme "Gruvbox Dark Hard"` |
| 15 | Kanagawa Wave | 18 | 18 | Dark | `#1f1f28` | `spicetify config color_scheme "Kanagawa Wave"` |
| 16 | TokyoNight Storm | 18 | 18 | Dark | `#24283b` | `spicetify config color_scheme "TokyoNight Storm"` |
| 17 | Rose Pine Dawn | 17 | 17 | Light | `#faf4ed` | `spicetify config color_scheme "Rose Pine Dawn"` |
| 18 | GitHub Dark | 16 | 16 | Dark | `#101216` | `spicetify config color_scheme "GitHub Dark"` |
| 19 | Everforest Dark Hard | 12 | 12 | Dark | `#1e2326` | `spicetify config color_scheme "Everforest Dark Hard"` |
| 20 | Rose Pine Moon | 12 | 12 | Dark | `#232136` | `spicetify config color_scheme "Rose Pine Moon"` |
| 21 | Adwaita Dark | 11 | 11 | Dark | `#1c1c1f` | `spicetify config color_scheme "Adwaita Dark"` |
| 22 | GitHub Dark Default | 11 | 11 | Dark | `#0d1117` | `spicetify config color_scheme "GitHub Dark Default"` |
| 23 | iTerm2 Solarized Dark | 11 | 11 | Dark | `#002b36` | `spicetify config color_scheme "iTerm2 Solarized Dark"` |
| 24 | Dracula+ | 10 | 10 | Dark | `#212121` | `spicetify config color_scheme "Dracula+"` |
| 25 | Apple System Colors | 9 | 9 | Dark | `#1e1e1e` | `spicetify config color_scheme "Apple System Colors"` |
| 26 | Apple System Colors Light | 9 | 9 | Light | `#feffff` | `spicetify config color_scheme "Apple System Colors Light"` |
| 27 | Kanagawa Dragon | 9 | 9 | Dark | `#181616` | `spicetify config color_scheme "Kanagawa Dragon"` |
| 28 | 0x96f | 8 | 8 | Dark | `#262427` | `spicetify config color_scheme "0x96f"` |
| 29 | Atom One Light | 8 | 8 | Light | `#f9f9f9` | `spicetify config color_scheme "Atom One Light"` |
| 30 | GitHub Light Default | 8 | 8 | Light | `#ffffff` | `spicetify config color_scheme "GitHub Light Default"` |
| 31 | Gruvbox Material Dark | 8 | 8 | Dark | `#282828` | `spicetify config color_scheme "Gruvbox Material Dark"` |
| 32 | One Half Dark | 8 | 8 | Dark | `#282c34` | `spicetify config color_scheme "One Half Dark"` |
| 33 | Dark+ | 7 | 7 | Dark | `#1e1e1e` | `spicetify config color_scheme "Dark+"` |
| 34 | Flexoki Light | 7 | 7 | Light | `#fffcf0` | `spicetify config color_scheme "Flexoki Light"` |
| 35 | GitHub Dark Dimmed | 7 | 7 | Dark | `#22272e` | `spicetify config color_scheme "GitHub Dark Dimmed"` |
| 36 | Aura | 6 | 6 | Dark | `#15141b` | `spicetify config color_scheme "Aura"` |
| 37 | GitHub Dark High Contrast | 6 | 6 | Dark | `#0a0c10` | `spicetify config color_scheme "GitHub Dark High Contrast"` |
| 38 | Gruvbox Light | 6 | 6 | Light | `#fbf1c7` | `spicetify config color_scheme "Gruvbox Light"` |
| 39 | Gruvbox Material | 6 | 6 | Dark | `#1d2021` | `spicetify config color_scheme "Gruvbox Material"` |
| 40 | Monokai Pro Spectrum | 6 | 6 | Dark | `#222222` | `spicetify config color_scheme "Monokai Pro Spectrum"` |
| 41 | Snazzy | 6 | 6 | Dark | `#1e1f29` | `spicetify config color_scheme "Snazzy"` |
| 42 | Vague | 6 | 6 | Dark | `#141415` | `spicetify config color_scheme "Vague"` |
| 43 | iTerm2 Solarized Light | 6 | 6 | Light | `#fdf6e3` | `spicetify config color_scheme "iTerm2 Solarized Light"` |
| 44 | Andromeda | 5 | 5 | Dark | `#262a33` | `spicetify config color_scheme "Andromeda"` |
| 45 | Argonaut | 5 | 5 | Dark | `#0e1019` | `spicetify config color_scheme "Argonaut"` |
| 46 | Ayu Mirage | 5 | 5 | Dark | `#1f2430` | `spicetify config color_scheme "Ayu Mirage"` |
| 47 | Carbonfox | 5 | 5 | Dark | `#161616` | `spicetify config color_scheme "Carbonfox"` |
| 48 | Flexoki Dark | 5 | 5 | Dark | `#100f0f` | `spicetify config color_scheme "Flexoki Dark"` |
| 49 | Monokai Pro | 5 | 5 | Dark | `#2d2a2e` | `spicetify config color_scheme "Monokai Pro"` |
| 50 | iTerm2 Default | 5 | 5 | Dark | `#000000` | `spicetify config color_scheme "iTerm2 Default"` |

Run `spicetify config color_scheme Glass-dark` followed by `spicetify apply` to return to the default base. On **main**, select **Appearance → Themes → Follow System** to resume automatic switching.

执行上述命令恢复默认基础配色。在 **main** 中选择 **Appearance → Themes → Follow System** 即可恢复跟随系统。

**Switching branches?** Back up any customizations, replace all three files with those from the new ZIP, then repeat step 2. Changing `color_scheme` alone does not switch branches.  
**切换分支时**，先备份自定义修改，再用新版本的三个文件替换旧文件，重新执行第 2 步。只改 `color_scheme` 不会切换分支。
