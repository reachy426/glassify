// Read palette data only. Never import or execute a theme's code.
import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

function jsonc(raw) {
  // Protect quoted strings (including URLs and escaped quotes) on both passes.
  const clean = raw.replace(/"(?:[^"\\]|\\.)*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,
    token => token.startsWith('"') ? token : ' ');
  return JSON.parse(clean.replace(/"(?:[^"\\]|\\.)*"|,(?=\s*[}\]])/g, token => token === ',' ? '' : token));
}

function obsidian(raw, variant) {
  const vars = new Map();
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/\{[^{}]*\{/.test(css)) throw new Error('extract flat CSS variables without nesting or conditional rules');
  if (!variant && css.includes('.theme-light') && css.includes('.theme-dark')) {
    throw new Error('choose --variant light or --variant dark for a dual Obsidian theme');
  }
  const mode = variant ?? (css.includes('.theme-dark') ? 'dark' : 'light');
  // Only flat, unconditional declarations. Do not blend presets or component overrides.
  const selectors = [':root', 'body', `.theme-${mode}`, `body.theme-${mode}`];
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selector.split(',').some(s => selectors.includes(s.trim()))) continue;
    for (const [, key, value] of body.matchAll(/(?:^|;)\s*--([\w-]+)\s*:\s*([^;]+)/g)) {
      vars.set(key, value.trim().replace(/\s*!important$/, ''));
    }
  }
  function resolve(key, seen = new Set()) {
    if (seen.has(key)) throw new Error(`circular CSS variable --${key}`);
    seen.add(key);
    return vars.get(key)?.replace(/var\(\s*--([\w-]+)\s*\)/g, (_, k) => {
      const value = resolve(k, new Set(seen));
      if (!value) throw new Error(`unresolved CSS variable --${k}`);
      return value;
    });
  }
  return {
    background: resolve('background-primary') ?? resolve('color-base-00'),
    foreground: resolve('text-normal') ?? resolve('color-base-100'),
    red: resolve('color-red') ?? resolve('text-error'), green: resolve('color-green') ?? resolve('text-success'),
    blue: resolve('interactive-accent') ?? resolve('text-accent') ?? resolve('color-blue'),
    magenta: resolve('color-purple') ?? resolve('color-pink'), selectionBackground: resolve('text-selection'),
  };
}

function vimPalette(raw) {
  // Flat Lua tables, vim.g.terminal_color_N assignments and Vimscript dictionaries.
  const colors = Object.create(null);
  // Exported palettes often precede thousands of unrelated highlight groups.
  const text = raw.replace(/--\[\[[\s\S]*?\]\]|--[^\n]*/g, '');
  const table = text.match(/^local\s+(?:colors|palette)\s*=\s*\{\s*\n([\s\S]*?)^\}/m);
  for (const line of (table?.[1] ?? text).split(/\r?\n/)) {
    if (/^\s*"(?!\w+"\s*:)/.test(line)) continue;
    for (const [, name, hex] of line.matchAll(/(?:^|[\s,{.:'"\\])(\w+)['"]?\s*[:=]\s*(?:\[|Shade\.new\()?\s*['"](#?[\da-f]{3,8})['"]/gi)) {
      const key = name.replace(/^terminal_color_/, '');
      if (!/^(?:[1245]|background|foreground|bg[01]?|fg1?|red|green|blue|magenta|purple|violet|visual|bg_visual|selection|sel0|base0[0258bde])$/i.test(key)) continue;
      if (colors[key] && colors[key] !== hex) throw new Error(`ambiguous ${key}; extract one variant first`);
      colors[key] = hex;
    }
  }
  return colors;
}

// CSS Color 4 HSL to encoded sRGB; round only after compositing.
function hsl(hue, saturation, lightness) {
  const h = (Number(hue) % 360 + 360) % 360;
  const s = saturation / 100, l = lightness / 100;
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  });
}

function hexColor(key, value, background) {
  const invalid = () => new Error(`missing or invalid ${key}: ${value ?? '(missing)'}`);
  if (typeof value !== 'string') throw invalid();
  let hex = value.trim().replace(/^#/, '').toLowerCase();
  if (/^[\da-f]{3,4}$/.test(hex)) hex = [...hex].map(ch => ch + ch).join('');
  let channels, alpha = 1;
  if (/^[\da-f]{6}([\da-f]{2})?$/.test(hex)) {
    if (hex.length === 6) return hex;
    channels = hex.slice(0, 6).match(/../g).map(c => parseInt(c, 16));
    alpha = parseInt(hex.slice(6), 16) / 255;
  } else {
    const rgb = value.match(/^rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
    const match = rgb ?? value.match(/^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[, ]\s*([\d.]+)%\s*[, ]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
    if (!match || (!rgb && (match[2] > 100 || match[3] > 100))) throw invalid();
    channels = rgb ? match.slice(1, 4).map(Number) : hsl(match[1], match[2], match[3]);
    if (match[4]) alpha = match[4].endsWith('%') ? Number(match[4].slice(0, -1)) / 100 : Number(match[4]);
  }
  if (channels.some(x => !Number.isFinite(x) || x > 255) || !(alpha >= 0 && alpha <= 1)) throw invalid();
  if (alpha < 1) {
    if (!background) throw new Error('a translucent background needs an explicit opaque base');
    channels = channels.map((x, i) => x * alpha + parseInt(background.slice(i * 2, i * 2 + 2), 16) * (1 - alpha));
  }
  return channels.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
}

function normalize(data, fallback) {
  if (data.include) throw new Error('resolve VS Code include inheritance before importing');
  const c = data.colors ?? data.palette ?? data;
  const background = hexColor('background', c['editor.background'] ?? c.background ?? c.bg ?? c.bg1 ?? c.bg0 ?? c.base00);
  const color = (key, value) => hexColor(key, value, background);
  const selection = c['editor.selectionBackground'] ?? c['selection-background'] ?? c.selectionBackground ?? c.selection ?? c.visual ?? c.bg_visual ?? c.sel0 ?? c.base02;
  return {
    name: data.name ?? data.scheme ?? fallback,
    background,
    foreground: color('foreground', c['editor.foreground'] ?? c.foreground ?? c.fg ?? c.fg1 ?? c.base05),
    red: color('red', c['terminal.ansiRed'] ?? c['editorError.foreground'] ?? c[1] ?? c.red ?? c.base08),
    green: color('green', c['terminal.ansiGreen'] ?? c['gitDecoration.addedResourceForeground'] ?? c[2] ?? c.green ?? c.base0B ?? c.base0b),
    blue: color('accent', c['terminal.ansiBlue'] ?? c['textLink.foreground'] ?? c['button.background'] ?? c[4] ?? c.blue ?? c.base0D ?? c.base0d),
    magenta: color('magenta', c['terminal.ansiMagenta'] ?? c[5] ?? c.magenta ?? c.purple ?? c.violet ?? c.base0E ?? c.base0e),
    selection: selection == null ? null : color('selection', selection),
    ...(data.source && { source: data.source, community: data.community, stars: data.stars, installs: data.installs,
      market: data.market, downloads: data.downloads, note: data.note }),
  };
}

export function sources(path, variant) {
  try {
    const raw = readFileSync(path, 'utf8').trim();
    const ext = extname(path).toLowerCase();
    let data;
    if (ext === '.css') data = obsidian(raw, variant);
    else if (ext === '.lua' || ext === '.vim') data = vimPalette(raw);
    else if (/^(?:\{|\[|\/\/|\/\*)/.test(raw)) data = jsonc(raw);
    else data = Object.fromEntries([...raw.matchAll(/^\s*(?:palette\s*=\s*)?([\w-]+)\s*=\s*([^\s]+)\s*$/gm)].map(m => [m[1], m[2]]));
    const list = Array.isArray(data) ? data : data.schemes ?? [data];
    if (!Array.isArray(list) || !list.length) throw new Error('expected one or more palettes');
    return list.map(item => normalize(item, list.length === 1 ? basename(path).replace(/\.(jsonc?|ghostty|conf|css|lua|vim)$/i, '') : undefined));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}
