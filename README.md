# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. **blurred** uses a continuous glass surface across the top bar and side rails. When Spotify loses focus, the glass clears and only dark palettes dim by 80%.

## Playback performance on the glass branches

| Branch | Idle playback | Unfocused | Recent searches | Scrolling | RSS range (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| `blurred` | 40.8% | 15.0% | 45.3% | 108.1% | 1690–1918 |
| `blur-all` | 43.7% | 20.3% | 44.7% | 107.3% | 1780–1997 |

**Compared with stock Spotify (separate run, full player):** `blurred` used 41.7% CPU during idle playback, 14.7 percentage points above stock (27.0%). While scrolling it used 120.6%, 16.6 points above stock (104.0%). These differences include Spicetify itself.

**Design goal: ultra-fast scrolling.** On this Mac, `blurred` received 100–104 animation frame callbacks per second versus 107–111 for stock Spotify. These are browser callbacks, not displayed frames. This comparison used two passes for stock and three for the theme, separate from the table above. Each scenario ran for two seconds per pass; CPU values are medians of one-second samples.

**Setup:** Apple M5 Pro, macOS 27.3, Spotify 1.3.14.3042. Music played on Home in a 1056 × 672 CSS pixel window, with the cover rail, full player and collapsed right panel. No video was playing. Search showed 30 entries. Scrolling moved 780 px down and back each second.

**How to read the numbers:** CPU is the median of four one-second samples per cell, collected in two passes in reverse order. It includes Spotify and its helpers, not just the theme. 100% means one CPU core. The RSS range shows the lowest and highest combined resident memory readings across scenarios; caches vary and shared pages can be counted twice. These short samples do not measure GPU use or battery life.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | Glass navigation, sidebars and player | Glass turns off; only dark palettes dim |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Only the full player uses glass. Expanding Your Library dims the page and switches to compact controls | Glass turns off and the main content dims |

On **main**, the page dims by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Opening search darkens the background further. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

![Discover Weekly with a pinned track header and full glass player](Screenshots/playlist.png)

![Expanded library over Discover Weekly with compact playback controls](Screenshots/library.png)

![Two columns of recent searches over a blurred window](Screenshots/search.png)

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
- On `main` and `blurred`, switching apps dims dark palettes and hides the player’s glass and artwork. Library covers, artist photos and controls stay visible. `blur-all` keeps the glass and brightness unchanged.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

`Glass-dark` is the default. Combine glass with [12 more palettes and their switch commands](https://github.com/reachy426/glassify/blob/main/INSTALL.md).

### Manual installation

1. Install Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/), then [download the blurred ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) and unzip it.
2. Run `spicetify path userdata` in Terminal or PowerShell. Open the printed directory and copy the extracted `Glassify` folder into `Themes`. Check that `Themes/Glassify/user.css` exists.
3. Run these two commands to enable the theme:

```sh
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

If Spicetify asks for a first backup, replace the second command with `spicetify backup apply`.

### AI installation prompt

Paste this into an AI assistant with access to your computer:

> Use Spicetify to install and enable Glassify (https://github.com/reachy426/glassify/tree/blurred/Glassify). Copy only the three files in that folder to Spicetify’s Themes/Glassify. Select Glass-dark, enable theme CSS, JavaScript and color replacement, then apply and verify. Keep my other customizations.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
