# Glassify · Palette reference / 配色参考

[Home](README.md) · [返回主页](README.zh-CN.md) · [Ghostty Top 50](#ghostty-top-50) · [Base palette / 基础配色](#base-palette)

Use **Appearance → Themes → Light / Dark** to switch palettes. The CLI column is for changing the installation base only.  
日常切换直接用 **Appearance → Themes → Light / Dark**。表中命令仅供更改安装基础配色时使用。

## Original palettes / 原有配色

| Name · 名称 | Background · 背景 | Text · 正文 | Accent · 强调色 | Play · 顶栏播放键 | CLI |
| --- | --- | --- | --- | --- | --- |
| Glass Dark | `#000000` | `#ffffff` | `#ffffff` | `#b64058` | `spicetify config color_scheme Glass-dark` |
| Grok Day | `#f5f5f5` | `#262626` | `#2f64d2` | `#7d4bc6` | `spicetify config color_scheme "Grok Day"` |
| GitHub | `#f4f4f4` | `#3e3e3e` | `#003e8a` | `#970b16` | `spicetify config color_scheme GitHub` |
| Nord Light | `#e5e9f0` | `#414858` | `#4c566a` | `#416c80` | `spicetify config color_scheme "Nord Light"` |
| Solarized Dark | `#002b36` | `#93a1a1` | `#268bd2` | `#2aa198` | `spicetify config color_scheme Solarized-dark` |
| Urple | `#1b1b23` | `#877a9b` | `#a063eb` | `#867aed` | `spicetify config color_scheme Urple` |
| Hardcore | `#121212` | `#ccccc6` | `#66d9ef` | `#f92672` | `spicetify config color_scheme Hardcore` |
| Cyberpunk | `#332a57` | `#e5e5e5` | `#00bfff` | `#21f6bc` | `spicetify config color_scheme Cyberpunk` |
| Adventure Time | `#1f1d45` | `#f8dcc0` | `#c8faf4` | `#efbf38` | `spicetify config color_scheme "Adventure Time"` |
| Alien Blood | `#0f1610` | `#73fa91` | `#18e000` | `#00e0c4` | `spicetify config color_scheme "Alien Blood"` |
| Black Metal | `#000000` | `#c1c1c1` | `#aaaaaa` | `#dd9999` | `spicetify config color_scheme "Black Metal"` |
| C64 | `#40318d` | `#f7f7f7` | `#bfce72` | `#67b6bd` | `spicetify config color_scheme C64` |
| Django | `#0b2f20` | `#f8f8f8` | `#73da70` | `#ff943b` | `spicetify config color_scheme Django` |

## Ghostty Top 50

These palettes use [Ghostty](https://ghostty.org/docs/features/theme) 1.4.0 backgrounds and ANSI colors, with contrast adjustments for Spotify. The Mode column identifies the submenu.  
保留 Ghostty 1.4.0 的背景色，使用 ANSI 色并按 Spotify 界面调整对比度。Mode 列对应菜单分组。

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

## Base palette

Each base remembers its own menu selection. To change the base, run one command from the tables, then `spicetify apply`. To recover from “Color scheme not found”, restore the default base below. Choose **Follow System** in Spotify to resume automatic switching.

每套基础配色分别记住菜单偏好。更改基础配色时，执行表中的一条命令，再运行 `spicetify apply`。若提示找不到配色，用以下命令恢复默认基础配色。要跟随系统，再在 Spotify 中选择 **Follow System**。

```sh
spicetify config color_scheme Glass-dark
spicetify apply
```
