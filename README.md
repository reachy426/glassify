# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. On the **low-cost** branch, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page. Dark and light schemes are included.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Glass navigation, sidebars and player | Glass turns off and the main content dims |
| [low-cost](https://github.com/reachy426/glassify/tree/low-cost) | Only the player uses glass. Expanding Your Library dims the page; otherwise a gradient stays inside the top bar when scrolled | Glass turns off and the main content dims |

On **low-cost**, the page dims by 15% with the cover rail, 25% with the full library and 50% when you switch apps. Hiding the library restores full brightness. Opening search darkens the background further. With the rail visible or the library hidden, scrolling reveals a gradient inside the top bar.

![Husbands artist page on low-cost with transparent navigation, the Now Playing panel and a glass player](Screenshots/husbands.png)

## What’s different

### Three ways to use Your Library

- **Hidden:** Open a playlist, album or artist and the entire left sidebar disappears, including the cover icons. Click the sidebar button next to Back to bring it back.
- **Cover rail:** Left-click the sidebar button next to Back to show floating covers. Left-click again to hide them.
- **Full library:** Right-click the same button (or press Shift+Enter when focused) to show the full list. Repeat to hide it. The icon reflects the current width.

### Playback controls that stay out of the way

Click the dot above Play to cycle through three modes. Glassify remembers your choice.

- **Fixed (solid dot):** The full player stays visible.
- **Auto-hide (ring):** The player hides while scrolling or when the library is expanded. Move the pointer to the bottom edge or tab into the controls to reveal it.
- **Compact (ring with a dot):** Previous, Play/Pause and Next float without a glass background. Drag the progress bar along the bottom edge of the window to seek. Click the dot again to restore the full player.

### More room for music

- Collapse **Now Playing** to a slim strip over the right edge of the page. Click the arrow to reopen it.
- Canvas loops pause when you scroll them out of view, collapse **Now Playing** or minimize Spotify. They resume when visible again if the music is still playing.
- When you switch to another app, the main content dims and the player loses its blur and hides its artwork. Library covers, artist photos and playback controls stay visible. Return to Spotify to restore normal brightness and the glass player.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

You’ll need the current Spotify desktop app with Your Library and a working [Spicetify installation](https://spicetify.app/docs/advanced-usage/installation/). The `low-cost` branch no longer supports the legacy sidebar or custom folder images. Previously saved images are not deleted.

### macOS and Linux

```bash
git clone --branch low-cost https://github.com/reachy426/glassify.git
cd glassify
theme_dir="$(dirname "$(spicetify -c)")/Themes"
mkdir -p "$theme_dir"
cp -R Glassify "$theme_dir/"
```

### Windows (PowerShell)

```powershell
git clone --branch low-cost https://github.com/reachy426/glassify.git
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
