# Glassify user guide

[Home](README.md) · [简体中文](GUIDE.zh-CN.md) · [Custom fonts and palettes](INSTALL.md#add-fonts-and-palettes) · [Updates and troubleshooting](#updates-and-troubleshooting)

## Appearance

Open **profile picture → Appearance**. Each selection takes effect immediately and is saved. Try several options without reopening the menu, then click outside to close it.

| Menu | Behavior |
| --- | --- |
| **Themes → Follow System** | Grok Day in light mode and Glass Dark in dark mode. |
| **Themes → Light / Dark** | 11 light and 52 dark palettes. Each group lists the original palettes first, then the additions in rank order. [Colors and rankings](PALETTES.md) |
| **Effects → Standard** | The default. Only the full player uses glass. Navigation and sidebars remain transparent. |
| **Effects → Blur** | Adds glass to navigation, sidebars, search and menus. Glass turns off when you switch apps. |
| **Effects → Blur All** | Keeps glass when you switch apps without extra dimming. |

Effects work with any palette. In Standard and Blur, dark palettes dim when Spotify loses focus. Light palettes do not. The `blurred` and `blur-all` branches are for testing only; neither is needed to use these effects.

## Fonts and lyrics

Select a section under **Appearance → Fonts**, then a font. **Reset to Default** resets just that section.

- **Interface / Lyrics** have independent settings for English, Simplified Chinese, Traditional Chinese and Japanese. For a consistent regional family, try Sarasa UI SC, TC and J.
- **Album & Playlist Titles / Times & Track Numbers** control headings and numeric labels separately.
- The interface defaults to Spotify’s fonts. Language overrides follow Spotify’s language tags. Untagged titles inherit the interface language rather than triggering text detection.
- Lyrics still detect kana and distinguish Simplified and Traditional Chinese. The default first choices are Songti SC for Chinese, GenRyuMin2 JP for Japanese and the system UI font for English.
- The current line uses Spotify’s original lyrics background color as an accent. Glassify adjusts its brightness below 3:1 contrast. The lyrics page, sidebar and fullscreen view keep the selected palette background.

Fonts must be installed locally. If a selection looks unchanged, check the family name and weight, then restart Spotify. See [adding a font](INSTALL.md#add-fonts-and-palettes) or [using New York on macOS](INSTALL.md#new-york).

## Player and library

Click the dot above Play to cycle through **Fixed** (solid dot, always visible), **Auto-hide** (ring, hides while scrolling) and **Compact** (ring with a dot, controls and a caption). In Compact, drag the progress bar along the bottom edge to seek.

| Sidebar button next to Back | Action |
| --- | --- |
| Click | Toggle the cover rail. |
| Right-click or focus and press Shift+Enter | Toggle the full library. Opening it temporarily switches to Compact. Closing it restores your preference. |

Opening a playlist, album or artist hides the library. At 960 CSS pixels or wider, recent searches can use two columns.

## Now Playing

Drag the panel edge to resize it. Canvas fills the panel without extending beyond the window. Muted loops pause when scrolled out of view, when the panel collapses or when Spotify is minimized. They resume when visible again if the track is still playing. In the expanded view, click the record to show artwork and click again to return to browsing.

## Updates and troubleshooting

- **Update:** Locate the active theme with `spicetify path -s folder`. Back up local edits, then replace `color.ini`, `theme.js` and `user.css` together from the [main ZIP](https://github.com/reachy426/glassify/archive/refs/heads/main.zip). Keep your local `assets` folder. Run `spicetify apply`, or use `spicetify apply -n` to restart later without interrupting playback.
- **First backup required:** Replace the last installation command with `spicetify backup apply`.
- **Missing Appearance menu:** Run `spicetify config current_theme`. The result must match the folder under `Themes`, with all three theme files directly inside. Enable script injection with `spicetify config inject_theme_js 1`, then run `spicetify apply`.
- **Color scheme not found:** [Restore the base palette](PALETTES.md#base-palette), then choose your preferred palette from the menu.
