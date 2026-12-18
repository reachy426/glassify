# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. On the **main** branch, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page.

This branch keeps the layout and behavior of `main` and offers **Solarized Dark** (default) and 11 palettes adapted from Ghostty. Main backgrounds, fullscreen lyrics, overlays, glass borders and accents all follow the selected scheme.

## Playback performance on `main`

These measurements were recorded on `main`, not on the two glass branches. The `solarized` branch uses the same layout and JavaScript and changes only colors. On `main`, the full player used **25.5% CPU** during idle playback. The compact player used slightly less CPU while scrolling.

| Scenario | Previous run (full) | Full player | Compact player |
| --- | ---: | ---: | ---: |
| Idle playback | 32.6% | 25.5% | 27.9% |
| Unfocused | 14.1% | 12.8% | 15.1% |
| Recent searches | 32.4% | 27.5% | 28.0% |
| Scrolling | 81.1% | 85.0% | 81.4% |
| RSS (MiB) | 1775–2035 | 1315–1374 | 1282–1379 |

**Compared with stock Spotify (separate run, full player):** `main` used 36.6% CPU during idle playback, 9.6 percentage points above stock (27.0%). While scrolling it used 88.0%, 16.0 points below stock (104.0%). These differences include Spicetify itself.

**Design goal: ultra-fast scrolling.** On this Mac, `main` received 100–103 animation frame callbacks per second versus 107–111 for stock Spotify. These are browser callbacks, not displayed frames. This comparison used two passes for stock and three for the theme, separate from the table above. Each scenario ran for two seconds per pass; CPU values are medians of one-second samples.

**Setup:** Apple M5 Pro, macOS 27.3, Spotify 1.3.14.3042. Home was 1056 × 672 CSS pixels with the cover rail visible, the right panel collapsed and no video playing. Both player modes used the same track at zero volume, 30 recent searches and a scroll of 780 px down and back each second.

**Reading the table:** CPU includes Spotify and its helpers. 100% means one core. Each CPU value is the median of four one-second samples over two passes. RSS is the range of combined resident memory across scenarios and can count shared pages twice. Caches and system load vary between runs.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | Glass navigation, sidebars and player | Glass turns off and the main content dims |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Only the full player uses glass. Expanding Your Library dims the page and switches to compact controls | Glass turns off and the main content dims |
| [solarized](https://github.com/reachy426/glassify/tree/solarized) | Solarized Dark and Ghostty palettes. Light schemes stay at full brightness | Only dark schemes dim |

On **main**, the page dims by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Opening search darkens the background further. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

### Color schemes on `solarized`

Choose a scheme from `color.ini` with `spicetify config color_scheme <name>` (quote names containing spaces), then run `spicetify apply`.

| Scheme | Source | Background | Primary text | Accent | Top-bar play |
| --- | --- | --- | --- | --- | --- |
| `Solarized-dark` (default) | Solarized Dark | `#002b36` | `#93a1a1` | `#268bd2` | `#2aa198` |
| `Urple` | Ghostty Urple | `#1b1b23` | `#877a9b` | `#a063eb` | `#867aed` |
| `Grok Day` | Ghostty Grok Day (light) | `#f5f5f5` | `#262626` | `#2f64d2` | `#7d4bc6` |
| `Hardcore` | Ghostty Hardcore | `#121212` | `#ccccc6` | `#66d9ef` | `#f92672` |
| `GitHub` | Ghostty GitHub (light) | `#f4f4f4` | `#3e3e3e` | `#003e8a` | `#970b16` |
| `Nord Light` | Ghostty Nord Light (light) | `#e5e9f0` | `#414858` | `#4c566a` | `#416c80` |
| `Cyberpunk` | Ghostty Cyberpunk | `#332a57` | `#e5e5e5` | `#00bfff` | `#21f6bc` |
| `Adventure Time` | Ghostty Adventure Time | `#1f1d45` | `#f8dcc0` | `#c8faf4` | `#efbf38` |
| `Alien Blood` | Ghostty Alien Blood | `#0f1610` | `#73fa91` | `#18e000` | `#00e0c4` |
| `Black Metal` | Ghostty Black Metal | `#000000` | `#c1c1c1` | `#aaaaaa` | `#dd9999` |
| `C64` | Ghostty C64 | `#40318d` | `#f7f7f7` | `#bfce72` | `#67b6bd` |
| `Django` | Ghostty Django | `#0b2f20` | `#f8f8f8` | `#73da70` | `#ff943b` |

- Each scheme sets its own main background, elevated surfaces, cards, player, text, borders and accents; the CSS follows those variables.
- Fullscreen lyrics and cinema backdrops use the scheme background; the right-sidebar lyrics card uses its elevated surface. Lyric text keeps Spotify's album-derived colors and falls back to white on dark schemes (or the scheme's primary text color on light schemes like Grok Day) when contrast is below 3:1.
- Light schemes never dim the page. On dark schemes, the cover rail dims it by 25%, the full library by 35%, and an unfocused window by 60%. Search uses the scheme background at 90% opacity. The main view and right sidebar fade into that same color as you scroll.
- On Solarized Dark, accents use base colors: blue `#268bd2`, cyan `#2aa198`, green `#859900` and red `#dc322f`.
- Album artwork, covers and the compact player’s artwork-derived preview accent stay dynamic.

![Sakanaction with transparent navigation, lyrics and the full player](Screenshots/sakanaction.png)

![Sakanaction with the cover rail and compact controls while Spotify is inactive](Screenshots/sakanaction-compact.png)

## What’s different

### Three ways to use Your Library

- **Hidden:** Open a playlist, album or artist and the entire left sidebar disappears, including the cover icons. Click the sidebar button next to Back to bring it back.
- **Cover rail:** Left-click the sidebar button next to Back to show floating covers. Left-click again to hide them.
- **Full library:** Right-click the same button (or press Shift+Enter when focused) to show the full list. Repeat to hide it. The icon reflects the current width.

### Playback controls that stay out of the way

Click the dot above Play to cycle through three modes. Opening the full library temporarily switches to Compact. Closing it restores your last manual choice.

- **Fixed (solid dot):** The full player stays visible.
- **Auto-hide (ring):** The player hides while scrolling and returns when scrolling stops.
- **Compact (ring with a dot):** The artist and track title float below the controls. Click through the text or drag the progress bar at the bottom edge to seek.

### More room for music

- In the expanded Now Playing view, click the record to show artwork. Click it again to return to browsing.
- Search suggestions use two columns in windows at least 960 px wide. Now Playing starts at its widest setting and remains resizable.

- Collapse **Now Playing** to a slim strip over the right edge of the page. Click the arrow to reopen it.
- Canvas loops pause when you scroll them out of view, collapse **Now Playing** or minimize Spotify. They resume when visible again if the music is still playing.
- On `main` and `blurred`, switching apps dims the page and hides the player’s glass and artwork. Library covers, artist photos and controls stay visible. `blur-all` keeps the glass and brightness unchanged.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

### Manual installation

1. Install Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/), then [download the solarized ZIP](https://github.com/reachy426/glassify/archive/refs/heads/solarized.zip) and unzip it.
2. Run `spicetify path userdata` in Terminal or PowerShell. Open the printed directory and copy the extracted `Glassify` folder into `Themes`. Check that `Themes/Glassify/user.css` exists.
3. Run these two commands to enable the theme:

```sh
spicetify config current_theme Glassify color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

If Spicetify asks for a first backup, replace the second command with `spicetify backup apply`.

### Switch branches and colors

**Check your installation first.** Run in Terminal or PowerShell:

```sh
spicetify path userdata
spicetify path -s folder
spicetify config current_theme
spicetify config color_scheme
```

The first two commands show the user data directory and active theme folder. `current_theme` is the folder name under `Themes`, not a Git branch. For a single installation, keep `Glassify` as above. To keep versions side by side, copy the inner `Glassify` folder from each ZIP and rename it to match the table, e.g. `Glassify-main`. Each folder must directly contain `color.ini`, `user.css` and `theme.js`. Substitute your actual folder names if different.

| Branch download | Terminal command (example folder names; choose one) |
| --- | --- |
| [main](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) | `spicetify config current_theme Glassify-main color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [solarized](https://github.com/reachy426/glassify/archive/refs/heads/solarized.zip) | `spicetify config current_theme Glassify-solarized color_scheme Solarized-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [blurred](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | `spicetify config current_theme Glassify-blurred color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [blur-all](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | `spicetify config current_theme Glassify-blur-all color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |

Run `spicetify apply` after your selection. This applies the configuration and restarts Spotify. To avoid interrupting playback, use `spicetify apply -n` instead and restart manually later. Changing the palette alone never switches branches. For “Color scheme not found”, check the active folder’s `color.ini` and restore the branch’s base scheme from the table.

#### main: dark, light or follow the system

Keep `Glass-dark` for all three modes. It is the only entry in `main`’s `color.ini`. Use **profile picture → Appearance** for an instant change. The default is **Follow System** and your choice is saved locally. **Nord Light** here is not a CLI scheme name.

Alternatively, run `spicetify enable-devtools` once in Terminal. In **Spotify desktop**, press `Cmd+Option+I` on macOS or `Ctrl+Shift+I` on Windows/Linux and select **Console**. The following JavaScript commands reload the client. Do not run them in Terminal. No `spicetify apply` is needed.

| Appearance | Spotify Console command (run one) |
| --- | --- |
| Glass Dark | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Nord Light | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

In Console, `localStorage.getItem("glassify:appearance") ?? "system"` shows your preference. `document.documentElement.hasAttribute("data-glass-light")` returns `true` when light mode is active. If Appearance is missing, check that you installed `main`, then run `spicetify config inject_theme_js 1` and `spicetify apply` in Terminal.

#### solarized, blurred and blur-all: fixed palettes

All three branches share 12 palettes. `solarized` defaults to `Solarized-dark`. Both `blurred` and `blur-all` also include their default `Glass-dark`. Keep the quotes around names with spaces.

| Palette | Terminal command (choose one, then run `spicetify apply`) |
| --- | --- |
| Glass-dark (glass branches only) | `spicetify config color_scheme Glass-dark` |
| Grok Day (light) | `spicetify config color_scheme "Grok Day"` |
| GitHub (light) | `spicetify config color_scheme GitHub` |
| Nord Light (light) | `spicetify config color_scheme "Nord Light"` |
| Solarized-dark | `spicetify config color_scheme Solarized-dark` |
| Urple | `spicetify config color_scheme Urple` |
| Hardcore | `spicetify config color_scheme Hardcore` |
| Cyberpunk | `spicetify config color_scheme Cyberpunk` |
| Adventure Time | `spicetify config color_scheme "Adventure Time"` |
| Alien Blood | `spicetify config color_scheme "Alien Blood"` |
| Black Metal | `spicetify config color_scheme "Black Metal"` |
| C64 | `spicetify config color_scheme C64` |
| Django | `spicetify config color_scheme Django` |

For example, to switch to Nord Light:

```sh
spicetify config color_scheme "Nord Light"
spicetify apply
```

**Japanese lyrics:** Install the regular and bold faces of `GenRyuMin2 JP` locally and restart Spotify. Fonts are not bundled. Lines tagged Japanese or containing kana use the JP family throughout, with bold for the current line. Missing fonts fall back to system fonts.

### AI installation prompt

Paste this into an AI assistant with access to your computer:

> Use Spicetify to install and enable Glassify (https://github.com/reachy426/glassify/tree/solarized/Glassify). Copy only the three files in that folder to Spicetify’s Themes/Glassify. Select Solarized-dark, enable theme CSS, JavaScript and color replacement, then apply and verify. Keep my other customizations.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
