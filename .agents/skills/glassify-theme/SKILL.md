---
name: glassify-theme
description: 为 Glassify 筛选、移植、核对 Spotify 配色。支持 VS Code JSONC、Obsidian CSS、Neovim Lua/Vimscript、Ghostty、Windows Terminal、Base16 到 Spicetify color.ini 与 theme.js 的离线转换、批量导入、对比度校正、深浅分组、默认主题和切换排错。
---

# 配色移植与切换

先看目标 `main` 的 `PALETTES.md` 和 `Glassify/color.ini`。已有配色走 **Appearance → Themes → Light / Dark**，不生成重复项，不改安装基础色。纯单色是 **Pure White / OLED Black**；GitHub Light Default 同为白底但有彩色强调。Dynamic Light / Dark 是随专辑变化的顶层选项，不是静态色板。换玻璃强度见 `glassify-appearance`；歌词当前句不是 `accent`，见 `glassify-lyrics`。

## 离线生成（在 main 根目录执行）

[palette.mjs](scripts/palette.mjs) 只读，Node.js + 系统 `diff`，不用安装包、联网或启动 Spotify。先确认 `git worktree list` 中的 `main`；如果只有已安装目录没有测试和文档，先在完整仓库生成，再部署。脚本和仓库必须使用匹配的格式。

```sh
p=.agents/skills/glassify-theme/scripts/palette.mjs
node "$p" check
node "$p" check .agents/skills/glassify-theme/community.json
# 先输出规范化的 JSON 数组，可单独修改强调色、底色或名称，再送给 patch
node "$p" convert --name 'Paper Day' ./day.jsonc
node "$p" convert --variant light --name 'Notebook' ./palette.css
node "$p" convert ./day.lua ./night.vim ./terminal.json
# macOS Ghostty 示例；其他平台指向对应版本的 themes 目录
src='/Applications/Ghostty.app/Contents/Resources/ghostty/themes'
node "$p" check --top50 "$src"
patchfile=$(mktemp)
node "$p" patch "$src/3024 Day" "$src/3024 Night" > "$patchfile" && git apply --stat "$patchfile"
```

`check` 按名称核对两份色表、token、菜单标签、测试的 `lightSchemes`。附输入文件时还会重新生成并逐色核对；[community.json](community.json) 是社区选色的离线输入，不打包进 Spotify。`--top50` 可选：从文档读排名，以原始 Ghostty 文件重建并逐色比对；版本不同先核实来源，不要自动覆盖已发布色板。

`patch` 按输入顺序生成一个标准补丁，**不直接改仓库**。单个输入可用 `node "$p" patch --name 'Paper Night' /path/to/scheme.json` 改名。审阅颜色、来源、授权与作用范围；只有用户要新增时才在同一根目录应用刚生成的补丁：

```sh
git apply --check "$patchfile" && git apply "$patchfile"
rm -f "$patchfile"
node "$p" check
sh .agents/skills/glassify-workflow/scripts/test.sh theme
```

遇到错误先停；不要使用空补丁或硬套旧文件。脚本同时处理 `color.ini`、`palettes`、浅色测试清单、`GUIDE.md` / `GUIDE.zh-CN.md` 数量、`PALETTES.md` 补充表。不要把手选颜色塞进热度榜。测试后按用户意图决定是否应用本机或发布，不修改本机选择。

## 输入适配

`convert`、`patch`、`check FILE ...` 共用解析器，支持多个文件、JSON 数组、Windows Terminal 的 `schemes`。单一结果可用 `--name`，否则每项提供 `name` / `scheme`。不要用 `system/light/dark/Follow System/Dynamic Dark/Dynamic Light`，避免 `-dark` 旧标签歧义。重复名称、完全相同的 26 色或无法校正的对比度会拒绝整批补丁。

支持 `#RGB[A]`、`RRGGBB[AA]`、整数 `rgb[a]()`、以度和百分比表示的 `hsl[a]()`。透明前景和选区合成到实际底色；背景本身必须不透明。不要把 ARGB 当 RGBA。**只读数据，不运行主题脚本**，不自动跟随路径、导入或远程资源。

| 来源 | 背景 / 正文 | 错误 / 激活 / 强调 / 顶栏播放 | 选中区域（可缺） |
| --- | --- | --- | --- |
| Ghostty 主题文件 | `background` / `foreground` | `palette = 1=…`、2、4、5；不是 bright 9/10/12/13 | `selection-background` |
| Windows Terminal / 扁平 JSON | `background` / `foreground` | `red`、`green`、`blue`、`purple` 或 `magenta` | `selectionBackground` 或 `selection` |
| Base16 JSON，顶层或 `palette` 内 | `base00` / `base05` | `base08`、`base0B`、`base0D`、`base0E`（也接受小写） | `base02` |
| VS Code / Shiki JSON、JSONC 的 `colors` | `editor.background` / `editor.foreground` 或 `foreground` | `terminal.ansiRed/Green/Blue/Magenta`；前三项缺失时分别找错误、Git 新增、链接或按钮 | `editor.selectionBackground` |
| Obsidian `.css` | `--background-primary` / `--text-normal` 或 `--color-base-00/100` | `--color-red/green`、`--interactive-accent` 或 `--text-accent` 或 `--color-blue`、`--color-purple/pink` | `--text-selection` |
| Neovim `.lua`、`.vim` 或静态 JSON | `bg` / `fg` 或完整名 | `red/green/blue/magenta`（也识别 `purple/violet`）、`terminal_color_1/2/4/5` 字面量或 Base16 | `visual` 或 `selection` |

- VS Code：从扩展的 `package.json → contributes.themes` 找具体变体，JSONC 允许注释和尾逗号。含 `include` 时先人工合并父子 `colors`，不要凭 token 名猜色。
- Obsidian：提取顶层 `:root`、`body`、`.theme-light` / `.theme-dark`、`body.theme-*` 的扁平变量片段；双模式必须选 `--variant light|dark`。可解析 `var(--key)` 链，不模拟完整级联、Style Settings、选择器优先级、媒体查询或 `calc()`。复杂主题从已信任安装的计算样式提取该变体，或手工解析为下例。
- Neovim：优先 `extras` 中已导出的 Lua / Windows Terminal / JSON 数据。只读一套扁平颜色字面量；多套同名键、函数生成、嵌套 shade 表、别名或插件覆盖先拆分、解析，不 `source` 或 `require` 下载的代码。
- 其他库先转换为下例。iTerm2 用 Background/Foreground Color、Ansi 1/2/4/5、Selection Color；确认色彩空间后将 sRGB 浮点通道乘 255 四舍五入。YAML、plist、非 sRGB 色值须先转换。

```json
{"name":"Paper Night","background":"#181a20","foreground":"#ede8df","red":"#e26565","green":"#74c085","blue":"#73a5ef","magenta":"#d297ed","selectionBackground":"#344054"}
```

## 社区选色

先按实际源仓库、扩展或主题包的采用情况筛选，不将整个编辑器的 star 数当单款热度。记录 `community`、`source`（固定版本 HTTPS 地址）以及 `stars`、`installs`（可附 `market` 扩展 ID）或 `downloads`。VS Code 查 [Marketplace](https://marketplace.visualstudio.com/VSCode)，Obsidian 对照[主题登记表](https://github.com/obsidianmd/obsidian-releases/blob/master/community-css-themes.json)与[下载统计](https://releases.obsidian.md/stats/theme)，Neovim 查主题源仓库。不同平台、项目和单个变体不可混排行。保留来源、许可及所选色阶，勿复制第三方脚本、图标或字体。

同名变体按底色、正文、强调、播放和选区一起比对。避免用大量微白差异凑数：原底色接近纯白时，优先采用同一方案实际存在的浅色面板、标签或选区色，记录来源；`blue` 可选品牌强调色，`magenta` 选搭配的播放色。调整底色后重新合成透明色，不能沿用旧背景上的结果。审阅 `convert` 输出后用 `patch`，应用后用 `check FILE ...` 验证可复现性。

## 从源色到 26 个 token

复用 `911f865` 导入的 Top 50 规则，非早期 13 套手调色的逆推。`isLightPalette` 用 sRGB 线性化相对亮度 `L(main) > 0.5`，不看名称。以下混合为编码 sRGB 通道，逐通道取整；“校正”从 0% 起每次向黑（浅色）或白（深色）混 1%，取首次达标。达不到就停下调整源色，不静默换背景。

| 目标 | 生成规则 |
| --- | --- |
| `main`, `sidebar` | 原背景，保持不变 |
| `card`, `player`, `main-elevated`, `notification` | 背景向白混浅 56% / 深 4.5% |
| `highlight`, `highlight-elevated` | 背景向原前景混 8.5% / 13% |
| `selected-row`, `tab-active` | 选区缺失取 highlight；选区对背景 > 2:1 时只混入 14%，否则原样 |
| `text`, `sidebar-text`, `text-light` | 原前景在 main、card、两种 highlight、selected-row 上均校正到 ≥ 4.5:1 |
| `subtext`, `misc`, `subdued` | 前两项为 main 混校正正文 78%，在 main/card/highlight 上校正至 4.5:1；subdued 用 65%，校验 main/card |
| `accent`, `button`, `button-text` | 蓝在 main/card 上校正至 4.5:1，前两项共用；按钮文字用 main |
| `notification-error`, `button-active`, `header-play` | 红、绿、品红分别在 main/card 上校正至 3:1 |
| `accent_inactive`, `button-disabled`, `border`, `shadow` | 前三项 main 混正文 38%；浅色阴影取正文、深色阴影 main 混黑 60% |

## 手调与常见故障

- `Glassify/color.ini` 的节名是 CLI 名，无 `#`。`theme.js → palettes` 用小写节名作键，值为 `[菜单名, 按 colorTokens 排列的空格分隔色值]`。**不要按旧 INI 行序拼接**。`Glass-dark`、`Solarized-dark` 对应标签 `Glass Dark`、`Solarized Dark`。测试 `schemeNames` 动态读 INI，`lightSchemes` 是独立的预期值。
- 想仿某个现有方案，如 Grok Day → Paper：参照 `INSTALL.md`，完整复制后只改新段和对应数组，更新分组、文档，再运行 `check`。同背景不意味同方案；TokyoNight Night 与 TokyoNight 的 `selected-row` 不同。
- 勾选变化、界面仍黑：`setupAppearance → syncAppearance → applyAppearance` 必须在无配置端点、播放器迟到、`colors.css` 后载时有效。非基础色同时写根元素 `--spice-*`、`--spice-rgb-*`，回基础色清两者让本机 INI 生效。检查 `data-glass-light`、`data-glass-palette`，别另起 fetch 或重制菜单。`Glass Dark` 没有 `data-glass-palette` 是正常的。
- 跟随系统与存储按基础色分开，见 `glassify-appearance`。明暗都试菜单、搜索、提示框、封面文字、播放栏、歌词和切回原色；注意半透明实际叠加不等于静态色对的对比度。
- 要重排 Top 50 才按 `PALETTES.md` 的两条 GitHub 查询、文件去重、最后生效赋值、浅深拆分、独立账号数 → 不同 blob 数 → 名称排序重采样，标日期/版本/偏差。公开配置不是安装数。不要因单次移植重跑排行。
