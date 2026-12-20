# Glassify · Customization / 自定义

[安装 main](README.zh-CN.md#手动安装) · [Agent 提示词](README.zh-CN.md#agent-提示词) · [Install main](README.md#manual-installation) · [Agent prompt](README.md#agent-prompt)

## 添加字体和配色

已有选项直接在 **头像 → Appearance** 里选。以下示例只用于新增菜单项，文件位于 `Themes/Glassify/`。

**字体**：先在系统安装字体。在 `theme.js` 的 `createFontsMenu` 中，将字体家族名加到对应语种的 `families([...])` 列表。例如在 `hans` 的列表中加入 `"LXGW WenKai"`，即可在简体中文界面和歌词中分别选用。

| 英文 | 简体中文 | 繁体中文 | 日文 |
| --- | --- | --- | --- |
| `latin` | `hans` | `hant` | `japanese` |

**配色**：以新增暖白色 `Paper` 为例。

1. 在 `color.ini` 中复制完整的 `[Grok Day]` 段，命名为 `[Paper]`。只在新段中把 `f5f5f5` 换成 `fffaf0`。
2. 在 `theme.js` 的 `palettes` 中复制 `"grok day"` 那一行，把键名改成 `"paper"`、显示名改成 `"Paper"`，同样替换色值。颜色顺序必须与 `colorTokens` 一致。

保存后运行一次 `spicetify apply`。新字体在 **Fonts**，新配色在 **Themes → Light → Paper**。深浅分组由主背景亮度决定。

## Add fonts and palettes

Choose existing options in **profile picture → Appearance**. Only edit files in `Themes/Glassify/` to add new choices.

**Font:** Install the font on your system. In `theme.js`, find `createFontsMenu` and add its family name to the appropriate `families([...])` list: `latin` (English), `hans` (Simplified Chinese), `hant` (Traditional Chinese) or `japanese`. For example, adding `"LXGW WenKai"` to `hans` makes it available separately for the Simplified Chinese interface and lyrics.

**Palette:** To add a warm white palette called `Paper`:

1. In `color.ini`, copy the complete `[Grok Day]` section as `[Paper]`. Replace `f5f5f5` with `fffaf0` in the copy only.
2. In `theme.js`, duplicate the `"grok day"` row in `palettes`. Change the key to `"paper"`, the display name to `"Paper"` and replace the same color. Keep the values in `colorTokens` order.

Save and run `spicetify apply` once. Find the new font under **Fonts** and the palette under **Themes → Light → Paper**. The main background determines the light or dark group.

## New York

**macOS · 可选。** 如系统内置的 New York 无法直接加载，安装 Glassify 后执行以下命令，再到 **Appearance → Fonts** 选择 **New York**。仅供本机使用，请勿随主题分发字体。

**Optional on macOS.** If Spotify cannot load the system New York font by name, run these commands after installing Glassify. Select **New York** under **Appearance → Fonts**. Keep the font local; do not redistribute it.

```sh
assets="$(spicetify path -s folder)/assets"
mkdir -p "$assets"
cp /System/Library/Fonts/NewYork.ttf "$assets/GlassifyNewYork.ttf"
spicetify config overwrite_assets 1
spicetify apply
```
