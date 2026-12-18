# Glassify

[English](README.md) · 简体中文

Glassify 是一款适用于 Spotify 桌面客户端的 [Spicetify](https://spicetify.app/) 主题。你可以展开资料库、折叠为封面栏，或让它完全隐藏。浮动播放栏始终居中，不会随侧栏宽度改变。

## 玻璃分支性能实测

| 分支 | 前台静止播放 | 失焦播放 | 最近搜索展开 | 连续滚动 | RSS 范围（MiB） |
| --- | ---: | ---: | ---: | ---: | ---: |
| `blurred` | 40.8% | 15.0% | 45.3% | 108.1% | 1690–1918 |
| `blur-all` | 43.7% | 20.3% | 44.7% | 107.3% | 1780–1997 |

**与原生 Spotify 对比（另测，完整播放栏）：** 静止播放时，`blur-all` 的 CPU 占用为 52.0%，比原生的 27.0% 高 25.0 个百分点。连续滚动时为 107.6%，比原生的 104.0% 高 3.6 个百分点。差值包含 Spicetify 本身的开销。

**设计目标：极速滚动（Ultra-fast）。** 在这台 Mac 上，`blur-all` 每秒收到 102–105 次动画帧回调，原生为 107–111 次。回调次数不等于屏幕实际显示的帧数。此次对照与上表分开采样，原生测两轮、主题测三轮，每个场景每轮两秒，CPU 取一秒样本的中位数。

**测试条件：** Apple M5 Pro，macOS 27.3，Spotify 1.3.14.3042。首页持续播放音乐，窗口为 1056 × 672 CSS 像素，左侧为封面窄栏，底部为完整播放栏，右栏收起，无视频播放。最近搜索有 30 条记录；滚动时每秒向下 780 像素再回到原位。

**读数说明：** 两轮测试的分支顺序相反，每格取 4 个一秒样本的中位数。CPU 包含 Spotify 主进程和辅助进程，并非主题单独占用，100% 代表一个核心。RSS 是各进程常驻内存之和在所有场景中的范围，受缓存影响，共享内存可能重复计入。短时结果不代表 GPU 占用或续航。

## 选择分支

| 分支 | Spotify 在前台 | 切换到其他应用后 |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | 顶栏、侧栏和播放栏使用玻璃效果 | 保留玻璃效果，页面不变暗 |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | 顶栏、侧栏和播放栏使用玻璃效果 | 关闭玻璃效果，仅深色配色压暗主内容 |
| [main](https://github.com/reachy426/glassify/tree/main)（默认） | 仅完整播放栏保留玻璃效果。展开资料库时压暗主内容，播放栏自动收缩 | 关闭玻璃效果，压暗主内容 |

**blur-all**：切换到其他应用后，顶栏、侧栏和完整播放栏仍保留玻璃效果，不额外压暗主内容。

![每周新发现：吸顶曲目表头和完整玻璃播放栏](Screenshots/playlist.png)

![展开资料库后，播放栏自动收缩](Screenshots/library.png)

![最近搜索双列显示，背景全窗口模糊](Screenshots/search.png)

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

默认使用 `Glass-dark`。另有 12 套配色可与玻璃效果搭配，见[全部配色与切换命令](https://github.com/reachy426/glassify/blob/main/INSTALL.md)。

### 手动安装

1. 安装 Spotify 桌面版和 [Spicetify](https://spicetify.app/docs/advanced-usage/installation/)，然后[下载 blur-all 分支 ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) 并解压。
2. 在终端或 PowerShell 运行 `spicetify path userdata`，打开输出的目录。把解压后的 `Glassify` 文件夹复制到其中的 `Themes` 下，确认路径为 `Themes/Glassify/user.css`。
3. 运行以下两条命令启用主题：

```sh
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

首次使用若提示需要备份，把第二条命令换成 `spicetify backup apply`。

### AI 安装提示词

把这段话发给能操作你电脑的 AI 助手：

> 请用 Spicetify 帮我安装并启用 Spotify 桌面主题 Glassify (https://github.com/reachy426/glassify/tree/blur-all/Glassify)。只复制该目录下的三个文件到 Spicetify 的 Themes/Glassify，选用 Glass-dark，启用主题 CSS、JS 和配色替换，应用后确认生效。保留其他自定义设置。

## 致谢

- Glassify 的设计灵感和初始代码来自 [john-json 的 twinni6glass](https://github.com/john-json/twinni6glass)。
- 原主题基于 [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish)。
- 原版展示使用了 [ohitstom 提供的 No Controls 扩展](https://github.com/ohitstom/spicetify-extensions)，该扩展并非必需。

## 许可证

Glassify 的原创部分采用 [MIT 许可证](LICENSE)。上游代码和第三方素材仍遵循各自的许可条款。
