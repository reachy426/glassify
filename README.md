# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. On the **main** branch, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page. Dark and light schemes are included.

## Performance during playback

On this Mac, `main` used **25.5% CPU** during idle playback with the full player. Compact controls used slightly less CPU while scrolling, but not while idle. Only `main` was retested; the glass branches are shown for historical context.

| Branch | Idle playback | Unfocused | Recent searches | Scrolling | RSS range (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| `main` · full | 25.5% | 12.8% | 27.5% | 85.0% | 1315–1374 |
| `main` · compact | 27.9% | 15.1% | 28.0% | 81.4% | 1282–1379 |
| `blurred` · previous run, full | 40.8% | 15.0% | 45.3% | 108.1% | 1690–1918 |
| `blur-all` · previous run, full | 43.7% | 20.3% | 44.7% | 107.3% | 1780–1997 |

**Setup:** Apple M5 Pro, macOS 27.3, Spotify 1.3.14.3042. Music played on Home in a 1056 × 672 CSS pixel window with the cover rail visible and the right panel collapsed. No video was playing. Search showed 30 entries. Scrolling moved 780 px down and back each second. Both `main` modes used the same track at zero volume.

**How to read the numbers:** CPU is the median of four one-second samples per cell, collected in two passes in reverse order. It includes Spotify and its helpers, not just the theme. 100% means one CPU core. The RSS range shows the lowest and highest combined resident memory readings across scenarios; caches vary and shared pages can be counted twice. These short samples do not measure GPU use or battery life.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | Glass navigation, sidebars and player | Glass turns off and the main content dims |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Only the full player uses glass. Expanding Your Library dims the page and switches to compact controls | Glass turns off and the main content dims |

On **main**, the page dims by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Opening search darkens the background further. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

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

You’ll need the current Spotify desktop app with Your Library and a working [Spicetify installation](https://spicetify.app/docs/advanced-usage/installation/). The `main` branch no longer supports the legacy sidebar or custom folder images. Previously saved images are not deleted.

### macOS and Linux

```bash
git clone --branch main https://github.com/reachy426/glassify.git
cd glassify
theme_dir="$(dirname "$(spicetify -c)")/Themes"
mkdir -p "$theme_dir"
cp -R Glassify "$theme_dir/"
```

### Windows (PowerShell)

```powershell
git clone --branch main https://github.com/reachy426/glassify.git
Set-Location glassify
$themeDir = Join-Path (Split-Path (spicetify -c)) "Themes"
New-Item -ItemType Directory -Force -Path $themeDir | Out-Null
Copy-Item -Recurse -Force .\Glassify $themeDir
```

### Enable the theme

```text
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

Keep `inject_theme_js` enabled for the sidebar button and automatic hiding when you open a playlist, album or artist.

If Spicetify asks for a Spotify backup on first use, run `spicetify backup apply` instead. Restart Spotify if the theme doesn’t appear immediately.

To switch to light mode, run `spicetify config color_scheme Glass-light` followed by `spicetify apply`. Use `Glass-dark` to switch back.

To restore the unmodified Spotify client, run `spicetify restore`. This also removes other Spicetify customizations from the client.

## Browser checks

With Node.js installed, run `cd tests`, `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. These checks run outside Spotify and do not use your account.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
