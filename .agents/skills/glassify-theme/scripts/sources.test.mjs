import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sources } from './sources.mjs';

function parse(t, ext, text, variant) {
  const dir = mkdtempSync(join(tmpdir(), 'glassify-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, `Ink.${ext}`);
  writeFileSync(path, text);
  return sources(path, variant);
}

const ink = { name: 'Ink', background: 'ffeedd', foreground: '111111', red: 'ee0000', green: '008800',
  blue: '0000cc', magenta: 'aa00aa', selection: '7f776e' };

test('VS Code JSONC preserves quoted comment markers, resolves alpha and rejects missing parents', t => {
  const text = `/* Palette */ {"name":"https://ink/*/", "colors":{
    "editor.background":"#fed", "editor.foreground":"#111", // dark ink
    "terminal.ansiRed":"#e00", "terminal.ansiGreen":"#080", "terminal.ansiBlue":"#00c",
    "terminal.ansiMagenta":"#a0a", "editor.selectionBackground":"#00000080", },}`;
  assert.deepEqual(parse(t, 'jsonc', text), [{ ...ink, name: 'https://ink/*/' }]);
  assert.throws(() => parse(t, 'json', '{"include":"base.json"}'), /inheritance/);
  assert.throws(() => parse(t, 'jsonc', text.replace('#fed', '#fed8')), /opaque base/);
});

test('Obsidian variants resolve their own aliases and reject cycles', t => {
  const css = `:root { --color-red:#e00; --color-green:rgb(0,136,0); --color-purple: #a0a; --h:240; }
    .theme-dark { --background-primary: #111; --text-normal: #fed; }
    .theme-light { --paper:#fed; --background-primary:var(--paper); --text-normal:#111;
      --text-selection:rgba(0 0 0 / 50%); --interactive-accent:hsl(var(--h) 100% 40%); }`;
  assert.throws(() => parse(t, 'css', css), /choose --variant/);
  assert.deepEqual(parse(t, 'css', css, 'light'), [{ ...ink, selection: '80776f' }]);
  assert.throws(() => parse(t, 'css', css.replace('--paper:#fed', '--paper:var(--paper)'), 'light'), /circular/);
});

test('Neovim ignores highlight overrides, but fails on conflicting palette keys', t => {
  const lua = `local colors = {
    bg='#fed',fg='#111',red='#e00',green='#080',blue='#00c',purple='#a0a',bg_visual='#7f776e'
}
local highlights = { Cursor = { fg='#aaa' } }`;
  assert.deepEqual(parse(t, 'lua', lua), [ink]);
  assert.throws(() => parse(t, 'lua', lua.replace("bg=", "bg='#fff', bg=")), /ambiguous bg/);
  assert.deepEqual(parse(t, 'vim', `let s:p = {'bg':['#fed', '0'], 'fg':'#111', 'visual':'#7f776e'}
    let g:terminal_color_1 = '#e00'
    let g:terminal_color_2 = '#080'
    let g:terminal_color_4 = '#00c'
    let g:terminal_color_5 = '#a0a'`), [ink]);
});

test('a batch keeps Base16, Windows Terminal and normalized selection colors separate', t => {
  const base = { scheme: 'Ink', palette: { base00: 'ffeedd', base05: '111111', base08: 'ee0000', base0b: '008800',
    base0d: '0000cc', base0e: 'aa00aa', base02: '7f776e' } };
  assert.deepEqual(parse(t, 'json', JSON.stringify([base, { ...ink, selection: null }])), [ink, { ...ink, selection: null }]);
  assert.deepEqual(parse(t, 'json', JSON.stringify({ schemes: [{ ...ink, selectionBackground: '#abc' }] })), [{ ...ink, selection: 'aabbcc' }]);
});
