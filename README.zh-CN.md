# Glassify

[English](README.md) · 简体中文

Glassify 是一款适用于 Spotify 桌面客户端的 [Spicetify](https://spicetify.app/) 主题，提供深色和浅色两套配色。你可以展开资料库、折叠为封面栏，或让它完全隐藏。浮动播放栏始终居中，不会随侧栏宽度改变。

## 播放时的性能开销

这台 Mac 上，`main` 使用完整播放栏时，前台静止播放的 CPU 占用为 **25.5%**。收缩播放栏在滚动时占用略低，静止播放时则略高。本次只复测了 `main`，两个玻璃分支保留上次数据供参考。

| 分支 | 前台静止播放 | 失焦播放 | 最近搜索展开 | 连续滚动 | RSS 范围（MiB） |
| --- | ---: | ---: | ---: | ---: | ---: |
| `main` · 完整播放栏 | 25.5% | 12.8% | 27.5% | 85.0% | 1315–1374 |
| `main` · 收缩播放栏 | 27.9% | 15.1% | 28.0% | 81.4% | 1282–1379 |
| `blurred` · 上次测试，完整播放栏 | 40.8% | 15.0% | 45.3% | 108.1% | 1690–1918 |
| `blur-all` · 上次测试，完整播放栏 | 43.7% | 20.3% | 44.7% | 107.3% | 1780–1997 |

**测试条件：** Apple M5 Pro，macOS 27.3，Spotify 1.3.14.3042。首页持续播放音乐，窗口为 1056 × 672 CSS 像素，左侧为封面窄栏，右栏收起，无视频播放。最近搜索有 30 条记录；滚动时每秒向下 780 像素再回到原位。`main` 的两种播放栏模式均以零音量播放同一首歌。

**读数说明：** 两轮测试顺序相反，每格取 4 个一秒样本的中位数。CPU 包含 Spotify 主进程和辅助进程，并非主题单独占用，100% 代表一个核心。RSS 是各进程常驻内存之和在所有场景中的范围，受缓存影响，共享内存可能重复计入。短时结果不代表 GPU 占用或续航。

## 选择分支

| 分支 | Spotify 在前台 | 切换到其他应用后 |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | 顶栏、侧栏和播放栏使用玻璃效果 | 保留玻璃效果，页面不变暗 |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | 顶栏、侧栏和播放栏使用玻璃效果 | 关闭玻璃效果，压暗主内容 |
| [main](https://github.com/reachy426/glassify/tree/main)（默认） | 仅完整播放栏保留玻璃效果。展开资料库时压暗主内容，播放栏自动收缩 | 关闭玻璃效果，压暗主内容 |

**main**：顶栏和侧栏透明，艺人页的背景图可以直接延伸到窗口顶部。

![鱼韵艺人页，右侧显示《怪獣》歌词，底部为完整玻璃播放栏](Screenshots/sakanaction.png)

![窗口失焦时的鱼韵艺人页、左侧封面栏与收缩播放控件](Screenshots/sakanaction-compact.png)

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

请使用带有新版资料库的 Spotify 桌面客户端，并按[官方说明](https://spicetify.app/docs/advanced-usage/installation/)配置 Spicetify。`main` 不再支持旧版侧栏及自定义文件夹封面，不会删除已保存的图片。

以下命令安装 `main`。若要安装其他版本，把 `--branch` 后的分支名换成 `blurred` 或 `blur-all`。

### macOS 和 Linux

```bash
git clone --branch main https://github.com/reachy426/glassify.git
cd glassify
theme_dir="$(dirname "$(spicetify -c)")/Themes"
mkdir -p "$theme_dir"
cp -R Glassify "$theme_dir/"
```

### Windows（PowerShell）

```powershell
git clone --branch main https://github.com/reachy426/glassify.git
Set-Location glassify
$themeDir = Join-Path (Split-Path (spicetify -c)) "Themes"
New-Item -ItemType Directory -Force -Path $themeDir | Out-Null
Copy-Item -Recurse -Force .\Glassify $themeDir
```

### 启用主题

```text
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

请保持 `inject_theme_js` 开启，侧栏按钮和进入详情页时自动隐藏资料库的功能依赖它。首次使用时，如果 Spicetify 提示需要备份，请改用 `spicetify backup apply`。主题没有立即生效时，请重启 Spotify。

切换浅色模式：运行 `spicetify config color_scheme Glass-light`，再运行 `spicetify apply`。切回深色时将 `Glass-light` 换成 `Glass-dark`。

恢复原版客户端：运行 `spicetify restore`。**这也会移除客户端上的其他 Spicetify 自定义设置。**

## 浏览器测试

安装 Node.js 后，依次运行 `cd tests`、`npm ci`、`npx playwright install chromium --only-shell` 和 `npm test`。测试在独立浏览器中运行，无需登录 Spotify。

## 致谢

- Glassify 的设计灵感和初始代码来自 [john-json 的 twinni6glass](https://github.com/john-json/twinni6glass)。
- 原主题基于 [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish)。
- 原版展示使用了 [ohitstom 提供的 No Controls 扩展](https://github.com/ohitstom/spicetify-extensions)，该扩展并非必需。

## 许可证

Glassify 的原创部分采用 [MIT 许可证](LICENSE)。上游代码和第三方素材仍遵循各自的许可条款。
