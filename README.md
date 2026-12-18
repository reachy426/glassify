# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. On the **main** branch, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page.

This branch keeps the same layout and behavior as `main` and adds selectable palettes: **Solarized Dark** (default), plus Ghostty's **Urple**, **Grok Day** and **Hardcore** schemes. Main backgrounds, fullscreen lyrics, overlays, glass borders and accents all follow the selected scheme.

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
| [solarized](https://github.com/reachy426/glassify/tree/solarized) | Same behavior as `main`, with Solarized Dark, Urple, Grok Day and Hardcore palettes | Same as `main`, dimmed with the selected palette |

On **main**, the page dims by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Opening search darkens the background further. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

### Color schemes on `solarized`

The branch ships four schemes in `color.ini`. Switch schemes with `spicetify config color_scheme <name>` (quote names containing spaces), then run `spicetify apply`.

| Scheme | Source | Background | Primary text | Accent | Top-bar play |
| --- | --- | --- | --- | --- | --- |
| `Solarized-dark` (default) | Solarized Dark | `#002b36` | `#93a1a1` | `#268bd2` | `#2aa198` |
| `Urple` | Ghostty Urple | `#1b1b23` | `#877a9b` | `#a063eb` | `#867aed` |
| `Grok Day` | Ghostty Grok Day (light) | `#f5f5f5` | `#262626` | `#2f64d2` | `#7d4bc6` |
| `Hardcore` | Ghostty Hardcore | `#121212` | `#ccccc6` | `#66d9ef` | `#f92672` |

- Each scheme sets its own main background, elevated surfaces, cards, player, text, borders and accents; the CSS follows those variables.
- Fullscreen lyrics and cinema backdrops use the scheme background; the right-sidebar lyrics card uses its elevated surface. Lyric text keeps Spotify's album-derived colors and falls back to white on dark schemes (or the scheme's primary text color on light schemes like Grok Day) when contrast is below 3:1.
- Dimming overlays, gradients, glass borders, player shadows and tooltips use the scheme's shadow and text colors. Page dimming is 10 percentage points stronger than `main`: 25% with the cover rail, 35% with the full library, 60% when unfocused and 90% with search open.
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

To use another bundled palette, change the scheme and apply again:

```sh
spicetify config color_scheme Urple   # or "Grok Day", Hardcore
spicetify apply
```

### AI installation prompt

Paste this into an AI assistant with access to your computer:

> Use Spicetify to install and enable Glassify (https://github.com/reachy426/glassify/tree/solarized/Glassify). Copy only the three files in that folder to Spicetify’s Themes/Glassify. Select Solarized-dark, enable theme CSS, JavaScript and color replacement, then apply and verify. Keep my other customizations.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
