# Glassify 使用指南

[返回主页](README.zh-CN.md) · [English](GUIDE.md) · [自定义字体和配色](INSTALL.md#添加字体和配色) · [更新与排查](#更新与排查)

## 外观设置

打开 **头像 → Appearance**。选项立即生效并保存，菜单保持展开。可以连续试选，比较完点击菜单外部关闭。

| 菜单 | 用法 |
| --- | --- |
| **Themes → Follow System** | 跟随系统：浅色用 Grok Day，深色用 Glass Dark。 |
| **Themes → Light / Dark** | 52 套浅色、58 套深色。[查看色值和排行](PALETTES.md) |
| **Dynamic Dark / Dynamic Light** | 位于 Themes 顶层。背景、面板与强调色由当前专辑色生成色阶，歌词为纵向渐变底色，随歌曲变化。 |
| **Pure White / OLED Black** | 纯白或纯黑背景。歌词和收缩控制栏不取专辑色，封面与 Canvas 保留原色。 |
| **Effects → Standard** | 默认仅完整播放栏使用玻璃，导航栏和侧栏透明。 |
| **Effects → Blur** | 导航栏、侧栏、搜索和菜单也使用玻璃，切换到其他应用后关闭。 |
| **Effects → Blur All** | 切换到其他应用后仍保留玻璃，不额外压暗页面。 |

配色与玻璃效果独立。Standard 和 Blur 在窗口失焦时会压暗深色界面，浅色界面不变。`blurred` 和 `blur-all` 是测试分支，使用上述效果不需要另行安装。

## 字体与歌词

在 **Appearance → Fonts** 中选择使用区域，再选择字体。**Reset to Default** 只重置该区域。

- **Interface / Lyrics**：界面和歌词的英文、简体、繁体、日文可以分别设置。想让中日文字形风格接近，可以分别试用 Sarasa UI SC、TC、J。
- **Album & Playlist Titles / Times & Track Numbers**：分别控制专辑与歌单大标题、时间与曲目序号。
- 界面默认使用 Spotify 字体，按 Spotify 的语言标记选择对应字形。未标记的曲名继承界面语言，不扫描文字猜测语种。
- 歌词会识别假名和简繁用字。中文默认优先使用 Songti SC，日文优先使用 GenRyuMin2 JP，英文使用系统界面字体。
- 英文界面、标题和英文歌词可选 **Geist**。时间和曲目序号（**Times & Track Numbers**）还可选 **Geist Mono**。
- [IBM Plex](https://github.com/IBM/plex) 的 Sans SC、TC、JP 分别在简中、繁中、日文菜单中。其他字族（含 Mono 和 Math）可在英文界面、英文歌词、标题、时间和曲目序号中选择。
- 全屏歌词统一字号，字重 700。已唱歌词使用 Spotify 默认不透明度，当前句为 100%，未唱为 96%，手动滚动时保持不变。点击 **Sync** 恢复跟唱。

字体需安装在本机。选中后看不到变化时，先核对字体家族名和字重，再重启 Spotify。未列出的字体见[添加方法](INSTALL.md#添加字体和配色)。macOS 用户也可[启用 New York](INSTALL.md#new-york)。

## 播放栏与资料库

点击播放键上方的圆点循环切换：**固定**（实心点）常驻显示；**自动隐藏**（空心环）在滚动时隐藏，停止后恢复；**收缩**（环中点）只显示控件和曲目信息。鼠标移到播放控件上，歌名会暂时换成音量条。拖动调节音量，也可用 Tab 聚焦后按方向键微调。窗口底边仍是播放进度条。

| 后退键旁的侧栏按钮 | 操作 |
| --- | --- |
| 左击 | 显示或隐藏封面窄栏。 |
| 右击，或聚焦后按 Shift+Enter | 显示或隐藏完整资料库。展开时播放栏临时收缩，关闭后恢复手动选择。 |

进入歌单、专辑或艺人页时左栏自动隐藏。窗口宽度达到 960 CSS 像素时，最近搜索可分两列显示。

## 正在播放

拖动右侧面板边缘调整宽度，Canvas 铺满面板但不超出窗口。静音循环视频滚出视野、面板收起或窗口最小化时会暂停；重新可见且歌曲仍在播放时继续。大图模式下点击唱片图标显示封面，再点一次返回浏览。

## 更新与排查

- **更新主题**：用 `spicetify path -s folder` 找到当前主题目录。备份自定义内容后，从 [main 压缩包](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) 一起更新 `color.ini`、`theme.js` 和 `user.css`，保留本机的 `assets`，再运行 `spicetify apply`。不想立即中断播放可用 `spicetify apply -n`，稍后重启。
- **首次提示需要备份**：将安装步骤中的最后一条命令换为 `spicetify backup apply`。
- **看不到 Appearance**：运行 `spicetify config current_theme`。输出应与 `Themes` 下的文件夹名相同，三个主题文件须直接放在该目录下。确认脚本注入已启用：`spicetify config inject_theme_js 1`，然后运行 `spicetify apply`。
- **提示找不到配色**：按[基础配色说明](PALETTES.md#base-palette)恢复，再在菜单中选择想用的配色。
