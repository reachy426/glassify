# 字族清单与字形规则

基线 `main` 的 `createFontsMenu`（`b75a439`）。仅指可选菜单项，不保证设备已安装。先看目标版本的 `latin`、`han`、`hans`、`hant`、`japanese`、`gbk` 及生成循环；新改动优先。下文用 `{a,b}` 表示分别展开，非菜单文字。

## 英文、标题、时间 `latin`

- `SF Pro` = `system-ui`；`Neue Montreal` → `PP Neue Montreal`；`New York` = `--glass-serif`；`SF Mono` → `Menlo`。
- `Big Caslon`、`Geist`、`Inter Display`、`Helvetica Neue`、`Georgia`、`Menlo`。
- 仅时间和序号另有 `Geist Mono` → `GeistMono Nerd Font Mono` → `GeistMono Nerd Font`。
- IBM Plex：Sans、Serif、Mono、Math、Sans Condensed、Sans Arabic、Sans Devanagari、Sans Hebrew、Sans KR、Sans Thai、Sans Thai Looped。Sans SC、TC、JP 仅在对应地区的界面及歌词菜单中。
- `Adobe Caslon Pro {Regular,Italic,Semibold,Semibold Italic,Bold,Bold Italic}`，PostScript 为 `ACaslonPro-` 加去空格的切体名。

macOS 的 `New York` 可能不向 Chromium 的 `local()` 暴露。栈为 `Glassify New York` → `New York` → `Georgia`。确实需要时按仓库 `INSTALL.md` 的 **New York** 节，将系统 `NewYork.ttf` 仅在当前主题 `assets/` 下存为 `GlassifyNewYork.ttf`，启用 `overwrite_assets`；CSS 从部署后的 `./GlassifyNewYork.ttf` 加载。检查同名文件和目标目录再操作。不要提交或分发系统及商业字体。

## 简繁共用 `han` + `gbk`

- `Microsoft YaHei UI`、`Microsoft YaHei`、`STKaiti`；`BabelStone Han` 带 `BabelStone Han PUA` 回退，后者不是单独的菜单项。
- `FZYaSong-{B,DB,H,M}-GBK`，`FZJiChuXiangSuS-R-GB`，`FZLanTingYuan-H-GBK`，`FZLanTingKanHei-R-GBK`，`FZLanTingKanSongK`。
- `FZLanTingHei-{B,DB,EB,L,M,R}-GBK`，`FZLanTingHeiS-DB1-GBK`，`FZZhunYuan-M02`，`FZCuYuan-M03`，`FZZongYi-M05`。
- 两个区域各自的 `Lantinghei SC` 或 `Lantinghei TC` 有 `Light / Demibold / Heavy`（`XH / ZH / TH`）。别仅按后缀推断覆盖；新 GB 字体没有实测繁中字形不要放进共用集合。

## 简中专属 `hans`

- `PingFang SC`、`Songti SC`、`Kaiti SC`、`Kai`、`Xingkai SC`、`Yuppy SC`。
- `FZGongYHS-R-GB`、`FZHei-B01S`、`FZLangKuFangTiS`、`FZLiYaHeiS`、`FZShangKuS`、`FZShangKuS-R-GB`、`FZLanTingHeiS-{B,EL,H,HC,HN,R,RC,RN,UL}-GB`。旧名“方正兰亭纤黑”指 `EL`。
- `Sarasa UI SC` 及其切体。

## 繁中专属 `hant`

- `PingFang TC`、`PingFang HK`、`PingFang MO`、`Songti TC`、`Kaiti TC`、`BiauKaiTC`、`BiauKaiHK`、`Xingkai TC`、`Yuppy TC`。
- `TW-Kai` → `TW-Kai-Ext-B` → `TW-Kai-Plus` 为一个选项。
- `GenRyuMin2 TC / TW`、`Sarasa UI TC / HC / CL` 及其切体。

## 日文 `japanese`

`Hiragino Sans`、`Hiragino Mincho ProN`、`YuMincho`、`Noto Serif CJK JP`，以及 `GenRyuMin2 JP / PJP`、`Sarasa UI J` 及其切体。菜单 `YuMincho` 和 CSS 回退 `Yu Mincho` 拼法不同。

## 可展开的切体

| 字族 | 每个区域的选项 | 本地 PostScript 名 |
| --- | --- | --- |
| GenRyuMin2 | 家族 + ExtraLight、Light、Regular、Medium、Semibold、Bold、Heavy、ExtraHeavy | `GenRyuMin2<区域>-{EL,L,R,M,SB,B,H,X}` |
| Sarasa UI | 家族 + ExtraLight、Light、Regular、SemiBold、Bold，各含直/斜体 | `Sarasa-UI-<区域>-<切体>`；Regular 斜体为 `Italic`，其余斜体追加 `-Italic`，菜单用空格 |

基线各字典选项数（不含 Reset）：英文 15、简中 57、繁中 86、日文 33。它们来自字典而非系统字体清单，不能用这些数作为永久测试断言。

## 本机诊断

1. macOS 字体册检查 family、PostScript 名、指定切体；可用 `system_profiler SPFontsDataType` 只筛目标名。安装字体后完全退出再启动 Spotify。若有同名字体，先核对实际加载路径。
2. 在 Spotify DevTools 选中**含文字的叶节点**，看上层的 `lang`、`data-glass-lyric-script`、Computed 字体栈、Rendered Fonts 的名称与 glyph 数。可用 CDP `CSS.getPlatformFontsForNode` 对比整行和逐词 span。不同字符触发不同回退属正常可能性，不能凭截图把所有繁体都判作源流明朝。
3. 分别比较 `誰もが、カナ ABC 12`、`一切難以挽回`、`一切成灰`、`这首歌` 和 `05 / 3:04`；检查指定切体与自动加粗的区别。只有按需选择相应字体才激活本机字体依赖。
