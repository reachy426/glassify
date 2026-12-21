// Run from the Glassify checkout. Never writes files: patch outputs a reviewable unified diff.
import { readFileSync } from 'node:fs';
import { sources } from './sources.mjs';
import { spawnSync } from 'node:child_process';

const usage = `node palette.mjs check [--top50 GHOSTTY_THEME_DIR | FILE ...]
node palette.mjs convert|patch [--variant light|dark] [--name "Menu name"] FILE [FILE ...]
Sources: Ghostty, Windows Terminal, Base16, VS Code JSONC, Obsidian CSS, Vim/Lua literals or a JSON array.`;
const read = path => readFileSync(path, 'utf8');
const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
const rgb = hex => hex.match(/../g).map(pair => parseInt(pair, 16));
function luminance(hex) {
  const [r, g, b] = rgb(hex).map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
}
const light = hex => luminance(hex) > .5;
function ratio(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
function mix(a, b, fraction) {
  const dest = rgb(b);
  return rgb(a).map((x, i) => Math.round(x * (1 - fraction) + dest[i] * fraction).toString(16).padStart(2, '0')).join('');
}

// The same sRGB rounding, mixing order and contrast targets as the Ghostty Top 50 import.
function mapColors(c) {
  const main = c.background, day = light(main);
  const card = mix(main, 'ffffff', day ? .56 : .045);
  const highlight = mix(main, c.foreground, .085), high = mix(main, c.foreground, .13);
  const sel = c.selection ?? highlight;
  const selected = ratio(sel, main) > 2 ? mix(main, sel, .14) : sel;
  function readable(color, surfaces = [main, card], minimum = 4.5) {
    for (let i = 0; i <= 100; i++) {
      const value = mix(color, day ? '000000' : 'ffffff', i / 100);
      if (surfaces.every(bg => ratio(value, bg) >= minimum)) return value;
    }
    throw new Error(`${c.name}: cannot reach ${minimum}:1 for #${color} on ${surfaces.join(', ')}; choose surfaces manually`);
  }
  const text = readable(c.foreground, [main, card, highlight, high, selected]);
  const sub = readable(mix(main, text, .78), [main, card, highlight]);
  const muted = mix(main, text, .38), accent = readable(c.blue);
  const tone = value => readable(value, [main, card], 3);
  return {
    main, sidebar: main, player: card, card, shadow: day ? text : mix(main, '000000', .6),
    'main-elevated': card, highlight, 'highlight-elevated': high, notification: card,
    'notification-error': tone(c.red), text, subtext: sub, 'sidebar-text': text,
    accent, accent_inactive: muted, button: accent, 'button-text': main, 'button-active': tone(c.green),
    'button-disabled': muted, 'header-play': tone(c.magenta), 'text-light': text,
    'selected-row': selected, 'tab-active': selected, misc: sub, border: muted,
    subdued: readable(mix(main, text, .65)),
  };
}

const iniPath = 'Glassify/color.ini', jsPath = 'Glassify/theme.js', specPath = 'tests/theme.spec.js';
const lightList = /const lightSchemes = new Set\(\[([\s\S]*?)\]\);/;
const paletteBlock = /  const palettes = \{\n([\s\S]*?)\n  \};/;
function rows(tokens, colors, name) {
  requireThat(Object.keys(colors).length === tokens.length, `${name}: wrong number of colors`);
  return tokens.map(t => {
    requireThat(/^[a-f\d]{6}$/.test(colors[t]), `${name}: invalid or missing ${t}`);
    return colors[t];
  }).join(' ');
}

// Compare keyed INI values, not file order. The original 13 sections have different ordering.
function inspect(ini, js, spec) {
  const tokens = js.match(/const colorTokens = "([\w -]+)"\.split\(" "\)/)?.[1].split(' ');
  const body = js.match(paletteBlock)?.[1], list = spec.match(lightList)?.[1];
  requireThat(tokens && body && list && new Set(tokens).size === tokens.length, 'Unrecognized colorTokens, palettes or lightSchemes; inspect the target checkout');
  const entries = new Map();
  let colors;
  for (const line of ini.split(/\r?\n/)) {
    if (!line.trim() || /^\s*[;#]/.test(line)) continue;
    const header = line.match(/^\[(.+)\]$/);
    if (header) {
      const name = header[1], key = name.toLowerCase();
      requireThat(!entries.has(key), `Duplicate INI section: ${name}`);
      colors = Object.create(null);
      entries.set(key, { name, colors });
    } else {
      const pair = line.match(/^([\w-]+)\s*=\s*([\da-f]{6})\s*$/i);
      requireThat(colors && pair && !Object.hasOwn(colors, pair[1]), `Invalid or repeated INI entry: ${line}`);
      colors[pair[1]] = pair[2].toLowerCase();
    }
  }
  const labels = new Set(), lights = new Set([...list.matchAll(/"([^"]+)"/g)].map(m => m[1]));
  for (const line of body.split('\n')) {
    const m = line.match(/^\s*"([^"]+)": \["([^"]+)", "([a-f\d ]+)"\],$/);
    requireThat(m, `Unexpected palettes row: ${line}`);
    const [, key, label, values] = m, entry = entries.get(key);
    requireThat(entry && !entry.label && !labels.has(label.toLowerCase()), `Missing INI section or duplicate palette: ${key}`);
    requireThat(entry.name.replace('-dark', ' Dark') === label, `Menu name does not match test mapping: ${entry.name}`);
    requireThat(rows(tokens, entry.colors, key) === values, `INI / theme.js mismatch: ${key}`);
    const day = light(entry.colors.main);
    requireThat(lights.has(label) === day, `lightSchemes mismatch: ${label}`);
    lights.delete(label);
    labels.add(label.toLowerCase());
    entry.label = label;
  }
  requireThat(labels.size === entries.size && !lights.size, 'Extra INI section or stale lightSchemes entry');
  const days = [...entries.values()].filter(e => light(e.colors.main)).length;
  return { tokens, entries, labels, days, nights: entries.size - days };
}

function replaceOnce(input, anchor, replacement) {
  requireThat(input.split(anchor).length === 2, `Missing or ambiguous anchor: ${anchor}`);
  return input.replace(anchor, () => replacement);
}
function diff(file, next) {
  const result = spawnSync('diff', ['-u', '-L', `a/${file}`, '-L', `b/${file}`, file, '-'], { input: next, encoding: 'utf8' });
  requireThat(result.status === 0 || result.status === 1, result.error?.message || result.stderr || `diff failed: ${file}`);
  return result.stdout;
}
function main([command, ...args]) {
  if (!command || command === '--help') return console.log(usage);
  let variant, override;
  while (args[0] === '--variant' || args[0] === '--name') {
    const [flag, value] = args.splice(0, 2);
    requireThat(value, usage);
    if (flag === '--variant') {
      requireThat(['light', 'dark'].includes(value), usage);
      variant = value;
    } else override = value;
  }
  const top50 = command === 'check' && args[0] === '--top50';
  if (!top50) requireThat(args.every(arg => !arg.startsWith('--')), usage);
  const inputs = top50 ? [] : args.flatMap(file => sources(file, variant));
  if (override) {
    requireThat(inputs.length === 1, '--name requires exactly one palette');
    inputs[0].name = override;
  }
  if (command === 'convert') {
    requireThat(inputs.length, usage);
    return console.log(JSON.stringify(inputs, null, 2));
  }
  const ini = read(iniPath), js = read(jsPath), spec = read(specPath);
  const { tokens, entries, labels, days, nights } = inspect(ini, js, spec);
  if (command === 'check') {
    if (top50) {
      requireThat(args.length === 2, usage);
      const section = read('PALETTES.md').split('## Ghostty Top 50')[1]?.split('\n## ')[0];
      const names = [...section.matchAll(/^\| \d+ \| ([^|]+) \|/gm)].map(m => m[1]);
      requireThat(names.length === 50 && new Set(names).size === 50, 'Expected the 50 ranked Ghostty names');
      for (const name of names) {
        const current = entries.get(name.toLowerCase());
        requireThat(current && !/[/\\]/.test(name) && name !== '..', `Unexpected ranked name: ${name}`);
        const generated = mapColors(sources(`${args[1]}/${name}`)[0]);
        requireThat(rows(tokens, generated, name) === rows(tokens, current.colors, name), `${name}: imported colors differ; check Ghostty version`);
      }
      console.log(`Ghostty: 50 × ${tokens.length} source colors reproduced`);
    }
    for (const input of inputs) {
      const current = entries.get(input.name?.toLowerCase());
      requireThat(current && rows(tokens, mapColors(input), input.name) === rows(tokens, current.colors, input.name),
        `${input.name}: missing or different from source`);
    }
    if (inputs.length) console.log(`Reproduced ${inputs.length} palettes from source`);
    return console.log(`${entries.size} palettes × ${tokens.length} tokens; Light ${days}, Dark ${nights}`);
  }
  requireThat(command === 'patch' && inputs.length, usage);
  const sections = [], scripts = [], addedLight = [], docs = [];
  const signatures = new Set([...entries.values()].map(e => rows(tokens, e.colors, e.name)));
  for (const input of inputs) {
    const { name, source, community, stars, installs } = input;
    requireThat(typeof name === 'string' && /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .+_()'-]*$/u.test(name) && name.trim() === name && !name.includes('-dark'), `Use --name with a safe, unambiguous menu name: ${name}`);
    const key = name.toLowerCase();
    requireThat(!entries.has(key) && !labels.has(key) && !['system', 'follow system', 'light', 'dark', 'dynamic light', 'dynamic dark'].includes(key), `Duplicate or reserved name: ${name}`);
    labels.add(key);
    const colors = mapColors(input), day = light(colors.main);
    const values = rows(tokens, colors, name);
    requireThat(!signatures.has(values), `Duplicate colors: ${name}`);
    signatures.add(values);
    sections.push(`[${name}]\n` + tokens.map(k => `${k.padEnd(18)} = ${colors[k]}`).join('\n'));
    scripts.push(`    "${key}": ["${name}", "${values}"],`);
    if (day) addedLight.push(JSON.stringify(name));
    let origin = '—';
    if (source) {
      requireThat(/^https:\/\/[^\s|()[\]<>]+$/.test(source) && /^[\w .+-]+$/.test(community ?? ''), `Invalid source or community: ${name}`);
      const count = installs ?? input.downloads ?? stars;
      requireThat(count == null || (Number.isSafeInteger(count) && count > 0), `Invalid adoption count: ${name}`);
      origin = `[${community}](${source})`;
      if (count) {
        const unit = installs ? 'installs' : input.downloads ? 'downloads' : 'stars';
        let metric = `${count.toLocaleString('en-US')} ${unit}`;
        if (input.market) {
          requireThat(/^[\w-]+\.[\w.-]+$/.test(input.market), `Invalid extension ID: ${name}`);
          metric = `[${metric}](https://marketplace.visualstudio.com/items?itemName=${input.market})`;
        }
        origin += ` · ${metric}`;
      }
    }
    docs.push(`| ${name} | ${day ? 'Light' : 'Dark'} | ${origin} | \`#${colors.main}\` | \`#${colors.text}\` | \`#${colors.accent}\` | \`spicetify config color_scheme "${name}"\` |`);
  }
  const newIni = ini.trimEnd() + '\n\n' + sections.join('\n\n') + '\n';
  const newJs = js.replace(paletteBlock, (_, body) => `  const palettes = {\n${body}\n${scripts.join('\n')}\n  };`);
  const lines = [];
  for (let i = 0; i < addedLight.length; i += 4) lines.push(`  ${addedLight.slice(i, i + 4).join(', ')},`);
  const newSpec = lines.length ? spec.replace(lightList, (_, list) => `const lightSchemes = new Set([${list}${lines.join('\n')}\n]);`) : spec;
  const counts = inspect(newIni, newJs, newSpec);
  const guide = (l, d) => `${l} light and ${d} dark palettes`;
  const guideZh = (l, d) => `${l} 套浅色、${d} 套深色`;
  const reference = read('PALETTES.md');
  const title = '## Additional palettes / 补充配色';
  const header = reference.includes(title) ? '' : `${title}\n\n| Name | Mode | Source · 来源 | Background | Text | Accent | CLI |\n| --- | --- | --- | --- | --- | --- | --- |\n`;
  const nextReference = replaceOnce(reference, '\n\n## Base palette\n', `${header ? '\n\n' : '\n'}${header}${docs.join('\n')}\n\n## Base palette\n`);
  const results = [[iniPath, newIni], [jsPath, newJs], [specPath, newSpec], ['PALETTES.md', nextReference]];
  for (const [file, phrase] of [['GUIDE.md', guide], ['GUIDE.zh-CN.md', guideZh]]) {
    results.push([file, replaceOnce(read(file), phrase(days, nights), phrase(counts.days, counts.nights))]);
  }
  process.stdout.write(results.map(([path, next]) => diff(path, next)).join(''));
}

try { main(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
