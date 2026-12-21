# Glassify

[English](README.md) · [手动安装](#手动安装) · [Agent 提示词](#agent-提示词) · [使用指南](GUIDE.zh-CN.md) · [自定义](INSTALL.md#添加字体和配色) · [配色参考](PALETTES.md)

Spotify 桌面主题。安装后在 **头像 → Appearance** 切换配色、玻璃效果和字体。

![NIKI 艺人页、右侧《La La Lost You》歌词与收缩播放栏](Screenshots/niki.png)

## 手动安装

1. 安装 [Spicetify](https://spicetify.app/docs/advanced-usage/installation/)，[下载 main](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) 并解压。
2. 运行 `spicetify path userdata`，将内层 `Glassify` 文件夹复制到输出目录的 `Themes` 下。
3. 执行：

```sh
spicetify config current_theme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

## Agent 提示词

```text
用 Spicetify 安装或更新 https://github.com/reachy426/glassify 的 main 分支。
保留我的设置和本地修改，应用后验证 Appearance 菜单可用。
可选：向菜单添加 [字体名和语种]、[配色名和参考文件]，不改变当前选择。
```

[查看 Agent 技能](.agents/skills/)。将所需技能的整个文件夹复制到 Agent 的技能目录（Pi 和 omp 共用 `~/.agents/skills/`）即可复用。附带脚本请在 Glassify 仓库根目录运行。

## 截图与操作说明

点击播放键上方的圆点切换固定、自动隐藏和收缩。左击后退键旁的侧栏按钮切换封面窄栏，右击切换完整资料库。

| 完整播放栏与日文歌词 | 收缩播放栏与 Canvas |
| --- | --- |
| ![鱼韵艺人页，右侧显示日文歌词](Screenshots/sakanaction.png) | ![鱼韵艺人页，播放控件收缩到底部中央](Screenshots/sakanaction-compact.png) |
| **封面窄栏** | **完整资料库，播放栏自动收缩** |
| ![通过左侧一列封面切换收藏](Screenshots/cover-rail.png) | ![在歌单上方展开资料库和筛选器](Screenshots/library.png) |
| **歌单滚动时固定表头** | **宽窗口双列搜索** |
| ![每周新发现歌单与玻璃播放栏](Screenshots/playlist.png) | ![模糊背景上的最近搜索](Screenshots/search.png) |
| **艺人头图延伸至导航栏** | **全屏歌词，切歌时底色不变** |
| ![Husbands 演出照片与右侧视频](Screenshots/husbands.png) | ![深色背景上高亮当前歌词](Screenshots/fullscreen-lyrics.png) |

![已点赞的歌曲、收缩播放栏与 Canvas](Screenshots/grok-day-liked-songs.png)

<details>
<summary>早期界面截图</summary>

![主页与外观菜单](Screenshots/appearance-solarized-dark.png)

</details>

## 全屏歌词

全屏歌词采用紧凑行距，统一加粗。当前句保持原大小，上下两侧按距离依次缩至 96%、92%、88%，所有行左侧对齐。已唱的歌词逐渐淡出，未唱的歌词稍亮，方便提前看下一句。底色跟随主题，不随歌曲变化。

![浅色主题下，当前句“Down to the wire”加粗，上下歌词逐级变淡](Screenshots/fullscreen-lyrics-light.png)

| 位置 | 字重 | 不透明度 |
| --- | ---: | ---: |
| 上上句及更早 | 700 | 15% |
| 上一句 | 700 | 35% |
| **当前句** | **700** | **100%** |
| 下一句 | 700 | 75% |
| 后续未唱 | 700 | 50% |

手动浏览时字重不变，已唱和未唱歌词的不透明度统一为 70%，当前句保持 100%。点击 **Sync** 恢复上表分层。

所有语言共用这套设置，间奏空行不计入句数。实际粗细取决于所选字体支持的字重。

## 致谢与许可

基于 [twinni6glass](https://github.com/john-json/twinni6glass) 与 [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish)。配色参考 [Ghostty](https://ghostty.org/docs/features/theme) 和 [VS Code、Obsidian、Neovim 社区主题](PALETTES.md#additional-palettes--补充配色)。原版展示使用了 [No Controls](https://github.com/ohitstom/spicetify-extensions)。原创部分采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)，第三方素材保留原许可。
