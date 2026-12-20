# Glassify

English · [简体中文](README.zh-CN.md) · [Install all themes and color schemes](INSTALL.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. In **Standard** mode on **main**, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page.

![Liked Songs in Grok Day with compact playback controls and a Canvas video filling the right panel](Screenshots/grok-day-liked-songs.png)

**Grok Day** with the compact player. Canvas fills the Now Playing panel to the edges and stays inside it as you resize the sidebar. [Switch palettes in Spotify](#main-switch-all-palettes-in-spotify).

**Moving from the retired `solarized` branch?** All its palettes now ship with `main`. Back up customizations, then replace `color.ini`, `user.css` and `theme.js` in your existing theme folder with the three files from `main`’s `Glassify` folder. Keep your folder name and scheme and run `spicetify apply`. For a separate folder, [switch branches](#switch-branches-and-colors) and reselect your scheme.

## Playback performance on `main`

These measurements cover `main` only, not the two glass branches. The full player used **25.5% CPU** during idle playback. The compact player used slightly less CPU while scrolling.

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
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | Glass navigation, sidebars and player | Glass turns off; only dark palettes dim |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Only the full player uses glass. Expanding Your Library switches to compact controls | Glass turns off; only dark palettes dim |

On **main**, dark palettes dim by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Light palettes stay undimmed. Search overlays the page with the selected background. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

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

![Sakanaction with transparent navigation, sidebar lyrics and the full glass player](Screenshots/sakanaction.png)

### Fullscreen lyrics

The current line stands out against a fixed background. The lyrics page, sidebar and fullscreen view all use the selected palette’s main color, even when the song changes. Grok Day uses `#f5f5f5`. Lyrics keep their album-derived text colors unless contrast falls below 3:1. The interface, headings, times and track numbers use Spotify's native fonts by default. Chinese lyrics use Songti SC. English lyrics use SF Pro. [Enable New York locally](INSTALL.md#new-york) for album and playlist headings.

![Fullscreen lyrics with the current line highlighted in white against a dark green background](Screenshots/fullscreen-lyrics.png)

### More room for music

- In the expanded Now Playing view, click the record to show artwork. Click it again to return to browsing.
- Search suggestions use two columns in windows at least 960 px wide. Now Playing starts at its widest setting and remains resizable.

- Collapse **Now Playing** to a slim strip over the right edge of the page. Click the arrow to reopen it.
- Canvas loops pause when you scroll them out of view, collapse **Now Playing** or minimize Spotify. They resume when visible again if the music is still playing.
- On `main` and `blurred`, switching apps dims dark palettes and hides the player’s glass and artwork. Library covers, artist photos and controls stay visible. `blur-all` keeps the glass and brightness unchanged.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

### Manual installation

1. Install Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/), then [download the main ZIP](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) and unzip it.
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

#### main: switch all palettes in Spotify

**Profile picture → Appearance → Effects** changes glass independently of the palette. **Standard** keeps the original player-only glass. **Blur** adds glass to navigation, rails, search and menus while focused. **Blur All** keeps it when Spotify loses focus, at a higher background rendering cost.

Open **profile picture → Appearance → Themes**. The check mark shows your selection. The interface, player and lyrics update immediately. Your choice survives restarts without a terminal command or reapplying the theme.

Use **profile picture → Appearance → Fonts → section → font** for the interface and lyrics (English, Simplified Chinese, Traditional Chinese and Japanese), album and playlist headings, or times and indices. Selections persist across palettes. **Reset to Default** resets only that section. Fonts must be installed locally; see [New York setup](INSTALL.md#new-york).

- **Follow System** (default): Grok Day in light mode and Glass Dark in dark mode.
- **Light**: Grok Day, GitHub, Nord Light.
- **Dark**: Glass Dark, Solarized Dark, Urple, Hardcore, Cyberpunk, Adventure Time, Alien Blood, Black Metal, C64, Django.
- **[Ghostty Top 50](INSTALL.md#ghostty-top-50--main)** (main only): scroll past Django for 8 light and 42 dark palettes ranked by use in public Ghostty configurations, starting with Catppuccin Mocha and Latte. The linked table includes counts and CLI commands for all 50.

![Spotify’s profile menu with Appearance open and Solarized Dark checked](Screenshots/appearance-solarized-dark.png)

Appearance is available even if you selected a different base palette in Terminal. Each base remembers its own menu selection. The Console shortcuts below assume the default `Glass-dark` base.

Alternatively, run `spicetify enable-devtools` once in Terminal. In **Spotify desktop**, press `Cmd+Option+I` on macOS or `Ctrl+Shift+I` on Windows/Linux and select **Console**. The following JavaScript commands reload the client. Do not run them in Terminal. No `spicetify apply` is needed.

| Appearance | Spotify Console command (run one) |
| --- | --- |
| Glass Dark | `localStorage.setItem("glassify:appearance", "dark"); location.reload();` |
| Grok Day | `localStorage.setItem("glassify:appearance", "light"); location.reload();` |
| Follow System | `localStorage.setItem("glassify:appearance", "system"); location.reload();` |

In Console, `localStorage.getItem("glassify:appearance") ?? "system"` shows your preference. `document.documentElement.hasAttribute("data-glass-light")` returns `true` when light mode is active. If Appearance is missing, check that you installed `main`, then run `spicetify config inject_theme_js 1` and `spicetify apply` in Terminal.

#### All three branches: 13 color schemes

`main`, `blurred` and `blur-all` include Glass Dark, Solarized Dark and 11 Ghostty palettes. Quote names containing spaces. On `main`, these commands are optional and set the base palette.

| Palette | Terminal command (choose one, then run `spicetify apply`) | Background | Text | Accent | Top-bar play |
| --- | --- | --- | --- | --- | --- |
| Glass-dark (default) | `spicetify config color_scheme Glass-dark` | `#000000` | `#ffffff` | `#ffffff` | `#b64058` |
| Grok Day (light) | `spicetify config color_scheme "Grok Day"` | `#f5f5f5` | `#262626` | `#2f64d2` | `#7d4bc6` |
| GitHub (light) | `spicetify config color_scheme GitHub` | `#f4f4f4` | `#3e3e3e` | `#003e8a` | `#970b16` |
| Nord Light (light) | `spicetify config color_scheme "Nord Light"` | `#e5e9f0` | `#414858` | `#4c566a` | `#416c80` |
| Solarized-dark | `spicetify config color_scheme Solarized-dark` | `#002b36` | `#93a1a1` | `#268bd2` | `#2aa198` |
| Urple | `spicetify config color_scheme Urple` | `#1b1b23` | `#877a9b` | `#a063eb` | `#867aed` |
| Hardcore | `spicetify config color_scheme Hardcore` | `#121212` | `#ccccc6` | `#66d9ef` | `#f92672` |
| Cyberpunk | `spicetify config color_scheme Cyberpunk` | `#332a57` | `#e5e5e5` | `#00bfff` | `#21f6bc` |
| Adventure Time | `spicetify config color_scheme "Adventure Time"` | `#1f1d45` | `#f8dcc0` | `#c8faf4` | `#efbf38` |
| Alien Blood | `spicetify config color_scheme "Alien Blood"` | `#0f1610` | `#73fa91` | `#18e000` | `#00e0c4` |
| Black Metal | `spicetify config color_scheme "Black Metal"` | `#000000` | `#c1c1c1` | `#aaaaaa` | `#dd9999` |
| C64 | `spicetify config color_scheme C64` | `#40318d` | `#f7f7f7` | `#bfce72` | `#67b6bd` |
| Django | `spicetify config color_scheme Django` | `#0b2f20` | `#f8f8f8` | `#73da70` | `#ff943b` |

For example, to switch to Grok Day:

```sh
spicetify config color_scheme "Grok Day"
spicetify apply
```

**Japanese interface:** **Interface · Japanese** applies when Spotify marks a label or its parent as Japanese. Untagged titles follow the interface language, even when they contain kana.

**Japanese lyrics:** Install the regular and bold faces of `GenRyuMin2 JP` locally and restart Spotify. Fonts are not bundled. Lines tagged Japanese or containing kana use the JP family throughout, with bold for the current line. Missing fonts fall back to system fonts.


### AI installation prompt

Paste this into an AI assistant with access to your computer:

> Use Spicetify to install and enable Glassify (https://github.com/reachy426/glassify/tree/main/Glassify). Copy only the three files in that folder to Spicetify’s Themes/Glassify. Select Glass-dark, enable theme CSS, JavaScript and color replacement, then apply and verify. Keep my other customizations.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
