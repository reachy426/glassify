# Glassify user guide

[Home](README.md) · [简体中文](GUIDE.zh-CN.md) · [Custom fonts and palettes](INSTALL.md#add-fonts-and-palettes) · [Updates and troubleshooting](#updates-and-troubleshooting)

## Appearance

Open **profile picture → Appearance**. Each selection takes effect immediately and is saved. Try several options without reopening the menu, then click outside to close it.

| Menu | Behavior |
| --- | --- |
| **Themes → Follow System** | Grok Day in light mode and Glass Dark in dark mode. |
| **Themes → Light / Dark** | 52 light and 58 dark palettes. [Colors and rankings](PALETTES.md) |
| **Dynamic Dark / Dynamic Light** | Top-level in Themes. Background, surfaces and accent are stepped from the current album's color; lyrics use a vertical tonal gradient. Changes with each track. |
| **Pure White / OLED Black** | Pure white or black backgrounds. Lyrics and compact controls ignore album colors. Artwork and Canvas stay in color. |
| **Effects → Standard** | The default. Only the full player uses glass. Navigation and sidebars remain transparent. |
| **Effects → Blur** | Adds glass to navigation, sidebars, search and menus. Glass turns off when you switch apps. |
| **Effects → Blur All** | Keeps glass when you switch apps without extra dimming. |

Effects work with any palette. In Standard and Blur, dark palettes dim when Spotify loses focus. Light palettes do not. The `blurred` and `blur-all` branches are for testing only; neither is needed to use these effects.

## Fonts and lyrics

Under **Appearance → Lyrics**, choose **Fullscreen Lyrics** or **Sidebar Lyrics** to set line spacing independently. Each remembers **Default (0.6em)**, **Medium (0.3em)** or **Compact (0.25em)**. Instrumental breaks keep their original spacing.

Select a section under **Appearance → Fonts**, then a font. **Reset to Default** resets just that section.

**All Sections** replaces all ten selections. You can still change individual sections afterward.

- **IBM Plex Sans** uses SC, TC and JP for regional text and tighter spacing without reducing font size.
- **Sarasa UI** uses SC for Latin letters and numbers, and SC, TC and J for regional text.
- **Spotify Default** restores Spotify's interface and lyrics fonts. In a lyrics section, **Reset to Default** instead restores Glassify's lyrics font.

- **Interface / Lyrics** have independent settings for English, Simplified Chinese, Traditional Chinese and Japanese. For a consistent regional family, try Sarasa UI SC, TC and J.
- **Album & Playlist Titles / Times & Track Numbers** control headings and numeric labels separately.
- The interface defaults to Spotify’s fonts. Language overrides follow Spotify’s language tags. Untagged titles inherit the interface language rather than triggering text detection.
- Lyrics still detect kana and distinguish Simplified and Traditional Chinese. The default first choices are Songti SC for Chinese, GenRyuMin2 JP for Japanese and the system UI font for English.
- Choose **Geist** for the English interface, titles or English lyrics. **Times & Track Numbers** also offers **Geist Mono**.
- For [IBM Plex](https://github.com/IBM/plex), choose Sans SC, TC or JP in the corresponding language menu. The other families, including Mono and Math, are under English, titles and track numbers.
- Fullscreen original lines use one size and weight 700. Past lines use Spotify’s default opacity, the current line 100%, and upcoming lines 96%. Scrolling keeps these levels. Select **Sync** to resume following the song.

Fonts must be installed locally. If a selection looks unchanged, check the family name and weight, then restart Spotify. See [adding a font](INSTALL.md#add-fonts-and-palettes) or [using New York on macOS](INSTALL.md#new-york).

### Chinese translation in fullscreen

The optional companion requires macOS, Node.js 20+ and npm. By default it shows Chinese below Japanese and Korean lines at 25% of the original size, using the selected Chinese lyrics font at weight 500. It prefers Chinese already displayed by Spotify, then saved translations, then optional online translation for missing lines. Short lines may be misidentified. The sidebar and regular lyrics are unchanged.

The companion saves successful model translations and source fingerprints in `~/Library/Application Support/Glassify/Translations/<track ID>.json`. The track ID stays local. Saved lines work offline, even after restarting. **Test Translation…** shows the counts by source. Delete a song's file to discard its translations; translating it again may incur charges.

Online translation combines missing lines in song order into one numbered text request. Repeated lines share a translation. Longer songs split at 160 lines or 6,000 characters per request; lines loaded later may require another request. The model never receives timestamps. Spotify still controls playback and highlighting.

1. From the repository root, run `cd companion`, then `npm ci --ignore-scripts` once and `npm start`. Leave it running in the foreground. `Ctrl+C` stops it; it won’t restart automatically.
2. In a second terminal in the same `companion` directory, run `npm run pair`. Choose **Appearance → Lyrics → Chinese Translation** and paste the copied pairing token, not an API key. Spotify must allow access to `127.0.0.1:43827`.
3. **Open Translation Settings…** opens `~/Library/Application Support/Glassify/translation.jsonc`. Edit the languages or layout, save, then toggle translation off and on to reload.
4. **Test Translation…** checks the connection and shows the switch, online mode and fullscreen translation counts without calling a model. In `excludeLanguages`, uncomment a code to skip it, comment it out to allow it: Korean `ko`, Japanese `ja`, English `en`, French `fr`. English and French are skipped by default.

**Online translation is off by default.** Original lines go to the local companion. Only set `online.enabled` to `true` if you may share eligible lines with the configured service and accept possible charges. Check model availability first. The DeepSeek preset (`deepseek-flash`) checks the companion’s `DEEPSEEK_API_KEY` environment variable first, then macOS Keychain. In Keychain Access, add a password named `Glassify Lyrics` with account `deepseek@https://api.deepseek.com` and the API key as its password. Never put keys in the settings file. See the [provider examples](companion/translation.example.jsonc) for other accounts.

## Player and library

Click the dot above Play to cycle through **Fixed** (solid dot, always visible), **Auto-hide** (ring, hides while scrolling) and **Compact** (ring with a dot, controls and a caption). In Compact, hover over the playback controls to replace the caption with a volume slider. Drag it or use Tab and the arrow keys. The bottom edge still controls playback position.

In **Compact**, hover near the lower-right corner or use Tab to reveal Spotify’s Shuffle, Lyrics and Save controls when available.
In fullscreen lyrics, Shuffle moves to the lower left, opposite Save. Mini Player takes its place on the right.

Spotify’s **Mini Player** shows the current lyric at the top of the square artwork. The artist, title and seek bar stay visible at the bottom. Hover over the window to show controls. Click the speaker on the left to mute or unmute, or scroll over it to adjust volume. If timed lyrics are unavailable it follows the highlighted Spotify line when present. Video and the short strip keep their native view. No translation companion is needed.

Enable **Queue** in Mini Player settings to show a scrollable list below the square artwork. Drag the bottom edge down to see more tracks without resizing the artwork or controls.

**Three lyrics views for “more than words”** (Spotify for macOS)

Mini Player shows the current line over the artwork, with the seek bar along the bottom.

![Japanese lyrics in Mini Player](Screenshots/mini-player-lyrics.webp)

On the artist page, the sidebar highlights the current line while compact controls sit at the bottom center.

![Hitsujibungaku artist page with sidebar lyrics and compact controls](Screenshots/hitsujibungaku-sidebar.webp)

In fullscreen, Chinese Translation places a smaller translation below each original line.

![Fullscreen Japanese lyrics with Chinese translations](Screenshots/hitsujibungaku-translation.webp)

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
