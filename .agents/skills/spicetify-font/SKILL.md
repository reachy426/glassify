---
name: spicetify-font
description: 在 Glassify / Spicetify 中列字体、按分区切换或重置、添加字族与指定字重、查中日混排及缺字。适用于 Spotify Interface、Lyrics、标题、时间序号、字幕、Sarasa、GenRyuMin2、方正、Apple 字体和本机实际渲染核对。
---

# 分区字体

先区分 **菜单可选项、项目默认、该设备保存的选择、实际绘制字形**。四者不等价。先定位 `main`，读 `Glassify/theme.js` 的 `createFontsMenu` 和 `Glassify/user.css` 的 `--blackout-stock-body` 至 `video::cue`。不是 Glassify 时先确认目标主题有这些入口，不直接移植选择器。

- 已有选项：头像 → **Appearance → Fonts → 区域 → 字体**。想试效果就用菜单，不改发行默认值、不重装。`Reset to Default` 只重置这一项；仅重置界面时处理前六项，保留歌词。
- 问“能选哪些 / 上一版和现在”：读 [字族与字形清单](references/catalog.md)。按界面、歌词分表，列区域、语言、默认/覆盖、实际验证状态。对比两个版本时查目标提交的 `createFontsMenu` 与对应 CSS；别把旧聊天的个人选择当默认。
- 问“现在用的什么”：经授权在 **Spotify 渲染进程**只读检查对应的 `glassify:font:<id>`、根元素 `--glass-font-<id>` 和目标行的 Computed → Rendered Fonts；无法看客户端时只报代码默认/可选项。不要读取整个存储。

## 分区索引

`groups` 的 `[id, label, fonts]` 决定菜单。每行独立保存，复用字典不代表同步选择。

| 菜单原文 | id | 候选字典 | 重置后 / 生效边界 |
| --- | --- | --- | --- |
| Interface · English | `ui` | `latin` | 无界面覆盖时 Spotify 原生；有其他 UI 覆盖时 `SpotifyMixUI` 起头 |
| Interface · Simplified Chinese | `ui-hans` | `hans` | UI 覆盖时 `PingFang SC`，然后繁中 |
| Interface · Traditional Chinese | `ui-hant` | `hant` | UI 覆盖时按繁中、香港、澳门选 `PingFang TC/HK/MO`；只有一个菜单项 |
| Interface · Japanese | `ui-ja` | `japanese` | UI 覆盖时 `:lang(ja)` 整段走 `Hiragino Sans` 栈 |
| Album & Playlist Titles | `title` | `latin` | 原生或继承 UI；仅专辑/歌单主标题，非艺人名/所有 h1；日文走界面栈 |
| Times & Track Numbers | `mono` | `latin` | 原生或继承 UI；轨号、时长、播放位置、进度提示，启用后等宽数字，不改所有数字 |
| Lyrics · English | `lyrics` | `latin` | `system-ui` 优先，不是强制 SF Pro；非日文行接中文回退 |
| Lyrics · Simplified Chinese | `lyrics-hans` | `hans` | `Songti SC` → `Songti TC` → `PingFang SC` → `PingFang TC` |
| Lyrics · Traditional Chinese | `lyrics-hant` | `hant` | 同样从 `Songti SC` 开始，后接 `Songti TC` → `PingFang TC` → `PingFang SC` |
| Lyrics · Japanese | `lyrics-ja` | `japanese` | `GenRyuMin2 JP` → `Hiragino Mincho ProN` → `Yu Mincho` → `Noto Serif CJK JP` |

`#transcript-panel`、带字幕轨的视频与 `video::cue` 共用歌词字体逻辑，没有第 11 个字幕菜单。韩文、泰文没有独立开关。`mono` 等名称是使用位置，不是强制限制等宽字族。

## 最短改法

1. **新字族**：先验本地家族名和实际字形覆盖。在对应 `families([...])` 加一个名称，例如 `hans` 加 `"LXGW WenKai"` 就能同时出现在简中界面和歌词。只限一个区域时在该 `groups` 行组合独立对象，不污染整个字典。多回退用带引号的 CSS 栈，不把多个名字当一个家族。
2. **指定切体**：用 `face(label, postscript)`，不是把字重写进随意拼出的 family。它在选中/恢复时才创建 `Glassify <label>` 本地 `FontFace`，`weight: "100 900"` 固定该切体，再从 `faces` 删除待加载项。要让当前句随粗细变化，优先选字族。不要打开菜单就枚举加载所有字体。
3. **改默认**：先分清本机偏好还是产品默认。`uiOverrides` 非空才挂 `data-glass-ui-font`；`title`、`mono` 各自有根属性；歌词直接用 CSS 变量回退。要改歌词默认改对应回退，不伪造 localStorage。保留 `html` 捕获的原生三套 Encore 栈和最后一个 UI 覆盖移除后的恢复行为。
4. **改名 / 加分区**：旧显示名用 `previousNames` 做读取迁移，未知值回默认。新增 `groups` 时同步 `apply` 的开关、CSS 消费者、长菜单滚动选择器、独立切换与还原测试。`Choice` 必须是原生 `SubMenu` 的直接子项，见 `glassify-appearance`。

## 字形错乱先分层

- 界面只有 Spotify `lang` / 继承的语言，没有全局文字侦测。无标记的日文歌名未必走日文。保留 `:is(:lang(zh-Hant), :lang(zh-TW))` 等分开的语言匹配；不要以全页 MutationObserver 补无标记的 UI。
- 歌词看 `data-glass-lyric-script` 和整行/翻译边界。日文含汉字、假名、英文和数字时整句优先一个日文字族。简繁共用字、分词、换歌复用和同时挂载见 `glassify-lyrics`。别以修改默认回退掩盖识别错误。
- CSS 栈正确仍混字：检查优先字族是否已覆盖该字符、字体是否安装、具体切体是否缺字。`document.fonts.check` 成功或 `getComputedStyle(...).fontFamily` 命中都不证明实际字形来源。

## 验收

在目标仓库根执行 `sh .agents/skills/glassify-workflow/scripts/test.sh font`；改歌词识别再跑 `lyrics`。现场用普通/高亮/翻译、繁中港澳、日文整句、未标记 UI 检查。切主题、重开、仅重置一项；滚到最长菜单最后一行。字体文件不入库。没有实机验证就明确区分浏览器栈测试与实际字形。
