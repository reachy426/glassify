# Glassify

[简体中文](README.zh-CN.md) · [Install](#manual-installation) · [Agent prompt](#agent-prompt) · [User guide](GUIDE.md) · [Customize](INSTALL.md#add-fonts-and-palettes) · [Palettes](PALETTES.md)

A Spotify desktop theme. Change colors, glass effects and fonts under **profile picture → Appearance**.

![NIKI artist page with La La Lost You in Now Playing and compact controls](Screenshots/niki.png)

## Manual installation

1. Install [Spicetify](https://spicetify.app/docs/advanced-usage/installation/). [Download main](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) and unzip it.
2. Run `spicetify path userdata`. Copy the inner `Glassify` folder into `Themes` in the printed directory.
3. Run:

```sh
spicetify config current_theme Glassify inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

## Agent prompt

```text
Use Spicetify to install or update the main branch of https://github.com/reachy426/glassify.
Preserve my settings and local edits. Apply and verify that Appearance opens.
Optional: add [font family and language] and [palette name and reference file] without changing my selections.
```

Browse the [agent skills](.agents/skills/). To reuse one, copy its entire folder into your agent’s skills directory (`~/.agents/skills/` for Pi and omp). Run bundled scripts from the Glassify repository root.

## Screenshots

Click the dot above Play to cycle through Fixed, Auto-hide and Compact. Click the sidebar button next to Back to toggle covers, or right-click for the full library.

| Full player and Japanese lyrics | Compact player and Canvas |
| --- | --- |
| ![Sakanaction artist page with Japanese lyrics in Now Playing](Screenshots/sakanaction.png) | ![Sakanaction with compact controls centered at the bottom](Screenshots/sakanaction-compact.png) |
| **Cover rail** | **Full library with automatic compact controls** |
| ![A narrow column of album covers](Screenshots/cover-rail.png) | ![Library filters over a playlist](Screenshots/library.png) |
| **Pinned playlist headings** | **Two-column search in wide windows** |
| ![Discover Weekly above the glass player](Screenshots/playlist.png) | ![Recent searches over a blurred background](Screenshots/search.png) |
| **Artist artwork behind navigation** | **Fullscreen lyrics with a fixed palette background** |
| ![Husbands concert photo beside a Canvas video](Screenshots/husbands.png) | ![Current line highlighted on a dark background](Screenshots/fullscreen-lyrics.png) |

![Liked Songs with compact controls and Canvas](Screenshots/grok-day-liked-songs.png)

<details>
<summary>Earlier interface</summary>

![Home and the Appearance menu](Screenshots/appearance-solarized-dark.png)

</details>

## Fullscreen lyrics

Fullscreen lyrics use tighter spacing and a single bold weight. The current line stays full size. Lines above and below it shrink to 96%, 92%, then 88%, shifting slightly right at each step. Past lines fade faster than upcoming lines so you can read ahead. The background follows your theme, not the song.

![Light theme with “Down to the wire” in bold and lighter lines above and below](Screenshots/fullscreen-lyrics-light.png)

| Line | Font weight | Opacity |
| --- | ---: | ---: |
| Two or more lines back | 700 | 15% |
| Previous | 700 | 35% |
| **Current** | **700** | **100%** |
| Next | 700 | 75% |
| Later | 700 | 50% |

Scrolling keeps the same font weights. Past and upcoming lines use 70% opacity, while the current line stays at 100%. **Sync** restores the levels above.

All languages use the same settings. Blank lines don’t count. Available weights depend on the font.

## Credits and license

Based on [twinni6glass](https://github.com/john-json/twinni6glass) and [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish). Palettes adapted from [Ghostty](https://ghostty.org/docs/features/theme) and the [VS Code, Obsidian and Neovim communities](PALETTES.md#additional-palettes--补充配色). The original showcase used [No Controls](https://github.com/ohitstom/spicetify-extensions). Original contributions are licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). Third-party assets retain their own licenses.
