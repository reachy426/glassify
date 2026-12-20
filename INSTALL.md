# Glassify installation · 全部主题与配色安装指南

Choose **one** ZIP. All three include the same 13 palettes. For transparent navigation and system appearance, choose **main**.

只需下载一个版本，三个版本均含 13 套配色。需要透明导航栏及跟随系统外观时，选择 **main**。

| Download · 下载 | Appearance · 效果 | Default · 默认配色 |
| --- | --- | --- |
| [main ZIP](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) | Glass player only · 仅播放栏使用玻璃效果 | Follow System · 跟随系统 |
| [blurred ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | Glass navigation, sidebars and player while focused · 失焦时关闭玻璃，仅深色配色压暗页面 | `Glass-dark` |
| [blur-all ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | Always-on glass · 顶栏、侧栏和播放栏始终保留玻璃效果 | `Glass-dark` |

## 1. Copy the theme · 安装主题文件

Install Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/). Unzip your download. In Terminal or PowerShell, run:  
安装 Spotify 桌面版和 Spicetify，解压下载的 ZIP。在终端或 PowerShell 中运行：

```sh
spicetify path userdata
```

Open the printed directory. Copy the inner `Glassify` folder into `Themes`. Check that `Themes/Glassify/` directly contains `color.ini`, `user.css` and `theme.js`.  
打开命令输出的目录，把解压后的内层 `Glassify` 文件夹放进 `Themes`。确认上述三个文件直接位于 `Themes/Glassify/`，不要多套一层目录。

## 2. Enable one version · 启用所选版本

**main / blurred / blur-all**

```sh
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

### New York

**main · macOS** — Chromium cannot select Apple's hidden New York family by name. To use the system font locally for album and playlist headings, run the following after selecting the theme. Without it, Latin text falls back to Georgia. Do not distribute the font with the theme.

**main · macOS** — Chromium 无法按名称直接调用系统内置的 New York。选定主题后运行以下命令，仅在本机为专辑和歌单大标题启用。未启用时英文大标题回退到 Georgia。请勿打包分发苹果字体。

```sh
assets="$(spicetify path -s folder)/assets"
mkdir -p "$assets"
cp /System/Library/Fonts/NewYork.ttf "$assets/GlassifyNewYork.ttf"
spicetify config overwrite_assets 1
spicetify apply
```

### Solarized Dark

**Solarized Dark on main:** Use the same ZIP as above. To migrate, replace all three files with those from **main**, keeping the installed folder name. Substitute that name for `Glassify` below.

**在 main 上使用 Solarized Dark**：原独立分支已合并。请用 **main** 的三个文件替换旧文件，保留目录名，并将下面的 `Glassify` 换成实际目录名。

```sh
spicetify config current_theme Glassify color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

If prompted for an initial backup, run `spicetify backup apply` instead of `spicetify apply`.  
首次使用若提示需要备份，把第二条命令换成 `spicetify backup apply`。

## 3. Switch palettes · 切换配色

**main**: Open **profile picture → Appearance → Themes**. Choose **Follow System** (Grok Day in light mode, Glass Dark in dark mode) or any of the 13 palettes. Changes are immediate, including lyrics, and persist across restarts. No terminal command is needed after installation.

**main**：打开 **头像 → Appearance → Themes**，选择跟随系统（浅色 Grok Day，深色 Glass Dark），或直接选择下表任意配色及 Glass Dark。界面和歌词立即切换，重启后保留，无需再执行终端命令。

For commands, run `spicetify enable-devtools` in Terminal, then open **Spotify → DevTools → Console** (macOS: `Cmd+Option+I`; Windows/Linux: `Ctrl+Shift+I`). Run one line below to save the preference and reload Spotify. No `spicetify apply` needed.

也可在终端执行 `spicetify enable-devtools`，然后在 **Spotify 客户端** 按上述快捷键打开 **Console**。以下命令选一条运行，保存偏好并重新加载，不要粘贴到终端。多版本并存与配置排查见 [README](README.md#switch-branches-and-colors) · [中文说明](README.zh-CN.md#切换分支与配色)。

| 外观 | Spotify 控制台命令（只运行一行） |
| --- | --- |
| Glass Dark（深色） | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Grok Day（浅色） | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System（跟随系统） | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

The CLI selects the base palette. On **main**, Appearance stays available with every base. Menu choices are remembered separately for each base. The Console shortcuts above assume the default `Glass-dark` base.

终端命令设置基础配色。**main** 的所有基础配色都能打开 Appearance，每个基础配色分别记住菜单选择。上方控制台快捷命令适用于默认的 `Glass-dark` 基础配色。

| Palette · 配色 | Command · 命令 |
| --- | --- |
| Grok Day (light · 浅色) | `spicetify config color_scheme "Grok Day"` |
| GitHub (light · 浅色) | `spicetify config color_scheme GitHub` |
| Nord Light (light · 浅色) | `spicetify config color_scheme "Nord Light"` |
| Solarized Dark | `spicetify config color_scheme Solarized-dark` |
| Urple | `spicetify config color_scheme Urple` |
| Hardcore | `spicetify config color_scheme Hardcore` |
| Cyberpunk | `spicetify config color_scheme Cyberpunk` |
| Adventure Time | `spicetify config color_scheme "Adventure Time"` |
| Alien Blood | `spicetify config color_scheme "Alien Blood"` |
| Black Metal | `spicetify config color_scheme "Black Metal"` |
| C64 | `spicetify config color_scheme C64` |
| Django | `spicetify config color_scheme Django` |

Run `spicetify config color_scheme Glass-dark` followed by `spicetify apply` to return to the default base. On **main**, select **Appearance → Themes → Follow System** to resume automatic switching.

执行上述命令恢复默认基础配色。在 **main** 中选择 **Appearance → Themes → Follow System** 即可恢复跟随系统。

**Switching branches?** Back up any customizations, replace all three files with those from the new ZIP, then repeat step 2. Changing `color_scheme` alone does not switch branches.  
**切换分支时**，先备份自定义修改，再用新版本的三个文件替换旧文件，重新执行第 2 步。只改 `color_scheme` 不会切换分支。
