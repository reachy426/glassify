# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. **blurred** uses a continuous glass surface across the top bar and side rails. When Spotify loses focus, the glass clears and the page dims by 80%. Dark and light schemes are included.

## Playback performance on `main`

These measurements cover `main` only, not the two glass branches. The full player used **25.5% CPU** during idle playback. The compact player used slightly less CPU while scrolling.

| Scenario | Previous run (full) | Full player | Compact player |
| --- | ---: | ---: | ---: |
| Idle playback | 32.6% | 25.5% | 27.9% |
| Unfocused | 14.1% | 12.8% | 15.1% |
| Recent searches | 32.4% | 27.5% | 28.0% |
| Scrolling | 81.1% | 85.0% | 81.4% |
| RSS (MiB) | 1775–2035 | 1315–1374 | 1282–1379 |

**Setup:** Apple M5 Pro, macOS 27.3, Spotify 1.3.14.3042. Home was 1056 × 672 CSS pixels with the cover rail visible, the right panel collapsed and no video playing. Both player modes used the same track at zero volume, 30 recent searches and a scroll of 780 px down and back each second.

**Reading the table:** CPU includes Spotify and its helpers. 100% means one core. Each CPU value is the median of four one-second samples over two passes. RSS is the range of combined resident memory across scenarios and can count shared pages twice. Caches and system load vary between runs.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [blurred](https://github.com/reachy426/glassify/tree/blurred) | Glass navigation, sidebars and player | Glass turns off and the main content dims |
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
- On `main` and `blurred`, switching apps dims the page and hides the player’s glass and artwork. Library covers, artist photos and controls stay visible. `blur-all` keeps the glass and brightness unchanged.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

Start with Spotify desktop and [Spicetify](https://spicetify.app/docs/advanced-usage/installation/).

1. [Download the blurred ZIP](https://github.com/reachy426/glassify/archive/refs/heads/blurred.zip) and unzip it.
2. Run `spicetify path userdata`. Open the printed folder and copy **Glassify** from the archive into its `Themes` folder.
3. Run in Terminal or PowerShell:

```sh
spicetify config current_theme Glassify color_scheme Glass-dark inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

For light mode, replace `Glass-dark` with `Glass-light`. If prompted for a first backup, use `spicetify backup apply` as the second command.

## Browser checks

With Node.js installed, run `cd tests`, `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. These checks run outside Spotify and do not use your account.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
