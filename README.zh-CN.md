# Glassify

[English](README.md) · 简体中文

Glassify 是一款适用于 Spotify 桌面客户端的 [Spicetify](https://spicetify.app/) 主题，提供深色和浅色两套配色。你可以展开资料库、折叠为封面栏，或让它完全隐藏。浮动播放栏始终居中，不会随侧栏宽度改变。

## 选择分支

| 分支 | Spotify 在前台 | 切换到其他应用后 |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | 顶栏、侧栏和播放栏使用玻璃效果 | 保留玻璃效果，页面不变暗 |
| [main](https://github.com/reachy426/glassify/tree/main)（默认） | 顶栏、侧栏和播放栏使用玻璃效果 | 关闭玻璃效果，压暗主内容 |
| [low-cost](https://github.com/reachy426/glassify/tree/low-cost) | 仅播放栏保留玻璃效果。展开资料库时压暗主内容，收起后滚动页面时顶栏内显示渐变 | 关闭玻璃效果，压暗主内容 |

**low-cost**：顶栏和侧栏透明，艺人页的背景图可以直接延伸到窗口顶部。

![low-cost 分支的 Husbands 艺人页，右侧显示正在播放的 Nameless One，底部保留玻璃播放栏](Screenshots/husbands.png)

**main**：顶栏和侧栏共用一层玻璃，滚动时可以透过模糊背景看到封面和页面配色。

![main 分支的 Best of .ORG 2026 歌单页，左栏隐藏，右栏和播放栏可见](Screenshots/playlist.png)

## 使用方式

### 资料库的三种状态

- **完全隐藏**：打开歌单、专辑或艺人页时，左栏连同封面图标一起隐藏。点击后退键旁的侧栏按钮即可恢复。
- **封面栏**：点击「你的资料库」旁的图标，切换到只显示封面和艺人头像的窄栏。再次点击即可展开。
- **完整资料库**：在当前页面上方浏览、搜索和筛选收藏，不会挤动下方内容。`low-cost` 会将主内容压暗 80%，资料库和播放控件保持原亮度。

![Daily Mix 2 页面左侧显示封面栏，右侧显示歌词](Screenshots/cover-rail.png)

### 浮动播放栏

在 `main` 和 `low-cost` 中，播放栏默认常驻。点击收藏按钮旁的「自动隐藏播放栏」，滚动页面或展开资料库时播放栏就会收起。把鼠标移到窗口底边，或用 Tab 键将焦点移到播放控件上，即可再次显示。再点一次即可关闭自动隐藏，主题会记住你的选择。

在 `blur-all` 中，展开资料库时播放栏会自动收起。

![展开资料库后的 Discover Weekly 页面，播放栏已隐藏，右栏收为箭头](Screenshots/library.png)

### 浏览与播放

- 收起「正在播放」后，右侧只保留一条窄边。点击箭头即可重新展开。
- 在 `main` 和 `low-cost` 中，Canvas 动态封面滚出可视区域、右栏收起或 Spotify 最小化时，视频会暂停。重新可见且音乐仍在播放时，视频会继续播放。
- 这两个分支在窗口失焦时保留左栏封面、艺人头像和播放控件，暂时隐藏播放栏里的封面。切回 Spotify 后自动恢复。
- 在 `low-cost` 中，左栏收窄或隐藏后向下滚动，顶栏内会出现静态渐变，回到页首后消失。打开搜索框时背景会变暗，最近搜索列表会根据记录数量和窗口高度调整。
- 主页筛选按钮独立浮在内容上方。macOS 上的导航按钮与窗口控制按钮对齐。

## 安装

请先安装 Spotify 桌面客户端，并按[官方说明](https://spicetify.app/docs/advanced-usage/installation/)配置 Spicetify。

以下命令安装 `blur-all`。若要安装其他版本，把 `--branch` 后的分支名换成 `main` 或 `low-cost`。

### macOS 和 Linux

```bash
git clone --branch blur-all https://github.com/reachy426/glassify.git
cd glassify
theme_dir="$(dirname "$(spicetify -c)")/Themes"
mkdir -p "$theme_dir"
cp -R Glassify "$theme_dir/"
```

### Windows（PowerShell）

```powershell
git clone --branch blur-all https://github.com/reachy426/glassify.git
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

## 致谢

- Glassify 的设计灵感和初始代码来自 [john-json 的 twinni6glass](https://github.com/john-json/twinni6glass)。
- 原主题基于 [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish)。
- 原版展示使用了 [ohitstom 提供的 No Controls 扩展](https://github.com/ohitstom/spicetify-extensions)，该扩展并非必需。

## 许可证

Glassify 的原创部分采用 [MIT 许可证](LICENSE)。上游代码和第三方素材仍遵循各自的许可条款。
