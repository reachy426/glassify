---
name: glassify-lyrics
description: 排查或调整 Glassify 歌词、全屏 Cinema、侧栏 Now Playing、翻译与逐词高亮。包括共享汉字跳字体、假名、全屏歌词字重与明暗、固定背景、歌词对比度及收缩播放器取色。
---

# 歌词的三条独立路径

先分清改的是 **整行语言**、**当前句绘制** 还是 **页面背景**。主题目录 `Glassify/`；`theme.js` 管标记/取色，`user.css` 管实际层叠。要改字族、字重菜单用 `spicetify-font`；不要改整套 `color.ini` 来修某首歌。

## 从 DOM 找到正确实例

- `lyricRoots` 依次覆盖 `[data-testid="lyrics-container"]`、`[data-testid="lyrics-npv-section"]`、`#lyrics-cinema`。`start` 为三个根分别 `watchSlot`，每个绑定 `watchLyricLanguage`（全屏另加 `watchLyricBrowsing`），卸载各自清理。歌词文字颜色由 CSS 灰阶阶梯统一接管，不再逐元素标记。全屏时普通歌词可能仍挂载；不要合成一次 `querySelector`。
- `lyricColors` 匹配内联背景和 active 同时存在的额外容器；在已知歌词根外补语言监听。`[style*="--lyrics-color-messaging"]` 另接颜色监听。`#transcript-panel` 和字幕轨在 CSS 共享栈，不等于有歌词行检测。
- 先看出现问题的可见节点和祖先，不要只看第一个 DOM 匹配。Spotify 升级后，先从实际正在唱的行和相邻行对照类名，再更新 CSS 与测试夹具。别把一次切歌的文本写死进选择器。

## 中日混排

1. `watchLyricLanguage` 用 `TreeWalker` 收文字，向上合并无 `lang` 的逐词 `span`，即使有 `dir`。同一行只算一次，保留各翻译块独立边界。
2. 含平/片假名或歌词根内有明确日语标记时，整行设 `data-glass-lyric-script="ja"`。无假名的纯汉字不能凭空认定日文。日文栈必须在汉字、标点、英文、数字前一起优先，不能只替换假名。
3. 其余逐行比较 `traditionalOnly` 与 `simplifiedOnly` 命中数，多者标 `hant` / `hans`；每条明确行对本根 `balance` 只投一票。共有汉字/平票行在有净倾向时跟本根，根内明确中文或日文标记不被平票补判覆盖；无倾向回 CSS。不是按 Spotify 界面语言给整首歌盖章。
4. `childList` / `characterData` / `lang` 变化时重算，仅写有变化的标记，复用或移除时清旧值。不要在高亮 class 跳动时重扫全文，也不要恢复整个 UI 的文字扫描。

回归样例：`一切難以` + `挽回` 拆成两段仍为繁体（“挽”不是简体专用）；`一切成灰` 随同区多数，带 `lang="zh-CN"` 的同文翻译不跟；`誰` + `もが、カナ ABC 12` 使用同一日文栈，译文 `每个人` 独立。切到简体歌曲须清掉旧标记。

## 背景与行状态

| 要改的效果 | 入口与约束 |
| --- | --- |
| 主题底色 | 歌词三根 `background` 和 `--lyrics-color-background` 的 **计算值**固定为 `--spice-main`。`--cinema-mode-bg-color-from/to`、`--background-base`、`--cinema-mode-bg-image` 还受电影模式规则约束。禁止写死白色。 |
| 当前句 | `.MFEBmMwUCW5Qmg8VwGim.xp5WpqjB3u9hFHWKn2aE` 字重 700，所有歌词无阴影。 |
| 灰阶文字 | 所有主题的歌词 active/inactive/passed/messaging 由 CSS 强制为 `--spice-text` 及 72%/45% 透明混合，忽略专辑 inline 色；明暗靠全屏不透明度阶梯与字重。 |
| 动态主题 | `data-glass-dynamic` 时歌词根与 cinema 用 main→card/highlight 纵向渐变制造色阶；种子来自 `Spicetify.colorExtractor`，换歌经 `songchange` 重算。 |
| 收缩播放键光晕 | 仅 compact 的 `watchPreview` 读侧栏原生背景 → 播放器 `--preview-color`；浅色再与 `--spice-card` 混。侧栏消失时清理；不是歌词的对比度修正色。 |

颜色监听看根内 `style`、子树替换和 `html` 的 `data-glass-palette` / `data-glass-light`。它也看得见自己的 inline 写入，须先比较；卸载时移除标记及变量。检查换歌、同节点复用、只换主题三种路径。不要因可见背景已固定而删除原始 inline 值。

## 全屏与验收

`watchLyricBrowsing` 在手动滚动时给歌词行的父节点加 `data-glass-lyric-browse`：已唱 700 / 70%，当前 700 / 100%，未唱 700 / 70%。点 Sync、点击歌词跳转、换歌或跟唱重新居中时恢复同步分层。Sync 按钮常驻 DOM，不能仅以节点存在判断。检查浏览时未唱英文与当前句使用相同字体和字重。

全屏歌词可能在 `[style*="--cinema-mode-bg-color-from"]` 内，与 `.over-cinema-scroll` 分属不同子树。不能只测 `#lyrics-cinema`。全屏歌词字重统一为 700；上一句不透明度 50%、更早 35%；未唱首行 75%、其余 50%。由近到远，已唱缩至 92%、90%、85%，未唱缩至 96%、92%、88%，保持左侧对齐。按状态筛选兄弟节点，跳过 `.JraMqx9ZQax6C3ZIaMn2` 空白行。核对实机文字节点的字重和行容器的不透明度。

`.over-cinema-scroll` 所在根固定至窗口边界，普通顶栏与左栏隐藏。`--header-text-color` 容器用三栏居中，空白区可拖动，控件 `no-drag`。`button[value="artwork"][role="radio"]` **已选**时再点才由捕获监听转发给最小化按钮。不要劫持第一次点击、歌词或视频按钮。

运行 `sh .agents/skills/glassify-workflow/scripts/test.sh lyrics`；改字族再跑 `font`。现场对照浅/深、普通/侧栏/全屏、切歌、跳转和翻译。依次记录源色、`--spice-main`、当前行与词节点的最终 `color`、前后普通行和底色；CSS 变量正确不代表字形或歌词层已正确绘制。
