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
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Only the full player uses glass. Expanding Your Library switches to compact controls | Glass turns off; only dark palettes dim |

On **main**, dark palettes dim by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Light palettes stay undimmed. Search overlays the page with the selected background. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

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
| [blurred](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) | `spicetify config current_theme Glassify-blurred color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |
| [blur-all](https://github.com/reachy426/glassify/archive/refs/heads/blur-all.zip) | `spicetify config current_theme Glassify-blur-all color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1` |

Run `spicetify apply` after your selection. This applies the configuration and restarts Spotify. To avoid interrupting playback, use `spicetify apply -n` instead and restart manually later. Changing the palette alone never switches branches. For “Color scheme not found”, check the active folder’s `color.ini` and restore the branch’s base scheme from the table.

#### main: dark, light or follow the system

With `Glass-dark` on `main`, use **profile picture → Appearance** to choose Glass Dark, Nord Light or Follow System (default). Follow System switches between those two colors automatically. Your preference is saved locally.

The other 12 CLI palettes override the system and saved preference and hide the Appearance menu. For example, selecting `"Nord Light"` in Terminal pins that light palette. To restore the menu and your saved preference, run:

```sh
spicetify config color_scheme Glass-dark
spicetify apply
```

Alternatively, run `spicetify enable-devtools` once in Terminal. In **Spotify desktop**, press `Cmd+Option+I` on macOS or `Ctrl+Shift+I` on Windows/Linux and select **Console**. The following JavaScript commands reload the client. Do not run them in Terminal. No `spicetify apply` is needed.

| Appearance | Spotify Console command (run one) |
| --- | --- |
| Glass Dark | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Nord Light | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

In Console, `localStorage.getItem("glassify:appearance") ?? "system"` shows your preference. `document.documentElement.hasAttribute("data-glass-light")` returns `true` when light mode is active. If Appearance is missing, check that you installed `main`, then run `spicetify config inject_theme_js 1` and `spicetify apply` in Terminal.

#### All three branches: 13 color schemes

`main`, `blurred` and `blur-all` include Glass Dark, Solarized Dark and 11 Ghostty palettes. Quote names containing spaces. Only `Glass-dark` on `main` enables the Appearance menu above.

| Palette | Terminal command (choose one, then run `spicetify apply`) |
| --- | --- |
| Glass-dark (default) | `spicetify config color_scheme Glass-dark` |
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

> Use Spicetify to install and enable Glassify (https://github.com/reachy426/glassify/tree/blurred/Glassify). Copy only the three files in that folder to Spicetify’s Themes/Glassify. Select Glass-dark, enable theme CSS, JavaScript and color replacement, then apply and verify. Keep my other customizations.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
