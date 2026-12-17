# Glassify

Glassify is a Liquid Glass–inspired [Spicetify](https://spicetify.app/) theme for Spotify desktop. It brings translucent panels, a redesigned playback bar, and a macOS Tahoe–inspired layout to Spotify, with dark and light color schemes.

![Glassify dark theme in Spotify](Screenshots/glassify-dark.png)

## Install

You’ll need the Spotify desktop app and a working [Spicetify installation](https://spicetify.app/docs/advanced-usage/installation/).

### macOS and Linux

```bash
git clone https://github.com/reachy426/glassify.git
cd glassify
theme_dir="$(dirname "$(spicetify -c)")/Themes"
mkdir -p "$theme_dir"
cp -R Glassify "$theme_dir/"
```

### Windows (PowerShell)

```powershell
git clone https://github.com/reachy426/glassify.git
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

If Spicetify asks for a Spotify backup on first use, run `spicetify backup apply` instead. Restart Spotify if the theme doesn’t appear immediately.

To switch to light mode, run `spicetify config color_scheme Glass-light` followed by `spicetify apply`. Use `Glass-dark` to switch back.

To restore the unmodified Spotify client, run `spicetify restore`. This also removes other Spicetify customizations from the client.

## Credits

- Thanks to [john-json’s original theme](https://github.com/john-json/twinni6glass) for the inspiration and the starting point for Glassify.
- The original theme builds on [Dribbblish](https://github.com/spicetify/spicetify-themes/tree/master/Dribbblish).
- The original showcase used the optional **No Controls** extension by [ohitstom](https://github.com/ohitstom/spicetify-extensions).

## License

Glassify’s original contributions are available under the [MIT License](LICENSE). This license does not relicense code or assets inherited from upstream or other third parties.
