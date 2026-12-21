# Glassify · Palette reference / 配色参考

[Home](README.md) · [返回主页](README.zh-CN.md) · [Community / 社区选色](#additional-palettes--补充配色) · [Ghostty Top 50](#ghostty-top-50) · [Base palette / 基础配色](#base-palette)

Use **Appearance → Themes → Light / Dark** to switch palettes. The CLI column is for changing the installation base only.  
日常切换直接用 **Appearance → Themes → Light / Dark**。表中命令仅供更改安装基础配色时使用。

## Original palettes / 原有配色

| Name · 名称 | Background · 背景 | Text · 正文 | Accent · 强调色 | Play · 顶栏播放键 | CLI |
| --- | --- | --- | --- | --- | --- |
| OLED Black | `#000000` | `#ffffff` | `#ffffff` | `#ffffff` | `spicetify config color_scheme "OLED Black"` |
| Pure White | `#ffffff` | `#000000` | `#000000` | `#000000` | `spicetify config color_scheme "Pure White"` |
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

## Additional palettes / 补充配色

**Community selection · 40 light, 5 dark.** Try **Kanagawa Lotus** for parchment and violet, **Typomagical Ficus Ruby** for sea glass and ruby, or **Noctis Lilac** for lavender and indigo. For night listening, **Miasma** pairs charcoal with ochre and **Poimandres** pairs ink with mint.

**社区选色 · 40 套浅色、5 套深色。** 喜欢纸张质感可试 **Kanagawa Lotus** 的米黄与紫罗兰，偏爱冷调可试 **Typomagical Ficus Ruby** 的海玻璃绿与宝石红，或 **Noctis Lilac** 的淡紫与靛蓝。深色里，**Miasma** 是炭灰配赭金，**Poimandres** 是墨蓝配薄荷绿。

**Sources, 2026-12-21.** Links point to the source palettes. Figures are VS Code Marketplace extension installs, [Obsidian theme downloads](https://releases.obsidian.md/stats/theme) or Neovim theme project stars, not individual variant usage or a combined ranking. Glassify uses selected surfaces from each palette, including tabs, highlights and selections instead of plain white, and adjusts foreground contrast for Spotify. [Source colors and mapping notes](.agents/skills/glassify-theme/community.json).

**来源（2026-12-21）：** 表中链接指向上游配色。数字分别为 VS Code 扩展安装量、[Obsidian 主题下载量](https://releases.obsidian.md/stats/theme)或 Neovim 主题项目的 GitHub 星数，不代表单个变体的使用人数，也不作跨平台排名。移植时从原方案的面板、标签、高亮或选区中选取有辨识度的底色，按 Spotify 界面校正前景对比度。[原始色值和选色依据](.agents/skills/glassify-theme/community.json)。

| Name | Mode | Source · 来源 | Background | Text | Accent | CLI |
| --- | --- | --- | --- | --- | --- | --- |
| AnuPpuccin Material Mint | Light | [Obsidian](https://github.com/anubisnekhet/AnuPpuccin/blob/9f343c73154ab285f17f823696af2ab304217c64/src/modules/Core/ext-colorschemes/material-mint-light.scss) · 1,315,287 downloads | `#bdd6db` | `#05090a` | `#376068` | `spicetify config color_scheme "AnuPpuccin Material Mint"` |
| Ayu Light | Light | [VS Code](https://github.com/ayu-theme/vscode-ayu/blob/605c9c8504682854d77adc0b630742182a86676b/ayu-light.json) · [4,270,106 installs](https://marketplace.visualstudio.com/items?itemName=teabyii.ayu) | `#ffe294` | `#5d5841` | `#8f590e` | `spicetify config color_scheme "Ayu Light"` |
| Bamboo Light | Light | [Neovim](https://github.com/ribru17/bamboo.nvim/blob/1309bc88bffc/extras/windows_terminal/bamboo_light.json) · 499 stars | `#fafae0` | `#3a4238` | `#167c8e` | `spicetify config color_scheme "Bamboo Light"` |
| Bearded Milkshake Blueberry | Light | [VS Code](https://github.com/BeardedBear/bearded-theme/blob/d7fe40e1977589849ab81cba0d4301c9f4396493/src/variations/milkshake.ts) · [1,550,846 installs](https://marketplace.visualstudio.com/items?itemName=BeardedBear.beardedtheme) | `#dad9eb` | `#07060c` | `#422eb0` | `spicetify config color_scheme "Bearded Milkshake Blueberry"` |
| Bearded Milkshake Raspberry | Light | [VS Code](https://github.com/BeardedBear/bearded-theme/blob/d7fe40e1977589849ab81cba0d4301c9f4396493/src/variations/milkshake.ts) · [1,550,846 installs](https://marketplace.visualstudio.com/items?itemName=BeardedBear.beardedtheme) | `#f1e8eb` | `#15070b` | `#cd174d` | `spicetify config color_scheme "Bearded Milkshake Raspberry"` |
| Blue Topaz Lilac | Light | [Obsidian](https://github.com/pkm-er/Blue-Topaz_Obsidian-css/blob/25e98ad6eba1bf5c956898a09ef6fc9a4df48c56/theme.css) · 1,090,831 downloads | `#d7c4f2` | `#0e0e0e` | `#6203a2` | `spicetify config color_scheme "Blue Topaz Lilac"` |
| Border Mint | Light | [Obsidian](https://github.com/akifyss/obsidian-border/blob/e78750f39410ba10492544c79a78ae3aa5ddefe5/presets/Mint.json) · 334,554 downloads | `#8de0a6` | `#222222` | `#196350` | `spicetify config color_scheme "Border Mint"` |
| Bubble Space Cotton Candy Pink | Light | [Obsidian](https://github.com/Emrie-Candera/Bubble-Space-Theme/blob/0e85a392a55fa0ef91f12108523d4ce8757e17e6/theme.css) · 26,378 downloads | `#f8dcfa` | `#7b517b` | `#8f508b` | `spicetify config color_scheme "Bubble Space Cotton Candy Pink"` |
| Dayfox | Light | [Neovim](https://github.com/EdenEast/nightfox.nvim/blob/4dacd3f0185a/lua/nightfox/palette/dayfox.lua) · 4,109 stars | `#dbd1dd` | `#3d2b5a` | `#6e33ce` | `spicetify config color_scheme "Dayfox"` |
| Dune 1 | Light | [Obsidian](https://github.com/jopp-gh/Obsidian-Dune84/blob/a40cc0887e7c8ab8d91526dc7d7fee8b0f892379/theme.css) · 67,397 downloads | `#eae6c3` | `#000000` | `#3c6a8e` | `spicetify config color_scheme "Dune 1"` |
| Edge Light | Light | [Neovim](https://github.com/sainnhe/edge/blob/b0b2253c256d/autoload/edge.vim) · 1,047 stars | `#e5eee4` | `#4b505b` | `#31756f` | `spicetify config color_scheme "Edge Light"` |
| Everforest Light Soft | Light | [Neovim](https://github.com/sainnhe/everforest/blob/755cfac99d73/autoload/everforest.vim) · 4,306 stars | `#e5e6c5` | `#515d64` | `#247254` | `spicetify config color_scheme "Everforest Light Soft"` |
| Evergarden Summer | Light | [Neovim](https://github.com/evergardentheme/nvim/blob/5f489fa82c8c/lua/evergarden/palettes/summer.lua) · 691 stars | `#e6e1d3` | `#2b3034` | `#4b6963` | `spicetify config color_scheme "Evergarden Summer"` |
| Fancy-a-Story Art Deco | Light | [Obsidian](https://github.com/elsatam/obsidian-fancy-a-story/blob/9c59d86962dd8bd9030ff436ce6a58c248a9c43d/theme.css) · 41,646 downloads | `#d8d7cb` | `#060a24` | `#1f38ad` | `spicetify config color_scheme "Fancy-a-Story Art Deco"` |
| Horizon Bright | Light | [VS Code](https://github.com/alexandernanberg/horizon-theme-vscode/blob/95b5cadb4d9411aa04dadd3ec09221a359fcedbd/src/bright/globals.json) · [172,996 installs](https://marketplace.visualstudio.com/items?itemName=alexandernanberg.horizon-theme-vscode) | `#fadad1` | `#333333` | `#c60f39` | `spicetify config color_scheme "Horizon Bright"` |
| Iceberg Light | Light | [Neovim](https://github.com/cocopon/iceberg.vim/blob/23835d5ed696/colors/iceberg.vim) · 2,390 stars | `#dcdfe7` | `#33374c` | `#2d539e` | `spicetify config color_scheme "Iceberg Light"` |
| ITS DnD | Light | [Obsidian](https://github.com/slrvb/Obsidian--ITS-Theme/blob/d18211d8c17e935138aef9a5b39e964b0bf09eaf/theme.css) · 470,198 downloads | `#dfefe6` | `#525b64` | `#49725c` | `spicetify config color_scheme "ITS DnD"` |
| Kanagawa Lotus | Light | [Neovim](https://github.com/rebelot/kanagawa.nvim/blob/bb85e4bfc8d8/lua/kanagawa/colors.lua) · 6,480 stars | `#f2ecbc` | `#525262` | `#624c83` | `spicetify config color_scheme "Kanagawa Lotus"` |
| Light Owl | Light | [VS Code](https://github.com/sdras/night-owl-vscode-theme/blob/cc291eba7976b20d7c66bde6883c27b902196b07/themes/Night%20Owl-Light-color-theme.json) · [3,629,370 installs](https://marketplace.visualstudio.com/items?itemName=sdras.night-owl) | `#d3e8f8` | `#403f53` | `#1d716a` | `spicetify config color_scheme "Light Owl"` |
| Maple Light | Light | [VS Code](https://github.com/subframe7536/vscode-theme-maple/blob/2970814e9434e929e658a00c68b251833ba68cf6/themes/maple-light-color-theme.json) · [18,264 installs](https://marketplace.visualstudio.com/items?itemName=subframe7536.theme-maple) | `#e1e7db` | `#475569` | `#11744c` | `spicetify config color_scheme "Maple Light"` |
| Melange Light | Light | [Neovim](https://github.com/savq/melange-nvim/blob/ce42f6b629be/lua/melange/palettes/light.lua) · 997 stars | `#e9e1db` | `#54433a` | `#a04e00` | `spicetify config color_scheme "Melange Light"` |
| Mini Spring | Light | [Neovim](https://github.com/nvim-mini/mini.nvim/blob/e94284c2a9f0/colors/minispring.lua) · 9,716 stars | `#e0e4de` | `#2c2e33` | `#2e5e00` | `spicetify config color_scheme "Mini Spring"` |
| Modus Operandi Tinted | Light | [Neovim](https://github.com/miikanissi/modus-themes.nvim/blob/15ffb5ab6a12/extras/lua/modus_operandi_tinted.lua) · 455 stars | `#f8e6f5` | `#000000` | `#721045` | `spicetify config color_scheme "Modus Operandi Tinted"` |
| No Clown Fiesta Light | Light | [Neovim](https://github.com/aktersnurra/no-clown-fiesta.nvim/blob/04b808e9769d/lua/no-clown-fiesta/palettes.lua) · 435 stars | `#c6d5de` | `#151515` | `#3e5f66` | `spicetify config color_scheme "No Clown Fiesta Light"` |
| Noctis Hibernus | Light | [VS Code](https://github.com/liviuschera/noctis/blob/4a82370b2c064e36726c23e94f27ed3782bd6ecd/themes/hibernus.json) · [1,406,806 installs](https://marketplace.visualstudio.com/items?itemName=liviuschera.noctis) | `#caedf2` | `#005661` | `#007474` | `spicetify config color_scheme "Noctis Hibernus"` |
| Noctis Lilac | Light | [VS Code](https://github.com/liviuschera/noctis/blob/4a82370b2c064e36726c23e94f27ed3782bd6ecd/themes/lilac.json) · [1,406,806 installs](https://marketplace.visualstudio.com/items?itemName=liviuschera.noctis) | `#e2dff6` | `#0c006b` | `#5f52c8` | `spicetify config color_scheme "Noctis Lilac"` |
| OneNord Light | Light | [Neovim](https://github.com/rmehri01/onenord.nvim/blob/5240bfb79bca/lua/onenord/colors/onenordlight.lua) · 638 stars | `#dde6ee` | `#2e3440` | `#1b40a6` | `spicetify config color_scheme "OneNord Light"` |
| Ono Sendai | Light | [Obsidian](https://github.com/cannibalox/ono-sendai_obsdn/blob/c05841901d10ce280b9cf614a343e75000f0d738/obsidian.css) · 159,582 downloads | `#eeb157` | `#2e3338` | `#3e4b71` | `spicetify config color_scheme "Ono Sendai"` |
| Origami Umbra | Light | [Obsidian](https://github.com/ble-ss/Origami/blob/8779debf0eedf8f33b68c22ac50a37c0759caaa3/theme.css) · 39,666 downloads | `#dbc7db` | `#0b090a` | `#5f5170` | `spicetify config color_scheme "Origami Umbra"` |
| Primary | Light | [Obsidian](https://github.com/ceciliamay/obsidianmd-theme-primary/blob/789c99e357d8c0049058ef358a906ea9b350fb09/theme.css) · 391,830 downloads | `#eee7dd` | `#593e22` | `#7a644c` | `spicetify config color_scheme "Primary"` |
| Prism Periwinkle | Light | [Obsidian](https://github.com/damiankorcz/Prism-Theme/blob/d1b0b2fad28778b96a19777020e42961e293d90a/theme.css) · 345,519 downloads | `#dfe6f6` | `#111f3b` | `#3462c6` | `spicetify config color_scheme "Prism Periwinkle"` |
| Rainglow Gloom | Light | [VS Code](https://github.com/rainglow/vscode/blob/57cbb8601be38bcba89cd1cb5112f316456924e4/themes/gloom-light.json) · [548,628 installs](https://marketplace.visualstudio.com/items?itemName=daylerees.rainglow) | `#d8ebe5` | `#2a332b` | `#b34127` | `spicetify config color_scheme "Rainglow Gloom"` |
| Rainglow Hyrule | Light | [VS Code](https://github.com/rainglow/vscode/blob/57cbb8601be38bcba89cd1cb5112f316456924e4/themes/hyrule-light.json) · [548,628 installs](https://marketplace.visualstudio.com/items?itemName=daylerees.rainglow) | `#c0d5c1` | `#2d2c2b` | `#36640d` | `spicetify config color_scheme "Rainglow Hyrule"` |
| Rainglow Rebellion | Light | [VS Code](https://github.com/rainglow/vscode/blob/57cbb8601be38bcba89cd1cb5112f316456924e4/themes/rebellion-light.json) · [548,628 installs](https://marketplace.visualstudio.com/items?itemName=daylerees.rainglow) | `#ede8de` | `#443a27` | `#b44300` | `spicetify config color_scheme "Rainglow Rebellion"` |
| Soft Era | Light | [VS Code](https://github.com/soft-aesthetic/soft-era-vs-code/blob/577cd73630de3f0bb7036a9f45bd76cebf8c8e6a/themes/soft-era-color-theme.json) · [39,087 installs](https://marketplace.visualstudio.com/items?itemName=Soft-Aesthetic.soft-era-theme) | `#e4bcbf` | `#57425a` | `#534d6e` | `spicetify config color_scheme "Soft Era"` |
| TokyoNight Day | Light | [Neovim](https://github.com/folke/tokyonight.nvim/blob/590951094a8f/extras/lua/tokyonight_day.lua) · 8,359 stars | `#d0d5e3` | `#2b4c97` | `#225baa` | `spicetify config color_scheme "TokyoNight Day"` |
| Typomagical Ficus Ruby | Light | [Obsidian](https://github.com/hungsu/typomagical-obsidian/blob/bbd2f294891513874ab734578cc97c956a15b2db/theme.css) · 171,984 downloads | `#b0c6c2` | `#333834` | `#8b2f3d` | `spicetify config color_scheme "Typomagical Ficus Ruby"` |
| Ukiyo | Light | [Obsidian](https://github.com/technerium/obsidian-ukiyo/blob/e3115884c6fd30cff56381aee9eccffa1504b2e7/theme.css) · 136,393 downloads | `#e1c4a6` | `#564742` | `#800000` | `spicetify config color_scheme "Ukiyo"` |
| Vitesse Light | Light | [VS Code](https://github.com/antfu/vscode-theme-vitesse/blob/2862595c3d5d05fabfd5aeb50bcbb79ea2f8d85f/themes/vitesse-light.json) · [120,737 installs](https://marketplace.visualstudio.com/items?itemName=antfu.theme-vitesse) | `#d4e3dd` | `#393a34` | `#1c6b48` | `spicetify config color_scheme "Vitesse Light"` |
| Wyrd | Light | [Obsidian](https://github.com/curio-heart/obsidian-wyrd/blob/69026fb887ace5a89e9010145a495eee81970dac/theme.css) · 43,657 downloads | `#c6c0cb` | `#48424e` | `#673996` | `spicetify config color_scheme "Wyrd"` |
| LYT Mode | Dark | [Obsidian](https://github.com/nickmilo/LYT-Mode/blob/593333958e6ae1fd27a1ff659dcf7a769024b967/theme.css) · 81,868 downloads | `#2d3039` | `#b9c3df` | `#ff80b7` | `spicetify config color_scheme "LYT Mode"` |
| Miasma | Dark | [Neovim](https://github.com/xero/miasma.nvim/blob/627f2e1cac91/colors/miasma.vim) · 590 stars | `#222222` | `#d7c483` | `#c28557` | `spicetify config color_scheme "Miasma"` |
| Noctis Bordo | Dark | [VS Code](https://github.com/liviuschera/noctis/blob/4a82370b2c064e36726c23e94f27ed3782bd6ecd/themes/bordo.json) · [1,406,806 installs](https://marketplace.visualstudio.com/items?itemName=liviuschera.noctis) | `#322a2d` | `#cbbec2` | `#f18eb0` | `spicetify config color_scheme "Noctis Bordo"` |
| Poimandres | Dark | [Neovim](https://github.com/olivercederborg/poimandres.nvim/blob/a488957d8039/lua/poimandres/palette.lua) · 501 stars | `#1b1e28` | `#e4f0fb` | `#5de4c7` | `spicetify config color_scheme "Poimandres"` |
| SynthWave 84 | Dark | [VS Code](https://github.com/robb0wen/synthwave-vscode/blob/ecfa2fe1279f7233663fa3f98a96e6756000567b/themes/synthwave-color-theme.json) · [2,586,250 installs](https://marketplace.visualstudio.com/items?itemName=robbOwen.synthwave-vscode) | `#262335` | `#ffffff` | `#ff7edb` | `spicetify config color_scheme "SynthWave 84"` |

## Base palette

Each base remembers its own menu selection. To change the base, run one command from the tables, then `spicetify apply`. To recover from “Color scheme not found”, restore the default base below. Choose **Follow System** in Spotify to resume automatic switching.

每套基础配色分别记住菜单偏好。更改基础配色时，执行表中的一条命令，再运行 `spicetify apply`。若提示找不到配色，用以下命令恢复默认基础配色。要跟随系统，再在 Spotify 中选择 **Follow System**。

```sh
spicetify config color_scheme Glass-dark
spicetify apply
```
