# Glassify installation · 全部主题与配色安装指南

Choose **one** ZIP. For light themes or Ghostty palettes, use **solarized**.  
只需下载一个版本。要用浅色主题或 Ghostty 配色，请选 **solarized**。

| Download · 下载 | Appearance · 效果 | Default · 默认配色 |
| --- | --- | --- |
| [main ZIP](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) | Glass player only · 仅播放栏使用玻璃效果 | `Glass-dark` |
| [blurred ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | Glass navigation, sidebars and player while focused · 窗口失焦时关闭玻璃效果并压暗页面 | `Glass-dark` |
| [blur-all ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | Always-on glass · 顶栏、侧栏和播放栏始终保留玻璃效果 | `Glass-dark` |
| [solarized ZIP](https://github.com/reachy426/glassify/archive/refs/heads/solarized.zip) | Solarized Dark and Ghostty palettes · 浅色配色不压暗页面 | `Solarized-dark` |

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

**solarized** — Replace `Solarized-dark` with any name below. Quote names with spaces.  
可直接将 `Solarized-dark` 换成下表中的配色名，含空格的名称请加双引号。

```sh
spicetify config current_theme Glassify color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

If prompted for an initial backup, run `spicetify backup apply` instead of `spicetify apply`.  
首次使用若提示需要备份，把第二条命令换成 `spicetify backup apply`。

## 3. Switch palettes · 切换配色

On **solarized**, run one command below, then `spicetify apply`. No need to download again.  
已安装 **solarized** 时，从下表选一条命令运行，再执行 `spicetify apply`，无需重新下载。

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

**Switching branches?** Back up any customizations, replace all three files with those from the new ZIP, then repeat step 2. Changing `color_scheme` alone does not switch branches.  
**切换分支时**，先备份自定义修改，再用新版本的三个文件替换旧文件，重新执行第 2 步。只改 `color_scheme` 不会切换分支。
