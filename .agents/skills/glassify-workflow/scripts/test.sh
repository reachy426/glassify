#!/bin/sh
# Run from the target checkout. Filter the repository's own Playwright command.
set -eu
usage='Usage: sh test.sh (font|theme|lyrics|menu|layout|artwork|canvas|player|startup)... [--list]'
fail() { printf '%s\n' "$1" >&2; exit 2; }
pattern=
list=
for group in "$@"; do
  case "$group" in
    font)    re='font|reset restores|language tags|kana|traditional lyrics|Japanese lyrics|Songti|fullscreen lyrics detect' ;;
    theme)   re='appearance|palette|light and dark choices|Ghostty|current lyric|Solarized backgrounds|Effects keeps' ;;
    lyrics)  re='lyric|kana|Songti|compact color|selected artwork' ;;
    menu)    re='profile|Appearance|Effects keeps|light and dark choices|regional font' ;;
    layout)  re='navigation|wide library|search (hides|results)|late right panel|profile updates|account tray|podcast Play' ;;
    artwork) re='artist|without a banner|full-bleed art|selected artwork' ;;
    canvas)  re='Now Playing stays|offscreen artwork|late right panel|Effects keeps|compact color' ;;
    player)  re='late Spotify APIs|missing APIs|normal progress|podcast Play|wide library|compact color|compact volume' ;;
    startup) re='late Spotify APIs|missing APIs|navigation|without the config endpoint|late right panel' ;;
    --list)  list=--list; continue ;;
    *)       fail "$usage" ;;
  esac
  pattern="${pattern:+$pattern|}$re"
done
[ -n "$pattern" ] || fail "$usage"
[ -f Glassify/theme.js ] && [ -f tests/theme.spec.js ] || fail 'Run at the target Glassify repository root.'
cd tests
deps=$PWD/node_modules
# Linked worktrees may share the primary checkout's installation, not its test files.
if [ ! -x "$deps/.bin/playwright" ]; then
  common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null || :)
  [ -n "$common" ] && [ "${common##*/}" = .git ] && deps=${common%/.git}/tests/node_modules
fi
[ -x "$deps/.bin/playwright" ] || fail 'Playwright not installed. Run npm ci in the target tests directory.'
export NODE_PATH="$deps${NODE_PATH:+:$NODE_PATH}" PATH="$deps/.bin:$PATH"
node -e 'if (require("@playwright/test/package.json").version !== require("./package-lock.json").packages["node_modules/@playwright/test"].version) process.exit(1)' || fail 'Playwright version mismatch. Run npm ci in the target tests directory.'
exec npm test -- --grep "$pattern" ${list:+--list}
