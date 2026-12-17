# Glassify

English · [简体中文](README.zh-CN.md)

Glassify is a [Spicetify](https://spicetify.app/) theme for Spotify desktop. On the **low-cost** branch, only the floating player uses glass while Spotify is focused. The top bar, sidebars and pinned headers stay transparent without blurring the page. Dark and light schemes are included.

## Choose a branch

| Branch | Spotify focused | Spotify unfocused |
| --- | --- | --- |
| [blur-all](https://github.com/reachy426/glassify/tree/blur-all) | Glass navigation, sidebars and player | Glass stays on; no dimming |
| [main](https://github.com/reachy426/glassify/tree/main) (default) | Glass navigation, sidebars and player | Glass turns off and the main content dims |
| [low-cost](https://github.com/reachy426/glassify/tree/low-cost) | Only the player uses glass. Expanding Your Library dims the page; otherwise a gradient stays inside the top bar when scrolled | Glass turns off and the main content dims |

On **low-cost**, opening the full library dims the main content by 80% without dimming the library or playback controls. With the cover rail visible or the library hidden, scrolling down reveals a static gradient that fades out at the bottom of the top bar. Scroll back to the top to clear it.

![Husbands artist page on low-cost with transparent navigation, the Now Playing panel and a glass player](Screenshots/husbands.png)

**low-cost** above keeps glass on the player only. The remaining screenshots show **main** with glass navigation.

![Best of .ORG 2026 with the library hidden, Now Playing open and the floating player visible](Screenshots/playlist.png)

## What’s different

### Three ways to use Your Library

- **Hidden:** Open a playlist, album or artist and the entire left sidebar disappears, including the cover icons. Click the sidebar button next to Back to bring it back.
- **Cover rail:** Click the icon beside **Your Library** to collapse the list into a column of covers. Click the icon again to expand it.
- **Full library:** Browse, search and filter your collection over the current page. The content underneath stays in place as you resize or hide the library.

![Daily Mix 2 with the compact cover rail on the left and lyrics on the right](Screenshots/cover-rail.png)

### Playback controls that stay out of the way

The floating player stays visible by default. Click **Auto-hide player** next to the Liked Songs button to hide it while scrolling or while the full library is open. Move the pointer to the bottom edge or tab into the controls to bring it back. Click the button again to keep the player visible. Glassify remembers your choice.

![Discover Weekly with the full library open, the player hidden and Now Playing reduced to an arrow](Screenshots/library.png)

### More room for music

- Collapse **Now Playing** to a slim strip over the right edge of the page. Click the arrow to reopen it.
- Canvas loops pause when you scroll them out of view, collapse **Now Playing** or minimize Spotify. They resume when visible again if the music is still playing.
- When you switch to another app, the main content dims and the player loses its blur and hides its artwork. Library covers, artist photos and playback controls stay visible. Return to Spotify to restore normal brightness and the glass player.
- On Home, the filter buttons float individually over the artwork instead of sitting on a full-width panel.
- On macOS, the navigation buttons line up with the window controls.

## Install

You’ll need the Spotify desktop app and a working [Spicetify installation](https://spicetify.app/docs/advanced-usage/installation/).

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

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
